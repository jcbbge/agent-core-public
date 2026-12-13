import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { root } from '../src/io.ts'
import { library } from '../src/skills.ts'
import { workshop } from '../src/workshop.ts'
import receipt from '../data/executor-packs.json' with { type: 'json' }
import additions from '../upgrade/checks.json' with { type: 'json' }

export const sha = (value: string | Buffer) => createHash('sha256').update(value).digest('hex')
export const read = (path: string) => readFileSync(path, 'utf8')
export const filename = (id: string) => 'primitives/skills/' + id + '/SKILL.md'
export const cardPath = 'primitives/mcp/skill-gateway/'
export const stagedPacks = [
  ...receipt.packs,
  ...Object.entries(workshop).map(([id, p]) => {
    const members = library.filter((s) => s.memberships.some((m) => m.id === id))
    const order = Object.values(p.parts).flatMap((part) =>
      [part.light, part.focused, part.deep].flatMap((step) => step.slice(1)),
    )
    const first = (key: string) => order.indexOf('skills/' + key)
    return {
      id,
      title: p.name,
      when: p.when,
      skills: members.sort((a, b) => first(a.id) - first(b.id)).map((s) => ({ id: s.id, role: s.title })),
    }
  }),
]
export const changes = ['navigating-big-files', 'claude-drawing', 'retro', 'fresh-eyes-review', 'step-workflow']
const front = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/
function alter(source: string, from: string | RegExp, to: string) {
  const result = source.replace(from, () => to)
  assert.notEqual(result, source, 'Source no longer matches reviewed edit ' + String(from).slice(0, 70))
  return result
}
function entry(item: (typeof library)[number], source: string) {
  const { id, title, when, refinement } = item
  const header = source.match(front)?.[1]
  assert.ok(header)
  const description = title + '. ' + when
  assert.ok(description.length <= 240 && !description.includes('"'))
  let fields = alter(
    header,
    /^description:[ \t]*.*(?:\r?\n[ \t]+.*)*/m,
    'description: ' + JSON.stringify(description),
  )
  if (id === 'claude-drawing') fields = alter(fields, /^name:.*$/m, 'name: ' + id)
  let body = source.replace(front, '').trimStart()
  if (changes.includes(id)) body = read(join(root, 'upgrade/entries', id + '.md'))
  else if (id === 'building-with-solidjs')
    body = alter(body, /^\*\*If the project has .*solidjs-2\.0.*$/m, refinement)
  else {
    if (id === 'micro-animation-director')
      body = alter(
        body,
        '[Emil Design Engineering](../emil-design-eng/SKILL.md)',
        'the separately pinned skills/emil-design-eng guide',
      )
    const heading = body.match(/^# [^\r\n]+\r?\n/)?.[0] ?? ''
    body = heading + (heading ? '\n' : '') + refinement + '\n\n' + body.slice(heading.length).trimStart()
  }
  return '---\n' + fields + '\n---\n\n' + body
}

export function candidates(snapshot: string) {
  const original = library.map((item) => {
    const { id, sha256, probe, pass, instead, near, facts, refinement, memberships } = item
    const path = filename(id)
    const source = read(join(snapshot, path))
    assert.equal(sha(source), sha256)
    const content = entry(item, source)
    const keep = id === 'claude-drawing' ? path.replace('SKILL.md', 'references/manual.md') : null
    const change = changes.includes(id)
      ? 'rewrite'
      : id === 'building-with-solidjs' || id === 'micro-animation-director'
        ? 'reference repair'
        : 'targeted edit'
    const check = { probe, pass, instead, near }
    return {
      id,
      path,
      sourceSha256: sha256,
      keep,
      sha256: sha(content),
      change,
      refinement,
      check,
      existingChecks: facts.checks,
      packs: memberships.map((m) => m.id),
      content,
    }
  })
  const proposed = additions.map(({ id, ...check }) => {
    assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/)
    const content = read(join(root, 'upgrade/new', id + '.md'))
    assert.ok(content.startsWith('---\nname: ' + id + '\ndescription: '))
    return {
      id,
      path: filename(id),
      sourceSha256: null,
      keep: null,
      sha256: sha(content),
      change: 'new',
      check,
      existingChecks: [],
      packs: [],
      content,
    }
  })
  return [...original, ...proposed]
}

export function gatewayPreview(snapshot: string, compiledSearch: string) {
  const at = (name: string) => read(join(snapshot, cardPath, name))
  const packData = stagedPacks.map(({ skills, ...card }) => ({
    ...card,
    skills: skills.map((s) => [s.id, s.role]),
  }))
  const ids = packData.map((p) => p.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const p of packData) {
    assert.match(p.id, /^[a-z]+$/)
    assert.ok(p.skills.length)
  }
  const gateway = alter(
    at('gateway.mjs'),
    /const packs = \[[\s\S]*?\n\];/,
    'const packs = ' + JSON.stringify(packData, null, 2) + ';',
  )
  const schema = JSON.parse(at('openapi.json'))
  const param = schema.paths['/packs/{packId}'].get.parameters.find(
    (p: { name: string }) => p.name === 'packId',
  )
  assert.deepEqual(
    param.schema.enum,
    receipt.packs.map((p) => p.id),
  )
  param.schema.enum = ids
  schema.paths['/packs'].get.summary = 'Choose a skill pack by the obstacle or role. Skip routine work.'
  schema.paths['/primitives'].get.summary =
    'Find exact items or rank skills by a short non-sensitive phrase. Never send private context. Up to 20 cards per page.'
  // Keep the shipping footprint at three files and the existing four endpoints.
  // Emit only positive search fields. The private probes and local installation inventory never ship.
  const discover = library.map(({ id, title, when, terms, cues, description }) => ({
    id,
    title,
    when,
    terms,
    cues,
    description,
  }))
  const ranking = compiledSearch + '\nconst rankedSkills=skillSearch(' + JSON.stringify(discover) + ');\n'
  let catalog = alter(
    at('catalog.mjs'),
    '    const cards = [];',
    `    const query = (params.get('q') ?? '').trim();
    const ranked = query && (!kind || kind === 'skills') ? rankedSkills(query) : [];
    const ranks = new Map(ranked.map((hit, i) => [hit.id, i]));
    const cards = [];`,
  )
  catalog = alter(
    catalog,
    'if (!words.every(word => haystack.includes(word))) continue;',
    `if (!words.every(word => haystack.includes(word)) && !(item.kind === 'skills' && ranks.has(item.id))) continue;`,
  )
  catalog = alter(
    catalog,
    '    const items = cards.slice(offset, offset + 20);',
    `    const priority = item => item.id === query.toLowerCase() ? -1 : item.kind === 'skills' && ranks.has(item.id) ? ranks.get(item.id) : ranks.size;
    if (query) cards.sort((a,b) => priority(a)-priority(b));
    const items = cards.slice(offset, offset + 20);`,
  )
  return Object.entries({
    'gateway.mjs': gateway,
    'catalog.mjs': catalog + '\n' + ranking,
    'openapi.json': JSON.stringify(schema, null, 2) + '\n',
  }).map(([name, content]) => ({
    path: cardPath + name,
    sourceSha256: sha(at(name)),
    sha256: sha(content),
    content,
  }))
}
