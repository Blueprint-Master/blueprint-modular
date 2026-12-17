"""Build a reproducible Python candidate from the current browser runtime.

CI candidates carry the exact source revision in their PEP 440 local version.
The public base version is left untouched; ``--release`` is an explicit,
separate path and does not authorize publication.
"""
import argparse
from email.parser import BytesParser
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
FIXED_ZIP_DATE = (1980, 1, 1, 0, 0, 0)
REVISION_RE = re.compile(r"[0-9a-f]{40,64}")
VERSION_RE = re.compile(r'(?m)^version = "([^"]+)"$')
INIT_VERSION_RE = re.compile(r'(?m)^__version__ = "([^"]+)"$')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def base_version(source):
    match = VERSION_RE.search((source / "pyproject.toml").read_text())
    require(match, "Missing project version")
    return match.group(1)


def validate_revision(revision):
    revision = revision.strip().lower()
    require(REVISION_RE.fullmatch(revision), "Revision must be a complete 40-64 character hexadecimal object id")
    return revision


def resolve_revision(source, explicit=None):
    if explicit is not None:
        return validate_revision(explicit)
    stamp = source / "BUILD-REVISION"
    if stamp.is_file():
        return validate_revision(stamp.read_text())
    try:
        revision = subprocess.check_output(
            ["git", "rev-parse", "HEAD"], cwd=source, text=True, stderr=subprocess.DEVNULL
        )
    except (OSError, subprocess.CalledProcessError) as error:
        raise ValueError("Candidate packaging requires --revision, BUILD-REVISION or a Git checkout") from error
    return validate_revision(revision)


def candidate_version(version, revision):
    return f"{version}+g{validate_revision(revision)[:12]}"


def stage_sources(source, stage, version):
    for name in ("pyproject.toml", "README.md", "LICENSE", "NOTICE"):
        shutil.copyfile(source / name, stage / name)
    shutil.copytree(source / "bpm", stage / "bpm", ignore=shutil.ignore_patterns(
        "node_modules", "__pycache__", "build", "*.egg-info", "*.pyc", ".env*",
    ))
    project = stage / "pyproject.toml"
    text, changed = VERSION_RE.subn(f'version = "{version}"', project.read_text(), count=1)
    require(changed == 1, "Could not set staged project version")
    project.write_text(text)
    init = stage / "bpm/__init__.py"
    text, changed = INIT_VERSION_RE.subn(f'__version__ = "{version}"', init.read_text(), count=1)
    require(changed == 1, "Could not set staged runtime version")
    init.write_text(text)


def normalize_wheel(source, destination):
    """Remove container-only variance while preserving every member byte."""
    with ZipFile(source) as incoming:
        names = incoming.namelist()
        require(len(names) == len(set(names)), "Duplicate wheel member")
        members = [(name, incoming.read(name)) for name in sorted(names)]
    with ZipFile(destination, "w", compression=ZIP_DEFLATED, compresslevel=9) as outgoing:
        for name, data in members:
            info = ZipInfo(name, FIXED_ZIP_DATE)
            info.create_system = 3
            info.external_attr = ((0o40755 if name.endswith("/") else 0o100644) << 16)
            info.compress_type = ZIP_DEFLATED
            outgoing.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)


def verify(wheel, source, expected_version):
    files = {f.relative_to(source).as_posix(): f for f in (source / "bpm/static").rglob("*") if f.is_file()}
    required = {"bpm/static/index.html", "bpm/static/assets/studio.mjs",
                "bpm/static/assets/studio.json", "bpm/static/assets/dm-sans-LICENSE.txt",
                "bpm/static/assets/material-symbols-outlined-LICENSE.txt"}
    require(required.issubset(files), "Rebuild the Python runtime from the repository first")
    with ZipFile(wheel) as archive:
        names = archive.namelist()
        require(names == sorted(names) and len(names) == len(set(names)), "Wheel is not normalized")
        actual = {name for name in names if name.startswith("bpm/static/") and not name.endswith("/")}
        require(actual == set(files), f"Unexpected or missing static files: {sorted(actual ^ set(files))}")
        for name, path in files.items():
            require(path.read_bytes() == archive.read(name), f"Changed resource: {name}")
        for name in ("bpm/frontend/package-lock.json", "bpm/studio.py", "bpm/manifest.json"):
            require(archive.read(name) == (source / name).read_bytes(), f"Changed source: {name}")
        metadata, = (name for name in names if name.endswith(".dist-info/METADATA"))
        info = BytesParser().parsebytes(archive.read(metadata))
        require(info["Version"] == expected_version, "Wheel metadata version mismatch")
        init_version = INIT_VERSION_RE.search(archive.read("bpm/__init__.py").decode())
        require(init_version and init_version.group(1) == expected_version, "Runtime version mismatch")
    print(f"Verified {len(files)} current static resources, the frontend lock and {expected_version}")


def build_once(source, destination, version):
    with tempfile.TemporaryDirectory() as tmp:
        stage = Path(tmp)
        stage_sources(source, stage, version)
        wheels = stage / "wheels"
        env = os.environ.copy()
        env.setdefault("SOURCE_DATE_EPOCH", "315532800")
        subprocess.run(
            [sys.executable, "-m", "pip", "wheel", "--no-deps", ".", "-w", str(wheels)],
            cwd=stage, check=True, env=env,
        )
        raw, = wheels.glob("*.whl")
        normalize_wheel(raw, destination)
    verify(destination, source, version)


def pack(output, source=ROOT, revision=None, release=False, check_reproducible=False):
    source = source.resolve()
    version = base_version(source)
    if release:
        require(revision is None, "--release cannot carry a candidate revision")
    else:
        version = candidate_version(version, resolve_revision(source, revision))
    with tempfile.TemporaryDirectory() as tmp:
        first = Path(tmp) / "first.whl"
        build_once(source, first, version)
        filename = f"blueprint_modular-{version}-py3-none-any.whl"
        if check_reproducible:
            second = Path(tmp) / "second.whl"
            build_once(source, second, version)
            require(first.read_bytes() == second.read_bytes(), "Repeated wheel builds differ byte-for-byte")
        output.mkdir(parents=True, exist_ok=True)
        target = output / filename
        with first.open("rb") as src, target.open("xb") as dst:
            shutil.copyfileobj(src, dst)
    print(target)
    return target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--source", type=Path, default=ROOT)
    parser.add_argument("--revision", help="complete Git object id for a CI candidate")
    parser.add_argument("--release", action="store_true", help="build the base version; does not publish it")
    parser.add_argument("--check-reproducible", action="store_true", help="build twice and require identical bytes")
    args = parser.parse_args()
    pack(args.output, args.source, args.revision, args.release, args.check_reproducible)
