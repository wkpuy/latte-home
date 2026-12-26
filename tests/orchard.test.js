import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initial,restore} from '../room-state.js';
import {ORCHARD,ORCHARD_SPOTS,ORCHARD_STOP,atOrchard,orchardPath,orchardWalkable} from '../orchard-data.js';
import {ACTS,DISHES,FRUIT,MOST,TREATS,actBlock,basketOf,eatFruit,gather,nextAct,restoreOrchard,staysAtOrchard,wantsOrchard} from '../orchard-state.js';
import {FAR,farAt,isFar} from '../far-places.js';
import {FAIR} from '../fair-data.js';
import {CAMP} from '../camp-data.js';
import {SKI} from '../ski-data.js';
import {weatherFor} from '../weather-state.js';
import {MOMENTS} from '../album-state.js';
import {findPath,walkable} from '../house-layout.js';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const dry=(from=3)=>{let d=from;while(weatherFor(d).rain)d++;return d;};
const at=(more={})=>Object.assign(initial(100),{day:dry(),minute:560,energy:90,food:80,joy:80},more);
const did=(s,id)=>s.living.memories.push({kind:'orchard',ref:'orchard-'+id,day:s.day,minute:s.minute,text:''});
test('the farm is a place of its own, and everything on it can be walked to from the taxi and back',()=>{
 assert.ok(isFar('orchard')&&FAR.orchard);assert.equal(farAt(ORCHARD_STOP.at),'orchard');assert.equal(farAt(FAIR),'fair');assert.equal(farAt(CAMP),'camp');assert.equal(farAt(SKI),'ski');assert.equal(farAt({x:0,z:0}),'');assert.ok(!atOrchard(FAIR)&&!atOrchard(CAMP));
 assert.ok(orchardWalkable(ORCHARD_STOP.at));for(const id of Object.keys(ACTS)){const p=ORCHARD_SPOTS[id];assert.ok(p,id);assert.ok(orchardWalkable(p.anchor),id);assert.ok(orchardPath(ORCHARD_STOP.at,p.anchor)&&orchardPath(p.anchor,ORCHARD_STOP.at),id);assert.equal(farAt(p.anchor),'orchard');}});
test('left to herself a day there goes round many things, and it does come to an end',()=>{
 for(const r of [0,.35,.7,.99]){const s=at();s.home.orchard.came=s.day;s.home.orchard.hour=s.minute;const seen=[];let id;while((id=nextAct(s,()=>r))&&seen.length<60){assert.equal(actBlock(s,id),'',id);seen.push(id);did(s,id);s.minute+=6;s.food=Math.max(0,s.food-3)+(ACTS[id].food??0);}
  assert.ok(seen.length>=6&&seen.length<60,seen.join());assert.ok(new Set(seen).size>=6,seen.join());}});
test('she is there for the day only: not in the evening, and not the day after',()=>{
 const s=at();s.home.orchard.came=s.day;s.home.orchard.hour=560;assert.ok(staysAtOrchard(s));s.minute=1115;assert.ok(!staysAtOrchard(s));s.day++;s.minute=600;assert.ok(!staysAtOrchard(s));});
test('fruit comes home, is eaten one at a time, never too much of it, and nonsense is not kept',()=>{
 const s=at();for(let i=0;i<9;i++)gather(s,'orange',5);assert.equal(s.home.orchard.fruit.orange,MOST);gather(s,'durian',1);assert.deepEqual(basketOf(s).map(f=>f.id).sort(),['durian','orange']);assert.ok(eatFruit(s,'durian'));assert.ok(!eatFruit(s,'durian'));assert.ok(!eatFruit(s,'mango'));
 assert.deepEqual(restore(JSON.stringify(s),100).home.orchard,s.home.orchard);const empty=restoreOrchard(null);for(const bad of [7,{came:'x',fruit:{orange:-4,stone:9},eggs:'many'},{fruit:null}])assert.deepEqual(restoreOrchard(bad),empty);const old=at();delete old.home.orchard;assert.deepEqual(restore(JSON.stringify(old),100).home.orchard,empty);});
test('the basket stands on the dining table and she can walk up to it',async()=>{const m=await read('fruit-basket.js'),[,x,z]=m.match(/anchor:\{x:([\d.]+),z:([\d.]+)\}/);assert.ok(walkable({x:+x,z:+z}));assert.ok(findPath({x:0,z:1},{x:+x,z:+z}));});
test('she goes now and then, on a dry morning, and not twice in a week',()=>{
 assert.equal(wantsOrchard(at(),()=>0),true);assert.equal(wantsOrchard(at(),()=>.5),false);assert.equal(wantsOrchard(at({minute:900}),()=>0),false);let wet=3;while(!weatherFor(wet).rain)wet++;assert.equal(wantsOrchard(at({day:wet}),()=>0),false);
 const s=at();s.living.memories.push({kind:'trip',ref:'trip-orchard',day:s.day-2,minute:0,text:''});assert.equal(wantsOrchard(s,()=>0),false);});
test('every dish, drink and fruit there has a picture and a name, and nothing has a price',async()=>{
 for(const f of [...DISHES,...TREATS,...Object.values(FRUIT)])assert.ok(f.name&&f.icon,JSON.stringify(f));assert.ok(Object.values(MOMENTS).some(m=>/สวน/.test(JSON.stringify(m))));for(const f of ['orchard-state.js','orchard-play.js','orchard-scene.js','fruit-basket.js'])assert.ok(!/บาท|฿|ราคา/.test(await read(f)),f);});
