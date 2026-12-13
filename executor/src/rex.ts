import { homedir } from 'node:os'
import { join } from 'node:path'
import { runRead } from './io.ts'

// Ambient Rex variables may come from a different pane. Pin the Mac socket and never retry another host.
export function m5Rex(method: 'server.status' | 'server.version') {
  const socket = 'Library/Application Support/rex/server.sock'
  const args = ['--autostart=false', 'api', 'call', method]
  return {
    source: 'rex -S "$HOME/' + socket + '" ' + args.join(' '),
    read: (timeout: number) => runRead('rex', ['-S', join(homedir(), socket), ...args], timeout),
  }
}
