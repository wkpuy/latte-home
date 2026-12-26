import {weatherFor,sunPhase,seasonIndex} from './weather-state.js?v=look42';
import {hillAt,kickAt,KICK,TOP} from './ski-data.js?v=look42';
import {campNight} from './camp-state.js?v=look42';
// A day and a night at the ski resort: she dresses warmly, goes up in the gondola and comes down again on whatever slides,
// and sleeps in the lodge. No picture in here.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const WARM_SLOTS=['clothes','hat','hands','feet'];
export const KITS=[{clothes:'skisuit',hat:'pompom',hands:'redmitts',feet:'snowboots'},{clothes:'puffer',hat:'earflap',hands:'furmitts',feet:'snowboots'},{clothes:'nordic',hat:'snowbear',hands:'mintmitts',feet:'snowboots'},{clothes:'duffle',hat:'pompom',hands:'redmitts',feet:'snowboots'}];
export const initialSki=()=>({came:0,hour:0,snowman:false,kit:null});
export function restoreSki(v){const h=initialSki(),n=(x,max)=>Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0;if(!v||typeof v!=='object')return h;h.came=n(v.came,1e5);h.hour=n(v.hour,1440);h.snowman=v.snowman===true;const kit=KITS.find(k=>WARM_SLOTS.every(slot=>k[slot]===v.kit?.[slot]));h.kit=kit?{...kit}:null;return h;}
export const ACTS={
 kit:{name:'ร้านอุ่นนุ่ม',action:'เลือกชุดกันหนาว',seconds:30,joy:14,day:true,said:'อุ่นตั้งแต่หัวถึงเท้าเลย พร้อมลุยหิมะแล้ว!',told:'ได้ชุดกันหนาวใหม่จากร้านอุ่นนุ่ม'},
 gondola:{name:'กระเช้ากอนโดล่า',action:'นั่งกอนโดล่าชมวิว',seconds:66,joy:14,energy:3,said:'ข้างบนมองเห็นทั้งภูเขาเลย!',told:'นั่งกอนโดล่าขึ้นไปบนยอดภูหิมะ'},
 ski:{name:'ลานสกี',action:'เล่นสกี',seconds:90,joy:20,energy:-9,food:-5,said:'ลงมาถึงข้างล่างแล้ว สนุกมากกก!',told:'เล่นสกีลงมาจากยอดภูหิมะ'},
 board:{name:'ลานสกี',action:'เล่นสโนว์บอร์ด',seconds:90,joy:20,energy:-9,food:-5,said:'หนูยืนบนบอร์ดได้แล้วนะ!',told:'เล่นสโนว์บอร์ดลงมาจากยอดภูหิมะ'},
 mobile:{name:'ลานสโนว์โมบิล',action:'ขี่สโนว์โมบิล',seconds:46,joy:18,energy:-4,said:'บรื๊นนน! ลมเย็นเต็มหน้าเลย',told:'ขี่สโนว์โมบิลรอบลานหิมะ'},
 tray:{name:'ลานเลื่อนหิมะ',action:'เล่นถาดเลื่อน',seconds:47,joy:16,energy:-5,food:-3,said:'ถาดวิ่งเร็วมาก ขออีกรอบ!',told:'นั่งถาดเลื่อนลงเนินหิมะ'},
 tube:{name:'ลานเลื่อนหิมะ',action:'เล่นห่วงยางเลื่อน',seconds:47,joy:16,energy:-5,food:-3,said:'หมุนติ้วเลย ตาลายนิดนึง ฮ่า ๆ',told:'นั่งห่วงยางหมุนลงเนินหิมะ'},
 snowman:{name:'ลานหิมะ',action:'ปั้นตุ๊กตาหิมะ',seconds:42,joy:14,energy:-4,said:'ตุ๊กตาหิมะของหนู น่ารักไหม ♡',told:'ปั้นตุ๊กตาหิมะตัวใหญ่'},
 angel:{name:'หิมะนุ่ม ๆ',action:'นอนทำนางฟ้าหิมะ',seconds:24,joy:10,said:'ดูสิ มีปีกด้วย!',told:'นอนทำนางฟ้าหิมะ'},
 photo:{name:'ป้ายภูหิมะขนปุย',action:'ถ่ายรูปกับป้าย',seconds:16,joy:8,said:'มาถึงภูหิมะแล้วนะ!',told:'ถ่ายรูปกับป้ายภูหิมะขนปุย'},
 eat:{name:'โกโก้หมีขาว',action:'กินของร้อน ๆ',seconds:42,joy:9,energy:6,said:'อุ่นถึงข้างในเลย'},
 warm:{name:'บ้านพักขนปุย',action:'ผิงไฟหน้าเตา',seconds:36,joy:10,energy:20,said:'มือหายเย็นแล้ว',told:'นั่งผิงไฟในบ้านพักบนภูหิมะ'},
 sleep:{name:'บ้านพักขนปุย',action:'นอนที่บ้านพัก',seconds:24,joy:8,energy:60,dark:true,said:'อรุณสวัสดิ์ ข้างนอกขาวไปหมดเลย',told:'นอนค้างที่บ้านพักบนภูหิมะ'}};
