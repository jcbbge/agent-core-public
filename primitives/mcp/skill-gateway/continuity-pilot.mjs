// Disposable verification adapter: one authenticated synthetic Made Well workspace.
// Run alongside a pinned Made Well checkout, not against any user's live store.
import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const token = process.env.PILOT_TOKEN;
if (!token) throw Error('PILOT_TOKEN is required');
const transport = new StdioClientTransport({ command: process.execPath, args: ['dist/mcp.mjs','--root','/state','--store','/state/pilot.db'], stderr:'inherit' });
const client = new Client({name:'isolated-continuity-pilot',version:'0.1.0'});
await client.connect(transport);
const call = async (name, args) => {
  const r = await client.callTool({name,arguments:args});
  if (r.isError) {
    console.error(name, r.content[0]?.text); // synthetic store only; not suitable for private data
    throw Error('Made Well refused operation');
  }
  return r.structuredContent ?? JSON.parse(r.content[0].text);
};
const actor = {kind:'agent',label:'Executor continuity pilot'};
const auth = Buffer.from(`Bearer ${token}`);
const seed = 'Synthetic pilot: weekly handoffs on a fictional small team feel unreliable. The team suggests a dashboard, but the intended outcome is still unclear.';
let running = false;
const server = createServer(async (req,res) => {
  const json = (code,data) => res.writeHead(code,{'content-type':'application/json','cache-control':'no-store'}).end(JSON.stringify(data));
  const supplied = Buffer.from(req.headers.authorization ?? '');
  if (supplied.length !== auth.length || !timingSafeEqual(supplied,auth)) return json(401,{error:'unauthorized'});
  if (req.method === 'POST' && req.url === '/pilot') {
    if (running) return json(409,{error:'pilot already in progress'});
    running = true;
    try {
      const c = await call('capture_brainstorm',{requestId:'continuity-pilot-capture',title:'Synthetic handoff brainstorm',source:seed,actor});
      const args = {itemId:c.itemId,actor};
      const p = await call('prepare_brainstorm',{...args,revision:c.revision,requestId:'continuity-pilot-prepare',effort:'light',methods:['reframing-problems']});
      const result = {artifact:'Improve the receiving person’s ability to take the next action; dashboard is a hypothesis.',sources:['Synthetic pilot source'],decisions:['Do not assume a dashboard is required.'],alternatives:['Dashboard showing stalled handoffs','A written handoff contract naming the next action and owner'],unknowns:['Whether missing information or unclear ownership caused the last stall'],nextMove:'Ask what action the recipient could not take in the last stalled handoff and why.',performedEffort:'light'};
      const r = await call('record_brainstorm',{...args,revision:p.revision,requestId:'continuity-pilot-record',handoffId:p.handoff.id,result});
      return json(200,{itemId:r.itemId,revision:r.revision});
    } catch { return json(502,{error:'pilot write refused'}); }
    finally { running = false; }
  }
  const match = /^\/pilot\/([1-9][0-9]{0,6})$/.exec(req.url);
  if (req.method === 'GET' && match) {
    try {
      const work = await call('inspect_brainstorm',{itemId:Number(match[1])});
      return json(200,{itemId:work.itemId,revision:work.revision,title:work.title,source:work.source,result:work.brainstorm.results.at(-1)?.result ?? null});
    } catch { return json(404,{error:'no such pilot work'}); }
  }
  return json(404,{error:'unknown pilot operation'});
});
server.listen(8782,'0.0.0.0');
process.on('SIGTERM',()=>server.close(async()=>{await client.close();process.exit(0);}));
