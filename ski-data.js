import {createWalk} from './walk-map.js?v=look41';
// The ski resort, reached by taxi like the sea, the market and the mountain. There is snow all the year round. Numbers only,
// in metres from the middle of it: x to the right, z from the top of the slope (minus) to the road (plus).
export const SKI={x:1000,z:0,name:'ภูหิมะขนปุย'};
export const atSki=p=>p.x>SKI.x-150;
export const skiPoint=(x,z)=>({x:SKI.x+x,z:SKI.z+z});
export const SKI_STOP={id:'ski',name:'ภูหิมะขนปุย',go:'ไปสกีรีสอร์ท',icon:'🎿',at:skiPoint(.1,9.1),sign:skiPoint(-.9,9.42)};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
// ---- the lie of the land
export const FOOT=-6,STEEP=.40,TOP=-57.4,PITCH=Math.atan(STEEP);
const up=d=>d<=0?0:d<8?STEEP*d*d/16:d<46?STEEP*(d-4):d<54?STEEP*(42+(d-46)-(d-46)**2/16):STEEP*46;
export const LANES={tray:{x:-8.0,half:.95},tube:{x:-12.4,half:1.0}},BELT={x:-10.2,z0:-5.4,z1:-30.2},LANE_TOP=-29.6,LANE_END=-4.1;
// a jump of packed snow in the middle of the run
export const KICK={z0:-28,z1:-24.8,high:.72,half:1.3};
export const kickAt=(x,z)=>Math.abs(x)<KICK.half&&z>=KICK.z0&&z<=KICK.z1?KICK.high*((z-KICK.z0)/(KICK.z1-KICK.z0))**1.5:0;
export function hillAt(x,z){let y=-.05+up(FOOT-z-22*ease(x,11.5,17));for(const l of Object.values(LANES))y+=.40*Math.exp(-(((Math.abs(x-l.x)-l.half)/.24)**2))*ease(-z,5.2,6.6)*(1-ease(-z,30.2,31.2));
 // the field of the snowmobiles goes gently up and down
 y+=.34*(Math.sin(x*.78+.4)*Math.sin(z*.62+1.1)+.4)*ease(x,15,18)*(1-ease(x,33,37))*ease(-z,-2,3)*(1-ease(-z,19,23));return y;}
// how steep it is at one spot, down towards the road
export const pitchAt=(x,z)=>Math.atan((hillAt(x,z-.25)-hillAt(x,z+.25))/.5);
// ---- the gondola: a wheel at the foot and one at the top, and eight cabins that never stop, only go slowly past the platforms
export const LIFT={x:7.6,r:.85,foot:-4.6,top:-61.5,slow:1.2,cabins:8,round:48,platform:7,on:3.5,off:30.2,home:.7,hang:2.25,seat:.34};
const BEND=Math.PI*LIFT.r,SLOW=BEND+LIFT.slow*2,LONG=LIFT.foot-LIFT.top-LIFT.slow*2,UP=LIFT.round/2-LIFT.platform,LEVEL=SLOW/LIFT.platform*UP/LONG;
export const floorAt=z=>{const q=clamp((LIFT.foot-LIFT.slow-z)/LONG);return hillAt(LIFT.x,z)+.12+2.5*(1-(2*q-1)**4);};
// Where a cabin is `t` seconds after it came in at the foot; `out` is which way its door looks.
export function cabinAt(t){t=((t%LIFT.round)+LIFT.round)%LIFT.round;const top=t>=LIFT.round/2,u=top?t-LIFT.round/2:t,H=Math.PI/2;let x,z,out;
 if(u<LIFT.platform){const s=u/LIFT.platform*SLOW;if(s<LIFT.slow){x=-LIFT.r;z=s-LIFT.slow;out=-H;}else if(s<LIFT.slow+BEND){const a=(s-LIFT.slow)/LIFT.r-H;x=Math.sin(a)*LIFT.r;z=Math.cos(a)*LIFT.r;out=a;}else{x=LIFT.r;z=LIFT.slow+BEND-s;out=H;}}
 else{const k=(u-LIFT.platform)/UP,e=k*k*(3-2*k);x=LIFT.r;z=-LIFT.slow-LONG*(LEVEL*k+(1-LEVEL)*e);out=H;}
 const at=top?LIFT.top-z:LIFT.foot+z;return {x:LIFT.x+(top?-x:x),z:at,y:floorAt(at),out:top?out+Math.PI:out};}
