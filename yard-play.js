import {remember} from './living-state.js?v=look42';
import {weatherFor,sunPhase} from './weather-state.js?v=look42';
import {practised} from './growth-state.js?v=look42';
import {GARDEN_SPOTS,SCARECROW} from './grounds.js?v=look42';
import {findPath} from './house-layout.js?v=look42';
import {tall,thirst,weeds,tended,rained,letGo,yardWish,comesToday,PLANTS,freeSpot,setPlant,plantAt,growth,BEDS,PLANT_SPOTS} from './yard-state.js?v=look42';
import {createYardScene,PACE} from './yard-scene.js?v=look42';
// Looking after the garden: with her own hands, or by ringing for the gardener. Left alone it runs wild.
const NAME='ช่างต้นกล้า';
export function setupYard(s,d,house,actor,{start,say,menu,getTask}){
 const scene=createYardScene(s,d,house,actor),y=()=>s.home.yard;let thanks=false,checked=-99;
 const wet=manual=>{if(!weatherFor(s.day).rain)return false;if(manual)say('ฝนตกอยู่ ไว้ฝนหยุดค่อยทำสวนนะ');return true;},dark=manual=>{if(sunPhase(s.minute,s.day).daylight>.15)return false;if(manual)say('มืดแล้ว ไว้ตอนกลางวันค่อยทำนะ');return true;};
 function mow(manual=true,reason='',only=''){const part=only||(tall(s,'back')>tall(s,'front')+.05?'back':'front');
  if(wet(manual)||dark(manual))return false;if(scene.who.phase){if(manual)say(`${NAME}กำลังทำให้อยู่เลย`);return false;}if(tall(s,part)<.05){if(manual)say(`หญ้า${part==='front'?'หน้า':'หลัง'}บ้านยังสั้นอยู่เลย ไว้ยาวแล้วค่อยตัดนะ`);return false;}
  const plan=scene.long[part].plan,from=plan.samples[0],other=part==='front'?'back':'front';
  return start({id:'yard-mow',part,name:'สนามหญ้า',action:part==='front'?'ตัดหญ้าหน้าบ้าน':'ตัดหญ้าหลังบ้าน',anchor:{x:from.x,z:from.z},look:{x:plan.samples[6].x,z:plan.samples[6].z},mode:'Walk_Test',emotion:'Happy',duration:plan.seconds+1.6,reason,effects:{joy:5,energy:-7,hygiene:-8},
   complete(){tended(s,part);remember(s,'garden',part==='front'?'ตัดหญ้าหน้าบ้านจนเรียบ':'ตัดหญ้าหลังบ้านจนเรียบ','mow');return true;},message:'หญ้าเรียบแล้ว หอมกลิ่นหญ้าจัง 🌿',next:()=>!only&&tall(s,other)>.25&&s.energy>30?mow(manual,'',other):false},manual);}
 // Bed after bed, the same thing.
 function round(kind,manual=true,reason='',i=0){const b=BEDS[i];if(!b)return false;if(kind==='water'&&wet(manual)||dark(manual))return false;const last=i===BEDS.length-1,water=kind==='water';
  return start({id:water?'water':'weed',flowers:true,name:'สวนดอกไม้',action:water?'รดน้ำสวนดอกไม้':'ถอนหญ้าในแปลงดอกไม้',anchor:{...b.anchor},look:{x:b.x,z:b.z},mode:'Idle',emotion:'Happy',duration:water?5:6,reason,effects:{joy:3,energy:-1},
   complete(){if(!water)scene.pull(b.id);if(last){tended(s,water?'water':'weed');if(!water)scene.grown();remember(s,'garden',water?'รดน้ำสวนดอกไม้หน้าบ้าน':'ถอนหญ้าในแปลงดอกไม้','flowers');}return true;},message:last?water?'ดอกไม้สดชื่นแล้ว 💧':'แปลงดอกไม้สะอาดแล้ว 🌷':'',next:()=>last?false:round(kind,manual,'',i+1)},manual);}
 function plant(kind,manual=true,reason=''){if(wet(manual)||dark(manual))return false;const p=PLANTS[kind],spot=freeSpot(s,kind);if(spot<0){if(manual)say(p.where==='front'?'แปลงหน้าบ้านปลูกเต็มแล้วนะ':'หลังบ้านปลูกต้นไม้เต็มแล้วนะ');return false;}
  const [x,z]=PLANT_SPOTS[p.where][spot],anchor=[[0,.72],[.72,0],[-.72,0],[0,-.72]].map(([a,b])=>({x:x+a,z:z+b})).find(q=>findPath(s.position,q));if(!anchor){if(manual)say('ตรงนั้นเดินเข้าไปไม่ถึง');return false;}
  return start({id:'plant',tree:kind,name:p.name,action:'ปลูก'+p.name,anchor,look:{x,z},mode:'Idle',emotion:'Happy',duration:8,reason,validate:()=>freeSpot(s,kind)===spot,effects:{joy:9,energy:-3},complete(){setPlant(s,kind);remember(s,'garden','ปลูก'+p.name,'plant-'+kind);return true;},message:`ปลูก${p.name}แล้ว โตไว ๆ นะ ${p.icon}`},manual);}
 const plantMenu=()=>menu('ปลูกอะไรดี',Object.entries(PLANTS).map(([id,p])=>({label:`${p.icon} ${p.name}`,run:()=>plant(id)})));
 function call(manual=true,reason=''){if(y().called){if(manual)say(scene.who.phase?`${NAME}อยู่ในสวนแล้ว`:`โทรเรียกแล้ว เดี๋ยว${NAME}ก็มา`);return false;}if(Math.max(tall(s,'front'),tall(s,'back'),weeds(s),thirst(s))<.05){if(manual)say('สวนยังสวยอยู่เลย ไว้รกแล้วค่อยเรียกนะ');return false;}
  return start({id:'repair-call',name:NAME,action:'โทรเรียกช่างทำสวน',inPlace:true,anchor:{...s.position},look:{x:s.position.x+.35,z:s.position.z+2},mode:'Idle',emotion:'',duration:6,reason,validate:()=>!y().called,onBegin(){say(`ฮัลโหล ${NAME}คะ สวนรกแล้วค่ะ`);},complete(){y().called=true;return true;},message:comesToday({...s,home:{...s.home,yard:{...y(),called:true}}})?`${NAME}บอกว่ากำลังมาแล้ว`:`${NAME}บอกว่าเช้า ๆ ที่ฝนไม่ตกจะมาทำให้`},manual);}
 const tools=()=>menu('งานสวน',[{label:'ตัดหญ้าหน้าบ้าน',run:()=>mow(true,'','front')},{label:'ตัดหญ้าหลังบ้าน',run:()=>mow(true,'','back')},{label:'รดน้ำดอกไม้',run:()=>round('water')},weeds(s)>.1&&{label:'ถอนหญ้า',run:()=>round('weed')},{label:'ปลูกต้นไม้',run:plantMenu},{label:'เรียกช่างสวน',run:()=>call()}]);
 const at=(id,name,action,spot,duration,joy,manual,reason,emotion='')=>start({id:'yard-'+id,name,action,anchor:{...spot.anchor},look:{...spot.look},mode:id==='bench'?'Sit_Test':'Idle',emotion,duration,reason,effects:{joy,energy:id==='bench'?4:0},complete(){remember(s,'garden',action,'yard-'+id);return true;}},manual);
 const smell=(id='rabbit',manual=true,reason='')=>{const b=BEDS.find(b=>b.id===id);return at('smell','สวนดอกไม้','ชมดอกไม้',{anchor:b.anchor,look:b},9,8,manual,reason);},sit=(manual=true,reason='')=>at('bench','ม้านั่งในสวน','นั่งเล่นในสวน',GARDEN_SPOTS.bench,20,8,manual,reason),splash=(manual=true,reason='')=>at('fountain','น้ำพุ','เล่นน้ำพุ',GARDEN_SPOTS.fountain,9,7,manual,reason),greet=(manual=true)=>at('scarecrow','หุ่นไล่กา','ทักหุ่นไล่กา',{anchor:{x:SCARECROW.x-.35,z:SCARECROW.z+.95},look:SCARECROW},6,5,manual,'');
 // Everything here that answers to a tap. False when it was not one of these.
 function tapped(a){
  if(a==='garden-tools')tools();else if(a==='garden-tools-back')mow(true,'','back');else if(a==='bench')sit();else if(a==='fountain')splash();else if(a==='scarecrow')greet();
  else if(a.startsWith('flowers-')){const id=a.slice(8);menu('สวนดอกไม้',[{label:'ชมดอกไม้',run:()=>smell(id)},{label:'รดน้ำ',run:()=>round('water')},weeds(s)>.1&&{label:'ถอนหญ้า',run:()=>round('weed')},{label:'ปลูกเพิ่ม',run:plantMenu}]);}
  else if(a.startsWith('plant-')){const p=y().plants[+a.slice(6)];if(!p)return true;const q=plantAt(p),anchor=[[0,.72],[.72,0],[-.72,0],[0,-.72]].map(([x,z])=>({x:q.x+x,z:q.z+z})).find(c=>findPath(s.position,c)),name=PLANTS[p.kind].name;if(anchor)start({id:'water',flowers:true,name,action:'รดน้ำ'+name,anchor,look:q,mode:'Idle',emotion:'Happy',duration:5,effects:{joy:4},complete:()=>true,message:growth(s,p)>=1?`${name}โตเต็มที่แล้ว สวยจัง ${PLANTS[p.kind].icon}`:`${name}สูงขึ้นอีกนิดแล้ว`});}
  else return false;return true;}
 let wild=new URLSearchParams(location.search).has('wild');   // ?wild : to see it overgrown without waiting a week
 function auto(){if(wild){wild=false;letGo(s,9);}
  if(thanks){thanks=false;const g=scene.who.w?.g.position;if(g&&scene.who.phase)return start({id:'repair-thanks',name:NAME,action:'ขอบคุณช่างสวน',inPlace:true,anchor:{...s.position},look:{x:g.x,z:g.z},mode:'Idle',emotion:'Happy',duration:3.4,effects:{joy:5}},false);}
  const now=s.day*1440+s.minute;if(now-checked<45&&now>=checked)return false;checked=now;const wish=yardWish(s);
  if(wish==='call')return call(false,'โอ้โห หญ้ารกมากเลย เรียกช่างสวนดีกว่า');if(wish==='mow')return mow(false,'หญ้าเริ่มยาวแล้ว ไปตัดหญ้าดีกว่า');if(wish==='water')return round('water',false,'ดอกไม้เหี่ยวแล้ว ไปรดน้ำหน่อย');if(wish==='weed')return round('weed',false,'มีหญ้าขึ้นในแปลงดอกไม้ ไปถอนหน่อย');
  const {daylight}=sunPhase(s.minute,s.day);if(daylight<.3||weatherFor(s.day).rain||s.energy<35)return false;const n=Math.random();
  if(n<.10)return smell(BEDS[Math.floor(Math.random()*3)].id,false,'ไปดูดอกไม้หน้าบ้านดีกว่า');if(n<.18)return sit(false,'ไปนั่งเล่นในสวนดีกว่า');if(n<.23)return splash(false);
  if(n<.27&&y().plants.length<5&&practised(s,'garden')>5&&!y().plants.some(p=>growth(s,p)<.4)){const kind=Object.keys(PLANTS).filter(k=>freeSpot(s,k)>=0)[Math.floor(Math.random()*3)];return !!kind&&plant(kind,false,'อยากปลูกต้นไม้เพิ่มอีกต้น');}
  return false;}
 function update(task,dt,time){rained(s);
  if(y().called&&!scene.who.phase&&comesToday(s)&&task?.id!=='yard-mow'){const jobs=['front','back'].filter(p=>tall(s,p)>.03);scene.send([...jobs,'beds']);}
  const event=scene.update(task,dt,time);if(!event)return;
  if(event==='here')say(`${NAME}: สวัสดีค่ะ เดี๋ยวจัดสวนให้สวยเลยนะคะ`);else if(event==='front'||event==='back')tended(s,event);else if(event==='beds'){tended(s,'water');tended(s,'weed');scene.grown();}
  else if(event==='done'){y().called=false;remember(s,'home',`${NAME}มาตัดหญ้าและดูแลสวนให้`,'gardener');say(`${NAME}: เสร็จแล้วค่ะ สวนเรียบร้อยแล้ว`);thanks=true;}}
 return {mow,round,plant,call,tapped,auto,update,reset:scene.reset,scene,smell,sit,splash,greet,pace:PACE};
}
