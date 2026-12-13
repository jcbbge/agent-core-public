// Adapted from the recovered @agent-core/bigfile-mcp 0.1.0 symbol walk.
// The cache lives for one Executor call. No pathname, AST or full source is published.
import Parser from 'tree-sitter'
import PHP from 'tree-sitter-php'
import JS from 'tree-sitter-javascript'
import TS from 'tree-sitter-typescript'
import { ensure, term, type Scope, type Snapshot } from './scope.ts'

const languages: Record<string, unknown> = {
  php: PHP.php,
  phtml: PHP.php,
  js: JS,
  jsx: JS,
  mjs: JS,
  cjs: JS,
  ts: TS.typescript,
  mts: TS.typescript,
  cts: TS.typescript,
  tsx: TS.tsx,
}
const kinds = new Map(
  Object.entries({
    class_declaration: 'class',
    abstract_class_declaration: 'class',
    interface_declaration: 'interface',
    trait_declaration: 'trait',
    enum_declaration: 'enum',
    function_definition: 'function',
    function_declaration: 'function',
    generator_function_declaration: 'function',
    method_definition: 'method',
    method_declaration: 'method',
    namespace_definition: 'namespace',
    type_alias_declaration: 'type',
    method_signature: 'method',
    abstract_method_signature: 'method',
    variable_declarator: 'function',
  }),
)
type Entry = { name: string; kind: string; line: number; endLine: number; start: number; end: number }
type Request = {
  file: string
  op: 'load' | 'stats' | 'symbols' | 'grep' | 'context' | 'peek' | 'slice'
  query?: string
  symbol?: string
  start?: number
  end?: number
  line?: number
}
const view = ({ name, kind, line, endLine }: Entry) => ({ name, kind, line, endLine })
function index(source: Snapshot) {
  const language = languages[source.ext]
  ensure(language, 'Big File supports PHP, JS, TS and TSX. Use text for other source.')
  const parser = new Parser()
  parser.setLanguage(language)
  parser.setTimeoutMicros(1_500_000)
  const tree = parser.parse(source.text, undefined, { bufferSize: Math.max(32768, source.bytes * 2 + 2) })
  ensure(tree, 'Parsing timed out. Narrow the source.')
  const items: Entry[] = []
  let nodes = 0
  function walk(node: Parser.SyntaxNode, parent: string, depth: number) {
    ensure(
      ++nodes <= 500000 && depth <= 256 && items.length < 30000,
      'Source exceeds the structural navigation budget.',
    )
    let prefix = parent
    const kind = kinds.get(node.type)
    if (kind) {
      const value = node.type === 'variable_declarator' ? node.childForFieldName('value')?.type : undefined
      const label = node.childForFieldName('name')
      if (
        label &&
        (node.type !== 'variable_declarator' || value === 'arrow_function' || value === 'function_expression')
      ) {
        ensure(label.endIndex - label.startIndex <= 400, 'Source symbol exceeds the name limit.')
        const name = parent + label.text
        items.push({
          name,
          kind,
          line: node.startPosition.row + 1,
          endLine: node.endPosition.row + 1,
          start: node.startIndex,
          end: node.endIndex,
        })
        prefix = name + '.'
      }
    }
    ensure(node.namedChildCount <= 100000, 'Too many siblings to index safely.')
    // Reading each child by offset rescans wide nodes on large files.
    for (const child of node.namedChildren) if (child.type !== 'comment') walk(child, prefix, depth + 1)
  }
  walk(tree.rootNode, '', 0)
  const lines = source.text.split('\n')
  ensure(lines.length <= 300000, 'File exceeds the line limit.')
  return { items, lines, parseErrors: tree.rootNode.hasError }
}

export function navigator(scope: Scope) {
  const cache = new Map<string, ReturnType<typeof index>>()
  return (req: Request) => {
    const { file, sha256, bytes, text } = scope.load(req.file)
    let parsed = cache.get(file)
    if (!parsed) {
      ensure(cache.size < 6, 'Parse at most six files per request.')
      parsed = index(scope.load(file))
      cache.set(file, parsed)
    }
    const { items, lines, parseErrors } = parsed
    const meta = { file, sha256, parseErrors }
    function line(value?: number) {
      ensure(
        value !== undefined && Number.isSafeInteger(value) && value >= 1 && value <= lines.length,
        'Use a line number from 1 through the file length.',
      )
      return value
    }
    const enclosing = (n: number) => items.findLast((item) => item.line <= n && item.endLine >= n)?.name ?? null
    switch (req.op) {
      case 'load':
      case 'stats':
        return { ...meta, lines: lines.length, bytes, symbols: items.length }
      case 'symbols': {
        const query = req.query === undefined ? '' : term(req.query).toLowerCase()
        const matching = items.filter((item) => item.name.toLowerCase().includes(query))
        return { ...meta, items: matching.slice(0, 100).map(view), truncated: matching.length > 100 }
      }
      case 'context':
        return { ...meta, line: line(req.line), symbol: enclosing(line(req.line)) }
      case 'grep': {
        const query = term(req.query)
        const hits = []
        for (let i = 0; i < lines.length; i++) {
          const pos = lines[i].indexOf(query)
          if (pos === -1) continue
          if (hits.length === 80) return { ...meta, hits, truncated: true }
          hits.push({
            line: i + 1,
            symbol: enclosing(i + 1),
            text: lines[i].slice(Math.max(0, pos - 80), pos + query.length + 80),
          })
        }
        return { ...meta, hits, truncated: false }
      }
      case 'peek': {
        const symbol = term(req.symbol)
        const candidates = items.filter(
          (i) => i.name === symbol || (!symbol.includes('.') && i.name.endsWith('.' + symbol)),
        )
        ensure(candidates.length, 'Symbol not found. Check the exact qualified name with symbols.')
        ensure(candidates.length === 1, 'Ambiguous symbol. Use its qualified name or slice by line.')
        const [match] = candidates
        ensure(match.endLine - match.line < 400, 'Symbol exceeds 400 lines. Use slice.')
        return {
          ...meta,
          symbol: match.name,
          start: match.line,
          end: match.endLine,
          text: text.slice(match.start, match.end),
        }
      }
      case 'slice': {
        const start = line(req.start),
          end = line(req.end)
        ensure(start <= end && end - start < 400, 'Use an ordered range of at most 400 lines.')
        return { ...meta, start, end, text: lines.slice(start - 1, end).join('\n') }
      }
    }
  }
}
