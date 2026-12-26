import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as D from '../dist/compatibility/registry-2.0.0/daily-touch/1.0.0/index.mjs';
import {registry} from '../dist/compatibility/registry-2.0.0/registry/products.generated.mjs';
import {ACTIVITY_VERSION,ACTIVITY_PRODUCTS,activityKey,publishActivity,readActivity} from '../activity/status-v1.mjs';
const now=Date.parse('2027-03-17T16:00:00.000Z'), opts={now};
const iso='2027-03-16T16:00:00.000Z';
const puzzleFacts={fromDailyInventory:true,resultOk:true,wasComplete:false,isComplete:true,persistedAndValidated:true,puzzleDate:'2027-03-16',
  puzzleId:'bb-daily-v1-2027-03-16-easy',completedOn:'2027-03-16',completedAt:iso};
const dotsFacts={mode:'match',isLab:false,previousPhase:'resolve',phase:'ended',finalResultsValidated:true,completionKey:'fixture-match-1-hole-1',completedAt:iso};
const movementFacts={normalSession:true,newCompletion:true,progressSaved:true,reachedFinish:true,completedWorkIndexes:Array.from({length:12},(_,i)=>i),completionKey:'fixture-movement-1',completedAt:iso};
const make=(productId,completionKey,completedAt=iso)=>D.createEvent({productId,activityType:D.QUALIFYING_ACTIVITIES[productId],completionKey,completedAt},opts);

