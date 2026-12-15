"""From a work directory containing proofs, before and grouped, verify each record."""
import json
from pathlib import Path


def read(name):
    return json.loads(Path(name + ".json").read_text())


def check():
    before, after = [read("proofs/" + f) for f in ("before", "after")]
    for i, record in enumerate(after["records"]):
        assert len(record["rendered"]) == 23
        for key, result in record["rendered"].items():
            old = before["records"][i]["rendered"][key]
            assert result["input"] == old["input"]
            assert not result["nonFinite"] and "error" not in result, key
            assert result["states"] == ([] if key == "radarChart" else ["abstain" if i else "favorable"]), key
            if i:
                assert result["unavailable"], key
                assert result["dash"] == int(key in {"progressRing", "predictiveChart"}), key
    assert len(after["extra"]) == 5
    for result in after["extra"]:
        assert result["states"] == ["abstain"] and not result["nonFinite"]
    valid, invalid = read("proofs/isolated")["observations"]
    assert valid["difference"] == 1 and valid["assessment"] == "favorable"
    assert invalid["difference"] is None and invalid["reason"] == "overflow"
    for version in ("before", "after"):
        for mode, rows in read(f"proofs/rows-{version}").items():
            failed = version == "before" and mode == "doc"
            assert len(rows) == 13 and sum(row["count"] for row in rows) == 35
            for row in rows:
                assert row["error"] == ("AttributeError" if failed else None)
                assert row["exact"] != failed
                assert row["grouped"] == (mode == "doc" and not failed)
            print(version, mode, {k:sum(r[k] for r in rows) for k in ("input", "output", "localNs")})
        results = read("proofs/" + version)
        for record in results["records"]:
            cards = list(record["rendered"].values())
            print(version, {k:round(sum(r[k] for r in cards), 3) for k in ("input", "output", "ms", "unavailable", "nonFinite")})
    for folder in ("before","grouped"):
        runs = read(folder + "/browser")
        assert [r["width"] for r in runs] == [320,390,1024,1440]
        print(folder, [(r["width"],r["apiBytes"],r["localMs"],r["overflow"]) for r in runs])
    assert len(read("isolated/targets")) == 12


if __name__ == "__main__":
    check()
