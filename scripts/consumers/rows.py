"""Read only literal metric arguments. Never evaluate code from a documentation page."""
import ast
import json
import re
import sys
import time
from pathlib import Path
import bpm


def corpus(repo):
    for page in sorted((repo / "app/(app)/modules").glob("*/page.tsx")):
        text = page.read_text(encoding="utf-8")
        for hit in re.finditer(r"^bpm\.metricRow\(\[.*?^\]\)", text, re.S | re.M):
            source = hit.group()
            calls = ast.parse(source, mode="eval").body.args[0].elts
            row = []
            for call in calls:
                assert ast.unparse(call.func) == "bpm.metric" and len(call.args) == 2
                kwargs = {k.arg: ast.literal_eval(k.value) for k in call.keywords}
                assert set(kwargs) <= {"delta"}
                row.append(([ast.literal_eval(a) for a in call.args], kwargs))
            yield page.parent.name, source, row


def probe(repo, flat):
    records = []
    for module, source, row in corpus(repo):
        bpm.reset_current_nodes()
        start = time.perf_counter_ns()
        err = None
        try:
            if flat:
                for args, kwargs in row:
                    bpm.metric(*args, **kwargs)
            else:
                bpm.metricRow([bpm.metric(*args, **kwargs) for args, kwargs in row])
        except Exception as exc:
            err = type(exc).__name__
        elapsed = time.perf_counter_ns() - start
        nodes = bpm.get_current_nodes()
        grouped = len(nodes) == 1 and nodes[0]["type"] == "metrics_row"
        metrics = nodes[0]["props"]["metrics"] if grouped else nodes
        expected = [(*args, kwargs.get("delta")) for args, kwargs in row]
        actual = [tuple(m["props"][k] for k in ("label", "value", "delta")) for m in metrics]
        plain = "\n".join(line.strip().rstrip(",") for line in source.splitlines()[1:-1])
        records.append(dict(module=module, count=len(row), error=err, grouped=grouped,
                            exact=actual == expected, localNs=elapsed,
                            input=len((plain if flat else source).encode()),
                            output=len(json.dumps(nodes, ensure_ascii=False).encode())))
    assert len(records) == 13 and sum(r["count"] for r in records) == 35
    return records


if __name__ == "__main__":
    print(json.dumps({mode: probe(Path(sys.argv[1]), mode == "flat")
                      for mode in ("doc", "flat")}, indent=2))
