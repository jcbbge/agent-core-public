import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { closeSync, constants, fstatSync, lstatSync, openSync, readSync, realpathSync } from 'node:fs'
import { extname, join } from 'node:path'
import { TextDecoder } from 'node:util'

export class SourceError extends Error {}

export function ensure(value: unknown, message: string): asserts value {
  if (!value) throw new SourceError(message)
}

export function term(value?: string) {
  ensure(
    value && value.trim() && value.length <= 400 && !/[\u0000\r\n]/.test(value),
    'Use a short, single-line search term.',
  )
  return value
}

// No shell, inherited project environment, credentials, global Git aliases or user config.
export function readTool(cmd: string, args: string[], cwd: string, input?: string, accept = [0]) {
  const r = spawnSync(
    '/usr/bin/sandbox-exec',
    [
      '-p',
      '(version 1)(allow default)(deny network*)(deny file-write*)(allow file-write* (literal "/dev/null"))',
      cmd,
      ...args,
    ],
    {
      cwd,
      input: input ?? '',
      encoding: 'utf8',
      timeout: 3000,
      killSignal: 'SIGKILL',
      maxBuffer: 3 * 1024 * 1024,
      env: {
        PATH: '/opt/homebrew/bin:/usr/bin:/bin',
        HOME: '/var/empty',
        LC_ALL: 'C',
        NO_COLOR: '1',
        GIT_CONFIG_NOSYSTEM: '1',
        GIT_CONFIG_GLOBAL: '/dev/null',
        GIT_OPTIONAL_LOCKS: '0',
      },
    },
  )
  ensure(
    !r.error && r.status !== null && accept.includes(r.status),
    cmd.split('/').pop() + ' unavailable or exceeded its limit. Check the tool, input and project size.',
  )
  return r.stdout
}

const supported = new Set(
  'ts tsx mts cts js mjs cjs jsx php phtml vue svelte css scss html go rs py swift kt java c cpp cs h hpp rb lua sql sh zig ex exs dart scala graphql'.split(
    ' ',
  ),
)
const excluded =
  /^(?:node_modules|vendor|target|build|dist|out|coverage|bower_components|venv|__pycache__|fixtures-private)$/i
const sensitive =
  /(?:^|[._-])(?:env|secrets?|credentials?|passwords?|tokens?|auth[-_]?keys?|private[-_]?keys?|api[-_]?keys?|id_rsa|id_ed25519|keychain)(?:[._-]|$)/i
export const maxFile = 8 * 1024 * 1024

export type Snapshot = { file: string; ext: string; text: string; sha256: string; bytes: number }

export function allowedName(file: string) {
  return (
    !!file &&
    file.length <= 512 &&
    supported.has(extname(file).slice(1).toLowerCase()) &&
    !/[\\:\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(file) &&
    file.split('/').every((p) => p && !p.startsWith('.') && !excluded.test(p) && !sensitive.test(p))
  )
}

function regular(root: string, file: string) {
  const path = join(root, file)
  const info = lstatSync(path)
  ensure(
    info.isFile() && info.nlink === 1 && realpathSync.native(path) === path,
    'Use an ordinary source file without links.',
  )
  return info
}

export class Scope {
  readonly root = realpathSync.native(process.cwd())
  readonly snapshots = new Map<string, Snapshot>()
  private remaining = 24 * 1024 * 1024
  private git(args: string[], input?: string, accept?: number[]) {
    return readTool(
      '/opt/homebrew/bin/git',
      ['-c', 'core.fsmonitor=false', '-c', 'core.untrackedCache=false', ...args],
      this.root,
      input,
      accept,
    )
  }
  constructor() {
    const location = this.git(['rev-parse', '--is-inside-work-tree', '--show-prefix']).split('\n')
    ensure(
      location[0] === 'true' && location.length === 3 && allowedName(location[1] + 'source.ts'),
      'Start in the authorized Git working directory, outside hidden or dependency paths.',
    )
  }
  eligible(files: string[]) {
    const names = files.filter(allowedName)
    if (!names.length) return []
    const ignored = new Set(
      this.git(['check-ignore', '--no-index', '-z', '--stdin'], names.join('\0') + '\0', [0, 1]).split('\0'),
    )
    return names.filter((file) => {
      if (ignored.has(file)) return false
      try {
        return regular(this.root, file).size <= maxFile
      } catch {
        return false
      }
    })
  }
  load(file: string, prechecked = false): Snapshot {
    const old = this.snapshots.get(file)
    if (old) return old
    ensure(
      allowedName(file) && (prechecked || this.eligible([file]).length),
      'Choose a relative, non-ignored source file in this Git directory. Private, generated or linked files are excluded.',
    )
    const info = regular(this.root, file)
    ensure(
      info.size <= maxFile && this.remaining >= info.size && this.snapshots.size < 2048,
      'Narrow the read to fewer or smaller source files.',
    )
    const fd = openSync(join(this.root, file), constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    try {
      const check = () => {
        const now = fstatSync(fd)
        ensure(
          now.isFile() &&
            now.dev === info.dev &&
            now.ino === info.ino &&
            now.nlink === 1 &&
            now.size === info.size &&
            now.ctimeMs === info.ctimeMs,
          'Source changed during read. Retry against the current project.',
        )
      }
      check()
      const data = Buffer.alloc(info.size)
      let at = 0
      while (at < info.size) {
        const n = readSync(fd, data, at, info.size - at, at)
        ensure(n, 'Source changed during read.')
        at += n
      }
      check()
      this.remaining -= data.length
      ensure(!data.includes(0), 'Binary data is excluded.')
      const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(data)
      const snapshot = {
        file,
        ext: extname(file).slice(1).toLowerCase(),
        bytes: data.length,
        sha256: createHash('sha256').update(data).digest('hex'),
        text,
      }
      this.snapshots.set(file, snapshot)
      return snapshot
    } finally {
      closeSync(fd)
    }
  }
}
