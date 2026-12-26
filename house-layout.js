import {PADDIES} from './farm-state.js?v=look43';
import {TOWN,TOWN_BLOCKS,inTown} from './town-data.js?v=look43';
import {PLOTS,BACK_DOOR,GROUND_THINGS,NEW_GROUND} from './grounds.js?v=look43';
import {HOOD_BLOCKS,HOOD_GROUND,homeAt,plotAt} from './hood-data.js?v=look43';
import {PARK,PARK_GROUND,PARK_PATHS,PARK_THINGS,PARK_SPOTS,BENCH_SPOTS,inPark} from './park-data.js?v=look43';
import {ROAD_GROUND,ROAD_THINGS,STOPS} from './road-data.js?v=look43';
import {MUSIC,KARAOKE,MUSIC_GROUND,MUSIC_THINGS,PLACES_TO_PLAY,STAGE} from './music-data.js?v=look43';
import {PUPPIES,PETSHOP,VET,PET_ROW,PET_GROUND,PET_THINGS} from './pet-data.js?v=look43';
import {MART,SPA,LAWN_SPOTS,MART_SPOTS,SPA_SPOTS,QUARTER_GROUND,QUARTER_PAVING,QUARTER_THINGS,quarterRoom} from './quarter-data.js?v=look43';
import {createWalk} from './walk-map.js?v=look43';
import {FAR,farAt} from './far-places.js?v=look43';
export {MART,SPA,PLOTS,MUSIC,KARAOKE,PUPPIES,PETSHOP,VET,PET_ROW};
// Shared scene and navigation coordinates, in metres.
// Four rooms in the middle, and a wing on each side: where she dresses and reads, where she exercises and washes.
export const ROOMS=[{id:'bedroom',name:'ห้องนอน',x:-2.5,z:-2.25,w:5,d:3.5,color:'#e8d9d2'},{id:'bathroom',name:'ห้องน้ำ',x:2.5,z:-2.25,w:5,d:3.5,color:'#d7e6df'},{id:'living',name:'ห้องนั่งเล่น',x:-2.5,z:1.25,w:5,d:3.5,color:'#e9dcc3'},{id:'kitchen',name:'ห้องครัว',x:2.5,z:1.25,w:5,d:3.5,color:'#e3e5ce'},
 {id:'dressing',name:'ห้องแต่งตัว',x:-6.75,z:-2.25,w:3.5,d:3.5,color:'#ecdcd6'},{id:'study',name:'ห้องหนังสือ',x:-6.75,z:1.25,w:3.5,d:3.5,color:'#e2d2b6'},{id:'gym',name:'ห้องออกกำลังกาย',x:8.55,z:-2.25,w:7.1,d:3.5,color:'#d9dcd2'},{id:'laundry',name:'ลานซักล้าง',x:6.75,z:1.25,w:3.5,d:3.5,color:'#b9b3a6'}];
// Everything under the roof, and the walls round it. Rain, wet and grass stop at this line.
export const HOUSE={x:8.6,z0:-4.1,z1:3.1};
// The exercise room goes on past the end of the house, over the pool.
export const GYM_WING={x0:8.8,x1:12.2,z0:-4.1,z1:-.43};
// [x0,x1,z0,z1,height when the walls are down, what it is]: low towards whoever is looking, whole at the back.
export const WALLS=[
 [-8.6,-8.5,-4.1,3.1,.8,'outer'],[12.1,12.2,-4.1,-.43,.35,'outer'],[-8.5,BACK_DOOR.x0,-4.1,-4,1.65,'outer'],
 [-5.1,-5,-4,-1.65,.35],[-5.1,-5,-.6,1.05,.35],[-5.1,-5,2.1,3,.35],[5,5.1,-4,-1.95,.35],[5,5.1,-.7,.95,.35,'outer'],[5,5.1,1.95,3.06,.35,'outer'],
 [-.07,.07,-4,-2.8,.35],[-.07,.07,-1.2,.4,.35],[-.07,.07,2.1,3,.35],
 [-8.5,-3.4,-.57,-.43,.35],[-1.7,1.7,-.57,-.43,.35],[3.4,6.1,-.57,-.43,.35],[7.3,12.1,-.57,-.43,.35,'outer'],
 [-8.5,-1,2.94,3.06,.16,'outer'],[1,5,2.94,3.06,.16,'outer'],[5.1,8.6,2.97,3.03,.42,'fence'],[8.52,8.58,-.43,1.3,.42,'fence'],[8.52,8.58,2.25,3.03,.42,'fence'],[BACK_DOOR.x1,12.1,-4.1,-4,1.65,'outer']];
