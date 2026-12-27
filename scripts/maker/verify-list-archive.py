"""Check that a named Maker list carries both halves of the unavailable-data contract."""

import argparse
import json
from pathlib import Path
import re
from zipfile import BadZipFile, ZipFile


UNAVAILABLE = re.compile(
    r'NextResponse\.json\(\{[^}]*code:\s*["\']DATA_UNAVAILABLE["\'][^}]*\bref\b[^}]*\}'
    r'\s*,\s*\{\s*status:\s*503\s*\}\)', re.S,
)
FALSE_EMPTY = re.compile(r'NextResponse\.json\(\[\]\s*,\s*\{\s*status:\s*200\s*\}\)')
RETRY = re.compile(r"children:\s*['\"]Réessayer['\"][^}]*onClick:[^{]*\{[^}]*\bfetchItems\(\)", re.S)
MODES = {
    (False, False): "legacy", (True, False): "server-only",
    (False, True): "view-only", (True, True): "paired",
}


def inspect(archive, segment, function):
    with ZipFile(archive) as source:
        route = source.read(f"app/api/{segment}/route.ts").decode()
        page = source.read("app/_page-content.tsx").decode()
    get = re.search(r"^export async function GET\([^\n]*\).*?(?=^export |\Z)", route, re.M | re.S)
    if not get:
        raise ValueError("Generated GET was not found")
    view = re.search(rf"^function {re.escape(function)}\([^\n]*\).*?(?=^function |\Z)", page, re.M | re.S)
    if not view:
        raise ValueError("Generated list view was not found")
    loader = re.search(r"^  const fetchItems = React\.useCallback\(.*?^  \}, \[\]\)", view[0], re.M | re.S)
    if not loader or not re.search(rf"await fetch\(['\"]/api/{re.escape(segment)}['\"]\)", loader[0]):
        raise ValueError("The selected view does not load its table from the selected route")
    honest_route = bool(UNAVAILABLE.search(get[0]))
    legacy_route = bool(FALSE_EMPTY.search(get[0]))
    if honest_route == legacy_route:
        raise ValueError("Expected exactly one recognized read-failure response")
    reports_error = bool(re.search(r"\bfetchError\s*\?", view[0]))
    can_retry = bool(RETRY.search(view[0]))
    if can_retry != reports_error:
        raise ValueError("The list error and retry could not be recognized as a pair")
    return {"route": f"/api/{segment}", "function": function,
            "unavailable503WithReference": honest_route, "visibleErrorAndRetry": can_retry,
            "mode": MODES[honest_route, can_retry]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("segment", help="Generated entity route segment")
    parser.add_argument("function", help="Generated list view function name")
    parser.add_argument("--expect", choices=sorted(MODES.values()), default="paired")
    args = parser.parse_args()
    if (not re.fullmatch(r"[A-Za-z0-9_-]+", args.segment)
            or not re.fullmatch(r"[A-Za-z_$][\w$]*", args.function, re.ASCII)):
        parser.error("Enter a single route segment and a TypeScript function name")
    try:
        result = inspect(args.archive, args.segment, args.function)
    except (BadZipFile, OSError, KeyError, ValueError) as error:
        parser.error(str(error))
    print(json.dumps(result, indent=2))
    if result["mode"] != args.expect:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
