import {weatherFor,sunPhase,skyMood} from './weather-state.js?v=look42';
import {WHEEL,ROUNDABOUT,ARENA,STALLS} from './fair-data.js?v=look42';

// An evening at the night market: what there is to eat, to ride and to win, and what she takes home. No picture in here, and no money.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
// ---- the soft toys one can win, and keeps
export const DOLLS=[{id:'bear',name:'ตุ๊กตาหมี'},{id:'bunny',name:'ตุ๊กตากระต่าย'},{id:'duck',name:'ตุ๊กตาเป็ดเหลือง'},{id:'elephant',name:'ตุ๊กตาช้าง'},{id:'whale',name:'ตุ๊กตาวาฬ'},{id:'frog',name:'ตุ๊กตากบ'},{id:'star',name:'หมอนดาว'},{id:'penguin',name:'ตุ๊กตาเพนกวิน'}];
export const dollName=id=>DOLLS.find(d=>d.id===id)?.name??'ตุ๊กตา';
export const initialFair=()=>({came:0,hour:0,dolls:[],last:''});
export function restoreFair(v){const h=initialFair(),n=(x,max)=>Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0;if(!v||typeof v!=='object')return h;h.came=n(v.came,1e5);h.hour=n(v.hour,1440);if(Array.isArray(v.dolls))h.dolls=[...new Set(v.dolls.filter(id=>DOLLS.some(d=>d.id===id)))];if(h.dolls.includes(v.last))h.last=v.last;return h;}
// One she has not got yet, for as long as there is one.
export function nextDoll(s,random=Math.random){const left=DOLLS.filter(d=>!s.home.fair.dolls.includes(d.id)),from=left.length?left:DOLLS;return from[Math.min(from.length-1,Math.floor(random()*from.length))].id;}
export function winDoll(s,id){const h=s.home.fair;if(!DOLLS.some(d=>d.id===id))return false;h.last=id;if(h.dolls.includes(id))return false;h.dolls.push(id);return true;}
// ---- what is sold at the stalls, to eat on the way
export const SNACKS={
 balls:[{id:'balls',name:'ลูกชิ้นปิ้ง',icon:'🍢',food:22},{id:'sausage',name:'ไส้กรอกอีสาน',icon:'🌭',food:24}],
 floss:[{id:'pinkfloss',name:'สายไหมชมพู',icon:'🍭',food:8},{id:'bluefloss',name:'สายไหมฟ้า',icon:'☁️',food:8}],
 krok:[{id:'krok',name:'ขนมครก',icon:'🥥',food:18},{id:'tokyo',name:'ขนมโตเกียว',icon:'🥞',food:18}],
 squid:[{id:'squid',name:'หมึกย่าง',icon:'🦑',food:22},{id:'corn',name:'ข้าวโพดปิ้ง',icon:'🌽',food:20}],
 drink:[{id:'thaitea',name:'ชาเย็น',icon:'🧋',food:9,drink:true},{id:'redsoda',name:'น้ำแดงโซดา',icon:'🍹',food:7,drink:true}]};
