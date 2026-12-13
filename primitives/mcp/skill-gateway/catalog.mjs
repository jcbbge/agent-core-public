import { isUtf8 } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const entries = { skills: 'SKILL.md', commands: 'COMMAND.md', tools: 'TOOL.md', mcp: 'MCP.md' };
const exceptions = new Map([
  ['tools/agent-messaging', ['BRIEF-TEMPLATE.md', 'Brief template for agent messages and handoffs.']],
  ['mcp/skill-gateway', ['README.md', 'Agent Core gateway and Executor integration guide.']],
]);

// Only the summary is extracted. Reads always return the original bytes.
function describe(text) {
  const header = text.split(/\r?\n---\s*$/m, 1)[0];
  const match = /^description:[ \t]*(.*(?:\r?\n[ \t]+.*)*)/m.exec(header);
  return match?.[1].replace(/^[>|][-+]?\s*/, '').trim().replace(/^["']|["']$/g, '').replace(/\s+/g, ' ');
}

async function filesUnder(root) {
  const files = new Map();
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) continue;
    const path = join(entry.parentPath, entry.name);
    if (!entry.isFile()) throw Error(`Unsupported snapshot entry: ${path}`);
    const bytes = await readFile(path);
    const name = relative(root, path);
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const encoding = isUtf8(bytes) ? 'utf8' : 'base64';
    files.set(name, { name, sha256, encoding, size: bytes.length, bytes });
  }
  return files;
}

// Index only a trusted release snapshot. No request ever reaches the filesystem.
export async function indexPrimitives(snapshot) {
  const root = fileURLToPath(new URL('primitives/', snapshot));
  const index = new Map();
  for (const kind of (await readdir(root)).sort()) {
    if (!Object.hasOwn(entries, kind)) throw Error(`Unknown primitive kind: ${kind}`);
    for (const id of (await readdir(join(root, kind))).sort()) {
      const key = `${kind}/${id}`;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw Error(`Invalid primitive: ${key}`);
      const files = await filesUnder(join(root, kind, id));
      if (!files.size) continue;
      const [entry, fallback] = exceptions.get(key) ?? [entries[kind]];
      const main = files.get(entry);
      if (main?.encoding !== 'utf8') throw Error(`Missing text entry: ${key}/${entry}`);
      const summary = fallback ?? describe(main.bytes.toString('utf8'));
      if (!summary) throw Error(`Missing description: ${key}`);
      index.set(key, { kind, id, entry, summary, files });
    }
  }
  return index;
}

function pageNumber(value) {
  return /^(0|[1-9][0-9]{0,7})$/.test(value) ? Number(value) : -1;
}

