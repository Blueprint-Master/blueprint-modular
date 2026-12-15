"""Pack only the current browser build. Never reuse setuptools' build/lib cache."""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]


def verify(wheel, source):
    files = {f.relative_to(source).as_posix(): f for f in (source / "bpm/static").rglob("*") if f.is_file()}
    required = {"bpm/static/index.html", "bpm/static/assets/studio.mjs",
                "bpm/static/assets/studio.json", "bpm/static/assets/dm-sans-LICENSE.txt",
                "bpm/static/assets/material-symbols-outlined-LICENSE.txt"}
    if not required.issubset(files):
        raise ValueError("Rebuild the Python runtime from the repository first")
    with ZipFile(wheel) as archive:
        actual = {name for name in archive.namelist() if name.startswith("bpm/static/")}
        if actual != set(files):
            raise ValueError(f"Unexpected or missing static files: {sorted(actual ^ set(files))}")
        for name, path in files.items():
            if path.read_bytes() != archive.read(name):
                raise ValueError(f"Changed resource: {name}")
        for name in ("bpm/frontend/package-lock.json", "bpm/studio.py", "bpm/manifest.json"):
            if archive.read(name) != (source / name).read_bytes():
                raise ValueError(f"Changed source: {name}")
    print(f"Verified {len(files)} current static resources and the frontend lock")


def pack(output):
    with tempfile.TemporaryDirectory() as tmp:
        stage = Path(tmp)
        for name in ("pyproject.toml", "README.md", "LICENSE", "NOTICE"):
            shutil.copyfile(ROOT / name, stage / name)
        shutil.copytree(ROOT / "bpm", stage / "bpm", ignore=shutil.ignore_patterns(
            "node_modules", "__pycache__", "build", "*.egg-info", "*.pyc", ".env*",
        ))
        subprocess.run([sys.executable, "-m", "pip", "wheel", "--no-deps", ".", "-w", "wheels"],
                       cwd=stage, check=True)
        wheel, = (stage / "wheels").glob("*.whl")
        verify(wheel, ROOT)
        output.mkdir(parents=True, exist_ok=True)
        with wheel.open("rb") as src, (output / wheel.name).open("xb") as dst:
            shutil.copyfileobj(src, dst)
        print(output / wheel.name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    pack(parser.parse_args().output)
