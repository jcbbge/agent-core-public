import { createHash } from 'node:crypto'
import { requireThat, parseFlags, exactArgs, type Answer } from './io.ts'
import catalog from '../data/catalog.json' with { type: 'json' }
import references from '../data/references.json' with { type: 'json' }
import { skillGuidance } from './skill-guidance.ts'

export type ReadRequest = { kind: string; id: string; revision: string; offset: number; file?: string }
export type ReadPage = (request: ReadRequest) => Promise<unknown>
function lookup(ref: string, file?: string) {
  const item = catalog.items.find((x) => x.kind + '/' + x.id === ref)
  requireThat(item, 'Choose an exact kind/id from const find.')
  requireThat(
    references.revision === catalog.revision,
    'The text index and catalog differ. Review the local pin.',
  )
  const files = references.items.filter((x) => x.ref === ref)
  const sha256 =
    file === undefined || file === item.entry ? item.sha256 : files.find((x) => x.file === file)?.sha256
  requireThat(sha256, 'Use a file named in the verified entry. Only indexed text files are supported.')
  return { item, sha256, files: [item.entry, ...files.map((x) => x.file)] }
}
export async function readGuide(ref: string, file: string | undefined, read: ReadPage) {
  const { item, sha256, files } = lookup(ref, file)
  const { kind, id, entry } = item,
    { revision } = catalog
  const path = 'primitives/' + ref + '/' + (file ?? entry)
  let offset = 0,
    text = '',
    size: number | undefined
  const reason = 'The gateway response does not match the pinned guide. Check const oracle executor.'
  // Offsets are bytes. A Unicode codepoint can span multiple bytes.
  for (let page = 0; page < 64; page++) {
    const data = await read({ kind, id, revision, offset, ...(file === undefined ? {} : { file }) })
    requireThat(data && typeof data === 'object', reason)
    const d = data as Record<string, unknown>
    requireThat(
      d.kind === kind &&
        d.id === id &&
        d.revision === revision &&
        d.path === path &&
        d.sha256 === sha256 &&
        d.encoding === 'utf8',
      reason,
    )
    requireThat(
      typeof d.text === 'string' &&
        typeof d.size === 'number' &&
        Number.isSafeInteger(d.size) &&
        d.size >= 0 &&
        d.size <= 1048576 &&
        (size === undefined || size === d.size),
      reason,
    )
    size = d.size
    const end = offset + Buffer.byteLength(d.text)
    requireThat(end <= size, reason)
    text += d.text
    if (d.nextOffset === null) {
      requireThat(end === size && createHash('sha256').update(text).digest('hex') === sha256, reason)
      return { kind, id, revision, path, sha256, size, files, text, activation: false }
    }
    requireThat(d.nextOffset === end && end > offset && end < size, reason)
    offset = end
  }
  throw new Error(reason)
}

export async function guide(argv: string[]): Promise<Answer> {
  const { args, opts } = parseFlags(argv, ['--file'])
  exactArgs(args, 1, 'const guide KIND/ID [--file FILE]')
  const [ref] = args,
    file = opts['--file']
  lookup(ref, file) // Reject invalid lookups before touching the member connection.
  const { withMember } = await import('./executor.ts')
  const data = await withMember((member) => readGuide(ref, file, member.read))
  const advice = data.kind === 'skills' ? skillGuidance(data.id) : undefined
  const plain = data.text.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, '')
  return {
    data: advice ? { ...data, advice } : data,
    text: [
      data.path + ' · ' + data.revision.slice(0, 10) + ' · SHA-256 verified',
      ...(advice ? ['Studio guidance · ' + advice, 'Pinned source follows.'] : []),
      plain,
      ...(data.files.length > 1 && !file ? ['Text references · ' + data.files.slice(1).join(', ')] : []),
    ].join('\n'),
  }
}
