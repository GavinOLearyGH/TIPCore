import test from "node:test";import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";import {validateRegistry,destination,menuModel} from "../registry/registry.mjs";
import {registry} from "../registry/products.generated.mjs";
const raw=JSON.parse(await readFile(new URL("../registry/products.json",import.meta.url),"utf8"));
test("generated registry equals canonical JSON",()=>assert.deepEqual(registry,raw));
test("registered product records are valid",()=>assert.deepEqual(validateRegistry(raw),[]));
const daily=raw.products.find(p=>p.id==="tipdaily"),dots=raw.products.find(p=>p.id==="tipdots");
test("public TIPDaily remains production",()=>assert.equal(destination(daily),"https://www.theirishpar.com/DailyChallenge/"));
test("TIPDaily preview only with explicit test",()=>assert.equal(destination(daily,"test"),"https://gavinolearygh.github.io/TIPOS_V3.0/daily-challenge/"));
test("playable preview remains discoverable",()=>assert.equal(destination(dots),"https://gavinolearygh.github.io/TIPDots/"));
test("unavailable entries have no link",()=>{assert.equal(destination({...dots,status:"coming-soon"}),null);assert.equal(destination({...dots,visible:false}),null)});
test("environment must be explicit",()=>assert.throws(()=>destination(daily,"github.io")));
for(const id of raw.menuProductIds)test("same nine products and one current item for "+id,()=>{const menu=menuModel(raw,id);assert.equal(menu.home,null);assert.deepEqual(menu.groups.map(p=>p.id),["golf","games","studio","tipos"]);const entries=menu.groups.flatMap(p=>p.products);assert.deepEqual(entries.map(p=>p.id),["tiplinks","tipdaily","tipwars-arena","tipdots","tippuzzle","tipstudio","tipcoach","tip7","tip9"]);assert.equal(entries.filter(p=>p.current).length,1);assert.equal(entries.find(p=>p.current).href,null);assert.equal(entries.find(p=>p.id==="tipstudio"&&!p.current)?.href,id==="tipstudio"?undefined:"https://gavinolearygh.github.io/TIPStudio/")});
test("website and capabilities remain registered but excluded",()=>{for(const id of ["theirishpar","special-events","tgn"]){assert.ok(raw.products.some(p=>p.id===id));assert.ok(!raw.menuProductIds.includes(id))}const invalid=structuredClone(raw);invalid.menuProductIds.push("theirishpar");assert.ok(validateRegistry(invalid).length)});
test("schema guard rejects invalid routes, duplicates and Coming Soon launch",()=>{let copy=structuredClone(raw);copy.products[1].productionUrl="javascript:alert(1)";assert.ok(validateRegistry(copy).length);copy=structuredClone(raw);copy.products.push(copy.products[1]);assert.ok(validateRegistry(copy).length);copy=structuredClone(raw);copy.products[1].status="coming-soon";assert.ok(validateRegistry(copy).length)});

test("V2.0 public pillar names; technical IDs, membership and named offering retained",()=>{
 assert.deepEqual(raw.pillars.map(p=>[p.id,p.name,p.promise]),[["golf","TIPGolf","Play the Course"],["games","TIPGames","Play the Game"],["studio","TIPStudio","Build the Bag"],["tipos","TIPTraining","Build the Player"]]);
 assert.equal(raw.pillars[3].offeringName,"TIPTraining");
 assert.equal(raw.registryVersion,"2.1.0");
 assert.deepEqual(raw.products.filter(p=>p.pillar==="tipos").map(p=>p.id),["tipcoach","tip7","tip9"]);
 assert.ok(!raw.products.some(p=>p.id==="tipduel"||p.id==="tiptraining"));
 assert.equal(menuModel(raw,"tip9").groups[3].name,"TIPTraining");
});
