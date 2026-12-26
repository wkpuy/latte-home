import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {CAMP,CAMP_SPOTS,CAMP_STOP,atCamp,campPath,campWalkable} from '../camp-data.js';
import {ACTS,actBlock,campNight,misty,mistAt,nextAct,restoreCamp,staysAtCamp,toasted,wantsCamp} from '../camp-state.js';
import {farAt,isFar} from '../far-places.js';
import {SEA} from '../sea-data.js';
import {FAIR} from '../fair-data.js';
import {sunPhase,weatherFor} from '../weather-state.js';
const fine=(from=3)=>{let d=from;while(weatherFor(d).id!=='clear'||weatherFor(d+1).rain)d++;return d;};
const at=(more={})=>Object.assign(initial(100),{day:fine(),minute:860,energy:90,food:90,joy:80},more);
const did=(s,id)=>s.living.memories.push({kind:'camp',ref:'camp-'+id,day:s.day,minute:s.minute,text:''});
test('the mountain is a place of its own, and everything on it can be walked to from the taxi',()=>{
 assert.ok(isFar('camp'));assert.equal(farAt(CAMP_STOP.at),'camp');assert.equal(farAt({x:SEA.x+40,z:0}),'sea');assert.equal(farAt({x:FAIR.x,z:0}),'fair');assert.equal(farAt({x:0,z:0}),'');assert.ok(!atCamp({x:SEA.x+100,z:0})&&atCamp({x:CAMP.x-60,z:0}));
 assert.ok(campWalkable(CAMP_STOP.at));for(const [id,p]of Object.entries(CAMP_SPOTS)){assert.ok(campWalkable(p.anchor),id);assert.ok(campPath(CAMP_STOP.at,p.anchor),`no way to ${id}`);}
 for(const id of Object.keys(ACTS))if(id!=='hello')assert.ok(CAMP_SPOTS[id],id);});
test('a trip goes from the tent to the fire, the night, the mist and home again',()=>{
 for(const r of [0,.4,.65,.99]){const s=at();s.home.camp={came:s.day,hour:s.minute,pitched:false};const day0=s.day,seen=[];let id;
  while((id=nextAct(s,()=>r))&&seen.length<60){assert.equal(actBlock(s,id),'',id);seen.push(id);if(id==='pitch')s.home.camp.pitched=true;if(id==='sleep'){assert.ok(campNight(s));if(s.minute>720)s.day++;s.minute=Math.ceil(sunPhase(300,s.day).rise*60);s.food=60;did(s,id);continue;}did(s,id);s.minute+=8;s.food=Math.min(100,s.food+(ACTS[id].food??0)+(id==='eat'?44:0)-3);}
  assert.equal(seen[0],'pitch');for(const id of ['fire','stars','sleep','mist'])assert.ok(seen.includes(id),`${id} in ${seen}`);assert.ok(seen.indexOf('mist')>seen.indexOf('sleep'));assert.equal(seen.filter(q=>q==='sleep').length,1);assert.equal(s.day,day0+1);assert.ok(s.minute<720&&seen.length<60,seen.join());}});
test('each thing has its hour: stars after dark, mist in the morning, and a bed only once the tent is up',()=>{
 const s=at({minute:780});s.home.camp={came:s.day,hour:780,pitched:false};assert.ok(actBlock(s,'rest')&&actBlock(s,'sleep')&&actBlock(s,'stars')&&actBlock(s,'mist'));assert.equal(actBlock(s,'pitch'),'');s.home.camp.pitched=true;assert.equal(actBlock(s,'rest'),'');assert.ok(actBlock(s,'pitch'));
 const {rise}=sunPhase(300,s.day);s.minute=rise*60+30;assert.ok(misty(s)&&mistAt(s)>.9);s.minute=840;assert.ok(!misty(s)&&mistAt(s)<.2);assert.deepEqual([1,6,12].map(toasted),['pale','golden','burnt']);});
test('she is still up there when the game is opened in the night or next morning, but not days later',()=>{
 const s=at();s.home.camp={came:s.day,hour:860,pitched:true};assert.ok(staysAtCamp(s));s.day++;s.minute=120;assert.ok(staysAtCamp(s));s.minute=400;assert.ok(staysAtCamp(s));s.minute=800;assert.ok(!staysAtCamp(s));assert.ok(!staysAtCamp(at()));
 assert.deepEqual(restore(JSON.stringify(s),100).home.camp,s.home.camp);for(const bad of [null,7,{came:'x',pitched:1}])assert.deepEqual(restoreCamp(bad),{came:0,hour:0,pitched:false});});
test('it is a treat: a dry afternoon with a dry day after it, and not again within the week',()=>{
 const s=at();assert.equal(wantsCamp(s,()=>0),true);assert.equal(wantsCamp(s,()=>.5),false);assert.equal(wantsCamp(at({minute:600}),()=>0),false);assert.equal(wantsCamp(at({energy:20}),()=>0),false);
 s.living.memories.push({kind:'trip',ref:'trip-camp',day:s.day-4,minute:0,text:''});assert.equal(wantsCamp(s,()=>0),false);let d=3;while(!weatherFor(d+1).rain||weatherFor(d).rain)d++;assert.equal(wantsCamp(at({day:d}),()=>0),false);});
