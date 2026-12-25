import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registry} from '../registry/products.generated.mjs';
const ledger=JSON.parse(readFileSync(new URL('../compliance/consumers.json',import.meta.url)));
test('consumer compliance register contains the hub and all approved launchers, no extra products',()=>{
 assert.equal(ledger.schemaVersion,'1.0.0');
 assert.equal(ledger.required.registry,registry.registryVersion);
 assert.match(ledger.required.sourceCommit,/^[0-9a-f]{40}$/);
 assert.deepEqual(ledger.consumers.map(c=>c.id),['tipclubhouse',...registry.menuProductIds]);
 for(const row of ledger.consumers){
  assert.equal(row.requiredTipCore,ledger.required.tipCore);
  assert.equal(row.requiredRegistry,ledger.required.registry);
  assert.match(row.sourceCommit,/^[a-f0-9]{40}$/);
  assert.ok(['pending','verified','failed'].includes(row.previewVerification));
  if(row.previewVerification==='verified'){assert.equal(row.installedNavigationTipCore,row.requiredTipCore);assert.equal(row.installedRegistry,row.requiredRegistry);}
  if(row.role==='product'){const p=registry.products.find(p=>p.id===row.id);assert.equal(row.previewUrl,p.previewUrl);assert.equal(row.name,p.name);assert.equal(row.repo,p.repository.split('/')[1]);}
 }
});
