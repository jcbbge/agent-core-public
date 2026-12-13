import { ensure, readTool, type Scope, term } from './scope.ts'

function discover(scope: Scope, query = '') {
  const raw = readTool(
    '/opt/homebrew/bin/fd',
    [
      '--print0',
      '--color',
      'never',
      '--type',
      'f',
      '--fixed-strings',
      '--ignore-case',
      '--threads',
      '2',
      '--exclude',
      'node_modules',
      '--exclude',
      'vendor',
      '--exclude',
      'target',
      '--exclude',
      'dist',
      '--exclude',
      'coverage',
      '--exclude',
      'build',
      '--',
      query,
    ],
    scope.root,
  )
  const paths = raw
    .split('\0')
    .filter(Boolean)
    .map((file) => file.replace(/^\.\//, ''))
    .sort()
  ensure(paths.length <= 30000, 'Narrow the search to a smaller directory.')
  return scope.eligible(paths)
}

export function files(scope: Scope, query: string) {
  const hits = discover(scope, term(query))
  return { files: hits.slice(0, 100), truncated: hits.length > 100 }
}

// Only the verified snapshots reach ripgrep. It never reopens an unchecked
// name. A separator makes a match across two files impossible for a literal.
export function literal(scope: Scope, input: { query: string; file?: string }) {
  const query = term(input.query)
  const names = input.file === undefined ? discover(scope) : [input.file]
  ensure(names.length <= 2048, 'Choose a project subdirectory or supply a file for text search.')
  let count = 0
  const parts = names.map((file) => {
    const snap = scope.load(file, input.file === undefined)
    const offset = count
    count++
    for (let i = 0; i < snap.text.length; i++) if (snap.text.charCodeAt(i) === 10) count++
    return { snap, offset }
  })
  const numbers = readTool(
    '/opt/homebrew/bin/rg',
    [
      '--no-config',
      '--no-heading',
      '--no-filename',
      '--line-number',
      '--fixed-strings',
      '--max-columns',
      '1',
      '--max-count',
      '65',
      '--encoding',
      'none',
      '-e',
      query,
    ],
    '/',
    parts.map((x) => x.snap.text).join('\n'),
    [0, 1],
  )
    .trim()
    .split('\n')
    .filter(Boolean)
  let current = -1,
    lines: string[] = []
  const hits = numbers.slice(0, 64).map((row) => {
    const n = Number(row.split(':', 1)[0])
    const index = parts.findLastIndex((p) => p.offset < n)
    ensure(index >= 0, 'Cannot map this hit to a source file.')
    const { snap, offset } = parts[index]
    if (index !== current) {
      current = index
      lines = snap.text.split('\n')
    }
    const line = n - offset,
      source = lines[line - 1],
      at = source?.indexOf(query)
    ensure(at >= 0, 'Cannot verify the reported text against this snapshot.')
    return {
      file: snap.file,
      sha256: snap.sha256,
      line,
      text: source.slice(Math.max(0, at - 90), at + query.length + 90),
    }
  })
  return { hits, filesSearched: parts.length, truncated: numbers.length > 64 }
}

const language = new Map(
  Object.entries({
    ts: 'ts',
    tsx: 'tsx',
    mts: 'ts',
    cts: 'ts',
    js: 'js',
    jsx: 'js',
    mjs: 'js',
    cjs: 'js',
    php: 'php',
    phtml: 'php',
    go: 'go',
    rs: 'rust',
    py: 'py',
    java: 'java',
    swift: 'swift',
    c: 'c',
    cpp: 'cpp',
    rb: 'ruby',
    css: 'css',
    html: 'html',
  }),
)
export function pattern(scope: Scope, input: { file: string; pattern: string }) {
  const { file, sha256, ext, text } = scope.load(input.file)
  const lang = language.get(ext)
  ensure(lang, 'Structural search unavailable for this language. Use literal text.')
  const raw = readTool(
    '/opt/homebrew/bin/ast-grep',
    ['run', '--stdin', '--lang', lang, '--pattern', term(input.pattern), '--json=stream'],
    '/',
    text,
    [0, 1],
  )
    .trim()
    .split('\n')
    .filter(Boolean)
  const matches = raw.slice(0, 60).map((line) => {
    const item = JSON.parse(line)
    return {
      line: item.range.start.line + 1,
      endLine: item.range.end.line + 1,
      text: item.text.slice(0, 320),
      clipped: item.text.length > 320,
    }
  })
  return { file, sha256, matches, truncated: raw.length > 60 }
}

// Pin the installed Composto 0.3.0 L0 implementation. The ordinary CLI
// also loads repo configuration and git history, neither needed for a map.
const outlineProgram = [
  'import {generateLayer} from "/opt/homebrew/lib/node_modules/composto-ai/dist/chunk-AARGW2GV.js"',
  'process.stdin.setEncoding("utf8")',
  'let code = ""',
  'for await(const chunk of process.stdin) code += chunk',
  'console.log(await generateLayer("L0",{code,filePath:"source"}))',
].join('\n')

export function outline(scope: Scope, name: string) {
  const { file, text, sha256 } = scope.load(name)
  const result = readTool(process.execPath, ['--input-type=module', '-e', outlineProgram], '/', text)
  const declarations = result
    .trimEnd()
    .split('\n')
    .slice(1)
    .map((r) => r.trim())
  return {
    file,
    sha256,
    engine: 'Composto L0',
    declarations: declarations.slice(0, 100),
    truncated: declarations.length > 100,
  }
}
