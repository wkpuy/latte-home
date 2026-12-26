import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {HOME,PACKING,RESTS,initialBag,isTrip,mustPack,restAt,restoreBag} from '../suitcase-state.js';
import {FAR,farAt} from '../far-places.js';
import {findPath,SPOTS,walkable} from '../house-layout.js';
import {outfitFor,extrasFor} from '../dress-sense.js';
import {OUTFITS,SLOTS} from '../outfits.js';
import {GOODS,owns,takeHome,wantsNew} from '../shop-goods.js';
import {KITS,WARM_SLOTS,nextKit,ownedKit} from '../ski-state.js';
import {remember} from '../living-state.js';
const at=(more={})=>Object.assign(initial(100),{day:3,minute:860,energy:90,food:90,joy:80},more);
test('she packs for the sea, the mountain and the snow, and not for the evening market or a day on the farm',()=>{
 const s=at();assert.deepEqual(Object.keys(RESTS).sort(),Object.keys(FAR).filter(id=>!['fair','orchard'].includes(id)).sort());for(const id of Object.keys(RESTS)){assert.ok(isTrip(id)&&PACKING[id].length===3);assert.ok(mustPack(s,id));assert.ok(!mustPack(s,id,'fair'),'only at home');}
 for(const id of ['fair','orchard','home','town','constructor'])assert.ok(!mustPack(s,id),id);s.home.bag.packed='sea';assert.ok(!mustPack(s,'sea'));});
test('wherever the suitcase stands she can walk up to it, and it stands in nobody\'s way',()=>{
 for(const [id,r]of Object.entries(RESTS)){const f=FAR[id];assert.equal(farAt(r.at),id);assert.ok(f.path(f.stop.at,r.stand),id);const far=Math.hypot(r.at.x-r.stand.x,r.at.z-r.stand.z);assert.ok(far>.5&&far<1.15,`${id} ${far}`);assert.equal(restAt(r.stand),r);}
 assert.equal(restAt({x:0,z:0}),HOME);assert.ok(!walkable({x:HOME.at.x,z:HOME.at.z}));for(const p of Object.values(SPOTS))assert.ok(findPath({x:0,z:1},p.anchor));assert.ok(findPath({x:0,z:1},HOME.stand));});
test('it is still packed after coming back, and nonsense is not',()=>{
 const s=at();s.home.bag.packed='ski';assert.equal(restore(JSON.stringify(s),100).home.bag.packed,'ski');for(const v of [null,7,{packed:'fair'},{packed:'__proto__'},{packed:['sea']}])assert.deepEqual(restoreBag(v),initialBag());const old=at();delete old.home.bag;assert.equal(restore(JSON.stringify(old),100).home.bag.packed,'');});
test('dressed for the journey, she does not change back for the taxi; on any other day she does',()=>{
 const s=at({clothes:'denim',wearing:'skisuit'}),ride={id:'ride',anchor:FAR.ski.stop.at},home={id:'ride',anchor:{x:0,z:6}};s.home.bag.packed='ski';assert.equal(outfitFor(s,home),undefined);assert.equal(outfitFor(s,ride),undefined);assert.equal(outfitFor(s,{id:'pack',anchor:HOME.stand}),undefined);s.home.bag.packed='';assert.equal(outfitFor(s,home),'denim');});
test('the warm sets are whole, are sold at the resort only, and what was chosen for her goes before them',()=>{
 for(const k of KITS){assert.ok(OUTFITS.some(o=>o[0]===k.clothes));for(const slot of WARM_SLOTS){assert.ok(GOODS.ski.includes(slot+':'+k[slot]),slot+k[slot]);if(slot!=='clothes')assert.ok(SLOTS[slot].items.some(i=>i[0]===k[slot]));}}
 const s=at();assert.equal(ownedKit(s,owns),null);const kit=nextKit(s,owns);for(const slot of WARM_SLOTS)takeHome(s,slot+':'+kit[slot]);assert.equal(ownedKit(s,owns).clothes,kit.clothes);assert.notEqual(nextKit(s,owns).clothes,kit.clothes,'another one next time');
 const {clothes,...warm}=kit;s.wearing=clothes;assert.equal(extrasFor(s,{warm}).hands,kit.hands);assert.equal(extrasFor(s,{warm}).hat,kit.hat);s.hat='beanie';assert.equal(extrasFor(s,{warm}).hat,'beanie');assert.equal(extrasFor(s,{warm,asleep:true}).hands,'none');
 for(let day=1;day<120;day++){const key=wantsNew({...at({day}),lastShopped:0});assert.ok(!key||!GOODS.ski.includes(key),'not in town');}});
test('what she did in the snow, and what she dreamt, are still remembered after coming back',()=>{const s=at();remember(s,'ski','เล่นสกี','ski-ski');remember(s,'dream','ฝันถึงทะเล','dream');const r=restore(JSON.stringify(s),100);for(const ref of ['ski-ski','dream'])assert.ok(r.living.memories.some(e=>e.ref===ref),ref);});
