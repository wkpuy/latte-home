import {createWalk} from './walk-map.js?v=look42';
// The camping ground on the mountain, reached by taxi like the sea and the market, but one stays there for the night. Numbers
// only, given in metres from the middle of it: x to the right, z from the edge over the valley (minus) to the road (plus).
export const CAMP={x:600,z:0,name:'ดอยหมอกนุ่ม'};
export const atCamp=p=>p.x>CAMP.x-150&&p.x<CAMP.x+200;
export const campPoint=(x,z)=>({x:CAMP.x+x,z:CAMP.z+z});
export const CAMP_STOP={id:'camp',name:'ดอยหมอกนุ่ม',go:'ไปกางเต็นท์บนดอย',icon:'⛺',at:campPoint(.1,9.1),sign:campPoint(-.9,9.42)};
// ---- what stands there
export const EDGE=-9.3;
export const TENT={x:-4.5,z:-2.7,w:2.5,d:2.3,h:1.72},FIRE={x:.9,z:.5},LOG={x:.9,z:-.72,high:.24,r:.15},SIDE={x:2.55,z:.55},MAT={x:4.9,z:-4.9,w:1.5,d:1.9},SCOPE={x:7.7,z:-6.4},DECK={x:-.4,z:-7.75,w:4.8,d:1.9,high:.14},SIGN={x:3.0,z:-7.7},
 HAMMOCK={x:-9.6,z:-4.5,half:1.45,high:.46},KITCHEN={x:9.3,z:.1},TABLE={x:6.6,z:1.75,w:1.7,d:.66,high:.42,seat:.26,back:.62},FLOWERS={x:-9.4,z:4.6};
// What keeps the rain off: the tent with its awning, and the hut
export const CAMP_ROOFS=[{x0:CAMP.x+TENT.x-TENT.w/2,x1:CAMP.x+TENT.x+TENT.w/2,z0:CAMP.z+TENT.z-TENT.d/2,z1:CAMP.z+TENT.z+TENT.d/2+.45},{x0:CAMP.x+KITCHEN.x-1.3,x1:CAMP.x+KITCHEN.x+1.6,z0:CAMP.z+KITCHEN.z-1.5,z1:CAMP.z+KITCHEN.z+1}];
export const CAMP_SPOTS={
 pitch:{anchor:campPoint(TENT.x+1.75,TENT.z+1.9),look:campPoint(TENT.x,TENT.z)},sleep:{anchor:campPoint(TENT.x,TENT.z+1.75),look:campPoint(TENT.x,TENT.z+4)},rest:{anchor:campPoint(TENT.x,TENT.z+1.75),look:campPoint(TENT.x,TENT.z+4)},
 fire:{anchor:campPoint(LOG.x-1.05,LOG.z),look:campPoint(FIRE.x,FIRE.z)},stars:{anchor:campPoint(MAT.x,MAT.z+1.3),look:campPoint(MAT.x,MAT.z+4)},scope:{anchor:campPoint(SCOPE.x-.05,SCOPE.z+.78),look:campPoint(SCOPE.x,SCOPE.z-3)},
 view:{anchor:campPoint(DECK.x,DECK.z+1.35),look:campPoint(DECK.x,DECK.z-6)},mist:{anchor:campPoint(DECK.x,DECK.z+1.35),look:campPoint(DECK.x,DECK.z-6)},photo:{anchor:campPoint(SIGN.x+1.30,SIGN.z+.15),look:campPoint(SIGN.x+1.30,SIGN.z+6)},
 hammock:{anchor:campPoint(HAMMOCK.x,HAMMOCK.z+.85),look:campPoint(HAMMOCK.x,HAMMOCK.z+4)},eat:{anchor:campPoint(TABLE.x-1.45,TABLE.z-TABLE.back),look:campPoint(TABLE.x,TABLE.z+3)},flowers:{anchor:campPoint(FLOWERS.x+1.95,FLOWERS.z-.9),look:campPoint(FLOWERS.x+.6,FLOWERS.z+.2)}};
const box=(x,z,w,d)=>[CAMP.x+x-w/2,CAMP.x+x+w/2,CAMP.z+z-d/2,CAMP.z+z+d/2];
const meadow=createWalk({grounds:[[CAMP.x-13.2,CAMP.x+13.2,CAMP.z-8.4,CAMP.z+9.65]],x0:CAMP.x-13.2,z0:CAMP.z-8.4,nx:107,nz:73,
 things:[box(TENT.x,TENT.z,TENT.w+.3,TENT.d+.7),box(FIRE.x,FIRE.z,1.0,1.0),box(LOG.x,LOG.z,1.5,.4),box(SIDE.x,SIDE.z,.9,1.9),box(MAT.x,MAT.z,MAT.w,MAT.d),box(SCOPE.x,SCOPE.z,.7,.7),box(DECK.x,DECK.z-.1,DECK.w+.2,DECK.d),box(SIGN.x,SIGN.z,.9,.3),box(HAMMOCK.x,HAMMOCK.z,3.4,.8),box(KITCHEN.x,KITCHEN.z,2.9,2.7),box(TABLE.x,TABLE.z-.1,TABLE.w+.5,1.5),box(FLOWERS.x,FLOWERS.z,3.0,1.9),
  box(-10.9,.2,1.9,1.7),box(-.9,9.42,.1,.1),box(-12.3,-6.6,.6,.6),box(12.2,-5.2,.6,.6)]});
export const campWalkable=meadow.walkable,campPath=meadow.findPath,campLine=meadow.clearLine;
