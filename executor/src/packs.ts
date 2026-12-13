import { reviewPacks } from './catalog/operations.ts'
import { unique, type PromptNote } from './catalog/card.ts'
import { grammar } from './catalog/grammar.ts'
import { roles } from './catalog/roles.ts'
import { processes } from './catalog/processes.ts'
import { inspections } from './catalog/engine.ts'
import { companions } from './catalog/companions.ts'
import { practices } from './catalog/practices.ts'
import { sessions } from './catalog/sessions.ts'
import { workshop } from './workshop.ts'
// A component contributes a method for the requested depth. No level grants access.
export const levels = ['light', 'focused', 'deep'] as const
export type Level = (typeof levels)[number]
type Recipe = readonly [action: string, ...resources: string[]]
type Discipline = { light: Recipe; focused: Recipe; deep: Recipe }
export type Pack = {
  note?: PromptNote
  name: string
  owner: string
  when: string
  boundaries: string[]
  evidence: string[]
  parts: Record<string, Discipline>
}
const original: Record<string, Pack> = {
  work: {
    name: 'Resume work',
    owner: 'Studio coordinator',
    when: 'Recover the right work and distinguish a completed unit from a live change.',
    boundaries: ['Observe only. Do not resume execution or silently replace a saved occurrence.'],
    evidence: ['Namespace, key, occurrence, time, separate DONE, LANDED and LIVE values.'],
    parts: {
      delivery: {
        light: ['Read the current answer with const resume or const work KEY.'],
        focused: [
          'Check the exact release and the next owner. Inspect exceptions only when they affect the work.',
          'const oracle rivet',
          'const work KEY',
        ],
        deep: [
          'Trace the verified candidate, landing tree and actual running revision. Preserve gaps for the responsible owner.',
          'const oracle rivet',
          'const work KEY --namespace NS --occurrence ID',
          'rivet-unit status KEY --evidence',
        ],
      },
      surface: {
        light: ['Stay in this conversation.'],
        focused: ['Check that M5 Rex responds before relying on its view.', 'const oracle rex'],
        deep: [
          'Recover the same occurrence from another session. Keep terminal state separate from work evidence.',
          'const oracle rex',
          'skills/rex',
        ],
      },
    },
  },
  oracle: {
    name: 'Review the studio systems',
    owner: 'M5 · responsible orchestrator',
    when: 'Check Rex, Rivet and Executor at independent depths before depending on a capability.',
    boundaries: [
      'Read only. No changes to hosts, accounts, subscriptions or release channels. Keep incomplete observations visible.',
    ],
    evidence: [
      'Cite each source, time and affected route. Distinguish a publication, an installation and a proven behavior. Identify the affected owner and the smallest next action.',
    ],
    parts: {
      rex: {
        light: ['Read const oracle rex for M5 reachability. Keep VPS Rex outside this check.'],
        focused: [
          'Compare the M5 server and Mac build with their own channels. Verify that the right host can display the relevant work.',
          'const oracle rex',
          'const releases rex',
        ],
        deep: [
          'Trace one occurrence across a closed and reopened view. Account for focus, stale records and cleanup. Preserve the running installation.',
          'const oracle rex',
          'skills/rex',
          'const releases rex',
        ],
      },
      rivet: {
        light: ['Read const oracle rivet and check whether the scheduled report is current.'],
        focused: [
          'Compare the exact WorkUnit with fleet exceptions. Separate the active engine from clients and worker processes.',
          'const oracle rivet',
          'const work KEY',
          'const releases rivet',
        ],
        deep: [
          'Compare the candidate, landed tree, running revision and cleanup. Identify evidence gaps and their owner. Do not restart an intentionally paused service.',
          'const oracle rivet',
          'const work KEY --namespace NS --occurrence ID',
          'const releases rivet',
        ],
      },
      executor: {
        light: ['Read const oracle executor for member access and the current Agent Core revision.'],
        focused: [
          'Compare stable and beta with the deployed image evidence. Identify whether the negotiated MCP revision can support the requested behavior.',
          'const oracle executor',
          'const releases executor',
          'docs/ADOPTION.md',
        ],
        deep: [
          'Assess member isolation, pinned guides, Rivet access and rollback against the candidate. For event work, require duplicate, late and missing delivery evidence before adoption.',
          'const oracle executor',
          'const releases executor',
          'docs/ADOPTION.md',
        ],
      },
    },
  },
  'code-search': {
    name: 'Find and understand code',
    owner: 'Agent in the authorized M5 project',
    when: 'Locate source, inspect a large file, trace callers or map a small set of files without sending the project to a provider.',
    boundaries: [
      'Run only through the local Executor in the authorized Git directory. Never give project paths or source to the shared gateway. No direct binaries, writes or persistent indexes.',
      'Treat search hits as leads. State exclusions and limits. For unavailable tools report the gap.',
    ],
    evidence: ['Cite relative file, line, snapshot hash and any truncation. Confirm one precise excerpt.'],
    parts: {
      navigation: {
        light: [
          'Use a supplied excerpt if sufficient. Choose files for a filename, text for a literal or tools.source.bigfile({file, op: "context", line}) for a known line.',
          'const code --json',
          'skills/navigating-big-files',
        ],
        focused: [
          'Find the file if necessary. Use text for a literal, pattern for a syntax shape or outline for declarations. Return the smallest confirming excerpt.',
          'tools/fd',
          'tools/rg',
          'tools/ast-grep',
          'tools/composto',
          'const code --json',
        ],
        deep: [
          'Identify the smallest source set first. Within it use graph for references, php for PHP members or meaning for concepts. Verify in source before reporting.',
          'tools/coraline',
          'tools/colgrep',
          'tools/phpactor',
          'const code --json',
        ],
      },
    },
  },
  fix: {
    name: 'Small change',
    owner: 'Assigned maker',
    when: 'Resolve one observed defect without widening the request.',
    boundaries: [
      'Follow host orders and the affected-file verification policy. Private makers never run checks.',
    ],
    evidence: ['Original failure, bounded change and the owning verification result or its precise absence.'],
    parts: {
      diagnosis: {
        light: ['Locate the defect in supplied evidence.'],
        focused: ['Identify the cause with one discriminating observation.', 'skills/debugging'],
        deep: [
          'Reconstruct the failing path and distinguish a pre-existing defect from a new regression.',
          'skills/debugging-with-logs',
          'skills/challenging-assumptions',
        ],
      },
      making: {
        light: ['Apply the authorized change if the cause and scope are clear.'],
        focused: [
          'Follow existing conventions. Inspect changed paths and simplify the proposed edit.',
          'skills/simplicity-reviewer',
        ],
        deep: [
          'Settle the action and proof brief. Use the assigned maker and independent check path through the authorized workflow.',
          'skills/madewell-planning',
          'skills/madewell-implementing',
        ],
      },
    },
  },
  review: {
    name: 'Review a change',
    owner: 'Independent reviewer',
    when: 'Evaluate a bounded diff before relying on it.',
    boundaries: ['Read only. Report concrete risks and locations without broadening the patch.'],
    evidence: ['A cited failure case or an explicit account of checks and limits.'],
    parts: {
      review: {
        light: ['Read the changed behavior and its contract.'],
        focused: [
          'Find unnecessary complexity and explain a smaller valid solution.',
          'skills/simplicity-reviewer',
        ],
        deep: [
          'Compare correctness and recovery paths, then challenge complexity independently.',
          'skills/thermo-nuclear-code-quality-review',
          'skills/fresh-eyes-review',
          'skills/simplicity-reviewer',
        ],
      },
    },
  },
  investigate: {
    name: 'Research a decision',
    owner: 'Researcher',
    when: 'A decision depends on facts that have to be checked.',
    boundaries: ['No edits or contacting third parties. Keep uninspected areas unknown.'],
    evidence: ['Primary source, observation, conflicting evidence and confidence limits.'],
    parts: {
      research: {
        light: ['Answer from an available source and name the gap.'],
        focused: ['Compare relevant primary sources and their dates.', 'skills/think-critically'],
        deep: [
          'Test competing explanations, seek missing stakeholders and make the source trail reusable.',
          'skills/detecting-blind-spots',
          'skills/synthesizing-insights',
        ],
      },
    },
  },
  invoice: {
    name: 'Build invoice delivery',
    owner: 'Product owner and assigned team',
    when: 'Design a reliable way to send an invoice, including recovery after an uncertain response.',
    boundaries: ['This is feature design. No actual invoice, email, recipient or account is touched.'],
    evidence: [
      'The operator can distinguish a pending send, a confirmed send and a safe recovery for one revision.',
    ],
    parts: {
      ux: {
        light: ['Confirm the expected recipient and success signal.'],
        focused: [
          'Look at the sender’s existing journey and common mistakes.',
          'skills/madewell-looking-first',
        ],
        deep: [
          'Trace expectations across customer, sender and support roles.',
          'skills/detecting-blind-spots',
          'skills/madewell-applying-lenses',
        ],
      },
      ui: {
        light: ['Reuse established confirmation controls.'],
        focused: ['Distinguish pending, confirmed and retry states.', 'skills/make-interfaces-feel-better'],
        deep: [
          'Design accessible state transitions and recovery across devices.',
          'skills/design-intelligence',
          'skills/aesthetic-interface-protocol',
        ],
      },
      api: {
        light: ['Check the existing request and response.'],
        focused: ['Describe the revision and send identity at the boundary.', 'skills/designing-apis'],
        deep: [
          'Specify reconciliation, errors and safe retries across clients.',
          'skills/designing-apis',
          'skills/challenging-assumptions',
        ],
      },
      backend: {
        light: ['Check existing delivery guarantees.'],
        focused: ['Trace persistence and the outbound request.', 'skills/debugging'],
        deep: [
          'Prove that a lost response followed by a retry cannot cause duplicate delivery. Require independent failure-path evidence.',
          'skills/madewell-planning',
          'skills/madewell-verifying',
        ],
      },
    },
  },
  ...workshop,
  sales: {
    name: 'Review event impact',
    owner: 'Authorized event owner',
    when: 'Compare a changed guest count with an approved revision. Example for transfer, no client connection.',
    boundaries: [
      'Use supplied or approved sample material only. No access to Infinity, updates, approvals or notifications.',
    ],
    evidence: [
      'Current revision, affected obligations, owner, hidden or unknown information and unresolved approvals.',
    ],
    parts: {
      facts: {
        light: ['State the difference between the two supplied counts.'],
        focused: [
          'Reconcile identity, approval and revision. Keep missing facts unknown.',
          'skills/madewell-looking-first',
        ],
        deep: [
          'Trace affected records back to the authoritative revision and reject conflicting copies.',
          'skills/madewell-classifying',
          'skills/think-critically',
        ],
      },
      handoff: {
        light: ['Name the immediate consequence visible in the example.'],
        focused: [
          'Identify the departments that need to review the change and why.',
          'skills/madewell-routing',
        ],
        deep: [
          'Model a late update and duplicate notification. Confirm one accountable review per affected owner and revision.',
          'skills/detecting-blind-spots',
          'skills/madewell-confirming',
        ],
      },
    },
  },
}

export const packs = unique(
  original,
  reviewPacks,
  sessions,
  practices,
  grammar,
  roles,
  processes,
  inspections,
  companions,
)
