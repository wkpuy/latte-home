import test from 'node:test';
import assert from 'node:assert/strict';
import {PARK,COURTS,PITCH,PARK_SPOTS,BENCH_SPOTS,trackAt,lap,courtAt} from '../park-data.js';
import {GAMES,TEAMS,createRally,createFootball,parkBlock,wantsPark} from '../park-state.js';
import {FILMS,HOURS,SHOW,playing,showing,feelAt,seenFilm,wantsCinema} from '../cinema-state.js';
import {ROUND,ROAD,STOPS,RING,ringAt,offRoad,nearestStop} from '../road-data.js';
import {createTraffic,rideRefusal,ridesFrom,wantsRide} from '../transit-state.js';
import {CINEMA,START,SHOPS,findPath,walkable} from '../house-layout.js';
import {TABLE_TALK} from '../eatery-state.js';
import {initial} from '../room-state.js';

const fresh=(minute=960,more={})=>{const s=initial();Object.assign(s,{minute,energy:90,food:90,joy:80},more);return s;};
const reach=p=>{assert.ok(walkable(p),JSON.stringify(p));assert.ok(findPath(START,p),`no way to ${JSON.stringify(p)}`);assert.ok(findPath(p,START));};

test('every court, bench, stop and the cinema can be walked to, and back home',()=>{
 for(const p of [...Object.values(PARK_SPOTS),...BENCH_SPOTS.map(b=>b.anchor),...STOPS.map(p=>p.at),CINEMA.anchor,CINEMA.aisle,CINEMA.queue,CINEMA.friend])reach(p);
 for(let u=0;u<lap(0);u+=.5)assert.ok(walkable(trackAt(u,0)),`track at ${u}`);
 for(const [id,c]of Object.entries({...COURTS,football:PITCH}))assert.equal(courtAt(c),id);
 assert.ok(SHOPS.some(r=>r.id==='cinema')&&CINEMA.z0>PARK.z1);
});

test('football is three a side, one of them in goal, and nobody runs off the pitch',()=>{
 assert.deepEqual(TEAMS.map(t=>t.length),[3,3]);assert.equal(new Set(TEAMS.flat()).size,6);assert.ok(TEAMS.flat().includes('latte'));
 let goals=0;for(let seed=1;seed<7;seed++){const g=createFootball(seed);for(const team of [0,1])assert.equal(g.players.filter(p=>p.team===team&&p.keeper).length,1);
  let worst=0;for(let i=0;i<80*30;i++){g.step(1/30);for(const p of g.players)worst=Math.max(worst,Math.abs(p.x)-PITCH.half,Math.abs(p.z)-PITCH.wide);}assert.ok(worst<.45,`out by ${worst}`);goals+=g.score[0]+g.score[1];}
 assert.ok(goals>=6&&goals<60,`${goals} goals in six games`);
});

test('a rally goes to and fro over the net, each stays on their own side, and somebody scores',()=>{
 for(const kind of ['tennis','badminton'])for(let seed=1;seed<6;seed++){const g=createRally(kind,seed,.6);let hits=0;for(let i=0;i<55*30;i++){g.step(1/30);assert.ok(g.players[0].x<0&&g.players[1].x>0);hits+=g.events.splice(0).filter(e=>e.kind==='hit').length;}assert.ok(hits>12,`${kind}: ${hits}`);assert.ok(g.score[0]+g.score[1]>0);}
});

test('nobody is asked out to play in the rain or in the night, and it is not every day',()=>{
 assert.ok(parkBlock(fresh(1420)));assert.equal(wantsPark(fresh(1420),()=>0),'');
 let days=0;const s=fresh();for(let d=1;d<=60;d++){s.day=d;s.living.memories=[];if(wantsPark(s))days++;}assert.ok(days<60);
 for(const g of Object.values(GAMES))assert.ok(g.name&&g.action&&g.icon&&g.energy<0);
});

