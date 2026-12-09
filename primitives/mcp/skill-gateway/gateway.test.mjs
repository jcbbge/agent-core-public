import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { start } from './gateway.mjs';

test('discover without bodies, read exact pinned instructions, reject out-of-scope requests', async () => {
  const snapshot = await mkdtemp(join(tmpdir(), 'agent-core-gateway-'));
  let server;
  try {
    const revision = execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
    const archive = execFileSync('git', ['archive', revision, 'primitives/skills'], {maxBuffer:32*1024*1024});
    execFileSync('tar', ['-xf','-','-C', snapshot], {input:archive});
    await writeFile(join(snapshot, 'REVISION'), revision);
    await assert.rejects(start({snapshot:pathToFileURL(snapshot+'/'), revision, port:0, host:'0.0.0.0'}), /gateway token is required/);
    server = await start({snapshot:pathToFileURL(snapshot+'/'), revision,port:0,token:'test-token'});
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
