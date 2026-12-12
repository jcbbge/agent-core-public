import { createModel, decode } from './model.mjs';
import { adaptFixtureLine } from './adapter.mjs';
import { createScene, evidenceFor } from './scene.mjs';

const $ = id => document.getElementById(id);
const clock = ms => new Date(ms).toISOString().slice(11, 23);
let model = createModel(), mode = 'idle', transport = '', revision = 0;
let source, rows, position = 0, timer, paused = false, lastReceived, pending = false;
let frozen, demo = false, observed;
const scene = createScene($('scene'), (id, name) => {
  const events = evidenceFor(frozen?.items ?? model.items(), id, demo);
  $('selection').textContent = `${name} / Evidence`;
  $('evidence').textContent = events.length ? JSON.stringify(events, null, 2) : 'No retained evidence.';
  $('inspect').showModal();
});

function status() {
  if (mode === 'live') {
    const latest = lastReceived === undefined ? 'no messages' : `last message ${clock(lastReceived)} UTC`;
    $('status').textContent = `${transport} / ${latest}${paused ? ' / paused' : ''}`;
  } else if (mode === 'replay') {
    $('status').textContent = `${demo ? 'Synthetic replay' : 'JSONL replay'} / ${position === rows.length ? 'complete' : paused ? 'paused' : 'playing'}`;
  }
}

function render(animate = false) {
  status();
  const { caption, hidden } = scene.draw(frozen?.items ?? model.items(), demo, animate, observed);
  $('caption').textContent = caption;
  const { invalid, duplicate, evicted, gaps } = frozen?.counts ?? model.counts;
  const notices = [[gaps, 'source gaps'], [invalid, 'invalid'], [duplicate, 'duplicates'], [evicted, 'evicted'], [hidden, 'components not shown']];
  $('counts').textContent = notices.filter(([n]) => n).map(([n, text]) => `${n} ${text}`).join(' / ');
}

function schedule() {
  if (pending || paused) return;
  pending = true;
  setTimeout(() => { pending = false; if (!paused) render(true); }, 100);
}

function reset() {
  revision++;
  source?.close();
  clearTimeout(timer);
  mode = 'idle';
  model = createModel();
  rows = frozen = observed = lastReceived = undefined;
  position = 0;
  paused = demo = false;
  $('scrubber').hidden = true;
  $('pause').disabled = true;
  $('pause').textContent = 'Pause';
  scene.reset();
  render();
  return revision;
}

function apply(row) {
  model.ingest(row.line);
  if (row.event) observed = row.event;
}

function step() {
  if (paused || mode !== 'replay' || position >= rows.length) return;
  const previous = rows[position++];
  apply(previous);
  cursor();
  if (position < rows.length) {
    const next = rows[position];
    const delta = (next.event?.ts ?? 0) - (previous.event?.ts ?? 0);
    const delay = demo ? Math.max(650, Math.min(1700, delta * 3)) : Math.max(40, Math.min(1000, delta));
    timer = setTimeout(step, delay);
  }
  render(true);
}

function cursor() {
  $('seek').value = position;
  $('position').textContent = `${position}/${rows.length}`;
}

async function load(isDemo, read) {
  const request = reset();
  $('status').textContent = 'Loading replay';
  try {
    const text = await read();
    if (request !== revision) return;
    const lines = text.split(/\r?\n/).filter(line => line.trim());
    if (!lines.length || lines.length > 10000) throw new Error('Use 1–10,000 non-empty rows.');
    rows = lines.map(raw => {
      const line = isDemo ? adaptFixtureLine(raw) : raw.length <= 8192 ? raw : '';
      return { line, event: decode(line) };
    });
    demo = isDemo;
    mode = 'replay';
    $('seek').max = rows.length;
    $('scrubber').hidden = false;
    $('pause').disabled = false;
    step();
  } catch (error) {
    if (request === revision) $('status').textContent = `Replay unavailable / ${error.message}`;
  }
}

function replayDemo() {
  return load(true, async () => {
    const response = await fetch('demo.jsonl');
    if (!response.ok) throw new Error('Could not load demo.jsonl');
    return response.text();
  });
}
$('demo').onclick = replayDemo;
$('file').onchange = () => {
  const file = $('file').files[0];
  if (!file) return;
  $('file').value = '';
  load(false, () => {
    if (file.size > 8_000_000) throw new Error('File exceeds 8 MB.');
    return file.text();
  });
};
$('pause').onclick = () => {
  if (mode === 'replay' && position === rows.length && !paused) {
    position = 0; model = createModel(); observed = undefined;
    step();
    return;
  }
  paused = !paused;
  frozen = paused && mode === 'live' ? { items: model.items(), counts: { ...model.counts } } : undefined;
  $('pause').textContent = paused ? 'Resume' : 'Pause';
  clearTimeout(timer);
  if (!paused && mode === 'replay') step();
  else render();
};
$('seek').oninput = () => {
  if (mode !== 'replay') return;
  clearTimeout(timer);
  paused = true;
  $('pause').textContent = 'Resume';
  position = Number($('seek').value);
  model = createModel();
  observed = undefined;
  for (let i = 0; i < position; i++) apply(rows[i]);
  cursor();
  render();
};

const stream = new URLSearchParams(location.search).get('stream');
if (!stream) replayDemo();
else {
  scene.reset();
  try {
    const endpoint = new URL(stream, location.href);
    if (endpoint.origin !== location.origin || !['http:', 'https:'].includes(endpoint.protocol) || endpoint.username || endpoint.password) throw new Error();
    mode = 'live';
    transport = 'Connecting';
    $('pause').disabled = false;
    source = new EventSource(endpoint);
    source.onopen = () => { transport = 'Live transport'; status(); };
    source.onerror = () => { transport = source.readyState === EventSource.CLOSED ? 'Disconnected' : 'Reconnecting'; status(); };
    source.onmessage = event => { lastReceived = Date.now(); model.ingest(event.data); if (paused) status(); else schedule(); };
    source.addEventListener('gap', () => { model.counts.gaps++; schedule(); });
    status();
  } catch {
    $('status').textContent = 'Use a same-origin HTTP(S) stream endpoint.';
  }
}
