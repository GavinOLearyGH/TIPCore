import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {GOLF_SYMBOL_VERSION,GOLF_SYMBOLS,GOLF_SYMBOL_CATALOG,getGolfSymbol,validateGolfSymbolCatalog,renderGolfSymbol} from '../golf-symbols/1.0.0/index.mjs';
import {GOLF_SYMBOL_VECTORS} from '../golf-symbols/1.0.0/vectors.mjs';
import {registry} from '../dist/compatibility/registry-2.0.0/registry/products.generated.mjs';
import {ACTIVITY_PRODUCTS,ACTIVITY_VERSION} from '../activity/status-v1.mjs';
import {DAILY_TOUCH_VERSION,activityTypesFor,validateEvent,createEvent,summarize} from '../dist/compatibility/registry-2.0.0/daily-touch/1.1.0/index.mjs';
const file=async path=>readFile(new URL('../'+path,import.meta.url));
const json=async path=>JSON.parse(await file(path));
const base='golf-symbols/1.0.0/';
test('all nine TIPDots source identifiers, names, categories and Unicode glyphs exact; Tee proposed',async()=>{
 const source=await json(base+'fixtures/tipdots-reference.json');
 assert.equal(source.commit,'2401ae319369eb890ac917bca18cd4479b752a3a');
 assert.deepEqual(GOLF_SYMBOLS.slice(0,9).map(({id,glyph,label,category})=>({id,glyph,label,category})),source.symbols);
 assert.deepEqual(getGolfSymbol('tee'),{id:'tee',glyph:'⊤',label:'Tee',category:'position',themeToken:'--tip-golf-symbol-position-fg',frame:'solid',origin:'lab-proposal'});
 assert.equal(GOLF_SYMBOL_VERSION,'1.0.0');assert.equal(GOLF_SYMBOLS.length,10);
});
test('symbols are stable by ID not glyph; Fairway and Rough intentionally share glyph',()=>{
 const a=getGolfSymbol('fairway'),b=getGolfSymbol('rough');
 assert.equal(a.glyph,b.glyph);assert.notEqual(a.id,b.id);assert.notEqual(a.label,b.label);assert.notEqual(a.frame,b.frame);
 assert.notEqual(a.category,b.category);assert.notEqual(a.themeToken,b.themeToken);
 assert.equal(GOLF_SYMBOL_VECTORS.fairway.stroke,GOLF_SYMBOL_VECTORS.rough.stroke);
 assert.equal(new Set(GOLF_SYMBOLS.map(s=>s.id)).size,10);
 for(const id of ['≋','toString','__proto__','fairWay','unknown',undefined,0,{}])assert.equal(getGolfSymbol(id),null);
});
test('catalog immutable and contains presentation-only metadata',()=>{
 assert.ok(Object.isFrozen(GOLF_SYMBOL_CATALOG)&&Object.isFrozen(GOLF_SYMBOLS));
 for(const s of GOLF_SYMBOLS){assert.ok(Object.isFrozen(s));assert.deepEqual(Object.keys(s),['id','glyph','label','category','themeToken','frame','origin']);}
 assert.throws(()=>{getGolfSymbol('fairway').glyph='x'},TypeError);
 assert.throws(()=>{GOLF_SYMBOLS.push({})},TypeError);
 assert.deepEqual(validateGolfSymbolCatalog(GOLF_SYMBOL_CATALOG),[]);
 assert.deepEqual(validateGolfSymbolCatalog(JSON.parse(JSON.stringify(GOLF_SYMBOL_CATALOG))),[]);
});
const mutations=[
 ['changed version',c=>c.version='2.0.0'],
 ['missing symbol',c=>c.symbols.pop()],
 ['new symbol',c=>c.symbols.push(c.symbols[0])],
 ['changed label',c=>c.symbols[0].label='Rough'],
 ['changed glyph',c=>c.symbols[0].glyph='≈'],
 ['changed category',c=>c.symbols[0].category='trouble'],
 ['duplicate ID',c=>c.symbols[0].id='rough'],
 ['colour-only distinction',c=>c.symbols.find(s=>s.id==='rough').frame='solid'],
 ['undesired scoring coupling',c=>c.symbols[0].points=3],
 ['changed token',c=>c.symbols[0].themeToken='--raw-color'],
 ['unexpected envelope field',c=>c.extra=true],
 ['unapproved tee change',c=>c.symbols[9].origin='tipdots']
];
for(const [label,mutate] of mutations)test('reject '+label,()=>{const c=structuredClone(GOLF_SYMBOL_CATALOG);mutate(c);assert.ok(validateGolfSymbolCatalog(c).length>0)});
test('reject malformed inputs and unsafe object shapes',()=>{
 for(const c of [undefined,null,[],{},Object.create(null),{version:'1.0.0',symbols:null},new Proxy({},{getPrototypeOf(){throw Error('bad')}})])assert.ok(validateGolfSymbolCatalog(c).length>0);
});
test('portable JSON schema pins every catalog field, order and exact membership',async()=>{
 const schema=await json(base+'schemas/catalog.schema.json'),data=GOLF_SYMBOL_CATALOG;
 assert.equal(schema.properties.version.const,data.version);assert.equal(schema.additionalProperties,false);
 const list=schema.properties.symbols;assert.equal(list.minItems,10);assert.equal(list.maxItems,10);assert.equal(list.items,false);
 for(const [i,s] of data.symbols.entries()){const definition=list.prefixItems[i];assert.equal(definition.additionalProperties,false);assert.deepEqual(definition.required,Object.keys(s));for(const [k,v] of Object.entries(s))assert.equal(definition.properties[k].const,v);}
});
test('font-independent vector exists for each symbol, no external assets or rules',()=>{
 assert.deepEqual(Object.keys(GOLF_SYMBOL_VECTORS),GOLF_SYMBOLS.map(s=>s.id));
 for(const v of Object.values(GOLF_SYMBOL_VECTORS)){assert.ok(Object.isFrozen(v));assert.ok(v.fill||v.stroke);for(const p of [v.fill,v.stroke])assert.match(p,/^[MLCQTAHVZ0-9 .-]*$/);}
});
test('unknown render IDs and modes rejected rather than guessed',()=>{
 assert.throws(()=>renderGolfSymbol('≋'),/Unknown golf symbol/);
 assert.throws(()=>renderGolfSymbol('tee',{mode:'arbitrary'}),/Unknown golf symbol render mode/);
});
test('proposal is not a launcher/producer: canonical nine and existing TIPWars preserved',async()=>{
 assert.equal(registry.registryVersion,'2.0.0');assert.equal(registry.menuProductIds.length,9);
 assert.equal(registry.products.find(p=>p.id==='tipwars').previewUrl,'https://gavinolearygh.github.io/TIPWars/');
 assert.equal(registry.products.find(p=>p.id==='tipwars').name,'TIPWars');
 for(const id of ['tiptour','tipwars-arena']){assert.ok(!registry.products.some(p=>p.id===id));assert.ok(!ACTIVITY_PRODUCTS.includes(id));assert.deepEqual(activityTypesFor(id),[]);}
 assert.equal(ACTIVITY_VERSION,'1.2.0');assert.equal(DAILY_TOUCH_VERSION,'1.1.0');
 const completedAt='2026-12-26T15:00:00.000Z',now=Date.parse(completedAt);
 const input={productId:'tipwars',activityType:'campaign-day-completed',completionKey:'synthetic-old',completedAt};
 const old=await createEvent(input,{now});assert.ok(validateEvent(old,now));assert.equal(summarize([old],{now}).currentStreak,1);
 for(const id of ['tiptour','tipwars-arena'])await assert.rejects(createEvent({...input,productId:id},{now}),/Invalid completion identity/);
});
test('pre-0.7.0 protected contracts, registry, design, compliance, templates and demo byte hashes',async()=>{
 const prior=await json(base+'fixtures/protected-v060.json');
 assert.equal(prior.baselineCommit,'90742ca6af1aefd2ae278f22c191b10de22aaaf1');
 for(const [path,hash] of Object.entries(prior.sha256))assert.equal(createHash('sha256').update(await file(path.startsWith('registry/')&&['products.json','products.schema.json','registry.mjs'].includes(path.slice(9))?'registry/2.0.0/'+path.slice(9):path)).digest('hex'),hash,path);
});
test('local distribution includes portable JSON, schema, modules, CSS, documentation and pin',async()=>{
 const m=await json('dist/bundle-manifest.json');
 assert.equal(m.tipCoreVersion,'0.8.0');assert.equal(m.golfSymbolVersion,'1.0.0');assert.equal(m.registryVersion,'2.1.0');
 assert.equal(m.activityStatusVersion,'1.2.0');assert.equal(m.dailyTouchVersion,'1.2.0');
 assert.deepEqual(await json('dist/'+base+'catalog.json'),GOLF_SYMBOL_CATALOG);
 for(const path of ['catalog.json','catalog.mjs','vectors.mjs','index.mjs','symbols.css','README.md','schemas/catalog.schema.json']){
  const target=base+path;assert.equal(m.sha256[target],createHash('sha256').update(await file('dist/'+target)).digest('hex'),target);
 }
});
