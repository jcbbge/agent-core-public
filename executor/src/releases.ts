import { homedir } from 'node:os'
import { m5Rex } from './rex.ts'
import { join } from 'node:path'
import { readFile } from 'node:fs/promises'
import { requireThat, runRead, type Answer } from './io.ts'

type Reading = { label: string; source: string; status: 'ok' | 'unknown'; version?: string }
type Domain = { domain: string; published: Reading[]; installed: Reading[]; baseline: string; next: string }
const appcast = 'https://dl.superlogical.com/public/rex-app/preview-arm64/appcast.xml'
const registry = 'https://registry.npmjs.org/-/package/'
const engine = 'http://127.0.0.1:6420/metadata'
const github = 'https://api.github.com/repos/rivet-dev/rivet/releases/latest'
const semver = /^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/
function version(v: unknown) {
  requireThat(typeof v === 'string' && v.length < 96 && semver.test(v), 'Unrecognized version.')
  return v
}
function build(v: unknown, id: unknown) {
  requireThat(typeof id === 'string' && /^\d{1,10}$/.test(id), 'Missing build.')
  return version(v) + ' · build ' + id
}
async function body(url: string) {
  if (process.permission && !process.permission.has('net')) throw Error('No network.')
  const r = await fetch(url, { signal: AbortSignal.timeout(6000), redirect: 'error', credentials: 'omit' })
  requireThat(r.ok && r.body && Number(r.headers.get('content-length') ?? 0) < 2000000, 'No feed.')
  const reader = r.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      requireThat(size < 2000000, 'Unexpected feed size.')
      chunks.push(value)
    }
    return Buffer.concat(chunks).toString('utf8')
  } finally {
    await reader.cancel()
  }
}
async function check(label: string, source: string, read: () => Promise<string>): Promise<Reading> {
  try {
    return { label, source, status: 'ok', version: await read() }
  } catch {
    return { label, source, status: 'unknown' }
  }
}
function server() {
  const { source, read } = m5Rex('server.version')
  return check('M5 server', source, async () => version(JSON.parse(await read(6500)).rex_version))
}
async function rex(): Promise<Domain> {
  const plist = '/Applications/Rex.app/Contents/Info.plist'
  const read = (key: string) =>
    runRead('/usr/bin/plutil', ['-extract', key, 'raw', plist], 3500).then((s) => s.trim())
  const [mac, local, feed] = await Promise.all([
    check('Mac app', plist, async () =>
      build(await read('CFBundleShortVersionString'), await read('CFBundleVersion')),
    ),
    server(),
    check('Mac preview', appcast, async () => {
      const row = (await body(appcast)).match(/<item>([\s\S]+?)<\/item>/)?.[1] ?? ''
      return build(
        row.match(/<sparkle:shortVersionString>([^<]+)</)?.[1],
        row.match(/<sparkle:version>(\d+)</)?.[1],
      )
    }),
  ])
  const same = mac.version && mac.version === feed.version
  return {
    domain: 'rex',
    published: [feed],
    installed: [mac, local],
    baseline:
      'Rex Community MCP · 12 Dec 2026 · server/1.0.2-preview.3, mac/1.0.1-preview.2. Server notes require the signed-in changelog.',
    next:
      (same ? 'Mac build matches this feed. ' : 'Confirm the Mac build and its channel. ') +
      'Compare the M5 server with the current Rex changelog. Prove work recovery and focus preservation before upgrading.',
  }
}
const urlFor = (name: string) => registry + name.replace('/', '%2f') + '/dist-tags'
async function library(name: string) {
  const path = join(homedir(), 'rivet-node', 'node_modules', name, 'package.json')
  const url = urlFor(name)
  return Promise.all([
    check(name, url, async () => version(JSON.parse(await body(url)).latest)),
    check('M5 ' + name, path, async () => {
      const p = JSON.parse(await readFile(path, 'utf8'))
      requireThat(p.name === name, 'Wrong package.')
      return version(p.version)
    }),
  ])
}
async function rivet(): Promise<Domain> {
  const [kit, effect, up, running] = await Promise.all([
    library('rivetkit'),
    library('@rivetkit/effect'),
    check('Engine stable', github, async () => {
      const r = JSON.parse(await body(github))
      requireThat(r.prerelease === false && r.draft === false, 'Unpublished engine.')
      return version(r.tag_name.replace(/^v/, ''))
    }),
    check('Hive engine via M5', engine, async () => {
      const r = JSON.parse(await body(engine))
      requireThat(r.runtime === 'engine', 'Unexpected runtime.')
      return version(r.version)
    }),
  ])
  const match = [kit, effect, [up, running]].every(([a, b]) => a.version && a.version === b.version)
  return {
    domain: 'rivet',
    published: [up, kit[0], effect[0]],
    installed: [running, kit[1], effect[1]],
    baseline:
      '12 Dec 2026 · Hive rivet-node dcb70a3 lockfile, RivetKit and Effect adapter 3.1.3. Running workers require their own proof.',
    next: match
      ? 'The engine and M5 packages match the checked feeds. Use const oracle rivet for fleet evidence.'
      : 'Check the affected engine or client before changing pins. Confirm one real WorkUnit through the change.',
  }
}
async function executor(): Promise<Domain> {
  const url = urlFor('executor')
  const tags = body(url).then((s) => JSON.parse(s))
  const published = await Promise.all(
    ['latest', 'beta'].map((tag) => check('npm ' + tag, url, async () => version((await tags)[tag]))),
  )
  const reviewed = published[0].version === '1.6.11' && published[1].version === '2.0.0-beta.89'
  const changed = published.every((r) => r.status === 'ok') && !reviewed
  return {
    domain: 'executor',
    published,
    installed: [
      {
        label: 'Hive image now',
        source: 'Hive · executor-pilot · running image labels, separate host read required',
        status: 'unknown',
      },
    ],
    baseline:
      '12 Dec 2026 16:43 UTC · Hive Docker · executor-pilot 1.6.10 · image b9e001775d3e. A registry tag cannot identify the running self-hosted image.',
    next:
      (reviewed
        ? 'Keep the pinned gateway. Explore beta.89 limits a listing to 64 skills and each skill to 64 files. At 47fb58a the catalog has 95 skills and two exceed that file count. '
        : changed
          ? 'A channel changed since 1.6.11 and 2.0.0-beta.89. Review its self-hosted compatibility and listing limits. '
          : 'Publication evidence is incomplete. Recheck the missing channel. ') +
      'See docs/ADOPTION.md before testing a migration or event route.',
  }
}
export async function releases(args: string[]): Promise<Answer> {
  const choices = { rex, rivet, executor }
  requireThat(
    args.length <= 1 && (!args.length || Object.hasOwn(choices, args[0])),
    'Use const releases [rex|rivet|executor].',
  )
  const domains = await Promise.all(
    Object.entries(choices)
      .filter(([key]) => !args.length || args[0] === key)
      .map(([, run]) => run()),
  )
  const observedAt = new Date().toISOString()
  const rows = (list: Reading[]) => list.map((r) => r.label + ' ' + (r.version ?? 'UNKNOWN')).join(' · ')
  return {
    data: { observedAt, domains },
    text: [
      'Release observations · ' + observedAt,
      ...domains.map((d) =>
        [
          '',
          d.domain.toUpperCase(),
          'Published · ' + rows(d.published),
          'Installed · ' + rows(d.installed),
          'Prior reading · ' + d.baseline,
          'Next · ' + d.next,
        ].join('\n'),
      ),
    ].join('\n'),
  }
}
