// The page was closed by an iPhone in the middle of play (the owner, 2026-12-27): it held 3.2 GB while it opened and up to
// 2.8 GB later. Corners were kept six times over, and the customers' ways through the town made rubbish by the megabyte.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import * as T from 'three';
import {joined,weld} from '../slim.js';
import {createWalk} from '../walk-map.js';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const corners=g=>{const o=[];const n=g.index?g.index.count:g.attributes.position.count;for(let i=0;i<n;i++){const k=g.index?g.index.getX(i):i;o.push(['position','normal','uv'].flatMap(a=>g.attributes[a]?Array.from({length:g.attributes[a].itemSize},(_,c)=>+g.attributes[a].getComponent(k,c).toFixed(5)+0):[]).join());}return o;};
test('a welded shape draws the very same triangles from far fewer corners',()=>{
 const loose=new T.SphereGeometry(1,24,16).toNonIndexed(),g=weld(loose);assert.ok(g.index);assert.ok(g.attributes.position.count<loose.attributes.position.count/4);assert.deepEqual(corners(g),corners(loose));
 const own=new T.BoxGeometry(1,1,1);assert.equal(weld(own),own);const groups=new T.BoxGeometry(1,1,1).toNonIndexed();groups.addGroup(0,6,1);assert.deepEqual(weld(groups).groups.map(q=>[q.start,q.count]),groups.groups.map(q=>[q.start,q.count]));});
test('shapes are joined where they stand, whether they come with an index or not, and unlike ones are not',()=>{
 const m=new T.Matrix4().makeRotationY(.7).setPosition(3,1,-2),a=new T.SphereGeometry(.5,12,8),b=new T.BoxGeometry(1,2,1).toNonIndexed(),names=['position','normal','uv'],g=joined([{g:a,m},{g:b,m:new T.Matrix4()}],names);
 assert.deepEqual(corners(g),[...corners(a.clone().applyMatrix4(m)),...corners(b)]);assert.ok(g.index instanceof T.BufferAttribute&&g.attributes.position.count<a.toNonIndexed().attributes.position.count);b.deleteAttribute('uv');assert.equal(joined([{g:a,m},{g:b,m}],names),null);});
test('a way is found round a wall and the same one every time, though the paper is used again',()=>{
 const w=createWalk({grounds:[[-5,5,-5,5]],things:[[-.2,.2,-5,3]],x0:-5,z0:-5,nx:41,nz:41}),a={x:-3,z:-3},b={x:3,z:-3},one=w.findPath(a,b);assert.ok(one.length>1&&one.every(p=>w.walkable(p)));w.findPath(b,{x:0,z:4});assert.deepEqual(w.findPath(a,b),one);assert.equal(w.findPath(a,{x:0,z:0}),null);});
test('nothing is taken apart into loose triangles before it is joined, and the search for a way keeps no lists',async()=>{
 const rooms=await read('rooms.js'),bake=rooms.slice(rooms.indexOf('export function bake('),rooms.indexOf('export function bakeColours')+1500);assert.ok(!bake.includes('toNonIndexed'));assert.match(bake,/joined\(/);const walk=await read('walk-map.js');assert.ok(!/new Map\(\[\[/.test(walk));assert.ok(!/new Set\(/.test(walk));
 for(const f of (await readdir(new URL('..',import.meta.url))).filter(f=>f.endsWith('.js')))for(const l of (await read(f)).split('\n'))if(/pictureOf\(/.test(l)&&!/^(picture|puffs|latte-world-shape)\.js$/.test(f))assert.fail(f+' keeps its canvas');});
