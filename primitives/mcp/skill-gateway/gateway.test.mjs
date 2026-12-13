import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createGateway, start } from './gateway.mjs';
import { indexPrimitives } from './catalog.mjs';
import { exportApp } from '../../../scripts/stage-executor.mjs';

test('discover, page and reconstruct the complete pinned tree and export native skills', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'agent-core-catalog-'));
  console.log('Catalog fixture', directory);
  try {
    const revision = execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
    const archive = execFileSync('git', ['archive', revision, 'primitives'], {maxBuffer:32*1024*1024});
    execFileSync('tar', ['-xf', '-', '-C', directory], {input:archive});
    await writeFile(join(directory, 'REVISION'), revision);
    const snapshot = pathToFileURL(directory + '/');
    const { createGateway } = await import(new URL('primitives/mcp/skill-gateway/gateway.mjs', snapshot));
    const gateway = await createGateway({ snapshot, revision, token: 'test-token' });
    function get(path, params, status = 200, token = 'test-token') {
      const req = { url: path + '?' + new URLSearchParams(params), method: 'GET', headers: { authorization: 'Bearer ' + token } };
      let result;
      gateway.emit('request', req, {
        writeHead(code) { assert.equal(code, status, req.url); return this; },
        end(json) { result = JSON.parse(json); },
      });
      return result;
    }
    const cards = [];
    let offset = 0;
    do {
      const page = get('/primitives', { revision, offset });
      assert.equal(page.revision, revision);
      assert.ok(page.items.length <= 20);
      cards.push(...page.items);
      offset = page.nextOffset;
    } while (offset !== null);
    assert.deepEqual(get('/primitives', { q: 'debugging', kind: 'commands' }).items.map(x => x.id), ['debugging']);
    get('/primitives', {}, 401, 'wrong');
    get('/primitives', { offset: 20 }, 409);
    const args = { kind: 'skills', id: 'debugging', revision };
    const read = '/primitives/read';
    get(read, { ...args, revision: 'old' }, 409);
    get(read, { ...args, file: '../atelier/SKILL.md' }, 404);
    get(read, { ...args, offset: -1 }, 400);
    get(read, { ...args, path: '/etc/passwd' }, 400);
    const expected = execFileSync('git', ['ls-tree', '-rz', '--name-only', revision, 'primitives'], { encoding: 'utf8' }).split('\0').filter(Boolean);
    const seen = [];
    for (const { kind, id } of cards) {
      const entry = get(read, { kind, id, revision });
      assert.ok(entry.text);
      for (const file of entry.files) {
        const query = { kind, id, file, revision };
        const first = get(read, query);
        assert.equal(first.path, `primitives/${kind}/${id}/${file}`);
        seen.push(first.path);
        let data = first.text ?? first.data;
        let next = first.nextOffset;
        while (next != null) {
          const page = get(read, { ...query, offset: next });
          data += page.text;
          assert.ok(page.nextOffset === null || page.nextOffset > next);
          next = page.nextOffset;
        }
        const bytes = Buffer.from(data, first.encoding);
        assert.equal(bytes.length, first.size);
        assert.equal(createHash('sha256').update(bytes).digest('hex'), first.sha256);
        assert.deepEqual(bytes, await readFile(join(directory, first.path)));
      }
    }
    assert.deepEqual(seen.sort(), expected.sort());
    const app = join(directory, 'app');
    const index = await indexPrimitives(snapshot);
    const result = await exportApp(index, revision, app, '0.0.1-beta.148');
    assert.equal(result.skills, cards.length);
    for (const name of ['debugging', 'command-debugging', 'tool-agent-messaging', 'mcp-circadian', 'claude-drawing']) {
      const text = await readFile(join(app, 'skills', name, 'SKILL.md'), 'utf8');
      assert.equal(text.split('\n')[1], 'name: ' + name);
      assert.ok(JSON.parse(text.split('\n')[2].slice('description: '.length)).length <= 1024);
    }
    console.log({ primitives: cards.length, files: seen.length, app: result });
  } finally {
    await rm(directory, {recursive:true, force:true});
    await assert.rejects(stat(directory), {code:'ENOENT'});
  }
});

