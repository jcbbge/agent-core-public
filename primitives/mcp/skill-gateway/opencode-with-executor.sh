#!/bin/sh
# Launcher: mint no credentials and store none; reuse the host's current member token.
set -eu
if auth=$("$HOME/.local/bin/executor-mcp-auth" --value); then
  AGENT_CORE_EXECUTOR_AUTH=$auth
  export AGENT_CORE_EXECUTOR_AUTH
else
  printf '%s\n' 'Executor unavailable; continuing without Agent Core.' >&2
fi
for bin in "$HOME/.opencode/bin/opencode" "$HOME/.local/lib/node_modules/opencode-ai/bin/opencode.exe" /opt/homebrew/bin/opencode /usr/local/bin/opencode; do
  if [ -x "$bin" ]; then exec "$bin" "$@"; fi
done
printf '%s\n' 'No OpenCode binary installed.' >&2
exit 127
