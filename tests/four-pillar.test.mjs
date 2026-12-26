import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {registry as baselineRegistry} from "../dist/compatibility/registry-2.0.0/registry/products.generated.mjs";
import {registry} from "../registry/products.generated.mjs";
import {destination,menuModel,validateRegistry} from "../registry/registry.mjs";
import {validateRegistry as validateLegacy,menuModel as legacyMenu} from "./fixtures/legacy-0.1.7/registry/registry.mjs";
import {registryForHost,PREVIEW_HOST} from "../registry/preview-routing.mjs";
import {ACTIVITY_PRODUCTS,ACTIVITY_VERSION,readProductActivity,activityKey} from "../activity/status-v1.mjs";

const old=JSON.parse(await readFile(new URL("./fixtures/registry-1.3.0/products.json",import.meta.url)));
const byId=(r,id)=>r.products.find(p=>p.id===id);
const names=["TIPGolf","TIPGames","TIPStudio","TIPTraining"];
const ids=["tiplinks","tipdaily","tipwars-arena","tipdots","tippuzzle","tipstudio","tipcoach","tip7","tip9"];
const projection=registryForHost(registry,PREVIEW_HOST);
const flat=(r,id,env)=>menuModel(r,id,env).groups.flatMap(g=>g.products);

test("registry 2.0.0 changes only expressly approved fields on every pre-existing record",()=>{
 assert.equal(registry.schemaVersion,"2.0.0");
 assert.deepEqual(baselineRegistry.menuProductIds,ids.map(id=>id==="tipwars-arena"?"tipwars":id));
 for(const p of old.products){
  const expected={...p};
  if(p.id==="tipdaily")Object.assign(expected,{name:"TIPDaily Springhaven",pillar:"golf",order:2});
  if(["special-events","tgn"].includes(p.id))expected.pillar=null;
  assert.deepEqual(byId(baselineRegistry,p.id),expected,p.id);
  for(const env of ["public","test"])assert.equal(destination(byId(baselineRegistry,p.id),env),destination(p,env),p.id+" "+env);
 }
 for(const k of ["brand","statuses","designSystemVersion"])assert.deepEqual(baselineRegistry[k],old[k]);
 assert.equal(baselineRegistry.products.length,old.products.length+1);
});
test("TIPLinks is a separate preview-only course; no inferred production URL or official activity",()=>{
 const p=byId(registry,"tiplinks");
 assert.equal(p.name,"TIPLinks");assert.equal(p.type,"course");assert.equal(p.pillar,"golf");
 assert.equal(p.theme,"heritage");assert.equal(p.status,"playable-preview");
 assert.equal(p.repository,"GavinOLearyGH/TIPDailyPlatform");
 assert.equal(p.productionUrl,null);
 assert.equal(p.previewUrl,"https://gavinolearygh.github.io/TIPDailyPlatform/tiplinks-estate-vegetation/");
 for(const r of [registry,projection])for(const env of ["public","test"])assert.equal(destination(byId(r,"tiplinks"),env),p.previewUrl);
 assert.equal(byId(registry,"tipdaily").repository,"GavinOLearyGH/TIPOS_V3.0");
 assert.notEqual(p.repository,byId(registry,"tipdaily").repository);
});
test("legacy schema, catalog, renderer model and route policy are backward compatible in the new validator",()=>{
 assert.deepEqual(validateRegistry(old),[]);
 assert.deepEqual(validateLegacy(old),[]);
 assert.ok(validateLegacy(registry).includes("Unsupported registry schema"));
 for(const host of [PREVIEW_HOST,"www.theirishpar.com","localhost"]) {
  const prior=registryForHost(old,host);
  assert.deepEqual(validateRegistry(prior),[]);
  for(const id of old.menuProductIds)for(const env of ["public","test"])assert.deepEqual(menuModel(prior,id,env),legacyMenu(prior,id,env));
 }
});
test("TIPClubhouse's actual neutral hub overlay pattern retains home identity and all nine launchers",()=>{
 const hub={id:"tipclubhouse",name:"TIPClubhouse",descriptor:"Your Digital Golf Home",pillar:null,type:"hub",
 theme:"heritage",order:1,visible:true,status:"product-preview",productionUrl:null,
 previewUrl:"https://gavinolearygh.github.io/TIPClubhouse/",repository:"GavinOLearyGH/TIPClubhouse",
 sourceCommit:"f2838b6940c6439d8e7533aaf30ac95348ee3c21",evidence:"https://github.com/GavinOLearyGH/TIPClubhouse",
 sourcePath:".",productVersion:"0.3.0"};
 for(const r of [old,registry]){
  const projected=registryForHost(r,PREVIEW_HOST);
  const overlay={...projected,products:[...projected.products,hub]};
  assert.deepEqual(validateRegistry(overlay),[]);
  assert.deepEqual(flat(overlay,"tipclubhouse","test").map(p=>p.id),r.menuProductIds);
  assert.equal(flat(overlay,"tipclubhouse","test").filter(p=>p.current).length,0);
  if(r===registry)assert.deepEqual(menuModel(overlay,"tipclubhouse","test").groups.map(g=>g.name),names);
 }
});
test("all launchers work in each environment and only Springhaven is host-projected",()=>{
 for(const current of ids){
  assert.deepEqual(menuModel(registry,current).groups.map(g=>g.name),names);
  for(const env of ["public","test"]){
   const rows=flat(registry,current,env),testRows=flat(projection,current,env);
   assert.deepEqual(rows.map(p=>p.id),ids);
   assert.equal(rows.filter(p=>p.current).length,1);
   for(const row of rows){
    const projectedRow=testRows.find(p=>p.id===row.id);
    if(row.current)assert.equal(row.href,null);
    else assert.equal(row.href,destination(byId(registry,row.id),env));
    assert.equal(projectedRow.href,row.id==="tipdaily"&&!row.current?byId(old,"tipdaily").previewUrl:row.href);
   }
  }
 }
 for(const host of ["www.theirishpar.com","localhost","gavinolearygh.github.io.example.com",undefined])assert.equal(registryForHost(registry,host),registry);
});
test("future authorized course or game records are data-only additions, not new pillars",()=>{
 // Synthetic in-memory records only; no route is registered or invented for actual deployment.
 for(const base of ["tiplinks","tipdots"]){
  const r=structuredClone(registry),p=byId(r,base),id="synthetic-"+base;
  r.products.push({...p,id,name:"Synthetic "+base,order:100,status:"coming-soon",productionUrl:null,previewUrl:null});
  // Discovery is opt-in; an unapproved coming-soon product has no destination.
  assert.deepEqual(validateRegistry(r),[]);
  assert.equal(destination(byId(r,id)),null);
  const index=r.menuProductIds.findLastIndex(x=>byId(r,x).pillar===p.pillar)+1;
  r.menuProductIds.splice(index,0,id);
  assert.deepEqual(validateRegistry(r),[]);
  assert.equal(flat(r,"tipdaily").find(x=>x.id===id).href,null);
 }
});
test("invalid v2 pillars, versions, menus, and course/infrastructure classification are rejected",()=>{
 for(const mutate of [
  r=>r.pillars.reverse(),r=>r.pillars[0].name="TIP Golf",r=>r.pillars[1].promise="Play the Course",
  r=>r.pillars.push({id:"tipduel",name:"TIPDuel",promise:"Compete",order:5}),
  r=>r.registryVersion="1.3.0",r=>r.schemaVersion="3.0.0",
  r=>byId(r,"tiplinks").pillar="games",r=>byId(r,"tgn").pillar="games",
  r=>r.menuProductIds.push("special-events"),r=>r.menuProductIds.reverse(),
  r=>byId(r,"tiplinks").productionUrl="https://www.theirishpar.com/TIPLinks/"
 ]){
  const bad=structuredClone(registry);mutate(bad);assert.ok(validateRegistry(bad).length);
 }
});
test("Activity Status exactly retains its four identities and does not read TIPLinks or training state",()=>{
 assert.equal(ACTIVITY_VERSION,"1.2.0");
 assert.deepEqual(ACTIVITY_PRODUCTS,["tipdots","tipwars","tipdaily","tippuzzle"]);
 assert.equal(activityKey("tipdaily"),"tipcore.activity.v1.tipdaily");
 const storage={getItem(){throw new Error("Consumer must not read unsupported product state")}};
 let reads=0;
 for(const id of ["tiplinks","tipdaily-springhaven","tipcoach","tip7","tip9","tipstudio","tipdailyplatform"]){
  assert.equal(readProductActivity({getItem(){reads++;return storage.getItem()}},id),null);
 }
 assert.equal(reads,0);
});
test("0.3.0 Activity, Course Contract, Design, renderer, routing and identity bytes remain exact",async()=>{
 const baseline=JSON.parse(await readFile(new URL("./fixtures/registry-1.3.0/protected-baseline.json",import.meta.url)));
 for(const [path,hash] of Object.entries(baseline.sha256)){
  const data=await readFile(new URL("../"+path,import.meta.url));
  assert.equal(createHash("sha256").update(data).digest("hex"),hash,path);
 }
});
