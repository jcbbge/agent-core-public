import {
  accessSync,
  constants,
  lstatSync,
  mkdirSync,
  readlinkSync,
  realpathSync,
  symlinkSync,
  unlinkSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

const repo = dirname(dirname(fileURLToPath(import.meta.url)))
// Install a client and its shared authentication helper. Harness skill trees are never targets.
const links = ['const', 'executor-mcp-auth'].map((name) => ({
  file: join(homedir(), '.local/bin', name),
  source: join(repo, 'bin', name),
}))
function state({ file, source }: (typeof links)[number]) {
  const stat = lstatSync(file, { throwIfNoEntry: false })
  return !stat ? 'empty' : stat.isSymbolicLink() && readlinkSync(file) === source ? 'owned' : 'foreign'
}
const flags = process.argv.slice(2)
const remove = flags.includes('--remove')
const json = flags.includes('--json')
const dry = flags.includes('--check')
const changed: typeof links = []
try {
  if (flags.some((flag) => !['--remove', '--check', '--json'].includes(flag)) || (dry && remove))
    throw Error('Use --check or --remove with optional --json.')
  if (!remove) {
    for (const link of links) accessSync(link.source, constants.X_OK)
    accessSync(join(repo, 'node_modules/.bin/executor'), constants.X_OK)
    accessSync(join(repo, 'src/cli.ts'), constants.R_OK)
    accessSync(join(repo, 'node_modules/typescript/package.json'), constants.R_OK)
    accessSync(join(repo, 'node_modules/effect/package.json'), constants.R_OK)
    accessSync(join(repo, 'node_modules/@modelcontextprotocol/sdk/package.json'), constants.R_OK)
    const conflicts = links.filter((l) => state(l) === 'foreign')
    if (conflicts.length) throw Error('Existing entry preserved at ' + conflicts.map((l) => l.file).join(', '))
  }
  if (!dry)
    for (const l of links) {
      if (remove && state(l) === 'owned') {
        unlinkSync(l.file)
        changed.push(l)
      } else if (!remove && state(l) === 'empty') {
        mkdirSync(dirname(l.file), { recursive: true, mode: 0o700 })
        symlinkSync(l.source, l.file)
        changed.push(l)
      }
    }
  const report = links.map((l) => ({ ...l, state: state(l) }))
  for (const l of report) {
    if (!remove && !dry && (l.state !== 'owned' || realpathSync(l.file) !== realpathSync(l.source)))
      throw Error('Verification failed at ' + l.file)
    if (remove && l.state === 'owned') throw Error('Owned link still present at ' + l.file)
  }
  console.log(
    json
      ? JSON.stringify({ links: report, changed: changed.map((l) => l.file) })
      : report.map((l) => l.state + ' · ' + l.file).join('\n'),
  )
} catch (err) {
  if (!remove) for (const l of changed.reverse()) if (state(l) === 'owned') unlinkSync(l.file)
  const error = err instanceof Error ? err.message : 'Unable to verify installation.'
  console.error(json ? JSON.stringify({ error }) : error)
  process.exitCode = 1
}
