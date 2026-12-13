import { readFile, lstat } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { atomic, home, root, requireThat, type Answer } from './io.ts'
import { snapshot, type SnapshotPlan } from './plan.ts'
import { packs, levels } from './packs.ts'
import { primitives } from './select.ts'

export type ViewData = SnapshotPlan & {
  packs: typeof packs
  levels: typeof levels
  primitives: typeof primitives
}
const marker = '<!doctype html>\n<!-- constellation-studio · generated local build plan -->'
const read = (path: string) => readFile(join(root, 'src/map', path), 'utf8')
async function page(data: ViewData) {
  const [ts, template, css, client, sky] = await Promise.all([
    import('typescript'),
    read('index.html'),
    read('style.css'),
    read('client.ts'),
    read('sky.ts'),
  ])
  const js = [sky, client]
    .map(
      (src) =>
        ts.transpileModule(src, {
          compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
        }).outputText,
    )
    .join('\n')
  requireThat(!/<\/script/i.test(js), 'Unexpected script end.')
  const digest = createHash('sha256').update(js).digest('base64')
  const payload = JSON.stringify(data)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
  return (
    marker +
    '\n' +
    template
      .replace('@@HASH@@', digest)
      .replace('@@STYLE@@', () => css)
      .replace('@@DATA@@', () => payload)
      .replace('@@CLIENT@@', () => js)
  )
}

export async function map(args: string[]): Promise<Answer> {
  requireThat(!args.length || (args.length === 1 && args[0] === '--refresh'), 'Use const map [--refresh].')
  const path = join(process.env.CSTL_HOME ? home : root, 'Constellation.html')
  const previous = await lstat(path).catch((err: NodeJS.ErrnoException) => {
    if (err.code !== 'ENOENT') throw err
  })
  if (previous)
    requireThat(
      previous.isFile() && previous.size < 2_000_000 && (await readFile(path, 'utf8')).startsWith(marker),
      'Existing map path is not an owned file. It was left alone.',
    )
  const snap = await snapshot(args.includes('--refresh'))
  const body = await page({ ...snap, packs, levels, primitives })
  await atomic(path, body)
  return {
    data: { path, generatedAt: snap.generatedAt, work: snap.work },
    text: [path, 'Snapshot · ' + snap.generatedAt, ...(snap.work ? [snap.work.summary] : [])].join('\n'),
  }
}
