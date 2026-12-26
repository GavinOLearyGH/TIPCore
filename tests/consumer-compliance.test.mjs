import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registry} from '../dist/compatibility/registry-2.0.0/registry/products.generated.mjs';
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

test('Strategy V1.6 review records observed application evidence and keeps website and physical-device gates separate',()=>{
 const review=ledger.governanceReview;
 assert.equal(review.strategyVersion,'1.6');
 assert.equal(review.runtimeReleaseCommit,ledger.required.sourceCommit);
 assert.equal(review.designSystemVersion,registry.designSystemVersion);
 assert.equal(review.observedApplicationMenus,ledger.consumers.length);
 assert.equal(review.verifiedApplicationMenus,10);
 assert.equal(review.physicalDeviceTesting,'not-tested');
 assert.equal(review.assistiveTechnologyTesting,'not-tested');
 assert.equal(review.website.previewVerification,'pending');
 assert.equal(review.website.previewUrl,registry.products.find(p=>p.id==='theirishpar').previewUrl);
 assert.ok(!ledger.consumers.some(p=>p.repo===review.website.repo));
 for(const row of ledger.consumers){
  const e=row.latestReview;
  assert.equal(e.observedSourceHead,row.sourceCommit);
  assert.equal(e.sourceMatchesRecordedHead,true);
  assert.equal(e.pagesMenu,'verified');
  assert.equal(e.fourPillars,true);
  assert.equal(e.orderedLaunchers,registry.menuProductIds.length);
  assert.equal(e.exactPreviewDestinations,true);
  assert.equal(e.closeFocusRestored,true);
  assert.equal(e.currentMarkerCorrect,true);
  assert.equal(e.physicalMobile,'not-tested');
 }
});
