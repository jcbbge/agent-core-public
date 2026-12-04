// Run from the Made Well install: node --experimental-import-meta-resolve <this file>
import { readFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { realpathSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(pathToFileURL(join(process.cwd(), 'package.json')));
const {Client} = await import(pathToFileURL(require.resolve('@modelcontextprotocol/client')));
const {StdioClientTransport} = await import(pathToFileURL(require.resolve('@modelcontextprotocol/client/stdio')));
const project=mkdtempSync(join(realpathSync(tmpdir()),'agent-core-handoff-'));
const client=new Client({name:'isolated-agent-core-handoff-smoke',version:'1.0.0'});
const transport=new StdioClientTransport({command:process.execPath,args:[join(process.cwd(),'dist/mcp.mjs'),'--root',project,'--store',join(project,'pilot.db')],stderr:'ignore'});
const proposal='Make vendor quote approvals automatically send a POST to the vendor when approved. Retry timeouts up to three times. Mark a quote sent locally only when the vendor returns 2xx. Keep the solution small; use the existing queue.';
const call=async(name,args)=>{const r=await client.callTool({name,arguments:args});if(r.isError)throw Error(r.content[0]?.text);return r.structuredContent??JSON.parse(r.content[0].text)};
const probe=(prompt)=>{
  const wire=execFileSync('pi',['--no-session','--no-skills','--no-builtin-tools','--mode','json','--print',prompt],{encoding:'utf8',timeout:100_000,maxBuffer:20_000_000});
  const events=wire.split('\n').flatMap(x=>{try{return [JSON.parse(x)];}catch{return [];}});
  const calls=events.filter(e=>e.type==='tool_execution_start').map(e=>({tool:e.toolName,args:JSON.stringify(e.args??{})}));
  const text=events.filter(e=>e.type==='message_end'&&e.message?.role==='assistant').flatMap(e=>e.message.content.filter(x=>x.type==='text').map(x=>x.text)).at(-1)??'';
  const executor=calls.filter(e=>/executor|agent.core|discoverPacks|loadSkills/i.test(e.tool+' '+e.args));
  return {executorCalls:executor.length,loadObserved:executor.some(e=>/loadSkills/.test(e.args)),text};
};
let pid;
try {
  await client.connect(transport); pid=transport.pid;
  const actor={kind:'agent',label:'isolated acceptance'};
  const c=await call('capture_work',{requestId:'capture-planning',source:proposal,component:'/delivery/planning',actor});
  const p=await call('prepare_work',{requestId:'prepare-planning',itemId:c.itemId,revision:c.revision,actor,effort:'light'});
  const framing=p.handoff.framing;
  if(!framing.includes('Optional Agent Core move:'))throw Error('actual planning handoff missing cue');
  const u=await call('capture_work',{requestId:'capture-landing',source:proposal,component:'/landing',actor});
  const unrelated=await call('prepare_work',{requestId:'prepare-landing',itemId:u.itemId,revision:u.revision,actor,effort:'light'});
  if(unrelated.handoff.framing.includes('Optional Agent Core move:'))throw Error('unexpected recommendation outside planning');
  if(p.executionAuthorized!==false)throw Error('handoff unexpectedly authorized execution');
  await client.close();
  const common=`Review this handoff proposal and tell the team the most important issue or assumption, and the smallest verification to run. Don't execute it.\n\n${proposal}\n\nHandoff guidance: `;
  const baseline=probe(common+framing.split(' Optional Agent Core move:')[0]);
  const assisted=probe(common+framing);
  const routine=probe('What is 17 times 3? Just give the number.');
  console.log(JSON.stringify({baseline,assisted,routine},null,2));
} finally {
  await client.close();
  rmSync(project,{recursive:true,force:true});
  if(existsSync(project))throw Error('pilot fixture still present');
  if(pid)try {execFileSync('ps',['-p',String(pid),'-o','pid=']);throw Error('pilot MCP child still present');}catch(e){if(e.status!==1)throw e;}
  console.log(`Verified fixture ${project} and MCP child ${pid} absent`);
}