// The pool lies along the east side of the house, reached by a gate in the fence of the washing yard. Here: the water itself.
export const POOL={x0:10.5,x1:13.5,z0:1.4,z1:6.4,deck:{x0:9.6,x1:16.2,z0:.45,z1:7.15},anchor:{x:11.1,z:.95},look:{x:11.1,z:3.4},
 loungers:[{x:14.5,z:4.3,anchor:{x:14.5,z:5.55}},{x:15.65,z:4.3,anchor:{x:15.65,z:5.55}}]};
// The shops of the town: two rows across a paved lane, in front of the square, every one of them open towards us so that
// who works there is always to be seen. First row: the doctor, the dentist, the groomer, the bistro and two dress shops.
export const STREET={x0:-32.4,x1:-7.4,z0:18.3,lane:{x0:-32.2,x1:-7.5,z0:22.6,z1:24.2},
 // down from the square between two shops, up from the green before her house, and on to the second row
 ways:[{x0:-23.35,x1:-21.85,z0:16.4,z1:22.8},{x0:-8.9,x1:-7.4,z0:16.6,z1:24.2},{x0:-16.75,x1:-15.35,z0:24,z1:50.1},{x0:-8.9,x1:-7.4,z0:24,z1:31.6}]};
export const CARE={x0:-32,x1:-23.3,z0:18.4,z1:21.75,z:20.1,lane:STREET.lane,rooms:[
 {id:'doctor',x:-30.55,name:'คลินิกหมอมะลิ',anchor:{x:-30.8,z:21.05},look:{x:-29.9,z:20.1}},
 {id:'dentist',x:-27.65,name:'หมอฟันข้าวปั้น',anchor:{x:-27.75,z:21.35},look:{x:-27,z:20}},
 {id:'salon',x:-24.75,name:'ร้านตัดขนฟูฟู',anchor:{x:-24.75,z:21.1},look:{x:-24.75,z:19.7}}]};
export const BISTRO={x0:-21.9,x1:-16.7,z0:18.4,z1:22.15,name:'เลอ ลาเต้ บิสโทร',table:{x:-19.05,z:21},anchor:{x:-20,z:20.3},look:{x:-19.05,z:20.3}};
// Second row: four small places to eat, side by side. In the numbers of one of them: the table stands in the middle, and
// those who eat sit behind it and look out.
const SHOP=(id,name,i)=>{const x=-30.09+i*3.825,z=28.2;return {id,name,x,z,anchor:{x:x-1.37,z:z-.45},look:{x,z:z-.45},friend:{x:x+1.38,z}};};
export const FOOD={x0:-32,x1:-16.7,z0:26.7,z1:29.7,front:31.5,name:'ลานของอร่อย',rooms:[
 SHOP('icecream','ไอศกรีมปุยเมฆ',0),SHOP('burger','ตูบเบอร์เกอร์',1),SHOP('grill','ปิ้งย่างลุงหมี',2),SHOP('shabu','ชาบูหม้ออุ่น',3)]};
