import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as V1 from '../dist/compatibility/registry-2.0.0/daily-touch/1.0.0/index.mjs';
import * as D from '../dist/compatibility/registry-2.0.0/daily-touch/1.1.0/index.mjs';
const now=Date.parse('2027-03-18T20:00:00.000Z'), opts={now};
const completedAt='2027-03-18T15:00:00.000Z';
const base={directUserAction:true,newCompletion:true,persistedAndValidated:true,normalExperience:true,completionKey:'synthetic-one',completedAt};
const cases=[
 ['tiplinks','linksCompletion',{mode:'public-round',format:'3',courseProductId:'tiplinks',wasComplete:false,holed:true,journalOwned:true}],
 ['tipdaily','dailyCompletion',{mode:'three',previewOnly:true,officialDaily:true,acceptedHoleResult:true,wasComplete:false,holed:true,challengeDay:'2027-03-18'}],
 ['tipwars','warsCompletion',{mode:'classic',day:1,dayCommitted:true,explicitActivityCount:1,explicitDecision:false}],
 ['tipcoach','coachCompletion',{newEntry:true,notePresent:true,source:'coach-drill',entryType:'practice',validDrill:true}],
 ['tipcoach','coachCompletion',{newEntry:true,notePresent:true,source:'coach-tell',entryType:'lesson'}],
 ['tip9','tip9Completion',{context:'noball',completedBlocks:3,recordedRepetitions:9,progressIncremented:true}]
];
const make=(api,id,key='synthetic-one',at=completedAt,type=D.activityTypesFor(id)[0])=>api.createEvent({productId:id,activityType:type,completionKey:key,completedAt:at},opts);
test('version, unchanged storage schema, pilot creation bytes and validation',async()=>{
 assert.equal(D.DAILY_TOUCH_VERSION,'1.1.0');
 for(const prop of ['DATABASE_NAME','DATABASE_VERSION','EVENT_STORE'])assert.equal(D[prop],V1[prop]);
 for(const id of ['tippuzzle','tipdots','tip7']){
  const old=await make(V1,id),fresh=await make(D,id);
  assert.deepEqual(old,fresh);assert.equal(fresh.contractVersion,'1.0.0');assert.ok(D.validateEvent(old,now));assert.ok(!D.validateEvent({...old,contractVersion:'1.1.0'},now));
 }
});
for(const [id,adapter,facts] of cases){
 test(adapter+' '+(facts.source??'')+' qualifies only actual confirmed completion',async()=>{
  const result=await D[adapter]({...base,...facts},opts);
  assert.equal(result.productId,id);assert.equal(result.contractVersion,'1.1.0');assert.ok(D.validateEvent(result,now));assert.ok(!V1.validateEvent(result,now));
  assert.ok(!D.validateEvent({...result,contractVersion:'1.0.0'},now));assert.ok(!D.validateEvent({...result,participationDate:'2027-03-17'},now));
  for(const key of ['directUserAction','newCompletion','persistedAndValidated','normalExperience'])assert.equal(await D[adapter]({...base,...facts,[key]:false},opts),null,key);
 });
}
const excluded=[
 ['linksCompletion',0,{mode:'practice'}],['linksCompletion',0,{journalOwned:false}],['linksCompletion',0,{wasComplete:true}],['linksCompletion',0,{courseProductId:'synthetic-other-course'}],['linksCompletion',0,{holed:false}],
 ['dailyCompletion',1,{mode:'ace',aceConfirmed:false}],['dailyCompletion',1,{previewOnly:false}],['dailyCompletion',1,{officialDaily:false}],['dailyCompletion',1,{challengeDay:'2027-03-17'}],['dailyCompletion',1,{acceptedHoleResult:false}],['dailyCompletion',1,{holed:false}],
 ['warsCompletion',2,{explicitActivityCount:0}],['warsCompletion',2,{dayCommitted:false}],['warsCompletion',2,{day:31}],['warsCompletion',2,{mode:'weekly-official',serverAccepted:false}],['warsCompletion',2,{mode:'simulation'}],
 ['coachCompletion',3,{validDrill:false}],['coachCompletion',3,{newEntry:false}],['coachCompletion',4,{entryType:'equipment'}],['coachCompletion',4,{notePresent:false}],['coachCompletion',4,{source:'import'}],
 ['tip9Completion',5,{completedBlocks:2}],['tip9Completion',5,{recordedRepetitions:6}],['tip9Completion',5,{progressIncremented:false}],['tip9Completion',5,{context:'demo'}]
];
for(const [adapter,i,patch] of excluded)test(adapter+' rejects '+JSON.stringify(patch),async()=>assert.equal(await D[adapter]({...base,...cases[i][2],...patch},opts),null));
test('actual official ace only; Classic rest/explicit decision and accepted Weekly turn count',async()=>{
 assert.ok(await D.dailyCompletion({...base,...cases[1][2],mode:'ace',aceConfirmed:true},opts));
 assert.ok(await D.warsCompletion({...base,...cases[2][2],explicitActivityCount:0,explicitDecision:true},opts));
 assert.ok(await D.warsCompletion({...base,...cases[2][2],mode:'weekly-practice'},opts));
 assert.ok(await D.warsCompletion({...base,...cases[2][2],mode:'weekly-official',serverAccepted:true,day:30},opts));
});
test('all eight products on a single day, three pillars, no Studio; nine launchers retained',async()=>{
 const events=await Promise.all([...['tippuzzle','tipdots','tip7'].map(id=>make(V1,id)),...cases.map(([,adapter,facts])=>D[adapter]({...base,...facts},opts))]);
 const s=D.summarize(events,opts);
 assert.equal(s.totalActivities,9);assert.equal(s.currentStreak,1);assert.equal(s.longestStreak,1);assert.equal(s.totalParticipationDays,1);
 assert.equal(s.today.productIds.length,8);assert.deepEqual(s.today.pillarIds,['golf','games','tipos']);assert.equal(D.orderedProductIds.length,9);
 await assert.rejects(make(D,'tipstudio','synthetic',completedAt,'hole-completed'));
 assert.equal(D.activityTypesFor('tipstudio').length,0);
 assert.equal(V1.summarize(events,opts).invalidCount,6);
});
test('mixed historical pilot/new event streak, no migration and dedup/conflict',async()=>{
 const old=await make(V1,'tip7','old','2027-03-16T15:00:00.000Z'), next=await make(D,'tiplinks','new','2027-03-17T15:00:00.000Z'), today=await make(D,'tipwars');
 const st=D.createMemoryStore([old]);
 assert.equal((await st.record(await make(D,'tip7','old',old.completedAt),opts)).status,'duplicate');
 assert.equal((await st.record(next,opts)).status,'recorded');assert.equal((await st.record(today,opts)).status,'recorded');
 assert.equal((await st.record(today,opts)).status,'duplicate');
 assert.equal((await st.record({...today,completedAt:'2027-03-18T16:00:00.000Z'},opts)).status,'conflict');
 const r=await st.read(opts);assert.equal(r.status,'available');assert.equal(r.summary.currentStreak,3);assert.equal(r.summary.longestStreak,3);assert.equal(r.summary.totalParticipationDays,3);
 const missed=D.summarize([old,next,today],{now:Date.parse('2027-03-20T13:00:00.000Z')});assert.equal(missed.currentStreak,0);assert.equal(missed.longestStreak,3);
});
test('DST spring and fall midnight boundaries for new producers',async()=>{
 for(const [a,b,d1,d2] of [['2027-03-14T04:59:59.999Z','2027-03-14T05:00:00.000Z','2027-03-13','2027-03-14'],['2027-03-15T03:59:59.999Z','2027-03-15T04:00:00.000Z','2027-03-14','2027-03-15'],['2027-11-07T03:59:59.999Z','2027-11-07T04:00:00.000Z','2027-11-06','2027-11-07'],['2027-11-08T04:59:59.999Z','2027-11-08T05:00:00.000Z','2027-11-07','2027-11-08']]){
  const options={now:Date.parse(b)+1};const makeAt=(key,completedAt)=>D.tip9Completion({...base,...cases[5][2],completionKey:key,completedAt},options);
  const e1=await makeAt('one',a),e2=await makeAt('two',b);
  assert.deepEqual([e1.participationDate,e2.participationDate],[d1,d2]);assert.equal(D.nextMidnightET(Date.parse(a)),Date.parse(b));assert.equal(D.summarize([e1,e2],options).currentStreak,2);
 }
});
test('invalid, future and corrupt records rejected; storage denial stays unknown',async()=>{
 const e=await make(D,'tip9');
 for(const bad of [{...e,pillarId:'games'},{...e,contractVersion:'2.0.0'},{...e,note:'private'},{...e,eventId:'tip7:'+e.eventId.split(':')[1]},{...e,completedAt:'2027-03-19T15:00:00.000Z',participationDate:'2027-03-19'}])assert.ok(!D.validateEvent(bad,now));
 const s=D.createIndexedDBStore({getIndexedDB:()=>{throw Error('denied')}});
 assert.deepEqual(await s.read(opts),{status:'unavailable',summary:null});assert.deepEqual(await s.record(e,opts),{status:'unavailable'});
 const partial=await D.createMemoryStore([e,{...e,eventId:'tip9:'+'a'.repeat(64),pillarId:'games'}]).read(opts);
 assert.equal(partial.status,'partial');assert.equal(partial.summary.totalActivities,1);
});
test('protected V1.0 contract exact bytes, additive schemas and bundle manifest',async()=>{
 const baseline=JSON.parse(await readFile(new URL('../daily-touch/1.1.0/fixtures/protected-v1.json',import.meta.url)));
 for(const [path,hash] of Object.entries(baseline.sha256))assert.equal(createHash('sha256').update(await readFile(new URL('../'+path,import.meta.url))).digest('hex'),hash,path);
 const m=JSON.parse(await readFile(new URL('../dist/bundle-manifest.json',import.meta.url)));
 assert.deepEqual(m.dailyTouchCompatibleVersions,['1.0.0','1.1.0','1.2.0']);assert.equal(m.dailyTouchVersion,'1.2.0');assert.equal(m.tipCoreVersion,'0.8.0');
 assert.equal(m.registryVersion,'2.1.0');assert.equal(m.activityStatusVersion,'1.2.0');assert.equal(m.courseContractVersion,'1.0.0');
 const schema=JSON.parse(await readFile(new URL('../daily-touch/1.1.0/schemas/event.schema.json',import.meta.url)));
 assert.equal(schema.oneOf.length,9);
 for(const [id,types] of Object.entries(D.QUALIFYING_ACTIVITIES))for(const type of [].concat(types)){
  const e=await make(D,id,'fixture',completedAt,type);
  assert.equal(schema.oneOf.filter(branch=>Object.entries(branch.properties).every(([key,rule])=>rule.const===undefined?new RegExp(rule.pattern).test(e[key]):e[key]===rule.const)).length,1);
 }
});
test('portable synthetic mixed-version multi-day fixture',async()=>{
 const fixture=JSON.parse(await readFile(new URL('../daily-touch/1.1.0/fixtures/mixed-participation.json',import.meta.url)));
 const s=D.summarize(fixture.events,{now:fixture.now});
 assert.equal(s.invalidCount,0);assert.equal(s.totalParticipationDays,fixture.expected.days);assert.equal(s.totalActivities,fixture.expected.activities);assert.equal(s.currentStreak,fixture.expected.streak);assert.equal(s.productIds.length,fixture.expected.products);
});
