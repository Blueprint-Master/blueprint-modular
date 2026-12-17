"""Compare release packages with the built application, including same-version rebuilds."""
import argparse
from email.parser import BytesParser
from hashlib import sha256
import json
from pathlib import Path
import tarfile
import re
from zipfile import ZipFile

CANDIDATE_VERSION_RE = re.compile(r"(?P<base>[^+]+)\+g[0-9a-f]{12}")
INIT_VERSION_RE = re.compile(r'(?m)^__version__ = "[^"]+"$')


def require(condition, message):
    # This gate must also run when PYTHONOPTIMIZE is set.
    if not condition:
        raise ValueError(message)


def verify_sources(bundle, application):
    # Compare source trees only. Build outputs, dependency caches and generated
    # versions are intentionally outside these directories.
    for folder in ("studio/src", "packages/core/src", "components/bpm", "app/(app)/modules"):
        root = application / folder
        files = {"application/" + p.relative_to(application).as_posix(): p
                 for p in root.rglob("*") if p.is_file()}
        packed = {p for p in bundle.namelist() if p.startswith(f"application/{folder}/") and not p.endswith("/")}
        require(files and packed == set(files), f"Source file list mismatch: {folder}")
        for path, file in sorted(files.items()):
            require(file.read_bytes() == bundle.read(path), f"Application source mismatch: {path}")


def verify_modules(bundle, wheel):
    manifest = bundle.read("application/bpm/manifest.json")
    require(wheel.read("bpm/manifest.json") == manifest, "Different module manifests")
    modules = json.loads(manifest)["modules"]
    require(len(modules) == len(set(modules)) == 32, "Expected 32 distinct modules")
    pages = {p for p in bundle.namelist() if p.startswith("modules/") and not p.endswith("/")}
    prefix = "application/app/(app)/"
    mirrors = {p.removeprefix(prefix) for p in bundle.namelist()
               if p.startswith(prefix + "modules/") and not p.endswith("/")}
    require(pages == mirrors, f"Module copy mismatch: {sorted(pages ^ mirrors)}")
    docs = {p.split("/")[1] for p in pages if p.endswith("/documentation/page.tsx") and p.count("/") == 3}
    require(set(modules) == docs, "Documentation does not match the manifest")
    for slug in modules:
        require(f"modules/{slug}/page.tsx" in pages, f"Missing module entry: {slug}")
    for path in sorted(pages):
        content = bundle.read(path)
        require(content == bundle.read(prefix + path), f"Different module copies: {path}")
        if path.endswith("/page.tsx"):
            require(content.strip(), f"Empty page: {path}")
    return len(modules), len(pages)


def verify_python(bundle, wheel, versions, application):
    metadata, = (p for p in wheel.namelist() if p.endswith(".dist-info/METADATA"))
    info = BytesParser().parsebytes(wheel.read(metadata))
    require(info["Name"] == "blueprint-modular", "Python package name mismatch")
    version = info["Version"]
    candidate = CANDIDATE_VERSION_RE.fullmatch(version)
    require(version == versions["python"] or (candidate and candidate.group("base") == versions["python"]),
            "Python version mismatch")
    init = wheel.read("bpm/__init__.py").decode()
    require(f'__version__ = "{version}"' in init, "Python runtime version mismatch")
    sources = [p for p in bundle.namelist()
               if p.startswith("application/bpm/") and p.count("/") == 2 and p.endswith(".py")]
    require(sources, "Missing Python sources")
    for name in [p.removeprefix("application/") for p in sources] + [
        "bpm/integration-reference.md", "bpm/frontend/package-lock.json",
    ]:
        content = wheel.read(name)
        expected = bundle.read("application/" + name)
        if name == "bpm/__init__.py" and candidate:
            content = INIT_VERSION_RE.sub(f'__version__ = "{versions["python"]}"', content.decode(), count=1).encode()
        require(content and content == expected, f"Python source mismatch: {name}")
    assets = {p.relative_to(application).as_posix(): p for p in (application / "bpm/static").rglob("*")
              if p.is_file()}
    packed = {p for p in wheel.namelist() if p.startswith("bpm/static/") and not p.endswith("/")}
    require({"bpm/static/index.html", "bpm/static/assets/studio.mjs"} <= packed, "Missing Python runtime")
    require(set(assets) == packed, f"Python resource list mismatch: {sorted(set(assets) ^ packed)}")
    for path, file in sorted(assets.items()):
        require(file.read_bytes() == wheel.read(path), f"Python runtime mismatch: {path}")
    return len(sources), len(packed)


