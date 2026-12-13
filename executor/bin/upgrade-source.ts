import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { root } from '../src/io.ts'
import { library } from '../src/skills.ts'
import receipt from '../data/executor-packs.json' with { type: 'json' }
import additions from '../upgrade/checks.json' with { type: 'json' }

export const sha = (value: string | Buffer) => createHash('sha256').update(value).digest('hex')
export const read = (path: string) => readFileSync(path, 'utf8')
export const filename = (id: string) => 'primitives/skills/' + id + '/SKILL.md'
export const cardPath = 'primitives/mcp/skill-gateway/'
export const stagedPacks = receipt.packs
export const changes = ['claude-drawing', 'retro', 'fresh-eyes-review', 'step-workflow']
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
  const fields = alter(
    header,
    /^description:[ \t]*.*(?:\r?\n[ \t]+.*)*/m,
    'description: ' + JSON.stringify(description),
  )
  if (id === 'claude-drawing') assert.match(fields, /^name: claude-drawing$/m)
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
