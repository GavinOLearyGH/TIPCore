import test from "node:test";
import assert from "node:assert/strict";
import {activityKey,publishActivity,readActivity,clearActivity} from "../activity/status-v1.mjs";
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const id="tipdots",key="tipdots.match.v1",raw='{"saved":true}';
test("publish only for the currently stored source, never rewrite it",()=>{
 const s=storage();assert.equal(readActivity(s,id,key),null);assert.equal(publishActivity(s,id,key,raw,"Play 9"),false);
 s.setItem(key,raw);assert.equal(publishActivity(s,id,key,raw,"Play 9"),true);
 assert.deepEqual(readActivity(s,id,key),{productId:id,state:"resumable",label:"Play 9"});
 assert.equal(s.getItem(key),raw);clearActivity(s,id);assert.equal(s.getItem(key),raw);assert.equal(readActivity(s,id,key),null);
});
test("changed or deleted save and malformed or unsupported record fail closed",()=>{
 const s=storage();s.setItem(key,raw);publishActivity(s,id,key,raw,"Play 3");
 const record=s.getItem(activityKey(id));
 s.setItem(key,raw+" ");assert.equal(readActivity(s,id,key),null);s.removeItem(key);assert.equal(readActivity(s,id,key),null);
 s.setItem(key,raw);
 for(const v of ["bad","null",JSON.stringify({...JSON.parse(record),schemaVersion:2}),JSON.stringify({...JSON.parse(record),state:"complete"}),JSON.stringify({...JSON.parse(record),productId:"tipwars"})]){s.setItem(activityKey(id),v);assert.equal(readActivity(s,id,key),null);}
});
test("blocked storage never throws",()=>{const s={getItem(){throw Error()},setItem(){throw Error()},removeItem(){throw Error()}};assert.equal(publishActivity(s,id,key,raw,"Play 6"),false);assert.equal(readActivity(s,id,key),null);clearActivity(s,id);});
