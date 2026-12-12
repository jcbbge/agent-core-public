const token = /^[a-z0-9][a-z0-9_.:-]{0,79}$/i;
const phases = new Set(['start', 'end', 'error', 'point']);
export const limit = 2000;

export function decode(line) {
  if (typeof line !== 'string' || line.length > 8192) return null;
  let row;
  try { row = JSON.parse(line); } catch { return null; }
  if (!row || typeof row !== 'object' || Array.isArray(row)) return null;
  if (!Number.isInteger(row.ts) || row.ts < 0 || row.ts > 8.64e15 || !phases.has(row.phase)) return null;
  const event = { ts: row.ts, phase: row.phase };
  for (const key of ['id', 'entity', 'operation', 'attempt', 'kind', 'detail']) {
    if (row[key] == null && ['attempt', 'kind', 'detail'].includes(key)) continue;
    if (typeof row[key] !== 'string' || !token.test(row[key])) return null;
    event[key] = row[key];
  }
  return event;
}

export function createModel() {
  const rows = new Map();
  const counts = { invalid: 0, duplicate: 0, evicted: 0, gaps: 0 };
  return {
    counts,
    ingest(line) {
      const event = decode(line);
      if (!event) { counts.invalid++; return; }
      if (rows.has(event.id)) { counts.duplicate++; return; }
      rows.set(event.id, event);
      if (rows.size > limit) { rows.delete(rows.keys().next().value); counts.evicted++; }
    },
    items() {
      const groups = new Map();
      const items = [];
      const singleton = event => ({ id: event.id, entity: event.entity, operation: event.operation,
        at: event.ts, status: { start: 'Open', error: 'Failed · unpaired', end: 'End · unpaired', point: 'Observed' }[event.phase],
        events: [event], failed: event.phase === 'error' });
      for (const event of rows.values()) {
        if (!event.attempt || event.phase === 'point') { items.push(singleton(event)); continue; }
        const key = JSON.stringify([event.entity, event.operation, event.attempt]);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(event);
      }
      for (const [id, events] of groups) {
        if (events.length === 1) { items.push({ ...singleton(events[0]), id }); continue; }
        events.sort((a, b) => a.ts - b.ts);
        const start = events.find(event => event.phase === 'start');
        const end = events.find(event => event.phase === 'end' || event.phase === 'error');
        const paired = events.length === 2 && start && end && end.ts >= start.ts;
        items.push({ id, entity: events[0].entity, operation: events[0].operation, at: events[0].ts,
          until: paired ? end.ts : undefined, events,
          failed: events.some(event => event.phase === 'error'),
          status: paired ? (end.phase === 'error' ? 'Failed' : 'Done') : 'Unknown · conflicting evidence' });
      }
      return items.sort((a, b) => (b.events.at(-1).ts - a.events.at(-1).ts));
    },
  };
}
