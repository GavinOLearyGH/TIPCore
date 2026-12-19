// Optional browser runtime smoke (Playwright installed separately, as focus suite).
// Only localhost, allowlisted course-slice files, synthetic data. No products.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,readdir} from 'node:fs/promises';
import {join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
const root=fileURLToPath(new URL('../course/1.0.0/',import.meta.url));
const allowed=new Map();
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())await walk(p);else if(/\.(mjs|json|txt)$/.test(p))allowed.set('/'+relative(root,p),p);}}
await walk(root);
const server=createServer(async(req,res)=>{
  if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html', 'Content-Security-Policy':"default-src 'self'; connect-src 'self'; script-src 'self'"});return res.end('<!doctype html><title>Local course contract smoke</title>');}
  const p=allowed.get(req.url);if(!p){res.writeHead(404);return res.end();}
  res.writeHead(200,{'Content-Type':p.endsWith('.mjs')?'text/javascript':p.endsWith('.json')?'application/json':'text/plain'});res.end(await readFile(p));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
try {
  for(const [name,launcher] of [['chromium',chromium],['webkit',webkit]]) {
    if(process.env.COURSE_BROWSER&&process.env.COURSE_BROWSER.toLowerCase()!==name)continue;
    const browser=await launcher.launch({headless:true,...(name==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
    try{
      for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
        const ctx=await browser.newContext({viewport,hasTouch:viewport.width===390});
        await ctx.route('**/*',route=>route.request().url().startsWith(url+'/')?route.continue():route.abort());
        const page=await ctx.newPage();await page.goto(url);
        const result=await page.evaluate(async()=>{
          const C=await import('/index.mjs');
          const load=async p=>C.parseContractJSON(await (await fetch('/fixtures/'+p+'.json')).text());
          const [pkg,pkgB,conditions,saved,trust]=await Promise.all(['course-a-1.0.0','course-b-1.0.0','conditions-a','context-a','trusted-identities'].map(load));
          const {realm,engine,provider}=trust;
          await C.assertCatalog([pkg,pkgB]);
          const restored=await C.restoreContext(saved,{pkg,conditions,expectedContextSha256:saved.contextSha256,trustedEngine:engine,trustedProvider:provider,realm,courseId:pkg.manifest.courseId,at:'2027-03-14T12:00:00.000Z',allowFixture:true});
          let wrongCourseDenied=false;
          try{await C.restoreContext(saved,{pkg:pkgB,conditions,expectedContextSha256:saved.contextSha256,trustedEngine:engine,trustedProvider:provider,realm,courseId:pkgB.manifest.courseId,at:'2027-03-14T12:00:00.000Z',allowFixture:true});}catch(e){wrongCourseDenied=e.code==='scope-mismatch';}
          return {digest:restored.contextSha256,expected:saved.contextSha256,wrongCourseDenied,frozen:Object.isFrozen(restored.context.lineup[0].teePosition),dst:C.challengeWindow('2027-03-14','America/New_York'),local:localStorage.length,session:sessionStorage.length};
        });
        assert.equal(result.digest,result.expected);assert.equal(result.wrongCourseDenied,true);assert.equal(result.frozen,true);assert.equal(result.dst.closesAt,'2027-03-15T04:00:00.000Z');assert.equal(result.local,0);assert.equal(result.session,0);
        console.log('PASS',name,viewport.width+'x'+viewport.height,'native modules, Web Crypto, pinned context, wrong-course denial, DST, no storage writes');
        await ctx.close();
      }
    }finally{await browser.close();}
  }
}finally{await new Promise(resolve=>server.close(resolve));}
