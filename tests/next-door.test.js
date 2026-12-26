import test from 'node:test';
import assert from 'node:assert/strict';
import {initialHome,restoreHome} from '../home-life-state.js';
import {initialFur,restoreFur,furLook,ruffled,coatSays,neatMorning,brushed,trimmed,wantsTrim,lazyEvening} from '../fur-state.js';
import {ILLS,APART,PASSES,fallIll,treat,recovers,getWell,tasted,catches,restoreHealth,initialHealth,isOpen} from '../care-state.js';
import {MAINS,SWEETS,tonight,treatDay,fancies,eatOut,serving} from '../bistro-state.js';
import {START,FIXTURES,CARE,BISTRO,walkable,findPath,roomAt} from '../house-layout.js';
import {splash,soil,wantsScrub,scrubbed,restoreGrime,BATH,restoreMess} from '../mess-state.js';
import {initialDaily,mealKey} from '../daily-life-state.js';
import {initialLiving} from '../living-state.js';
import {weatherFor} from '../weather-state.js';
import {mayVisit} from '../visit-state.js';
import {DISH_IDS} from '../food.js';
const her=(o={})=>({day:10,minute:600,food:60,energy:80,joy:60,hygiene:80,social:60,position:{x:0,z:2},home:initialHome(),daily:initialDaily(),living:initialLiving(),...o});

test('her coat tangles in a day or two and faster in bed and at play, and grows long within the week; brushing and cutting put it right',()=>{
 const s=her();assert.deepEqual(furLook(s),{long:0,tangle:0},'an old save starts out freshly cut');
 s.minute+=8*60;assert.ok(furLook(s).tangle<.05);ruffled(s,'bed');assert.ok(furLook(s).tangle>=.45&&/ยุ่ง/.test(coatSays(s)),'she gets up ruffled');brushed(s);assert.equal(furLook(s).tangle,0);assert.ok(/เรียบ/.test(coatSays(s)));assert.equal(ruffled(s,'sofa'),0);s.minute-=8*60;brushed(s);
 s.day=12;assert.ok(furLook(s).tangle>.6);s.day=13;assert.equal(furLook(s).tangle,1);assert.equal(furLook(s).long,0);s.day=16;assert.ok(furLook(s).long>.4&&!wantsTrim(s));
 brushed(s);assert.equal(furLook(s).tangle,0);s.day=20;assert.equal(furLook(s).long,1);assert.ok(wantsTrim(s));trimmed(s);assert.deepEqual(furLook(s),{long:0,tangle:0});
 assert.ok([1,2].some(neatMorning)&&![1,2].every(neatMorning));assert.ok([1,2,3,4,5,6,7].some(lazyEvening));assert.ok(![1,2,3,4,5,6,7].every(lazyEvening));
 assert.deepEqual(restoreFur({brushed:'x',cut:-3}),{...initialFur(),cut:0});assert.deepEqual(restoreFur(null),initialFur());});

test('she is never ill twice within a few days, never at night, and always gets well by herself',()=>{
 const s=her();s.home.health.last=s.day;assert.equal(catches(s,()=>0),'');
 s.day+=APART+1;s.home.health.sweet=1;s.minute=200;assert.equal(catches(s,()=>0),'','not while the clinic is shut');
 s.minute=600;const got=catches(s,()=>0);assert.equal(got,'tooth');assert.equal(catches(s,()=>0),'','one throw an hour');
 for(const id of Object.keys(ILLS)){fallIll(s,id);assert.ok(!recovers(s));s.day+=PASSES;assert.ok(recovers(s),id);getWell(s);assert.equal(s.home.health.ill,'');}
 fallIll(s,'fever');treat(s);s.day+=1;assert.ok(recovers(s),'sooner after the doctor');getWell(s);
 fallIll(s,'tooth');s.home.health.sweet=1;treat(s);assert.equal(s.home.health.ill,'');assert.equal(s.home.health.sweet,0);});

