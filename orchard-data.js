import {createWalk} from './walk-map.js?v=look43';
// The farm in the country, reached by taxi like the sea, for a day: fruit trees on the left, a waterfall behind them, a house on
// stilts in the middle with somebody cooking under it, and the animals on the right. Numbers only, given in metres from the
// middle of it: x to the right, z from the hills (minus) to the road (plus).
export const ORCHARD={x:-600,z:0,name:'บ้านสวนอิ่มใจ'};
export const atOrchard=p=>p.x<ORCHARD.x+150;
export const orchardPoint=(x,z)=>({x:ORCHARD.x+x,z:ORCHARD.z+z});
export const ORCHARD_STOP={id:'orchard',name:'บ้านสวนอิ่มใจ',go:'ไปบ้านสวน เก็บผลไม้',icon:'🍊',at:orchardPoint(.1,9.1),sign:orchardPoint(-.9,9.42)};
// ---- the trees; the first of each kind is the one she picks from, the rest are there to be looked at
export const TREES={
 orange:[[-10.4,3.7],[-13.0,3.9],[-15.7,3.6],[-10.6,.7],[-13.2,.8],[-15.8,.5],[-13.0,-2.2],[-15.9,-2.5]],
 rambutan:[[-6.7,3.5],[-6.9,.1]],mango:[[-3.9,1.5],[-4.4,-2.4]],durian:[[-6.3,-6.9],[-9.7,-8.4],[-3.2,-8.7]]};
export const SIZE={orange:.90,rambutan:1.05,mango:1.30,durian:2.15};
// Where the fruit hangs that she can reach, from the middle of its tree, and how it is had: by hand, with a pole, or into a net.
export const HANGS={
 orange:[[-.52,.98,.36],[-.34,1.04,.44],[-.60,.84,.20],[-.20,.92,.50],[-.42,.80,.42],[-.48,1.06,.12]],
 rambutan:[[-.54,1.00,.34],[-.36,1.06,.44],[-.62,.88,.18],[-.24,.94,.52],[-.44,.84,.42],[-.50,1.08,.12]],
 mango:[[-.62,1.48,.34],[-.36,1.60,.46],[-.74,1.36,.16],[-.18,1.44,.56],[-.50,1.68,.20]],
 durian:[[.42,1.92,1.26],[.80,2.06,1.38],[.62,1.82,1.52]]};
export const BY={orange:'hand',rambutan:'hand',mango:'pole',durian:'net'};
export const STAND={orange:[-.92,.30],rambutan:[-.96,.30],mango:[-1.12,.40],durian:[-.62,1.45]},BASKET={orange:[-.50,.86],rambutan:[-.54,.86],mango:[-.52,1.02],durian:[-.30,2.0]};
export const NET={x:TREES.durian[0][0]+.60,z:TREES.durian[0][1]+1.38,w:1.25,d:1.0,high:.44};
// ---- water, house, shop and beasts
export const POOL={x:-14.6,z:-7.3,rx:2.75,rz:1.95},ROCK={x:-11.72,z:-7.05},CLIFF={x:-14.6,z:-9.5,high:4.3};
export const HOUSE={x:2.3,z:-7.0,w:6.4,d:3.7,floor:1.84},TABLE={x:.9,z:-5.7,w:1.7,d:.66,high:.42,seat:.26,back:.62},COOK={x:4.0,z:-6.7};
export const DAIRY={x:7.9,z:-5.9,w:2.7,d:1.9},BENCH={x:7.0,z:-3.35,w:1.5};
export const BARN={x:14.6,z:-8.9,w:5.0,d:2.7},MEADOW={x0:10.7,x1:18.6,z0:-7.3,z1:-1.1},MILKER={x:12.3,z:-2.75,turn:-.10};
export const PEN={x0:12.4,x1:17.6,z0:1.5,z1:5.5},TROUGH={x:12.95,z:3.5};
export const RUN={x0:5.0,x1:10.6,z0:.6,z1:4.9},COOP={x:9.5,z:-.55,w:1.7,d:.9};
export const SIGN={x:2.3,z:5.7};
export const ORCHARD_ROOFS=[{x0:ORCHARD.x+HOUSE.x-HOUSE.w/2-.4,x1:ORCHARD.x+HOUSE.x+HOUSE.w/2+.4,z0:ORCHARD.z+HOUSE.z-HOUSE.d/2-.3,z1:ORCHARD.z+HOUSE.z+HOUSE.d/2+.45},{x0:ORCHARD.x+DAIRY.x-DAIRY.w/2,x1:ORCHARD.x+DAIRY.x+DAIRY.w/2,z0:ORCHARD.z+DAIRY.z-DAIRY.d/2,z1:ORCHARD.z+DAIRY.z+DAIRY.d/2+.7},{x0:ORCHARD.x+BARN.x-BARN.w/2,x1:ORCHARD.x+BARN.x+BARN.w/2,z0:ORCHARD.z+BARN.z-BARN.d/2,z1:ORCHARD.z+BARN.z+BARN.d/2}];
const under=kind=>{const [x,z]=TREES[kind][0],[a,b]=STAND[kind];return {anchor:orchardPoint(x+a,z+b),look:kind==='durian'?orchardPoint(NET.x,NET.z):orchardPoint(x+.2,z+b+.42)};};
export const ORCHARD_SPOTS={
 orange:under('orange'),rambutan:under('rambutan'),mango:under('mango'),durian:under('durian'),
 fall:{anchor:orchardPoint(ROCK.x+.62,ROCK.z+.02),look:orchardPoint(POOL.x,ROCK.z+.02)},feed:{anchor:orchardPoint(MILKER.x-.86,MILKER.z+.86),look:orchardPoint(MILKER.x,MILKER.z+.98)},milk:{anchor:orchardPoint(MILKER.x-.98,MILKER.z-.22),look:orchardPoint(MILKER.x,MILKER.z-.22)},
 pigs:{anchor:orchardPoint(PEN.x0-.42,TROUGH.z),look:orchardPoint(PEN.x1,TROUGH.z)},hens:{anchor:orchardPoint(6.5,3.0),look:orchardPoint(8.2,3.9)},eggs:{anchor:orchardPoint(COOP.x-.1,COOP.z+1.16),look:orchardPoint(COOP.x-.1,COOP.z)},
 treat:{anchor:orchardPoint(DAIRY.x,DAIRY.z+DAIRY.d/2+.72),look:orchardPoint(DAIRY.x,DAIRY.z)},eat:{anchor:orchardPoint(TABLE.x-1.45,TABLE.z-TABLE.back),look:orchardPoint(TABLE.x,TABLE.z+3)},photo:{anchor:orchardPoint(SIGN.x+1.30,SIGN.z+.15),look:orchardPoint(SIGN.x+1.30,SIGN.z+6)}};
