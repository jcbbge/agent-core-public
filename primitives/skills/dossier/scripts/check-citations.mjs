#!/usr/bin/env node
import { readFileSync, existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const args = process.argv.slice(2)
const rootAt = args.indexOf('--root')
const root = resolve(rootAt >= 0 ? args[rootAt + 1] : '.')
const files = args.filter((a, i) => !a.startsWith('--') && i !== rootAt + 1)
if (!files.length || (rootAt >= 0 && !args[rootAt + 1])) {
  console.error('Usage: check-citations.mjs <dossier.md> [more.md] [--root <repo>]')
  process.exit(2)
}

const ticks = /`([^`\n]+)`/g
const cite = /(?<![\w./:@-])((?:[\w@.-]+\/)*[\w@.-]+\.[A-Za-z0-9]{1,8}):(\d+)(?:[-–](\d+))?(?!\d)(?:\s+([A-Za-z_$][\w$.]*))?/g
const cache = new Map()
const lines = (p) => {
  if (!cache.has(p)) cache.set(p, readFileSync(p, 'utf8').split('\n'))
  return cache.get(p)
}

let problems = 0
let checked = 0
for (const doc of files) {
  const text = readFileSync(doc, 'utf8').split('\n')
  let fenced = false
  text.forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced
    const seen = new Set()
    const check = (found, quoted) => {
      for (const m of found.matchAll(cite)) {
        const [, path, a, b, sym] = m
        if (/^https?:|^\/\//.test(path) || /^[a-z]+:\/\//.test(found.slice(Math.max(0, m.index - 8), m.index + 8))) continue
        const key = `${path}:${a}-${b}:${sym ?? ''}`
        if (seen.has(key)) continue
        seen.add(key)
        checked++
        const where = `${doc}:${i + 1}`
        const full = join(root, path)
        const fail = (why) => {
          problems++
          console.log(`x ${where}: ${path}:${a}${b ? '-' + b : ''}${quoted && sym ? ' ' + sym : ''} - ${why}`)
        }
        if (!existsSync(full) || !statSync(full).isFile()) {
          fail(path.includes('/') ? 'file not found under ' + root : 'bare file name; cite the full path from the repository root')
          continue
        }
        const src = lines(full)
        const hi = Number(b || a)
        if (Number(a) < 1 || hi > src.length || (b && Number(b) < Number(a))) {
          fail(`line out of range (file has ${src.length} lines)`)
          continue
        }
        if (quoted && sym && /^[A-Za-z_$][\w$]*(\.[\w$]+)*$/.test(sym)) {
          const word = sym.split('.').pop()
          const re = new RegExp(`(?<![\\w$])${word.replace(/\$/g, '\\$')}(?![\\w$])`)
          const near = src.slice(Math.max(0, Number(a) - 4), Math.min(src.length, hi + 3)).join('\n')
          if (!re.test(near)) fail(`symbol "${sym}" not within 3 lines of the cited line`)
        }
      }
    }
    if (fenced) return
    let rest = line
    for (const t of line.matchAll(ticks)) check(t[1], true)
    rest = line.replace(ticks, ' ')
    check(rest, false)
  })
}
console.log(problems ? `${problems} problem(s) in ${checked} citation(s)` : `ok: ${checked} citation(s) resolve`)
process.exit(problems ? 1 : 0)
