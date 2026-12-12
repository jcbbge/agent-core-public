const ns = 'http://www.w3.org/2000/svg';
function svg(tag, attrs = {}, text) {
  const node = document.createElementNS(ns, tag);
  for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val);
  if (text) node.textContent = text;
  return node;
}
const copy = (x, y, kind, text) => svg('text', { x, y, class: kind }, text);
const glyphs = {
  root: 'M2 7 H33 V30 H2 Z M7 13 L12 18 L7 23 M16 23 H25',
  worker: 'M5 7 H29 V30 H5 Z M9 12 H25 M9 18 H25 M9 24 H19',
  resource: 'M4 11 L17 5 L30 11 L17 17 Z M4 11 V24 L17 31 L30 24 V11 M17 17 V31',
};
const demoStations = [
  ['root', 82, 112, 'Coordinator', 'root', 'WORKFLOW / ROOT'],
  ['child-a', 680, 72, 'Child A', 'worker', 'WORK UNIT / A'],
  ['child-b', 680, 224, 'Child B', 'worker', 'WORK UNIT / B'],
  ['cleanup', 82, 392, 'Owned resources', 'resource', 'CLEANUP / EFFECTS'],
];
const demoWires = [
  ['M680 123 H495 V163 H322', 506, 113, 'parent receipt / A'],
  ['M680 275 H495 V163 H322', 506, 265, 'parent receipt / B'],
  ['M202 214 V392', 214, 360, 'cleanup effects'],
];
const captions = {
  'agent.release:start': 'Child A begins releasing its work.',
  'agent.release:end': 'Child A reports release. The parent receipt is a separate observation.',
  'workflow.notifyParent:point': 'A child receipt reaches the coordinator.',
  'workflow.awaitReceipts:start': 'The coordinator is waiting for receipts from its children.',
  'workflow.awaitReceipts:end': 'The receipt wait ends. Both child receipts have been observed in this replay.',
  'workflow.reap:start': 'The coordinator starts its reap step while child receipts are still pending.',
  'destroy.unit:start': 'Cleanup begins for an owned child unit.',
  'destroy.unit:end': 'The child-unit cleanup reports completion.',
  'destroy.path:error': 'Resource cleanup fails. No successful removal has been observed for this attempt.',
  'destroy.path:start': 'Resource cleanup starts a new attempt.',
  'destroy.path:end': 'The retry reports completion. The failed attempt remains in the evidence.',
  'workflow.reap:end': 'The reap step ends. This alone does not establish workflow success.',
};
const short = (str, n) => str.length <= n ? str : `${str.slice(0, n - 1)}…`;
const last = item => item?.events.at(-1);
const isCleanup = item => item.operation.startsWith('destroy.');
const stationItems = (items, id, demo) => demo && id === 'cleanup' ? items.filter(isCleanup) : items.filter(item => item.entity === id && (!demo || !isCleanup(item)));

