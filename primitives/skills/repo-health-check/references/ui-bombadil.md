# UI pass with Bombadil

Bombadil is property-based testing for web UIs: it drives a real browser, explores the app, and records violations of properties. It needs a **live origin**. It is optional — skip it when no authorized origin exists and say so in the report.

## Safety rule

Bombadil clicks, types and submits. It mutates state. Never point it at a production origin on inference alone; ask for explicit authorization, and prefer a preview or staging origin. If the only reachable origin is production, stop and report that.

## If the app cannot boot

An app that validates its environment at boot, or reads through a database that is not present, will render a loading or error state. Every default property fires on that, which is noise. Do not fake the environment to get a run. Report the blocker with the evidence: which variables are required, which services are missing, and who owns them.

## Install in the sandbox

The npm package name in the manual 404s; use the release binary.

```
URL=$(curl -sL https://api.github.com/repos/antithesihq/bombadil/releases/latest \
  | python3 -c 'import sys,json; d=json.load(sys.stdin); print(next((a["browser_download_url"] for a in d.get("assets",[]) if "x86_64-linux" in a["name"]), ""))')
[ -z "$URL" ] && URL="https://github.com/antithesihq/bombadil/releases/download/v0.9.0/bombadil-x86_64-linux"
curl -sL -o bombadil "$URL" && chmod +x bombadil && ./bombadil --version

npx --yes @puppeteer/browsers install chrome-headless-shell@stable
CHROME=$(find /home/user -maxdepth 6 -type f -name 'chrome-headless-shell' | head -1)
```

Both the API call and the asset download can fail from a sandbox IP: an unauthenticated API call may be rate-limited, and the release download was observed returning 0 bytes on four consecutive attempts. Check the size before running — a healthy binary is about 20 MB. When the sandbox cannot fetch it, download the binary on the operator's machine and push it in:

```
boat run --no-env --push <dir-containing-bombadil> --type default -- bash -lc '<install chrome, then run>'
```

## Run

```
CHROME="$CHROME" ./bombadil browser test --chrome-variant headless-shell \
  --time-limit=5m --no-screenshots --output-path /home/user/ui-test <origin>
```

No specification file is required: the defaults are used, and they already check uncaught exceptions, unhandled promise rejections, error logs and HTTP 4xx/5xx responses. Add `--specification ./spec.ts` only when the operator wants domain properties.

## Read the result

```
./bombadil trace /home/user/ui-test --json
./bombadil browser inspect /home/user/ui-test
```

`trace --json` prints one JSON object per state — action, URL, snapshots and violations — and that is what the report cites. The output path holds a single trace file (about 450 KB for a 25-second run). Exit code 2 means violations were found; 0 means the campaign finished clean. `inspect` opens an interactive web view and is for the operator, not the report.

## What to report

Each violation with the state that produced it, the action that led there, and whether it reproduces. Separate violations that indicate a real defect from those caused by an unreachable backend or a missing credential.