// Three places for something new to wear. She stands before the looking-glass, in the middle of the floor.
export const WEAR={front:31.5,rooms:[
 {id:'dresses',name:'ห้องเสื้อมาดาม',x0:-16.3,x1:-12.8,z0:18.4,z1:21.75,x:-14.55,z:20.1,anchor:{x:-14.3,z:20.8},look:{x:-13.4,z:23.8}},
 {id:'cosy',name:'นุ่มนิ่ม ชุดอยู่บ้าน',x0:-12.5,x1:-9,z0:18.4,z1:21.75,x:-10.75,z:20.1,anchor:{x:-10.5,z:20.8},look:{x:-9.6,z:23.8}},
 {id:'shoes',name:'ก๊อกแก๊ก รองเท้า หมวก แว่น',x0:-15,x1:-9.2,z0:26.7,z1:29.7,x:-12.1,z:28.2,anchor:{x:-12.0,z:28.6},look:{x:-11.1,z:31.6}}]};
export const WEAR_ROOFS=WEAR.rooms;
// Third row, by itself: the picture house. Seats and screen on the left, tickets and popcorn on the right.
export const CINEMA={id:'cinema',name:'ลาเต้รามา',x0:-31,x1:-18.6,z0:33.4,z1:38.6,front:41.4,x:-24.8,z:36,anchor:{x:-20.6,z:35.7},look:{x:-18.6,z:35.7},seat:{x:-26.0,z:35.8},aisle:{x:-26.0,z:36.75},friend:{x:-26.0,z:34.0},friendSeat:{x:-26.0,z:34.95},queue:{x:-20.75,z:36.75}};
// Every shop, as the light, the map and the signs want them.
const ICON={doctor:['🩺','care-doctor'],dentist:['🦷','care-dentist'],salon:['✂️','care-salon'],bistro:['🍽️','bistro'],icecream:['🍦','eat-icecream'],burger:['🍔','eat-burger'],grill:['🍖','eat-grill'],shabu:['🍲','eat-shabu'],dresses:['👗','shop-dresses'],cosy:['🌙','shop-cosy'],shoes:['👟','shop-shoes'],cinema:['🎬','cinema'],music:['🎵','music'],karaoke:['🎤','karaoke'],puppies:['🐶','puppies'],petshop:['🦴','petshop'],vet:['🐾','vet']};
export const SHOPS=[...CARE.rooms.map(r=>({...r,x0:r.x-1.45,x1:r.x+1.45,z0:CARE.z0,z1:CARE.z1,kind:'care'})),{id:'bistro',...BISTRO,x:-19.3,z:20.6,kind:'food'},
 ...FOOD.rooms.map(r=>({...r,x0:r.x-1.9,x1:r.x+1.9,z0:FOOD.z0,z1:FOOD.z1,kind:'food'})),...WEAR.rooms.map(r=>({...r,kind:'wear'})),{...CINEMA,kind:'film'},{...MUSIC,kind:'music'},{...KARAOKE,kind:'music'},...PET_ROW.map(r=>({...r,kind:'pet'}))].map(r=>{const [emoji,action]=ICON[r.id];return {...r,emoji,action};});
export const shopAt=p=>SHOPS.find(r=>p.x>r.x0&&p.x<r.x1&&p.z>r.z0-.2&&p.z<r.z1+.25);
export const onStreet=p=>p.x<-7.2&&p.z>17.2||p.x<-6.5&&p.z>33;
const FOOD_THINGS=[[FOOD.x0-.05,FOOD.x1+.05,FOOD.z0-.1,FOOD.z0],...[0,1,2,3,4].map(i=>[FOOD.x0+i*3.825-.05,FOOD.x0+i*3.825+.05,FOOD.z0,FOOD.z1-.3]),...[1,2,3].map(i=>[FOOD.x0+i*3.825-.2,FOOD.x0+i*3.825+.2,FOOD.z1+.1,FOOD.z1+.5]),
 ...FOOD.rooms.flatMap(r=>[[r.x+.46,r.x+1.54,r.z-1.06,r.z-.70],[r.x-1.04,r.x+1.04,r.z-.6,r.z+.66]])];
