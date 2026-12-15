set -eu
for d in old isolated; do
  cp src/scripts/consumers/check.mjs "$d/"
  f="$d/node_modules/@blueprint-modular/core/dist/artifact/bpm-artifact.cjs"
  node "$f" src/scripts/consumers/extreme.json >"proofs/$d.html"
  node "$f" --inspect "proofs/$d.html" >"proofs/$d.json"
done
(cd old && node check.mjs >../proofs/before.json)
(cd isolated && node check.mjs >../proofs/after.json)
cp src/scripts/consumers/targets.mjs isolated/
(cd isolated && node targets.mjs && python ../src/scripts/consumers/targets.py)
