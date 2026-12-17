"""Require two CI artifact directories to contain the same commit-linked wheel."""
import argparse
from email.parser import BytesParser
from pathlib import Path
import re
from zipfile import ZipFile

REVISION_RE = re.compile(r"[0-9a-f]{40,64}")
INIT_VERSION_RE = re.compile(r'(?m)^__version__ = "([^"]+)"$')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def one_wheel(root):
    wheels = sorted(root.rglob("*.whl"))
    require(len(wheels) == 1, f"Expected one wheel in {root}, found {len(wheels)}")
    return wheels[0]


def wheel_version(path):
    with ZipFile(path) as wheel:
        metadata, = (name for name in wheel.namelist() if name.endswith(".dist-info/METADATA"))
        version = BytesParser().parsebytes(wheel.read(metadata))["Version"]
        match = INIT_VERSION_RE.search(wheel.read("bpm/__init__.py").decode())
        require(match and match.group(1) == version, f"Runtime/metadata version mismatch in {path.name}")
        return version


def verify(left_root, right_root, revision):
    revision = revision.strip().lower()
    require(REVISION_RE.fullmatch(revision), "Expected revision must be a complete hexadecimal object id")
    left, right = one_wheel(left_root), one_wheel(right_root)
    require(left.name == right.name, f"Wheel filename mismatch: {left.name} != {right.name}")
    require(left.read_bytes() == right.read_bytes(), "Wheel bytes differ between CI jobs")
    version = wheel_version(left)
    require(version.endswith(f"+g{revision[:12]}"), f"Wheel {version} is not tied to {revision[:12]}")
    require(wheel_version(right) == version, "Wheel version mismatch")
    print(f"Matched {left.name} byte-for-byte for {revision[:12]}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("left", type=Path)
    parser.add_argument("right", type=Path)
    parser.add_argument("--revision", required=True)
    args = parser.parse_args()
    verify(args.left, args.right, args.revision)
