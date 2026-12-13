---
name: navigating-big-files
description: Read just the necessary symbols or lines in a large local source file through the M5 Executor workspace.
triggers:
  - big file
  - huge file
  - enterprise
  - god class
  - 30000 lines
  - large file
  - navigate file
  - bigfile
---

# Find the smallest useful excerpt

Start with what the caller knows. If an excerpt already answers the question, use it and stop. Keep project text, symbols and paths inside the authorized workspace.

On M5, Constellation uses the local Executor action, `tools.source.bigfile`. In the authorized Git directory, `const code --json` takes a program on stdin. Use a relative source path. For a trace with a known line, the entire program can be

```js
return await tools.source.bigfile({file:"src/ledger.ts",op:"context",line:12480})
```

This returns the enclosing symbol if known, the file, line, snapshot hash and parse status. A trace alone can be enough. Choose the operation that answers the actual question.

| Starting evidence | Operation | When to go further |
|---|---|---|
| A line number | `context` with `line` | For the code itself, request a narrow `slice`. |
| A literal fragment | `grep` with `query` | Inspect a matching line. Narrow the search if truncated. No regular expressions. |
| Part of a declaration name | `symbols` with optional `query` | Use an exact qualified name for `peek`. Disambiguate duplicates first. |
| A known symbol | `peek` with `symbol` | If larger than 400 lines, read the relevant branch with `slice`. |
| A line range | `slice` with `start` and `end` | One-based inclusive, up to 400 lines. Narrow again if the byte limit applies. |
| Only the filename | `stats` or `load` | Both report shape. No warmup call is necessary. |

Supported here are PHP, JavaScript, TypeScript and TSX sources within host limits. Combine dependent reads in one program where practical. If the hash changes across reads, relocate the target before drawing a conclusion. A missing symbol or parse error calls for direct text evidence.

Cite the relative path, line range, hash, relevant excerpt and any truncation. This is a read-only method. When the action is unavailable, use an authorized bounded local read if sufficient and identify what remains unknown. Never transfer a project to a remote gateway to make a local example work.
