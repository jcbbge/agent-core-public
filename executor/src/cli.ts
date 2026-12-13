#!/usr/bin/env node
import { StudioError, output, type Answer } from './io.ts'

const usage = `Constellation · Studio
  const work KEY                      Read current delivery evidence
  const remember KEY                  Save just the work reference
  const resume                        Re-read that exact occurrence
  const packs [QUERY]                 Browse prompt packs by job or function
  const pack ID --effort LEVEL        Choose light, focused or deep
       [--discipline NAME=LEVEL]     Override one discipline
  const code --json|--mcp             Run local Executor source tools on stdin or stdio
  const primitives                    See all nine host contracts
  const find WORDS                    Find one method, prompt or action
  const guide KIND/ID [--file FILE]   Read one verified text through Executor

  const oracle rex|rivet|executor     Read current observations and limits
  const releases [DOMAIN]             Compare publications and installations
  const plan [PHASE|STEP] [--refresh] Inspect outcomes, dependencies and proof
  const map [--refresh]               Rebuild the private interactive map

Use --namespace NS --occurrence ID to bind a specific work reference.
Add --json for structured evidence.`
async function main(cmd: string, args: string[]): Promise<Answer> {
  switch (cmd) {
    case 'help':
    case '--help':
    case '-h':
      return { text: usage, data: { usage } }
    case 'plan':
      return (await import('./plan.ts')).plan(args)
    case 'map':
      return (await import('./map.ts')).map(args)
    case 'releases':
      return (await import('./releases.ts')).releases(args)
    case 'oracle':
      return (await import('./oracle.ts')).oracle(args)
    case 'guide':
      return (await import('./guide.ts')).guide(args)
    case 'pack':
    case 'packs':
    case 'find':
    case 'primitives':
      return (await import('./select.ts')).select(cmd, args)
    case 'work':
    case 'remember':
    case 'resume':
      return (await import('./work.ts')).work(cmd, args)
    default:
      throw new StudioError('Unknown command. Run const help.')
  }
}
const argv = process.argv.slice(2)
const json = argv.includes('--json')
const [cmd = 'help', ...args] = argv.filter((x) => x !== '--json')
try {
  if (cmd === 'code') {
    // The SDK uses its own Effect version and package type resolver. Keep it out of normal startup.
    const entry = new URL('../workspace/command.ts', import.meta.url)
    const local: { codeCommand: (options: string[]) => Promise<void> } = await import(entry.href)
    await local.codeCommand(argv.slice(1))
  } else output(await main(cmd, args), json)
} catch (err) {
  const reason =
    err instanceof StudioError
      ? err.message
      : cmd === 'code'
        ? 'Local Executor unavailable. Check the Studio workspace installation.'
        : 'Could not check the requested data. Verify source availability and access.'
  output({ data: { status: 'unknown', reason }, text: 'UNKNOWN · ' + reason, code: 2 }, json)
}
