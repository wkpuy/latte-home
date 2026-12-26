import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {initial,restore} from '../room-state.js';
import {SHOPS,findPath,walkable,roomAt} from '../house-layout.js';
import {CROSS,LAWN,LAWN_SPOTS,MART,MART_SPOTS,ROUND_FIRE,SPA_SPOTS,STEPS,TABLE,inQuarter,nearCross} from '../quarter-data.js';
import {COOK_SECONDS,EAT_SECONDS,PARTIES,SKEWERS,TALK,comers,fireBlock,lawnOpen,nameOf,partyFor,wantsBarbecue} from '../barbecue-state.js';
import {CLERKS,MART_FOOD,SERVICES,clerkNow,fillLarder,spaBlock,spaOpen,wantsMart,wantsSpa} from '../quarter-state.js';
import {createTraffic} from '../transit-state.js';
import {besideCar,initialCar,restoreCar} from '../transit-state.js';
import {BAYS,ROAD,offRoad} from '../road-data.js';
import {weatherFor} from '../weather-state.js';
import {MOMENTS} from '../album-state.js';
import {outfitFor} from '../dress-sense.js';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const dry=(from=3)=>{let d=from;while(weatherFor(d).rain||weatherFor(d-1).rain)d++;return d;},wet=()=>{let d=3;while(!weatherFor(d).rain)d++;return d;};
const at=(more={})=>Object.assign(initial(100),{day:dry(),minute:1020,energy:80,food:60,joy:80},more);
const from={home:{x:0,z:8.1},town:{x:-20,z:8.5},hood:{x:5,z:-12}};
test('everything in the new quarter can be walked to from the house, from the town and from the neighbours, and back',()=>{
 const spots=[...[LAWN_SPOTS,MART_SPOTS,SPA_SPOTS].flatMap(l=>Object.values(l).map(p=>p.anchor)),...ROUND_FIRE,...STEPS];assert.ok(spots.length>20);
 for(const p of spots){assert.ok(walkable(p),JSON.stringify(p));for(const [n,a]of Object.entries(from))assert.ok(findPath(a,p)&&findPath(p,a),n+JSON.stringify(p));}});
test('nobody walks over the road but on the white bars',()=>{
 for(const a of Object.values(from)){let p=a,bars=false;for(const q of findPath(a,LAWN_SPOTS.grill.anchor)){const n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.1);for(let i=0;i<=n;i++){const c={x:p.x+(q.x-p.x)*i/n,z:p.z+(q.z-p.z)*i/n};if(c.x>-5.9&&c.x<-3.4&&c.z>21.5){assert.ok(c.z>=CROSS.z0-.01&&c.z<=CROSS.z1+.01,JSON.stringify(c));bars=true;}}p=q;}assert.ok(bars);}});
test('whoever drives stops before the bars while somebody is on them, and goes on afterwards',()=>{
 const cars=()=>{const t=createTraffic();return t;};const t=cars();let over=0;const u=c=>c.u,L=()=>t.cars.filter(c=>!c.coast&&!c.parked);
 for(let i=0;i<4000;i++)t.step(.05,{});const before=new Map(L().map(c=>[c.id,u(c)]));
 for(let i=0;i<1600;i++){const was=new Map(L().map(c=>[c.id,u(c)]));t.step(.05,{crossing:i>200});if(i>240)for(const c of L()){const a=was.get(c.id);if(a!==undefined&&a<CROSS.u-.9&&u(c)>=CROSS.u-.9&&u(c)-a<3)over++;}}
 assert.equal(over,0);assert.ok(before.size>0);const held=new Map(L().map(c=>[c.id,u(c)]));let passed=0;for(let i=0;i<4000;i++){const was=new Map(L().map(c=>[c.id,u(c)]));t.step(.05,{});for(const c of L()){const a=was.get(c.id);if(a!==undefined&&a<CROSS.u&&u(c)>=CROSS.u&&u(c)-a<3)passed++;}}assert.ok(held.size>0&&passed>0,'traffic goes on');assert.ok(nearCross({x:-4.6,z:26.5})&&!nearCross({x:-4.6,z:20}));});
test('the quarter has its own names, and the row of shops in the town is as long as it was',()=>{
 assert.equal(roomAt(MART_SPOTS.till.anchor),MART.name);assert.equal(roomAt(SPA_SPOTS.sauna.anchor),'ซาวน่าไม้สน');assert.equal(roomAt(LAWN_SPOTS.grill.anchor),LAWN.name);assert.ok(inQuarter(TABLE)&&!inQuarter(from.home));assert.equal(SHOPS.length,17);});
test('a fire is lit on dry days between nine and half past ten, and friends come who are awake',()=>{
 assert.equal(fireBlock(at()),'');assert.ok(fireBlock(at({day:wet()})));assert.ok(fireBlock(at({minute:300})));assert.ok(!lawnOpen(at({minute:1400})));
 for(const p of PARTIES){assert.ok(p.ids.length>=2&&p.ids.length<=3,p.name);for(const id of p.ids){assert.ok(nameOf(id)&&nameOf(id)!==id,id);assert.equal(TALK[id]?.length,2,id);}assert.ok(comers(at(),p.ids).length>1,p.name);}assert.ok(partyFor(at(),()=>.4).length>1);
 assert.equal(SKEWERS.length,6);assert.equal(TABLE.seats.length,STEPS.length);assert.ok(ROUND_FIRE.length>=3&&STEPS.length>=4);assert.ok(COOK_SECONDS<90&&EAT_SECONDS<90);});
