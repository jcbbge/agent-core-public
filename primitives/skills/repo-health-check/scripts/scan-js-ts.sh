#!/usr/bin/env bash
# Read-only JS/TS repository health scan.
# Writes JSON artifacts to REPORT_DIR (never inside the repository) and prints a summary.
#
# Usage: scan-js-ts.sh [REPO_DIR] [REPORT_DIR] [COMPLEXITY_THRESHOLD]
set -uo pipefail

REPO="${1:-$PWD}"
REPORT="${2:-/tmp/health-report}"
THRESH="${3:-15}"

case "$REPORT" in
  "$REPO"/*) echo "REPORT_DIR must be outside the repository: $REPORT" >&2; exit 2 ;;
esac

mkdir -p "$REPORT"
cd "$REPO" || exit 1

RUN="npx --yes"
command -v bun >/dev/null 2>&1 && RUN="bunx"

# Scan roots from package.json workspaces; fall back to the repository root.
ROOTS=$(python3 - <<'PY'
import json, os
try:
    ws = json.load(open('package.json')).get('workspaces') or []
except Exception:
    ws = []
roots = []
for w in ws:
    if w.endswith('/*'):
        base = w[:-2]
        if os.path.isdir(base):
            roots += sorted(os.path.join(base, d) for d in os.listdir(base)
                            if os.path.isdir(os.path.join(base, d)))
    elif os.path.isdir(w):
        roots.append(w)
print(' '.join(roots) if roots else '.')
PY
)

TSCONFIG=""
for c in tsconfig.json tsconfig.base.json; do [ -f "$c" ] && { TSCONFIG="$c"; break; }; done

echo "== repo=$REPO"
echo "== report=$REPORT"
echo "== roots=$ROOTS"
echo "== complexity threshold=$THRESH"

echo "== install dependencies"
if [ -f bun.lock ] || [ -f bun.lockb ]; then bun install 2>&1 | tail -3
else npm install --no-audit --no-fund 2>&1 | tail -3; fi

echo "== knip: dead code, unused and undeclared dependencies"
$RUN knip@latest --reporter json > "$REPORT/knip.json" 2> "$REPORT/knip.err"
echo "knip exit=$?"

echo "== madge: import cycles"
if [ -n "$TSCONFIG" ]; then
  $RUN madge@latest --circular --extensions ts,tsx,mjs --ts-config "$TSCONFIG" $ROOTS > "$REPORT/madge.txt" 2> "$REPORT/madge.err"
else
  $RUN madge@latest --circular --extensions ts,tsx,mjs $ROOTS > "$REPORT/madge.txt" 2> "$REPORT/madge.err"
fi
echo "madge exit=$?"

echo "== jscpd: duplicated blocks"
$RUN jscpd@latest --pattern "**/*.{ts,tsx}" \
  --ignore "**/node_modules/**,**/.next/**,**/dist/**,**/build/**,**/coverage/**" \
  --min-lines 8 --min-tokens 60 --reporters json --output "$REPORT/jscpd" --silent > "$REPORT/jscpd.log" 2>&1
echo "jscpd exit=$?"

echo "== eslint: function complexity"
LINT="$REPORT/lint"
mkdir -p "$LINT"
( cd "$LINT" && bun init -y >/dev/null 2>&1 && bun add -d eslint typescript-eslint @typescript-eslint/parser >/dev/null 2>&1 )
cat > "$LINT/eslint.config.mjs" <<EOF
import tsParser from '@typescript-eslint/parser';
export default [
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parser: tsParser, ecmaVersion: 2022, sourceType: 'module' },
    rules: { complexity: ['warn', $THRESH] },
  },
];
EOF
"$LINT/node_modules/.bin/eslint" --no-config-lookup --config "$LINT/eslint.config.mjs" \
  --format json $ROOTS > "$REPORT/complexity.json" 2> "$REPORT/complexity.err"
echo "eslint exit=$?"

echo "== summary"
python3 - "$REPORT" <<'PY'
import collections, json, os, re, sys
R = sys.argv[1]
def jload(p):
    try:
        return json.load(open(p))
    except Exception:
        return None

k = jload(f'{R}/knip.json')
if k and isinstance(k.get('issues'), list):
    tot = collections.Counter()
    for it in k['issues']:
        for key, v in it.items():
            if isinstance(v, list) and v:
                tot[key] += len(v)
    print('knip:', dict(tot.most_common()))
else:
    err = open(f'{R}/knip.err').read()[:200] if os.path.exists(f'{R}/knip.err') else ''
    print('knip: unavailable', err.replace('\n', ' '))

try:
    txt = open(f'{R}/madge.txt').read()
    print('madge cycles:', len([l for l in txt.splitlines() if re.match(r'^\s*\d+\)\s', l)]))
except Exception as e:
    print('madge: unavailable', e)

j = jload(f'{R}/jscpd/jscpd-report.json')
print('jscpd:', j.get('statistics', {}).get('total') if j else 'unavailable')

c = jload(f'{R}/complexity.json')
if c:
    rows = [m for f in c for m in f.get('messages', []) if m.get('ruleId') == 'complexity']
    print('complexity over threshold:', len(rows))
else:
    print('complexity: unavailable')
PY

echo "== artifacts in $REPORT"
ls -1 "$REPORT" | head -20