export const FOODS=[{id:'cocoa',name:'โกโก้มาร์ชเมลโลว์',icon:'☕',food:22},{id:'porridge',name:'ซุปครีมเห็ด',icon:'🍲',food:44},{id:'soup',name:'ซุปฟักทองร้อน ๆ',icon:'🎃',food:44}];
export const skiNight=campNight;
export const skiDark=s=>sunPhase(s.minute,s.day).daylight<.12;
// It never rains up there: what is rain in the village is snow.
export const skiMood=mood=>({cover:.45*(mood.cover??0),rain:0,wet:0,snow:Math.max(mood.snow??0,mood.rain??0,.35*(mood.cover??0)),lie:0});
export const closed=s=>s.minute>=21*60||s.minute<8*60;
const PLAY=['gondola','ski','board','mobile','tray','tube','snowman','angel','photo'];
export function actBlock(s,id){if(!ACTS[id])return 'ไม่รู้จัก';if(id==='sleep'&&!skiNight(s))return 'ยังไม่ดึกเลย';if(PLAY.includes(id)&&closed(s))return 'ลานหิมะปิดแล้ว เปิดอีกทีแปดโมงเช้านะ';if(id==='kit'&&closed(s))return 'ร้านปิดแล้ว พรุ่งนี้ค่อยมานะ';
 if(PLAY.includes(id)&&s.energy<14)return 'เหนื่อยแล้ว ขอพักให้หายเหนื่อยก่อนนะ';if(id==='snowman'&&s.home.ski.snowman)return 'ปั้นไว้แล้วไง ตัวนั้นน่ะ ♡';return '';}
export const nights=s=>s.home.ski.came?s.day-s.home.ski.came:0;
export const staysAtSki=s=>s.home.ski.came>0&&(nights(s)===0||nights(s)===1&&s.minute<900);
export const doneThisTrip=s=>s.living.memories.filter(e=>e.ref?.startsWith('ski-')&&(e.day>s.home.ski.came||e.day===s.home.ski.came&&e.minute>=s.home.ski.hour)).map(e=>e.ref.slice(4));
// What next, when she is left to herself; '' when it is time to go home.
export function nextAct(s,random=Math.random){
 const done=doneThisTrip(s),free=id=>!done.includes(id)&&!actBlock(s,id),pick=list=>list[Math.min(list.length-1,Math.floor(random()*list.length))];
 if(s.home.health?.ill&&!skiNight(s))return '';
 if(skiNight(s)&&(s.minute<720||s.minute>=1330||s.energy<34||done.includes('warm')))return 'sleep';
 if(nights(s)>=1&&s.minute>=840)return '';
 if(!s.home.ski.kit&&!KITS.some(k=>k.clothes===s.clothes)&&free('kit'))return 'kit';
 if(s.food<58)return 'eat';if(s.energy<30)return 'warm';
 if(closed(s)||skiDark(s)&&s.minute>1170)return free('warm')?'warm':free('eat')&&s.food<88?'eat':'warm';
 if(nights(s)<=0&&free('photo'))return 'photo';
 const can=['gondola','ski','board','mobile','tray','tube','snowman','angel',...(KITS.some(k=>!s.owned?.includes('clothes:'+k.clothes))?['kit']:[])].filter(free);if(done.length>=4&&!done.includes('eat')&&s.food<84)return 'eat';
 if(can.length)return pick(can);if(nights(s)>=1)return '';if(s.energy<48)return 'warm';return pick(['ski','board','mobile','tray','tube','gondola'].filter(id=>!actBlock(s,id)))??'warm';}