test('the shop never closes: one of the two is always behind the counter',()=>{
 const seen=new Set();for(let m=0;m<1440;m+=10){const id=clerkNow({minute:m});assert.ok(CLERKS[id]);seen.add(id);}assert.equal(seen.size,2);
 const s=at();s.home.provisions=97;for(const k of Object.keys(s.ingredients))s.ingredients[k]=0;fillLarder(s);assert.equal(s.home.provisions,100);assert.ok(Object.values(s.ingredients).every(n=>n>=4));});
test('the house of wellness keeps hours, and is no place for one who is ill or worn out',()=>{
 assert.ok(spaOpen({minute:600})&&!spaOpen({minute:1300}));for(const f of SERVICES){assert.equal(spaBlock(at({minute:700}),f.id),'');assert.ok(spaBlock(at({minute:200}),f.id));}assert.ok(spaBlock(at({minute:700,energy:9}),'pilates'));assert.equal(spaBlock(at({minute:700,energy:9}),'massage'),'');});
test('she goes to each of them of her own accord, but not every day',()=>{
 let seed=7;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;},count={bbq:0,mart:0,late:0,spa:0},kinds=new Set(),days=120,s=at();
 for(let d=0;d<days;d++){s.day=5+d;for(let m=480;m<1410;m+=5){s.minute=m;s.food=45+25*Math.sin(m/90);s.energy=85-m/28;const note=ref=>s.living.memories.push({kind:'x',ref,day:s.day,minute:m,text:''});if(m%35===0&&wantsBarbecue(s,random)){count.bbq++;note('barbecue');}if(m%40===0){const id=wantsMart(s,random);if(id){assert.ok(MART_FOOD.some(f=>f.id===id));count[m>1290?'late':'mart']++;note('mart');}}if(m%45===0){const id=wantsSpa(s,random);if(id){assert.ok(SERVICES.some(f=>f.id===id));kinds.add(id);count.spa++;note('spa');}}}}
 assert.ok(count.bbq>=5&&count.bbq<=days/4,JSON.stringify(count));assert.ok(count.mart>=8&&count.mart<=days/2,JSON.stringify(count));assert.ok(count.late>=1&&count.late<=days/3,JSON.stringify(count));assert.ok(count.spa>=8&&count.spa<=days/3,JSON.stringify(count));assert.ok(kinds.size>=3,[...kinds].join());});
test('each has a look that exists, a feeling after it and a hint when pointed at',async()=>{
 const [moods,hints,looks,sound]=await Promise.all(['everyday-moods.js','living-camera.js','neighbor-models.js','living-audio.js'].map(read));for(const id of ['bbq-eat','mart-eat','spa-massage','spa-sauna','spa-ice','spa-pilates'])assert.ok(moods.includes(`'${id}':`),id);for(const id of ['bbq-cook','bbq-eat','mart-eat','spa-ice'])assert.ok(MOMENTS.some(m=>m.id===id),id);
 for(const id of ['bbq-grill','bbq-table','bbq-cooler','bbq-keeper','mart-counter','mart-clerk','mart-fridge','mart-shelf','mart-bar','mart-chest','spa-yoga','spa-pilates','spa-massage','spa-sauna','spa-ice','spa-change','ride-mine','fruit-basket'])assert.ok(hints.includes(`'${id}':`),id);for(const id of ['than','waew','muen','lom','im','nao'])assert.ok(looks.includes(` ${id}:{kind:`),id);for(const id of ['sizzle','clink','chime','beep'])assert.ok(sound.includes(`${id}:()=>`),id);});
test('she is not sent home to change for what the house of wellness lends her',async()=>{
 const s=at({minute:700});assert.equal(outfitFor(s,{id:'spa-sauna',anchor:SPA_SPOTS.sauna.anchor})??s.clothes,s.clothes);const m=await read('spa-play.js');assert.match(m,/swimwear\(s\)/);assert.match(m,/changed:true,dressed\(\)/);const h=await read('home-game.js');assert.match(h,/spa\.changeFirst\(spec,manual\)/);});
test('nothing of it is lost or invented when the game is opened again',()=>{const s=at();s.living.memories.push({kind:'spa',ref:'spa',day:s.day,minute:600,text:'x'});assert.deepEqual(restore(JSON.stringify(s),100).living.memories,s.living.memories);});
test('her own car stands off the road wherever it is left, and she can get in beside it',()=>{
 for(const [id,b]of Object.entries(BAYS)){assert.ok(offRoad(b.x,b.z)>=ROAD.wide/2+.6,id);assert.ok(walkable(besideCar(id)),id);assert.ok(findPath(from.home,besideCar(id)),id);assert.deepEqual(restoreCar({at:id,colour:'rose'}),{at:id,colour:'rose'});}
 for(const bad of [null,7,{at:'moon',colour:'<b>'},{at:{},colour:3}])assert.deepEqual(restoreCar(bad),initialCar());for(const id of ['sea','camp','ski','fair','orchard'])assert.equal(restoreCar({at:id}).at,id);
 const t=createTraffic();t.park(t.mine,'home');const round=t.cars.filter(c=>c!==t.mine).map(c=>({c,u:c.u,far:0}));for(let i=0;i<6000;i++){t.step(.05,{});for(const r of round){const d=r.c.u-r.u;r.far+=d<-1?0:Math.max(0,d);r.u=r.c.u;}}assert.ok(t.mine.parked);for(const r of round)assert.ok(r.far>60,`${r.c.id} gets past it ${r.far}`);});
test('what is asked for one after another at one place is done there before she goes off',async()=>{const h=await read('home-game.js');assert.match(h,/next\.again\?next\.again\(\):start\(next,true\)/);const t=await read('transit-play.js');assert.match(t,/again:\(\)=>go\(kind,to/);});
