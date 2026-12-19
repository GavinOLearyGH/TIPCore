// Maintainer-only deterministic generation. All generated artifacts are invented
// non-playable metadata/descriptor bytes, never actual golf geometry or assets.
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
import {schemas,sha256Bytes,sealPackage,courseReference,challengeWindow,sealConditions,createContext,assertCatalog} from '../course/1.0.0/index.mjs';
const root=fileURLToPath(new URL('../course/1.0.0/',import.meta.url));
async function write(path,value) {const full=join(root,path);await mkdir(dirname(full),{recursive:true});await writeFile(full,typeof value==='string'?value:JSON.stringify(value,null,2)+'\n');}
for(const [name,schema] of Object.entries(schemas))await write('schemas/'+name+'.schema.json',schema);
const v=id=>({id,version:'1.0.0'});
const realm={environment:'preview',deploymentId:'tipdaily-platform-preview'};
const engineText='TIPCore synthetic engine identity only; no engine code or compatibility claim.\n';
const engine={buildId:'fixture-reference-only',artifactSha256:await sha256Bytes(new TextEncoder().encode(engineText))};
await write('fixtures/descriptors/engine-reference.txt',engineText);
const provider=v('fixture-descriptor-provider');
const xyz=(x=0,y=0,z=0)=>({x,y,z});
const uuid=(letter,n)=> (letter==='a'?'10000000':'20000000')+'-0000-4000-8000-'+String(n).padStart(12,'0');
async function artifact(letter,i,revision,visibility) {
  const path='descriptors/'+letter+'-hole-'+i+'-'+revision+'.txt';
  const text='SYNTHETIC NON-PLAYABLE descriptor '+letter.toUpperCase()+' / hole '+i+' / '+revision+'; no terrain.\n';
  await write('fixtures/'+path,text);
  const bytes=new TextEncoder().encode(text);
  return {artifactId:'geometry-'+i,path,mediaType:'text/plain',kind:'descriptor',revision,sha256:await sha256Bytes(bytes),byteLength:bytes.length,ownerRef:'synthetic-fixture',rightsRef:'synthetic-test-only',attribution:'The Irish Par — invented test descriptor',visibility};
}
async function make(letter,version,model,modified=false) {
  const courseId=uuid(letter,1),visibility=model==='private'?'restricted':'public';
  const restricted=i=>model==='private'||((model==='hybrid'||model==='event-specific')&&i===3);
  const artifacts=await Promise.all([1,2,3].map(i=>artifact(letter,i,modified&&i===1?'g2':'g1',restricted(i)?'restricted':'public')));
  const holes=[1,2,3].map(i=>({holeId:uuid(letter,10+i),courseId,name:'Fixture hole '+i,par:i+2,availability:'active',visibility:restricted(i)?'restricted':'public',frameId:'local',geometryRevision:artifacts[i-1].revision,geometryArtifactId:artifacts[i-1].artifactId,assetIds:[],tees:[{teeId:'standard',name:'Standard',position:xyz(i,0,0),yardage:[130,320,470][i-1],availability:'active'}],pins:[{pinId:'centre',name:'Centre',position:xyz(i,0,1),placementConstraintRef:'fixture-only',availability:'active'}]}));
  const layout=(layoutId,order,rev,visibility)=>({layoutId,revision:rev,name:layoutId,availability:'active',visibility,slots:order.map((i,k)=>({position:k+1,localNumber:i,holeId:holes[i-1].holeId,teeId:'standard'}))});
  const layouts=[layout('foundation-three',modified?[2,1,3]:[1,2,3],modified?'2':'1',model==='public'?'public':'restricted')];
  if(model==='hybrid')layouts.push(layout('public-two',[1,2],'1','public'));
  const modes=['play1','play3','play9','play18','choose-hole','driving-range','cross-country'].map(modeId=>({modeId,available:['play1','play3','choose-hole'].includes(modeId),reason:['play1','play3','choose-hole'].includes(modeId)?'Synthetic contract candidate only':'Not supported by fixture',...(['play1','play3','choose-hole'].includes(modeId)?{layoutId:'foundation-three'}:{}),ruleset:v('fixture-rules'),lineupPolicy:v('fixture-lineup'),tiePolicy:v('fixture-tie')}));
  const manifest={contractVersion:'1.0.0',courseId,packageVersion:version,purpose:'synthetic-fixture',lifecycle:'active',slug:'fixture-'+letter,displayName:'Course '+letter.toUpperCase()+(modified?' revised':''),aliases:[],ownerRef:'synthetic-fixture',visibility,timeZone:letter==='a'?'America/New_York':'Europe/Dublin',localReset:'00:00',engine:{providerId:provider.id,providerVersion:provider.version,supportedBuilds:[engine]},frame:{frameId:'local',units:'metres',horizontalAxes:'xz',upAxis:'+y',heading:'radians-from-positive-x-toward-positive-z',northHeadingRadians:0,origin:xyz(),min:xyz(-10,-10,-10),max:xyz(10,10,10)},capabilities:{standalone:true,connectedWorld:false,drivingRange:false},holes,layouts,modes,artifacts,conditions:{weatherPolicy:v('fixture-weather'),fallbackPolicy:v('fixture-fallback'),pinPolicy:v('fixture-pin'),seedNamespace:'fixture-'+letter},presentation:{theme:'heritage',designSystemVersion:'1.1.0',assetIds:[],descriptor:'Synthetic metadata only'},access:{policy:v('fixture-'+model),resourceVisibility:model==='public'?'public':'restricted'}};
  const pkg=await sealPackage(manifest);
  await write('fixtures/course-'+letter+'-'+version+'.json',pkg);
  const all=holes.map(h=>h.holeId);
  const rule=(action,audience,resourceId,holeIds=all,eventId)=>({action,audience,resourceIds:[resourceId],holeIds,...(eventId?{eventId}:{})});
  let rules=[];
  if(model==='public')rules=[rule('play','guest','foundation-three'),rule('practice','guest','foundation-three'),rule('asset','guest','geometry-1',[all[0]]),rule('leaderboard','guest','daily-board'),rule('admin','staff','course-admin',[])];
  if(model==='private')rules=[rule('play','member','foundation-three'),rule('asset','member','geometry-1',[all[0]]),rule('results','member','daily-results'),rule('admin','staff','course-admin',[])];
  if(model==='hybrid')rules=[rule('play','guest','public-two',all.slice(0,2)),rule('play','member','foundation-three'),rule('asset','guest','geometry-1',[all[0]])];
  if(model==='event-specific')rules=[rule('event-play','event','foundation-three',all,'fixture-event'),rule('event-results','event','event-board',all,'fixture-event')];
  const policy={contractVersion:'1.0.0',simulationOnly:true,realm,courseId,policy:manifest.access.policy,model,rules};
  await write('fixtures/policy-'+model+'.json',policy);
  return pkg;
}
const a=await make('a','1.0.0','public'),a2=await make('a','1.1.0','public',true),b=await make('b','1.0.0','private'),b2=await make('b','1.1.0','hybrid'),b3=await make('b','1.2.0','event-specific');
await assertCatalog([a2,b3],[a,b,b2]);
async function sample(pkg,name) {
  const m=pkg.manifest,clock=challengeWindow('2027-03-14',m.timeZone),snapshot={contractVersion:'1.0.0',snapshotId:'fixture-snapshot-'+name,realm,course:courseReference(pkg),clock,weatherPolicy:m.conditions.weatherPolicy,fallbackPolicy:m.conditions.fallbackPolicy,pinPolicy:m.conditions.pinPolicy,source:'synthetic',seedNamespace:m.conditions.seedNamespace,seed:'test-seed',windVector:xyz(1,0,2),windModel:v('fixture-wind'),temperatureC:15,precipitation:'neutral',greenSpeed:10,pins:m.holes.map(h=>({holeId:h.holeId,pinId:'centre',position:h.pins[0].position}))};
  const conditions=await sealConditions(snapshot,pkg);
  const occurrence={realm,courseId:m.courseId,seriesId:'daily',modeId:'play3',challengeDate:clock.challengeDate,occurrenceSlot:'default',kind:'daily'};
  const context=await createContext({pkg,conditions,realm,engine,provider,kind:'daily',modeId:'play3',layoutId:'foundation-three',holeIds:m.layouts[0].slots.map(s=>s.holeId),occurrence},{allowFixture:true,at:clock.opensAt});
  await write('fixtures/conditions-'+name+'.json',conditions);
  await write('fixtures/context-'+name+'.json',context);
}
await sample(a,'a');await sample(a2,'a-revised');await sample(b,'b');
await write('fixtures/trusted-identities.json',{simulationOnly:true,engine,provider,realm});
console.log('Generated schemas and neutral fixture packages/context snapshots.');
