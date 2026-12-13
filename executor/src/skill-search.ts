import { signals } from './catalog/signals.ts'
/** Shared by the offline map, Studio and the prepared Executor release.
 * Only positive discovery text is searchable. A counterexample must not attract its own query. */
export type Searchable = {
  id: string
  title: string
  when: string
  terms: string
  description: string
  cues?: string[]
}
// A direct mechanical edit needs no specialist. Exact IDs still win.
const routine = (s: string) =>
  /^ (?:alphabetize|sort alphabetically|spell|capitalize|lowercase|uppercase|rename (?:the |this )?(?:variable|parameter)|remove (?:the )?(?:duplicate|repeated) (?:line|word)|what (?:s|is) the plural|(?:give|make|write) (?:me )?(?:a )?(?:short|plain|simple) sentence)\b/.test(
    s,
  ) ||
  (/\b(?:comma separated|tab separated|alphabetical order|one per line)\b/.test(s) &&
    /\b(?:list|names|words|strings|values)\b/.test(s)) ||
  (/^ (?:what s |what is |sum |add |compute )?[0-9 ]+(?:of [0-9 ]+)?$/.test(s) && !/^[a-z]/i.test(s.trim()))
const phrase = (s: string) =>
  ' ' +
  s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim() +
  ' '
const common = new Set(
  'a an and are as at be been being but by can could did do does doing done for from get give had has have help here how i if in into is it its just like make me more my of on one or our out please show so some than that the their them then there these they this those to turn up us use we what when where which who will with would you your need want should also about am now before after all each way only still same actual really through between task without re ve ll d s t may no ok'.split(
    ' ',
  ),
)
function words(s: string) {
  return (
    s
      .toLowerCase()
      .normalize('NFKC')
      .replace(/(\d),(\d{3})\b/g, '$1$2')
      .match(/[\p{L}\p{N}]+/gu) ?? []
  )
    .filter((w) => w.length > 1 && !common.has(w))
    .map((w) => {
      if (w.length <= 5) return w
      if (/ies$/.test(w)) return w.slice(0, -3) + 'y'
      if (/(ing|ed)$/.test(w)) return w.replace(/(ing|ed)$/, '').replace(/([bdfgmnprt])\1$/, '$1')
      return /[su]s$/.test(w) ? w : w.replace(/s$/, '')
    })
}
export function skillSearch(rows: Searchable[]) {
  const counts = new Map<string, number>()
  const entries = rows.map((row) => {
    const vocab = new Map<string, number>()
    for (const [field, boost] of [
      [row.description, 0.55],
      [row.when, 1],
      [row.title, 1.25],
      [row.terms, 1.6],
      [row.id, 1.75],
    ] as const) {
      for (const term of words(field)) vocab.set(term, Math.max(boost, vocab.get(term) ?? 0))
    }
    for (const word of vocab.keys()) counts.set(word, 1 + (counts.get(word) ?? 0))
    return { row, vocab, phrases: (row.cues ?? []).map(phrase) }
  })
  return (input: string) => {
    const q = input
      .trim()
      .toLowerCase()
      .slice(0, 1024)
      .replace(/^skills\//, '')
    if (!q) return []
    const query = [...new Set(words(q))]
    const sentence = phrase(q)
    if (routine(sentence) && !entries.some((e) => e.row.id === q || e.row.title.toLowerCase() === q)) return []
    const matches = entries
      .map(({ row, vocab, phrases }) => {
        if (q === row.id || q === row.title.toLowerCase())
          return { id: row.id, exact: true, score: Infinity, hits: [row.id] }
        const hits = query.filter((t) => vocab.has(t))
        const sum = hits.reduce((s, t) => s + vocab.get(t)! * Math.log(1 + rows.length / counts.get(t)!), 0)
        const cue = phrases.find((part) => sentence.includes(part))
        const match = signals[row.id]?.find((group) => group.every((pattern) => pattern.test(sentence)))
        const intent = match?.map((pattern) => pattern.exec(sentence)![0]) ?? []
        const score = sum * Math.sqrt(hits.length) + (cue ? 27 : 0) + (match ? 31 + intent.length * 5 : 0)
        const useful =
          hits.length >= 2 ||
          (hits.length === 1 &&
            (query.length === 1 ||
              (query.length <= 4 && vocab.get(hits[0])! >= 1.5 && counts.get(hits[0]) === 1)))
        return useful || cue || match
          ? {
              id: row.id,
              exact: false,
              score,
              hits: [...new Set([...intent, ...(cue ? [cue.trim()] : []), ...hits])],
            }
          : undefined
      })
      .filter((x) => x !== undefined)
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    return matches.filter((x) => x.score >= matches[0].score * 0.36)
  }
}