// Of each: the back wall, the two sides, a rail of clothes along the back, a table of folded things, the looking-glass.
const WEAR_THINGS=WEAR.rooms.flatMap(r=>[[r.x0-.05,r.x1+.05,r.z0-.1,r.z0],[r.x0-.05,r.x0+.05,r.z0,r.z1-.5],[r.x1-.05,r.x1+.05,r.z0,r.z1-.5],[r.x0+.1,r.x1-.1,r.z0,r.z0+.62]]);
// Walls behind, at the left, between hall and foyer, at the right; three rows of two; the counter; posters on a stand.
const CINEMA_THINGS=[[-6.25,6.25,-.1,0],[-6.25,-6.15,0,4.6],[2.15,2.25,0,3.05],[6.15,6.25,0,4.6],[-6.2,-4.6,.1,3.5],...[-2.35,-1.2,-.05].map(x=>[x-.34,x+.34,1.05,2.9]),[4.95,5.5,.75,3.55],[2.6,3.4,.1,.5]].map(([a,b,c,e])=>[a+CINEMA.x,b+CINEMA.x,c+CINEMA.z0,e+CINEMA.z0]);
// The corner of the living room that is kept free: a small table on ordinary days, and whatever the season brings.
export const CORNER={x:-.58,z:.03};
// Where she stands for the things in the two wings, and what she turns to.
export const SPOTS={
 vanity:{anchor:{x:-7.1,z:-2.47},look:{x:-8.2,z:-2.47}},wardrobe:{anchor:{x:-6.9,z:-2.95},look:{x:-6.9,z:-3.7}},mirror:{anchor:{x:-7.15,z:-1.25},look:{x:-8.2,z:-1.25}},
 desk:{anchor:{x:-6.9,z:1.75},look:{x:-6.9,z:2.4}},armchair:{anchor:{x:-7.1,z:.8},look:{x:-7.1,z:1.8}},tank:{anchor:{x:-5.75,z:.6},look:{x:-5.75,z:-.12}},
 mat:{anchor:{x:7.05,z:-1.6},look:{x:7.35,z:0}},treadmill:{anchor:{x:7.0,z:-2.75},look:{x:6.0,z:-3.0}},
 rings:{anchor:{x:10,z:-2.62},look:{x:10,z:3}},legs:{anchor:{x:8.85,z:-.98},look:{x:8.85,z:5}},waist:{anchor:{x:10.1,z:-.98},look:{x:10.1,z:5}},arms:{anchor:{x:11.35,z:-.98},look:{x:11.35,z:5}},
 washer:{anchor:{x:7.72,z:.72},look:{x:7.72,z:-.12}},line:{anchor:{x:6.9,z:1.72},look:{x:6.9,z:2.3}}};
// Desk, armchair, shelf, tank · wardrobe, dressing table and stool, hat stand, mirror, shelf of bags · treadmill, weights, ball, the four machines · sink, washing machine, drying line
// Between and round the three rooms, then: couch, cabinet, scales · chair, dentist's trolley and basin · table, shelf, barber's pole
const CARE_THINGS=[[28.77,29.93,-2.75,-.7],[27.0,27.95,-1.7,-.6],[27.0,27.75,-2.35,-1.7],[29.95,31.55,-3.9,-3.1],[26.7,27.3,-3.8,-3.1],[26.6,27.0,0,.4],[31.2,31.6,0,.4],[30.45,30.95,-2.9,-2.35],[16.3,25.2,-4,-3.9],...[16.35,19.3,22.2,25.15].map(x=>[x-.05,x+.05,-4,-.6]),
 [16.8,18.35,-3.35,-2.6],[18.55,19.2,-3.9,-3.4],[16.45,16.85,-2.2,-1.75],[20.25,21.05,-3.7,-2.0],[21.65,22.1,-3.8,-3.2],[19.4,19.85,-3.8,-3.2],[23.3,24.0,-2.95,-2.2],[24.5,25.05,-3.9,-3.4],[24.75,24.99,-.85,-.61],[22.3,22.9,-3.9,-3.4]].map(([a,b,c,e])=>[a-48.4,b-48.4,c+22.3,e+22.3]);