def verify_core(bundle, core, versions, application):
    expected = json.loads(bundle.read("application/packages/core/package.json"))
    npm = json.load(core.extractfile("package/package.json"))
    require(npm["name"] == "@blueprint-modular/core" and npm["version"] == versions["core"],
            "Core name or version mismatch")
    for key in ("exports", "bin"):
        require(npm[key] == expected[key], f"Core {key} mismatch")
    paths = set(npm["bin"].values())
    for export in npm["exports"].values():
        paths.update(export.values() if isinstance(export, dict) else [export])
    built = application / "packages/core"
    files = {p.relative_to(built).as_posix(): p for root in ("bin", "dist")
             for p in (built / root).rglob("*") if p.is_file()}
    required = {p.removeprefix("./") for p in paths}
    required.update(name for name in files if name.startswith("dist/"))
    # Read in archive order to avoid repeated decompression of a gzipped tar.
    for member in core.getmembers():
        name = member.name.removeprefix("package/")
        if not member.name.startswith("package/") or name not in required:
            continue
        required.remove(name)
        require(member.isfile() and member.size and name in files, f"Missing Core file: {name}")
        require(core.extractfile(member).read() == files[name].read_bytes(), f"Core file mismatch: {name}")
    require(not required, f"Missing Core files: {sorted(required)}")
    return len(npm["exports"]), len(npm["bin"])


def verify_studio(bundle, wheel, core, application):
    studio = application / "public/atelier"
    release = json.loads((studio / "release.json").read_bytes())
    catalog = (studio / "catalogue.json").read_bytes()
    require(catalog == wheel.read("bpm/static/assets/studio.json"), "Studio catalogue mismatch between web and wheel")
    examples = (studio / "examples.json").read_bytes()
    registry = core.extractfile("package/dist/catalogue.json").read()
    for key, data in [("catalogue", catalog), ("examples", examples), ("core", registry)]:
        require(sha256(data).hexdigest() == release[key + "Sha256"], f"Studio digest mismatch: {key}")
    plan = json.loads(catalog)
    entries = plan["components"]
    names = {item["name"] for item in entries}
    for source in (json.loads(registry), json.loads(bundle.read("application/lib/generated/mcp-registry.json"))):
        rows = source["components"]
        require({item["name"] for item in rows} == names and len(rows) == len(names), "Component registry mismatch")
    count = sum(item["insertable"] for item in entries)
    require(len(names) == len(entries) == release["total"] and count == release["insertable"],
            "Studio component counts mismatch")
    require(len(json.loads(examples)["examples"]) == release["examples"], "Studio example count mismatch")
    return count, len(names)


def verify(bundle_path, wheel_path, core_path, application=Path(".")):
    with ZipFile(bundle_path) as bundle, ZipFile(wheel_path) as wheel, tarfile.open(core_path) as core:
        for label, paths in (("bundle", bundle.namelist()), ("wheel", wheel.namelist()), ("Core", core.getnames())):
            require(len(paths) == len(set(paths)), f"Duplicate member in {label}")
        versions = json.loads(bundle.read("application/lib/generated/versions.json"))
        require(bundle_path.name == f"blueprint-modules-v{versions['app']}.zip", "Module ZIP version mismatch")
        modules, copies = verify_modules(bundle, wheel)
        verify_sources(bundle, application)
        count, total = verify_studio(bundle, wheel, core, application)
        workers, assets = verify_python(bundle, wheel, versions, application)
        exports, commands = verify_core(bundle, core, versions, application)
        print(f"Matched {modules} modules ({copies} mirrored files), {workers} Python sources, {assets} assets, "
              f"{exports} React exports, {commands} npm commands and {count}/{total} Studio insertions.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("bundle", "wheel", "core"):
        parser.add_argument(name, type=Path)
    parser.add_argument("--application", type=Path, default=Path.cwd(), help="Built application directory")
    args = parser.parse_args()
    verify(args.bundle, args.wheel, args.core, args.application)
