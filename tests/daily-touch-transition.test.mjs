import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as D from '../daily-touch/1.2.0/index.mjs';
import * as V from '../dist/compatibility/registry-2.0.0/daily-touch/1.1.0/index.mjs';
import * as V1 from '../dist/compatibility/registry-2.0.0/daily-touch/1.0.0/index.mjs';
import {registry} from '../registry/products.generated.mjs';
import {registry as prior} from '../dist/compatibility/registry-2.0.0/registry/products.generated.mjs';
import {validateRegistry,menuModel,destination,legacyCompatibilityDestination} from '../registry/registry.mjs';
import {ACTIVITY_PRODUCTS,ACTIVITY_VERSION,readProductActivity} from '../activity/status-v1.mjs';
const file=path=>readFile(new URL('../'+path,import.meta.url));
const json=async path=>JSON.parse(await file(path));
const fixture=await json('daily-touch/1.2.0/fixtures/arena-completions.json');
const facts=i=>({...fixture.common,...fixture.cases[i]});
const now=Date.parse('2027-03-16T12:00:00.000Z'),opts={now};
const make=(api,id,key='legacy-synthetic',at='2027-03-13T15:00:00.000Z',type=V.activityTypesFor(id)[0])=>api.createEvent({productId:id,activityType:type,completionKey:key,completedAt:at},opts);
const by=(r,id)=>r.products.find(p=>p.id===id);
test('registry transition exactly preserves other records and replaces only old launcher',()=>{
 assert.deepEqual(validateRegistry(registry),[]);
 assert.deepEqual(validateRegistry(prior),[]);
 assert.deepEqual(registry.pillars,prior.pillars);
 assert.equal(registry.registryVersion,'2.1.0');
 assert.equal(registry.schemaVersion,'2.0.0');
 assert.deepEqual(registry.menuProductIds,prior.menuProductIds.map(x=>x==='tipwars'?'tipwars-arena':x));
 for(const p of prior.products.filter(x=>x.id!=='tipwars'))assert.deepEqual(by(registry,p.id),p);
 assert.equal(registry.products.length,prior.products.length+1);
 assert.equal(by(registry,'tipwars-arena').name,'TIPWars');
 assert.equal(by(registry,'tipwars-arena').previewUrl,'https://gavinolearygh.github.io/TIPWars/');
 assert.equal(by(registry,'tipwars-arena').repository,'GavinOLearyGH/TIPWars');
 assert.equal(by(registry,'tipwars-arena').productionUrl,null);
 assert.equal(by(registry,'tipwars-arena').theme,'competition');
 assert.equal(by(registry,'tipwars').visible,false);
 assert.equal(by(registry,'tipwars').status,'legacy-preview');
 assert.equal(destination(by(registry,'tipwars')),null);
 assert.equal(destination(by(registry,'tipwars'),'test'),null);
 assert.equal(legacyCompatibilityDestination(by(registry,'tipwars')),'https://gavinolearygh.github.io/TIPWars/legacy.html');
 assert.equal(legacyCompatibilityDestination(by(registry,'tipwars-arena')),null);
 assert.ok(!by(registry,'tiptour'));
 for(const id of [...registry.menuProductIds,'tipwars']){
  const rows=menuModel(registry,id,'test').groups.flatMap(g=>g.products);
  assert.deepEqual(rows.map(r=>r.id),registry.menuProductIds);
  assert.equal(rows.filter(r=>r.name==='TIPWars').length,1);
  assert.equal(rows.filter(r=>r.current).length,id==='tipwars'?0:1);
 }
});
test('registry rejects unsafe retirement or duplicate/incorrect launcher',()=>{
 for(const mutate of [
  r=>by(r,'tipwars').visible=true,r=>r.menuProductIds.push('tipwars'),
  r=>by(r,'tipwars').previewUrl=by(r,'tipwars-arena').previewUrl,
  r=>by(r,'tipwars').productionUrl='https://www.theirishpar.com/legacy/',
  r=>r.menuProductIds=r.menuProductIds.filter(id=>id!=='tipwars-arena'),
  r=>by(r,'tipwars-arena').descriptor='Classic',r=>by(r,'tipwars-arena').theme='heritage',
  r=>r.menuProductIds=null
 ]){const r=structuredClone(registry);mutate(r);assert.ok(validateRegistry(r).length);}
});
test('old identities, event IDs, hash, timestamps, versions, database and summary preserve exact historical meaning',async()=>{
 assert.equal(D.DAILY_TOUCH_VERSION,'1.2.0');
 for(const key of ['DATABASE_NAME','DATABASE_VERSION','EVENT_STORE'])assert.equal(D[key],V[key]);
 let events=[];
 for(const [id] of Object.entries(V.QUALIFYING_ACTIVITIES)){
  for(const type of V.activityTypesFor(id)){
   const old=await make(V,id,id+'-'+type,undefined,type);
   assert.deepEqual(await make(D,id,id+'-'+type,undefined,type),old);
   assert.equal(D.validateEvent(old,now),true);
   assert.equal(D.validateEvent({...old,contractVersion:'1.2.0'},now),false);
   events.push(old);
  }
 }
 for(const id of ['tipdots','tippuzzle','tip7'])assert.deepEqual(await make(D,id),await make(V1,id));
 const s1=V.summarize(events,opts),s2=D.summarize(events,opts);
 assert.deepEqual(s2,{...s1,contractVersion:'1.2.0'});
 assert.ok(s2.productIds.includes('tipwars'));
 assert.ok(!registry.menuProductIds.includes('tipwars'));
 const store=D.createMemoryStore(events);
 assert.equal((await store.read(opts)).status,'available');
 assert.equal((await store.record(events.find(e=>e.productId==='tipwars'),opts)).status,'duplicate');
});
test('actual Arena win/loss/half facts qualify across both formats; same ID and different identities',async()=>{
 const events=await Promise.all(fixture.cases.map((_,i)=>D.arenaCompletion(facts(i),opts)));
 assert.ok(events.every(e=>D.validateEvent(e,now)&&e.contractVersion==='1.2.0'&&e.activityType==='match-completed'&&e.productId==='tipwars-arena'&&e.pillarId==='games'));
 assert.equal(new Set(events.map(e=>e.eventId)).size,3);
 assert.deepEqual(await D.arenaCompletion(facts(0),opts),events[0]);
 const old=await make(V,'tipwars',facts(0).completionKey,facts(0).completedAt);
 assert.notEqual(old.eventId,events[0].eventId);
 assert.ok(!V.validateEvent(events[0],now));
 assert.equal(await D.arenaCompletion({...facts(0),format:'front-nine',playerFound:27,playerShots:30,tipShots:30,previousRevision:59,revision:60},opts).then(Boolean),true);
});
test('reject non-live, non-persisted, incomplete, corrupt, premature, no-direct-user and impossible completion facts',async()=>{
 for(const change of [
  {mode:'showcase'},{mode:'tutorial'},{mode:'developer'},{mode:'historical-review'},
  {format:'play-9'},{normalExperience:false},{restored:true},{newCompletion:false},
  {directUserAction:false},{persistedAndValidated:false},{previousPhase:'complete'},
  {phase:'final-reply',finalReply:true,turn:'tip'},{phase:'playing'},{phase:'abandoned'},
  {turn:'tip'},{finalReply:true},{outcome:null},{playerShots:0},{tipShots:11},
  {revision:23},{previousRevision:22},{playerFound:8},{tipFound:9},
  {outcome:'halved'},{outcome:'tip'},{completionKey:''},{completedAt:'2027-03-17T00:00:00.000Z'}
 ])assert.equal(await D.arenaCompletion({...facts(0),...change},opts),null,JSON.stringify(change));
 const e=await D.arenaCompletion(facts(0),opts);
 for(const patch of [{productId:'tipwars'},{contractVersion:'1.1.0'},{activityType:'campaign-day-completed'},{pillarId:'golf'},{participationDate:'2027-03-14'},{eventId:'tipwars:'+e.eventId.split(':')[1]},{extra:true}])assert.equal(D.validateEvent({...e,...patch},now),false);
 for(const id of ['tiptour','tipstudio'])assert.deepEqual(D.activityTypesFor(id),[]);
});
test('mixed ledger, rollover, DST, duplicate/conflict, partial old reader and storage denial',async()=>{
 const a=await D.arenaCompletion(facts(0),opts),b=await D.arenaCompletion(facts(1),opts),c=await D.arenaCompletion(facts(2),opts);
 const historical=await make(V,'tipwars','old-day','2027-03-12T15:00:00.000Z');
 const sameDay=await make(V,'tipdots','same-day',facts(0).completedAt);
 const all=[historical,a,b,c,sameDay];
 const s=D.summarize([...all,a],opts);
 assert.deepEqual([a.participationDate,b.participationDate,c.participationDate],['2027-03-13','2027-03-14','2027-03-15']);
 assert.equal(s.currentStreak,4);assert.equal(s.longestStreak,4);assert.equal(s.totalActivities,5);assert.equal(s.totalParticipationDays,4);assert.equal(s.duplicateCount,1);
 assert.deepEqual(s.productIds,['tipwars','tipwars-arena','tipdots']);
 const store=D.createMemoryStore(all);
 assert.equal((await store.record(a,opts)).status,'duplicate');
 const changed=await D.arenaCompletion({...facts(0),completedAt:'2027-03-14T05:00:00.000Z'},opts);
 assert.equal(changed.eventId,a.eventId);assert.equal((await store.record(changed,opts)).status,'conflict');
 assert.equal((await V.createMemoryStore(all).read(opts)).status,'partial');
 assert.equal((await store.read(opts)).status,'available');
 const denied=D.createIndexedDBStore({getIndexedDB:()=>{throw Error('denied')}});
 assert.deepEqual(await denied.read(opts),{status:'unavailable',summary:null});assert.deepEqual(await denied.record(a,opts),{status:'unavailable'});
 for(const [instant,date] of [['2027-11-07T03:59:59.999Z','2027-11-06'],['2027-11-07T04:00:00.000Z','2027-11-07'],['2027-11-08T04:59:59.999Z','2027-11-07'],['2027-11-08T05:00:00.000Z','2027-11-08'],['2027-03-14T04:59:59.999Z','2027-03-13'],['2027-03-14T05:00:00.000Z','2027-03-14']]){
  const event=await D.arenaCompletion({...facts(0),completedAt:instant},{now:Date.parse(instant)});assert.equal(event.participationDate,date);
 }
});
test('schema old wire branches exact, Arena only new version, registry-independent validation, no Resume and protected bytes',async()=>{
 const old=await json('daily-touch/1.1.0/schemas/event.schema.json'),next=await json('daily-touch/1.2.0/schemas/event.schema.json');
 assert.deepEqual(next.oneOf.slice(0,-1),old.oneOf);
 assert.equal(next.oneOf.at(-1).properties.productId.const,'tipwars-arena');
 assert.equal(next.oneOf.at(-1).properties.contractVersion.const,'1.2.0');
 assert.ok(!(await file('daily-touch/1.2.0/event.mjs')).toString().includes('menuProductIds'));
 assert.equal(ACTIVITY_VERSION,'1.2.0');assert.deepEqual(ACTIVITY_PRODUCTS,['tipdots','tipwars','tipdaily','tippuzzle']);
 let reads=0;assert.equal(readProductActivity({getItem(){reads++;throw Error('no reads allowed')}},'tipwars-arena',now),null);assert.equal(reads,0);
 const baseline=await json('daily-touch/1.2.0/fixtures/protected-v070.json');
 for(const [path,hash] of Object.entries(baseline.sha256)){
  const target=['registry/products.json','registry/products.schema.json','registry/registry.mjs'].includes(path)?path.replace('registry/','registry/2.0.0/'):path;
  assert.equal(createHash('sha256').update(await file(target)).digest('hex'),hash,path);
 }
});
