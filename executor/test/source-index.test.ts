import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { project } from './source-fixture.ts'

function snapshot(repo: string) {
  // TMPDIR, HOME and the Git project all live here. Include hidden paths, hooks and indexes.
  const tree = () => readdirSync(dirname(repo), { recursive: true }).sort()
  const before = tree()
  const config = () => readFileSync(join(repo, '.git/config'), 'utf8')
  const original = config()
  return () => {
    assert.deepEqual(tree(), before, 'temporary indexes, hooks or scratch files survived')
    assert.equal(config(), original, 'repository settings changed')
  }
}

for (const [action, query] of [
  ['graph', 'priceForGuests'],
  ['meaning', 'calculate guest pricing'],
] as const) {
  test('Source ' + action + ' limits the index to the requested files and leaves no project changes', (t) => {
    const { repo, write, execute, refuse } = project(t)
    const pricing = 'export function priceForGuests(count:number, rate:number){\n  return count * rate;\n}\n'
    write('price.ts', pricing)
    write(
      'invoice.ts',
      'import { priceForGuests } from "./price";\nexport function invoice(){ return priceForGuests(4, 20); }\n',
    )
    write('.gitignore', 'ignored.ts\n')
    for (const file of ['ignored.ts', 'unlisted.ts']) write(file, pricing + '// FORBIDDEN_FIXTURE_CONTENT')

    const unchanged = snapshot(repo)
    const call = (files: string[], relation?: string) =>
      'return await tools.source.' + action + '(' + JSON.stringify({ files, query, relation }) + ')'
    const reply = execute(call(['price.ts', 'invoice.ts']))
    unchanged()
    assert.equal(reply.ok, true, JSON.stringify(reply.error))
    const matches = reply.data.matches
    assert.ok(Array.isArray(matches) && matches.length)
    assert.doesNotMatch(JSON.stringify(reply), /unlisted\.ts|ignored\.ts/)
    if (action === 'graph') {
      assert.ok(matches.some((m) => m.file === 'price.ts' && m.name === 'priceForGuests' && m.line === 1))
      const callers = execute(call(['price.ts', 'invoice.ts'], 'callers'))
      unchanged()
      assert.equal(callers.ok, true, JSON.stringify(callers.error))
      assert.ok(
        Array.isArray(callers.data.matches) &&
          callers.data.matches.some((m: { file: string }) => m.file === 'invoice.ts'),
      )
      assert.doesNotMatch(JSON.stringify(callers), /unlisted\.ts|ignored\.ts/)
    } else {
      assert.match(JSON.stringify(matches), /priceForGuests/)
    }
    refuse(call(['price.ts', 'ignored.ts']))
    unchanged()
  })
}

test('Source php locates the Board method reference in Score.php without retaining an index', (t) => {
  const { repo, write, execute, refuse } = project(t)
  write('Board.php', '<?php\nclass Board {\n  public function flip(): int {return 1;}\n}\n')
  const score = '<?php\nfunction score(Board $board): int {\n  return $board->flip();\n}\n'
  write('Score.php', score)
  write('.gitignore', 'ignored.php\n')
  for (const file of ['ignored.php', 'unlisted.php']) write(file, score + '// FORBIDDEN_FIXTURE_CONTENT')
  const unchanged = snapshot(repo)
  const call = (files: string[]) =>
    'return await tools.source.php(' + JSON.stringify({ files, className: 'Board', member: 'flip' }) + ')'
  const reply = execute(call(['Board.php', 'Score.php']))
  unchanged()
  assert.equal(reply.ok, true, JSON.stringify(reply.error))
  const matches = reply.data.matches
  assert.ok(Array.isArray(matches) && matches.some((m) => m.file === 'Score.php' && m.line === 3))
  assert.doesNotMatch(JSON.stringify(reply), /unlisted\.php|ignored\.php/)
  refuse(call(['Board.php', 'ignored.php']))
  unchanged()
})
