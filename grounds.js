// What lies round the house: the flower garden in front of it, the kitchen garden behind, and the lane that goes round both.
// Numbers only, in metres, for the map, the pictures and the bicycle alike.
// She goes out to her vegetables by a door in the back wall of the bedroom.
export const BACK_DOOR={x0:-1,x1:-.1,z:-4.05};
// Beds she tends stand between her and us, so that one sees her face over them.
export const BEHIND=.72;
export const PLOTS=Array.from({length:6},(_,i)=>{const x=1.35+(i%3)*1.35,z=-7+Math.floor(i/3)*-1.95;return {id:i,x,z,anchor:{x,z:z-BEHIND}};});
export const BACK_FENCE={z:-10.55,x0:-6.2,x1:6.2,gate:[-1.35,.25]};
export const SCARECROW={x:5.75,z:-8.1};
// The flower beds, as ellipses: middle, half width, half depth. The last is a ring round the fountain.
export const FLOWER_BEDS=[{id:'wall',x:-3.95,z:3.86,rx:1.3,rz:.36},{id:'rabbit',x:-3.95,z:5.7,rx:1.15,rz:.72},{id:'fountain',x:3.35,z:5.75,rx:.95,rz:.86,hole:.44}];
export const GARDEN_SPOTS={flowers:{anchor:{x:-2.45,z:5.2},look:{x:-3.6,z:5.75}},wall:{anchor:{x:-3.9,z:4.68},look:{x:-3.9,z:3.9}},fountain:{anchor:{x:1.95,z:5.75},look:{x:3.35,z:5.75}},bench:{x:4.0,z:3.68,anchor:{x:4.0,z:4.42},look:{x:4.0,z:8}}};
// Where the garden things are kept, against the wall of the study.
export const TOOL_CORNER={x:-7.3,z:3.38};
export const SHRUBS=[[-6.35,6.05],[-6.35,3.72],[6.7,5.35],[6.7,3.72],[-7.55,-5.55],[10.6,-6.4],[11.5,-9.2],[15.1,-8.0]];
export const BIKE_STAND={x:2.2,z:3.72,yaw:-Math.PI/2};
const block=(x,z,w,d)=>[x-w/2,x+w/2,z-d/2,z+d/2];
export const GROUND_THINGS=[...FLOWER_BEDS.map(b=>block(b.x,b.z,b.rx*1.86,b.rz*1.86)),block(4,3.64,1.36,.5),block(TOOL_CORNER.x,TOOL_CORNER.z,1.6,.5),...SHRUBS.map(([x,z])=>block(x,z,.36,.36)),[BACK_FENCE.x0,BACK_FENCE.gate[0],BACK_FENCE.z-.06,BACK_FENCE.z+.06],[BACK_FENCE.gate[1],BACK_FENCE.x1,BACK_FENCE.z-.06,BACK_FENCE.z+.06],block(SCARECROW.x,SCARECROW.z,.3,.3),block(-7.4,-8.2,.3,.3),block(8.4,-8.4,.3,.3),block(13.9,-5,.3,.3)];
// Where one can walk that one could not before: the way out at the back, the garden there, and the strip the lane runs on.
export const NEW_GROUND=[[BACK_DOOR.x0-.1,BACK_DOOR.x1+.1,-4.9,-3.6],[-10.6,18.2,-12.5,-4.33],[-10.6,-8.3,-12.5,7.9],[-10.6,-7.2,5.9,9.4],[16.1,18.2,-12.5,9.4],[7.5,18.2,6.9,10.4],[-8.7,-4.4,3.25,7.9],[4.4,8.75,3.25,7.9]];
// The lane, a closed curve through these places.
const TURNS=[[0,8.35],[-4,8.4],[-6.6,8.25],[-8.45,6.9],[-9.35,4.8],[-9.75,2],[-9.75,-2.5],[-9.7,-7.4],[-8.9,-10.4],[-6.2,-11.55],[-1,-11.65],[5,-11.6],[11,-11.6],[15,-11.2],[17,-9.2],[17.3,-5],[17.3,0],[17.25,4.6],[16.4,7.3],[13.8,8.5],[9.5,8.5],[4.5,8.35]];
export const LANE_WIDTH=1.05;
export const LANE=TURNS.flatMap((p1,i)=>{const n=TURNS.length,p0=TURNS[(i+n-1)%n],p2=TURNS[(i+1)%n],p3=TURNS[(i+2)%n];return Array.from({length:8},(_,k)=>{const t=k/8,f=j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t*t*t);return {x:f(0),z:f(1)};});});
export function fromLane(x,z){let best=99;for(const p of LANE)best=Math.min(best,Math.hypot(p.x-x,p.z-z));return best;}
export const inBed=(x,z,pad=0)=>FLOWER_BEDS.some(b=>((x-b.x)/(b.rx+pad))**2+((z-b.z)/(b.rz+pad))**2<1);
