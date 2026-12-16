# Keep the reference revision with the scores so a later solver can be checked against the same baseline.
"""Record the former Python solver's outputs for synthetic fixtures only."""
from collections import Counter
import json
from pathlib import Path
import subprocess
import sys

repo = Path(sys.argv[1]).resolve()
commit = subprocess.check_output(["git", "-C", str(repo), "rev-parse", "HEAD"], text=True).strip()
dirty = subprocess.check_output(["git", "-C", str(repo), "status", "--porcelain", "--", "Yukari Codes"], text=True)
if dirty:
    raise SystemExit("Use a clean legacy checkout for this comparison.")
sys.path.insert(0, str(repo / "Yukari Codes"))
from optimizer import NoFeasibleAssignmentError, optimize

fixtures = Path(__file__).with_name("fixtures")
results = []
# Compare objective values across implementations; tied assignments may differ in membership.
for case in json.loads((fixtures / "exact.json").read_text(encoding="utf-8"))["cases"]:
    for mode, floor in [("MAXIMIN", 4), ("SUM", 4), ("THRESHOLD", 5), ("THRESHOLD", 10)]:
        try:
            result = optimize(case["values"], mode=mode, threshold=floor,
                              team_size_counts=Counter(case["sizes"]))
            score = {"total": result.total}
            if mode == "MAXIMIN":
                score["minimum"] = result.minimum
        except NoFeasibleAssignmentError:
            score = None
        results.append({"id": case["id"], "mode": mode, "floor": floor, "score": score})

print(json.dumps({"pythonCommit": commit, "results": results}, ensure_ascii=False, indent=2))
