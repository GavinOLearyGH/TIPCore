import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium,webkit} from 'playwright';
const css=readFileSync(new URL('../design/focus.css',import.meta.url),'utf8');
const tokens=readFileSync(new URL('../design/tokens.css',import.meta.url),'utf8');
for(const [name,engine] of [['Chromium',chromium],['WebKit',webkit]]){
 if(process.env.FOCUS_ENGINE && name.toLowerCase()!==process.env.FOCUS_ENGINE.toLowerCase())continue;
 const browser=await engine.launch({headless:true,...(name==='Chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
 for(const [width,height,touch] of [[390,844,true],[1280,900,false]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
  const page=await ctx.newPage();
  await page.setContent('<html data-tip-theme="development" data-tip-focus="0.1.4"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+tokens+'\n'+css+'</style></head><body style="background:var(--tip-bg);color:var(--tip-text)"><main tabindex="-1"><h1 tabindex="-1">Nine balls. One purpose.</h1><button id="start">Start</button><a href="#x">Link</a><input aria-label="Name"><select aria-label="Option"><option>One</option></select><textarea aria-label="Note"></textarea><div tabindex="0" role="button">Card</div><h2 tabindex="0">Tabbable heading</h2><h3 tabindex="-1" role="button">Interactive heading</h3><h4 tabindex="-1">Temporary focus</h4><button id="open">Dialog</button><dialog><button id="close">Close</button></dialog></main><script>document.getElementById("open").onclick=()=>document.querySelector("dialog").showModal();document.getElementById("close").onclick=()=>document.querySelector("dialog").close();</script></body></html>');
  const style=async loc=>loc.evaluate(e=>({active:document.activeElement===e,style:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth,color:getComputedStyle(e).outlineColor}));
  await page.keyboard.press('Tab');for(const sel of ['h1','main','h4']){
    const el=page.locator(sel);await el.focus();if(sel==='h4')await el.evaluate(e=>e.addEventListener('blur',()=>e.removeAttribute('tabindex'),{once:true}));const s=await style(el);assert.equal(s.active,true,sel);assert.equal(s.style,'none',sel);
  }
  // Use keyboard modality before focus transfer and each interactive type.
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('h4').getAttribute('tabindex'),null,'temporary tabindex restored only after blur');
  for(const sel of ['#start','a','input','select','textarea','[role=button][tabindex="0"]','h2','h3']){
    const el=page.locator(sel);await el.focus();const s=await style(el);assert.equal(s.active,true,sel);assert.equal(s.style,'solid',sel);assert.equal(s.width,'3px');assert.equal(s.color,'rgb(215, 241, 113)');
  }
  for(const [theme,color] of [['heritage','rgb(7, 62, 40)'],['competition','rgb(217, 185, 117)']]){
    await page.evaluate(theme=>document.documentElement.dataset.tipTheme=theme,theme);await page.locator('#start').focus();assert.equal((await style(page.locator('#start'))).color,color);
  }
  await page.locator('#open').focus();await page.keyboard.press('Enter');assert.ok(await page.locator('dialog').isVisible());await page.keyboard.press('Escape');assert.ok(!(await page.locator('dialog').isVisible()));assert.equal((await style(page.locator('#open'))).active,true);
  if(touch){await page.locator('#start').tap();await page.locator('h1').focus();assert.equal((await style(page.locator('h1'))).style,'none');assert.equal((await style(page.locator('h1'))).active,true);}
  await page.evaluate(()=>document.documentElement.removeAttribute('data-tip-focus'));await page.locator('h1').focus();assert.equal((await style(page.locator('h1'))).active,true);
  await ctx.close();console.log('PASS',name,width+'x'+height,'heading/landmark focus, controls, themes, dialog restoration, '+(touch?'touch + keyboard':'keyboard'));
 }
 }finally{await browser.close();}
}
