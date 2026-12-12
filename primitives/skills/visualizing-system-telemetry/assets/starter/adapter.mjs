// Example adapter for the synthetic fixture only, not the production work-unit protocol.
import { decode } from './model.mjs';

const units = new Map([[1, 'root'], [2, 'child-a'], [3, 'child-b']]);
const methods = new Map([
  ['agent.release', ['action', 'release-reported']],
  ['workflow.notifyParent', ['step', 'parent-receipt-observed']],
  ['workflow.awaitReceipts', ['step', 'receipts-complete']],
  ['destroy.unit', ['effect', 'cleanup-finished']],
  ['destroy.path', ['effect', 'cleanup-finished']],
  ['workflow.reap', ['step', 'reap-finished']],
]);

export function adaptFixtureLine(line) {
  if (typeof line !== 'string' || line.length > 8192) return '';
  let row;
  try { row = JSON.parse(line); } catch { return ''; }
  const method = methods.get(row?.method);
  const entity = units.get(row?.unit);
  if (!method || !entity || !Number.isSafeInteger(row.seq) || row.seq < 0) return '';
  if (row.run != null && (!Number.isSafeInteger(row.run) || row.run < 0)) return '';
  const normalized = {
    id: `demo-${row.seq}`, ts: row.atMs, entity, operation: row.method, kind: method[0],
    phase: row.phase, attempt: row.run == null ? undefined : `attempt-${row.run}`,
    detail: row.phase === 'error' ? 'operation-failed' : ['end', 'point'].includes(row.phase) ? method[1] : undefined,
  };
  const result = decode(JSON.stringify(normalized));
  return result ? JSON.stringify(result) : '';
}