test('version, schema, canonical pilot product/pillar mapping and registry order',async()=>{
 const schema=JSON.parse(await readFile(new URL('../daily-touch/1.0.0/schemas/event.schema.json',import.meta.url)));
 assert.equal(D.DAILY_TOUCH_VERSION,'1.0.0'); assert.equal(D.dailyTouchRegistryVersion,registry.registryVersion);
 assert.deepEqual(D.orderedProductIds,registry.menuProductIds); assert.deepEqual(D.orderedPillarIds,registry.pillars.map(x=>x.id));
 assert.equal(schema.additionalProperties,false); assert.equal(schema.properties.contractVersion.const,D.DAILY_TOUCH_VERSION);
 assert.deepEqual(schema.properties.productId.enum,Object.keys(D.QUALIFYING_ACTIVITIES));
 for(const [id,type] of Object.entries(D.QUALIFYING_ACTIVITIES)){
  const e=await make(id,'fixture');
  const p=registry.products.find(x=>x.id===id);
  const rule=schema.oneOf.find(x=>x.properties.productId.const===id).properties;
  assert.equal(e.pillarId,p.pillar); assert.equal(e.pillarId,rule.pillarId.const);
  assert.equal(type,rule.activityType.const); assert.equal(e.activityType,type);
  assert.deepEqual(Object.keys(e).sort(),schema.required.slice().sort());
  assert.ok(new RegExp(rule.eventId.pattern).test(e.eventId));
 }
});
test('first qualifying completion produces one day and streak 1',async()=>{
 const e=await make('tipdots','one','2027-03-17T12:00:00.000Z');
 const s=D.summarize([e],opts);
 assert.equal(s.today.touched,true); assert.equal(s.today.activityCount,1);
 assert.equal(s.currentStreak,1);assert.equal(s.longestStreak,1);assert.equal(s.totalParticipationDays,1);
});
test('zero history, chronological seven days including today',()=>{
 const s=D.summarize([],opts);
 assert.equal(s.today.touched,false);assert.equal(s.currentStreak,0);assert.equal(s.longestStreak,0);
 assert.deepEqual(s.lastSevenDays.map(x=>x.date),['2027-03-11','2027-03-12','2027-03-13','2027-03-14','2027-03-15','2027-03-16','2027-03-17']);
 assert.ok(s.lastSevenDays.every(x=>!x.touched));
});
test('multiple products/pillars same date count activities but day once',async()=>{
 const es=await Promise.all([make('tipdots','one'),make('tip7','two'),make('tippuzzle','three')]);
 const s=D.summarize(es,opts);
 assert.equal(s.totalParticipationDays,1);assert.equal(s.totalActivities,3);assert.equal(s.currentStreak,1);
 assert.deepEqual(s.lastSevenDays[5].productIds,['tipdots','tippuzzle','tip7']); assert.deepEqual(s.pillarIds,['games','tipos']);
});
test('simulated pilot fixture exercises consecutive days, DST, gaps, longest streak',async()=>{
 const f=JSON.parse(await readFile(new URL('../daily-touch/1.0.0/fixtures/pilot-participation.json',import.meta.url)));
 const store=D.createMemoryStore();
 for(const row of f.completions){
  const date=D.participationDate(Date.parse(row.completedAt));
  const event=row.product==='tippuzzle'?await D.puzzleCompletion({...puzzleFacts,puzzleId:row.completionKey,puzzleDate:date,completedOn:date,completedAt:row.completedAt},opts):
    row.product==='tipdots'?await D.dotsCompletion({...dotsFacts,completionKey:row.completionKey,completedAt:row.completedAt},opts):
    await D.movementCompletion({...movementFacts,completionKey:row.completionKey,completedAt:row.completedAt},opts);
  assert.ok(event); assert.equal((await store.record(event,opts)).status,'recorded');
 }
 const {status,summary:s}=await store.read({now:Date.parse(f.asOf)});
 assert.equal(status,'available');assert.deepEqual({todayTouched:s.today.touched,currentStreak:s.currentStreak,longestStreak:s.longestStreak,totalParticipationDays:s.totalParticipationDays,totalActivities:s.totalActivities,sevenDayTouched:s.lastSevenDays.map(x=>x.touched),productIds:s.productIds,pillarIds:s.pillarIds},f.expected);
});
test('streak survives untouched today, resets after midnight when day missed; history stays',async()=>{
 const e=await make('tip7','one','2027-03-16T04:00:00.000Z');
 assert.equal(D.summarize([e],{now:Date.parse('2027-03-18T03:59:59.999Z')}).currentStreak,1);
 const s=D.summarize([e],{now:Date.parse('2027-03-18T04:00:00.000Z')});
 assert.equal(s.currentStreak,0);assert.equal(s.longestStreak,1);assert.equal(s.totalParticipationDays,1);
});
test('cross-year, leap day, and chronological ordering',async()=>{
 const dates=['2024-02-28','2024-02-29','2024-03-01','2024-12-31','2025-01-01'];
 const es=await Promise.all(dates.map((d,i)=>make('tipdots','date'+i,d+'T18:00:00.000Z')));
 const s=D.summarize(es.reverse(),{now:Date.parse('2025-01-01T19:00:00Z')});
 assert.equal(s.longestStreak,3);assert.equal(s.currentStreak,2);assert.equal(s.totalParticipationDays,5);
});
for(const [day,start,end,hours] of [
 ['2026-12-26','2026-12-26T05:00:00.000Z','2026-12-27T05:00:00.000Z',24],
 ['2027-03-14','2027-03-14T05:00:00.000Z','2027-03-15T04:00:00.000Z',23],
 ['2027-11-07','2027-11-07T04:00:00.000Z','2027-11-08T05:00:00.000Z',25]
])test('ET midnight window '+day+' — '+hours+'h',()=>{
 const a=Date.parse(start),b=Date.parse(end);
 assert.equal(D.participationDate(a),day);assert.equal(D.participationDate(a-1),D.addDays(day,-1));
 assert.equal(D.nextMidnightET(a),b);assert.equal(D.nextMidnightET(b-1),b);assert.equal(b-a,hours*3600000);
 assert.equal(D.participationDate(b-1),day);assert.equal(D.participationDate(b),D.addDays(day,1));
});
test('fall-back repeated local clock hour has same date but distinct instants',()=>{
 assert.equal(D.participationDate(Date.parse('2027-11-07T05:30:00Z')),'2027-11-07');
 assert.equal(D.participationDate(Date.parse('2027-11-07T06:30:00Z')),'2027-11-07');
});
test('duplicate event ID is deterministic; timestamp not part of identity',async()=>{
 const a=await make('tipdots','same'), b=await make('tipdots','same','2027-03-17T12:00:00.000Z');
 assert.equal(a.eventId,b.eventId);assert.notEqual(a.completedAt,b.completedAt);
 assert.equal((await make('tipdots','other')).eventId===a.eventId,false);
 assert.notEqual((await make('tip7','same')).eventId,a.eventId);
 const store=D.createMemoryStore();
 assert.deepEqual((await Promise.all([store.record(a,opts),store.record(a,opts)])).map(r=>r.status),['recorded','duplicate']);
 assert.equal((await store.record(b,opts)).status,'conflict');
 assert.equal((await store.read(opts)).summary.totalActivities,1);
 assert.equal(D.summarize([a,a],opts).duplicateCount,1);
 const ambiguous=D.summarize([a,b],opts);assert.equal(ambiguous.totalActivities,0);assert.equal(ambiguous.invalidCount,2);
});
test('malformed, invalid version, extra payload, wrong product/pillar/type/date, future rejected',async()=>{
 const e=await make('tip7','valid');const bad=[
  null,[],{},JSON.stringify(e),{...e,contractVersion:'2.0.0'},{...e,pillarId:'training'},
  {...e,pillarId:'games'},{...e,productId:'tipcoach'},{...e,activityType:'opened-app'},
  {...e,eventId:'tip7:'+'0'.repeat(63)},{...e,eventId:e.eventId+'\n'},{...e,eventId:'tipdots:'+e.eventId.split(':')[1]},
  {...e,playerName:'test'},{...e,participationDate:'2027-02-30'},{...e,participationDate:'2027-03-15'},
  {...e,completedAt:'2027-03-16T12:00:00-04:00'},{...e,completedAt:'2027-02-30T16:00:00.000Z'},
  {...e,completedAt:'2027-03-17T16:00:00.001Z',participationDate:'2027-03-17'},
  {...e,completedAt:'2027-03-30T00:00:00.000Z',participationDate:'2027-03-29'}
 ];
 const store=D.createMemoryStore();
 for(const event of bad){assert.equal(D.validateEvent(event,now),false);assert.equal((await store.record(event,opts)).status,'invalid');}
 assert.equal((await store.read(opts)).summary.totalActivities,0);
 const s=D.summarize([e,...bad],opts);assert.equal(s.totalActivities,1);assert.equal(s.invalidCount,bad.length);
 await assert.rejects(()=>make('tiplinks','future-course')); await assert.rejects(()=>make('tip7','invalid\n'));
});
test('failure if secure hash unavailable; invalid clock does not grant credit',async()=>{
 await assert.rejects(()=>D.createEvent({productId:'tipdots',activityType:'hole-completed',completionKey:'x',completedAt:iso},{now,crypto:null}));
 assert.throws(()=>D.summarize([],{now:NaN})); assert.throws(()=>D.participationDate(Infinity));
});
test('puzzle only first valid on-time daily solve, excludes archive/practice/tutorial/review/reset',async()=>{
 const e=await D.puzzleCompletion(puzzleFacts,opts);assert.ok(e);
 for(const f of [{fromDailyInventory:false},{resultOk:false},{wasComplete:true},{isComplete:false},{persistedAndValidated:false},
  {puzzleId:'bb-v1-tutorial'},{puzzleDate:'2027-03-15'},{completedOn:'2027-03-15'},
  {puzzleId:'bb-daily-v1-2027-03-16-championship'},{completedAt:'2027-03-17T04:00:00.000Z'}])
  assert.equal(await D.puzzleCompletion({...puzzleFacts,...f},opts),null);
 assert.equal((await D.puzzleCompletion({...puzzleFacts,completedAt:'2027-03-16T17:00:00.000Z'},opts)).eventId,e.eventId);
});
test('Dots human Quick Play and completed match hole count, lab/restored/unresolved do not',async()=>{
 assert.ok(await D.dotsCompletion(dotsFacts,opts));assert.ok(await D.dotsCompletion({...dotsFacts,mode:'quick'},opts));
 for(const f of [{isLab:true},{mode:'lab'},{mode:'menu'},{previousPhase:'ended'},{previousPhase:'draw'},{phase:'resolve'},{finalResultsValidated:false}])
  assert.equal(await D.dotsCompletion({...dotsFacts,...f},opts),null);
});
test('TIP7 full timed intervals; skip-through, early exit, render, previous completion and partial rejected',async()=>{
 assert.ok(await D.movementCompletion(movementFacts,opts));
 for(const f of [{normalSession:false},{newCompletion:false},{progressSaved:false},{reachedFinish:false},{completedWorkIndexes:[0,1,2]},{completedWorkIndexes:Array(12).fill(0)},{completedWorkIndexes:[...movementFacts.completedWorkIndexes,12]}])
  assert.equal(await D.movementCompletion({...movementFacts,...f},opts),null);
});
test('unavailable or denied storage yields unknown (not empty participation), no fallback',async()=>{
 const e=await make('tip7','one');
 for(const getIndexedDB of [()=>undefined,()=>{throw new Error('denied')},()=>({open(){throw new Error('denied')}})]){
  const store=D.createIndexedDBStore({getIndexedDB});
  assert.deepEqual(await store.read(opts),{status:'unavailable',summary:null});
  assert.deepEqual(await store.record(e,opts),{status:'unavailable'});
  assert.deepEqual(await store.record({},opts),{status:'invalid'});
 }
});
test('corruption in ledger ignored safely; read explicitly partial; no silent repair',async()=>{
 const e=await make('tip7','one'),invalid={...e,eventId:'tip7:'+'9'.repeat(64),pillarId:'games'};
 const st=D.createMemoryStore([e,invalid]); const r=await st.read(opts);
 assert.equal(r.status,'partial');assert.equal(r.summary.totalActivities,1);assert.equal(r.summary.invalidCount,1);
 assert.equal((await st.record({...e,eventId:invalid.eventId},opts)).status,'conflict');
});
test('Activity Status 1.2.0 keys and behaviour remain independent',async()=>{
 assert.equal(ACTIVITY_VERSION,'1.2.0'); assert.deepEqual(ACTIVITY_PRODUCTS,['tipdots','tipwars','tipdaily','tippuzzle']);
 const map=new Map([['old-save','opaque']]);
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.equal(publishActivity(storage,'tipdots','old-save','opaque','Play 3'),true);
 const before=map.get(activityKey('tipdots'));const store=D.createMemoryStore();
 await store.record(await make('tipdots','complete'),opts);assert.equal(map.get(activityKey('tipdots')),before);
 assert.ok(readActivity(storage,'tipdots','old-save',now));
 assert.notEqual(D.DATABASE_NAME,activityKey('tipdots'));
});
test('distribution contains versioned schema, adapters, fixtures and storage, with original pins',async()=>{
 const m=JSON.parse(await readFile(new URL('../dist/bundle-manifest.json',import.meta.url)));
 assert.equal(m.tipCoreVersion,'0.8.0');assert.equal(m.dailyTouchVersion,'1.2.0');assert.equal(m.registryVersion,'2.1.0');assert.equal(m.activityStatusVersion,'1.2.0');
 for(const file of ['index.mjs','schemas/event.schema.json','adapters.mjs','store.mjs','fixtures/pilot-participation.json']) assert.match(m.sha256['compatibility/registry-2.0.0/daily-touch/1.0.0/'+file],/^[a-f0-9]{64}$/);
});

test('previous 0.4.0 runtime, registry, design, course, activity and compliance bytes protected',async()=>{
 const baseline=JSON.parse(await readFile(new URL('../daily-touch/1.0.0/fixtures/protected-baseline.json',import.meta.url)));
 assert.equal(baseline.baselineCommit,'866f4a9bfce9e206a2914cb50374f9b5ba4ddce8');
 for(const [path,hash] of Object.entries(baseline.sha256)){
  const raw=await readFile(new URL('../'+(path.startsWith('registry/')&&['products.json','products.schema.json','registry.mjs'].includes(path.slice(9))?'registry/2.0.0/'+path.slice(9):path),import.meta.url));
  const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join('');
  assert.equal(actual,hash,path);
 }
});
