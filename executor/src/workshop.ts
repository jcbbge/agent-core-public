import type { Pack } from './packs.ts'

// One definition supplies the Studio preview, membership index and proposed Executor cards.
// References describe choices. Each tier can stand alone. No tier dispatches anything.
function method(
  name: string,
  when: string,
  discipline: string,
  path: [string, string[]][],
  boundary: string,
  evidence: string,
): Pack {
  const step = (n: number): [string, ...string[]] => [path[n][0], ...path[n][1].map((id) => 'skills/' + id)]
  return {
    name,
    when,
    owner: 'Agent holding the current request',
    boundaries: [boundary],
    evidence: [evidence],
    parts: { [discipline]: { light: step(0), focused: step(1), deep: step(2) } },
  }
}
export const workshop: Record<string, Pack> = {
  adjacent: method(
    'See what opens up',
    'One constraint has changed. What has just become possible?',
    'opportunity',
    [
      ['Compare one action yesterday and today. Keep only the difference.', ['mapping-adjacent-possibilities']],
      [
        'Separate immediate options from those that need another condition. Which removes the most friction?',
        ['mapping-adjacent-possibilities', 'find-the-unlock'],
      ],
      [
        'Trace the dependency that remains. Challenge the weakest premise behind the most interesting option. Stop with a way to tell.',
        ['mapping-adjacent-possibilities', 'thinking-systemically', 'challenging-assumptions'],
      ],
    ],
    'Stay in the current phase. An opportunity grants no authority to create work or run experiments.',
    'Name the changed constraint, a newly reachable outcome, what remains conditional and one observation that could rule it out.',
  ),
  refocus: method(
    'Recover the thread',
    'The conversation keeps expanding or returning to the same answer.',
    'framing',
    [
      ['Identify the one live question that would change what comes next.', ['criticality']],
      [
        'Name what every proposal has in common. Replace that premise while preserving the ask.',
        ['nonconvergence', 'reframing-problems'],
      ],
      [
        'Try a different representation. Compare it with the strongest existing option and retain any unresolved tradeoff.',
        ['cognitive-approaches', 'nonconvergence', 'think-critically'],
      ],
    ],
    'Do not reopen settled decisions or manufacture a question for the operator.',
    'State the repeated premise and how a different answer changes the outcome.',
  ),
  simplify: method(
    'Remove a moving part',
    'A design has grown complicated. Which parts still earn their place?',
    'design',
    [
      ['Name the guarantee and sketch the smallest design that preserves it.', ['right-side-of-the-curve']],
      [
        'Trace who would absorb the missing work if one step disappeared.',
        ['ablation', 'right-side-of-the-curve'],
      ],
      [
        'Separate permanent guarantees from temporary aids. Specify the observation that would make a removal safe.',
        ['ablation', 'buoyant', 'detecting-blind-spots'],
      ],
    ],
    'Reason about removal on paper. Preserve live systems and data.',
    'Show the guarantee, displaced cost and failure that would reverse the recommendation.',
  ),
  opportunity: method(
    'Decide whether an idea is worth pursuing',
    'An idea needs evidence of demand, a viable customer or a credible alternative.',
    'product',
    [
      ['Identify who has the problem now and how they cope today.', ['evaluating-product-ideas']],
      [
        'Compare the proposed improvement to the real alternative, including the cost of switching.',
        ['evaluating-product-ideas', 'evaluating-business-strategy'],
      ],
      [
        'Stress the business assumption and separate user, builder and agent costs. Recommend the cheapest discriminating observation.',
        ['evaluating-business-strategy', 'madewell-applying-lenses', 'challenging-assumptions'],
      ],
    ],
    'Do not invent interviews, market numbers or commitments.',
    'Distinguish observations from predictions and identify evidence that would change the decision.',
  ),
  synthesis: method(
    'Reconcile conflicting evidence',
    'Several sources describe the same issue differently. What survives comparison?',
    'evidence',
    [
      ['Trace the disagreement to its sources and identify one plausible reason.', ['synthesizing-insights']],
      [
        'Check whether scope, dates or definitions explain the apparent conflict. Keep the contrary case visible.',
        ['synthesizing-insights', 'verify-then-write'],
      ],
      [
        'Connect claims to sources, examine what the evidence cannot cover and preserve unresolved differences.',
        ['synthesizing-insights', 'knowledge-graph-system', 'detecting-blind-spots'],
      ],
    ],
    'Use authorized material. Do not publish notes or write persistent memory.',
    'Cite each decisive source, state the strongest supported conclusion and name what remains unknown.',
  ),
  handoff: method(
    'Hand work to the next owner',
    'Someone else must resume without reconstructing a conversation.',
    'continuity',
    [
      [
        'Keep the current outcome, evidence, unresolved point and next owner in a short handoff.',
        ['dense-summarization'],
      ],
      [
        'Give the next agent a bounded assignment with the files and acceptance evidence it needs.',
        ['delegate', 'dense-summarization'],
      ],
      [
        'Separate the technical record, the agent order and the human decision. Keep them consistent.',
        ['project-documentation', 'delegate', 'non-technical-async'],
      ],
    ],
    'Prepare the handoff only. Sending, spawning and changing state require separate authority.',
    'The next owner can locate the evidence, name the next action and tell what is still unverified.',
  ),
  interaction: method(
    'Polish one interaction',
    'A control works, but its timing, feedback or behavior feels wrong.',
    'interaction',
    [
      [
        'Identify the action, its expected response and the first unexplained delay.',
        ['make-interfaces-feel-better'],
      ],
      [
        'Tune one state transition against the input and provide an equivalent reduced-motion path.',
        ['emil-design-eng', 'micro-animation-director'],
      ],
      [
        'Trace loading, success, cancellation, errors and recovery across input methods. Justify each visible change.',
        ['design-intelligence', 'emil-design-eng', 'micro-animation-director'],
      ],
    ],
    'Keep the change local. Respect keyboard access, reduced motion and the existing visual system.',
    'Compare a single before and after interaction, including an accessible path and one interruption.',
  ),
  explain: method(
    'Make an idea visible',
    'An audience needs to understand a relationship, sequence or tradeoff.',
    'explanation',
    [
      ['Pick the one relationship that matters and a diagram that can communicate it.', ['eraser-diagrams']],
      [
        'Give each illustration one job. Explain what the viewer should learn from each transition.',
        ['illustrated-explainer', 'eraser-diagrams'],
      ],
      [
        'Choose a narrative order and a delivery format. Check the explanation against the evidence and make it accessible without motion.',
        ['vox-explainer', 'atelier', 'verify-then-write'],
      ],
    ],
    'Match the requested medium. Do not create accounts, publish or send an artifact.',
    'A reader can recover the central claim, its limits and the source behind it.',
  ),
  instability: method(
    'Find the cause of an intermittent failure',
    'A symptom comes and goes. Repeating the same check hides the cause.',
    'diagnosis',
    [
      ['Identify one observation that distinguishes two explanations.', ['debugging']],
      [
        'Compare the nearest passing and failing examples. Vary one condition within the owned check.',
        ['fix-flaky-tests', 'debugging'],
      ],
      [
        'Locate the missing observation, bound any instrumentation and define how to remove it.',
        ['debugging-with-logs', 'fix-flaky-tests', 'challenging-assumptions'],
      ],
    ],
    'Follow the role and affected-file test policy. Never mute a failure or collect secrets.',
    'Separate observation from inference. Identify the condition that reproduces the failure or the outstanding uncertainty.',
  ),
  skillcraft: method(
    'Improve a reusable method',
    'A useful technique keeps getting rediscovered, missed or used at the wrong moment.',
    'method',
    [
      [
        'Identify the decision worth preserving. Check for an existing owner before adding a skill.',
        ['creating-skills'],
      ],
      [
        'Compare the nearest existing method. Define a positive case and an equally plausible case where it should stay silent.',
        ['creating-skills', 'retro'],
      ],
      [
        'Review the original, the candidate and their supporting files. Compare both with a competent unaided attempt.',
        ['skill-review', 'creating-skills', 'ablation'],
      ],
    ],
    'Keep drafts separate from the live catalog. Treat missing evidence as unknown. No automatic installs or memory writes.',
    'Show the exact improvement, a discriminating example, a near miss and a reason to keep or reject the change.',
  ),
}