test('a released snapshot uses its own gateway and rejects out-of-scope requests', async () => {
  const snapshot = await mkdtemp(join(tmpdir(), 'agent-core-gateway-'));
  console.log('HTTP fixture', snapshot);
  let server;
  try {
    const revision = execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
    const archive = execFileSync('git', ['archive', revision, 'primitives'], {maxBuffer:32*1024*1024});
    execFileSync('tar', ['-xf','-','-C', snapshot], {input:archive});
    await writeFile(join(snapshot, 'REVISION'), revision);
    const source = pathToFileURL(snapshot + '/');
    const { start } = await import(new URL('primitives/mcp/skill-gateway/gateway.mjs', source));
    await assert.rejects(start({snapshot:source, revision, port:0, host:'0.0.0.0'}), /gateway token is required/);
    server = await start({snapshot:source, revision,port:0,token:'test-token'});
    const base = `http://127.0.0.1:${server.address().port}`;
    assert.equal((await fetch(`${base}/packs`)).status,401);
    const call = (path, init) => fetch(`${base}${path}`, {...init,headers:{authorization:'Bearer test-token'}});
    const result = await (await call('/packs')).json();
    assert.deepEqual(result.packs.map(p=>p.id), ['frame','redesign','stress','vps']);
    assert.equal(JSON.stringify(result).includes('instructions'), false);
    assert.match(result.selectionRule, /no pack/);
    const loaded = await (await call(`/packs/frame?revision=${revision}&skill=reframing-problems`)).json();
    assert.deepEqual(loaded.skills.map(x=>x.id), ['reframing-problems']);
    assert.equal(loaded.activation,false);
    const [skill] = loaded.skills;
    const original = execFileSync('git',['show',`${revision}:${skill.path}`]);
    assert.equal(skill.instructions, original.toString('utf8'));
    assert.equal(skill.sha256, createHash('sha256').update(original).digest('hex'));
    assert.equal((await call(`/packs/frame?revision=${revision}&skill=think-critically`)).status,404);
    assert.equal((await call(`/packs/frame?revision=${revision}&skill=..%2FREADME.md`)).status,404);
    assert.equal((await call('/packs/frame?revision=old')).status,409);
    assert.equal((await call('/packs',{method:'POST'})).status,405);
  } finally {
    if (server) await new Promise(resolve=>server.close(resolve));
    await rm(snapshot,{recursive:true,force:true});
    await assert.rejects(import('node:fs/promises').then(fs=>fs.stat(snapshot)), {code:'ENOENT'});
  }
});