test('a film is on from late morning till night, another one each day, and it moves her while it runs',()=>{
 assert.equal(new Set([1,2,3,4,5].map(d=>playing(d).id)).size,5);assert.ok(!showing(fresh(HOURS[0]-1))&&showing(fresh(HOURS[0]))&&!showing(fresh(HOURS[1])));
 for(const f of FILMS){assert.equal(f.feel.length,5);assert.ok(f.feel.every(([t],i)=>t<SHOW&&(!i||t>f.feel[i-1][0])));assert.equal(feelAt(f,SHOW),f.feel[4]);assert.equal(feelAt(f,0),f.feel[0]);assert.equal(f.after.length,2);}
 const s=fresh(1100);seenFilm(s,FILMS[0],'ไมโล');assert.match(s.living.memories.at(-1).text,/เป็ดน้อย.*ไมโล/);assert.equal(wantsCinema(s,true,()=>0),false,'not again the next day');
 for(const id of ['milo','poppy'])assert.ok(TABLE_TALK[id].cinema);
});

test('the road is one closed ring that keeps clear of every wall and every place one walks to',()=>{
 for(let u=0;u<ROUND;u+=1){const a=ringAt(u),b=ringAt(u+.5);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.56);assert.ok(offRoad(a.x,a.z)<.05);}
 assert.ok(RING.every(p=>Number.isFinite(p.x+p.z)));for(const r of SHOPS)for(const x of [r.x0,r.x1])for(const z of [r.z0,r.z1])assert.ok(offRoad(x,z)>ROAD.wide/2+.3,r.id);
 for(const p of STOPS){const l=offRoad(p.at.x,p.at.z);assert.ok(l>ROAD.wide/2&&l<ROAD.wide/2+1.2,`${p.id} ${l}`);const q=ringAt(p.u,ROAD.near);assert.ok(Math.hypot(q.x-p.at.x,q.z-p.at.z)<Math.hypot(ringAt(p.u,-ROAD.near).x-p.at.x,ringAt(p.u,-ROAD.near).z-p.at.z),'one waits on the side they drive on');assert.equal(nearestStop(p.at).id,p.id);}
});

test('the bus calls at every stop, nothing runs into anything, and a taxi that is waved for comes',()=>{
 const t=createTraffic(),called=new Set(),apart=(a,b)=>{const l=((b.u-a.u)%ROUND+ROUND)%ROUND;return Math.min(l,ROUND-l)-(a.length+b.length)/2;};
 for(let i=0;i<20*240;i++){t.step(.05);for(const p of STOPS)if(t.at(t.bus(),p.id))called.add(p.id);for(const a of t.cars)for(const b of t.cars)if(a!==b&&Math.abs(a.side-b.side)<.9)assert.ok(apart(a,b)>.2,`${a.id} ${b.id} ${apart(a,b)}`);}
 assert.equal(called.size,4);
 for(const from of STOPS)for(const to of STOPS){if(from===to)continue;const c=t.hail(from.id);assert.equal(c.kind,'taxi');let n=0;while(!t.at(c,from.id)&&n++<20*60)t.step(.05);assert.ok(n<20*45,`waited ${n/20}s at ${from.id}`);t.hold(c,true);for(let i=0;i<40;i++)t.step(.05);assert.ok(t.at(c,from.id),'it waits while she gets in');t.board(c,to.id);n=0;while(!t.at(c,to.id)&&n++<20*90)t.step(.05);assert.ok(n<20*60,`${from.id}-${to.id} ${n/20}s`);t.leave(c);t.step(.05);}
});

test('late at night there is no bus, and she does not ride every day',()=>{
 assert.ok(rideRefusal(fresh(1425)));assert.equal(rideRefusal(fresh(600)),'');const s=fresh(700);assert.ok(wantsRide(s,()=>0));s.living.memories.push({day:s.day,minute:600,kind:'trip',text:'',ref:'ride'});assert.equal(wantsRide(s,()=>0),'');
});
test('every place she can be driven to has its name on the button, and the sea is one of them',()=>{
 for(const kind of ['taxi','bus'])for(const from of ['home','town','park','cinema','sea']){const all=ridesFrom(kind,from);assert.ok(all.length>=3);
  for(const r of all){assert.ok(r.id,`${kind} from ${from} has a ride that goes nowhere`);assert.match(r.label??'',/[ก-๙]{3}/);}assert.ok(!all.some(r=>r.id===from));
  assert.equal(all.some(r=>r.id==='sea'),kind==='taxi'&&from!=='sea');}
});