// ---- what stands at the foot
export const SHOP={x:-10.3,z:2.7,w:4.8,d:2.9},LODGE={x:10.5,z:3.5,w:5.0,d:3.0},HUT={x:4.5,z:.35},TABLE={x:4.7,z:2.75,w:1.7,d:.66,high:.42,seat:.26,back:.62},SIGN={x:-4.5,z:3.0},SNOWMAN={x:-1.6,z:2.5},ANGEL={x:1.7,z:6.0},RACK={x:4.6,z:-3.7},SLEDS={x:-6.1,z:-3.9},PARK={x:12.0,z:-3.0},BED={x:LODGE.x-1.45,z:LODGE.z-.32},HEARTH={x:LODGE.x+1.05,z:LODGE.z-1.22};
export const SKI_ROOFS=[SHOP,LODGE].map(r=>({x0:SKI.x+r.x-r.w/2,x1:SKI.x+r.x+r.w/2,z0:SKI.z+r.z-r.d/2,z1:SKI.z+r.z+r.d/2}));
export const SHOP_ROOM={id:'ski',name:'ร้านอุ่นนุ่ม',x:SKI.x+SHOP.x,z:SKI.z+SHOP.z,anchor:skiPoint(SHOP.x+.65,SHOP.z+.62),look:skiPoint(SHOP.x+.9,SHOP.z+4)};
export const SKI_SPOTS={
 ski:{anchor:skiPoint(RACK.x,RACK.z+1.0),look:skiPoint(RACK.x,RACK.z)},board:{anchor:skiPoint(RACK.x,RACK.z+1.0),look:skiPoint(RACK.x,RACK.z)},gondola:{anchor:skiPoint(LIFT.x-1.2,-2.1),look:skiPoint(LIFT.x,LIFT.foot)},mobile:{anchor:skiPoint(PARK.x-.1,PARK.z+1.15),look:skiPoint(PARK.x,PARK.z)},
 tray:{anchor:skiPoint(SLEDS.x,SLEDS.z+.95),look:skiPoint(SLEDS.x,SLEDS.z)},tube:{anchor:skiPoint(SLEDS.x,SLEDS.z+.95),look:skiPoint(SLEDS.x,SLEDS.z)},snowman:{anchor:skiPoint(SNOWMAN.x-1.4,SNOWMAN.z+1.7),look:skiPoint(SNOWMAN.x,SNOWMAN.z)},angel:{anchor:skiPoint(ANGEL.x,ANGEL.z+1.0),look:skiPoint(ANGEL.x,ANGEL.z+4)},
 photo:{anchor:skiPoint(SIGN.x+1.35,SIGN.z+.20),look:skiPoint(SIGN.x+1.35,SIGN.z+6)},eat:{anchor:skiPoint(TABLE.x-1.45,TABLE.z-TABLE.back),look:skiPoint(TABLE.x,TABLE.z+3)},warm:{anchor:skiPoint(HEARTH.x-.95,HEARTH.z+1.75),look:skiPoint(HEARTH.x,HEARTH.z)},sleep:{anchor:skiPoint(BED.x+1.05,BED.z+1.15),look:skiPoint(BED.x,BED.z+4)},shop:{anchor:{...SHOP_ROOM.anchor},look:{...SHOP_ROOM.look}}};
// ---- the way of the snowmobiles, round their own field and back to where they are kept
const WAY=[[PARK.x,PARK.z],[16.2,-1.7],[23,-.6],[30.5,-2.6],[33.6,-9],[30.2,-15.2],[25.4,-14.6],[21.6,-17.6],[16.4,-15.4],[13.6,-10],[12.3,-6.2]];
const point=u=>{const n=WAY.length,i=Math.floor(u),t=u-i,p=k=>WAY[((i+k)%n+n)%n],[a,b,c,d]=[p(-1),p(0),p(1),p(2)];return [0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));};
const STEPS=440,table=[0],pts=Array.from({length:STEPS+1},(_,i)=>point(i/STEPS*WAY.length));for(let i=1;i<=STEPS;i++)table.push(table[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
export const LAP=table[STEPS];
export function lapAt(m){m=((m%LAP)+LAP)%LAP;let a=0,b=STEPS;while(b-a>1){const c=(a+b)>>1;if(table[c]<=m)a=c;else b=c;}const k=(m-table[a])/(table[b]-table[a]||1),x=pts[a][0]+(pts[b][0]-pts[a][0])*k,z=pts[a][1]+(pts[b][1]-pts[a][1])*k;return {x,z,y:hillAt(x,z),yaw:Math.atan2(pts[b][0]-pts[a][0],pts[b][1]-pts[a][1])};}
const box=(x,z,w,d)=>[SKI.x+x-w/2,SKI.x+x+w/2,SKI.z+z-d/2,SKI.z+z+d/2],walls=r=>[box(r.x,r.z-r.d/2,r.w,.2),box(r.x-r.w/2,r.z-.1,.16,r.d-.2),box(r.x+r.w/2,r.z-.1,.16,r.d-.2)];
const base=createWalk({grounds:[[SKI.x-13.4,SKI.x+13.4,SKI.z-5.6,SKI.z+9.65]],x0:SKI.x-13.4,z0:SKI.z-5.6,nx:109,nz:62,
 things:[...walls(SHOP),...walls(LODGE),box(SHOP.x,SHOP.z-1.0,4.6,.9),box(SHOP.x-1.55,SHOP.z+.35,1.0,.6),box(BED.x,BED.z,1.35,1.95),box(HEARTH.x,HEARTH.z,1.5,.7),box(HUT.x,HUT.z,2.7,1.7),box(TABLE.x,TABLE.z-.1,TABLE.w+.5,1.5),box(SIGN.x,SIGN.z,1.9,.3),box(SNOWMAN.x,SNOWMAN.z,.9,.9),box(RACK.x,RACK.z,1.8,.5),box(SLEDS.x,SLEDS.z,1.5,.7),box(PARK.x,PARK.z,1.7,.8),box(LIFT.x,LIFT.foot-.2,3.6,2.9),box(-.9,9.42,.1,.1)]});
export const skiWalkable=base.walkable,skiPath=base.findPath,skiLine=base.clearLine;