const box=(x,z,w,d)=>[ORCHARD.x+x-w/2,ORCHARD.x+x+w/2,ORCHARD.z+z-d/2,ORCHARD.z+z+d/2],trunk=([x,z],r)=>box(x,z,r,r);
const yard=createWalk({grounds:[[ORCHARD.x-18.5,ORCHARD.x+19,ORCHARD.z-9.5,ORCHARD.z+9.65]],x0:ORCHARD.x-18.5,z0:ORCHARD.z-9.5,nx:151,nz:77,things:[
 ...TREES.orange.map(p=>trunk(p,.36)),...TREES.rambutan.map(p=>trunk(p,.4)),...TREES.mango.map(p=>trunk(p,.5)),...TREES.durian.map(p=>trunk(p,.8)),box(NET.x,NET.z,NET.w+.1,NET.d+.1),
 box(POOL.x,POOL.z-.5,POOL.rx*2+.3,POOL.rz*2+1.6),box(ROCK.x,ROCK.z,.7,.9),box(-18.3,-5.2,3.4,2.2),
 box(HOUSE.x,HOUSE.z-HOUSE.d/2+.4,HOUSE.w+.2,1.1),box(COOK.x,COOK.z,1.7,1.5),box(TABLE.x,TABLE.z-.1,TABLE.w+.5,1.5),...[-1,1].flatMap(a=>[box(HOUSE.x+a*(HOUSE.w/2-.12),HOUSE.z+HOUSE.d/2-.12,.24,.24),box(HOUSE.x+a*(HOUSE.w/2-.12),HOUSE.z,.24,.24)]),box(HOUSE.x+HOUSE.w/2+.62,HOUSE.z+.3,1.1,2.9),
 box(DAIRY.x,DAIRY.z,DAIRY.w,DAIRY.d+.1),box(BENCH.x,BENCH.z,BENCH.w,.5),
 // the meadow is open where the one stands that is milked, and shut everywhere else
 box(BARN.x,BARN.z,BARN.w,BARN.d),box(MEADOW.x0,(MEADOW.z0-3.9)/2,.12,-MEADOW.z0-3.9+.0),box(MEADOW.x1,(MEADOW.z0+MEADOW.z1)/2,.12,MEADOW.z1-MEADOW.z0),box((13.5+MEADOW.x1)/2,MEADOW.z1,MEADOW.x1-13.5,.12),box((13.5+MEADOW.x1)/2,-4.2,MEADOW.x1-13.5,6.2),box(12.1,-5.6,2.8,3.4),box(MILKER.x,MILKER.z,.76,1.75),
 box((PEN.x0+PEN.x1)/2,(PEN.z0+PEN.z1)/2,PEN.x1-PEN.x0,PEN.z1-PEN.z0),box(COOP.x,COOP.z,COOP.w,COOP.d+.3),box(SIGN.x,SIGN.z,1.5,.3),box(-.9,9.42,.1,.1)]});
export const orchardWalkable=yard.walkable,orchardPath=yard.findPath,orchardLine=yard.clearLine;
