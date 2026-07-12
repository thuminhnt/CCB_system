import json
from pathlib import Path

print("=== Production preview (4173) ===")
for name in ["lighthouse-prod-home", "lighthouse-prod-history", "lighthouse-prod-news"]:
    p = Path(name + ".json")
    if not p.exists():
        print(name, "MISSING")
        continue
    d = json.loads(p.read_text(encoding="utf-8"))
    perf = d["categories"]["performance"]["score"]
    a = d["audits"]

    def ms(k):
        v = a.get(k, {}).get("numericValue")
        return None if v is None else round(v)

    print(
        f"{name}: score={perf} LCP={ms('largest-contentful-paint')}ms "
        f"FCP={ms('first-contentful-paint')}ms TBT={ms('total-blocking-time')}ms "
        f"CLS={a.get('cumulative-layout-shift', {}).get('numericValue')}"
    )
