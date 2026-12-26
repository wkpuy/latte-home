import {BREAKS,needs,isBroken,breakDown,wearsOut,ring,comes,waited,mend,RINGS_AFTER,REMINDS_EVERY,OPEN} from './repair-state.js?v=look42';
import {createRepairScene} from './repair-scene.js?v=look42';
import {remember} from './living-state.js?v=look42';
import {splash,standBy} from './mess-state.js?v=look42';
import {FIXTURES} from './house-layout.js?v=look42';
// Something in the house gives up. One taps on it and she rings for the repairer, who walks over, mends it and goes home.
const NAME='ช่างบุญมี';
export function setupRepairs(s,d,house,actor,{start,say,getTask}){
 const scene=createRepairScene(s,d,house,actor),r=()=>s.home.repair;let reminded=0,thanks=false;
 const open=()=>s.minute>=OPEN[0]&&s.minute<OPEN[1];
 function call(manual=true){
  const id=r().broken;if(!id)return false;const b=BREAKS[id];
  if(r().called){if(manual)say(scene.who.phase==='working'?`${NAME}กำลังซ่อม${b.name}อยู่เลย`:scene.who.phase?`${NAME}กำลังเดินมาแล้ว`:`โทรเรียกแล้ว ${open()?'เดี๋ยวช่างก็มา':'เช้า ๆ ช่างจะมาซ่อมให้'}`);return false;}
  return start({id:'repair-call',name:b.name,action:'โทรเรียกช่าง',inPlace:true,anchor:{...s.position},look:{x:s.position.x+.35,z:s.position.z+2},mode:'Idle',emotion:'',duration:6,validate:()=>!!r().broken&&!r().called,
   onBegin(){say(`ฮัลโหล ${NAME}คะ ${b.name}เสียค่ะ`);},complete:()=>ring(s),message:open()?`${NAME}บอกว่ากำลังมาแล้ว`:`${NAME}บอกว่าเช้า ๆ จะมาซ่อมให้`},manual);}
 function breaks(id){if(!breakDown(s,id))return false;reminded=0;remember(s,'mishap',BREAKS[id].name+'เสีย','broke-'+id);say(BREAKS[id].says);if(['fridge','counter','treadmill'].includes(id))scene.trouble(scene.spot(id));return true;}
 // Whether this can be done at all just now; if one asked for it, she says why not.
 function refuses(task,manual){const id=needs(task);if(!isBroken(s,id))return false;if(manual)say(`${BREAKS[id].name}เสียอยู่ ${r().called?'รอช่างมาซ่อมก่อนนะ':'แตะที่'+BREAKS[id].name+'เพื่อเรียกช่างนะ'}`);return true;}
 function completed(task){const id=wearsOut(s,task);if(id)return breaks(id)?BREAKS[id].says:'';return '';}
 function auto(){
  if(thanks){thanks=false;const g=scene.who.v?.g.position;if(g&&scene.who.phase)return start({id:'repair-thanks',name:NAME,action:'ขอบคุณช่าง',inPlace:true,anchor:{...s.position},look:{x:g.x,z:g.z},mode:'Idle',emotion:'Happy',duration:3.4,effects:{joy:5}},false);}
  const id=r().broken;if(!id||r().called)return false;const since=waited(s);
  if(since>RINGS_AFTER)return call(false);
  if(since-reminded<REMINDS_EVERY&&reminded)return false;reminded=Math.max(.01,since);const b=BREAKS[id],p=scene.at(id),at={x:p.look.x,z:p.look.z};
  return start({id:'repair-look',name:b.name,action:'ดู'+b.name+'ที่เสีย',anchor:{...p.anchor},look:at,mode:'Idle',emotion:'',duration:4.5,validate:()=>isBroken(s,id),message:`${b.name}เสียแล้ว แตะที่${b.name} เรียกช่างให้หน่อยนะ`},false);}
 // She goes and stands by while it is being mended, if she has nothing else to do.
 function watch(){const v=scene.who.v;if(scene.who.phase!=='working'||scene.who.t>8)return false;const g=v.g.position,near=standBy(s.position,g,1.05);if(!near)return false;
  return start({id:'repair-watch',name:NAME,action:'ดูช่างซ่อม',anchor:near,look:{x:g.x,z:g.z},mode:'Idle',emotion:'Wide',duration:Math.max(2,13-scene.who.t)},false);}
 let watched=false;
 function update(task,dt,time){
  if(r().broken&&comes(s)&&!scene.who.phase){watched=false;scene.send(r().broken);}
  if(scene.who.phase==='coming'&&!r().broken)scene.dismiss();
  const event=scene.update(task,dt,time);
  if(event==='here')say(`${NAME}: สวัสดีครับ มาซ่อม${BREAKS[r().broken]?.name??'ของ'}ครับ`);
  else if(event==='mended'){const id=mend(s);if(id){remember(s,'home',`${NAME}มาซ่อม${BREAKS[id].name}ให้แล้ว`,'mended-'+id);if(['toilet','sink','shower'].includes(id))splash(s,FIXTURES.find(f=>f.id===id));say(`${NAME}: ${BREAKS[id].name}ใช้ได้เหมือนใหม่แล้วครับ`);thanks=true;}}}
 let asked=new URLSearchParams(location.search).get('broken');   // ?broken=toilet: to see it without waiting
 return {call,breaks,refuses,completed,broken:id=>isBroken(s,id),auto(){if(asked){const id=asked;asked=null;if(breaks(id))return true;}if(!watched&&scene.who.phase==='working'){watched=true;if(watch())return true;}return auto();},update,reset:scene.reset,scene,name:NAME,
  // Tapping what is broken is how one asks for the repairer.
  tapped(id){if(!isBroken(s,id))return false;call(true);return true;}};
}
