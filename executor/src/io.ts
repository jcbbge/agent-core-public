import { execFile } from 'node:child_process'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import * as Effect from 'effect/Effect'

export const root = dirname(dirname(fileURLToPath(import.meta.url)))
export const home = resolve(process.env.CSTL_HOME || join(homedir(), '.local/state/constellation-studio'))

export function single(value: string, max = 260) {
  return value
    .replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]+/g, ' ')
    .trim()
    .slice(0, max)
}
export class StudioError extends Error {}
export function requireThat(condition: unknown, message: string): asserts condition {
  if (!condition) throw new StudioError(message)
}

export const readCommand = (file: string, args: string[], timeout = 15000, accept: number[] = [0]) =>
  Effect.tryPromise({
    try: (signal) =>
      new Promise<string>((resolve, reject) => {
        execFile(
          file,
          args,
          { signal, timeout, maxBuffer: 2 * 1024 * 1024, encoding: 'utf8', killSignal: 'SIGKILL' },
          (err, stdout) => {
            // A signal or timeout has no numeric exit code, even if stdout looks complete.
            if (err && (err.signal || err.killed || typeof err.code !== 'number' || !accept.includes(err.code)))
              reject(new StudioError(file + ' did not complete the read.'))
            else resolve(stdout)
          },
        )
      }),
    catch: () => new StudioError(file + ' could not supply current evidence.'),
  })

export async function runRead(file: string, args: string[], timeout?: number, accept?: number[]) {
  const either = await Effect.runPromise(
    Effect.match(readCommand(file, args, timeout, accept), { onFailure: (e) => e, onSuccess: (s) => s }),
  )
  if (either instanceof Error) throw either
  return either
}

export async function atomic(file: string, body: string) {
  await mkdir(dirname(file), { recursive: true, mode: 0o700 })
  const tmp = file + '.' + randomUUID() + '.tmp'
  try {
    await writeFile(tmp, body, { mode: 0o600, flag: 'wx' })
    await rename(tmp, file)
  } finally {
    await rm(tmp, { force: true })
  }
}

export type Answer = { data: unknown; text: string; code?: number }
export function output(a: Answer, json: boolean) {
  console.log(json ? JSON.stringify(a.data, null, 2) : a.text)
  process.exitCode = a.code ?? 0
}
export function exactArgs(args: string[], n: number, usage: string) {
  requireThat(args.length === n, 'Expected ' + usage)
}
export function parseFlags(argv: string[], allowed: string[]) {
  const args: string[] = [],
    opts: Record<string, string> = {}
  for (let i = 0; i < argv.length; i++) {
    const word = argv[i]
    if (!word.startsWith('-')) {
      args.push(word)
      continue
    }
    requireThat(allowed.includes(word) && !Object.hasOwn(opts, word), 'Unexpected or repeated option.')
    const value = argv[++i]
    requireThat(value && !value.startsWith('-'), 'Missing value for ' + word)
    opts[word] = value
  }
  return { args, opts }
}
