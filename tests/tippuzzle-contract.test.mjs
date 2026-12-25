import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const registry=JSON.parse(await readFile(new URL("./fixtures/registry-1.3.0/products.json",import.meta.url),"utf8"));
import {menuModel,validateRegistry,destination} from "../registry/registry.mjs";
import {registryForHost,PREVIEW_HOST} from "../registry/preview-routing.mjs";
import * as v12 from "../activity/status-v1.mjs";
import * as v11 from "./fixtures/legacy-0.1.7/activity/status-v1.mjs";

const PRODUCT="tippuzzle",PREFIX="tippuzzle.blueprint.daily.v1.",STATUS=v12.activityKey(PRODUCT);
const URL_PREVIEW="https://gavinolearygh.github.io/TIPPuzzle/";
const at=s=>Date.parse(s);
const now=at("2026-12-24T18:00:00.000Z"),expiry=at("2026-12-25T05:00:00.000Z");
const easy="bb-daily-v1-2026-12-24-easy",medium="bb-daily-v1-2026-12-24-medium",hard="bb-daily-v1-2026-12-24-hard";
const bytes="product-owned opaque saved source bytes"; // consumer must not parse boards
const key=id=>PREFIX+id;
function storage(){
 const m=new Map(),reads=[],writes=[];
 return {reads,writes,getItem(k){reads.push(k);return m.get(k)??null},setItem(k,v){writes.push(["set",k]);m.set(k,String(v))},removeItem(k){writes.push(["remove",k]);m.delete(k)},snapshot(){return [...m]}};
}
function publish(s,target=easy,expiresAt=expiry,sourceKey=key(target),raw=bytes){
 s.setItem(sourceKey,raw);
 // Use precisely the 1.1.0 producer already deployed in TIPPuzzle.
 assert.equal(v11.publishActivity(s,PRODUCT,sourceKey,raw,"Daily puzzle",{resumeId:target,expiresAt}),true);
 return s;
}
const read=(s,t=now)=>v12.readProductActivity(s,PRODUCT,t);
const amend=(s,patch)=>s.setItem(STATUS,JSON.stringify({...JSON.parse(s.getItem(STATUS)),...patch}));
const legacy=JSON.parse(await readFile(new URL("./fixtures/legacy-0.1.7/registry/products.json",import.meta.url),"utf8"));
const ordered=["tipdaily","tipwars","tipdots","tippuzzle","tipstudio","tipcoach","tip7","tip9"];