test('Explore is discoverable without private context and preserves the explicit brainstorm path', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'agent-core-explore-'));
  t.diagnostic('Local Explore fixture ' + directory);
  const snapshot = pathToFileURL(directory + '/');
  const ids = [
    'explore', 'brainstorm', 'reframing-problems', 'exploring-possibilities',
    'creative-systems-thinking', 'find-the-unlock', 'madewell-applying-lenses',
    'challenging-assumptions', 'detecting-blind-spots', 'think-critically', 'vps-oracle',
  ];
  const root = new URL('../../skills/', import.meta.url);
  // A local fixture identity, never compared to a real Git release or used by the client catalog.
  const revision = createHash('sha1').update('local Explore gateway fixture').digest('hex');
  let server;
  try {
    for (const id of ids) {
      const files = id === 'explore' || id === 'brainstorm' ? id : id + '/SKILL.md';
      await cp(new URL(files, root), new URL('primitives/skills/' + files, snapshot), { recursive: true });
    }
    await writeFile(new URL('REVISION', snapshot), revision + '\n');
    await assert.rejects(
      createGateway({ snapshot, revision: 'f'.repeat(40), token: 'test-token' }),
      /Snapshot revision mismatch/,
    );
    server = await start({ snapshot, revision, port: 0, token: 'test-token' });
    const origin = `http://127.0.0.1:${server.address().port}`;
    t.diagnostic('Local HTTP port ' + server.address().port);
    async function get(path, query = {}, status = 200, bearer = 'test-token') {
      const url = new URL(path, origin);
      url.search = new URLSearchParams(query);
      const response = await fetch(url, { headers: { Authorization: 'Bearer ' + bearer } });
      assert.equal(response.status, status, url.pathname);
      return response.json();
    }

    const catalog = await get('/packs');
    assert.equal(catalog.revision, revision);
    const frame = catalog.packs.find((pack) => pack.id === 'frame');
    assert.deepEqual(frame.skills.map((skill) => skill.id), ['explore', 'reframing-problems', 'exploring-possibilities']);
    assert.match(frame.when, /reference, observation or unresolved question/);
    assert.match(catalog.selectionRule, /direct lookups directly/);
    assert.equal(JSON.stringify(catalog).includes('instructions'), false);
    const { items } = await get('/primitives', { kind: 'skills', q: 'curiosity' });
    assert.deepEqual(items.map((item) => item.id), ['explore']);
    const exact = await get('/primitives', { kind: 'skills', q: 'explore' });
    assert.equal(exact.items[0].id, 'explore');

    const pack = '/packs/frame';
    const read = '/primitives/read';
    const active = await get(pack, { revision, skill: 'explore' });
    const defaultPack = await get(pack, { revision });
    assert.equal(active.activation, false);
    assert.deepEqual(defaultPack.skills.map((skill) => skill.id), frame.skills.map((skill) => skill.id));
    const [explore] = active.skills;
    const primitive = await get(read, { kind: 'skills', id: 'explore', revision });
    const bytes = await readFile(new URL('explore/SKILL.md', root));
    assert.equal(explore.instructions, bytes.toString('utf8'));
    assert.equal(primitive.text, explore.instructions);
    assert.equal(primitive.sha256, explore.sha256);
    assert.equal(explore.sha256, createHash('sha256').update(bytes).digest('hex'));
    assert.ok(primitive.files.includes('references/methods.md'));
    const methods = await get(read, { kind: 'skills', id: 'explore', revision, file: 'references/methods.md' });
    assert.match(methods.text, /`reframing-problems`/);
    assert.deepEqual(Array.from(primitive.text.matchAll(/^\| `([A-Za-z]+)\(/gm), (m) => m[1]), [
      'account', 'answer', 'brainstorm', 'capture', 'challenge', 'chooseMove', 'develop', 'distill',
      'record', 'recover', 'revise', 'seed',
    ]);
    assert.match(primitive.text, /in any order, as often as useful, including none/);
    assert.match(primitive.text, /request to draft a legend can go to Discovery/);
    assert.match(primitive.text, /sound idea can stay open/);
    assert.match(primitive.text, /conversation with zero requested work is a complete outcome/);

    const legacyDiscovery = await get('/primitives', { kind: 'skills', q: 'brainstorm' });
    assert.equal(legacyDiscovery.items[0].id, 'brainstorm');
    const legacy = await get(pack, { revision, skill: 'brainstorm' });
    const original = await get(read, { kind: 'skills', id: 'brainstorm', revision });
    assert.equal(legacy.skills[0].path, 'primitives/skills/brainstorm/SKILL.md');
    assert.equal(legacy.skills[0].sha256, original.sha256);
    assert.equal(legacy.skills[0].instructions, original.text);
    assert.match(original.text, /compatibility entry/i);
    assert.notEqual(original.sha256, explore.sha256);

    await get('/packs', {}, 401, 'wrong-token');
    await get('/primitives', { kind: 'skills', prompt: 'fixture conversation' }, 400);
    await get('/packs/redesign', { revision, skill: 'brainstorm' }, 404);
    await get(pack, { revision, skill: 'find-the-unlock' }, 404);
    await get(pack, { revision: 'old', skill: 'brainstorm' }, 409);
    await get(read, { kind: 'skills', id: 'explore', revision, file: '../brainstorm/SKILL.md' }, 404);
    const write = await fetch(origin + pack, { method: 'POST', headers: { Authorization: 'Bearer test-token' } });
    assert.equal(write.status, 405);
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
      assert.equal(server.listening, false);
      t.diagnostic('Verified the local HTTP listener is closed');
    }
    await rm(directory, { recursive: true, force: true });
    await assert.rejects(stat(directory), { code: 'ENOENT' });
    t.diagnostic('Verified fixture removal ' + directory);
  }
});
