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
   const c=await browser.newContext(),old=await c.newPage(),reader=await c.newPage(),arena=await c.newPage();
   await Promise.all([old.goto(origin+'/fixture/legacy/'),reader.goto(origin+'/fixture/clubhouse/'),arena.goto(origin+'/fixture/range-arena/')]);
   for(const [page,path] of [[old,'/dist/compatibility/registry-2.0.0/daily-touch/1.1.0/index.mjs'],[reader,'/dist/daily-touch/1.2.0/index.mjs'],[arena,'/dist/daily-touch/1.2.0/index.mjs']]){
    await page.evaluate(async({path,now,completedAt})=>{
     window.D=await import(path);window.store=D.createIndexedDBStore();window.opts={now};
     window.event=(productId,key,type,at=completedAt)=>D.createEvent({productId,activityType:type,completionKey:key,completedAt:at},{now});
     window.write=async(id,key,type,at)=>store.record(await event(id,key,type,at),opts);
     window.read=()=>store.read(opts);
     window.arenaEvent=async()=>D.arenaCompletion({directUserAction:true,newCompletion:true,persistedAndValidated:true,normalExperience:true,restored:false,mode:'normal-match',format:'play-3',previousPhase:'final-reply',phase:'complete',turn:null,finalReply:false,outcome:'halved',playerShots:12,tipShots:12,previousRevision:23,revision:24,playerFound:9,tipFound:9,completionKey:'same-arena-match',completedAt},opts);
    },{path,now:baseNow,completedAt});
   }
   const legacy=await old.evaluate(()=>event('tipwars','historical','campaign-day-completed','2027-03-16T11:00:00.000Z'));
   assert.equal((await old.evaluate(e=>store.record(e,opts),legacy)).status,'recorded');
   assert.equal((await reader.evaluate(()=>read())).summary.currentStreak,1);
   assert.equal((await reader.evaluate(e=>store.record(e,opts),legacy)).status,'duplicate');
   pass(engine,'retired legacy event preserved and same original ID deduplicated by new reader');
   const a=await arena.evaluate(()=>arenaEvent());assert.equal(a.contractVersion,'1.2.0');
   const race=await Promise.all([arena.evaluate(e=>store.record(e,opts),a),reader.evaluate(e=>store.record(e,opts),a)]);
   assert.deepEqual(race.map(x=>x.status).sort(),['duplicate','recorded']);
   pass(engine,'same completed Arena match across pages is atomic and deduplicated');
   assert.equal((await old.evaluate(()=>write('tipdots','pilot','hole-completed'))).status,'recorded');
   const result=await reader.evaluate(()=>read());
   assert.equal(result.status,'available');assert.equal(result.summary.totalActivities,3);assert.equal(result.summary.currentStreak,2);
   assert.deepEqual(result.summary.productIds,['tipwars','tipwars-arena','tipdots']);
   assert.equal(result.summary.totalParticipationDays,2);
   pass(engine,'mixed legacy, Arena and pilot ledger preserves two participation days');
   const partial=await old.evaluate(()=>read());assert.equal(partial.status,'partial');assert.equal(partial.summary.invalidCount,1);
   assert.equal(partial.summary.totalActivities,2);
   pass(engine,'old reader signals partial without deleting new events; reader-first gate');
   await reader.reload();
   const reloaded=await reader.evaluate(async now=>(await import('/dist/daily-touch/1.2.0/index.mjs')).createIndexedDBStore().read({now}),baseNow);
   assert.deepEqual(reloaded,result);
   pass(engine,'reload preserves ledger and streak without database migration');
   const denied=await arena.evaluate(async e=>{const s=D.createIndexedDBStore({getIndexedDB:()=>{throw Error('blocked')}});return [await s.read(opts),await s.record(e,opts)]},a);
   assert.deepEqual(denied,[{status:'unavailable',summary:null},{status:'unavailable'}]);
   pass(engine,'storage denied cannot fabricate a Daily Touch');
   const isolated=await browser.newContext();
   try{const p=await isolated.newPage();await p.goto(origin+'/fixture/isolated/');const r=await p.evaluate(async now=>(await import('/dist/daily-touch/1.2.0/index.mjs')).createIndexedDBStore().read({now}),baseNow);assert.equal(r.summary.totalActivities,0);}finally{await isolated.close();}
   pass(engine,'separate browser partition remains independent');
   await c.close();
  }finally{await browser.close();}
 }
 console.log(checked+' transition browser checks passed across '+engines.join(', '));
}finally{await new Promise(r=>server.close(r));}
