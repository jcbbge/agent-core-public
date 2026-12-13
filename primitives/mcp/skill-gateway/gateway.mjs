import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { indexPrimitives, servePrimitives } from './catalog.mjs';

const packs = [
  { id: 'frame', title: 'Explore a curiosity, idea or question', when: 'A fragment, reference, observation or unresolved question is worth following. Start with curiosity. Reframe a request when it already assumes a fix.', skills: [
    ['explore', 'Follow the thread'], ['reframing-problems', 'Separate the desired outcome from the proposed route'], ['exploring-possibilities', 'Open distinct routes'],
  ] },
  { id: 'redesign', title: 'Design the 10× version', when: 'The current solution is competent but limited. Change the mechanism, not just the feature count.', skills: [
    ['creative-systems-thinking', 'Change the representation or boundary'], ['find-the-unlock', 'Find the high-leverage change'], ['madewell-applying-lenses', 'Compare developer, user, and agent impact'],
  ] },
  { id: 'stress', title: 'Stress-test a plan', when: 'There is a concrete proposal. Find the assumptions and failure paths that would change the decision.', skills: [
    ['challenging-assumptions', 'Identify load-bearing assumptions'], ['detecting-blind-spots', 'Find unowned risks'], ['think-critically', 'Compare evidence and choose'],
  ] },
  { id: 'vps', title: 'Run a server as its oracle', when: 'You manage, maintain, tune or health-check a VPS, decide whether host load means work should wait, or write the vps - report. A role pack: load it for the whole job.', skills: [
    ['vps-oracle', 'Own the host without spending operator attention'],
  ] },
];
const legacySkills = new Map([['frame', ['brainstorm']]]);

// Read the curated snapshot at startup. Requests never supply a path, URL or Git ref.
export async function createGateway({ snapshot, revision, token }) {
  const bearer = token && Buffer.from(`Bearer ${token}`);
  if (!/^[a-f0-9]{40}$/.test(revision ?? '')) throw Error('A full Agent Core commit is required');
  const pin = (await readFile(new URL('REVISION', snapshot), 'utf8')).trim();
  if (pin !== revision) throw Error('Snapshot revision mismatch');
  const index = await indexPrimitives(snapshot);
  const skills = new Map();
  for (const pack of packs) {
    const ids = [...pack.skills.map(([id]) => id), ...(legacySkills.get(pack.id) ?? [])];
    for (const id of ids) {
      const path = `primitives/skills/${id}/SKILL.md`;
      const source = index.get(`skills/${id}`)?.files.get('SKILL.md');
      if (!source) throw Error(`Missing skill: ${id}`);
      const { bytes, sha256 } = source;
      if (bytes.length > 48 * 1024) throw Error(`Oversize skill: ${id}`);
      skills.set(id, { id, path, revision, sha256, instructions: bytes.toString('utf8') });
    }
  }
  const catalog = { revision, selectionRule: 'Choose a thinking pack by an invitation to explore, a specific decision or a consequential obstacle. A curiosity can be the whole reason to Explore. Choose relevant skills or no pack. Answer direct lookups directly and skip packs for routine execution or when none fits. Load a role pack (vps) when you take on that role. Suggestions leave activation to the caller.', packs: packs.map(({skills: members, ...card}) => ({...card, skills: members.map(([id, role]) => ({id, role}))})) };
  return createServer((req, res) => {
    const json = (status, value) => res.writeHead(status, {'content-type':'application/json; charset=utf-8', 'cache-control':'no-store'}).end(JSON.stringify(value));
    const supplied = Buffer.from(req.headers.authorization ?? '');
    if (bearer && (supplied.length !== bearer.length || !timingSafeEqual(supplied, bearer))) return json(401, {error:'unauthorized'});
    if (req.method !== 'GET') return json(405, {error:'read only'});
    if (!req.url?.startsWith('/') || req.url.startsWith('//') || req.url.includes('\\')) return json(400, {error:'invalid target'});
    const url = new URL(`http://service.invalid${req.url}`);
    if (url.pathname !== req.url.split('?')[0]) return json(400, {error:'invalid path'});
    if (url.pathname === '/primitives' || url.pathname === '/primitives/read') {
      return servePrimitives(index, revision, url, json);
    }
    if (url.pathname === '/packs' && !url.search) return json(200, catalog);
    const matched = /^\/packs\/([a-z]+)$/.exec(url.pathname);
    const pack = packs.find(x => x.id === matched?.[1]);
    if (!pack) return json(404, {error:'unknown pack'});
    const refs = url.searchParams.getAll('revision');
    const selected = url.searchParams.getAll('skill');
    if ([...url.searchParams.keys()].some(k => !['revision','skill'].includes(k)) || refs.length !== 1 || selected.length > 1) return json(400, {error:'one revision and at most one skill required'});
    if (refs[0] !== revision) return json(409, {error:'revision changed; refresh discovery'});
    const ids = pack.skills.map(([id]) => id);
    if (selected.length && !ids.includes(selected[0]) && !legacySkills.get(pack.id)?.includes(selected[0])) return json(404, {error:'unknown skill in pack'});
    return json(200, { pack:pack.id, revision, activation:false, skills:(selected.length ? selected : ids).map(id => skills.get(id)) });
  });
}

export async function start({ snapshot, revision, port = 8781, host = '127.0.0.1', token }) {
  if (host !== '127.0.0.1' && !token) throw Error('A gateway token is required for non-loopback binding');
  const server = await createGateway({ snapshot, revision, token });
  return await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve(server));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await start({snapshot:new URL('./snapshot/', import.meta.url), revision:process.env.AGENT_CORE_REVISION, port:Number(process.env.PORT ?? 8781), host:process.env.HOST ?? '127.0.0.1', token:process.env.GATEWAY_TOKEN});
}
