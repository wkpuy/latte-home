import {CARE} from './house-layout.js?v=look35';
import {remember} from './living-state.js?v=look35';
import {ILLS,isOpen,illness,fallIll,treat,getWell,recovers,tasted,catches} from './care-state.js?v=look35';
import {furLook,trimmed,wantsTrim,nowOf} from './fur-state.js?v=look35';
import {weatherFor} from './weather-state.js?v=look35';
import {createCare} from './care-scene.js?v=look35';
// Feeling unwell, going to the doctor in town about it, resting afterwards; and having her coat cut when it has grown.
const VISIT={doctor:{action:'หาหมอ',duration:24,emotion:'',effects:{joy:4}},dentist:{action:'ทำฟัน',duration:25,emotion:'',effects:{joy:4}},salon:{action:'ตัดขน',duration:32,emotion:'',effects:{joy:10,hygiene:8}}};
export function setupCare(s,d,house,actor,{start,say,followTrip,nap,preview=''}){
 const scene=createCare(d,house,actor);let felt=-9,rested=-9;if(ILLS[preview])fallIll(s,preview);
 function visit(id,manual=true,reason=''){const place=CARE.rooms.find(r=>r.id===id),v=VISIT[id];if(!isOpen(s)){if(manual)say(`${place.name}ปิดแล้ว เปิดแปดโมงเช้าถึงสี่ทุ่มนะ`);return false;}
  return start({id:'care-'+id,name:place.name,anchor:{...place.anchor},look:{...place.look},mode:'Idle',reason,...v,validate:()=>isOpen(s),complete:()=>done(id),message:id==='salon'?'ตัดขนแล้วหัวเบาเลย น่ารักไหม ♡':''},manual);}
 function done(id){const ill=illness(s);
  if(id==='salon'){trimmed(s);remember(s,'care','ไปร้านฟูฟู ตัดขนทรงใหม่','care-salon');return true;}
  if(ill?.to===id){treat(s);remember(s,'care',id==='dentist'?'ไปหาหมอฟันข้าวปั้น หายปวดฟันแล้ว':`ไปหาหมอมะลิเพราะ${ill.name} หมอให้ยามากิน`,'care-'+id);say(id==='dentist'?'หายปวดฟันแล้ว! หมอบอกให้กินขนมน้อยลงนะ':'หมอให้ยามา กลับไปกินยาแล้วนอนพักนะ');}
  else{remember(s,'care',id==='dentist'?'ไปให้หมอฟันตรวจ ฟันแข็งแรงดี':'ไปตรวจสุขภาพ หมอบอกว่าแข็งแรงดี','care-'+id);say(id==='dentist'?'ฟันแข็งแรงดี วิ้ง ๆ เลย':'หมอบอกว่าแข็งแรงดีมาก!');}return true;}
 const feelIt=id=>start({id:'ill-'+id,name:ILLS[id].name,action:ILLS[id].name,anchor:{...s.position},inPlace:true,mode:'Idle',emotion:'',duration:id==='cold'?7:6,reason:ILLS[id].say},false);
 // What comes first when she is not well; false when there is nothing the matter, or nothing to be done just now.
 function auto(){const h=s.home.health,now=nowOf(s);
  if(recovers(s)){const was=getWell(s);say(was==='tooth'?'ฟันไม่ปวดแล้ว':'หายดีแล้ว! มีแรงเหมือนเดิมเลย');return false;}
  const got=catches(s);if(got){fallIll(s,got);felt=-9;}
  const ill=illness(s);if(!ill)return wantsTrim(s)&&isOpen(s)&&!weatherFor(s.day).rain&&s.energy>40&&s.food>40&&visit('salon',false,'ขนยาวจนปิดตาแล้ว ไปตัดขนดีกว่า');
  if(!h.treated){if(now-felt>.055){felt=now;return feelIt(h.ill);}if(isOpen(s)&&s.energy>15)return visit(ill.to,false,ill.to==='dentist'?'ไปให้หมอฟันดูหน่อยดีกว่า':'ไปหาหมอดีกว่า');return false;}
  if(!h.medicine)return start({id:'ill-medicine',name:'กินยา',action:'กินยา',anchor:{x:-.5,z:1.9},look:{x:.2,z:7},mode:'Idle',emotion:'',duration:6,reason:'ได้เวลากินยาแล้ว',complete:()=>{h.medicine=true;return true;}},false);
  if(s.minute<1200&&now-rested>.12&&s.position.x<9){rested=now;return nap();}
  if(now-felt>.16){felt=now;return feelIt(h.ill);}return false;}
 // On the menu when somebody taps her: only what is the matter.
 const menu=()=>{const ill=illness(s),f=furLook(s);return [ill&&!s.home.health.treated&&{label:ill.to==='dentist'?'🦷 ไปหาหมอฟัน':'🩺 ไปหาหมอ',run:()=>go(ill.to)},f.long>.25&&{label:'✂️ ไปตัดขน',run:()=>go('salon')}];};
 function go(id){if(visit(id)!==false)followTrip?.();}
 const face=()=>{const ill=illness(s);return ill?ill.face:'';};
 return {...scene,visit,go,auto,menu,face,ill:()=>illness(s),completed:task=>tasted(s,task.id)};
}
