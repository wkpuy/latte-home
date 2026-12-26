import {test} from 'node:test';
import assert from 'node:assert/strict';
import {START,FIXTURES,ROOMS,findPath,walkable,clearLine,roomOf} from '../house-layout.js';
import {initial,restore} from '../room-state.js';
import {DINING} from '../daily-life-scene.js';
import {HOBBIES} from '../living-state.js';
import {MESSES,CHORES,RACK,PRINTS,wantsChore,spill,cleaned,footprint,messes,mishap,landing,standBy,rows,alongPrints,along,wayLength} from '../mess-state.js';
const fresh=more=>Object.assign(initial(100),{food:80,energy:80,...more}),always=()=>0,never=()=>.999;

test('broom, mop and vacuum cleaner can be fetched from anywhere she may be',()=>{
 for(const p of [START,DINING,...FIXTURES.map(f=>f.anchor)]){assert(findPath(p,RACK.anchor));assert(findPath(RACK.anchor,p));}
 for(const id of Object.keys(CHORES))assert(HOBBIES.some(h=>h.id===id),id+' is something she thinks of herself');
});
test('she does the floor of every room without walking through the furniture',()=>{
 for(const c of Object.values(CHORES))for(const room of c.rooms){const way=rows(RACK.anchor,room);assert(way,room);assert(wayLength(way)>1.5,room+' '+wayLength(way));
  way.forEach((p,i)=>{assert(walkable(p),room);if(i)assert(clearLine(way[i-1],p),room+' '+i);});
  assert(way.filter(p=>roomOf(p)?.id===room).length>=2,room);}
});
test('what she lets go of lands on the floor, where she can get at it',()=>{
 for(const from of [START,DINING,...FIXTURES.filter(f=>['sink','counter'].includes(f.id)).map(f=>f.anchor)]){const at=landing(from);assert(roomOf(at)!==undefined);assert(standBy(from,at),JSON.stringify(from));}
});
test('accidents are few: one of a kind a day, fewer with practice, none while starving',()=>{
 for(const kind of ['drop','boil','plate','crumbs','mud']){assert(mishap(fresh(),kind,always),kind);assert(!mishap(fresh(),kind,never),kind);}
 const s=fresh();s.living.memories.push({kind:'mishap',ref:'plate',day:s.day,text:'x'});assert(!mishap(s,'plate',always));s.day++;assert(mishap(s,'plate',always));
 assert(!mishap(fresh({food:20}),'drop',always),'her last plate is safe');
 const old=fresh();old.daily.cookingXP=300;assert(mishap(fresh(),'drop',()=>.15));assert(!mishap(old,'drop',()=>.15));
 const lying=fresh();spill(lying,'shards',{x:0,z:0});assert(!mishap(lying,'drop',always),'not while the last one is lying there');
});
test('two floors a day, never the same one twice, and none in the dark',()=>{
 const s=fresh({minute:600});assert(Object.keys(CHORES).every(id=>wantsChore(s,id)));s.home.chores.mop=s.day;assert(!wantsChore(s,'mop'));assert(wantsChore(s,'sweep'));s.home.chores.sweep=s.day;assert(!wantsChore(s,'vacuum'));
 assert.deepEqual(restore(JSON.stringify(s),s.last).home.chores,s.home.chores);s.day++;assert(wantsChore(s,'mop'));s.minute=1200;assert(!wantsChore(s,'mop'));
});
test('a mess lies there until it is cleaned, broken pieces first, and survives closing the game',()=>{
 const s=fresh();s.living.tidiness=80;spill(s,'food',{x:1,z:1,color:'#c98f48'});spill(s,'shards',{x:1,z:1});assert(!spill(s,'food',{x:2,z:2}));assert.equal(messes(s)[0],'shards');assert(s.living.tidiness<80);
 for(let i=0;i<PRINTS+5;i++)footprint(s,{x:-.2-i*.05,z:2.4},0);assert.equal(s.home.mess.paws.points.length,PRINTS);
 assert.deepEqual(restore(JSON.stringify(s),s.last).home.mess,s.home.mess);
 for(const kind of messes(s)){assert(cleaned(s,kind));assert(!cleaned(s,kind));}assert.deepEqual(messes(s),[]);assert.equal(Object.keys(MESSES).length,6);
});
test('a damaged save cannot leave a mess where nobody can clean it',()=>{
 const s=fresh();s.home.mess={shards:{x:99,z:0},food:{x:'1',z:1},crumbs:{x:1,z:1,color:'red;'},paws:{points:[[0,2],[NaN,1,1],[0,2.4,1]]},junk:{x:1,z:1}};
 const m=restore(JSON.stringify(s),s.last).home.mess;assert.deepEqual(Object.keys(m).sort(),['crumbs','paws']);assert.equal(m.crumbs.color,undefined);assert.deepEqual(m.paws.points,[[0,2.4,1]]);
 for(const bad of [null,[],'x',7]){s.home.mess=bad;assert.deepEqual(restore(JSON.stringify(s),s.last).home.mess,{});}
});
test('she follows her own footprints and comes to the end of them',()=>{
 const points=Array.from({length:10},(_,i)=>[-.2-i*.17,2.45,0]),way=alongPrints(RACK.anchor,points);assert(way);const all=wayLength(way);assert(all>1.2);
 let last=-1;for(let d=0;d<=all;d+=.1){const p=along(way,d),gone=Math.hypot(p.x-way[0].x,p.z-way[0].z);assert(gone>=last-1e-9);last=gone;assert(walkable(p));}
 assert(along(way,all+1).end);assert(!along(way,all*.5).end);assert.equal(alongPrints(START,[[99,99,0]]),null);
});
