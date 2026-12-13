/** Offline maintenance. The portable report contains only pinned Agent Core identities.
 * The M5 check never loads a skill or executes a helper. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { createHash } from 'node:crypto'
import { atomic, root, runRead, requireThat } from '../src/io.ts'
import catalog from '../data/catalog.json' with { type: 'json' }
import receipt from '../data/executor-packs.json' with { type: 'json' }

const mode = process.argv[2]
requireThat(
  process.argv.length === 3 && ['--write', '--check', '--m5'].includes(mode),
  'Expected --write, --check or --m5',
)
const user = homedir()
const core = join(user, 'agent-core')
const sha = (bytes: string | Buffer) => createHash('sha256').update(bytes).digest('hex')
const skills = catalog.items.filter((i) => i.kind === 'skills')
const ids = new Map(skills.map((i) => [i.id, i.sha256]))
const git = (...args: string[]) => runRead('git', ['-C', core, ...args])
const pin = catalog.revision
requireThat(
  receipt.revision === pin && /^[a-f0-9]{40}$/.test(pin),
  'Refresh the Executor observation and catalog together.',
)
const tree = (await git('ls-tree', '-rz', pin, '--', 'primitives/skills'))
  .split('\0')
  .filter(Boolean)
  .map((row) => {
    const [meta, path] = row.split('\t')
    const [fileMode, , blob] = meta.split(' ')
    requireThat(/^100(644|755)$/.test(fileMode), 'Unexpected skill source type')
    return { path, blob }
  })
requireThat(
  tree.every((f) => ids.has(f.path.split('/')[2])),
  'Uncatalogued skill in the pinned tree.',
)
const manifest: (string | number)[][] = []
const records = skills.map((s) => {
  const folder = 'primitives/skills/' + s.id + '/'
  const paths = tree.filter((f) => f.path.startsWith(folder))
  const main = folder + s.entry
  const names = paths.map((f) => f.path.slice(folder.length))
  const pathsSet = new Set(names)
  let body = ''
  let totalBytes = 0
  for (const { path, blob } of paths) {
    const bytes = readFileSync(join(core, path))
    requireThat(
      createHash('sha1')
        .update('blob ' + bytes.length + '\0')
        .update(bytes)
        .digest('hex') === blob,
      'Source differs from pin at ' + path,
    )
    totalBytes += bytes.length
    if (path === main) body = bytes.toString('utf8')
  }
  requireThat(body && sha(body) === s.sha256, 'Entry drift for ' + s.id)
  const bytes = Buffer.byteLength(body)
  manifest.push([s.id, s.sha256, bytes, paths.length, main, pin])
  const header = body.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? ''
  const declared = header.match(/^name:\s*['"]?([^\n'"]+)/m)?.[1]?.trim() ?? null
  const checks = names.filter((n) => /^(evals|tests?)\/|(^|\/)(.*[.-])?(test|spec|evals?)\.[\w]+$/i.test(n))
  const references = names.filter((n) => n.startsWith('references/')).length
  const scripts = names.filter((n) => n.startsWith('scripts/')).length
  const unresolved = new Set<string>()
  const siblings = new Set<string>()
  // Flag relative Markdown links for review. Examples, anchor links and remote URLs are not fetched.
  const prose = body.replace(/^\x60{3}[\s\S]*?^\x60{3}.*$/gm, '')
  for (const match of prose.matchAll(/\]\(([^()\s]+)\)/g)) {
    const href = match[1].split('#')[0]
    if (!href || /^(?:[a-z]+:|\/|~|<)/i.test(href)) continue
    const filename = join('.', href).replace(/\/$/, '')
    if (filename.startsWith('../') && tree.some((f) => f.path === join(folder, filename))) {
      siblings.add(filename)
      continue
    }
    if (!pathsSet.has(filename) && !names.some((n) => n.startsWith(filename + '/')))
      unresolved.add(href.slice(0, 120))
  }
  const signals = [
    ...(declared !== s.id ? ['name'] : []),
    ...(bytes > 48 * 1024 ? ['pack-size'] : []),
    ...(bytes > 16384 ? ['paged'] : []),
    ...(unresolved.size ? ['links'] : []),
    ...(siblings.size ? ['sibling'] : []),
    ...(!checks.length ? ['no-test-file'] : []),
    ...(!header.match(/^description:/m) ? ['description'] : []),
  ]
  return {
    id: s.id,
    declared,
    bytes,
    lines: body.trimEnd().split('\n').length,
    totalBytes,
    files: paths.length,
    references,
    scripts,
    checks,
    unresolved: [...unresolved],
    siblings: [...siblings],
    signals,
  }
})
requireThat(
  receipt.manifestSha256 === sha(JSON.stringify(manifest)) &&
    tree.length === receipt.files &&
    skills.length === receipt.entries &&
    records.reduce((n, r) => n + r.bytes, 0) === receipt.bytes,
  'Local skills differ from the pinned Executor inventory.',
)
const report = { revision: pin, records }
const file = join(root, 'data/skill-audit.json')
const bytes = JSON.stringify(report, null, 2) + '\n'
if (mode === '--write') await atomic(file, bytes)
else requireThat(readFileSync(file, 'utf8') === bytes, 'Pinned skill audit drift.')
console.log('Verified', records.length, 'entries and', tree.length, 'source blobs at', pin)
if (mode === '--m5') {
  const { checkM5 } = await import('./check-m5.ts')
  checkM5()
}
