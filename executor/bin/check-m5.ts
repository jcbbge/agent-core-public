/** Read-only M5 configuration check. The archived installations, cloud content, project trees,
 * managed plugins and native skills are outside this user's custom distribution. No process starts. */
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { requireThat, root } from '../src/io.ts'

const roots = [
  '.agents/skills',
  '.config/agents/skills',
  '.claude/skills',
  '.codex/skills',
  '.cursor/skills',
  '.factory/skills',
  '.gemini/skills',
  '.gemini/config/skills',
  '.pi/agent/skills',
  '.prime/agent/skills',
  '.config/amp/skills',
  '.config/opencode/skills',
  '.config/slate/skills',
  '.strudel/skills',
  '.strudel/agent/skills',
]
export function checkM5() {
  const home = homedir()
  const file = (p: string) => join(home, p)
  const text = (f: string) => readFileSync(file(f), 'utf8')
  const config = (f: string) => JSON.parse(text(f))
  const exists = (p: string) => !!lstatSync(file(p), { throwIfNoEntry: false })
  const failures: string[] = []
  const expect = (ok: unknown, path: string) => {
    if (!ok) failures.push(path)
  }
  const provider = new Set(['.codex/skills/.system', '.claude/skills/.trash', '.claude/skills/synced'])
  for (const dir of roots) {
    if (!exists(dir)) continue
    if (lstatSync(file(dir)).isSymbolicLink()) {
      failures.push(dir)
      continue
    }
    for (const entry of readdirSync(file(dir))) {
      const name = join(dir, entry)
      if (!provider.has(name) && entry !== '.DS_Store') failures.push(name)
    }
  }
  // Agent Core previously exported a second library to Amp's personal repository.
  // Its two independent personal skills and the vendor's own catalog stay under Amp.
  const ampRepo = '.cache/amp/repositories/ampcode.com-user-skills/'
  for (const name of ['agent-core-export.json', 'agent-core-selection.txt', 'export_agent_core.py']) {
    expect(!exists(ampRepo + name), ampRepo + name)
  }
  const helper = file('.local/bin/executor-mcp-auth')
  const endpoint = 'http://127.0.0.1:4788/mcp'
  for (const name of ['const', 'executor-mcp-auth']) {
    const p = file('.local/bin/' + name)
    expect(existsSync(p) && realpathSync(p) === join(root, 'bin', name), '.local/bin/' + name)
  }
  const codex =
    text('.codex/config.toml').match(/^\[mcp_servers\.executor\]\s*\n([\s\S]*?)(?=^\[|(?![\s\S]))/m)?.[1] ?? ''
  expect(
    codex.includes(JSON.stringify(endpoint)) && codex.includes(JSON.stringify(helper)),
    '.codex/config.toml',
  )
  const claude = config('.claude.json').mcpServers.executor
  expect(claude?.url === endpoint && claude.headersHelper === helper, '.claude.json')
  const pi = config('.pi/agent/mcp.json').mcpServers.executor
  expect(pi?.url === endpoint && pi.headers?.Authorization === '!' + helper + ' --value', '.pi/agent/mcp.json')
  const amp = config('.config/amp/settings.json')
  const slate = config('.config/slate/slate.json')
  const desktop = 'Library/Application Support/Claude/claude_desktop_config.json'
  for (const [name, entry] of Object.entries({
    'Claude Desktop': config(desktop).mcpServers.executor,
    Cursor: config('.cursor/mcp.json').mcpServers.executor,
    Droid: config('.factory/mcp.json').mcpServers.executor,
    Amp: amp['amp.mcpServers'].executor,
    Slate: slate.mcp.executor,
    OpenCode: config('.config/opencode/opencode.jsonc').mcp.executor,
  })) {
    const command = Array.isArray(entry?.command) ? entry.command : [entry?.command, ...(entry?.args ?? [])]
    expect(command.length === 2 && command[0] === helper && command[1] === '--stdio', name)
  }
  expect(!amp['amp.skills.path'] && !amp['amp.mcpServers'].bigfile, 'Amp search paths')
  expect(!slate.skills?.paths?.length, 'Slate search paths')
  expect(!config('.strudel/config.json').pantry?.roots?.length, 'Strudel search paths')
  for (const f of [
    '.factory/settings.json',
    '.cursor/hooks.json',
    '.claude/settings.json',
    '.codex/hooks.json',
  ]) {
    const hooks = JSON.stringify(config(f).hooks ?? {})
    expect(!/agent_core|agent-core\/primitives\/hooks|skills\/tldraw-offline/.test(hooks), f)
  }
  for (const p of [
    '.codex/AGENTS.md',
    '.claude/CLAUDE.md',
    '.pi/agent/AGENTS.md',
    '.config/amp/AGENTS.md',
    '.config/slate/AGENTS.md',
    '.config/opencode/AGENTS.md',
    '.prime/agent/AGENTS.md',
    '.strudel/agent/AGENTS.md',
  ]) {
    expect(existsSync(file(p)) && realpathSync(file(p)) === file('.config/agent-policy/EXECUTION.md'), p)
  }
  for (const path of [
    '.local/bin/agent-core',
    '.local/bin/cstl',
    '.agents/.skill-lock.json',
    '.local/share/bigfile-mcp',
    '.local/share/chezmoi/dot_config/opencode/commands/install.md',
    '.codex/agents/tldraw-offline.toml',
    '.claude/agents/tldraw-offline.md',
    '.cursor/agents/tldraw-offline.md',
    '.gemini/agents/tldraw-offline.md',
    'dotfiles/harnesses/claude-code/settings.json',
    'dotfiles/harnesses/claude-desktop/claude_desktop_config.json',
    'dotfiles/harnesses/opencode/opencode.json',
    'dotfiles/harnesses/pi/settings.json',
    '.strudel/utensils',
    '.pi/agent/extensions/m5-research-continuity.ts',
  ]) {
    expect(!exists(path), path)
  }
  const installer = 'dotfiles/install.sh'
  if (exists(installer)) expect(!text(installer).includes('$ROOT_DIR/harnesses/'), installer)
  requireThat(!failures.length, 'M5 configuration drift at ' + failures.join(', '))
  console.log(
    'M5 · ' +
      roots.length +
      ' custom skill roots clear · 9 Executor client configurations · 8 instruction paths share one policy. Configuration check only.',
  )
}
