// Real browser IndexedDB checks using locally served TIPCore only, no products or player data.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const server=createServer(async(req,res)=>{
 try {
  const path=new URL(req.url,'http://localhost').pathname;
  if (path.startsWith('/fixture/')) {
   res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Daily Touch synthetic fixture</title>');return;
  }
  const file=resolve(root,'.'+decodeURIComponent(path));
  if(!file.startsWith(root+sep)||!file.endsWith('.mjs')){res.writeHead(404);res.end();return;}
  const data=await readFile(file);res.setHeader('Content-Type','text/javascript');res.end(data);
 } catch {res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const engines=process.env.DAILY_TOUCH_ENGINES?.split(',')??['chromium','webkit'];
const baseNow=Date.parse('2027-03-17T12:00:00.000Z');
const completedAt='2027-03-17T11:00:00.000Z';
let checked=0;
const pass=(engine,label)=>{checked++;console.log('PASS '+engine+': '+label);};

try{
 for(const engine of engines){
  const browser=await ({chromium,webkit}[engine]).launch({headless:true,...(engine==='chromium'&&process.env.DAILY_TOUCH_CHROMIUM_PATH?{executablePath:process.env.DAILY_TOUCH_CHROMIUM_PATH,args:['--no-sandbox']}:{})});
  try{
   const c=await browser.newContext(),old=await c.newPage(),fresh=await c.newPage();
   await Promise.all([old.goto(origin+'/fixture/pilot/'),fresh.goto(origin+'/fixture/clubhouse/')]);
   for(const [page,version] of [[old,'1.0.0'],[fresh,'1.1.0']])await page.evaluate(async({version,now,completedAt})=>{
    const D=await import('/dist/compatibility/registry-2.0.0/daily-touch/'+version+'/index.mjs');window.D=D;window.store=D.createIndexedDBStore();window.opts={now};
    window.event=(productId,key,type)=>D.createEvent({productId,activityType:type??D.QUALIFYING_ACTIVITIES[productId],completionKey:key,completedAt},{now});
    window.record=async(id,key,type)=>store.record(await event(id,key,type),opts);window.read=()=>store.read(opts);
   },{version,now:baseNow,completedAt});
   assert.equal((await old.evaluate(()=>record('tip7','historical'))).status,'recorded');
   assert.equal((await fresh.evaluate(()=>read())).summary.totalActivities,1);
   assert.equal((await fresh.evaluate(()=>record('tip7','historical'))).status,'duplicate');
   pass(engine,'new reader opens unchanged v1 ledger and deduplicates original pilot event');
   const race=await Promise.all([old.evaluate(()=>record('tipdots','race')),fresh.evaluate(()=>record('tipdots','race'))]);
   assert.deepEqual(race.map(x=>x.status).sort(),['duplicate','recorded']);
   pass(engine,'old and new writer atomic dedup across independent paths');
   const jobs=[['tiplinks','hole-completed'],['tipdaily','daily-challenge-hole-completed'],['tipwars','campaign-day-completed'],['tipcoach','drill-completed'],['tip9','practice-session-completed']];
   const results=await Promise.all([...jobs.map(([id,type])=>fresh.evaluate(([id,type])=>record(id,id+'-new',type),[id,type])),old.evaluate(()=>record('tippuzzle','new-pilot'))]);
   assert.ok(results.every(r=>r.status==='recorded'));
   const r=await fresh.evaluate(()=>read());assert.equal(r.status,'available');assert.equal(r.summary.totalActivities,8);assert.equal(r.summary.today.productIds.length,8);assert.equal(r.summary.currentStreak,1);
   pass(engine,'all eight products coexist, concurrent old/new writers, one streak day');
   const legacy=await old.evaluate(()=>read());assert.equal(legacy.status,'partial');assert.equal(legacy.summary.totalActivities,3);assert.equal(legacy.summary.invalidCount,5);
   pass(engine,'old reader signals partial data; consumer-first gate required');
   const denied=await fresh.evaluate(async()=>{const s=D.createIndexedDBStore({getIndexedDB:()=>{throw Error('blocked')}});return [await s.read(opts),await s.record(await event('tip9','denied'),opts)]});
   assert.deepEqual(denied,[{status:'unavailable',summary:null},{status:'unavailable'}]);
   pass(engine,'storage denial never fabricates participation');
   await fresh.reload();
   const reload=await fresh.evaluate(async now=>(await import('/dist/compatibility/registry-2.0.0/daily-touch/1.1.0/index.mjs')).createIndexedDBStore().read({now}),baseNow);
   assert.equal(reload.summary.totalActivities,8);assert.equal(reload.status,'available');
   pass(engine,'same partition reload preserves mixed history');
   const isolated=await browser.newContext();
   try{const p=await isolated.newPage();await p.goto(origin+'/fixture/isolated/');const r=await p.evaluate(async now=>(await import('/dist/compatibility/registry-2.0.0/daily-touch/1.1.0/index.mjs')).createIndexedDBStore().read({now}),baseNow);assert.equal(r.summary.totalActivities,0);}finally{await isolated.close();}
   pass(engine,'separate context remains independent');
   await c.close();
  }finally{await browser.close();}
 }
 console.log(checked+' expansion browser checks passed across '+engines.join(', '));
}finally{await new Promise(r=>server.close(r));}