test('over a year she is ill now and then, not every week',()=>{
 let n=0,seed=7;const random=()=>(seed=(seed*16807)%2147483647)/2147483647,s=her();
 for(let d=1;d<=364;d++)for(let h=0;h<24;h++){s.day=d;s.minute=h*60;if(h===10)tasted(s,'fridge');if(h===12)tasted(s,'sink');if(recovers(s))getWell(s);const id=catches(s,random);if(id)fallIll(s,id);}
 const t=her();seed=11;for(let d=1;d<=364;d++)for(let h=0;h<24;h++){t.day=d;t.minute=h*60;if(recovers(t))getWell(t);const id=catches(t,random);if(id){n++;fallIll(t,id);treat(t);}}
 assert.ok(n>=8&&n<=60,`${n} times in a year`);});

test('sweets add up to a toothache unless she washes',()=>{
 const s=her();for(let i=0;i<9;i++)tasted(s,'fridge');assert.ok(s.home.health.sweet>=.8);for(let i=0;i<9;i++)tasted(s,'sink');assert.equal(s.home.health.sweet,0);});

test('what is saved about her health is checked when it is read back',()=>{
 assert.deepEqual(restoreHealth({ill:'plague',since:3}),initialHealth());const h=restoreHealth({ill:'cold',since:4,treated:5,medicine:true,sweet:9,last:-2});assert.equal(h.ill,'cold');assert.equal(h.sweet,1);assert.equal(h.last,0);assert.ok(h.medicine);
 const home=restoreHome({...initialHome(),fur:{brushed:3,cut:2},health:{ill:'tooth',since:2}});assert.equal(home.fur.brushed,3);assert.equal(home.health.ill,'tooth');});

test('every place next door can be walked to from the house and back',()=>{
 for(const p of [...CARE.rooms.map(r=>({...r.anchor,name:r.name})),{...BISTRO.anchor,name:BISTRO.name}]){assert.ok(walkable(p),p.name);assert.ok(findPath(START,p)?.length,p.name);assert.ok(findPath(p,START)?.length,p.name);assert.equal(roomAt(p),p.name);}
 assert.ok(isOpen(her()));assert.ok(!isOpen(her({minute:1330})));});

test('the bistro serves a dish it can show, and she goes there now and then',()=>{
 for(const m of [...MAINS,...SWEETS])assert.ok(DISH_IDS.includes(m.id),m.id);
 assert.notEqual(tonight(1).main.id,tonight(2).main.id);const evenings=Array.from({length:30},(_,i)=>i+1).filter(d=>treatDay(d,true)).length;assert.ok(evenings>5&&evenings<15);
 const day=Array.from({length:60},(_,i)=>i+1).find(d=>treatDay(d,true)&&!weatherFor(d).rain),s=her({day,minute:1110});assert.ok(serving(s));assert.ok(fancies(s));
 assert.ok(eatOut(s,tonight(day).main.id));assert.equal(s.daily.lastMeal,mealKey(s));assert.ok(!fancies(s),'one supper is enough');
 const t=her({day,minute:1110});t.home.health.ill='cold';assert.ok(!fancies(t),'not when she is ill');assert.ok(!eatOut(t,'nothing'));});

test('washing leaves the bathroom wet and, in time, in need of a scrub',()=>{
 const s=her();splash(s,FIXTURES.find(f=>f.id==='shower'));assert.ok(s.home.mess.water);for(let i=0;i<40;i++)for(const k of Object.keys(BATH))soil(s,k);assert.ok(wantsScrub(s));for(const k of Object.keys(BATH))scrubbed(s,k);assert.ok(!wantsScrub(s));
 assert.ok(!wantsScrub(her({minute:1400})));assert.ok(Object.values(restoreGrime({shower:'x',sink:7})).every(n=>n>=0&&n<=1));assert.ok(!restoreMess({water:'everywhere'})?.water);});

test('nobody comes calling on a day she is ill',()=>{
 const day=Array.from({length:30},(_,i)=>i+1).find(d=>!weatherFor(d).rain),s=her({day,minute:700});assert.ok(mayVisit(s));fallIll(s,'cold');assert.ok(!mayVisit(s));});
