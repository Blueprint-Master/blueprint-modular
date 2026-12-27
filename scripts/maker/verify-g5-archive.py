"""Compare a Maker stage G5 ZIP with its per-entry SHA-256 reference."""

import argparse
from hashlib import file_digest
import json
from pathlib import Path, PurePosixPath
import re
from stat import S_IFLNK, S_IFMT
from zipfile import BadZipFile, ZipFile


DIGEST = re.compile(r"[0-9a-f]{64}")


def check_name(name):
    if (
        not isinstance(name, str)
        or not name
        or any(ord(char) < 32 for char in name)
        or "\\" in name
        or ":" in name
        or name.startswith("/")
        or ".." in name.split("/")
        or str(PurePosixPath(name)) != name
        or name == "."
    ):
        raise ValueError(f"Invalid member name: {name!r}")


def read_reference(path):
    def unique_entries(entries):
        result = {}
        for name, digest in entries:
            check_name(name)
            if name in result:
                raise ValueError(f"Duplicate reference entry: {name!r}")
            if not isinstance(digest, str) or not DIGEST.fullmatch(digest):
                raise ValueError(f"Invalid reference SHA-256: {name!r}")
            result[name] = digest
        return result

    data = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_entries)
    if not isinstance(data, dict) or not data:
        raise ValueError("Expected a non-empty G5 object mapping paths to SHA-256")
    return data


def inspect_archive(path):
    entries = {}
    seen = set()
    with path.open("rb") as stream:
        archive_sha256 = file_digest(stream, "sha256").hexdigest()
        stream.seek(0)
        with ZipFile(stream) as archive:
            for entry in archive.infolist():
                name = entry.orig_filename
                directory = entry.is_dir()
                member = name[:-1] if directory else name
                check_name(member)
                if member in seen:
                    raise ValueError(f"Duplicate ZIP member: {member!r}")
                seen.add(member)
                if S_IFMT(entry.external_attr >> 16) == S_IFLNK:
                    raise ValueError(f"Symbolic link in ZIP: {member!r}")
                if not directory:
                    with archive.open(entry) as content:
                        entries[member] = file_digest(content, "sha256").hexdigest()
    return archive_sha256, entries


def compare(archive_path, reference_path):
    reference = read_reference(reference_path)
    archive_sha256, actual = inspect_archive(archive_path)
    missing = sorted(reference.keys() - actual.keys())
    extra = sorted(actual.keys() - reference.keys())
    changed = [
        {"path": path, "expected": reference[path], "actual": actual[path]}
        for path in sorted(reference.keys() & actual.keys())
        if reference[path] != actual[path]
    ]
    return {
        "matches": not (missing or extra or changed),
        "archiveSha256": archive_sha256,
        "referenceEntries": len(reference),
        "archiveEntries": len(actual),
        "npmLockfiles": [
            name for name in ("npm-shrinkwrap.json", "package-lock.json") if name in actual
        ],
        "missing": missing,
        "extra": extra,
        "changed": changed,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("reference", type=Path)
    args = parser.parse_args()
    try:
        report = compare(args.archive, args.reference)
    except (OSError, ValueError, BadZipFile, NotImplementedError, RuntimeError) as error:
        print(json.dumps({"matches": False, "error": str(error)}, ensure_ascii=False))
        return 2
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["matches"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