test("Registry 1.3.0 adds the approved launcher and preserves every old product record",()=>{
 assert.equal(registry.schemaVersion,legacy.schemaVersion);
 assert.equal(registry.registryVersion,"1.3.0");
 assert.deepEqual(registry.products.filter(p=>p.id!==PRODUCT),legacy.products);
 for(const name of ["brand","pillars","statuses","designSystemVersion"])assert.deepEqual(registry[name],legacy[name],name);
 assert.deepEqual(registry.menuProductIds,ordered);
 assert.deepEqual(registry.menuProductIds.filter(p=>p!==PRODUCT),legacy.menuProductIds);
 const p=registry.products.find(p=>p.id===PRODUCT);
 assert.deepEqual({name:p.name,descriptor:p.descriptor,pillar:p.pillar,theme:p.theme,type:p.type,status:p.status,previewUrl:p.previewUrl,productionUrl:p.productionUrl},
 {name:"TIPPuzzle",descriptor:"Golf Logic Puzzles",pillar:"games",theme:"heritage",type:"game",status:"playable-preview",previewUrl:URL_PREVIEW,productionUrl:null});
 assert.equal(destination(p,"public"),URL_PREVIEW);assert.equal(destination(p,"test"),URL_PREVIEW);
 assert.deepEqual(validateRegistry(registry),[]);assert.deepEqual(validateRegistry(legacy),[]);
});
test("eight-product menus preserve pillar order, current marker and exact Daily preview policy",()=>{
 for(const host of [PREVIEW_HOST,"www.theirishpar.com","gavinolearygh.github.io.evil.test","localhost"]){
  const r=registryForHost(registry,host),menu=menuModel(r,PRODUCT);
  assert.deepEqual(menu.groups.map(g=>g.name),["TIP Games","TIP Studio","TIP Training"]);
  const all=menu.groups.flatMap(g=>g.products);
  assert.deepEqual(all.map(p=>p.id),ordered);
  assert.equal(all.filter(p=>p.current).length,1);assert.equal(all.find(p=>p.id===PRODUCT).href,null);
  assert.equal(all[0].href,host===PREVIEW_HOST?legacy.products.find(p=>p.id==="tipdaily").previewUrl:legacy.products.find(p=>p.id==="tipdaily").productionUrl);
  for(const blocked of ["tgn","special-events","tipduel","theirishpar"])assert.ok(!all.some(p=>p.id===blocked));
 }
 const bad=structuredClone(registry);bad.products.find(p=>p.id===PRODUCT).productionUrl="https://www.theirishpar.com/TIPPuzzle/";assert.ok(validateRegistry(bad).length);
});
test("Activity 1.2.0 reads untouched 1.1.0 producer records and never rewrites data",()=>{
 assert.equal(v12.ACTIVITY_VERSION,"1.2.0");
 assert.deepEqual(v12.ACTIVITY_PRODUCTS,[...v11.ACTIVITY_PRODUCTS,PRODUCT]);
 const s=publish(storage()),before=s.snapshot(),n=s.writes.length;
 assert.equal(v11.readProductActivity(s,PRODUCT,now),null);
 assert.deepEqual(read(s),{productId:PRODUCT,state:"resumable",label:"Daily puzzle",sourceKey:key(easy),resumeId:easy,expiresAt:expiry});
 assert.deepEqual(s.snapshot(),before);assert.equal(s.writes.length,n);
 assert.equal(v12.fingerprint(bytes),v11.fingerprint(bytes));
});
test("producer-owned most recently active puzzle maps to exact direct-resume URL and fallback",()=>{
 const s=publish(storage(),easy);publish(s,hard);publish(s,medium);
 const link=activity=>{
  const u=new URL(URL_PREVIEW);u.searchParams.set("resume","1");u.searchParams.set("activity",activity.resumeId);u.searchParams.set("source",activity.sourceKey);return u;
 };
 assert.equal(read(s).resumeId,medium);
 const u=link(read(s));assert.equal(u.origin,"https://gavinolearygh.github.io");assert.equal(u.pathname,"/TIPPuzzle/");
 assert.equal(u.searchParams.get("resume"),"1");assert.equal(u.searchParams.get("activity"),medium);assert.equal(u.searchParams.get("source"),key(medium));
 // A changed save invalidates the summary; only the originating producer can
 // select another valid board and publish it. Consumer never scans sources.
 s.setItem(key(medium),"changed");assert.equal(read(s),null);
 publish(s,hard);assert.equal(read(s).resumeId,hard);
 v11.clearActivity(s,PRODUCT);assert.equal(read(s),null);assert.equal(s.getItem(key(easy)),bytes);
});
test("midnight ET is exclusive and previous/future dates and fabricated expiry fail closed",()=>{
 const s=publish(storage());
 assert.equal(read(s,expiry-1)?.resumeId,easy);assert.equal(read(s,expiry),null);assert.equal(read(s,expiry+1),null);
 assert.equal(read(s,at("2026-12-24T04:59:59.999Z")),null);
 for(const x of [expiry-1,expiry+1,now+86400000,undefined,null,"2026-12-25",0,-1]) {
  const bad=publish(storage());amend(bad,{expiresAt:x});assert.equal(read(bad),null,String(x));
 }
 for(const x of [NaN,Infinity,undefined,null,-1,now+0.5,"2026-12-24"]) {
  // Explicit undefined invokes default now; test only injected invalid values.
  if(x!==undefined)assert.equal(read(s,x),null,String(x));
 }
 const old=publish(storage(),"bb-daily-v1-2026-12-23-hard",expiry);
 const future=publish(storage(),"bb-daily-v1-2026-12-25-hard",expiry);
 assert.equal(read(old),null);assert.equal(read(future),null);
});
for(const [date,start,end,hours] of [
 ["2027-03-14","2027-03-14T05:00:00.000Z","2027-03-15T04:00:00.000Z",23],
 ["2027-11-07","2027-11-07T04:00:00.000Z","2027-11-08T05:00:00.000Z",25],
 ["2026-12-27","2026-12-27T05:00:00.000Z","2026-12-28T05:00:00.000Z",24]
])test("exclusive ET "+hours+" hour day "+date,()=>{
 const id="bb-daily-v1-"+date+"-championship",open=at(start),close=at(end),s=publish(storage(),id,close);
 assert.equal((close-open)/3600000,hours);
 assert.equal(read(s,open-1),null);assert.equal(read(s,open)?.resumeId,id);
 assert.equal(read(s,open+Math.floor((close-open)/2))?.resumeId,id);
 assert.equal(read(s,close-1)?.resumeId,id);assert.equal(read(s,close),null);
 const wrong=publish(storage(),id,open+86400000);
 if(hours!==24)assert.equal(read(wrong,open),null);
});
test("weekday/weekend difficulty schedule rejects invalid combinations",()=>{
 for(const level of ["easy","medium","hard"])assert.ok(read(publish(storage(),"bb-daily-v1-2026-12-24-"+level)));
 assert.equal(read(publish(storage(),"bb-daily-v1-2026-12-24-championship")),null);
 const sat=at("2026-12-26T15:00:00Z"),end=at("2026-12-27T05:00:00Z");
 for(const level of ["medium","hard","championship"])assert.ok(read(publish(storage(),"bb-daily-v1-2026-12-26-"+level,end),sat));
 assert.equal(read(publish(storage(),"bb-daily-v1-2026-12-26-easy",end),sat),null);
});
test("practice, tutorials, invalid dates and malformed identifiers cannot advertise daily activity",()=>{
 for(const id of ["bb-practice-easy","tutorial","bb-daily-v2-2026-12-24-easy","bb-daily-v1-2026-02-30-easy","bb-daily-v1-2026-12-24-expert","bb-daily-v1-2026-12-24-easy-extra","bb-daily-v1-2026-12-24-easy\n"]){
  const s=publish(storage());amend(s,{resumeId:id,sourceKey:key(id)});
  s.setItem(key(id),bytes);assert.equal(read(s),null,id);
 }
 // Saved board alone is never advertised (includes completed/reset/empty
 // when validated/cleared by the producer); the consumer doesn't scan keys.
 const s=storage();for(const k of [key(easy),"tippuzzle.blueprint.practice.v1","tippuzzle.blueprint.activity-order.v1"])s.setItem(k,"opaque");
 s.reads.length=0;assert.equal(read(s),null);assert.deepEqual(s.reads,[STATUS]);
});
test("source binding denies arbitrary keys, mismatched IDs, missing or changed raw bytes",()=>{
 for(const source of [key(medium),"tippuzzle.blueprint.practice.v1","tipdots.match.v1","tippuzzle.blueprint.activity-order.v1",key(easy)+".extra"]){
  const s=publish(storage(),easy,expiry,source);s.reads.length=0;
  assert.equal(read(s),null,source);assert.deepEqual(s.reads,[STATUS],"do not read the non-allowlisted key");
 }
 const s=publish(storage());s.setItem(key(easy),"reset/completed/corrupted bytes");assert.equal(read(s),null);
 s.removeItem(key(easy));assert.equal(read(s),null);
});
test("malformed status, tampered fingerprint and missing required fields fail closed",()=>{
 for(const raw of ["bad","null","[]","{}"]){const s=publish(storage());s.setItem(STATUS,raw);assert.equal(read(s),null);}
 for(const patch of [{schemaVersion:2},{productId:"tipdots"},{state:"completed"},{sourceFingerprint:"tampered"},{sourceKey:undefined},{resumeId:undefined},{expiresAt:undefined},{label:""},{label:"invalid\u0000"}]){
  const s=publish(storage());amend(s,patch);assert.equal(read(s),null,JSON.stringify(patch));
 }
 // Unknown optional URL is not propagated or used by the consumer.
 const s=publish(storage());amend(s,{url:"https://example.invalid/evil"});assert.ok(read(s));assert.ok(!("url" in read(s)));
});
test("storage denied, source unavailable or inconsistent summary between reads fails closed",()=>{
 assert.equal(read({getItem(){throw Error("denied")}}),null);
 const s=publish(storage());const denied={getItem(k){if(k===key(easy))throw Error("denied source");return s.getItem(k)}};
 assert.equal(read(denied),null);
 let n=0;const race={getItem(k){if(k===STATUS&&++n===2)return JSON.stringify({...JSON.parse(s.getItem(STATUS)),expiresAt:expiry+1});return s.getItem(k)}};
 assert.equal(read(race),null);
 const unknown=storage();assert.equal(v12.readProductActivity(unknown,"tipstudio",now),null);assert.deepEqual(unknown.reads,[]);
});
test("1.0 and 1.1 legacy producer/fingerprint/consumer behavior is unchanged for Dots, Wars and Daily",()=>{
 const s=storage(),legacySource="{\"legacy\":true}",future=now+3600000;
 const cases=[["tipdots","tipdots.match.v1",undefined],["tipwars","tipwars.v05.save","classic"],
  ...[17,14,11].map(v=>["tipwars","tipwars.v"+v+".week.2026-12-21","weekly-practice"]),
  ...["three","nine","eighteen"].map(mode=>["tipdaily","irish-par-"+mode+":2026-12-24",mode])];
 for(const [id,k,target] of cases){
  s.setItem(k,legacySource);
  assert.ok(v11.publishActivity(s,id,k,legacySource,"Legacy",target?{resumeId:target,expiresAt:future}:{}));
  assert.deepEqual(v12.readProductActivity(s,id,now),v11.readProductActivity(s,id,now));
  assert.ok(v12.readProductActivity(s,id,now));
  const original=s.getItem(v11.activityKey(id));
  v12.publishActivity(s,id,k,legacySource,"Legacy",target?{resumeId:target,expiresAt:future}:{});
  assert.equal(s.getItem(v12.activityKey(id)),original);
  assert.deepEqual(v12.readProductActivity(s,id,future),v11.readProductActivity(s,id,future));
 }
 const token="b".repeat(64),k="tipwars.activity.official.v1";
 const receipt=JSON.stringify({identityFingerprint:v11.fingerprint(token),expiresAt:future});
 s.setItem("tipwars.shared.identity.v1",token);s.setItem(k,receipt);
 assert.ok(v11.publishActivity(s,"tipwars",k,receipt,"Official",{resumeId:"weekly-official",expiresAt:future}));
 assert.deepEqual(v12.readProductActivity(s,"tipwars",now),v11.readProductActivity(s,"tipwars",now));assert.ok(v12.readProductActivity(s,"tipwars",now));
 s.removeItem("tipwars.shared.identity.v1");assert.equal(v12.readProductActivity(s,"tipwars",now),null);
});
