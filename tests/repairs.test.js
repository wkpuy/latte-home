import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {BREAKS,needs,isBroken,breakDown,wearsOut,ring,comes,waited,mend,catchesFire,burnt} from '../repair-state.js';
import {needsToilet} from '../home-life-state.js';
import {FIXTURES,SPOTS,findPath,walkable} from '../house-layout.js';
const HANGS={x:1.5,z:.12},GATE={x:-10.6,z:8.8};   // as in fire-play.js and repair-scene.js, which need a browser

test('whatever breaks stands where both she and the repairer can walk to',()=>{
 for(const [id,b]of Object.entries(BREAKS)){const at=(b.fixture?FIXTURES.find(f=>f.id===id):SPOTS[id]).anchor;assert.ok(findPath(GATE,at),id+' from the lane');assert.ok(findPath({x:-1.1,z:1.55},at),id+' from the living room');}
 assert.ok(walkable(HANGS)&&findPath(FIXTURES.find(f=>f.id==='counter').anchor,HANGS),'the extinguisher');
});
test('one thing at a time, and not two days running',()=>{
 const s=initial(0);s.day=5;assert.ok(breakDown(s,'toilet'));assert.equal(breakDown(s,'fridge'),false);assert.equal(isBroken(s,'toilet'),true);
 assert.equal(wearsOut(s,{id:'fridge'},()=>0),'');assert.equal(mend(s),'toilet');
 assert.equal(wearsOut(s,{id:'fridge'},()=>0),'');s.day=6;assert.equal(wearsOut(s,{id:'fridge'},()=>0),'');s.day=7;assert.equal(wearsOut(s,{id:'fridge'},()=>0),'fridge');
 assert.equal(wearsOut(s,{id:'fridge'},()=>.99),'');
});
test('with one thing broken there is always another way to eat',()=>{
 assert.equal(needs({id:'counter'}),'counter');assert.equal(needs({id:'counter',pickupOnly:true}),'');assert.equal(needs({id:'fridge'}),'fridge');assert.equal(needs({id:'dining'}),'');assert.equal(needs({id:'scrub-toilet'}),'');
});
test('the repairer comes when rung for, by day',()=>{
 const s=initial(0);s.minute=600;assert.equal(ring(s),false);breakDown(s,'washer');assert.equal(comes(s),false);s.minute=640;assert.equal(waited(s),40);
 assert.ok(ring(s));assert.equal(ring(s),false);assert.ok(comes(s));s.minute=1400;assert.equal(comes(s),false);mend(s);s.minute=600;assert.equal(comes(s),false);
});
test('what is broken stays broken over a reload, and nonsense is dropped',()=>{
 const s=initial(0);s.day=3;breakDown(s,'shower');ring(s);s.home.wc=4000;const back=restore(JSON.stringify(s),0);assert.deepEqual(back.home.repair,s.home.repair);assert.equal(back.home.wc,4000);
 for(const repair of [null,7,{broken:'constructor'},{broken:'roof',since:'x',called:1,mended:-3,fire:NaN}]){const r=restore(JSON.stringify({...s,home:{...s.home,repair}}),0).home.repair;assert.deepEqual(r,{broken:'',since:0,called:false,mended:0,fire:0});}
});
test('a fire is rare, never on an empty stomach, and rarer the better she cooks',()=>{
 const s=initial(0);s.day=10;s.food=20;assert.equal(catchesFire(s,()=>0),false);s.food=60;assert.equal(catchesFire(s,()=>0),true);assert.equal(catchesFire(s,()=>.0899),true);s.daily.cookingXP=600;assert.equal(catchesFire(s,()=>.0899),false);
 const had=s.home.provisions;burnt(s);assert.equal(s.home.provisions,had-1);assert.equal(catchesFire(s,()=>0),false);s.day=13;assert.equal(catchesFire(s,()=>0),true);s.home.provisions=0;burnt(s);assert.equal(s.home.provisions,0);
});
test('she goes to the toilet now and then by day',()=>{const s=initial(0);s.day=2;s.minute=600;s.home.wc=2*1440+500;assert.equal(needsToilet(s),false);s.minute=801;assert.equal(needsToilet(s),true);s.minute=1400;assert.equal(needsToilet(s),false);});
