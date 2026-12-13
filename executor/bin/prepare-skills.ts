/** Maintainer preview. Use the pinned gateway implementation without listening on a socket.
 * No hooks, account reads, publishing or dispatch. The sole retained artifact is private JSON. */
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { spawnSync } from 'node:child_process'
import type { Server } from 'node:http'
import ts from 'typescript'
import { atomic, root } from '../src/io.ts'
import { library } from '../src/skills.ts'
import { candidates, gatewayPreview, stagedPacks, sha, read, cardPath } from './upgrade-source.ts'
import baseline from '../data/executor-packs.json' with { type: 'json' }

const mode = process.argv[2]
assert.ok(process.argv.length === 3 && ['--check', '--write'].includes(mode), 'Use --check or --write.')
const work = mkdtempSync(join(realpathSync(tmpdir()), 'studio-skills-'))
console.log('Private preview', work)
const core = join(homedir(), 'agent-core')
const file = join(root, '.local', 'skill-upgrade.json')
const pin = baseline.revision
assert.match(pin, /^[0-9a-f]{40}$/)
function run(cmd: string, args: string[], input?: Buffer) {
  const r = spawnSync(cmd, args, { cwd: core, input, timeout: 30000, maxBuffer: 64 * 1024 * 1024 })
  assert.ifError(r.error)
  assert.equal(r.status, 0, r.stderr.toString().slice(0, 200))
  assert.throws(() => process.kill(r.pid, 0), { code: 'ESRCH' })
  console.log(cmd, 'exited', r.pid)
  return r.stdout
}
function request(server: Server, url: string, expected = 200) {
  // Exercise the exact request handler. No port, credentials or background server.
  assert.equal(server.listening, false)
  let status = 0
  let value: unknown
  const reply = {
    writeHead(code: number) {
      status = code
      return reply
    },
    end(body: string) {
      value = JSON.parse(body)
    },
  }
  server.emit('request', { method: 'GET', url, headers: {} }, reply)
  assert.equal(status, expected, url)
  return value as {
    revision: string
    activation?: boolean
    nextOffset: number | null
    sha256: string
    text: string
    encoding: string
    total: number
    items: { id: string; description: string }[]
    packs: typeof stagedPacks
    skills: { id: string; sha256: string; instructions: string }[]
  }
}
async function prepare() {
  const archive = run('git', ['archive', pin, 'primitives', 'scripts/stage-executor.mjs'])
  run('tar', ['-xf', '-', '-C', work], archive)
  const base = pathToFileURL(work + '/')
  const importSource = (path: string) => import(new URL(path, base).href)
  const entries = candidates(work)
  const contentById = new Map(entries.map((r) => [r.id, r]))
  assert.equal(contentById.size, entries.length)
  const compiled = ts.transpileModule(read(join(root, 'src/skill-search.ts')), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const delivery = gatewayPreview(work, compiled)
  for (const edit of [...entries, ...delivery]) {
    assert.ok(edit.path.startsWith('primitives/') && !edit.path.split('/').includes('..'))
    const target = join(work, edit.path)
    if (edit.sourceSha256) assert.equal(sha(readFileSync(target)), edit.sourceSha256)
    else assert.equal(existsSync(target), false)
    if ('keep' in edit && edit.keep) {
      const save = join(work, edit.keep)
      mkdirSync(dirname(save), { recursive: true })
      writeFileSync(save, readFileSync(target), { flag: 'wx' })
      assert.equal(sha(readFileSync(save)), edit.sourceSha256)
    }
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, edit.content)
    assert.equal(sha(readFileSync(target)), edit.sha256)
  }
  // A synthetic fixture key can never stand in for approval or the live source pin.
  const fixture = sha(JSON.stringify([...entries, ...delivery].map((r) => [r.path, r.sha256]))).slice(0, 40)
  assert.notEqual(fixture, pin)
  writeFileSync(join(work, 'REVISION'), fixture + '\n', { flag: 'wx' })
  const { createGateway } = await importSource(cardPath + 'gateway.mjs')
  const service: Server = await createGateway({ snapshot: base, revision: fixture })
  const cards = request(service, '/packs')
  assert.deepEqual(cards.packs, stagedPacks)
  assert.equal(cards.revision, fixture)
  assert.ok(!JSON.stringify(cards).includes('instructions'))
  let loads = 0
  for (const pack of cards.packs) {
    const path = '/packs/' + pack.id + '?revision=' + fixture
    const group = request(service, path)
    assert.equal(group.activation, false)
    assert.deepEqual(
      group.skills.map((s) => s.id),
      pack.skills.map((m) => m.id),
    )
    for (const member of pack.skills) {
      const loaded = request(service, path + '&skill=' + member.id)
      assert.equal(loaded.activation, false)
      assert.equal(loaded.skills.length, 1)
      assert.equal(loaded.skills[0].sha256, contentById.get(member.id)?.sha256)
      assert.equal(sha(loaded.skills[0].instructions), loaded.skills[0].sha256)
      loads++
    }
  }
  request(service, '/packs/adjacent?revision=' + pin, 409)
  request(service, '/packs/adjacent?revision=' + fixture + '&skill=debugging', 404)
  const published = new Set<string>()
  let offset: number | null = 0
  while (offset !== null) {
    const list = request(service, '/primitives?kind=skills&revision=' + fixture + '&offset=' + offset)
    for (const card of list.items) {
      assert.ok(card.description)
      assert.ok(!published.has(card.id))
      published.add(card.id)
    }
    offset = list.nextOffset
  }
  assert.equal(published.size, entries.length)
  for (const e of entries) {
    assert.ok(published.has(e.id))
    assert.equal(request(service, '/primitives?kind=skills&q=' + e.id).items[0]?.id, e.id)
    assert.ok(
      e.content.startsWith('---\nname: ' + e.id + '\n') ||
        e.content
          .split('\n---')[0]
          .split('\n')
          .includes('name: ' + e.id),
    )
    assert.ok(Buffer.byteLength(e.content) <= 48 * 1024, e.id)
    assert.ok(e.check.near === 'native' || contentById.has(e.check.near))
    let start: number | null = 0
    let body = ''
    while (start !== null) {
      const page = request(
        service,
        '/primitives/read?kind=skills&id=' + e.id + '&revision=' + fixture + '&offset=' + start,
      )
      assert.equal(page.sha256, e.sha256)
      body += page.text
      start = page.nextOffset
      if (start !== null) assert.equal(Buffer.byteLength(body), start)
    }
    assert.equal(sha(body), e.sha256)
  }
  for (const [q, id] of [
    ['what becomes possible', 'mapping-adjacent-possibilities'],
    ['big file', 'navigating-big-files'],
    ['skill quality', 'skill-review'],
  ]) {
    assert.equal(request(service, '/primitives?kind=skills&q=' + encodeURIComponent(q)).items[0]?.id, id)
  }
  const oldManual = request(
    service,
    '/primitives/read?kind=skills&id=claude-drawing&file=references/manual.md&revision=' + fixture,
  )
  assert.equal(oldManual.sha256, contentById.get('claude-drawing')!.sourceSha256)
  assert.equal(service.listening, false)
  // Match the upstream exporter's own test version. No installation or download is performed.
  const { indexPrimitives } = await importSource(cardPath + 'catalog.mjs')
  const { exportApp } = await importSource('scripts/stage-executor.mjs')
  const index = await indexPrimitives(base)
  const target = join(work, 'export')
  const app = await exportApp(index, fixture, target, '0.0.1-beta.148')
  for (const e of entries) {
    const native = read(join(target, 'skills', e.id, 'SKILL.md'))
    assert.ok(native.startsWith('---\nname: ' + e.id + '\ndescription: '), e.id)
    for (const ref of e.existingChecks) assert.ok(existsSync(join(dirname(join(work, e.path)), ref)))
  }
  const result = {
    selectedMembers: loads,
    packs: cards.packs.length,
    shared: library.length,
    additions: entries.length - library.length,
    entryBytesBefore: baseline.bytes,
    entryBytesAfter: entries
      .filter((e) => e.sourceSha256)
      .reduce((n, e) => n + Buffer.byteLength(e.content), 0),
    exportedEntries: app.skills,
    exportedFiles: app.count,
  }
  console.log(result)
  const order = {
    agent:
      'Use an independent evaluator for the selected skill. Read only that method and the files its checks require. Keep source trust, judgment and execution authority separate.',
    work: 'Take one id. Check its source SHA and existing evaluations, compare the original to the candidate, reconcile conflicting instructions and make the smallest useful change in an authorized isolated checkout. Do not publish, edit host instructions or contact a live service.',
    verification:
      'Use the positive case, its near miss, a fresh paraphrase and a competent native attempt on the same input. Check accuracy, scope, corrections, observed cost and operator interventions. Record unknowns. Reject quality loss. A search hit alone proves no benefit.',
  }
  return {
    format: 1,
    baseRevision: pin,
    stage: 'private candidate',
    published: false,
    order,
    result,
    entries,
    delivery,
  }
}
try {
  const packet = JSON.stringify(await prepare(), null, 2) + '\n'
  if (mode === '--write') await atomic(file, packet)
  else assert.equal(sha(read(file)), sha(packet), 'Private candidate is stale')
  console.log('Verified candidate', sha(packet), file)
} finally {
  rmSync(work, { recursive: true, force: true })
  assert.ok(!existsSync(work))
  console.log('Removed and verified', work)
}
