import test from 'node:test';
import assert from 'node:assert/strict';
import {initial} from '../room-state.js';
import {DREAMS,PLAIN,FALL,LAST,REST,dreamAt,dreamOf,dreamsFor,morningLine} from '../dream-state.js';
import {ARRIVE,GUESTS,TOO_LATE,after,askOver,holds,initialStay,nameOf,nextPart,over,restoreStay,whoStays} from '../stay-state.js';
import {BORN,GUESTS_AT,TIMES,LASTS,candlesFor} from '../party-state.js';
import {festivalOn,krathongDay} from '../festival-state.js';
import {weatherFor,seasonIndex,snowLies,skyMood} from '../weather-state.js';
import {tall,thirst,weeds,yardWish} from '../yard-state.js';
import {ACTS as FAIR_ACTS,actBlock} from '../fair-state.js';
import {remember} from '../living-state.js';
const at=(more={})=>Object.assign(initial(100),{day:3,minute:860,energy:90,food:90,joy:80},more);
test('she dreams of what she has done; with nothing done yet, of sheep and stars',()=>{
 const s=at(),plain=PLAIN.map(d=>d.id);s.living.memories.length=0;assert.ok(dreamsFor(s).length&&dreamsFor(s).every(id=>dreamOf(id)));remember(s,'camp','x','camp-fire');assert.ok(dreamsFor(s).includes('tent'));assert.ok(dreamsFor(s).length<=4);
 for(const d of [...DREAMS,...PLAIN])assert.match(morningLine(d.id),/ฝัน/);assert.equal(morningLine('nothing'),'');assert.ok(plain.length);});
test('one dream after another, with a rest between, and none before she is fast asleep',()=>{
 const list=['a','b'];assert.equal(dreamAt(FALL-1,list),null);assert.equal(dreamAt(FALL+1,list).id,'a');assert.equal(dreamAt(FALL+LAST+REST/2,list),null);assert.equal(dreamAt(FALL+LAST+REST+1,list).id,'b');assert.equal(dreamAt(FALL+2*(LAST+REST)+1,list).id,'a');assert.equal(dreamAt(99,[]),null);});
test('a friend who is asked stays the night and goes home in the morning',()=>{
 const s=at({minute:15*60});assert.ok(GUESTS.every(id=>nameOf(id)!=='เพื่อน'));assert.ok(!askOver(s,'nobody'));assert.ok(askOver(s,GUESTS[0]));assert.ok(!askOver(s,GUESTS[1]),'one at a time');assert.ok(holds(s));
 s.minute=ARRIVE;let part=s.home.stay.part='lay';const seen=[];while(after[part]){s.minute=20*60+30;assert.equal(nextPart(s),part);seen.push(part);part=s.home.stay.part=after[part];}assert.deepEqual(seen,['lay','film','pillow']);assert.equal(part,'night');assert.equal(nextPart(s),'');
 s.day++;s.minute=8*60;assert.ok(holds(s));s.minute=12*60;assert.ok(!holds(s),'not for ever');over(s);assert.equal(s.home.stay.id,'');});
test('nobody is asked too late, or when she is ill, and a spoilt save has no guest',()=>{
 assert.ok(!askOver(at({minute:TOO_LATE}),GUESTS[0]));const ill=at({minute:900});ill.home.health.ill='cold';assert.ok(!askOver(ill,GUESTS[0]));assert.equal(whoStays(at({minute:600}),()=>0),'');for(const v of [null,{id:'x',part:'lay'},{id:GUESTS[0],part:'x'}])assert.equal(restoreStay(v).id,initialStay().id);});
test('her birthday is the 27th of May, with a candle for every year, and everybody has a place',()=>{
 assert.equal(festivalOn(new Date(2027,4,27)),'birthday');assert.notEqual(festivalOn(new Date(2027,4,20)),'birthday');assert.equal(candlesFor(new Date(BORN+1,4,27)),1);assert.equal(candlesFor(new Date(BORN+3,4,27)),3);assert.ok(candlesFor(new Date(BORN+40,4,27))<=9);assert.equal(new Set(GUESTS_AT.map(g=>g.id)).size,GUESTS_AT.length);assert.ok(TIMES.sing<TIMES.wish&&TIMES.wish<TIMES.blow&&TIMES.blow<TIMES.eat&&TIMES.eat<LASTS);});
test('Loy Krathong comes with the full moon of November',()=>{
 for(const [y,m,d]of [[2026,11,24],[2027,11,14],[2028,11,2],[2029,11,21],[2030,11,10]]){const k=krathongDay(y),off=Math.round((k-new Date(y,m-1,d))/864e5);assert.ok(Math.abs(off)<=1,`${y}: ${k}`);assert.equal(festivalOn(k),'loykrathong');}
 assert.ok(FAIR_ACTS.krathong);assert.ok(actBlock(at({minute:720}),'krathong'),'only after dark');assert.equal(actBlock(at({minute:1230}),'krathong'),'');});
test('in the fourth week it snows instead of raining, and the garden sleeps under it',()=>{
 let snow=0;for(let day=1;day<=56;day++){const w=weatherFor(day);if(seasonIndex(day)===3){assert.ok(!w.rain,day);snow+=w.snow?1:0;assert.equal(skyMood(700,day).rain,0);}else{assert.ok(!w.snow,day);if(seasonIndex(day-1||1)!==3)assert.equal(snowLies(700,day),0);}}assert.ok(snow>=4&&snow<14,`${snow}`);
 const first=[...Array(40)].map((_,i)=>i+2).find(d=>seasonIndex(d)===3);assert.ok(snowLies(0,first)<snowLies(480,first));assert.equal(snowLies(300,first+1),1);assert.ok(snowLies(100,first+7)>snowLies(700,first+7));assert.equal(snowLies(900,first+7),0);
 const s=at({day:first+1,minute:600});for(const k of ['front','back','water','weed'])s.home.yard[k]=.01;assert.equal(tall(s,'front')+thirst(s)+weeds(s),0);assert.equal(yardWish(s),'');});
