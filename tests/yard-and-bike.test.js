import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,restore} from '../room-state.js';
import {ROWS,PLANTS,PLANT_SPOTS,GROWN,BEDS,tall,weeds,wildness,tended,letGo,freeSpot,setPlant,plantAt,growth,isYoung,yardWish,comesToday,initialYard} from '../yard-state.js';
import {TRIPS,planRide,planWay,rideAt,beside,rideBlock,wantsRide} from '../bike-state.js';
import {BIKE_STAND,BACK_DOOR,GARDEN_SPOTS} from '../grounds.js';
import {MEALS} from '../daily-life-state.js';
import {findPath,walkable,START} from '../house-layout.js';
import {weatherFor} from '../weather-state.js';
const dry=[10,11,12,13,14,15,16,17].find(d=>!weatherFor(d).rain),wet=[1,2,3,4,5,6,7,8,9,10,11,12,13,14].find(d=>weatherFor(d).rain);
const garden=()=>{const s=initial(0);Object.assign(s,{day:dry,minute:600,energy:90,food:90});return s;};

test('left alone the grass grows, and mowing one half leaves the other',()=>{
 const s=garden();assert.equal(tall(s,'front'),0);letGo(s,8);assert.equal(tall(s,'front'),1);assert.equal(weeds(s),1);assert.ok(yardWish(s));
 tended(s,'front');assert.equal(tall(s,'front'),0);assert.equal(tall(s,'back'),1);assert.equal(wildness(s),1);tended(s,'back');tended(s,'weed');assert.equal(wildness(s),0);
});
test('the mower can be pushed along every row, and to where it starts',()=>{
 for(const [part,rows]of Object.entries(ROWS)){assert.ok(findPath(START,{x:rows[0][0],z:rows[0][1]}),part);for(const [x,z]of rows)assert.ok(walkable({x,z}),`${part} ${x},${z}`);const way=planWay(rows.map(([x,z])=>({x,z})),.9);// a corner may be cut by a few millimetres, no more
  assert.ok(way);for(const p of way.samples)assert.ok([[0,0],[.01,0],[-.01,0],[0,.01],[0,-.01]].some(([x,z])=>walkable({x:p.x+x,z:p.z+z})),`${part} ${p.x},${p.z}`);}
});
test('there is a mower behind the house as well, and each lawn can be asked for by itself',async()=>{
 const {readFile}=await import('node:fs/promises'),read=f=>readFile(new URL('../'+f,import.meta.url),'utf8'),play=await read('yard-play.js'),scene=await read('yard-scene.js');for(const part of ['front','back'])assert.ok(play.includes(`mow(true,'','${part}')`),part);assert.ok(/homeAction='garden-tools-back'/.test(scene)&&/'garden-tools-back'\)mow\(/.test(play));
});
test('what she plants has room, can be reached, and is a tree in the end',()=>{
 const s=garden();for(const kind of Object.keys(PLANTS)){const p=setPlant(s,kind);if(!p)continue;assert.ok(isYoung(s,p));assert.equal(growth(s,p),0);const at=plantAt(p);assert.ok(Number.isFinite(at.x+at.z));}
 const n=s.home.yard.plants.length;assert.ok(n>0);const first=s.home.yard.plants[0];s.day+=GROWN;assert.equal(growth(s,first),1);assert.equal(isYoung(s,first),false);
 for(let i=0;i<30;i++)for(const k of Object.keys(PLANTS))setPlant(s,k);assert.equal(s.home.yard.plants.length,PLANT_SPOTS.front.length+PLANT_SPOTS.back.length);for(const k of Object.keys(PLANTS))assert.equal(freeSpot(s,k),-1);
 for(const b of BEDS)assert.ok(findPath(START,b.anchor),b.id);
});
test('the gardener comes by day and in the dry, once called',()=>{
 const s=garden();assert.equal(comesToday(s),false);s.home.yard.called=true;assert.equal(comesToday(s),true);s.minute=1200;assert.equal(comesToday(s),false);s.minute=600;s.day=wet;assert.equal(comesToday(s),false);
});
test('the garden is kept with the rest, and nonsense in a save does no harm',()=>{
 const s=garden();letGo(s,5);setPlant(s,Object.keys(PLANTS)[0]);const back=restore(JSON.stringify(s),0);assert.deepEqual(back.home.yard,s.home.yard);
 for(const yard of [null,3,{front:'x',plants:[{kind:'constructor',spot:0,since:1},{kind:Object.keys(PLANTS)[0],spot:99,since:1},null]}]){const y=restore(JSON.stringify({...s,home:{...s.home,yard}}),0).home.yard;assert.deepEqual(y,initialYard());}
});
test('she can ride round the houses and into town without going through anything, and ends where the bicycle lives',()=>{
 for(const kind of ['around','town']){const ride=planRide(BIKE_STAND,kind);assert.ok(ride,kind);const bad=ride.samples.filter(p=>!walkable(p));assert.equal(bad.length,0,kind+' '+JSON.stringify(bad[0]));const end=rideAt(ride,ride.seconds+5);assert.ok(Math.hypot(end.x-BIKE_STAND.x,end.z-BIKE_STAND.z)<.2);assert.ok(beside(end));for(let i=1;i<ride.samples.length;i++)assert.ok(Math.hypot(ride.samples[i].x-ride.samples[i-1].x,ride.samples[i].z-ride.samples[i-1].z)<.4,kind+' jumps');}
 assert.ok(planRide({x:-16,z:23.5},'home'),'from the middle of town');assert.deepEqual(Object.keys(TRIPS),['around','town','home']);
});
test('no riding in the rain or in the dark',()=>{
 const s=garden();assert.equal(rideBlock(s),'');assert.ok(wantsRide(s,()=>0));s.minute=1380;assert.ok(rideBlock(s));s.minute=600;s.day=wet;assert.ok(rideBlock(s));assert.equal(wantsRide(s,()=>0),'');
});
test('the way to the kitchen garden is open, and there is a dish for what grows in it',()=>{
 assert.ok(findPath(START,{x:(BACK_DOOR.x0+BACK_DOOR.x1)/2,z:-4.7}));assert.ok(findPath(START,GARDEN_SPOTS.fountain.anchor));assert.ok(MEALS.some(m=>Object.keys(m.needs??{}).length>1));assert.ok(MEALS.some(m=>m.fish));
});
