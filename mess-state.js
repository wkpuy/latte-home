import {ROOMS,OBSTACLES,walkable,clearLine,findPath,roomOf} from './house-layout.js?v=look38';
// Things get dirty by being lived in: she drops a dish, a pot boils over, she comes in from the garden with muddy feet.
// One of each kind at a time, so a clumsy day is a job to do and not a ruin.
export const MESSES={
 shards:{name:'เศษจานแตก',tool:'broom',action:'กวาดเศษจาน',done:'เก็บเศษจานหมดแล้ว ไม่มีใครเหยียบแน่นอน'},
 water:{name:'น้ำเจิ่งพื้นห้องน้ำ',tool:'mop',action:'เช็ดน้ำบนพื้น',done:'พื้นห้องน้ำแห้งแล้ว เดินไม่ลื่นแล้วนะ'},
 food:{name:'อาหารที่หก',tool:'mop',action:'ถูพื้นที่อาหารหก',done:'ถูจนพื้นเงาวับแล้ว'},
 crumbs:{name:'เศษอาหารใต้โต๊ะ',tool:'vacuum',action:'ดูดเศษอาหาร',done:'ดูดเศษอาหารหมดแล้ว'},
 pee:{name:'ฉี่น้องหมา',tool:'mop',action:'เช็ดฉี่น้องหมา',done:'เช็ดฉี่เรียบร้อย คราวหน้าไปที่แผ่นรองนะ'},
 paws:{name:'รอยเท้าเปื้อนดิน',tool:'mop',action:'ถูรอยเท้า',done:'รอยเท้าหายหมดแล้ว คราวหน้าจะเช็ดเท้าก่อน'}};
export const CHORES={
 vacuum:{name:'ดูดฝุ่น',tool:'vacuum',rooms:['living','bedroom','dressing','study']},
 mop:{name:'ถูบ้าน',tool:'mop',rooms:['kitchen','bathroom','gym']},
 sweep:{name:'กวาดบ้าน',tool:'broom',rooms:['kitchen','laundry','living']}};
// Broom, mop and vacuum cleaner have their place beside the washing machine.
export const RACK={anchor:{x:7.86,z:.78},look:{x:8.28,z:-.2}};
export const PACE=.42,PRINTS=16,PRINT_STEP=.17;   // metres a second behind a mop; how far mud goes
const inside=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<=8.6&&p.z>=-4.1&&p.z<=3.1;
const COLOUR=/^#[0-9a-f]{6}$/i,round=n=>Math.round(n*1000)/1000;
export function restoreMess(v){const m={};if(!v||typeof v!=='object')return m;
 for(const k of ['shards','food','crumbs','pee'])if(inside(v[k]))m[k]={x:v[k].x,z:v[k].z,...(COLOUR.test(v[k].color)?{color:v[k].color}:{})};
 for(const k of ['paws','water']){const p=Array.isArray(v[k]?.points)?v[k].points.filter(q=>Array.isArray(q)&&q.length===3&&q.every(Number.isFinite)&&inside({x:q[0],z:q[1]})).slice(0,PRINTS):[];if(p.length)m[k]={points:p.map(q=>[...q])};}
 return m;}
export const messes=s=>Object.keys(MESSES).filter(k=>s.home?.mess?.[k]);
export function spill(s,kind,at){if(!MESSES[kind]||s.home.mess[kind])return false;s.home.mess[kind]={x:round(at.x),z:round(at.z),...(at.color?{color:at.color}:{})};s.living.tidiness=Math.max(0,s.living.tidiness-6);return true;}
export function cleaned(s,kind){if(!s.home.mess[kind])return false;delete s.home.mess[kind];s.living.tidiness=Math.min(100,s.living.tidiness+8);return true;}
export function footprint(s,p,turn){const m=s.home.mess.paws??={points:[]};if(m.points.length>=PRINTS)return false;m.points.push([round(p.x),round(p.z),round(turn)]);return true;}
// How often. A beginner in the kitchen drops things; after a few dozen meals it is a story to tell. Never twice in the same way in a day, and never when she is starving.
const ACCIDENT={drop:.2,boil:.2,plate:.18,crumbs:.25,mud:.05};
// A home is not a hotel: of the three floors she does two a day at most, none of them twice, and lets them be after dark.
export const wantsChore=(s,id)=>{const done=Object.entries(s.home.chores??{}).filter(([,day])=>day===s.day);return s.minute>=480&&s.minute<1140&&done.length<2&&!done.some(([k])=>k===id);};
export const restoreChores=v=>Object.fromEntries(Object.keys(CHORES).filter(k=>Number.isInteger(v?.[k])).map(k=>[k,v[k]]));
export function mishap(s,kind,random=Math.random){
 const m=s.home.mess;if(kind==='drop'&&(m.shards||m.food||s.food<30)||kind==='plate'&&m.shards||kind==='boil'&&m.food||kind==='crumbs'&&m.crumbs||kind==='mud'&&m.paws)return false;
 if(s.living.memories.some(e=>e.kind==='mishap'&&e.ref===kind&&e.day===s.day))return false;
 const hand=['drop','boil','plate'].includes(kind)?.55+.45*Math.exp(-(s.daily.cookingXP/3)/14):1;
 return random()<ACCIDENT[kind]*hand;}
