"""Check public/data against the contract. Usage: python scripts/validate.py [DIR]"""
import json
import os
import sys

root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "data")


def load(rel):
    with open(os.path.join(root, rel), encoding="utf-8") as f:
        return json.load(f)


man, errors, ids, cache = load("manifest.json"), [], set(), {}
print(f"{'category':20}{'count':>7}{'image':>8}{'specs':>8}{'maker':>8}{'year':>8}")
for c in man["categories"]:
    cat = c["id"]
    idx = load(f"index/{cat}.json")
    if len(idx) != c["count"]:
        errors.append(f"{cat}: manifest count mismatch")
    if any(a["p"] < b["p"] for a, b in zip(idx, idx[1:])):
        errors.append(f"{cat}: not sorted")
    img = spec = 0
    for e in idx:
        if e["id"] in ids:
            errors.append("duplicate id " + e["id"])
        ids.add(e["id"])
        key = (cat, e["s"])
        if key not in cache:
            cache[key] = load(f"detail/{cat}/{e['s']}.json")
        d = cache[key].get(e["id"])
        if d is None:
            errors.append("unresolved " + e["id"])
            continue
        img += bool(e["img"])
        spec += bool(d["specs"])
    n = max(1, len(idx))
    print(f"{cat:20}{len(idx):7}{img / n:8.0%}{spec / n:8.0%}"
          f"{sum(bool(e['m']) for e in idx) / n:8.0%}{sum(bool(e['y']) for e in idx) / n:8.0%}")
size = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(root) for f in fs)
load("home.json")
print(f"total {len(ids)}, makers {man['makers']}, size {size / 1e6:.1f} MB, errors {len(errors)}")
for e in errors[:20]:
    print(" ", e)
sys.exit(1 if errors else 0)
