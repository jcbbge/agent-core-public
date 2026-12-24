# Ephemeral VM runner

Use an ephemeral VM so the scan never touches the operator's machine and nothing survives the run. The commands below were used for a real scan of a private TypeScript monorepo.

## Push the repository in, run one command

```
boat run --no-env --push <repo-dir> --type default --keep --timeout 1800 \
  -- bash -lc "$(cat scripts/scan-js-ts.sh)"
```

- `--no-env` starts the sandbox with none of the account's stored secrets. A scan needs no credentials because the code is pushed, not cloned. Use it unless the run genuinely needs an account secret.
- `--push` copies the directory into `/home/user/<dir name>`; in a git repository only files git tracks or does not ignore. `node_modules` stays behind.
- `--keep` keeps the sandbox after the command so artifacts can be pulled. Without it the sandbox deletes itself and only the printed output survives.
- `--type default` is 4 vCPU / 8 GB. `small` is enough for a probe. `large` is rarely needed.
- `--timeout` is seconds; a full four-tool scan of ~3,400 files took 76 seconds.

The run prints the sandbox id, the pushed file count, the command output, the wall time and the cost.

## Pull artifacts out

`boat exec` returns a JSON envelope, not raw bytes. The command's stdout is the `stdout` field. Wrap the payload in markers so the envelope can be parsed safely:

```
boat exec <id> --timeout 300 -- bash -lc "echo '<<<START'; cat /home/user/report/knip.json; echo '>>>END'" > knip.raw
```

Then parse: load the envelope as JSON, take `stdout`, slice between the markers.

If the sandbox stopped, `boat resume <id>` brings it back before `exec`.

## Clean up

```
boat delete <id> --yes
boat list
```

`boat list` must show no sandboxes. Report the cost the run printed. `boat limits` shows plan and remaining machine hours.

## Fallback when no ephemeral VM is available

Run the same script locally with the report directory outside the repository, and say in the report that it ran on the operator's machine. Never write the report directory inside the repo.
