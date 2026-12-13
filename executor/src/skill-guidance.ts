// Host guidance stays separate from the text whose hash was verified by Executor.
const advice: Record<string, string> = {
  'navigating-big-files':
    'On M5 use the code-search pack. In const code --json, call tools.source.bigfile({file, op: "context", line}) for a known line. grep is literal. The pinned seven-tool examples describe the old interface. Keep source local.',
  'claude-drawing':
    'The full manual exceeds 700 KiB. Start with const guide skills/claude-drawing --file docs/STYLES.md or the relevant example. Code and examples require separate runtime support.',
  'building-with-solidjs':
    'Check the installed solid-js version first. The companion named solidjs-2.0 is absent from this shared revision. Verify version-specific behavior from the project.',
  'micro-animation-director':
    'Read the linked sibling separately with const guide skills/emil-design-eng if its gesture guidance applies.',
}
export function skillGuidance(id: string) {
  return Object.hasOwn(advice, id) ? advice[id] : undefined
}
