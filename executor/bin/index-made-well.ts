/** Reconcile the selected Made Well revision without executing that repository or opening a store. */
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { root, runRead, atomic } from '../src/io.ts'
import catalog from '../data/catalog.json' with { type: 'json' }

const file = join(root, 'data/made-well.json')
const mode = process.argv[2]
assert.ok(mode === '--check' || mode === '--write')
const repo = join(homedir(), 'madewell')
const revision: string = mode === '--write' ? process.argv[3] : JSON.parse(readFileSync(file, 'utf8')).revision
assert.match(revision, /^[a-f0-9]{40}$/)
const blob = (b: Buffer) =>
  createHash('sha1')
    .update('blob ' + b.length + '\0')
    .update(b)
    .digest('hex')
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex')
const tree = (
  await runRead('git', [
    '-C',
    repo,
    'ls-tree',
    '-rz',
    revision,
    '--',
    'agents',
    'FOUNDATION.md',
    'src/composition.ts',
    'src/method-library.ts',
    'src/grammar.ts',
    'brainstorm',
    'skills/method-library',
    'dossiers/method-library',
    'prescriptions.json',
  ])
)
  .split('\0')
  .filter(Boolean)
const files = new Map(
  tree.map((row) => {
    const [meta, path] = row.split('\t')
    const [mode, , oid] = meta.split(' ')
    return [path, { mode, oid }]
  }),
)
const evidence: Record<string, string> = {}
function bytes(path: string) {
  const rec = files.get(path)
  assert(rec && /^100(644|755)$/.test(rec.mode), 'Missing pinned source ' + path)
  const b = readFileSync(join(repo, path))
  assert.equal(blob(b), rec.oid, 'Changed source ' + path)
  evidence[path] = sha(b)
  return b
}
const read = (path: string) => bytes(path).toString('utf8')
const foundation = read('FOUNDATION.md')
assert(foundation.includes('brainstorm() -> discovery() -> delivery() -> landing()'))
assert(foundation.includes('ideation() -> planning() -> implementation() -> verification()'))
const dossier = 'dossiers/method-library/'
const ontology = JSON.parse(read(dossier + 'ontology.json'))
for (const f of ['README', 'ANALYSIS', 'HANDOFF', 'PROMPT-COLLECTION']) read(dossier + f + '.md')
for (const f of [
  'agents/FOUNDATION.md',
  'agents/protocol.md',
  'src/composition.ts',
  'src/grammar.ts',
  'prescriptions.json',
])
  read(f)
const design = JSON.parse(read('brainstorm/pack-design.json'))
const methods = Object.fromEntries(
  [...read('src/method-library.ts').matchAll(/^\s*'(\/[^']+)': '(madewell-[a-z-]+)',/gm)].map((m) => [
    m[1],
    m[2],
  ]),
)
const order = ontology.defaultOrder
assert.deepEqual(order.outer, ['brainstorm', 'discovery', 'delivery', 'landing'])
assert.deepEqual(order.discovery, [
  'Declare()',
  'lookFirst()',
  'classify()',
  'Lenses()',
  'oneThing()',
  'route()',
  'confirm()',
])
assert.deepEqual(order.delivery, ['ideation', 'planning', 'implementation', 'verification'])
assert.equal(Object.keys(methods).length, order.discovery.length + order.delivery.length + 1)
const current = new Map(catalog.items.filter((x) => x.kind === 'skills').map((x) => [x.id, x.sha256]))
const snapshots = ['brainstorm', 'skills/method-library'].map((base) => {
  const manifest = JSON.parse(read(base + '/PROVENANCE.json'))
  const entries: Record<string, string> = {}
  for (const row of manifest.files) {
    const b = bytes(base + '/' + row.path)
    assert.equal(b.length, row.bytes)
    assert.equal(sha(b), row.sha256, row.path)
    assert.equal(blob(b), row.gitBlob)
    if (row.path.endsWith('/SKILL.md')) {
      const key = row.path.split('/').at(-2)
      assert.equal(current.get(key), row.sha256, 'Deliberate pin reconciliation required for ' + key)
      entries[key] = row.sha256
    }
  }
  assert.deepEqual(Object.keys(entries).sort(), [...manifest.skills].sort())
  return { base, revision: manifest.revision, entries }
})
const routes: Record<string, string> = {
  '/': 'madewell-working',
  '/brainstorm': design.entrypoint.skill,
  '/discovery': 'madewell-discovering',
  '/delivery': 'madewell-delivering',
  ...methods,
}
const declared = new Set(Object.keys(snapshots[1].entries))
for (const id of Object.values(routes)) assert(declared.has(id), id)
const roles = [...files.keys()]
  .filter((f) => /^agents\/[a-z]{2}-[a-z0-9-]+\.md$/.test(f))
  .sort()
  .map((path) => {
    const body = read(path)
    const header = body.split('---')[1]
    const fields = Object.fromEntries(
      header
        .split('\n')
        .filter(Boolean)
        .map((l) => l.split(': ')),
    )
    assert.deepEqual(Object.keys(fields).sort(), ['harness', 'id', 'method', 'output', 'unit', 'version', 'vm'])
    assert.equal(path, 'agents/' + fields.id + '.md')
    assert.equal(fields.output, fields.id)
    assert(fields.method === 'none' || declared.has(fields.method), fields.id)
    const slots = body
      .split('## Assignment receives')[1]
      .split('\n')
      .filter((l) => l.startsWith('- '))
      .map((l) => l.slice(2))
    assert(slots.length > 0, fields.id)
    const { id, version, unit, harness, method, output, vm } = fields
    return {
      id,
      version,
      unit,
      harness,
      method,
      output,
      vm,
      title: body.match(/^# (.+)$/m)?.[1] ?? id,
      slots,
      path,
      sha256: evidence[path],
    }
  })
assert.deepEqual(
  readdirSync(join(repo, 'agents'))
    .filter((f) => /^[a-z]{2}-.*\.md$/.test(f))
    .sort(),
  roles.map((r) => r.id + '.md'),
)
const ops = JSON.parse(readFileSync(join(repo, 'prescriptions.json'), 'utf8'))
const assignment = join(homedir(), 'handoffs/madewell-rivet-build/SECTION2-DESIGN.md')
const brief = 'ROSTER-PROMPTS-BRIEF.md'
const overlay = {
  brief,
  briefSha256: sha(readFileSync(join(homedir(), 'handoffs/madewell-rivet-build', brief))),
  name: 'SECTION2-DESIGN.md',
  sha256: sha(readFileSync(assignment)),
  status: 'Rivet design source, separate from the default grammar and live execution',
}
// Keep source pins separate. A portable package match does not establish what a VM loaded.
const result = {
  revision,
  overlay,
  order,
  routes,
  roles,
  effort: design.effortProfiles,
  posture: design.defaultPosture,
  dials: design.dials,
  contexts: design.entryContextExamples,
  snapshots,
  jobs: Object.keys(ops.jobs),
  ontology: ontology.ontology,
  evidence,
}
const data = JSON.stringify(result, null, 2) + '\n'
if (mode === '--write') await atomic(file, data)
else
  assert.equal(
    data,
    readFileSync(file, 'utf8'),
    'Reconcile changed Made Well evidence at the selected revision',
  )
console.log(
  'Made Well',
  revision.slice(0, 10),
  Object.keys(routes).length,
  'work addresses,',
  roles.length,
  'roles,',
  Object.keys(evidence).length,
  'sources,',
  new Set(snapshots.flatMap((s) => Object.keys(s.entries))).size,
  'shared method identities',
)