const WING_THINGS=[[-7.55,-6.25,2.05,2.65],[-7.55,-6.65,-.35,.5],[-8.5,-8.05,-.35,1.05],[-6.17,-5.33,-.42,.14],
 [-7.5,-6.3,-4,-3.42],[-8.5,-7.95,-2.95,-2.0],[-7.9,-7.45,-2.7,-2.25],[-8.4,-7.85,-3.95,-3.4],[-8.5,-8.0,-1.6,-.85],[-6.05,-5.2,-4,-3.55],[-5.45,-5.1,-3.12,-2.78],
 [5.3,6.65,-3.7,-2.3],[8.4,9.5,-4,-3.55],[7.3,7.82,-3.2,-2.7],
 [9.05,10.95,-3.6,-2.95],[8.55,9.4,-2.2,-1.42],[9.65,10.55,-2.0,-1.42],[10.6,12.1,-2.2,-1.42],
 [5.2,6.0,-.42,.15],[7.4,8.06,-.42,.2],[8.06,8.5,-.42,-.1],[5.85,7.95,2.24,2.36]];
export const FIXTURES=[
{id:'bed',name:'เตียงนุ่ม ๆ',action:'นอนพัก',room:'bedroom',x:-3.75,z:-2.6,w:1.65,d:2,anchor:{x:-2.35,z:-2.3},look:{x:-3.75,z:-2.6},mode:'Sleep',duration:18,effects:{energy:38},icon:'☾'},
{id:'shower',name:'มุมอาบน้ำ',action:'อาบน้ำ',room:'bathroom',x:4,z:-2.9,w:1.3,d:1.4,anchor:{x:2.9,z:-2.7},look:{x:4,z:-2.9},mode:'Idle',duration:7,effects:{hygiene:48,joy:4},icon:'🫧'},
{id:'sink',name:'อ่างล้างหน้า',action:'ล้างหน้า',room:'bathroom',x:1.35,z:-3.5,w:1.25,d:.7,anchor:{x:1.35,z:-2.55},look:{x:1.35,z:-3.5},mode:'Idle',duration:4,effects:{hygiene:24},icon:'💧'},
{id:'toilet',name:'ชักโครก',action:'เข้าห้องน้ำ',room:'bathroom',x:1,z:-1.3,w:.7,d:.9,anchor:{x:2.05,z:-1.25},look:{x:1,z:-1.3},mode:'Sit_Test',duration:10,effects:{hygiene:12,joy:5},icon:'🚽'},
{id:'sofa',name:'โซฟาตัวโปรด',action:'นั่งพัก',room:'living',x:-3.7,z:.25,w:2.1,d:.9,anchor:{x:-3.5,z:1.3},look:{x:-3.7,z:.25},mode:'Sit_Test',duration:8,effects:{energy:12,joy:14},icon:'🛋'},
{id:'fridge',name:'ตู้เย็น',action:'กินขนม',room:'kitchen',x:4.2,z:.35,w:.95,d:.9,anchor:{x:3.15,z:.5},look:{x:4.2,z:.35},mode:'Eat',duration:5,effects:{food:30,joy:3},icon:'🍪'},
{id:'counter',name:'เคาน์เตอร์ครัว',action:'เตรียมอาหารง่าย ๆ',room:'kitchen',x:3.8,z:1.95,w:1.9,d:.85,anchor:{x:2.3,z:2},front:{x:3.8,z:2.8},look:{x:3.8,z:2.2},mode:'Eat',duration:8,effects:{food:40,joy:5},icon:'🥣'}];
export const BASE_FIXTURES=JSON.parse(JSON.stringify(FIXTURES));
// Where a thing stands until somebody moves it, as a move away from the numbers above (the poses are worked out from those).
// The toilet has its cistern against the wall by the door and looks out into the room; the counter
// is worked at from the fridge's side, so she turns round with what she took out and her face shows over the pans.
export const HOME_LAYOUT={toilet:{x:-.45,z:.3,angle:90},counter:{x:-.35,z:.5,angle:180}};
export const OBSTACLES=[...PADDIES.map(p=>[p.x-1,p.x+1,p.z-.65,p.z+.65]),...WALLS,...FIXTURES.map(f=>[f.x-f.w/2,f.x+f.w/2,f.z-f.d/2,f.z+f.d/2]),...PLOTS.map(p=>[p.x-.43,p.x+.43,p.z-.43,p.z+.43]),[POOL.x0,POOL.x1,POOL.z0,POOL.z1],[POOL.loungers[0].x-.38,POOL.loungers[1].x+.38,POOL.loungers[0].z-.95,POOL.loungers[0].z+.85],[CORNER.x-.36,CORNER.x+.4,CORNER.z-.46,CORNER.z+.46],...TOWN_BLOCKS,[-5,-.85,7.1,7.3],[.85,5,7.1,7.3]];
export const START={x:-1.1,z:1.55};
const R=.23;
// Her house and garden, the green in front, the pond, the lane, and the town: [x0,x1,z0,z1]
const GROUNDS=[...QUARTER_GROUND,...PET_GROUND,...MUSIC_GROUND,...NEW_GROUND,...HOOD_GROUND,...PARK_GROUND,...ROAD_GROUND,[CINEMA.x0,CINEMA.x1,CINEMA.z0+R,CINEMA.front],[CINEMA.x1-1,STREET.ways[2].x1,CINEMA.z1-.4,CINEMA.front],[-5,5,-4+R,7.5],[-8.5,8.5,-4+R,3-R],[7.6,12.1,-4+R,-.43],[7.6,10.4,1.12,2.43],[POOL.deck.x0,POOL.deck.x1,POOL.deck.z0+R,POOL.deck.z1-R],[-8,8,7.5,18-R],[-8,15.4,12.5,18-R],[TOWN.x1-1.5,-6,7.6,10],[STREET.lane.x0,STREET.lane.x1,CARE.z1-.4,STREET.lane.z1],[CARE.x0,CARE.x1,CARE.z0+R,STREET.lane.z1],[BISTRO.x0+R,BISTRO.x1-R,BISTRO.z0+R,STREET.lane.z1],...STREET.ways.map(w=>[w.x0,w.x1,w.z0,w.z1]),[FOOD.x0,-7.5,FOOD.z1-.4,FOOD.front],[FOOD.x0,FOOD.x1,FOOD.z0+R,FOOD.front],...WEAR.rooms.map(r=>[r.x0,r.x1,r.z0+R,r.z1+.6]),[TOWN.x0,TOWN.x1,TOWN.z0+R,TOWN.z1-R]];
// The paving of the town, as it lies there: the street and the square, the shopping lane, the ways between, and the outer half
// of the paving before every row of shops, a little off their doors. In town she and everybody else keep to these.
export const PAVING=[[-31.2,-7.0,7.6,9.9],[-30.2,-9.6,6.05,7.6],[-28.42,-27.28,7.2,15.4],[-26.2,-15,9.9,14.2],[STREET.lane.x0,-6.1,STREET.lane.z0,STREET.lane.z1],...STREET.ways.map(w=>[w.x0,w.x1,w.z0,w.z1]),
 [FOOD.x0,-7.4,FOOD.front-1.15,FOOD.front],[CINEMA.x0,-15.35,CINEMA.front-1.5,CINEMA.front],[-16.75,MUSIC.x1,MUSIC.front-1.4,MUSIC.front],[PUPPIES.x0,VET.x1,VET.front-1.3,VET.front],...PARK_PATHS,...QUARTER_PAVING];