export const snackOf=id=>Object.values(SNACKS).flat().find(f=>f.id===id);
export const BOWLS=[{id:'boat',name:'ก๋วยเตี๋ยวเรือ',icon:'🍜',food:46},{id:'padthai',name:'ผัดไทย',icon:'🍝',food:48},{id:'chicken',name:'ข้าวเหนียวไก่ย่าง',icon:'🍗',food:50}];
// ---- everything one can do there. `ride`: not in the rain
export const ACTS={
 snack:{name:'ตลาดนัด',action:'ซื้อของกินเดินเล่น',seconds:46,joy:10,energy:-2,said:'อร่อยจัง เดินกินไปดูไฟไปนี่ดีที่สุดเลย'},
 noodle:{name:'ก๋วยเตี๋ยวเฮียเส้น',action:'นั่งกินริมถนน',seconds:50,joy:11,energy:6,said:'อิ่มอุ่น ๆ เลย ขอบคุณนะเฮียเส้น'},
 wheel:{name:'ชิงช้าสวรรค์',action:'นั่งชิงช้าสวรรค์',seconds:56,joy:18,energy:-1,ride:true,said:'ข้างบนสวยมากเลย เห็นไฟทั้งตลาด',told:'นั่งชิงช้าสวรรค์ดูไฟทั้งงาน'},
 carousel:{name:'ม้าหมุน',action:'ขี่ม้าหมุน',seconds:46,joy:16,energy:-2,ride:true,said:'ม้าของหนูวิ่งเร็วที่สุดเลย!',told:'ขี่ม้าหมุนที่ตลาดนัด'},
 bumper:{name:'รถบัมป์',action:'ขับรถบัมป์',seconds:46,joy:18,energy:-5,ride:true,said:'ชนกันสนุกสุด ๆ ไปเลย!',told:'ขับรถบัมป์ชนกับเพื่อน ๆ'},
 darts:{name:'ปาลูกโป่งน้าเป้า',action:'ปาเป้าลูกโป่ง',seconds:33,joy:13,energy:-2},
 shoot:{name:'ยิงปืนจุกก๊อกพี่แม่น',action:'ยิงปืนเอาตุ๊กตา',seconds:34,joy:14,energy:-2},
 ducks:{name:'ช้อนเป็ดน้องแพ',action:'ช้อนเป็ดลุ้นรางวัล',seconds:30,joy:11,energy:-1},
 moon:{name:'พระจันทร์ถ่ายรูป',action:'นั่งพระจันทร์ถ่ายรูป',seconds:18,joy:8,energy:2,said:'ถ่ายสวย ๆ นะ หนูยิ้มแล้ว',told:'ถ่ายรูปบนพระจันทร์ที่ตลาดนัด'},
 lights:{name:'ซุ้มไฟ',action:'ยืนดูไฟระยิบระยับ',seconds:15,joy:6,energy:1,said:'ไฟเยอะเหมือนดาวตกลงมาเลย',told:'ยืนดูไฟที่ซุ้มตลาดนัด'},
 pond:{name:'สระบัว',action:'นั่งให้อาหารปลาที่สระบัว',seconds:34,joy:8,energy:3,said:'ปลาคาร์ปมากันเต็มเลย ตัวสีส้มกินเก่งสุด',told:'นั่งให้อาหารปลาที่สระบัว'},
 krathong:{name:'กระทงใบตองป้าตอง',action:'ลอยกระทง',seconds:49,joy:20,energy:-1,said:'หนูขอพรให้พี่ด้วยนะ ♡',told:'ลอยกระทงคืนพระจันทร์เต็มดวง'},
 hello:{name:'เพื่อนที่ตลาดนัด',action:'ทักทายเพื่อนที่ตลาดนัด',seconds:8,joy:4,social:9,said:'มาเที่ยวเหมือนกันเลย ♡',told:'เจอเพื่อนที่ตลาดนัด'}};
export const HOURS=[600,1430];
export const fairOpen=s=>s.minute>=HOURS[0]&&s.minute<HOURS[1];
export const fairNight=s=>1-sunPhase(s.minute,s.day).daylight;
export const wetFair=s=>skyMood(s.minute,s.day).rain>.2;
export function actBlock(s,id){const a=ACTS[id];if(!a)return 'ไม่รู้จัก';if(id==='krathong'&&fairNight(s)<.6)return 'รอฟ้ามืดก่อนนะ จะได้เห็นแสงเทียนบนน้ำ';if(!fairOpen(s))return s.minute<HOURS[0]?'ร้านยังไม่ตั้งเลย สิบโมงค่อยมานะ':'ดึกแล้ว งานเลิกแล้วล่ะ กลับบ้านกันเถอะ';if(a.ride&&wetFair(s))return 'ฝนตก เครื่องเล่นหยุดก่อนนะ';return '';}
// Opened again on the same day, before everybody has gone home, she is still there.
export const staysAtFair=s=>s.home.fair.came===s.day&&fairOpen(s);
const did=(s,id)=>s.living.memories.some(e=>e.day===s.day&&e.ref==='fair-'+id);
export const doneToday=s=>Object.keys(ACTS).filter(id=>did(s,id));


