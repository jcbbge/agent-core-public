/** Maintainer-only. Reproduce from the trusted local Agent Core checkout, never a prompt or remote path. */
import { homedir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { atomic, root, requireThat, runRead } from '../src/io.ts'
import { packs, levels } from '../src/packs.ts'

type Source = {
  id: string
  kind: string
  entry: string
  summary: string
  files: Map<string, { bytes: Buffer; encoding: string; sha256: string }>
}
const argv = process.argv.slice(2)
const write = argv.length === 2 && argv[0] === '--write'
requireThat(write || (argv.length === 1 && argv[0] === '--check'), 'Use --check or --write FULL_COMMIT.')
const from = join(homedir(), 'agent-core')
const git = (...args: string[]) => runRead('git', ['-C', from, ...args])
const head = (await git('rev-parse', 'HEAD')).trim()
const revision: string = write
  ? argv[1]
  : JSON.parse(await readFile(join(root, 'data/catalog.json'), 'utf8')).revision
requireThat(
  /^[a-f0-9]{40}$/.test(revision) && (!write || revision === head),
  'Use a full known pin for verification. Rebuild only from the reviewed checkout.',
)
const tree = new Map(
  (await git('ls-tree', '-rz', revision, '--', 'primitives'))
    .split('\0')
    .filter(Boolean)
    .map((row) => {
      const [header, path] = row.split('\t')
      return [path, header.split(' ')[2]]
    }),
)
function verify(path: string, bytes: Buffer) {
  const digest = createHash('sha1')
    .update('blob ' + bytes.length + '\0')
    .update(bytes)
    .digest('hex')
  requireThat(tree.get(path) === digest, 'Snapshot differs at ' + path)
}
const gateway = 'primitives/mcp/skill-gateway/catalog.mjs'
verify(gateway, await readFile(join(from, gateway)))
const api = await import(pathToFileURL(join(from, gateway)).href)
const index: Map<string, Source> = await api.indexPrimitives(pathToFileURL(from + '/'))
const items: string[] = []
const refs: string[] = []
let checked = 0
for (const [key, { kind, id, entry, summary, files }] of index) {
  const main = files.get(entry)
  requireThat(main, 'Missing entry ' + key)
  items.push(JSON.stringify({ id, kind, description: summary.slice(0, 240), entry, sha256: main.sha256 }))
  for (const file of [...files.keys()].sort()) {
    const ref = files.get(file)!
    verify('primitives/' + key + '/' + file, ref.bytes)
    checked++
    if (file !== entry && ref.encoding === 'utf8')
      refs.push(JSON.stringify({ ref: key, file, sha256: ref.sha256 }))
  }
}
requireThat(checked === tree.size, 'Incomplete snapshot.')
for (const pack of Object.values(packs))
  for (const part of Object.values(pack.parts))
    for (const level of levels)
      for (const ref of part[level].slice(1))
        if (ref.startsWith('skills/')) requireThat(index.has(ref), 'Missing recipe dependency ' + ref)
for (const [name, rows] of Object.entries({ catalog: items, references: refs })) {
  const file = join(root, 'data', name + '.json')
  const body = '{\n"revision":"' + revision + '",\n"items":[\n' + rows.join(',\n') + '\n]\n}\n'
  if (write) await atomic(file, body)
  else requireThat((await readFile(file, 'utf8')) === body, 'Index drift in ' + name)
}
console.log(
  revision +
    ' · ' +
    checked +
    ' blobs checked · ' +
    items.length +
    ' entries · ' +
    refs.length +
    ' text references',
)
