import test from 'node:test';
import assert from 'node:assert/strict';
import {MOVES,DRILLS,drillAt,ballAt,moveSpot,TOUCH,RUG,GREEN,SQUARE} from '../moves-state.js';
import {walkable,findPath} from '../house-layout.js';
import {TOWN,TOWN_PLACES,TOWN_HOUSES,TOWER,inTown} from '../town-data.js';
import {weatherFor} from '../weather-state.js';

const dryDay=[...Array(60).keys()].find(d=>!weatherFor(d).rain),wetDay=[...Array(400).keys()].find(d=>weatherFor(d).rain);

test('every place she plays in is one she can stand in and walk to',()=>{
 for(const p of [RUG,GREEN,SQUARE]){assert.ok(walkable(p),JSON.stringify(p));assert.ok(findPath({x:-1.1,z:1.55},p),JSON.stringify(p));}
});
test('she plays outside when it is dry and light, indoors when it is not, and on the square in town',()=>{
 const hula=MOVES.find(m=>m.id==='hula'),at=(day,minute,position)=>moveSpot({day,minute,position},hula);
 assert.deepEqual(at(dryDay,720,{x:0,z:0}),GREEN);assert.deepEqual(at(dryDay,720,{x:-20,z:9}),SQUARE);
 assert.deepEqual(at(dryDay,1380,{x:0,z:0}),RUG);assert.notEqual(wetDay,undefined);assert.deepEqual(at(wetDay,720,{x:0,z:0}),RUG);
});
test('clapping needs no room: she does it where she is',()=>{
 assert.deepEqual(moveSpot({day:dryDay,minute:720,position:{x:1,z:2}},MOVES[0]),{x:1,z:2});
});
test('her exercises go through every drill, and the ball goes foot, foot, foot, head',()=>{
 assert.deepEqual([...new Set([...Array(160).keys()].map(i=>drillAt(i/10,16)))],DRILLS);
 assert.deepEqual([0,1,2,3,4].map(i=>ballAt((i+.5)*TOUCH).from),['R','L','R','head','R']);
 for(let t=0;t<14;t+=.07){const b=ballAt(t);assert.ok(b.k>=0&&b.k<=1);}
});
test('nothing in town stands in front of her house',()=>{
 for(const p of [...TOWN_PLACES,...TOWN_HOUSES,TOWER]){assert.ok(inTown(p)&&p.x+p.w/2<=-10,`${p.id??'หอนาฬิกา'} ต้องไม่บังบ้าน`);}
 assert.ok(findPath({x:0,z:5},TOWN.entrance));
});