// What next, when she is left to herself; '' when she has had her evening.
export function nextAct(s,random=Math.random,festive=''){
 const done=doneToday(s),late=s.minute>1335||s.minute<HOURS[0];if(late||s.energy<24||s.home.health?.ill)return '';
 if(s.food<62&&!done.includes('noodle'))return 'noodle';if(s.food<76&&!done.includes('snack'))return 'snack';
 if(festive==='loykrathong'&&!done.includes('krathong')&&!actBlock(s,'krathong'))return 'krathong';
 const can=['wheel','carousel','bumper','darts','shoot','ducks','snack','moon','pond'].filter(id=>!done.includes(id)&&!actBlock(s,id)&&!(id==='snack'&&s.food>92));
 if(done.length>=7||!can.length)return done.includes('lights')?'':'lights';
 if(random()<.14&&!done.includes('hello'))return 'hello';
 return can[Math.min(can.length-1,Math.floor(random()*can.length))];
}
// Some evenings, when it is dry and she is rested, and not twice in a few days.
export function wantsFair(s,random=Math.random){
 if(s.minute<1040||s.minute>1200||weatherFor(s.day).rain||wetFair(s)||s.energy<48||s.food<28||s.home.health?.ill)return false;
 if(s.living.memories.some(e=>(e.ref==='trip-fair'&&s.day-e.day<3)||(e.ref==='trip-sea'&&e.day===s.day)))return false;
 return random()<.2;
}
// ---- the wheel. `turn` is how far round it has gone, in radians; cabin 0 hangs lowest when it is 0, and they rise on the right.
const TAU=Math.PI*2;
export const cabinAt=(i,turn)=>{const a=turn+i*TAU/WHEEL.cabins;return {x:WHEEL.r*Math.sin(a),y:WHEEL.hub-WHEEL.r*Math.cos(a),a};};
export const RIDE={stop:2.4,in:4.2,out:4.4};
// From `from` the wheel stops with a free cabin at the bottom, takes her once round and stops there again.
export function wheelPlan(from,taken=[],{gap=.34}={}){const n=WHEEL.cabins;let best=null;for(let i=0;i<n;i++){if(taken.includes(i))continue;const left=(((-i*TAU/n-from)%TAU)+TAU)%TAU,way=left<gap?left+TAU:left;if(!best||way<best.way)best={cabin:i,way};}return {...best,from};}
export function wheelTurn(plan,t,total){const {stop,in:on,out}=RIDE,end=total-out,k=clamp((t-on)/(end-on)),r=.09;
 if(t<stop)return plan.from+plan.way*(1-(1-t/stop)**2);if(t<on)return plan.from+plan.way;
 // it starts and stops gently and goes evenly in between
 const v=1/(1-r),g=k<r?v*k*k/(2*r):k>1-r?1-v*(1-k)**2/(2*r):v*(k-r/2);return plan.from+plan.way+TAU*g;}
