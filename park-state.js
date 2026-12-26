import {COURTS,PITCH} from './park-data.js?v=look39';
import {weatherFor,sunPhase} from './weather-state.js?v=look39';
import {HOMES} from './hood-data.js?v=look39';
import {asleep} from './hood-state.js?v=look39';
import {practised} from './growth-state.js?v=look39';
// The games in the park, played out in numbers: who runs where, where the ball is, who scores. Nothing is drawn here.
export const GAMES={
 tennis:{name:'เทนนิส',action:'ตีเทนนิส',icon:'🎾',seconds:64,energy:-13,joy:15,food:-6},
 badminton:{name:'แบดมินตัน',action:'ตีแบด',icon:'🏸',seconds:58,energy:-11,joy:15,food:-5},
 football:{name:'ฟุตบอล',action:'เตะบอล 3 ต่อ 3',icon:'⚽',seconds:88,energy:-17,joy:20,food:-8},
 running:{name:'วิ่งรอบสนาม',action:'วิ่งรอบสนาม',icon:'🏃',seconds:0,energy:-13,joy:9,food:-6}};
export const LAPS=2,RUN_PACE=2.35;
// Hers first: she and little Keng run, Granny minds the goal. Across from them Phukan and Rin, with old Don in goal.
export const TEAMS=[['yaifai','latte','keng'],['don','phukan','rin']];
export const dice=seed=>{let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export const turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function toward(p,x,z,most){const dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);if(l<1e-4)return 0;const go=Math.min(l,most);p.x+=dx/l*go;p.z+=dz/l*go;return go;}
// ---- two of them over a net. `x` is along the court, she is on the side of -1. A ball is hit, meets the ground once and is
// met again; a shuttlecock never touches it. Every now and then one gets past, and that is a point.
const NET_GAME={tennis:{hit:.60,fly:1.28,arc:.62,bounce:.72,back:[.62,1.04]},badminton:{hit:1.02,fly:1.22,arc:1.0,bounce:0,back:[.42,.88]}};
// How far out from her middle she meets it.
const SIDE={tennis:.56,badminton:.48};
export function createRally(kind,seed=1,skill=0){
 const c=COURTS[kind],g=NET_GAME[kind],r=dice(seed),players=[-1,1].map(side=>({side,x:side*c.half*.78,z:0,want:{x:side*c.half*.78,z:0},yaw:side<0?Math.PI/2:-Math.PI/2,speed:0,since:9,till:9,hand:1,high:g.hit,mood:0}));
 const g0={kind,players,ball:{x:0,y:.6,z:0,seen:true},score:[0,0],phase:'serve',t:0,server:r()<.5?0:1,events:[],shots:0,last:-1,over:false,aim:null,stand:null};
 let from=null,to=null,span=1,missed=false,arc=g.arc,low=1;
 const home=p=>p.side<0&&g0.stand?{...g0.stand}:({x:p.side*c.half*(kind==='tennis'?.86:.66),z:0});
 // the side of her the ball comes on: her right hand is towards +z when she faces east
 const reach=(p,b)=>{const right=-p.side;const hand=kind==='badminton'||(b.z-p.z)*right>-.12?1:-1;return {hand,x:b.x+p.side*.24,z:b.z-right*(hand>0?SIDE[kind]:-.46)};};
 function hit(who){const p=players[who],q=players[1-who];p.rush=0;g0.shots++;g0.last=who;p.since=0;p.till=9;g0.events.push({kind:'hit',who});from={x:g0.ball.x,y:g0.ball.y,z:g0.ball.z};
  const chance=g0.shots<3?0:who===0?.17:Math.max(.10,.27-.15*skill);missed=r()<chance;span=g.fly*(.94+.14*r())*(missed?.86:1);
  let x=q.side*c.half*lerp(g.back[0],g.back[1],r()),z=(r()*2-1)*c.wide*.78;arc=g.arc;
  // told where to put it: far from the other one it is a point, and struck in the right moment it goes faster
  const told=who===0&&g0.aim;if(told){x=clamp(told.x,c.half*.22,c.half*1.02);z=clamp(told.z,-c.wide*.96,c.wide*.96);if(told.smash){span*=.74;arc*=.62;}missed=r()<.04+.62*smooth(Math.hypot(x-q.x,z-q.z),c.wide*.5,c.wide*1.9)+(told.smash?.22:0);g0.aim=null;}
  const far=Math.hypot(x-q.x,z-q.z),most=2.0*(span-.2);if(!missed&&!told&&far>most){const k=most/far;x=q.x+(x-q.x)*k;z=q.z+(z-q.z)*k;}
  if(missed&&!told)z=(q.z>0?-1:1)*c.wide*(.66+.25*r());
  to={x,y:missed?.03:g.hit*(.94+.12*r()),z};const w=reach(q,to);q.hand=w.hand;q.high=to.y;if(missed){q.want={x:lerp(q.x,w.x,.62),z:lerp(q.z,w.z,.55)};}else q.want={x:w.x,z:w.z};const h=home(p);p.want={x:h.x,z:h.z+to.z*.15};g0.phase='fly';g0.t=0;}
 function fly(k){const b=g0.ball,h0=from.y,h1=to.y;
  if(kind==='badminton'){const go=1-Math.pow(1-k,1.75);b.x=lerp(from.x,to.x,go);b.z=lerp(from.z,to.z,go);b.y=lerp(h0,h1,k)+4*arc*k*(1-k)*low;return;}
  b.x=lerp(from.x,to.x,k);b.z=lerp(from.z,to.z,k);const u=k/g.bounce;if(u<1)b.y=lerp(h0,.035,u)+4*arc*u*(1-u);else{const w=(k-g.bounce)/(1-g.bounce);b.y=lerp(.035,missed?.38:h1,w)+4*.12*w*(1-w);}}
 function point(){const won=g0.last;g0.score[won]++;g0.phase='point';g0.t=0;g0.server=won;g0.events.push({kind:'point',who:won});players[won].mood=1;players[1-won].mood=-1;}
 function step(dt){
  g0.t+=dt;low+=((missed?.8:1)-low)*Math.min(1,dt*5);for(const p of players){p.since+=dt;const go=toward(p,p.want.x,p.want.z,(p.rush?3.7:2.45)*dt);p.speed+=(go/Math.max(dt,1e-4)-p.speed)*Math.min(1,dt*9);}
  if(g0.phase==='serve'){const p=players[g0.server],right=-p.side;for(const q of players){q.want=home(q);q.mood=0;}p.hand=1;const up=smooth(g0.t,.75,1.15);g0.ball.x=p.x-p.side*.22;g0.ball.z=p.z+right*lerp(.12,SIDE[kind],up);g0.ball.y=lerp(.52,g.hit,up)+(kind==='tennis'?.30*Math.sin(Math.PI*smooth(g0.t,.7,1.35)):0);p.till=1.35-g0.t;if(g0.t>=1.35&&!g0.over&&players.every(q=>Math.hypot(q.x-q.want.x,q.z-q.want.z)<.35)){g0.shots=0;hit(g0.server);}else if(g0.t>1.3)g0.t=Math.min(g0.t,1.34);}
  else if(g0.phase==='fly'){const k=Math.min(1,g0.t/span),q=players[1-g0.last];fly(k);q.till=missed?9:span-g0.t;if(k===1){if(missed)point();else hit(1-g0.last);}}
  else if(g0.phase==='point'){const b=g0.ball,on=Math.max(0,1-g0.t/1.3);if(kind==='tennis'){b.x+=players[1-g0.last].side*1.5*on*dt;b.y=.035+Math.abs(Math.sin(g0.t*5))*.22*on;}else b.y=Math.max(.03,b.y-dt*2);for(const q of players)q.want={x:q.x,z:q.z};b.seen=g0.t<1.9;if(g0.t>2.3){b.seen=true;g0.phase='serve';g0.t=0;}}
  if(g0.over){players.forEach(p=>{p.want={x:p.side*.62,z:.05};p.mood=0;});g0.ball.seen=false;}
 }
 // A touch: over the net it says where the next one goes; on her own side, where she stands, or how she still gets to one that would have passed her.
 function point_(x,z){if(g0.over)return '';const p=players[0];
  if(x>0){g0.aim={x,z,smash:g0.phase==='fly'&&g0.last===1&&p.till<.45};return 'aim';}
  if(g0.phase==='fly'&&g0.last===1&&missed&&Math.hypot(x-to.x,z-to.z)<1.1){const left=span-g0.t,y=g.hit,w=reach(p,{...to,y});if(Math.hypot(w.x-p.x,w.z-p.z)<3.5*left){missed=false;to.y=y;p.hand=w.hand;p.high=y;p.want={x:w.x,z:w.z};p.rush=1;return 'save';}}
  g0.stand={x:clamp(x,-c.half,-c.half*.25),z:clamp(z,-c.wide*.8,c.wide*.8)};if(g0.last===0||g0.phase!=='fly')p.want={...g0.stand};return 'stand';}
 return Object.assign(g0,{step,touch:point_,end(){g0.over=true;g0.phase='serve';g0.t=0;}});
}
// ---- three against three. Somebody has the ball, runs with it, passes or shoots; the others make room or get in the way;
// whoever minds a goal stays in it and throws the ball out again.
const FAST=1.95,SLOW=1.5,ROOM=.86;
export function createFootball(seed=1){
 const r=dice(seed),{half,wide,goal}=PITCH,dir=t=>t?-1:1;
 const players=TEAMS.flatMap((ids,team)=>ids.map((id,role)=>({id,team,role,keeper:role===0,x:0,z:0,yaw:team?-Math.PI/2:Math.PI/2,speed:0,since:9,dive:0,diving:0,holds:false,mood:0,safe:0,put:{x:0,z:0}})));
 const g={players,ball:{x:0,y:.13,z:0,roll:0},score:[0,0],phase:'kickoff',t:0,owner:null,events:[],over:false,lead:null,led:0},b=g.ball,she=players.find(p=>p.id==='latte');let flight=null,decide=0,first=r()<.5?0:1,taker=null;
 const spot=p=>p.keeper?{x:-dir(p.team)*(half-.28),z:0}:p.role===1?{x:-dir(p.team)*(p.team===first?.32:1.25),z:p.team===first?0:-.7}:{x:-dir(p.team)*1.9,z:1.25*(p.team?-1:1)};
 for(const p of players)Object.assign(p,spot(p));
 const mates=p=>players.filter(q=>q.team===p.team&&q!==p),field=p=>players.filter(q=>q.team===p.team&&!q.keeper);
 function kickoff(team){first=team;g.phase='kickoff';g.t=0;g.owner=null;flight=null;for(const p of players){p.mood=0;p.holds=false;p.diving=0;}}
 function kick(p,x,z,y,pace,kind,who=null){p.since=0;p.holds=false;p.safe=0;flight={kind,from:{x:b.x,y:b.y,z:b.z},to:{x,y,z},t:0,span:Math.max(.35,Math.hypot(x-b.x,z-b.z)/pace),by:p,who,tried:new Set()};g.owner=null;g.events.push({kind,who:p.id});}
 function pass(p){const options=mates(p).filter(q=>!q.keeper);const q=options.sort((a,c)=>(c.x-a.x)*dir(p.team)+(r()-.5)*2.5)[0];if(!q)return;const x=clamp(q.x+dir(p.team)*.7,-half+.6,half-.6),z=clamp(q.z+(r()-.5)*.5,-wide+.35,wide-.35);kick(p,x,z,.13,4.3,'pass',q);}
 function shoot(p,at=null){kick(p,dir(p.team)*(half+.22),at===null?(r()*2-1)*goal.half*.82:clamp(at,-goal.half*.88,goal.half*.88),.14+r()*.55,6.2,'shot');flight.save=r()<(at===null?.52:clamp(.70-.55*Math.abs(at)/goal.half+.05*Math.max(0,Math.hypot(half-p.x,p.z)-2.4),.12,.9));const k=players.find(q=>q.keeper&&q.team!==p.team);k.dive=flight.to.z;k.diving=.001;}
 function own(p){g.owner=p;flight=null;decide=.8+r()*1.3;p.safe=1.1;if(p.keeper){p.holds=true;decide=1.3;}}
 function step(dt){
  g.t+=dt;if(g.lead&&(g.led-=dt)<=0)g.lead=null;for(const p of players){p.since+=dt;p.safe=Math.max(0,p.safe-dt);if(p.diving)p.diving+=dt;}
  const before=players.map(p=>({x:p.x,z:p.z}));
  if(g.phase==='kickoff'){for(const p of players){const s=spot(p);toward(p,s.x,s.z,FAST*dt);}taker=field(players.find(p=>p.team===first))[0]??players.find(p=>p.team===first&&p.role===1);const k=smooth(g.t,0,.5);b.x*=1-k;b.z*=1-k;b.y=lerp(b.y,.13,k);
   if(g.t>1.4&&!g.over&&players.every(p=>{const s=spot(p);return Math.hypot(p.x-s.x,p.z-s.z)<.2;})){g.phase='play';own(taker);g.events.push({kind:'whistle',who:taker.id});}}
  else if(g.phase==='goal'){for(const p of players)if(p.mood>0&&!p.keeper)toward(p,g.scorer.x+(p===g.scorer?0:.62),g.scorer.z,SLOW*dt);b.y=Math.max(.13,b.y-dt*1.4);if(g.t>3)kickoff(1-g.scorer.team);}
  else{
   const o=g.owner;
   if(o){decide-=dt;const d=dir(o.team);
    if(o.keeper){b.x=o.x+d*.26;b.z=o.z;b.y=.55;if(decide<=0){const q=field(o)[Math.floor(r()*2)];kick(o,q.x+d*.4,q.z,.13,4,'throw',q);}}
    else{const gx=d*(half-1.0),wz=Math.sin(g.t*1.1+o.role)*wide*.5;if(o===she&&g.lead){toward(o,g.lead.x,g.lead.z,FAST*.95*dt);decide=Math.max(decide,.35);}else toward(o,gx,wz,SLOW*dt);const near=Math.hypot(d*half-o.x,o.z);b.x=lerp(b.x,o.x+Math.sin(o.yaw)*(.30+.07*Math.sin(g.t*8)),Math.min(1,dt*14));b.z=lerp(b.z,o.z+Math.cos(o.yaw)*(.30+.07*Math.sin(g.t*8)),Math.min(1,dt*14));b.y=.13;
     if(decide<=0){if(near<half*.92&&r()<.72)shoot(o);else if(near<1.6)shoot(o);else pass(o);}
     else for(const q of players)if(g.owner===o&&q.team!==o.team&&!q.keeper&&!o.safe&&Math.hypot(q.x-b.x,q.z-b.z)<.72&&r()<dt*(q===she&&g.lead?3.4:o===she&&g.lead?.6:1.5)){own(q);g.events.push({kind:'steal',who:q.id});}}}
   else if(flight){const f=flight;f.t+=dt;const k=Math.min(1,f.t/f.span);b.x=lerp(f.from.x,f.to.x,k);b.z=lerp(f.from.z,f.to.z,k);b.y=lerp(f.from.y,f.to.y,k)+(f.kind==='throw'?2.2*k*(1-k):f.kind==='shot'?.5*k*(1-k):.12*k*(1-k));
    if(f.kind!=='shot')for(const q of players)if(flight===f&&q.team!==f.by.team&&!q.keeper&&k>.25&&k<.9&&b.y<.45&&!f.tried.has(q)&&Math.hypot(q.x-b.x,q.z-b.z)<.36){f.tried.add(q);if(r()<.34){own(q);g.events.push({kind:'steal',who:q.id});}}
    if(flight===f&&f.kind==='shot'){const k0=players.find(q=>q.keeper&&q.team!==f.by.team);if(f.save&&k>.86){own(k0);g.events.push({kind:'save',who:k0.id});}else if(k===1){g.score[f.by.team]++;g.scorer=f.by;g.phase='goal';g.t=0;flight=null;for(const p of players)p.mood=p.team===f.by.team?1:-1;g.events.push({kind:'goal',who:f.by.id});}}
    else if(flight===f&&k===1){if(Math.hypot(f.who.x-b.x,f.who.z-b.z)<.55)own(f.who);else if(f.t>f.span+1.2)own(players.filter(q=>!q.keeper).sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z))[0]);}}
   // everybody without it
   for(const p of players){if(p===g.owner||g.phase!=='play')continue;const d=dir(p.team);
    if(p.keeper){const x=-d*(half-.28),diving=p.diving>0&&p.diving<.9;if(p.diving>=1.2)p.diving=0;toward(p,x,diving?p.dive*.8:clamp(b.z*.45,-goal.half*.7,goal.half*.7),(diving?2.6:1.2)*dt);continue;}
    if(p===she&&g.lead){toward(p,g.lead.x,g.lead.z,FAST*1.1*dt);continue;}
    if(flight?.who===p){toward(p,flight.to.x,flight.to.z,FAST*1.1*dt);continue;}
    const team=(g.owner??flight?.by)?.team;let x,z;
    if(team===p.team){p.wing=p.wing&&Math.abs(b.z)<.9?p.wing:b.z>0?-1:1;x=clamp(b.x+d*(1.9+.5*Math.sin(g.t*.7+p.role)),-half+1,half-1.2);z=clamp(p.wing*wide*.72+.35*Math.sin(g.t*.9+p.role),-wide+.35,wide-.35);}
    else{const closer=field(p).every(q=>q===p||Math.hypot(q.x-b.x,q.z-b.z)>=Math.hypot(p.x-b.x,p.z-b.z)-.02);if(closer){x=b.x-d*.30;z=b.z;}else{const q=players.find(o=>o.team!==p.team&&!o.keeper&&o!==g.owner);x=lerp(q?q.x:b.x,-d*half,.32);z=(q?q.z:b.z)*.72;}}
    toward(p,x,z,(team===p.team?SLOW:FAST*.86)*dt);}
  }
  // nobody stands in anybody else
  for(const p of players)for(const q of players)if(p!==q&&!p.keeper){const dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz);if(l<ROOM){const push=Math.min(ROOM-l,3*dt)*(q.keeper?1:.6);p.x+=(l>.01?dx/l:p.role>1?1:-1)*push;p.z+=(l>.01?dz/l:0)*push;}}
  players.forEach((p,i)=>{if(!p.keeper){p.x=clamp(p.x,-half+.25,half-.25);p.z=clamp(p.z,-wide+.12,wide-.12);}const vx=p.x-before[i].x,vz=p.z-before[i].z,v=Math.hypot(vx,vz)/Math.max(dt,1e-4);p.speed+=(v-p.speed)*Math.min(1,dt*8);const want=p.speed>.45&&!p.keeper&&v>.2?Math.atan2(vx,vz):Math.atan2(b.x-p.x,b.z-p.z);p.yaw+=turned(p.yaw,want)*Math.min(1,dt*(p.keeper?6:7));});
  b.roll+=dt*(g.owner?g.owner.speed:flight?5:0)*6;
  if(g.over)for(const p of players)p.mood=1;
 }
 // A finger on the pitch leads her there, with the ball if she has it; on the far goal it is a shot, on her team-mate a pass.
 function touch(x,z,first=false){if(g.over)return '';if(first&&g.phase==='play'&&g.owner===she){if(x>half-.55&&Math.abs(z)<goal.half+.4){g.lead=null;shoot(she,z);return 'shoot';}const q=field(she).find(q=>q!==she&&Math.hypot(q.x-x,q.z-z)<.6);if(q){g.lead=null;pass(she);return 'pass';}}g.lead={x:clamp(x,-half+.3,half-.5),z:clamp(z,-wide+.2,wide-.2)};g.led=1e9;return 'lead';}
 return Object.assign(g,{step,touch,letGo(){if(g.lead)g.led=2.2;},end(){g.over=true;g.lead=null;kickoff(first);for(const p of players)p.mood=1;}});
}
// ---- when, and with whom
export function parkBlock(s){return weatherFor(s.day).rain?'ฝนตก สนามลื่น ไว้ฟ้าใสค่อยไปเล่นนะ':sunPhase(s.minute,s.day).daylight<.25?'มืดแล้ว มองไม่เห็นลูก ไว้พรุ่งนี้นะ':s.energy<20?'เหนื่อยจัง ขอพักก่อนค่อยเล่นนะ':'';}
export const awake=s=>HOMES.filter(h=>!asleep(h.id,s.minute));
export const skillFor=(s,id)=>1-Math.exp(-practised(s,id)/8);
export const PARK_LINES={
 yaifai:{come:'รอยายด้วยนะลูก',win:'เก่งมากลูก!',lose:'โอ๊ย ยายวิ่งไม่ทัน',end:'สนุกดี ยายหายปวดขาเลย'},
 phukan:{come:'ไปสิ! กำลังอยากขยับตัวพอดี',win:'ลูกนี้สวยเหมือนภาพวาดเลย',lose:'อุ๊ย พลาดไปนิดเดียว',end:'พรุ่งนี้มาแก้มือนะ'},
 keng:{come:'เก่งไปด้วย! เก่งไปด้วย!',win:'เย้! เก่งทำได้แล้ว!',lose:'ไม่นับ ๆ เอาใหม่!',end:'อีกตานึงนะพี่ลาเต้!'},
 rin:{come:'ไปจ้ะ ขอผูกโบก่อนนะ',win:'จังหวะนี้พอดีเป๊ะเลย',lose:'แหม ลูกนี้แรงจัง',end:'เหนื่อยแต่สนุกจังเลย'},
 don:{come:'ไปสิ ลุงยังไหวอยู่นะ',win:'ฮ่า ๆ ลุงยังไม่แก่!',lose:'ลูกนี้ยกให้เลย',end:'กลับไปดื่มน้ำเยอะ ๆ นะ'}};
// On a fine morning or late in the afternoon, once a day at most, and another game than last time.
export function wantsPark(s,random=Math.random){const h=s.minute/60;if(parkBlock(s)||h<7.5||h>17.6||h>11&&h<15||s.energy<50||s.food<42||s.home.health?.ill||s.living.memories.some(e=>e.kind==='park'&&e.day===s.day)||random()>.3)return '';
 const last=s.living.memories.filter(e=>e.kind==='park').at(-1)?.ref,all=Object.keys(GAMES).filter(id=>id!==last&&(id!=='football'||awake(s).length===5&&s.energy>58)&&(id==='running'||awake(s).length));return all[Math.floor(random()*all.length)]??'';}
