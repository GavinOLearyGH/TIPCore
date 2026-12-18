import {createHash} from "node:crypto";
const targets=[
  {
    "n": "TIPDots",
    "url": "https://gavinolearygh.github.io/TIPDots/tipcore-entry.mjs",
    "sha": "cda54b1645298e0ee3c698513c3713eaa97db291"
  },
  {
    "n": "TIPDots",
    "url": "https://gavinolearygh.github.io/TIPDots/vendor/tipcore-routing-0.1.2/preview-routing.mjs",
    "sha": "0c4dbba9a2ef84d4d58068239b4cb8f8ad7dccad"
  },
  {
    "n": "TIP9_v0.1",
    "url": "https://gavinolearygh.github.io/TIP9_v0.1/tipcore-panel.mjs",
    "sha": "cc7dbd681d5050137105ac5727c941414eca70c0"
  },
  {
    "n": "TIP9_v0.1",
    "url": "https://gavinolearygh.github.io/TIP9_v0.1/vendor/tipcore-routing-0.1.2/preview-routing.mjs",
    "sha": "0c4dbba9a2ef84d4d58068239b4cb8f8ad7dccad"
  },
  {
    "n": "TIPWars",
    "url": "https://gavinolearygh.github.io/TIPWars/tipcore-panel.mjs",
    "sha": "cc7dbd681d5050137105ac5727c941414eca70c0"
  },
  {
    "n": "TIPWars",
    "url": "https://gavinolearygh.github.io/TIPWars/vendor/tipcore-routing-0.1.2/preview-routing.mjs",
    "sha": "0c4dbba9a2ef84d4d58068239b4cb8f8ad7dccad"
  },
  {
    "n": "TIP7_v0.1",
    "url": "https://gavinolearygh.github.io/TIP7_v0.1/tipcore-panel.mjs",
    "sha": "cc7dbd681d5050137105ac5727c941414eca70c0"
  },
  {
    "n": "TIP7_v0.1",
    "url": "https://gavinolearygh.github.io/TIP7_v0.1/vendor/tipcore-routing-0.1.2/preview-routing.mjs",
    "sha": "0c4dbba9a2ef84d4d58068239b4cb8f8ad7dccad"
  },
  {
    "n": "TIPOS_V3.0",
    "url": "https://gavinolearygh.github.io/TIPOS_V3.0/tipcore-panel.mjs",
    "sha": "cc7dbd681d5050137105ac5727c941414eca70c0"
  },
  {
    "n": "TIPOS_V3.0",
    "url": "https://gavinolearygh.github.io/TIPOS_V3.0/vendor/tipcore-routing-0.1.2/preview-routing.mjs",
    "sha": "0c4dbba9a2ef84d4d58068239b4cb8f8ad7dccad"
  }
];
let failures=0;
await Promise.all(targets.map(async t=>{
 for(let i=0;i<10;i++) {
  try {
   const r=await fetch(t.url+"?verify="+Date.now(),{cache:"no-store",signal:AbortSignal.timeout(10000)});
   const b=Buffer.from(await r.arrayBuffer());
   const sha=createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
   if(r.ok&&sha===t.sha){console.log("PASS exact published bytes "+t.url+" "+sha);return}
   console.log("Pending "+t.url+" "+r.status+" "+sha);
  } catch(e) {console.log("Pending "+t.url+" "+e.message)}
  await new Promise(r=>setTimeout(r,5000));
 }
 failures++;console.error("FAIL "+t.url);
}));
if(failures)process.exitCode=1;