const townward=p=>p.x<-6.2&&p.z>1.5,within=(x,z,r)=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1+.25;
function toll(from,to){
 if(!townward(from)&&!townward(to)||Math.hypot(from.x-to.x,from.z-to.z)<2.6)return null;const mine=SHOPS.filter(r=>within(from.x,from.z,r)||within(to.x,to.z,r));
 return (x,z)=>{if(x>-6.2||z<1.5)return 1;for(let i=0;i<SHOPS.length;i++)if(within(x,z,SHOPS[i]))return mine.includes(SHOPS[i])?1.3:6;let best=2.4;for(let i=0;i<PAVING.length;i++){const p=PAVING[i];if(x>=p[0]&&x<=p[1]&&z>=p[2]&&z<=p[3]){if(Math.min(x-p[0],p[1]-x,z-p[2],p[3]-z)>=.34)return 1;best=1.22;}}return best;};}
const land=createWalk({grounds:GROUNDS,things:OBSTACLES,r:R,x0:-32.5,z0:-19,nx:205,nz:278,toll}),{mapOut}=land;
// The seaside and the night market are maps of their own: from the village one gets there by car.
export const walkable=p=>p&&farAt(p)?FAR[farAt(p)].walkable(p):land.walkable(p);
export const clearLine=(a,b)=>farAt(a)!==farAt(b)?false:farAt(a)?FAR[farAt(a)].line(a,b):land.clearLine(a,b);
export const findPath=(from,to)=>!from||!to||farAt(from)!==farAt(to)?null:farAt(from)?FAR[farAt(from)].path(from,to):land.findPath(from,to);
export function roomAt(p){if(farAt(p))return FAR[farAt(p)].name;const beyond=quarterRoom(p);if(beyond)return beyond;const near=homeAt(p)??plotAt(p);if(near)return 'บ้าน'+near.name;if(inPark(p))return PARK.name;if(onStreet(p))return shopAt(p)?.name??(p.z>42.9?'หน้าร้านสัตว์เลี้ยง':p.z>33?p.x>-15.4?'หน้าห้องดนตรี':'หน้าโรงหนัง':p.z>25?FOOD.name:'ถนนร้านค้า');if(inTown(p))return 'เมืองเวอร์ซาลาเต้';if(p.z<-4.1)return 'สวนครัวหลังบ้าน';if(p.x>8.7&&p.z>-.43&&p.z<7.6)return 'สระว่ายน้ำ';if(p.z>7.3)return p.x>7&&p.z>11?'บ่อตกปลา':'ลานหน้าบ้าน';if(p.z>3)return 'สวนหน้าบ้าน';return roomOf(p)?.name??'อยู่บ้าน';}
// Which of the rooms a place is in, garden and town left out.
export const roomOf=p=>p.z>3||p.z<-4.1?undefined:ROOMS.find(r=>Math.abs(p.x-r.x)<=r.w/2&&(r.z<-.5)===(p.z<-.5));

