import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {FAIR,FAIR_SPOTS,FAIR_STOP,STROLL,STALLS,WHEEL,atFair,fairPath,fairWalkable} from '../fair-data.js';
import {ACTS,BOWLS,DOLLS,HOURS,SNACKS,actBlock,cabinAt,fairOpen,horsePlan,horseTurn,nextAct,nextDoll,restoreFair,seatAt,staysAtFair,wantsFair,wheelPlan,wheelTurn,winDoll} from '../fair-state.js';
import {farAt,isFar} from '../far-places.js';
import {weatherFor} from '../weather-state.js';
const dryDay=(from=3)=>{let d=from;while(weatherFor(d).rain)d++;return d;};
const at=(more={})=>Object.assign(initial(100),{day:dryDay(),minute:1150,energy:90,food:90,joy:80},more);
const near=(a,b,e=1e-3)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<e;
test('the market is a place of its own, and every stall and ride can be walked to from the taxi',()=>{
 assert.equal(farAt(FAIR_STOP.at),'fair');assert.ok(isFar('fair')&&!atFair({x:0,z:0})&&farAt({x:0,z:0})==='');assert.ok(fairWalkable(FAIR_STOP.at));
 for(const [id,p]of Object.entries(FAIR_SPOTS)){assert.ok(fairWalkable(p.anchor),id);assert.ok(fairPath(FAIR_STOP.at,p.anchor),`no way to ${id}`);}
 for(const p of STROLL)assert.ok(fairWalkable(p)&&fairPath(FAIR_STOP.at,p));
 for(const id of Object.keys(SNACKS))assert.ok(STALLS.some(p=>p.id===id),id);assert.ok(BOWLS.length>=3);});
test('an evening there has an end: she eats, plays and goes home, late or tired or ill',()=>{
 for(const r of [0,.3,.5,.8,.99]){const s=at({minute:1080,food:55});s.home.fair.came=s.day;const seen=[];let id;while((id=nextAct(s,()=>r))&&seen.length<40){assert.equal(actBlock(s,id),'');seen.push(id);s.living.memories.push({kind:'fair',ref:'fair-'+id,day:s.day,minute:s.minute,text:''});s.minute+=8;s.food=Math.min(100,s.food+(ACTS[id].food??(id==='noodle'?46:id==='snack'?20:0)));}
  assert.ok(seen.length>4&&seen.length<16,seen.join());assert.equal(seen[0],'noodle');assert.equal(new Set(seen).size,seen.length);}
 assert.equal(nextAct(at({minute:1400})),'');assert.equal(nextAct(at({energy:10})),'');});
test('rain stops the rides but not the food, and before ten and at midnight nobody is there',()=>{
 let d=3;while(!weatherFor(d).rain)d++;let m=600;while(m<1430&&!actBlock(at({day:d,minute:m}),'wheel'))m+=5;const wet=at({day:d,minute:m});assert.ok(m<1430&&actBlock(wet,'wheel')&&actBlock(wet,'bumper'));assert.equal(actBlock(wet,'noodle'),'');assert.equal(wantsFair(wet,()=>0),false);
 assert.ok(!fairOpen(at({minute:HOURS[0]-1}))&&actBlock(at({minute:300}),'snack'));assert.equal(staysAtFair(at({day:9})),false);});
test('it is an evening out now and then, not every night, and not after a day at the sea',()=>{
 const s=at();assert.equal(wantsFair(s,()=>0),true);assert.equal(wantsFair(s,()=>.9),false);assert.equal(wantsFair(at({minute:700}),()=>0),false);
 for(const [ref,ago]of [['trip-fair',1],['trip-fair',0],['trip-sea',0]]){const q=at();q.living.memories.push({kind:'trip',ref,day:q.day-ago,minute:900,text:''});assert.equal(wantsFair(q,()=>0),false,ref+ago);}});
test('what she has won is kept, each kind once, and an odd save does no harm',()=>{
 const s=at();for(let i=0;i<DOLLS.length;i++)assert.ok(winDoll(s,nextDoll(s)));assert.equal(new Set(s.home.fair.dolls).size,DOLLS.length);assert.equal(winDoll(s,'bear'),false);assert.equal(winDoll(s,'dragon'),false);
 assert.deepEqual(restore(JSON.stringify(s),100).home.fair,s.home.fair);for(const bad of [null,7,{dolls:'x'},{came:'a',dolls:['bear','bear','no',4]}]){const h=restoreFair(bad);assert.ok(Number.isFinite(h.came)&&h.dolls.length===(bad?.came==='a'?1:0));}});
test('the wheel takes her once round and leaves her where she got in, without a jerk',()=>{
 for(const from of [0,.4,2.1,5.9]){const p=wheelPlan(from,[1,4]),T=ACTS.wheel.seconds;assert.ok(![1,4].includes(p.cabin));let was=wheelTurn(p,0,T);assert.ok(near(was,from));
  for(let t=0;t<=T;t+=.05){const v=wheelTurn(p,t,T);assert.ok(v>=was-1e-6&&v-was<.12,`${t} ${v-was}`);was=v;}for(const t of [3,T])assert.ok(cabinAt(p.cabin,wheelTurn(p,t,T)).y<WHEEL.hub-WHEEL.r+.02);}
 for(const from of [0,1.3,4]){const p=horsePlan(from,[3]),T=ACTS.carousel.seconds;assert.notEqual(p.seat,3);for(const t of [4,T])assert.ok(near(seatAt(p.seat,horseTurn(p,t,T)).a,0,.03));}});
