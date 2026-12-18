import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdirSync} from "node:fs";
import {registry} from "../registry/products.generated.mjs";
import {menuModel} from "../registry/registry.mjs";
import {registryForHost} from "../registry/preview-routing.mjs";
const host="gavinolearygh.github.io", browser=await chromium.launch({headless:true});
mkdirSync("public-phase5-evidence",{recursive:true});
try {
 const remaining=new Set(registry.menuProductIds), failures={};
 for(let attempt=1;attempt<=8&&remaining.size;attempt++){
  await Promise.all([...remaining].map(async id=>{
   const p=registry.products.find(p=>p.id===id);
   const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block",extraHTTPHeaders:{"Cache-Control":"no-cache"}});
   try{
    await ctx.route("**/*",r=>{const url=new URL(r.request().url());return url.hostname===host&&r.request().method()==="GET"?r.continue():r.abort()});
    const page=await ctx.newPage();const resp=await page.goto(p.previewUrl+"?phase5_verify="+attempt,{waitUntil:"domcontentloaded",timeout:20000});assert.ok(resp?.ok(),"HTTP "+resp?.status());
    const button=page.getByRole("button",{name:"Explore TIP products"}),nav=page.getByRole("navigation",{name:"TIP products"});
    await button.waitFor({state:"visible",timeout:10000});
    await button.click();
    await nav.locator(".tip-product-nav__link").nth(6).waitFor({state:"visible",timeout:10000});
    const expected=menuModel(registryForHost(registry,host),id).groups.flatMap(g=>g.products);
    const actual=await nav.locator(".tip-product-nav__link").evaluateAll(es=>es.map(e=>({name:e.querySelector("span").childNodes[0].textContent,href:e.getAttribute("href"),current:e.getAttribute("aria-current")})));
    assert.deepEqual(actual.map(x=>x.name),expected.map(x=>x.name));
    assert.deepEqual(actual.map(x=>x.href),expected.map(x=>x.href));
    assert.equal(actual.filter(x=>x.current==="page").length,1);
    assert.equal(actual.find(x=>x.current==="page").name,p.name);
    await page.screenshot({path:"public-phase5-evidence/"+id+".png",fullPage:true});
    await page.keyboard.press("Escape");assert.equal(await nav.isVisible(),false);
    remaining.delete(id);console.log("PUBLIC PASS "+p.name+" "+p.previewUrl+" 7 exact Pages destinations");
   }catch(e){failures[id]=String(e);console.log("RETRY "+id+" "+String(e).slice(0,250))}
   finally{await ctx.close()}
  }));
  if(remaining.size&&attempt<8)await new Promise(r=>setTimeout(r,12000));
 }
 assert.deepEqual([...remaining],[],JSON.stringify(failures));
}finally{await browser.close()}
