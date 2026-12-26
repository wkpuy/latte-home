import {test} from 'node:test';
import assert from 'node:assert/strict';
import {POOL,START,FIXTURES,CORNER,SPOTS,findPath,walkable} from '../house-layout.js';
import {initial,restore} from '../room-state.js';
import {weatherFor,seasonIndex} from '../weather-state.js';
import {swimAt,SWIM,STAND,MIDDLE,WATER,wantsSwim,swimBlock} from '../pool-state.js';
import {festivalOn,greeting,giftDay,festiveWish} from '../festival-state.js';
import {outfitFor,freshOutfit,extrasFor,wearing,NIGHT} from '../dress-sense.js';
import {visitPlan,mayVisit,DOOR} from '../visit-state.js';
import {MOMENTS,KEEP,A_DAY,wanted,addPicture,restoreAlbum,saveAlbum} from '../album-state.js';
const day=more=>Object.assign(initial(100),{food:80,energy:80,hygiene:80,social:80,joy:80,minute:720},more);
const find=ok=>{for(let d=1;d<200;d++)if(ok(d))return d;throw Error('no such day');};
const dry=find(d=>!weatherFor(d).rain&&seasonIndex(d)===1),wet=find(d=>weatherFor(d).rain);
const inside={anchor:{x:-3.7,z:1.4}},garden={anchor:{x:0,z:5.2}};