export function servePrimitives(index, revision, url, json, directory) {
  const params = url.searchParams;
  const discovery = url.pathname === '/primitives';
  const allowed = discovery ? ['kind', 'q', 'offset', 'revision'] : ['kind', 'id', 'revision', 'file', 'offset'];
  for (const key of params.keys()) {
    if (!allowed.includes(key) || params.getAll(key).length !== 1) return json(400, { error: 'invalid parameter' });
  }
  const offset = pageNumber(params.get('offset') ?? '0');
  const kind = params.get('kind');
  if (offset < 0 || (kind !== null && !Object.hasOwn(entries, kind))) return json(400, { error: 'invalid kind or offset' });
  if (!discovery && (!kind || !params.get('id'))) return json(400, { error: 'kind and id required' });
  if ((!discovery || offset || params.has('revision')) && params.get('revision') !== revision) {
    return json(409, { error: 'revision changed; refresh discovery' });
  }
  if (discovery) {
    const words = (params.get('q') ?? '').toLowerCase().trim().split(/\s+/);
    const q=(params.get('q')??'').trim();
    if (q.length>256) return json(400,{error:'use a short category or ID'});
    // One lookup works across pinned Executor clients. A pack identity optionally
    // followed by one effort has a single inert response. No prompt text is needed.
    if(directory&&!kind&&q) {
      const requested=q.match(/^(.{1,130}?)\s+(light|focused|deep)$/i);
      const subject=requested?requested[1]:q;
      const match=directory.list(subject);
      const label=subject.toLowerCase();
      if (['packs','made well','madewell','mw','actions','operations'].includes(label)) {
        const key=['actions','operations'].includes(label)?'operations':'packs';
        const all=match[key], part=all.slice(offset,offset+12);
        return json(200,{revision,items:[],[key]:part,total:all.length,nextOffset:offset+part.length<all.length?offset+part.length:null,activation:false});
      }
      if (!offset&&match.exact&&match.packs[0]&&(requested||subject===match.packs[0].id&&!index.has('skills/'+subject)||subject.startsWith('/')||label.startsWith('made well ')||match.packs[0].layer==='session')) {
        const preview=directory.inspect(match.packs[0].id,requested?requested[2].toLowerCase():'light');
        return json(200,{revision,activation:false,items:[],total:0,nextOffset:null,packMatches:[preview.id],preview});
      }
    }
    const found=directory&&q?directory.list(q):undefined;
    const priorities = new Map((found?.targets??[]).map((k,i)=>['skills/'+k,i+1]));
    for(const op of found?.operations??[])if(op.guide)priorities.set(op.guide,0);
    const cards = [];
    const direct=directory&&q&&index.has(q.toLowerCase());
    for (const item of index.values()) {
      if (kind && item.kind !== kind) continue;
      if (direct && item.kind+'/'+item.id!==q.toLowerCase()) continue;
      const haystack = `${item.id} ${item.summary}`.toLowerCase();
      const key=item.kind+'/'+item.id;
      const exact=q.toLowerCase()===key||q.toLowerCase()===item.id;
      if (!exact&&!priorities.has(key)&&!words.every(word => haystack.includes(word))) continue;
      cards.push({ kind: item.kind, id: item.id, description: item.summary.slice(0, 240), files: item.files.size });
    }
    const score=card=>card.id===q||card.kind+'/'+card.id===q?-1:(priorities.get(card.kind+'/'+card.id)??999);
    if(q) cards.sort((a,b)=>score(a)-score(b));
    const items = cards.slice(offset, offset + 20);
    if(directory&&q)for(const item of items) item.route=directory.marker(item.kind+'/'+item.id);
    const next = offset + items.length;
    return json(200, { revision, items, ...(found&&!offset&&!kind?{packMatches:found.packs.slice(0,3).map(p=>p.id),operations:found.operations.slice(0,3),activation:false}:{}), total: cards.length, nextOffset: next < cards.length ? next : null });
  }
  const id = params.get('id');
  const item = index.get(`${kind}/${id}`);
  if (!item) return json(404, { error: 'unknown primitive' });
  const file = item.files.get(params.get('file') ?? item.entry);
  if (!file) return json(404, { error: 'unknown file' });
  const path = `primitives/${kind}/${id}/${file.name}`;
  const result = { kind, id, revision, path, sha256: file.sha256, size: file.size, encoding: file.encoding };
  if (!params.has('file') && !offset) result.files = [...item.files.keys()].sort();
  if (file.encoding === 'base64') {
    if (offset) return json(400, { error: 'binary files are returned whole' });
    return json(200, { ...result, data: file.bytes.toString('base64') });
  }
  // Byte offsets keep paging stable even for large multilingual documents.
  if (offset && (offset >= file.size || (file.bytes[offset] & 0xc0) === 0x80)) return json(400, { error: 'invalid byte offset' });
  let end = Math.min(file.size, offset + 16384);
  while (end < file.size && (file.bytes[end] & 0xc0) === 0x80) end--;
  return json(200, { ...result, text: file.bytes.toString('utf8', offset, end), nextOffset: end < file.size ? end : null });
}
