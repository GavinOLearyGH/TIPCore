import test from "node:test";import assert from "node:assert/strict";import {mountProductHeader} from "../components/product-menu/product-menu.mjs";
// Same minimal DOM fixture as the protected 0.1.7 menu test; no browser/layout certification.
class Node {
 constructor(doc,tag){this.ownerDocument=doc;this.tagName=tag;this.children=[];this.attributes=new Map();this.listeners=new Map();this.dataset={};this.style={};this.hidden=false;this.className="";this.textContent="";this.classList={add:x=>{this.className+=" "+x}}}
 append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
 setAttribute(k,v){this.attributes.set(k,String(v))}
 getAttribute(k){return this.attributes.get(k)??null}
 addEventListener(k,fn){if(!this.listeners.has(k))this.listeners.set(k,new Set());this.listeners.get(k).add(fn)}
 removeEventListener(k,fn){this.listeners.get(k)?.delete(fn)}
 dispatch(k,props={}){const event={defaultPrevented:false,preventDefault(){this.defaultPrevented=true},...props};for(const fn of this.listeners.get(k)??[])fn(event);return event}
 focus(){this.ownerDocument.focused=this}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this)}
}
function fixture(){const doc=new Node(null,"#document");doc.ownerDocument=doc;doc.createElement=tag=>new Node(doc,tag);doc.createElementNS=(ns,tag)=>new Node(doc,tag);doc.createTextNode=text=>{const n=new Node(doc,"#text");n.textContent=text;return n};return {doc,root:new Node(doc,"div")}}
function find(node,predicate){if(predicate(node))return node;for(const child of node.children){const hit=find(child,predicate);if(hit)return hit}}
import {registry} from "../registry/products.generated.mjs";
function all(node,predicate){return [ ...(predicate(node)?[node]:[]), ...node.children.flatMap(c=>all(c,predicate)) ];}
function content(node){return node.textContent+node.children.map(content).join("");}
for(const currentId of ["tipdaily","tiplinks","tippuzzle","tipwars-arena"])test("four-pillar rendered menu: "+currentId,()=>{
 const {doc,root}=fixture();
 const header=mountProductHeader(root,{currentId,environment:"test",homeHref:"./"});
 const identity=find(root,n=>n.className==="tip-app-header__identity");
 const toggle=find(root,n=>n.getAttribute("aria-label")==="Explore TIP products");
 const panel=find(root,n=>n.tagName==="nav");
 const current=find(root,n=>n.getAttribute("aria-current")==="page");
 assert.equal(identity.getAttribute("aria-label"),registry.products.find(p=>p.id===currentId).name+" home");
 assert.deepEqual(all(panel,n=>n.tagName==="h3").map(content),["TIPGolf · Play the Course","TIPGames · Play the Game","TIPStudio · Build the Bag","TIPTraining · Build the Player"]);
 const entries=all(panel,n=>n.className.startsWith("tip-product-nav__link"));
 assert.equal(entries.length,9);assert.equal(entries.filter(n=>n.getAttribute("aria-current")==="page").length,1);
 assert.equal(current.tagName,"span");
 assert.ok(content(current).includes(registry.products.find(p=>p.id===currentId).name));
 for(const [i,id] of registry.menuProductIds.entries()){
  const p=registry.products.find(p=>p.id===id);
  assert.ok(content(entries[i]).startsWith(p.name));
  if(id!==currentId)assert.equal(entries[i].href,p.previewUrl??p.productionUrl);
 }
 toggle.dispatch("click");assert.equal(panel.hidden,false);assert.equal(toggle.getAttribute("aria-expanded"),"true");
 doc.dispatch("keydown",{key:"Escape"});assert.equal(panel.hidden,true);assert.equal(doc.focused,toggle);
 header.destroy();assert.equal(root.children.length,0);
});
