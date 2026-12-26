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
  const type={chromium,webkit}[engine];
  assert.ok(type,'Unexpected browser');
  const browser=await type.launch({headless:true,...(engine==='chromium'&&process.env.DAILY_TOUCH_CHROMIUM_PATH?{executablePath:process.env.DAILY_TOUCH_CHROMIUM_PATH,args:['--no-sandbox']}:{})});
  try{
   const c=await browser.newContext(),a=await c.newPage(),b=await c.newPage();
   await Promise.all([a.goto(origin+'/fixture/puzzle/'),b.goto(origin+'/fixture/clubhouse/')]);
   for(const p of [a,b]) await p.evaluate(async ({now,completedAt})=>{
    const D=await import('/dist/compatibility/registry-2.0.0/daily-touch/1.0.0/index.mjs');
    globalThis.D=D; globalThis.store=D.createIndexedDBStore();globalThis.opts={now};
    globalThis.event=(productId,completionKey)=>D.createEvent({productId,activityType:D.QUALIFYING_ACTIVITIES[productId],completionKey,completedAt},{now});
    globalThis.record=async (productId,key)=>store.record(await event(productId,key),opts);
    globalThis.read=()=>store.read(opts);
   },{now:baseNow,completedAt});
   assert.equal((await a.evaluate(()=>read())).summary.totalActivities,0);
   pass(engine,'new ledger empty');
   const results=await Promise.all([a.evaluate(()=>record('tippuzzle','synthetic-one')),b.evaluate(()=>record('tippuzzle','synthetic-one'))]);
   assert.deepEqual(results.map(r=>r.status).sort(),['duplicate','recorded']);
   pass(engine,'same completion concurrently written once across product paths');
   const jobs=Array.from({length:24},(_,i)=>(i%2?a:b).evaluate(i=>record(i%2?'tipdots':'tip7','synthetic-'+i),i));
   assert.ok((await Promise.all(jobs)).every(r=>r.status==='recorded'));
   const s=await b.evaluate(()=>read());
   assert.equal(s.status,'available');assert.equal(s.summary.today.activityCount,25);assert.equal(s.summary.currentStreak,1);assert.deepEqual(s.summary.today.pillarIds,['games','tipos']);
   pass(engine,'24 distinct concurrent writes preserved, one participation day');
   const conflict=await b.evaluate(async()=>{const e=await event('tippuzzle','synthetic-one');return store.record({...e,completedAt:'2027-03-17T10:00:00.000Z'},opts)});
   assert.equal(conflict.status,'conflict');assert.equal((await a.evaluate(()=>read())).summary.totalActivities,25);
   pass(engine,'changed retry cannot replace earlier event');
   // Abort genuine transaction, verify commit status not reported on request success.
   const fail=await a.evaluate(async()=>{
    const original=IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add=function(...args){const req=original.apply(this,args);req.addEventListener('success',()=>this.transaction.abort());return req;};
    try{return await record('tipdots','aborted');}finally{IDBObjectStore.prototype.add=original;}
   });
   assert.equal(fail.status,'unavailable');assert.equal((await b.evaluate(()=>read())).summary.totalActivities,25);
   pass(engine,'transaction abort never returns recorded or persists a partial write');
   // Reload + third path verifies durable same-partition read.
   await b.reload();
   const fresh=await b.evaluate(async now=>(await import('/dist/compatibility/registry-2.0.0/daily-touch/1.0.0/index.mjs')).createIndexedDBStore().read({now}),baseNow);
   assert.equal(fresh.summary.totalActivities,25);
   pass(engine,'reload and independent path sees committed event history');
   const isolated=await browser.newContext();
   try{
    const p=await isolated.newPage();await p.goto(origin+'/fixture/isolated/');
    const r=await p.evaluate(async now=>(await import('/dist/compatibility/registry-2.0.0/daily-touch/1.0.0/index.mjs')).createIndexedDBStore().read({now}),baseNow);
    assert.equal(r.summary.totalActivities,0);
   }finally{await isolated.close();}
   pass(engine,'separate browser storage context does not share history');
   const corrupt=await a.evaluate(async()=>{
    const e=await event('tip7','corrupt');
    await new Promise((ok,fail)=>{
     const open=indexedDB.open(D.DATABASE_NAME,D.DATABASE_VERSION);
     open.onerror=()=>fail(open.error);
     open.onsuccess=()=>{
      const db=open.result,tx=db.transaction(D.EVENT_STORE,'readwrite');
      tx.oncomplete=()=>{db.close();ok();};tx.onabort=()=>{db.close();fail(tx.error);};
      tx.objectStore(D.EVENT_STORE).add({...e,pillarId:'games'});
     };
    });
    return {read:await read(),conflict:await store.record(e,opts)};
   });
   assert.equal(corrupt.read.status,'partial');assert.equal(corrupt.read.summary.totalActivities,25);assert.equal(corrupt.read.summary.invalidCount,1);assert.equal(corrupt.conflict.status,'conflict');
   pass(engine,'corrupt storage record excluded and cannot be overwritten silently');
   const denied=await a.evaluate(async()=>{const denied=D.createIndexedDBStore({getIndexedDB:()=>{throw new Error('denied');}});return [await denied.read(opts),await denied.record(await event('tip7','denied'),opts)];});
   assert.deepEqual(denied,[{status:'unavailable',summary:null},{status:'unavailable'}]);
   pass(engine,'denied storage is unknown, not zero or a false success');
   await c.close();
  }finally{await browser.close();}
 }
 console.log(checked+' browser checks passed across '+engines.join(', '));
}finally{await new Promise(r=>server.close(r));}