// ---- the roundabout: three times round, on the animal that stands before her
export const TURNS=3;
export function horsePlan(from,taken=[]){const n=ROUNDABOUT.seats;let best=null;for(let i=0;i<n;i++){if(taken.includes(i))continue;const left=(((-i*TAU/n-from)%TAU)+TAU)%TAU,way=left<.3?left+TAU:left;if(!best||way<best.way)best={seat:i,way};}return {...best,from};}
export function horseTurn(plan,t,total){const on=5,end=total-4.6,k=clamp((t-on)/(end-on)),r=.14,v=1/(1-r),g=k<r?v*k*k/(2*r):k>1-r?1-v*(1-k)**2/(2*r):v*(k-r/2);if(t<2.4)return plan.from+plan.way*(1-(1-t/2.4)**2);return plan.from+plan.way+TAU*TURNS*g;}
export const seatAt=(i,turn)=>{const a=turn+i*TAU/ROUNDABOUT.seats;return {x:ROUNDABOUT.ring*Math.sin(a),z:ROUNDABOUT.ring*Math.cos(a),a};};
// ---- bumper cars: each looks for somebody to run into, and is thrown back when it has
export const CAR={r:.60,pace:1.75};
export function createBumpers(n=5,random=Math.random){
 const X=ARENA.w/2-CAR.r-.08,Z=ARENA.d/2-CAR.r-.08,cars=Array.from({length:n},(_,i)=>{const a=i/n*TAU;return {i,x:X*.72*Math.cos(a),z:Z*.72*Math.sin(a),vx:0,vz:0,yaw:-a,after:(i+2)%n,wait:0,shook:0,stop:false};});
 const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));let hit=null;
 function step(dt){hit=null;for(let left=Math.min(dt,.25);left>0;left-=.03)one(Math.min(.03,left));return hit;}
 function one(dt){
  for(const c of cars){c.shook=Math.max(0,c.shook-dt*2.6);c.wait-=dt;if(c.wait<=0||c.after===c.i){c.wait=2.5+random()*3;c.after=Math.floor(random()*n);if(c.after===c.i)c.after=(c.i+1)%n;}
   const o=c.to??cars[c.after],lost=c.shook>.35||c.stop||c.to&&Math.hypot(o.x-c.x,o.z-c.z)<.3,to=Math.atan2(o.x-c.x,o.z-c.z),quick=(c.to?3.6:1.9)*dt;if(!lost)c.yaw+=clamp(angle(c.yaw,to),-quick,quick);
   const push=lost?0:3.4,drag=c.stop?4:1.7;c.vx+=(Math.sin(c.yaw)*push-c.vx*drag)*dt;c.vz+=(Math.cos(c.yaw)*push-c.vz*drag)*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;
   for(const [k,v,m]of [['x','vx',X],['z','vz',Z]])if(Math.abs(c[k])>m){const fast=Math.abs(c[v]);c[k]=Math.sign(c[k])*m;c[v]*=-.7;if(!c.stop)c.yaw+=angle(c.yaw,Math.atan2(-c.x,-c.z))*.35;if(fast>.5){c.shook=Math.max(c.shook,.5);bump(c.i,-1,fast,c.x,c.z);}}}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1e-4,over=2*CAR.r-l;if(over<=0)continue;const nx=dx/l,nz=dz/l,wa=a.stop?0:b.stop?1:a.to?.2:b.to?.8:.5;   // the car led by a finger makes its way through the others
   a.x-=nx*over*wa;a.z-=nz*over*wa;b.x+=nx*over*(1-wa);b.z+=nz*over*(1-wa);
   const v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(v<=0)continue;const kick=v*.85+.55;const ka=a.to?.35:1,kb=b.to?.35:1;if(!a.stop){a.vx-=nx*kick*ka;a.vz-=nz*kick*ka;}if(!b.stop){b.vx+=nx*kick*kb;b.vz+=nz*kick*kb;}if(v>.35){a.shook=a.to?.6:1;b.shook=b.to?.6:1;bump(i,j,v,(a.x+b.x)/2,(a.z+b.z)/2);a.wait=Math.min(a.wait,.6);}}
  for(const c of cars){c.x=clamp(c.x,-X,X);c.z=clamp(c.z,-Z,Z);}}
 const bump=(a,b,fast,x,z)=>{if(!hit||fast>hit.fast)hit={a,b,fast,x,z};};
 return {cars,step};
}
// ---- the games: what each throw or shot does, decided before the first
export function throwDarts(random=Math.random,n=5){const list=Array.from({length:30},(_,i)=>i),out=[];for(let k=0;k<n;k++){const i=list.splice(Math.floor(random()*list.length),1)[0];out.push({balloon:i,hit:random()<.74});}const hits=out.filter(o=>o.hit).length;return {throws:out,hits,won:hits>=3};}
// With a cork gun one gets there in the end: the last shot never misses if the others did.
export function shootCorks(random=Math.random,n=4,dolls=7){const out=[],up=new Set(Array.from({length:dolls},(_,i)=>i));for(let k=0;k<n;k++){const left=[...up],at=left[Math.floor(random()*left.length)],hit=random()<.46||k===n-1&&!out.some(o=>o.hit);out.push({at,hit});if(hit)up.delete(at);}return {shots:out,won:true};}
export const scoopDucks=(random=Math.random)=>{const n=[0,1,2].map(()=>1+Math.floor(random()*3));return {marks:n,ducks:[2,4,7],won:n.some(x=>x===3)||n[0]===n[1]};};
// Somebody else may choose what she aims at: throw or shot number `k` goes there, and what is won is counted afresh.
export function aimDart(got,k,balloon,hit){const o=got.throws[k];if(!o)return false;if(got.throws.some((q,i)=>i<k&&q.hit&&q.balloon===balloon))return false;const later=got.throws.find((q,i)=>i>k&&q.balloon===balloon);if(later)later.balloon=o.balloon;o.balloon=balloon;o.hit=hit;got.hits=got.throws.filter(q=>q.hit).length;got.won=got.hits>=3;return true;}
export function aimCork(got,k,at){const o=got.shots[k];if(!o||got.shots.some((q,i)=>i<k&&q.hit&&q.at===at))return false;for(const q of got.shots.slice(k+1))if(q.at===at)q.hit=false;o.at=at;o.hit=true;return true;}
export function aimNet(got,k,duck){if(k>=got.ducks.length||got.ducks.slice(0,k).includes(duck))return false;const j=got.ducks.indexOf(duck);if(j>k)got.ducks[j]=got.ducks[k];got.ducks[k]=duck;return true;}
export const THROW={first:3.2,each:4.1},SHOT={first:3.4,each:5.2},SCOOP={first:2.6,each:6.2};
export const stallName=id=>STALLS.find(p=>p.id===id)?.name??'';
export {ease as fairEase};