// Is there floor here for a thing of radius r, or is something standing on it?
export const floorAt=(p,r=.05)=>roomOf(p)!==undefined&&!OBSTACLES.some(([a,b,c,d])=>p.x>a-r&&p.x<b+r&&p.z>c-r&&p.z<d+r);
const AROUND=[0,.5,-.5,1,-1,1.5,-1.5,2,-2,2.6,-2.6,Math.PI];
// Out of the shower she drips: a big puddle at the edge, smaller ones the way she went. Each is [x, z, how wide].
const DRIPS=[[-.2,0,.2],[.06,-.2,.13],[.2,.14,.16],[.46,-.06,.12],[.72,.1,.09],[.98,0,.07]];
export function splash(s,f){if(s.home.mess.water)return false;const l=Math.hypot(f.anchor.x-f.x,f.anchor.z-f.z)||1,x=(f.anchor.x-f.x)/l,z=(f.anchor.z-f.z)/l,points=DRIPS.map(([a,b,r])=>[round(f.anchor.x+x*a-z*b),round(f.anchor.z+z*a+x*b),r]).filter(q=>floorAt({x:q[0],z:q[1]},.04));
 if(!points.length)return false;s.home.mess.water={points};return true;}
// The bathroom goes dull with use, each thing in it by itself, until she takes a sponge to it.
export const BATH={shower:{name:'ที่อาบน้ำ',action:'ขัดผนังฝักบัว',done:'กระเบื้องวาวจนเห็นหน้าตัวเองเลย'},sink:{name:'อ่างล้างหน้า',action:'ขัดอ่างล้างหน้า',done:'อ่างขาวเหมือนใหม่เลย'},toilet:{name:'ชักโครก',action:'ขัดชักโครก',done:'ชักโครกหอมสะอาดแล้ว'}};
const SOIL={shower:{shower:.4},sink:{sink:.12},toilet:{toilet:.25},bed:{toilet:.25}};
export const restoreGrime=v=>Object.fromEntries(Object.keys(BATH).map(k=>[k,Number.isFinite(v?.[k])?Math.max(0,Math.min(1,v[k])):0]));
export function soil(s,use){for(const [k,n]of Object.entries(SOIL[use]??{}))s.home.grime[k]=Math.min(1,s.home.grime[k]+n);}
export const dull=(s,least=.2)=>Object.keys(BATH).filter(k=>s.home.grime[k]>=least);
export const wantsScrub=s=>s.minute>=480&&s.minute<1200&&s.energy>45&&dull(s,.7).length>0;
export function scrubbed(s,k){s.home.grime[k]=0;s.living.tidiness=Math.min(100,s.living.tidiness+8);return true;}
// Where a thing let go of at `p` ends up: in front of her, turned to whoever is looking if there is room.
export function landing(p,far=.55){for(const a of AROUND){const q={x:p.x+Math.sin(a)*far,z:p.z+Math.cos(a)*far};if(floorAt(q,.16))return q;}return {x:p.x,z:p.z+.3};}
// Where she stands to clean `at`: behind it, so that her face shows, or wherever one can get to.
export function standBy(from,at,far=.62){for(const a of AROUND){const q={x:at.x-Math.sin(a)*far,z:at.z-Math.cos(a)*far};if(walkable(q)&&findPath(from,q))return q;}return null;}
const length=pts=>pts.reduce((n,p,i)=>i?n+Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z):0,0);
// Up and down a room, row by row, round whatever stands in it.
export function rows(from,room,far=9.5){
 const r=ROOMS.find(r=>r.id===room);if(!r)return null;const runs=[];
 for(let z=r.z-r.d/2+.45;z<=r.z+r.d/2-.35;z+=.62){let run=[];const end=()=>{if(run.length>2)runs.push([run[0],run.at(-1)]);run=[];};
  for(let x=r.x-r.w/2+.45;x<=r.x+r.w/2-.4;x+=.2){const p={x:round(x),z:round(z)};if(walkable(p)&&(!run.length||clearLine(run.at(-1),p)))run.push(p);else end();}end();}
 const way=[];let at=from,total=0,left=runs;
 while(left.length&&total<far){let best=null;for(const run of left)for(const [a,b]of [run,[run[1],run[0]]]){const path=findPath(at,a);if(!path)continue;const d=length([at,...path]);if(!best||d<best.d)best={d,run,path,b};}
  if(!best||way.length&&best.d>3)break;if(!way.length)way.push(best.path.at(-1));else{way.push(...best.path);total+=best.d;}way.push(best.b);total+=length([way.at(-2),way.at(-1)]);at=best.b;left=left.filter(q=>q!==best.run);}
 return way.length>1?way:null;}
// The way along her own footprints.
export function alongPrints(from,points){const way=[];for(const [x,z]of points){const p={x,z};if(!walkable(p))continue;if(!way.length){if(findPath(from,p))way.push(p);}else if(clearLine(way.at(-1),p))way.push(p);}return way.length>1?way:null;}
export function along(way,distance){let d=Math.max(0,distance);for(let i=1;i<way.length;i++){const a=way[i-1],b=way[i],l=Math.hypot(b.x-a.x,b.z-a.z);if(d<=l||i===way.length-1){const k=l?Math.min(1,d/l):1;return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,turn:Math.atan2(b.x-a.x,b.z-a.z),end:i===way.length-1&&d>=l};}d-=l;}return {...way[0],turn:0,end:true};}
export {length as wayLength};
