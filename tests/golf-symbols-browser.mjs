// Local synthetic reference only; no product deployment or player state.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  const file=resolve(root,'.'+decodeURIComponent(path));
  if(!file.startsWith(root+sep)||!['.mjs','.css','.html'].some(ext=>file.endsWith(ext)))throw Error();
  res.setHeader('Content-Type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript');
  res.end(await readFile(file));
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/demo/golf-symbols.html';
let checks=0;const pass=(engine,label)=>{checks++;console.log('PASS '+engine+': '+label)};
const engines=process.env.GOLF_SYMBOL_ENGINES?.split(',')??['chromium','webkit'];
try{
 for(const engine of engines){
  const browser=await ({chromium,webkit}[engine]).launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:320,height:568}});
   const pageErrors=[];page.on('pageerror',error=>pageErrors.push(error.message));
   await page.goto(url);
   await page.locator('.tip-golf-symbol').first().waitFor();
   const chips=page.locator('.tip-golf-symbol');
   assert.equal(await chips.count(),10);
   const fairway=page.locator('[data-golf-symbol=fairway]'),rough=page.locator('[data-golf-symbol=rough]');
   for(const theme of ['heritage','competition','development']){
    await page.locator('#theme').selectOption(theme);
    for(const mode of ['glyph','vector','label']){
     await page.locator('#mode').selectOption(mode);
     assert.equal(await chips.count(),10);
     const data=await chips.evaluateAll(nodes=>{
      const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number);
      const L=s=>rgb(s).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
      const contrast=(a,b)=>(Math.max(L(a),L(b))+.05)/(Math.min(L(a),L(b))+.05);
      return nodes.map(n=>{
       const css=getComputedStyle(n),mark=n.querySelector('.tip-golf-symbol__mark'),label=n.querySelector('.tip-golf-symbol__label');
       const bg=css.backgroundColor;return {
        label:label.textContent,visible:label.getBoundingClientRect().width>0&&label.getBoundingClientRect().height>0,
        textRatio:contrast(css.color,bg),graphicRatio:mark?contrast(getComputedStyle(mark).color,bg):null,
        borderRatio:contrast(css.borderTopColor,bg),style:css.borderTopStyle,hidden:mark?.getAttribute('aria-hidden')??null,
        mode:n.dataset.golfMode
       };
      });
     });
     assert.ok(data.every(x=>x.visible&&x.textRatio>=4.5&&x.borderRatio>=3&&x.mode===mode));
     assert.ok(data.every(x=>mode==='label'?x.hidden===null:x.hidden==='true'&&x.graphicRatio>=3));
     assert.equal(await fairway.evaluate(n=>getComputedStyle(n).borderTopStyle),'solid');
     assert.equal(await rough.evaluate(n=>getComputedStyle(n).borderTopStyle),'dashed');
     assert.equal(await fairway.innerText().then(t=>t.includes('Fairway')),true);
     assert.equal(await rough.innerText().then(t=>t.includes('Rough')),true);
     if(mode==='glyph'){assert.equal(await fairway.locator('.tip-golf-symbol__mark').textContent(),'≋');assert.equal(await rough.locator('.tip-golf-symbol__mark').textContent(),'≋');}
     if(mode==='vector')assert.equal(await page.locator('.tip-golf-symbol svg').count(),10);
     if(mode==='label')assert.equal(await page.locator('.tip-golf-symbol__mark').count(),0);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    pass(engine,theme+' — glyph/vector/text fallback, ten labels, contrast and non-colour distinctions at 320px');
   }
   await page.locator('#mode').selectOption('vector');
   // Existing product controls own semantics, and decorative SVG never adds an accessible name.
   await page.evaluate(async()=>{
    const {renderGolfSymbol}=await import('/golf-symbols/1.0.0/index.mjs');
    for(const id of ['fairway','rough']){
      const b=document.createElement('button');b.append(renderGolfSymbol(id));b.style.minHeight='48px';document.querySelector('main').append(b);
    }
    const fallback=renderGolfSymbol('tee',{document:{createElement:document.createElement.bind(document),createElementNS(){throw Error('SVG unavailable')}}});
    fallback.setAttribute('id','vector-failed');document.querySelector('main').append(fallback);
   });
   assert.equal(await page.getByRole('button',{name:'Fairway',exact:true}).count(),1);
   assert.equal(await page.getByRole('button',{name:'Rough',exact:true}).count(),1);
   assert.equal(await page.locator('#vector-failed').innerText(),'Tee');
   assert.equal(await page.locator('#vector-failed').getAttribute('data-golf-mode'),'label');
   pass(engine,'accessible button names, SVG-failure text fallback');
   for(const width of [390,768,1363]){
    await page.setViewportSize({width,height:840});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   await page.setViewportSize({width:320,height:568});
   await page.evaluate(()=>document.documentElement.style.fontSize='200%');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(pageErrors,[]);
   pass(engine,'mobile/desktop reflow and 200% root text scaling');
  }finally{await browser.close();}
 }
 console.log(checks+' golf symbol browser checks passed across '+engines.join(', '));
}finally{await new Promise(r=>server.close(r));}