// A morning now and then, and more gladly in the cold week, when there is snow at home as well.
export function wantsSki(s,random=Math.random){
 if(s.minute<540||s.minute>780||weatherFor(s.day).rain||s.energy<60||s.food<50||s.home.health?.ill)return false;
 if(s.living.memories.some(e=>e.ref==='trip-ski'&&s.day-e.day<6||/^trip-(sea|fair|camp|orchard)$/.test(e.ref)&&s.day-e.day<2))return false;
 return random()<(seasonIndex(s.day)===3?.14:.03);}
// The set she has not got yet, or, when she has them all, the one whose turn it is.
export const nextKit=(s,owns)=>({...(KITS.find(k=>!owns(s,'clothes:'+k.clothes))??KITS[s.day%KITS.length])});
export const ownedKit=(s,owns)=>{const mine=KITS.filter(k=>WARM_SLOTS.every(slot=>owns(s,slot+':'+k[slot])));return mine.length?{...mine[s.day%mine.length]}:null;};
// ---- the way down: round the flags by herself, or wherever a finger leads her. Metres and seconds.
export const FLAGS=[[-51,-1.4],[-44.4,1.4],[-37.8,-1.3],[-31.4,.4],[-24.2,0],[-18.2,1.4],[-11.6,-1.4]].map(([z,x])=>({z,x,side:Math.sign(x)||1}));
export const SIDE=4.3,STOP=-1.2;
export function createRun({board=false}={}){
 const speed=board?4.0:4.3,run={x:0,z:TOP,v:0,vx:0,y:hillAt(0,TOP),vy:0,air:0,done:false,t:0,passed:0,next:0,held:0,to:0,jumps:0,events:[],
  steer(x){run.to=clamp(x,-SIDE,SIDE);run.held=2.2;},
  hop(force=2.5){if(run.air>0||run.done||run.v<1)return false;run.vy=force+Math.max(0,-run.slope*run.v*.0);run.air=.001;run.jumps++;run.events.push('jump');return true;},
  step(dt){if(run.done)return;for(let left=dt;left>1e-6;left-=1/60)tick(Math.min(1/60,left));}};
 const ground=(x,z)=>hillAt(x,z)+kickAt(x,z);run.slope=0;
 function tick(dt){run.t+=dt;run.held=Math.max(0,run.held-dt);const ahead=FLAGS[run.next],ending=run.z>-7;
  const to=run.held>0?run.to:ahead&&ahead.z-run.z<6.4?ahead.x+ahead.side*(ahead.x?.55:0):ending?0:run.x;
  const want=ending?Math.max(.55,speed*Math.sqrt(clamp((STOP-run.z)/6))):speed*(1-.10*Math.min(1,Math.abs(run.vx)/2));run.v+=(want-run.v)*Math.min(1,dt*(ending?3.2:.9));
  run.vx+=(clamp((to-run.x)*2.0,-2.5,2.5)*Math.min(1,run.v/2)-run.vx)*Math.min(1,dt*(run.air?.6:3.6));const was=run.z,flat=Math.cos(Math.atan(run.slope));
  run.x=clamp(run.x+run.vx*dt,-SIDE,SIDE);run.z+=run.v*flat*dt;const g=ground(run.x,run.z);run.slope=(hillAt(run.x,run.z-.2)-hillAt(run.x,run.z+.2))/.4;
  if(was<KICK.z1&&run.z>=KICK.z1&&Math.abs(run.x)<KICK.half&&!run.air){run.air=.001;run.vy=1.9;run.jumps++;run.events.push('jump');run.y=hillAt(run.x,run.z)+KICK.high;}
  if(run.air){run.air+=dt;run.vy-=7.4*dt;run.y+=run.vy*dt;if(run.y<=g&&run.air>.08){run.y=g;run.air=0;run.vy=0;run.events.push('land');}}else run.y=g;
  while(run.next<FLAGS.length&&run.z>FLAGS[run.next].z){const f=FLAGS[run.next++];if((run.x-f.x)*f.side>-.35||!f.x){run.passed++;run.events.push('flag');}}
  if(run.z>=STOP-.12&&run.v<.75){run.done=true;run.v=0;run.vx=0;run.y=hillAt(run.x,run.z);run.events.push('stop');}}
 return run;}
// ---- down the lane on the tray or in the ring: how far, 0 to 1, when `w` of the time is gone
export const slid=w=>{w=clamp(w);return 1-(1-w**1.8)**1.7;};
