import { draft } from './card.ts'
import type { Pack } from '../packs.ts'

const common = {
  owner: 'M5 agent in the current conversation',
  layer: 'session' as const,
  axis: 'continuity',
  references: ['docs/SESSION.md'],
  input:
    'Current request and any known namespace, key and occurrence. The active terminal proves no work identity.',
  stop: 'Stay on M5 for Rex. Use an explicit target and no autostart. Never launch watchers, switch hosts, cancel or redispatch work, or replace a different occurrence implicitly.',
}
const m5 = 'rex -S "$HOME/Library/Application Support/rex/server.sock" --autostart=false ls'
export const sessions: Record<string, Pack> = {
  'session-start': draft({
    ...common,
    name: 'Start or resume a session',
    aliases: [
      'starting-m5-session',
      'start session',
      'start a session',
      'resume session',
      'resume my work',
      'begin session',
    ],
    related: ['work', 'session-end'],
    when: 'The operator starts the day, resumes a session or asks where work stands.',
    light: [
      'Reuse this conversation. For an explicit reference read const work KEY --namespace NS --occurrence ID. Otherwise read const resume once. If absent or unavailable, state the gap. Check rivet-unit exceptions --latest once and list M5 Rex without autostart. Keep simple requests unbound.',
      m5,
      'const resume',
    ],
    focused: [
      'Compare the result with the current ask and inspect only relevant exceptions or owned leftovers. Read rivet-unit view KEY for the orders. Preserve unknowns and leave unrelated sessions alone.',
      'const work KEY --namespace NS --occurrence ID',
      'skills/rex',
    ],
    deep: [
      'For contradictory records compare rivet-unit status KEY --evidence with the same occurrence and its accepted order. Trace the first unproven transition. Never substitute an occurrence by title.',
      'rivet-unit status KEY --evidence',
    ],
    output:
      'Name the current intent, durable identity if applicable, next action and owner. Keep DONE, LANDED and LIVE separate. Report relevant exceptions, scope checked and any owned leftovers.',
  }),
  'session-end': draft({
    ...common,
    name: 'End or pause a session',
    aliases: [
      'ending-m5-session',
      'end session',
      'end a session',
      'close session',
      'pause work',
      'wrap up the session',
    ],
    related: ['work', 'session-start'],
    when: 'The operator is stepping away and needs an honest handoff.',
    light: [
      'Record what remains and who owns the next action. Check rivet-unit health once and the status and view of each relevant unit. Preserve namespace, key and occurrence. Verify M5 cleanup against the creation ledger. Remove only owned disposable resources, at their creation level, and verify absence.',
      m5,
      'rivet-unit status KEY --evidence',
    ],
    focused: [
      'Compare the exact unit result with the requested outcome. Preserve only an explicitly selected continuation with const remember KEY --namespace NS --occurrence ID. Verify it with const resume. Leave a different saved reference alone unless replacement was expressly requested.',
      'const resume',
      'skills/rex',
    ],
    deep: [
      'Trace uncertain landing or deployment receipts and reconcile remaining resource IDs with their actual owners. Preserve unverified states as unknown.',
      'const work KEY --namespace NS --occurrence ID',
    ],
    output:
      'Lead with anything actionable. Return unfinished work, exact identity, DONE, LANDED and LIVE, next owner and cleanup evidence. Closing a session cannot complete or release a unit.',
  }),
}
