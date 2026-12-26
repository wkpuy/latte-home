import test from 'node:test';
import assert from 'node:assert/strict';
import {PAVING,SHOPS,START,findPath,clearLine,walkable} from '../house-layout.js';
import {TOWN_PLACES} from '../town-data.js';
const places=[START,...TOWN_PLACES.map(p=>p.anchor),...SHOPS.map(s=>s.anchor)],on=(x,z)=>PAVING.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d),shop=(x,z)=>SHOPS.find(r=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1);
test('in town she keeps to the paths, and never takes a short cut through a shop',()=>{let all=0,paved=0;
 for(const a of places)for(const b of places){if(a===b)continue;const way=findPath(a,b);assert.ok(way,JSON.stringify([a,b]));const mine=[shop(a.x,a.z),shop(b.x,b.z)];let p=a;
  for(const q of way){assert.ok(walkable(q)&&clearLine(p,q));const l=Math.hypot(q.x-p.x,q.z-p.z),n=Math.ceil(l/.1)||1;for(let i=0;i<n;i++){const x=p.x+(q.x-p.x)*(i+.5)/n,z=p.z+(q.z-p.z)*(i+.5)/n,s=shop(x,z);if(x>-6.2||z<1.5||s&&mine.includes(s))continue;assert.ok(!s,`through ${s?.id}`);all+=l/n;if(on(x,z))paved+=l/n;}p=q;}
  assert.deepEqual({x:way.at(-1).x,z:way.at(-1).z},{x:b.x,z:b.z});}
 assert.ok(paved/all>.85,`only ${Math.round(paved/all*100)}% on the paving`);});
