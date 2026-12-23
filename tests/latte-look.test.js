import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import * as T from 'three';
import {before,reachHand} from '../character-contact.js';

test('every drawn part she is built from is shipped, and nothing else is',async()=>{
 const folder=new URL('../assets/latte-world/',import.meta.url),parts=JSON.parse(await readFile(new URL('parts.json',folder),'utf8'));
 const wanted=Object.entries(parts).flatMap(([o,p])=>Object.keys(p).map(n=>`${o}_${n}.png`)).sort(),have=(await readdir(folder)).filter(n=>n.endsWith('.png')).sort();
 assert.deepEqual(have,wanted);
 assert.match(await readFile(new URL('../scripts/build-site.mjs',import.meta.url),'utf8'),/assets\/latte-world/);
});
function arm(){
 const model=new T.Group(),a=new T.Bone(),b=new T.Bone(),h=new T.Bone();model.add(a);a.add(b);b.add(h);b.position.y=.16;h.position.y=.15;
 return {model,bones:{Arm_R:a,Forearm_R:b,Hand_R:h}};
}
test('a paw reaches the place the look moved it to, in front of her cheek',()=>{
 const d=arm(),actor=new T.Group(),pushed=new T.Vector3(.05,.1,.25);d.look={clear:()=>pushed.clone(),stretch(){}};
 reachHand(d,actor,'R',new T.Vector3(.05,.1,.1));d.model.updateMatrixWorld(true);
 assert.ok(d.bones.Hand_R.getWorldPosition(new T.Vector3()).distanceTo(pushed)<1e-3);
 assert.deepEqual(before(d,actor,0,0,0).toArray(),pushed.toArray());
});
test('the older models keep the exact places the game was built with',()=>{
 const actor=new T.Group();actor.position.set(1,0,2);actor.updateMatrixWorld(true);
 assert.deepEqual(before(arm(),actor,.1,.6,.3).toArray(),[1.1,.6,2.3]);
});