export function createScene(canvas, inspect) {
  const frame = svg('g');
  const stations = new Map();
  const routes = [];
  let style, lastActivity, animation, gate;
  canvas.append(frame);

  function addStation([id, x, y, name, glyph, label]) {
    const g = svg('g', { transform: `translate(${x} ${y})`, class: 'station', tabindex: '0', role: 'button' });
    const meta = copy(62, 64, 'meta');
    const op = copy(62, 84, 'op');
    g.append(svg('rect', { width: 240, height: 102, rx: 5, class: 'shell' }),
      svg('path', { d: glyphs[glyph], transform: 'translate(15 33)', class: 'glyph' }),
      copy(16, 21, 'zone', label), copy(62, 45, 'label', short(name, 18)), meta, op,
      svg('circle', { cx: 221, cy: 18, r: 4, class: 'lamp' }));
    g.addEventListener('click', () => inspect(id, name));
    g.addEventListener('keydown', event => {
      if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); inspect(id, name); }
    });
    stations.set(id, { g, meta, op, name });
    frame.append(g);
  }

  function init(demo) {
    stop();
    style = demo;
    stations.clear(); routes.length = 0; lastActivity = undefined;
    frame.replaceChildren();
    if (demo) {
      frame.append(copy(35, 39, 'zone', '01 / WORKFLOW CONTROL'), svg('path', { d: 'M35 355 H965', class: 'seam' }),
        copy(35, 379, 'zone', '02 / RESOURCE LIFECYCLE'), copy(366, 196, 'trace-label', 'child receipt gate'));
      for (const [path, x, y, label] of demoWires) {
        const wire = svg('path', { d: path, class: 'trace' });
        routes.push(wire);
        frame.append(wire, copy(x, y, 'trace-label', label));
      }
      demoStations.forEach(addStation);
      gate = svg('g', { transform: 'translate(424 163)' });
      gate.append(svg('rect', { x: -13, y: -14, width: 26, height: 28, rx: 3, class: 'gate' }),
        svg('circle', { r: 5, class: 'gate-light' }));
      frame.append(gate);
    } else {
      gate = undefined;
      frame.append(copy(35, 39, 'zone', 'OBSERVED COMPONENTS / NO VERIFIED LINKS'));
    }
  }

  function stop() {
    if (animation) { cancelAnimationFrame(animation.id); animation.token.remove(); animation = undefined; }
  }

  function receipt(route) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stop();
    const token = svg('circle', { r: 5, class: 'packet' });
    const t0 = performance.now(), length = route.getTotalLength();
    const tick = now => {
      const progress = Math.min(1, (now - t0) / 680);
      const { x, y } = route.getPointAtLength(progress * length);
      token.setAttribute('cx', x); token.setAttribute('cy', y);
      if (progress < 1) animation.id = requestAnimationFrame(tick);
      else stop();
    };
    const { x, y } = route.getPointAtLength(0);
    token.setAttribute('cx', x); token.setAttribute('cy', y);
    frame.append(token);
    animation = { token, id: requestAnimationFrame(tick) };
  }

  return {
    reset: () => init(false),
    draw(items, demo, animate, observed) {
      if (style !== demo) init(demo);
      if (!animate) stop();
      const byEntity = new Map();
      for (const item of items) {
        if (!byEntity.has(item.entity)) byEntity.set(item.entity, []);
        byEntity.get(item.entity).push(item);
      }
      if (!demo) for (const id of byEntity.keys()) {
        if (stations.has(id) || stations.size >= 12) continue;
        const slot = stations.size;
        addStation([id, 45 + 335 * (slot % 3), 58 + 114 * Math.floor(slot / 3), id, 'worker', `SOURCE / ${String(slot + 1).padStart(2, '0')}`]);
      }
      for (const [id, { g, meta, op, name }] of stations) {
        const group = demo ? stationItems(items, id, true) : (byEntity.get(id) ?? []);
        const latest = group[0];
        const item = latest?.failed ? latest : group.find(entry => entry.status === 'Open') ?? latest;
        const state = item?.failed ? 'failed' : ({ Open: 'open', Done: 'done' }[item?.status] ?? 'quiet');
        const status = item?.status ?? 'No observation';
        g.dataset.state = state;
        g.setAttribute('aria-label', `${name}: ${status}${item ? `, ${item.operation}` : ''}`);
        meta.textContent = short(status, 24);
        op.textContent = item ? short(item.operation, 23) : '—';
      }
      const event = observed ?? last(items[0]);
      if (gate) {
        const wait = items.find(item => item.operation === 'workflow.awaitReceipts');
        gate.dataset.state = { Open: 'open', Done: 'done' }[wait?.status] ?? 'quiet';
        gate.setAttribute('aria-label', `Child receipt gate: ${wait?.status === 'Open' ? 'Waiting' : wait?.status === 'Done' ? 'Wait ended' : 'No observation'}`);
      }
      if (demo && animate && event?.id !== lastActivity && event?.phase === 'point' && event.operation === 'workflow.notifyParent') {
        const route = routes[event.entity === 'child-a' ? 0 : event.entity === 'child-b' ? 1 : -1];
        if (route) receipt(route);
      }
      lastActivity = event?.id;
      const generic = items[0] ? `${items[0].entity} · ${items[0].operation} — ${items[0].status}` : 'Waiting for observations.';
      const lateStart = event?.phase === 'start' && items.some(item => item.failed && item.events.some(row => row.id === event.id));
      const caption = demo ? (lateStart ? 'A start arrives after the error. It explains the failed attempt; it does not reopen it.' : captions[`${event?.operation}:${event?.phase}`] ?? 'The coordinator and its children are ready for the first observation.') : generic;
      return { caption, hidden: [...byEntity.keys()].filter(id => !stations.has(id)).length };
    },
  };
}

export function evidenceFor(items, id, demo) {
  return stationItems(items, id, demo)
    .slice(0, 12).map(item => ({ status: item.status, events: item.events.map(event => ({ ...event, ts: new Date(event.ts).toISOString() })) }));
}
