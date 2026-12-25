import test from "node:test";
import assert from "node:assert/strict";
import {registry} from "../registry/products.generated.mjs";
import {menuModel,validateRegistry} from "../registry/registry.mjs";
import {registryForHost,PREVIEW_HOST} from "../registry/preview-routing.mjs";
const daily = registry.products.find(p=>p.id==="tipdaily");
test("only exact Pages host routes TIPDaily links to its registered preview; label is honest",()=>{
 const snapshot=JSON.stringify(registry);
 const projected=registryForHost(registry,PREVIEW_HOST);
 assert.deepEqual(validateRegistry(projected),[]);
 for(const p of registry.products.filter(p=>p.id!=="tipdaily"&&registry.menuProductIds.includes(p.id))) {
  const flatten=r=>menuModel(r,p.id).groups.flatMap(g=>g.products);
  const actual=flatten(projected), before=flatten(registry);
  assert.equal(actual.find(x=>x.id==="tipdaily").href,daily.previewUrl);
  assert.equal(actual.find(x=>x.id==="tipdaily").status,registry.statuses["playable-preview"]);
  assert.deepEqual(actual.filter(x=>x.id!=="tipdaily"),before.filter(x=>x.id!=="tipdaily"));
 }
 assert.equal(JSON.stringify(registry),snapshot);
});
test("production, local, lookalike and unspecified hosts retain official live route",()=>{
 for(const host of ["www.theirishpar.com","theirishpar.com","localhost","127.0.0.1","gavinolearygh.github.io.example.net","",null,undefined]){
  assert.equal(registryForHost(registry,host),registry);
  assert.equal(menuModel(registryForHost(registry,host),"tipdots").groups.flatMap(g=>g.products).find(p=>p.id==="tipdaily").href,daily.productionUrl);
 }
});