test('she can walk to the pool and back, and never into the water by the way',()=>{
 for(const from of [START,...FIXTURES.map(f=>f.anchor)]){assert(findPath(from,POOL.anchor));assert(findPath(POOL.anchor,from));}
 for(let x=POOL.x0+.05;x<POOL.x1;x+=.2)for(let z=POOL.z0+.05;z<POOL.z1;z+=.2)assert(!walkable({x,z}),`${x},${z}`);
});
test('a swim is one unbroken way that keeps inside the pool and ends where it began',()=>{
 let was=swimAt(0);assert.deepEqual([was.x,was.z],[POOL.anchor.x,POOL.anchor.z]);
 for(let t=.05;t<=SWIM;t+=.05){const p=swimAt(t),turn=Math.abs(Math.atan2(Math.sin(p.yaw-was.yaw),Math.cos(p.yaw-was.yaw)));
  assert(Math.hypot(p.x-was.x,p.y-was.y,p.z-was.z)<.13,`a jump at ${t.toFixed(2)}`);assert(turn<.35,`a jerk at ${t.toFixed(2)}`);assert(Math.abs(p.tilt-was.tilt)<.12);assert(Math.hypot(p.ring.x-was.ring.x,p.ring.z-was.ring.z)<.13);
  assert(p.x>POOL.x0+.4&&p.x<POOL.x1-.4&&p.z<POOL.z1-.4&&p.z>=POOL.anchor.z-1e-9,`${t}`);assert(p.y>=STAND+MIDDLE-1e-9&&p.y<=MIDDLE+1e-9);if(p.stage==='float')assert(p.y>WATER);was=p;}
 assert(Math.hypot(was.x-POOL.anchor.x,was.z-POOL.anchor.z)<1e-6);
});
test('nobody swims in the rain, twice a day, or tired',()=>{
 const sure=()=>0;assert(swimBlock({day:wet}));assert(!wantsSwim(day({day:wet}),sure));const s=day({day:dry});assert(wantsSwim(s,sure));assert(!wantsSwim(day({day:dry,energy:30}),sure));assert(!wantsSwim(day({day:dry,minute:1320}),sure));
 s.living.memories.push({kind:'play',ref:'swim',day:dry});assert(!wantsSwim(s,sure));
});
test('the house is dressed for a feast by the real calendar, over the end of the year too',()=>{
 for(const [m,d,want]of [[11,30,''],[12,1,'christmas'],[12,24,'christmas'],[12,26,'christmas'],[12,27,'newyear'],[12,31,'newyear'],[1,1,'newyear'],[1,5,'newyear'],[1,6,''],[4,10,''],[4,11,'songkran'],[4,17,'songkran'],[4,18,''],[7,1,'']])assert.equal(festivalOn(new Date(2026,m-1,d,12)),want,`${d}/${m}`);
 assert(greeting(new Date(2026,11,25)).includes('คริสต์มาส'));assert.equal(greeting(new Date(2026,11,24)),'');assert(giftDay(new Date(2026,11,25)));assert(!giftDay(new Date(2026,11,24)));
});
test('what she does for a feast happens once a day, at its hour, and not in the rain',()=>{
 const eve=new Date(2026,11,24),s=day({day:dry,minute:1140});assert.equal(festiveWish(s,'christmas',eve).id,'tree');assert.equal(festiveWish(s,'christmas',new Date(2026,11,25)).id,'gift');s.living.memories.push({kind:'festival',ref:'tree',day:dry});assert.equal(festiveWish(s,'christmas',eve),null);
 assert.equal(festiveWish(day({day:dry,minute:720}),'newyear'),null);assert.equal(festiveWish(day({day:dry,minute:1200}),'newyear').id,'sparkler');assert.equal(festiveWish(day({day:dry,minute:780}),'songkran').id,'splash');assert.equal(festiveWish(day({day:wet,minute:780}),'songkran'),null);assert.equal(festiveWish(s,''),null);
});
test('the outfit chosen for her stays hers all day, and comes back after what needed another',()=>{
 const s=day({day:dry,clothes:'sailor'});for(const id of ['hobby-read','cook','bed','move-clap'])assert([undefined,'sailor'].includes(outfitFor(s,{id,...inside})),id);
 assert.equal(outfitFor(s,{id:'swim',...garden}),'swim');s.wearing='swim';assert.equal(wearing(s),'swim');assert.equal(outfitFor(s,{id:'hobby-read',...inside}),'sailor');s.wearing='';
 assert(NIGHT.includes(outfitFor(s,{id:'bed',...inside},true)));assert.equal(outfitFor(Object.assign(s,{day:wet}),{id:'garden',...garden}),wet%2?'pinkrain':'raincoat');assert.equal(outfitFor(Object.assign(day({clothes:'pinkrain'}),{day:wet+1-wet%2}),{id:'swim',...garden}),'coral');assert.equal(outfitFor(day({clothes:'coral'}),{id:'swim',...garden}),'coral','what was chosen will do');assert.equal(outfitFor(day({clothes:'sport'}),{id:'move-run',...garden}),'sport');
 assert.equal(outfitFor(day({clothes:'none'}),{id:'swim',...garden}),undefined,'ไม่ใส่ก็คือไม่ใส่');assert.equal(freshOutfit(day({clothes:'none',minute:1200})),'');assert.equal(freshOutfit(day({clothes:'sailor'})),'');
 const dressed=day({clothes:'sailor',hat:'straw'});dressed.wear={ears:'pink',neck:'scarf',face:'round',bag:'satchel'};assert.deepEqual(extrasFor(dressed,{bathing:true}),{});assert.equal(extrasFor(dressed,{seated:true}).bag,'none');assert.equal(extrasFor(dressed,{asleep:true}).hat,'none');assert.equal(extrasFor(dressed,{asleep:true}).ears,'pink');
});
test('what she has changed into is kept in a save, and nonsense is not',()=>{
 const s=day({clothes:'sailor',wearing:'sporty',last:100});assert.equal(restore(JSON.stringify(s),100).wearing,'sporty');for(const bad of ['nope',3,null,{}])assert.equal(restore(JSON.stringify({...s,wearing:bad}),100).wearing,'');
});
test('a visit goes from the door to the door, over floor that can be walked',()=>{
 for(const festival of ['','christmas','newyear','songkran'])for(const fish of [false,true]){const s=day();if(fish)s.living.aquarium.goldfish=1;const plan=visitPlan(s,festival);assert.equal(plan[0].id,'greet');assert.equal(plan.at(-1).id,'bye');assert.equal(plan.some(p=>p.id==='tank'),fish);assert(plan.length>=4);
  let her=START,friend=DOOR;for(const step of plan){assert(walkable(step.her),step.id+' her');assert(findPath(her,step.her),step.id);assert(findPath(friend,step.friend),step.id+' friend');assert(Math.hypot(step.her.x-step.friend.x,step.her.z-step.friend.z)>.6,step.id);her=step.her;friend=step.friend;}}
 assert(!mayVisit(day({day:wet})));assert(!mayVisit(day({day:dry,minute:1200})));assert(mayVisit(day({day:dry})));
});
test('her corner by the door leaves the way through the house open',()=>{for(const f of FIXTURES)assert(findPath({x:CORNER.x-.82,z:CORNER.z+.42},f.anchor),f.id);assert(findPath(SPOTS.wardrobe.anchor,POOL.anchor));});
test('her picture book keeps to its size, and prefers what is rare',()=>{
 const pic=(ref,d)=>({ref,day:d,image:'data:image/jpeg;base64,AAAA',text:'x',date:'2026-12-24'});let album=[];assert.equal(wanted(album,'nothing',1),null);
 const plain=MOMENTS.filter(m=>!/^(company|festive|stay)-|^fair-krathong$/.test(m.id));for(const m of plain.slice(0,A_DAY)){assert(wanted(album,m.id,1));album.push(pic(m.id,1));}assert.equal(wanted(album,plain[A_DAY].id,1),null);assert(wanted(album,'festive-gift',1));assert.equal(wanted(album,plain[0].id,2),null,'not the same again tomorrow');
 for(let i=0;i<KEEP*2;i++)addPicture(album,pic('swim',i));assert.equal(album.length,KEEP);
});
test('a spoilt or strange picture book is mended, and a full browser drops the oldest first',()=>{
 const good={ref:'swim',day:3,image:'data:image/jpeg;base64,AAAA',text:'ok',date:'2026-12-24'};
 assert.deepEqual(restoreAlbum('{'),[]);assert.deepEqual(restoreAlbum(null),[]);assert.deepEqual(restoreAlbum('{"a":1}'),[]);
 assert.deepEqual(restoreAlbum(JSON.stringify([good,null,{...good,image:'https://x.test/a.jpg'},{...good,image:'data:image/jpeg;base64,"><script>'},{...good,ref:'none'},{...good,day:'3'},{...good,date:'today'}])),[good]);
 const album=Array.from({length:12},(_,i)=>({...good,day:i}));let kept='';assert(saveAlbum(album,{setItem(_,v){if(JSON.parse(v).length>5)throw Error('full');kept=v;}}));const left=JSON.parse(kept);assert(left.length<=5&&left.length>0);assert.equal(left.at(-1).day,11);
});
