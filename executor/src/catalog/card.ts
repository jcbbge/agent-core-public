import type { Pack, Level } from '../packs.ts'

export type Layer =
  | 'grammar'
  | 'process'
  | 'role'
  | 'engine'
  | 'protocol'
  | 'return'
  | 'practice'
  | 'session'
  | 'companion'
export type PromptNote = {
  layer: Layer
  input: string
  address?: string
  references: string[]
  related?: string[]
  aliases?: string[]
  role?: string
  sourceStatus?: Partial<Record<Level, string>>
  specialist?: string
}
type Row = [action: string, ...resources: string[]]
export type Draft = PromptNote & {
  name: string
  owner: string
  when: string
  light: Row
  focused: Row
  deep: Row
  output: string
  stop: string
  axis?: string
}
export const method = (id: string) => 'skills/' + id
export const refs = (words: string) =>
  words
    .split(' ')
    .filter(Boolean)
    .map((v) => (v.includes('/') ? v : method(v)))

// A deeper preview includes its own foundation. It never implies a network call,
// a larger allowance, or authority to change a work record.
export function draft(d: Draft): Pack {
  const { name, owner, when, light, focused, deep, output, stop, axis, ...note } = d
  const merge = (...rows: Row[]): Row => [
    rows.map((r) => r[0]).join(' '),
    ...new Set(rows.flatMap((r) => r.slice(1))),
  ]
  const part = { light, focused: merge(light, focused), deep: merge(light, focused, deep) }
  return {
    name,
    owner,
    when,
    boundaries: [stop],
    evidence: [output],
    parts: { [axis ?? 'judgment']: part },
    note,
  }
}

export function unique(...maps: Record<string, Pack>[]) {
  const out: Record<string, Pack> = {}
  for (const map of maps)
    for (const [id, pack] of Object.entries(map)) {
      if (Object.hasOwn(out, id)) throw Error('Duplicate pack ' + id)
      out[id] = pack
    }
  return out
}
