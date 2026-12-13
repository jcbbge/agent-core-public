import {browse,preview} from './prompts.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { indexPrimitives, servePrimitives } from './catalog.mjs';

const packs = [
  { id: 'frame', title: 'Find the real problem', when: 'The request is fuzzy or assumes a fix. Separate the desired outcome from the proposed solution.', skills: [
    ['brainstorm', 'Enter the thread'], ['reframing-problems', 'Find the real outcome'], ['exploring-possibilities', 'Open distinct routes'],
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

// Read the curated snapshot at startup. Requests never supply a path, URL or Git ref.
export async function createGateway({ snapshot, revision, token, directory }) {
  const bearer = token && Buffer.from(`Bearer ${token}`);
  if (!/^[a-f0-9]{40}$/.test(revision ?? '')) throw Error('A full Agent Core commit is required');
  const pin = (await readFile(new URL('REVISION', snapshot), 'utf8')).trim();
  if (pin !== revision) throw Error('Snapshot revision mismatch');
  const index = await indexPrimitives(snapshot);
  const skills = new Map();
  for (const pack of packs) for (const [id] of pack.skills) {
    const path = `primitives/skills/${id}/SKILL.md`;
    const { bytes, sha256 } = index.get(`skills/${id}`).files.get('SKILL.md');
    if (bytes.length > 48 * 1024) throw Error(`Oversize skill: ${id}`);
    skills.set(id, { id, path, revision, sha256, instructions: bytes.toString('utf8') });
  }
  const catalog = { revision, ...(directory?{directory:{count:directory.cards.length,query:'Use discoverPrimitives with q for a job, tool or pack ID. A pack ID plus light, focused or deep returns its preview. Use packs for the directory.',activation:false}}:{}), selectionRule: 'Thinking packs: choose by the current obstacle; return no pack for direct lookups, routine execution, or no clear fit. Role packs (vps): load when you take on that role. Order is guidance, not automatic activation.', packs: packs.map(({skills: members, ...card}) => ({...card, skills: members.map(([id, role]) => ({id, role}))})) };
  return createServer((req, res) => {
    const json = (status, value) => res.writeHead(status, {'content-type':'application/json; charset=utf-8', 'cache-control':'no-store'}).end(JSON.stringify(value));
    const supplied = Buffer.from(req.headers.authorization ?? '');
    if (bearer && (supplied.length !== bearer.length || !timingSafeEqual(supplied, bearer))) return json(401, {error:'unauthorized'});
    if (req.method !== 'GET') return json(405, {error:'read only'});
    if (!req.url?.startsWith('/') || req.url.startsWith('//') || req.url.includes('\\')) return json(400, {error:'invalid target'});
    const url = new URL(`http://service.invalid${req.url}`);
    if (url.pathname !== req.url.split('?')[0]) return json(400, {error:'invalid path'});
    if (url.pathname === '/primitives' || url.pathname === '/primitives/read') {
      return servePrimitives(index, revision, url, json, directory);
    }
    if (url.pathname === '/packs' && !url.search) return json(200, catalog);
    if(url.pathname==='/packs'&&directory)return browse(directory,revision,url,json);
    const matched = /^\/packs\/([a-z][a-z0-9-]{0,95})$/.exec(url.pathname);
    const pack = packs.find(x => x.id === matched?.[1]);
    if (!pack && !(directory && matched && directory.cards.some(c=>c.id===matched[1]))) return json(404, {error:'unknown pack'});
    const refs = url.searchParams.getAll('revision');
    const selected = url.searchParams.getAll('skill');
    if ([...url.searchParams.keys()].some(k => !['revision','skill',...(!pack?['effort']:[])].includes(k)||url.searchParams.getAll(k).length>1) || refs.length !== 1 || selected.length > 1) return json(400, {error:'one revision and at most one skill required'});
    if (refs[0] !== revision) return json(409, {error:'revision changed; refresh discovery'});
    if(!pack)return preview(directory,index,revision,matched[1],url.searchParams,json);
    const ids = pack.skills.map(([id]) => id);
    if (selected.length && !ids.includes(selected[0])) return json(404, {error:'unknown skill in pack'});
    return json(200, { pack:pack.id, revision, activation:false, skills:(selected.length ? selected : ids).map(id => skills.get(id)) });
  });
}

export async function start({ snapshot, revision, port = 8781, host = '127.0.0.1', token, directory }) {
  if (host !== '127.0.0.1' && !token) throw Error('A gateway token is required for non-loopback binding');
  const server = await createGateway({ snapshot, revision, token, directory });
  return await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve(server));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const snapshot = new URL('../../../', import.meta.url);
  const {index: directory}=await import(new URL('executor/src/catalog/directory.ts',snapshot));
  await start({snapshot,directory, revision:process.env.AGENT_CORE_REVISION, port:Number(process.env.PORT ?? 8781), host:process.env.HOST ?? '127.0.0.1', token:process.env.GATEWAY_TOKEN});
}
