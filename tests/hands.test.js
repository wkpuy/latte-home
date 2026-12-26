import test from 'node:test';
import assert from 'node:assert/strict';
import {createRally,createFootball} from '../park-state.js';
import {COURTS,PITCH} from '../park-data.js';
import {throwDarts,shootCorks,scoopDucks,aimDart,aimCork,aimNet,createBumpers} from '../fair-state.js';
import {ARENA} from '../fair-data.js';
// Somebody watching may take part: what they touch is what she does. Untouched, every game goes on by itself as before.
test('over the net, her next stroke goes where one pointed, and a corner wins more points than the middle',()=>{
 for(const kind of ['tennis','badminton']){const c=COURTS[kind],won={};
  for(const [name,z]of [['corner',c.wide*.9],['middle',0]]){let mine=0,theirs=0;for(let seed=1;seed<9;seed++){const g=createRally(kind,seed,.3);let aimed=0;
   for(let i=0;i<60*30;i++){if(!g.aim&&g.last!==0){const opp=g.players[1];g.touch(c.half*.95,z?(opp.z>0?-z:z):opp.z);assert.ok(g.aim);aimed++;}g.step(1/30);for(const p of g.players)assert.ok(Math.abs(p.x)<c.half*1.5&&Math.abs(p.z)<c.wide*1.6,`${kind} ${p.x} ${p.z}`);}
   assert.ok(aimed>8);mine+=g.score[0];theirs+=g.score[1];}won[name]=mine/(mine+theirs);}
  assert.ok(won.corner>won.middle+.1,JSON.stringify(won));}});
test('a ball that would have passed her can still be reached by pointing at it',()=>{
 let saved=0,passed=0;for(let seed=1;seed<40;seed++){const g=createRally('tennis',seed,0);let was=0;for(let i=0;i<60*30;i++){g.step(1/30);if(g.phase==='fly'&&g.last===1&&g.players[0].till===9&&!was){was=1;const c=COURTS.tennis;let did='';for(let x=-c.half;x<0&&did!=='save';x+=.4)for(let z=-c.wide;z<=c.wide&&did!=='save';z+=.4)did=g.touch(x,z);if(did==='save')saved++;else passed++;}else if(g.phase!=='fly'||g.last===0)was=0;}}
 assert.ok(saved>10,`${saved} of ${saved+passed}`);});
test('on the pitch she goes where the finger is, keeps the ball while she is led, and shoots at the goal one points to',()=>{
 let shots=0,goals=0;for(let seed=1;seed<12;seed++){const g=createFootball(seed),she=g.players.find(p=>p.id==='latte');for(let i=0;i<80*30;i++){
   if(g.owner===she){if(she.x<PITCH.half-2.2)g.touch(PITCH.half-1.5,1.2);else if(g.touch(PITCH.half+.2,PITCH.goal.half*.85,true)==='shoot')shots++;}else if(g.phase==='play')g.touch(g.ball.x,g.ball.z);g.step(1/30);for(const e of g.events.splice(0))if(e.kind==='goal'&&e.who==='latte')goals++;
   assert.ok(Math.abs(she.x)<=PITCH.half&&Math.abs(she.z)<=PITCH.wide);}}
 assert.ok(shots>15&&goals/shots>.4,`${goals} of ${shots}`);
 const g=createFootball(3),she=g.players.find(p=>p.id==='latte');while(g.phase!=='play')g.step(.05);g.touch(-2,-1);for(let i=0;i<120;i++){g.step(.05);}assert.ok(Math.hypot(she.x+2,she.z+1)<.9);g.letGo();for(let i=0;i<60;i++)g.step(.05);assert.equal(g.lead,null);});
test('at the market a touch chooses the balloon, the toy and the duck, and never one that is gone',()=>{
 const a=throwDarts(()=>.5);assert.ok(aimDart(a,0,7,true)&&a.throws[0].balloon===7&&a.throws[0].hit);assert.equal(aimDart(a,1,7,true),false);for(const [k,b]of [[1,8],[2,9]])aimDart(a,k,b,true);assert.ok(a.won&&a.hits>=3);assert.equal(new Set(a.throws.map(t=>t.balloon)).size,5);
 for(let n=0;n<50;n++){const c=shootCorks();assert.ok(aimCork(c,0,3));assert.equal(aimCork(c,1,3),false);const hit=c.shots.filter(q=>q.hit).map(q=>q.at);assert.equal(new Set(hit).size,hit.length);assert.ok(hit.includes(3));}
 const d=scoopDucks();assert.ok(aimNet(d,0,4));assert.equal(new Set(d.ducks).size,3);assert.equal(aimNet(d,1,4),false);});
test('her bumper car goes to the finger, and drives itself when it is lifted',()=>{
 const g=createBumpers(4),c=g.cars[0];for(const to of [{x:2,z:1},{x:-2,z:-1}]){let near=9;c.to=to;for(let i=0;i<300;i++){g.step(.05);near=Math.min(near,Math.hypot(c.x-to.x,c.z-to.z));}assert.ok(near<.7,String(near));}
 c.to=null;let moved=0,x=c.x;for(let i=0;i<200;i++){g.step(.05);moved+=Math.abs(c.x-x);x=c.x;assert.ok(Math.abs(c.x)<ARENA.w/2);}assert.ok(moved>1);});
