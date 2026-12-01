#!/bin/sh
# Runs the single delivery check (the same steps as ci.yml) and keeps the full logs as local
# evidence in docs/reports/logs/<name>/ (ignored by Git since the 2026-12-01 review; CI keeps
# its own logs). Usage: sh scripts/run-gate.sh <lot-name>   (the historical name G0 skips e2e)
# Meant to run inside the 'node' tool container:
#   sudo appctl run node sh scripts/run-gate.sh my-lot
# The image line below must equal compose.yaml and ci.yml (tests/tooling-consistency.test.ts).
set -u
export NO_COLOR=1
unset FORCE_COLOR
GATE="${1:?gate name}"
DIR="docs/reports/logs/${GATE}"
mkdir -p "$DIR"
SUMMARY="$DIR/summary.txt"
{
  echo "gate=$GATE"
  echo "date_utc=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "commit=$(git rev-parse HEAD 2>/dev/null || echo unknown)"
  echo "dirty=$(git status --porcelain 2>/dev/null | grep -v ' docs/reports/' | wc -l)"
  echo "node=$(node --version) npm=$(npm --version)"
  echo "image=mcr.microsoft.com/playwright:v1.65.0-noble@sha256:9beb546099e11f52d62e505537914870e01a67e0e6b00ae41da4775324e73dbe"
  echo "uname=$(uname -srm)"
} > "$SUMMARY"
STEPS="ci secret:scan audit:gate lint typecheck validate:data test build publication:check dist:manifest-write"
# AUD-018: e2e runs against the build above (no rebuild), then the artifact is re-checked.
[ "$GATE" != "G0" ] && STEPS="$STEPS test:e2e dist:manifest-check"
FAIL=0
for s in $STEPS; do
  LOG="$DIR/$(echo "$s" | tr ':' '_').log"
  case "$s" in
    ci) CMD="npm ci" ;;
    dist:manifest-write) CMD="npm run dist:manifest -- write $DIR/dist-manifest.sha256" ;;
    dist:manifest-check) CMD="npm run dist:manifest -- check $DIR/dist-manifest.sha256" ;;
    test:e2e) CMD="E2E_PREBUILT=1 npm run test:e2e" ;;
    *) CMD="npm run $s" ;;
  esac
  echo "\$ $CMD" > "$LOG"
  if sh -c "$CMD" >> "$LOG" 2>&1; then R=PASS; else R=FAIL; FAIL=1; fi
  echo "$s=$R" | tee -a "$SUMMARY"
done
echo "overall=$([ $FAIL = 0 ] && echo PASS || echo FAIL)" | tee -a "$SUMMARY"
exit $FAIL
