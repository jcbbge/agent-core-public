/** Use combinations of request and constraint, never evaluation prompts or their answers.
 * Each row is a set of alternative short signals. All parts of one signal must be present. */
export const signals: Record<string, RegExp[][]> = {
  ablation: [
    [
      /\b(absen\w*|lost|remov\w*|replac\w*|drop\w*|disappear\w*)\b/,
      /\b(blame\w*|break\w*|compensat\w*|relay\w*|coordinat\w*|absorb\w*|manually|by hand|left doing)\b/,
    ],
  ],
  buoyant: [
    [
      /\b(models?|ai|llm|workarounds?|scaffolding)\b/,
      /\b(needed|obsolete|retir\w*|remov\w*|delete|outgrow\w*|outlived|simplif\w*|come out|strip|shed|throw away)\b/,
    ],
  ],
  brainstorm: [
    [
      /\b(rough|half baked|incomplete|tentative|sketch\w*|unfinished)\b/,
      /\b(idea\w*|thought\w*|fragment\w*|concept\w*|hunch\w*)\b/,
    ],
  ],
  'ambitious-collaboration': [
    [
      /\b(bolder|ambitious|ambition|extraordinary|breakthrough|step change)\b/,
      /\b(direction|result|idea|experience|opportunity|better|than)\b/,
    ],
  ],
  criticality: [
    [
      /\b(meetings?|accumulat\w*|stalled|sprawl\w*)\b/,
      /\b(options|ideas|branches)\b/,
      /\b(add\w*|multiplying|increas\w*|more)\b/,
    ],
    [
      /\b(scatter\w*|spiral\w*|overwhelm\w*|charg\w*|multiplying|growing|adds?|keeps? adding)\b/,
      /\b(ideas|options|meetings|threads|branches|discussion\w*|possibilities)\b/,
    ],
  ],
  'watercolor-string-diagrams': [
    [
      /\b(watercolou?r|categorical|string diagram|monoidal)\b/,
      /\b(diagrams?|joins?|process|strings?|wires?)\b/,
    ],
  ],
  'madewell-planning': [
    [
      /\b(implementation brief|plan|execution brief|work order)\b/,
      /\b(prerequisites?|write|prepare|proof|boundaries|freeze|sequence)\b/,
    ],
  ],
  nonconvergence: [
    [
      /\b(every|all|each|repeating|keeps?|repeats?)\b/,
      /\b(same|identical|variations?|versions?)\b/,
      /\b(approach\w*|ideas?|alternatives?|pitch\w*|options?|solution\w*|ways)\b/,
    ],
  ],
  'exploring-possibilities': [
    [
      /\b(give|show|brainstorm|explore|offer|generate|list|suggest|find|propose)\b/,
      /\b(several|different|two|three|four|five|six|multiple|other|distinct) (?:different |distinct |new |possible )?(approaches|paths|options|ways|possibilities|alternatives|mechanisms|directions)\b/,
    ],
  ],
  'idea-wizard': [
    [
      /\b(ideas?|ways|concepts|options|directions|pitches)\b/,
      /\b(best|rank\w*|shortlist\w*|worth|top|select|pick|narrow|prioriti\w*|winnow\w*|argue)\b/,
      /\b(dozens?|many|ten|twenty|fifty|batch|several|[0-9]+|generate|brainstorm)\b/,
    ],
  ],
  'reframing-problems': [
    [
      /\b(propos\w*|yet another|really|assum\w*|wrong problem|instead|symptom\w*|solution|widget)\b/,
      /\b(goal\w*|problem|purpose|accomplish|outcome\w*|need\w*|miss\w*)\b/,
    ],
  ],
  'find-the-unlock': [
    [
      /\b(friction|wait\w*|bottleneck\w*|slow\w*|stuck|last mile|hurdle|breakthrough|limiting)\b/,
      /\b(remove|lever\w*|relieve|unlock\w*|speed|chang\w*|accelerat\w*|easi\w*|simpl\w*)\b/,
    ],
  ],
  'mapping-adjacent-possibilities': [
    [
      /\b(enabled|enables?|unlock\w*|become\w*|made|possible|feasible|accessible|now|available)\b/,
      /\b(else|immediately|newly|new opportunities|tomorrow|still need|still require\w*|other|possible|opens? up|adjacent|feasible)\b/,
      /\b(now|new|additional|further|enable\w*|become\w*|change\w*|opens?|unlock\w*|still|since|access)\b/,
    ],
  ],
  'synthesizing-insights': [
    [
      /\b(sources?|papers?|reports?|studies|interviews?|accounts|surveys?|findings?|datasets?|monitoring|witness\w*)\b/,
      /\b(conflict\w*|disagree\w*|contradict\w*|diverg\w*|inconsisten\w*|combine|reconcile|both|different|common|explain|synthesi\w*)\b/,
    ],
  ],
  'detecting-blind-spots': [
    [
      /\b(gap\w*|overlook\w*|missing|missed|blind|left out|forgot\w*|uncovered|exclude\w*)\b/,
      /\b(whose|stakeholder\w*|audience|risk\w*|affected|fall\w*|owner\w*|plan|scenario|recovery|what might|who)\b/,
    ],
  ],
  'think-critically': [
    [
      /\b(should|choose|choosing|weigh\w*|prefer|better|decision|tradeoffs?|decid\w*)\b/,
      /\b(or|versus|vs|between|alternative\w*)\b/,
    ],
    [/\b(pick|select|recommend)\b/, /\b(strategy|approach|tradeoff|trade off|option)\b/],
  ],
  retro: [
    [
      /\b(session|incident|mistakes?|wrong|error\w*|costly|bad call|went wrong)\b/,
      /\b(postmortem|reflect\w*|review what|look back|next time|recur\w*|again|retrospective|lessons?|prevent\w*)\b/,
    ],
  ],
  'dense-summarization': [
    [
      /\b(condens\w*|digest\w*|compress\w*|summari\w*|summaries|recaps?|briefings?)\b/,
      /\b(thread\w*|audience\w*|handoff\w*|technical|stakeholder\w*|resum\w*|executive\w*|detail\w*|notes?|incident|engineer\w*)\b/,
    ],
  ],
  'knowledge-graph-system': [
    [
      /\b(connect\w*|links?|linked|relationship\w*|disambiguat\w*|graph)\b/,
      /\b(knowledge|concepts|entities|terms?|notes|facts)\b/,
    ],
  ],
  'creating-skills': [
    [
      /\b(packag\w*|design|author|new|create|build|define|turn|write)\b/,
      /\b(skills?|reusable method|reusable process|repeatable method)\b/,
    ],
  ],
  'repo-deep-dive-analysis': [
    [
      /\b(source|repos?|repositories|repository|libraries|codebase\w*|architecture\w*|framework\w*|projects?)\b/,
      /\b(carry|port|borrow|adapt|reuse|transfer\w*|patterns?|compar\w*|adopt|architectural|unfamiliar)\b/,
    ],
  ],
  'big-brained-optimizer': [
    [
      /\b(performance|faster|expensive|memory usage|too slow|slowest|latency|hot path)\b/,
      /\b(profil\w*|path|benchmark\w*|measur\w*|optimi\w*|cost|cpu|bottleneck)\b/,
    ],
  ],
  'debugging-with-logs': [
    [
      /\b(trace\w*|logging|observability|instrument\w*|correlat\w*)\b/,
      /\b(queu\w*|request\w*|log\w*|retry|stalled|transitions?|cannot tell|can t tell|missing)\b/,
    ],
  ],
  'fix-flaky-tests': [
    [
      /\b(tests?|ci|checks?|specs?|suite)\b/,
      /\b(flak\w*|intermittent\w*|flicker\w*|sometimes|rerun\w*|nondetermin\w*|second try|retry|random\w*)\b/,
    ],
  ],
  'simplicity-reviewer': [
    [
      /\b(diff|patch|pull request|change)\b/,
      /\b(remov\w*|simpl\w*|delete\w*|unnecessary|overkill|redundant|strip\w*|trim|can it go|do we need)\b/,
    ],
  ],
  refactor: [
    [
      /\b(restructur\w*|clean up|simplif\w*|refactor\w*|untangle|extract)\b/,
      /\b(contract|existing behavior|behaviour|logic|callers?|modules?|function|code|interface|method)\b/,
    ],
  ],
  'shipping-web-apps': [
    [
      /\b(assets?|browser|cache\w*|edge|cdn|web app)\b/,
      /\b(stale|ship\w*|older?|refresh\w*|rollout|production|invalidation|rollbacks?|releas\w*)\b/,
    ],
  ],
  'robot-mode-maker': [
    [
      /\b(cli|command line|terminal|command|stdout|stderr|exit code\w*)\b/,
      /\b(machine|parse\w*|parsing|automation|agents?|json|script\w*|prose|structured)\b/,
    ],
  ],
  'operator-mac': [
    [/\b(mac|m5|macbook|macos)\b/, /\b(remote\w*|clipboard|paste|copy|browser|local file|screenshot)\b/],
  ],
  'evaluating-product-ideas': [
    [
      /\b(product|tool|idea|feature|business|app|offering)\b/,
      /\b(worth|adopt\w*|demand|willing\w*|market|validate|should we build|would use|customer\w*)\b/,
    ],
  ],
  'evaluating-business-strategy': [
    [
      /\b(license|outsourc\w*|staff\w*|margin\w*|in house|afford|unit economics|business model|profit\w*|monthly cost)\b/,
      /\b(maintain|price\w*|cost\w*|team|buy|build|hire|sell|sustain\w*|scale)\b/,
    ],
  ],
  prd: [
    [/\b(requirement\w*|product spec\w*|product brief)\b/, /\b(doc\w*|scope|write|product|feature|draft)\b/],
  ],
  'illustrated-explainer': [
    [
      /\b(illustrat\w*|pictures?|drawings?|graphic\w*|sketches|panels?)\b/,
      /\b(teaching|explain\w*|education\w*|understand|learner\w*|students?|lessons?|class|stages|explainer)\b/,
    ],
  ],
  'eraser-diagrams': [
    [
      /\b(diagrams?|flowchart\w*|sequence chart)\b/,
      /\b(ownership|flow|process|who|how|system|explain\w*|architecture|handoff|sequence|dependencies)\b/,
    ],
  ],
  'editorial-magazine': [[/\b(magazine\w*|zine|editorial spread|lookbook)\b/]],
  'canvas-design': [[/\b(printable|print ready|posters?|flyers?|brochures?|billboards?)\b/]],
  'video-transcribe': [
    [
      /\b(spoken|talk|recording\w*|lecture\w*|podcast\w*|media|audio|video\w*|speakers?)\b/,
      /\b(transcri\w*|timecodes?|timestamps?|subtitles?|captions?)\b/,
    ],
  ],
  'visualizing-system-telemetry': [
    [/\b(telemetry|trace\w*|events?|logs?)\b/, /\b(watch|visuali\w*|animation|plot|graph|replay|timeline)\b/],
  ],
  'micro-animation-director': [
    [
      /\b(transition\w*|animations?|motion|easing|microinteractions?)\b/,
      /\b(timing|panels?|hover|stutter\w*|enter|gesture|interaction|reduced|polish\w*)\b/,
    ],
  ],
  'madewell-applying-lenses': [
    [
      /\b(agents?|automation|ax)\b/,
      /\b(users?|ux|dx|developers?)\b/,
      /\b(experience|tradeoffs?|trade off|cost\w*|burden|must|affect\w*|effort)\b/,
    ],
  ],
  'madewell-confirming': [
    [
      /\b(confirm\w*|compare|coverage|reconcile|account for)\b/,
      /\b(candidates?|proposed outcomes?|handoff|intent)\b/,
      /\b(request|all|original|graph|complete|requirements?)\b/,
    ],
  ],
  'madewell-looking-first': [
    [
      /\b(already|existing|before|similar)\b/,
      /\b(search|inspect|look|find|available|implemented|exists|have this|does this)\b/,
      /\b(exists?|new|build|reuse|implement\w*|functionality|capability|work|available)\b/,
    ],
  ],
  'madewell-shaping-candidates': [
    [
      /\b(split|break|separate|group|decompos\w*|carve)\b/,
      /\b(depends|ready|task\w*|outcomes?|candidates?|independent\w*|deliverable\w*|work items?)\b/,
    ],
  ],
  'madewell-ideating': [
    [
      /\b(approach|approaches|strategy|direction)\b/,
      /\b(fits?|feasible|success|candidate|accepted|grounded)\b/,
    ],
  ],
  'madewell-delivering': [
    [
      /\b(delivery|maker|implementation|planning)\b/,
      /\b(handoff|next|owes?|responsibilit\w*|transfer)\b/,
      /\b(approved|proof|conditions?|accepted|ready)\b/,
    ],
  ],
  'madewell-implementing': [
    [
      /\b(fixed|frozen|accepted|approved|exact)\b/,
      /\b(brief|instructions?|plan|file allowance)\b/,
      /\b(change\w*|make|missing|follow|blocked|implement\w*)\b/,
    ],
  ],
  'madewell-verifying': [
    [
      /\b(checks?|tests?|evidence|proof|verification|verify)\b/,
      /\b(revision\w*|each condition|accept\w*|prove|candidate|different version|sufficient)\b/,
    ],
  ],
  'madewell-landing': [
    [
      /\b(landed|deployed|release|live|shipped|delivered)\b/,
      /\b(propagat\w*|correction cost|learned|tax|delta|return|lessons?)\b/,
    ],
  ],
}
