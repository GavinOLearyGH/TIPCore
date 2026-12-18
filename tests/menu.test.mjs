import test from "node:test";import assert from "node:assert/strict";import {mountProductHeader} from "../components/product-menu/product-menu.mjs";
// Deliberately minimal DOM fixture: checks semantics and event wiring, NOT browser layout/accessibility certification.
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
test("disclosure, current marker, host guard and cleanup",()=>{
 const {doc,root}=fixture();let allowed=false;const mounted=mountProductHeader(root,{currentId:"tipdots",homeHref:"./",beforeNavigate:()=>allowed});
 const toggle=find(root,n=>n.getAttribute("aria-label")==="Explore TIP products");
 const panel=find(root,n=>n.tagName==="nav");const close=find(root,n=>n.getAttribute("aria-label")==="Close product navigation");
 const current=find(root,n=>n.getAttribute("aria-current")==="page");
 const daily=find(root,n=>n.href==="https://www.theirishpar.com/DailyChallenge/");
 assert.ok(toggle&&panel&&close&&current&&daily);assert.equal(current.tagName,"span");assert.equal(panel.hidden,true);
 toggle.dispatch("click");assert.equal(toggle.getAttribute("aria-expanded"),"true");assert.equal(panel.hidden,false);
 assert.equal(daily.dispatch("click").defaultPrevented,true);allowed=true;assert.equal(daily.dispatch("click").defaultPrevented,false);
 close.dispatch("click");assert.equal(panel.hidden,true);assert.equal(doc.focused,toggle);
 toggle.dispatch("click");doc.dispatch("keydown",{key:"Escape"});assert.equal(panel.hidden,true);assert.equal(doc.focused,toggle);
 toggle.dispatch("click");mounted.setDiscoveryEnabled(false);assert.equal(panel.hidden,true);assert.equal(toggle.hidden,true);assert.equal(daily.dispatch("click").defaultPrevented,true);
 mounted.setDiscoveryEnabled(true);assert.equal(toggle.hidden,false);mounted.destroy();assert.equal(root.children.length,0);assert.equal(doc.listeners.get("keydown").size,0);
});
test("explicit test route and invalid/unknown mount inputs",()=>{const {root}=fixture();const mounted=mountProductHeader(root,{currentId:"tipdots",environment:"test",homeHref:"#home"});assert.ok(find(root,n=>n.href==="https://gavinolearygh.github.io/TIPOS_V3.0/daily-challenge/"));mounted.destroy();assert.throws(()=>mountProductHeader(root,{currentId:"unknown"}));assert.throws(()=>mountProductHeader(root,{currentId:"tipdots",homeHref:"javascript:alert(1)"}))});
