import { packs } from '../packs.ts'
import notes from '../../data/skill-index.json' with { type: 'json' }
import mw from '../../data/made-well.json' with { type: 'json' }
import catalog from '../../data/catalog.json' with { type: 'json' }
import { guideRoutes, operations } from './operations.ts'
import { indexDirectory, type Directory } from './lookup.ts'

// The private gateway gets only decision metadata and previews. No assignments,
// evaluations, provider accounts, host observations, or second copies of methods.
const descriptions = new Map(catalog.items.filter((i) => i.kind === 'skills').map((i) => [i.id, i.description]))
export const directory: Directory = {
  packs,
  operations,
  guides: guideRoutes(packs),
  source: mw.revision,
  skills: notes.items.map(({ id, family, title, when, terms, cues, near, instead }) => ({
    id,
    family,
    title,
    when,
    terms,
    cues,
    near,
    instead,
    description: descriptions.get(id)!,
  })),
}
export const index = indexDirectory(directory)
