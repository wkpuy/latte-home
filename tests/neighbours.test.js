import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {HOMES,HOOD,PLACES,HAUNTS,HOOD_BLOCKS,inHome,homeOf,homeAt,plotAt} from '../hood-data.js';
import {LINES,GUEST_LINES,DOING,callPlan,pastime,asleep,strollTo,visited,timesSeen,wantsCall,restoreHood,initialHood} from '../hood-state.js';
import {findPath,walkable,roomAt,roomOf,START,SHOPS} from '../house-layout.js';
import {inTown} from '../town-data.js';
import {weatherFor} from '../weather-state.js';
const dry=[1,2,3,4,5,6,7,8,9].find(d=>!weatherFor(d).rain),wet=[1,2,3,4,5,6,7,8,9,10,11,12,13,14].find(d=>weatherFor(d).rain),DOOR={x:-3.25,z:1.85};

test('she can walk from her sofa to every place in every house, and home again',()=>{
 for(const h of HOMES)for(const [id,p]of Object.entries(PLACES))for(const who of ['her','them']){const at=inHome(h,p[who]);assert.ok(walkable(at),`${h.id} ${id} ${who}`);assert.ok(findPath(START,at),`${h.id} ${id} from her house`);assert.ok(findPath(at,START),`${h.id} ${id} home`);}
});
test('nobody has to walk through a wall for what they do all day',()=>{
 for(const h of HOMES){for(const [id,p]of Object.entries(HAUNTS))assert.ok(walkable(inHome(h,p)),h.id+' '+id);for(let m=0;m<1440;m+=14){const at=strollTo(h.id,m);assert.ok(walkable(at),`${h.id} ${m}`);}assert.ok(findPath(inHome(h,HAUNTS.sleep),DOOR),h.id+' to her door');}
});
test('two of them never stand in the same place on the lane',()=>{
 for(let m=0;m<1440;m+=7){const out=HOMES.filter(h=>pastime(h.id,m,dry)==='stroll').map(h=>strollTo(h.id,m));for(let i=0;i<out.length;i++)for(let j=0;j<i;j++)assert.ok(Math.abs(out[i].x-out[j].x)>.6,`minute ${m}`);}
});
test('the houses are a place of their own: not hers, not the town',()=>{
 for(const h of HOMES){const p=inHome(h,PLACES.sit.her);assert.equal(homeAt(p),h);assert.equal(plotAt(inHome(h,HAUNTS.garden)),h);assert.equal(homeAt(inHome(h,HAUNTS.garden)),undefined);assert.equal(roomOf(p),undefined);assert.equal(inTown(p),false);assert.equal(roomAt(p),'บ้าน'+h.name);}
 assert.equal(plotAt(START),undefined);assert.equal(inTown({x:-9,z:-8}),false);assert.ok(inTown({x:-20,z:20}));for(const r of SHOPS)assert.equal(plotAt({x:(r.x0+r.x1)/2,z:(r.z0+r.z1)/2}),undefined);
 assert.ok(HOOD_BLOCKS.every(b=>b.length===4&&b[0]<b[1]&&b[2]<b[3]));assert.ok(HOOD.gap>HOOD.half*2);
});
test('they sleep by night, stay in when it rains, and do not all do the same',()=>{
 for(const h of HOMES){assert.ok(asleep(h.id,120));assert.ok(asleep(h.id,1420));assert.equal(asleep(h.id,720),false);for(let m=0;m<1440;m+=10)assert.ok(!['garden','stroll'].includes(pastime(h.id,m,wet)),h.id);assert.ok(new Set(Array.from({length:96},(_,i)=>pastime(h.id,i*15,dry))).size>=6);}
 assert.ok([600,900,1020,1140].some(m=>new Set(HOMES.map(h=>pastime(h.id,m,dry))).size>=3));
});
test('each of them has something to say for every part of a visit, there and at her house',()=>{
 for(const h of HOMES){for(const k of ['hello','look','own','bye','meet'])assert.ok(LINES[h.id][k],h.id+' '+k);assert.equal(LINES[h.id].sit.length,2);for(const k of ['greet','sofa','tank','corner','bye'])assert.ok(GUEST_LINES[h.id][k],h.id+' '+k);assert.equal(homeOf(h.id),h);}
 for(const p of callPlan()){assert.ok(PLACES[p.id]);assert.ok(p.id==='own'||DOING[p.id]);}
});
test('she goes out to them by day and in the dry, once, and not when she is worn out or ill',()=>{
 const s=initial(0);Object.assign(s,{day:dry,minute:660,energy:80,food:80,social:40});s.home.health.ill='';assert.ok(homeOf(wantsCall(s,()=>0)));assert.equal(wantsCall(s,()=>.9),'');
 s.minute=1300;assert.equal(wantsCall(s,()=>0),'');s.minute=660;s.energy=20;assert.equal(wantsCall(s,()=>0),'');s.energy=80;s.day=wet;assert.equal(wantsCall(s,()=>0),'');s.day=dry;s.home.hood.outDay=dry;assert.equal(wantsCall(s,()=>0),'');
});
test('whom she has been to see is kept, and an old save knows nobody yet',()=>{
 const s=initial(0);s.day=4;visited(s,'don');assert.equal(visited(s,'don'),2);const back=restore(JSON.stringify(s),0);assert.equal(timesSeen(back,'don'),2);assert.equal(back.home.hood.seen.don.day,4);assert.equal(timesSeen(back,'rin'),0);
 const old=JSON.parse(JSON.stringify(initial(0)));delete old.home.hood;assert.deepEqual(restore(JSON.stringify(old),0).home.hood,initialHood());assert.deepEqual(restoreHood({outDay:'x',seen:{don:{times:-3},nobody:{times:4},rin:null}}),initialHood());
});
