"""Refuse a PyPI release tag that does not name the packaged version exactly.

This guard is read-only.  It authorizes neither a tag nor a publication; it
only prevents the existing trusted-publisher workflow from shipping version X
under a tag that claims version Y.
"""

import argparse
from pathlib import Path
import re
import sys


ROOT = Path(__file__).resolve().parents[1]
PROJECT_VERSION_RE = re.compile(r'(?m)^version\s*=\s*"([^"\s]+)"\s*$')
RUNTIME_VERSION_RE = re.compile(r'(?m)^__version__\s*=\s*"([^"\s]+)"\s*$')
TAG_REF_RE = re.compile(r"^refs/tags/v([^/\s]+)$")


def _one(pattern, text, label):
    matches = pattern.findall(text)
    if len(matches) != 1:
        raise ValueError(f"Expected exactly one {label}, found {len(matches)}")
    return matches[0]


def read_versions(source=ROOT):
    source = Path(source)
    project = _one(
        PROJECT_VERSION_RE,
        (source / "pyproject.toml").read_text(encoding="utf-8"),
        "[project] version",
    )
    runtime = _one(
        RUNTIME_VERSION_RE,
        (source / "bpm/__init__.py").read_text(encoding="utf-8"),
        "bpm runtime version",
    )
    return project, runtime


def verify_versions(ref, project_version, runtime_version):
    if project_version != runtime_version:
        raise ValueError(
            f"Python runtime version {runtime_version} does not match project version {project_version}"
        )
    match = TAG_REF_RE.fullmatch(ref.strip())
    if not match:
        raise ValueError(f"Release ref {ref!r} is not an exact refs/tags/v<version> tag")
    tag_version = match.group(1)
    if tag_version != project_version:
        raise ValueError(
            f"Release tag version {tag_version} does not match packaged version {project_version}"
        )
    return project_version


def verify_release_ref(ref, source=ROOT):
    return verify_versions(ref, *read_versions(source))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ref", help="complete GitHub ref, normally $GITHUB_REF")
    parser.add_argument("--source", type=Path, default=ROOT)
    args = parser.parse_args(argv)
    try:
        version = verify_release_ref(args.ref, args.source)
    except (OSError, ValueError) as error:
        print(f"PyPI release refused: {error}", file=sys.stderr)
        return 2
    print(f"PyPI release ref verified: v{version} matches project and runtime")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
