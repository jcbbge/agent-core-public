// Materialize a marked copy in existing host instruction files; preserve their other content.
import { readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
const cue = readFileSync(process.argv[2], 'utf8').trim();
const start = '<!-- agent-core-thinking-cue -->', end = '<!-- /agent-core-thinking-cue -->';
const block = `${start}\n${cue}\n${end}`;
const destinations = new Map();
for (const arg of process.argv.slice(3)) {
  try { destinations.set(realpathSync(arg), true); }
  catch (error) { if (error.code !== 'ENOENT') throw error; destinations.set(arg, false); }
}
for (const [file, present] of destinations) {
  const current = present ? readFileSync(file, 'utf8') : '';
  const first = current.indexOf(start), last = current.indexOf(end);
  if ((first < 0) !== (last < 0) || (first >= 0 && (last < first || current.lastIndexOf(start) !== first || current.lastIndexOf(end) !== last))) throw Error(`Invalid cue markers: ${file}`);
  const next = first < 0 ? `${current}${current ? (current.endsWith('\n') ? '\n' : '\n\n') : ''}${block}\n` : current.slice(0, first)+block+current.slice(last+end.length);
  if (next !== current) writeFileSync(file, next, {mode:0o600});
  console.log(`${next === current ? 'present' : 'installed'} ${file}`);
}
