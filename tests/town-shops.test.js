import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {SHOPS,WEAR,FOOD,CARE,BISTRO,START,walkable,findPath,roomAt,onStreet} from '../house-layout.js';
import {GOODS,HOURS,isGood,owns,takeHome,wantsNew,putOn,wornAt,nameOf,shopOf,shopOpen} from '../shop-goods.js';
import {OUTFITS,SLOTS,PICTURES} from '../outfits.js';
import {ROWS,inTheWay} from '../clear-view.js';
const at=(o={})=>Object.assign(initial(100),{day:9,minute:840},o),back=s=>restore(JSON.stringify(s),100);

test('every shop stands in the town, and she can walk to each of them and home again',()=>{
 assert.equal(SHOPS.length,17);for(const r of SHOPS){assert.ok(onStreet(r.anchor),r.name);assert.ok(walkable(r.anchor),r.name);assert.ok(findPath(START,r.anchor)?.length,r.name);assert.ok(findPath(r.anchor,START)?.length,r.name);assert.equal(roomAt(r.anchor),r.name);assert.ok(r.emoji&&r.action,r.name);}
 for(const r of FOOD.rooms)assert.ok(findPath(START,r.friend)?.length,'the friend’s seat at '+r.name);});

test('everything in the shops can be worn, has a picture, and is sold in one place only',()=>{
 const all=Object.values(GOODS).flat();assert.equal(new Set(all).size,all.length);
 for(const key of all){const [slot,id]=key.split(':');assert.ok(isGood(key));assert.ok(nameOf(key),key);assert.ok(GOODS[shopOf(key)].includes(key));assert.ok(PICTURES.includes(slot==='clothes'?id:key),key);assert.ok((slot==='clothes'?OUTFITS:SLOTS[slot].items).some(o=>o[0]===id),key);}
 assert.deepEqual(Object.keys(GOODS).sort(),[...WEAR.rooms.map(r=>r.id),'ski'].sort());});

test('what she chose is hers for good; what she only tried on is not',()=>{
 for(const key of Object.values(GOODS).flat()){const [slot,id]=key.split(':'),s=at();assert.ok(!owns(s,key),key);putOn(s,slot,id);assert.notEqual(wornAt(back(s),slot),id,key+' was only tried on');
  assert.ok(takeHome(s,key));assert.ok(owns(s,key));assert.ok(!takeHome(s,key),'once is enough');const r=back(s);assert.ok(owns(r,key));assert.equal(wornAt(r,slot),id,key);}
 const s=at({owned:['clothes:nothing','feet:hightops','feet:hightops',7]});assert.deepEqual(back(s).owned,['feet:hightops']);});

test('now and then she wants something new herself, in the afternoon, and never something she has',()=>{
 const s=at({day:12,minute:HOURS[0]+300});let n=0;for(let day=1;day<400;day++){s.day=day;const key=wantsNew(s);if(!key)continue;assert.ok(!owns(s,key));takeHome(s,key);s.lastShopped=day;n++;}
 assert.equal(n,Object.entries(GOODS).filter(([id])=>id!=='ski').flatMap(([,all])=>all).length,'and one day she has all that the town sells');assert.ok(!shopOpen(at({minute:HOURS[1]+1})));assert.ok(!wantsNew(at({minute:HOURS[0]-60})));});

test('a shop steps aside only while its back is between her and the camera',()=>{
 const dresses=WEAR.rooms[0],shoes=ROWS.find(r=>r.room==='shoes'),her={x:dresses.anchor.x,y:.7,z:dresses.anchor.z};
 assert.ok(inTheWay(shoes,her,{x:her.x+2.9,y:3.8,z:her.z+9.6}),'on a phone the camera stands behind the shoe shop');
 assert.ok(!inTheWay(shoes,her,{x:her.x+1,y:1.75,z:her.z+3.3}),'on a tablet it does not');
 assert.ok(!inTheWay(shoes,{...her,z:shoes.z0+2},{x:her.x,y:3,z:her.z+14}),'never the shop she is in');});