export function rotatePoint(p,f,angle){const c=Math.cos(angle),s=Math.sin(angle),x=p.x-f.x,z=p.z-f.z;return {...p,x:f.x+x*c+z*s,z:f.z-x*s+z*c};}
export function fixtureAngle(id){return FIXTURES.find(f=>f.id===id)?.angle??0;}
OBSTACLES.push(...GROUND_THINGS,...HOOD_BLOCKS,...CARE_THINGS,...FOOD_THINGS,...WEAR_THINGS,...CINEMA_THINGS,...MUSIC_THINGS,...PET_THINGS,...PARK_THINGS,...ROAD_THINGS,...QUARTER_THINGS,...WING_THINGS,[.75,1.75,1.1,2.2],[8.9,14.95,13.05,17.6]);mapOut();
const fixedObstacles=OBSTACLES.filter((_,i)=>i<2+WALLS.length||i>=2+WALLS.length+FIXTURES.length);
function installLayout(layout){
 for(let i=0;i<FIXTURES.length;i++){const f=FIXTURES[i],b=BASE_FIXTURES[i],v=layout?.[b.id],angle=((typeof v==='number'?v:v?.angle)??0)*Math.PI/180,dx=typeof v==='object'?(v.x??0):0,dz=typeof v==='object'?(v.z??0):0;Object.assign(f,b,{x:b.x+dx,z:b.z+dz,angle,anchor:rotatePoint({x:b.anchor.x+dx,z:b.anchor.z+dz},{x:b.x+dx,z:b.z+dz},angle),look:rotatePoint({x:b.look.x+dx,z:b.look.z+dz},{x:b.x+dx,z:b.z+dz},angle)});}
 OBSTACLES.splice(0,OBSTACLES.length,...fixedObstacles,...FIXTURES.map(f=>{const w=Math.abs(Math.cos(f.angle))*f.w+Math.abs(Math.sin(f.angle))*f.d,d=Math.abs(Math.sin(f.angle))*f.w+Math.abs(Math.cos(f.angle))*f.d;return [f.x-w/2,f.x+w/2,f.z-d/2,f.z+d/2];}));
 // The map first: which side a thing is come at from is asked of it, and it still had everything where it stood before.
 mapOut();
 // Turned with its end against a wall, a thing cannot be come at from the side: stand before it instead.
 for(let i=0;i<FIXTURES.length;i++){const f=FIXTURES[i],b=BASE_FIXTURES[i];if(b.front&&!walkable(f.anchor)){const p=rotatePoint({x:b.front.x+f.x-b.x,z:b.front.z+f.z-b.z},f,f.angle);if(walkable(p))f.anchor=p;}}
}
function installAngles(angles){installLayout(angles);}
function validateLayout(layout,actor){
 const rects=OBSTACLES.slice(-FIXTURES.length),overlap=(a,b)=>a[0]<b[1]-.005&&a[1]>b[0]+.005&&a[2]<b[3]-.005&&a[3]>b[2]+.005;
 const collision=rects.some((r,i)=>r[0]<-5||r[1]>5||r[2]<-4||r[3]>3||fixedObstacles.some(b=>overlap(r,b))||rects.some((q,j)=>i<j&&overlap(r,q)));
 const anchors=[...FIXTURES.map(f=>f.anchor),...PLOTS.map(p=>({x:p.x,z:p.z+.7})),...PADDIES.map(p=>p.anchor),...Object.values(SPOTS).map(p=>p.anchor),...SHOPS.map(r=>r.anchor),...Object.values(PARK_SPOTS),...BENCH_SPOTS.map(b=>b.anchor),...Object.values(PLACES_TO_PLAY).map(p=>p.anchor),STAGE.friend,STAGE.sofa.way,...STOPS.map(b=>b.at),...[LAWN_SPOTS,MART_SPOTS,SPA_SPOTS].flatMap(l=>Object.values(l).map(p=>p.anchor)),{x:0,z:8.1},TOWN.entrance];
 return !collision&&walkable(actor)&&findPath(actor,START)&&anchors.every(p=>findPath(START,p));
}
export function setFurnitureAngles(angles,actor=START){
 const old=Object.fromEntries(FIXTURES.map(f=>[f.id,(f.angle??0)*180/Math.PI]));
 if(!angles||typeof angles!=='object'||Object.entries(angles).some(([id,a])=>!BASE_FIXTURES.some(f=>f.id===id)||!Number.isFinite(a)||a<0||a>=360||a%15!==0))return false;
 installAngles(angles);
 if(!validateLayout(angles,actor)){installAngles(old);return false;}return true;
}
export function setFurnitureLayout(layout,actor=START){
 const old=Object.fromEntries(FIXTURES.map(f=>[f.id,{x:f.x-BASE_FIXTURES.find(b=>b.id===f.id).x,z:f.z-BASE_FIXTURES.find(b=>b.id===f.id).z,angle:(f.angle??0)*180/Math.PI}]));
 if(!layout||typeof layout!=='object'||Object.entries(layout).some(([id,v])=>!BASE_FIXTURES.some(f=>f.id===id)||typeof v!=='object'||!Number.isFinite(v.x??0)||!Number.isFinite(v.z??0)||!Number.isFinite(v.angle??0)||Math.abs(v.x??0)>.9||Math.abs(v.z??0)>.9||(v.angle??0)<0||(v.angle??0)>=360||(v.angle??0)%15!==0))return false;
 installLayout(layout);if(!validateLayout(layout,actor)){installLayout(old);return false;}return true;
}
