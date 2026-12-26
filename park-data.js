// The public park, north of the town and west of the lane: a pitch with a running track round it at the back, and in front of
// that a tennis court and a badminton court. Numbers only, in metres, for the map, the pictures and the games alike.
export const PARK={x0:-32.9,x1:-10.2,z0:-18.9,z1:-.35,name:'สวนเวอร์ซาลาเต้'};
export const inPark=p=>p.x<-10.55&&p.z<.6;
// Three lanes round two straights and two half circles. `lane` 0 is the innermost.
export const TRACK={x:-21.4,z:-13.5,half:4,r:3.55,lane:.55,lanes:3};
export const PITCH={x:-21.4,z:-13.5,half:4.7,wide:2.6,goal:{half:.85,high:1.12,deep:.5}};
export const COURTS={
 tennis:{x:-25.9,z:-4.6,half:3.7,wide:1.65,run:4.85,side:2.45,net:.46,name:'สนามเทนนิส'},
 badminton:{x:-15.1,z:-4.6,half:2.6,wide:1.25,run:3.6,side:2.05,net:.80,name:'สนามแบดมินตัน'}};
export const lap=lane=>4*TRACK.half+2*Math.PI*(TRACK.r+TRACK.lane*(lane+.5));
// So far along a lane, from the middle of the straight nearest to us, the way round everybody runs: towards the east first.
export function trackAt(far,lane=0){
 const {x,z,half,r}=TRACK,q=r+TRACK.lane*(lane+.5),bend=Math.PI*q,all=lap(lane);let u=((far%all)+all)%all;
 if(u<half)return {x:x+u,z:z+q,yaw:Math.PI/2};u-=half;
 if(u<bend){const a=u/q;return {x:x+half+Math.sin(a)*q,z:z+Math.cos(a)*q,yaw:Math.PI/2+a};}u-=bend;
 if(u<2*half)return {x:x+half-u,z:z-q,yaw:-Math.PI/2};u-=2*half;
 if(u<bend){const a=u/q;return {x:x-half-Math.sin(a)*q,z:z-Math.cos(a)*q,yaw:-Math.PI/2+a};}u-=bend;
 return {x:x-half+u,z:z+q,yaw:Math.PI/2};
}
export const BENCH_SPOTS=[{id:0,x:-27.6,z:-7.62},{id:1,x:-15.1,z:-7.62}].map(b=>({...b,anchor:{x:b.x,z:b.z+.62},look:{x:b.x,z:b.z+4}}));
export const PARK_SIGN={x:-11.35,z:-1.75,anchor:{x:-11.3,z:-.95}};
export const PARK_LAMPS=[[-31.6,-7.75],[-20.1,-7.75],[-11.5,-7.75],[-20.1,-1.95],[-31.6,-1.95]];
export const PARK_TREES=[[-31.8,-17.9,1.1],[-11.5,-18.0,1.15],[-11.3,-10.0,.95],[-31.7,-10.6,.9]];
// Where she stands to begin each of them
export const PARK_SPOTS={tennis:{x:-28.6,z:-4.6},badminton:{x:-17.0,z:-4.6},football:{x:-22.6,z:-12.9},running:{x:trackAt(0,0).x,z:trackAt(0,0).z}};
// The gravel: [x0,x1,z0,z1]. Along the courts, between them, down into the town, and out to where the bus stops.
export const PARK_PATHS=[[-31.9,-10.0,-1.5,-.6],[-20.75,-19.35,-8.1,-1.4],[-29.3,-27.95,-.7,3.2],[-33.0,-31.0,-8.1,-7.2]];
const block=(x,z,w,d)=>[x-w/2,x+w/2,z-d/2,z+d/2];
export const PARK_THINGS=[...Object.values(COURTS).map(c=>block(c.x,c.z,.12,c.wide*2+.5)),...[-1,1].map(s=>block(PITCH.x+s*(PITCH.half+PITCH.goal.deep/2+.02),PITCH.z,PITCH.goal.deep,PITCH.goal.half*2+.1)),
 ...BENCH_SPOTS.map(b=>block(b.x,b.z,1.5,.44)),...PARK_LAMPS.map(([x,z])=>block(x,z,.12,.12)),...PARK_TREES.map(([x,z])=>block(x,z,.3,.3)),block(PARK_SIGN.x,PARK_SIGN.z,1.2,.2)];
export const PARK_GROUND=[[PARK.x0,PARK.x1+.6,PARK.z0,PARK.z1],[-29.35,-27.9,-1,3]];
// Which of them one means by a place on the ground, seen from far off.
export function courtAt(p){if(!inPark(p))return '';for(const [id,c]of Object.entries(COURTS))if(Math.abs(p.x-c.x)<c.run&&Math.abs(p.z-c.z)<c.side)return id;if(Math.abs(p.x-PITCH.x)<PITCH.half+.6&&Math.abs(p.z-PITCH.z)<PITCH.wide+.3)return 'football';
 const dx=Math.max(0,Math.abs(p.x-TRACK.x)-TRACK.half),q=Math.hypot(dx,p.z-TRACK.z);return q>TRACK.r-.7&&q<TRACK.r+TRACK.lane*TRACK.lanes+.2?'running':'';}
