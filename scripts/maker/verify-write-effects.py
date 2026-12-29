"""Compare local browser/storage observations with a frozen write-effect contract."""
import argparse
import json
from pathlib import Path


def index_unique(rows, key):
    indexed = {}
    for row in rows:
        identity = key(row)
        if identity in indexed:
            raise ValueError(f"Duplicate observation: {identity!r}")
        indexed[identity] = row
    return indexed


def canonical(value):
    return json.dumps(value, sort_keys=True, allow_nan=False)


def identity_difference(fields, facts):
    if (not isinstance(fields, list) or len(fields) < 2
            or any(not isinstance(field, str) or not field.strip() for field in fields)
            or len(fields) != len(set(fields))):
        raise ValueError("sameIdentity requires two or more distinct observation field names")
    observed = {field: facts.get(field) for field in fields}
    values = list(observed.values())
    if not all(isinstance(value, str) and value.strip() and value == values[0] for value in values):
        return {"field": "sameIdentity", "expected": fields, "actual": observed}
    return None


def unchanged_differences(reference, earlier, facts):
    if not isinstance(reference, dict) or set(reference) != {"phase", "fields"}:
        raise ValueError("unchangedFrom requires a phase and fields")
    name, fields = reference["phase"], reference["fields"]
    if (not isinstance(name, str) or name not in earlier
            or not isinstance(fields, list) or not fields
            or any(not isinstance(field, str) or not field.strip() for field in fields)
            or len(fields) != len(set(fields))):
        raise ValueError("unchangedFrom requires an earlier phase and distinct field names")
    previous = earlier[name]
    return [
        {"field": field, "referencePhase": name, "referencePresent": field in previous,
         "present": field in facts, "expected": previous.get(field), "actual": facts.get(field)}
        for field in fields
        if field not in previous or field not in facts or canonical(previous[field]) != canonical(facts[field])
    ]


def verify(expectations, observations):
    def identity(run):
        return run["width"], run["firstGesture"]

    def phase(check):
        return check["phase"]

    expected_runs = index_unique(expectations, identity)
    observed_runs = index_unique(observations, identity)
    if not expected_runs or expected_runs.keys() != observed_runs.keys():
        raise ValueError("The observed viewport and gesture pairs must match the contract")
    results = []
    for key, expected in expected_runs.items():
        wanted = index_unique(expected["checks"], phase)
        actual = index_unique(observed_runs[key]["checks"], phase)
        if not wanted or wanted.keys() != actual.keys():
            raise ValueError(f"Missing or unexpected phases for {key!r}")
        earlier = {}
        for name, contract in wanted.items():
            facts = actual[name]
            fields = ((field, value) for field, value in contract.items() if field not in ("phase", "sameIdentity", "unchangedFrom"))
            differences = [{"field": field, "present": field in facts,
                            "expected": value, "actual": facts.get(field)}
                           for field, value in fields
                           if field not in facts or canonical(facts[field]) != canonical(value)]
            if "sameIdentity" in contract:
                identity_issue = identity_difference(contract["sameIdentity"], facts)
                if identity_issue:
                    differences.append(identity_issue)
            if "unchangedFrom" in contract:
                differences.extend(unchanged_differences(contract["unchangedFrom"], earlier, facts))
            earlier[name] = facts
            results.append({"width": key[0], "firstGesture": key[1], "phase": name,
                            "passed": not differences, "differences": differences})
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("contract", type=Path)
    parser.add_argument("observations", nargs="+", type=Path)
    args = parser.parse_args()
    try:
        cases = verify(json.loads(args.contract.read_text()),
                       [json.loads(path.read_text()) for path in args.observations])
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.error(str(error))
    print(json.dumps(cases, ensure_ascii=False, indent=2))
    if not all(case["passed"] for case in cases):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
