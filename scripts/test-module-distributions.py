"""Exercise the distribution gate on disposable copies of actual build outputs."""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import tempfile
from zipfile import ZipFile


def edit_zip(source, target, changes):
    with ZipFile(source) as src, ZipFile(target, "w") as out:
        if not changes.keys() <= set(src.namelist()):
            raise ValueError(f"Unknown test paths: {changes.keys() - set(src.namelist())}")
        for path in src.namelist():
            value = changes[path] if path in changes else src.read(path)
            if value is not None:
                out.writestr(path, value)


def edit_core(source, target, path, omit=False):
    import io
    found = False
    with tarfile.open(source) as src, tarfile.open(target, "w") as out:
        for member in src:
            if member.name == "package/" + path:
                found = True
                if omit:
                    continue
                member.size = 2
                out.addfile(member, io.BytesIO(b"{}"))
            else:
                out.addfile(member, src.extractfile(member) if member.isfile() else None)
    if not found:
        raise ValueError(path)


def exercise(args, temp):
    script = Path(__file__).with_name("verify-module-distributions.py").resolve()
    bundle, wheel, core = args.bundle, args.wheel, args.core

    def check(label, error=None, *, web=bundle, python=wheel, npm=core, app=args.application):
        for flags in ([], ["-O"]):
            result = subprocess.run([sys.executable, *flags, script, web, python, npm, "--application", app],
                                    capture_output=True, text=True)
            if error is None:
                if result.returncode or "Matched 32 modules" not in result.stdout:
                    raise RuntimeError(result.stderr or result.stdout)
            elif not result.returncode or "ValueError: " + error not in result.stderr:
                raise RuntimeError(f"{label}: expected {error}, got {result.stderr or result.stdout}")
        print(f"{label}: {error or 'accepted'} (normal and -O)", flush=True)

    check("built artifacts")
    web, python, npm = (temp / path.name for path in (bundle, wheel, core))
    page = "modules/wiki/page.tsx"
    edit_zip(bundle, web, {page: None, "application/app/(app)/" + page: None})
    check("absent entry", "Missing module entry: wiki", web=web)
    doc = "modules/wiki/documentation/page.tsx"
    edit_zip(bundle, web, {doc: b"different"})
    check("diverging docs", "Different module copies: " + doc, web=web)
    edit_zip(bundle, web, {"application/studio/src/bridge.js": b"old"})
    check("web source", "Application source mismatch: application/studio/src/bridge.js", web=web)
    with ZipFile(wheel) as archive:
        metadata, = (p for p in archive.namelist() if p.endswith(".dist-info/METADATA"))
        manifest = archive.read("bpm/manifest.json")
    edit_zip(wheel, python, {metadata: b"Name: blueprint-modular\nVersion: 0.0.0\n"})
    check("version", "Python version mismatch", python=python)
    shutil.copyfile(wheel, python)
    with ZipFile(python, "a") as archive:
        archive.writestr("bpm/manifest.json", manifest)
    check("repeated manifest", "Duplicate member in wheel", python=python)
    engine = "bpm/static/assets/studio.mjs"
    edit_zip(wheel, python, {engine: b"export {}"})
    check("unchanged catalogue but different engine", "Python runtime mismatch: " + engine, python=python)
    edit_zip(wheel, python, {"bpm/static/assets/studio.json": b"{}"})
    check("wheel catalogue", "Studio catalogue mismatch", python=python)
    edit_core(core, npm, "dist/catalogue.json")
    check("Core catalogue", "Studio digest mismatch: core", npm=npm)
    edit_core(core, npm, "bin/bpm-identity.mjs", omit=True)
    check("missing npm command", "Missing Core files: ['bin/bpm-identity.mjs']", npm=npm)
    app = temp / "app"
    app.mkdir()
    for folder in ("studio", "packages", "components", "app", "bpm"):
        (app / folder).symlink_to((args.application / folder).resolve(), target_is_directory=True)
    editor = app / "public/atelier"
    shutil.copytree(args.application / "public/atelier", editor)
    (editor / "examples.json").write_bytes(b"{}")
    check("stale examples", "Studio digest mismatch: examples", app=app)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("bundle", "wheel", "core"):
        parser.add_argument(name, type=Path)
    parser.add_argument("--application", type=Path, default=Path.cwd())
    with tempfile.TemporaryDirectory() as work:
        exercise(parser.parse_args(), Path(work))
