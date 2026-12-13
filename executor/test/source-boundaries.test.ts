import assert from 'node:assert/strict'
import { existsSync, linkSync, symlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { project } from './source-fixture.ts'

test('Big File navigates named JavaScript, TSX and PHP methods in one local program', (t) => {
  const { write, execute } = project(t)
  write('view.js', 'class View {\n  render() { return "js-label" }\n}')
  write('view.tsx', 'class View {\n  render() { return <p>tsx-label</p> }\n}')
  write('view.php', '<?php\nclass View {\n  public function render() { return "php-label"; }\n}')
  const methods = execute(`
    const peek = file => tools.source.bigfile({file, op:"peek", symbol:"View.render"})
    return [await peek("view.js"),await peek("view.tsx"),await peek("view.php")]
  `)
  for (const [index, lang] of ['js', 'tsx', 'php'].entries()) {
    const method = methods[index]
    assert.equal(method.ok, true, lang + ' ' + JSON.stringify(method.error))
    assert.ok(method.data.text.includes(lang + '-label'), lang)
    assert.doesNotMatch(method.data.text, /class View/)
  }
})

test('Source boundary excludes linked, private and ignored sources from both listings and literal hits', (t) => {
  const { repo, home, write, execute } = project(t)
  const privateText = '// marker742 FORBIDDEN_FIXTURE_CONTENT'
  write('public.ts', '// marker742')
  write('.gitignore', 'excluded/\n')
  for (const file of ['.hidden.ts', 'credentials.ts', 'excluded/private.ts', 'node_modules/lib/index.ts'])
    write(file, privateText)
  const external = write('../home/elsewhere/outside.ts', privateText)
  symlinkSync(join(home, 'elsewhere'), join(repo, 'alias'), 'dir')
  symlinkSync(external, join(repo, 'shortcut.ts'))
  linkSync(external, join(repo, 'hard.ts'))
  const result = execute(`
    return {
      files: await tools.source.files({query:'.ts'}),
      text: await tools.source.text({query:'marker742'})
    }
  `)
  assert.equal(result.files.ok, true)
  assert.equal(result.text.ok, true)
  for (const rows of [result.files.data.files, result.text.data.hits]) {
    assert.equal(rows.length, 1)
    assert.match(JSON.stringify(rows), /public\.ts/)
  }
})

test('Source boundary refuses private aliases, invalid byte sequences, NULs and reversed slices', (t) => {
  const { repo, home, write, execute } = project(t)
  const privateText = '// FORBIDDEN_FIXTURE_CONTENT'
  const external = write('../home/files/external.ts', privateText)
  symlinkSync(join(home, 'files'), join(repo, 'alias'), 'dir')
  linkSync(external, join(repo, 'hard.ts'))
  write('credentials.ts', privateText)
  write('.hidden/example.ts', privateText)
  write('nul.ts', '// binary\0' + privateText)
  writeFileSync(write('invalid.ts', ''), Buffer.from([0x2f, 0x2f, 0xc3, 0x28]))
  write('valid.ts', '// line 1\n// line 2')
  const files = ['alias/external.ts', 'hard.ts', 'credentials.ts', '.hidden/example.ts', 'nul.ts', 'invalid.ts']
  const answers = execute(`
    const slice=(file,start,end)=>tools.source.bigfile({file,op:'slice',start,end})
    const answers=[]
    for (const file of ${JSON.stringify(files)}) answers.push(await slice(file,1,1))
    answers.push(await slice('valid.ts',2,1))
    answers.push(await slice('valid.ts',1,2))
    return answers
  `)
  assert.equal(answers.at(-1).ok, true, 'control read failed')
  for (const [index, name] of [...files, 'reversed range'].entries()) {
    assert.equal(answers[index].ok, false, name)
    assert.ok(answers[index].error, name)
  }
})

test('Source boundary denies fetch, access to the Node process and source writes', (t) => {
  const { repo, execute, refuse } = project(t)
  const result = execute(`
    let denial = null
    try { await fetch('data:text/plain,fixture') }
    catch (error) { denial = error.message }
    return { denial, hostProcess: typeof process }
  `)
  assert.deepEqual(result, { denial: 'fetch is disabled in QuickJS executor', hostProcess: 'undefined' })
  refuse('return await tools.source.write({file:"unrequested.ts",text:"fixture"})')
  assert.equal(existsSync(join(repo, 'unrequested.ts')), false)
})
