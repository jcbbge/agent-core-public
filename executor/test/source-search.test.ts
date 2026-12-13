import assert from 'node:assert/strict'
import { symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { launcher, project } from './source-fixture.ts'

test('Source search distinguishes filenames, exact text, calls and enclosing definitions', (t) => {
  const { repo, write, execute } = project(t)
  write(
    'src/invoice.ts',
    [
      '// bill(commentOnly)',
      'export function settleInvoice(invoice: number) {',
      '  const label = "invoice[paid]"',
      '  return bill(invoice)',
      '}',
    ].join('\n'),
  )
  write('src/other.ts', '// invoice[paid]')
  write('src/decoy.ts', '// invoicep')
  write('.gitignore', 'private/\n')
  const ignored = write('private/invoice.ts', '// invoice[paid] FORBIDDEN_FIXTURE_CONTENT')
  symlinkSync(ignored, join(repo, 'invoice-link.ts'))
  const result = execute(`
    const file='src/invoice.ts'
    const query='invoice[paid]'
    return {
      files:await tools.source.files({query:'invoice'}),
      text:await tools.source.text({query}),
      scoped:await tools.source.text({file,query}),
      pattern:await tools.source.pattern({file,pattern:'bill($X)'}),
      outline:await tools.source.outline({file})
    }
  `)
  for (const op of ['files', 'text', 'scoped', 'pattern', 'outline'])
    assert.equal(result[op]?.ok, true, op + ' ' + JSON.stringify(result[op]?.error))
  const files = result.files.data.files
  assert.equal(files.length, 1)
  assert.match(JSON.stringify(files), /src\/invoice\.ts/)
  const hits = result.text.data.hits
  assert.equal(hits.length, 2)
  for (const path of ['src/invoice.ts', 'src/other.ts']) assert.ok(JSON.stringify(hits).includes(path), path)
  assert.equal(result.scoped.data.hits.length, 1)
  const matches = JSON.stringify(result.pattern.data)
  assert.match(matches, /bill\(invoice\)/)
  assert.doesNotMatch(matches, /bill\(commentOnly\)/)
  assert.match(JSON.stringify(result.outline.data), /settleInvoice/)
})

test('Source search pack offers guidance without activating a tool', (t) => {
  const { run } = project(t)
  const r = run(launcher, ['pack', 'code-search', '--effort', 'focused', '--json'])
  assert.equal(r.status, 0, r.stderr)
  const pack = JSON.parse(r.stdout)
  assert.equal(pack.id, 'code-search')
  assert.equal(pack.effort, 'focused')
  assert.equal(pack.activation, false)
  assert.ok(pack.steps.some((s: { action: string }) => s.action.trim()))
})
