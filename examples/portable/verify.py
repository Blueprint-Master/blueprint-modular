"""Cross-host checks. A successful result still requires a human review before release."""
import hashlib, json, re, sys, zipfile
from pathlib import Path

def read(name):return json.loads(Path(name).read_text())
def require(assertion, message):
    if not assertion: raise SystemExit(message)
manifest=read("manifest.sha256.json")
require(set(manifest)=={"screen.js","screen.css","check.js","index.html","NOTICE.txt","dm.woff2"},"Incomplete manifest")
for folder in ("site","extension","desktop","android/assets"):
    for file,h in manifest.items():
        require(hashlib.sha256((Path(folder)/file).read_bytes()).hexdigest()==h,f"Drift in {folder}/{file}")
print("Matching assets across 4 distributions")
audit=read("evidence/audit.json")
require(len(audit)==188,"Catalogue mismatch")
for key,states in audit.items():
    require(set(states)=={"360-light","360-dark","1280-light","1280-dark"},f"Missing state for {key}")
    require(all(not (s["errors"] or s["issues"] or s["overflow"]) for s in states.values()),f"Review {key}")
print("Automated checks passed on 188 fixtures, 4 states")
active=read("evidence/active.json")
require(set(active)=={"tour","offlineIndicator","commandPalette"},"Missing active controls")
for key,states in active.items():
    require(set(states)==set(audit[key]),"Incomplete active checks")
    require(all(not (s["issues"] or s["overflow"]) for s in states.values()),f"Review open state of {key}")
print("Additional exercises passed for all three hidden controls")
results=read("evidence/results.json")
require(len(results)==12 and all(row[2]=="PASS 28" for row in results),"Incomplete browser tests")
if len(sys.argv)==2 and sys.argv[1]=="--assets":
    print("Preview only. Installed extension and Android execution not required in this mode.")
    sys.exit(0)
require({(r[0],r[1]) for r in results}=={(h,w) for h in ["web","local","extension"] for w in [320,384,768,1280]},
        "Installed Chrome extension has not been verified. A standalone popup is insufficient.")
require(len(sys.argv)==3,"Usage: python verify.py tested-probe.apk fresh-android.log")
with zipfile.ZipFile(sys.argv[1]) as apk:
    for file,h in manifest.items():
        require(hashlib.sha256(apk.read("assets/"+file)).hexdigest()==h,f"APK drift: {file}")
require(re.search(r"MODULAR_QA PASS 28 \d+ font mounted layout target quantity dialog choice round specimen recall swatch tasks zones tags reveal hidden denied no-default both undo focus search clear dark en retry filter overflow",Path(sys.argv[2]).read_text()),"Missing Android proof")
print("Automated checks passed. Human review and physical device checks still required.")
