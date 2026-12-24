import {favorite} from './home-life-state.js?v=look29';
import {HOBBIES,FRIEND_PREFS,RODS,leaveTrace,tidyTrace,recentCount,pickFresh,autonomy,remember,didRecently,favoriteHobby,dialogue,recordBond,metAgain,shareFriend,keepFish,skillLevel} from './living-state.js?v=look29';
import {feeling} from './daily-life-state.js?v=look29';
import {weatherFor,sunPhase,clockText} from './weather-state.js?v=look29';
import {snackFor,teahouseOpen,haveSnack} from './town-life-state.js?v=look29';
import {TOWN_PLACES,FOUNTAIN} from './town-data.js?v=look29';
import {FIXTURES,PLOTS,SPOTS,findPath,walkable,roomOf} from './house-layout.js?v=look29';
import {FISHING_POND} from './pond-layout.js?v=look29';
import {createLivingScene} from './living-scene.js?v=look29';
import {createLivingAudio} from './living-audio.js?v=look29';

// Quiet things take a while, the way they do for anyone; chores do not.
const LINGER={read:48,draw:42,diary:36,listen:38,watchrain:42,stargaze:44,sunbathe:36,toy:26};
export function setupLiving(s,d,house,actor,town,{start,getTask,useFixture,meal,chat,say,save}){
 const scene=createLivingScene(d,house,actor),audio=createLivingAudio(s.living.audio);let visit=null,lastVisitCheck=-1;
 // Outdoor hours follow the season's own light, so the hour she names moves through the year with it.
 function available(id){const sun=sunPhase(s.minute,s.day);if(id==='watchrain'&&!weatherFor(s.day).rain)return 'วันนี้ฝนยังไม่ตก';if(id==='sunbathe'&&(sun.hour<sun.rise+1||sun.hour>=sun.rise+4||weatherFor(s.day).rain))return `แดดเช้าช่วงนี้ของปีอยู่ราว ${clockText(sun.rise+1)}–${clockText(sun.rise+4)} และต้องไม่มีฝน`;if(id==='stargaze'&&sun.daylight>0)return `ฤดูนี้ฟ้ามืดราว ${clockText(sun.set)} รออีกหน่อยนะ`;return '';}
 function hobby(id,manual=true,reason=''){const h=HOBBIES.find(h=>h.id===id);if(!h)return false;const blocked=available(id);if(blocked){if(manual)say(blocked);return false;}
  const waterPlot=id==='waterplants'?s.plots.findIndex(p=>p&&!p.watered):-1;if(id==='waterplants'&&waterPlot<0){if(manual)say('ต้นไม้วันนี้ได้รับน้ำครบแล้ว 🌿');return false;}
  const sofa=FIXTURES.find(f=>f.id==='sofa');let anchor=SPOTS[h.where]?{...SPOTS[h.where].anchor}:h.where==='sofa'?sofa.anchor:h.where==='pond'?FISHING_POND.anchor:h.where==='table'?{x:1.25,z:.85}:h.where==='window'?{x:-2.1,z:-3.25}:h.where==='garden'?(waterPlot>=0?{x:PLOTS[waterPlot].x,z:PLOTS[waterPlot].z+.7}:{x:-1.3,z:4.5}):{x:-2.4,z:1.9};
  if(!manual&&h.where==='rug'){const corners={garden:{x:-1.3,z:4.5},living:{x:-2.4,z:1.9},bedroom:{x:-2.35,z:-2.3},kitchen:{x:2.3,z:2},bathroom:{x:2.05,z:-1.25}};anchor=corners[favorite(s,'place')]??anchor;}
  const look=SPOTS[h.where]?{...SPOTS[h.where].look}:waterPlot>=0?PLOTS[waterPlot]:h.where==='pond'?FISHING_POND:h.where==='window'?{x:-2.1,z:-4}:h.where==='table'?{x:1.25,z:1.65}:{x:anchor.x,z:anchor.z+1};
  return start({id:'hobby-'+id,fixtureId:id==='listen'?'sofa':undefined,name:h.name,action:h.name,anchor,look,mode:'Idle',emotion:feeling(s).face,duration:LINGER[id]??16,reason:reason||'อยาก'+h.name,effects:{joy:h.joy,energy:['tidy','wipe','sweep'].includes(id)?-2:3},complete:()=>{if(['tidy','wipe','sweep'].includes(id)){s.living.tidiness=Math.min(100,s.living.tidiness+35);const put=tidyTrace(s);if(put)remember(s,'tidy',`เก็บ${put.name}เข้าที่`,put.id);}else Math.random()<.4&&leaveTrace(s,id);if(waterPlot>=0)s.plots[waterPlot].watered=true;remember(s,'hobby',waterPlot>=0?`รดน้ำ${PLOTS[waterPlot].id+1}เรียบร้อย`:`ได้${h.name}`,id);return true;}},manual);
 }
 function invite(id){if(visit)return;const point={x:-.9,z:1.3};if(!town.invite(id,point,210))return;visit={id,point,arrived:false};s.living.lastVisitDay=s.day;save();}
 function approach(id){const p=town.neighborPosition(id);if(!p)return null;return [{x:p.x,z:p.z-1.1},{x:p.x-1.1,z:p.z},{x:p.x+1.1,z:p.z}].find(q=>walkable(q)&&findPath(s.position,q));}
 function shared(id,manual=true){const anchor=approach(id);if(!anchor)return false;const p=FRIEND_PREFS[id];return start({id:'shared-'+p.hobby,neighborId:id,name:p.name,action:p.hobbyName+'ด้วยกัน',anchor,look:town.neighborPosition(id),mode:'Idle',emotion:'Happy',duration:15,reason:'อยากใช้เวลากับ'+p.name,complete:()=>shareFriend(s,id),message:dialogue(s,id)},manual);}
 // An errand she gave herself: a loop through town, and a snack at the tea house if she is hungry.
 const STROLL_SPOTS=[{x:-21.2,z:13.9},{x:-16.4,z:12.9},{x:-20,z:10.3},{x:-25.4,z:12.4},{x:-14.6,z:10.2}];
 function stroll(reason){const snack=snackFor(s.day),treat=s.food<72&&teahouseOpen(s);
  const teahouse=TOWN_PLACES.find(p=>p.id==='teahouse');
  const spot=treat?teahouse.anchor:STROLL_SPOTS[Math.floor(Math.random()*STROLL_SPOTS.length)];
  return start({id:'stroll',name:treat?'ร้านน้ำชาป้านิ่ม':'เดินเล่นในเมือง',action:treat?'แวะกิน'+snack.name:'เดินเล่นดูเมือง',anchor:spot,look:treat?{x:teahouse.x,z:teahouse.z}:{...FOUNTAIN},mode:'Idle',emotion:'Happy',duration:treat?10:12,
   reason:treat?`หิวนิด ๆ อยากแวะกิน${snack.name}ที่ร้านป้านิ่ม`:reason,effects:treat?null:{joy:6,social:8,energy:-3},
   complete:()=>{if(treat){const got=haveSnack(s);if(got)say(`${got.icon} กิน${got.name}หมดแล้ว อิ่มกำลังดี`);return !!got;}remember(s,'town','ออกไปเดินเล่นดูเมือง','stroll');return true;}},false);}
 function auto(){const choice=autonomy(s);if(choice){if(choice.kind==='stroll')return stroll(choice.reason);if(choice.kind==='fixture'&&choice.id==='bed'&&s.energy<35)return start({id:'hobby-yawn',name:'พักสักหน่อย',action:'หาว',anchor:{...s.position},mode:'Idle',emotion:'Wide',duration:3,reason:choice.reason,next:()=>useFixture('bed',false,choice.reason)},false);if(choice.kind==='fixture')return useFixture(choice.id,false,choice.reason);if(choice.kind==='meal')return meal(false,choice.reason);if(choice.kind==='friend'){if(visit?.arrived)return shared(visit.id,false);return chat(favorite(s,'friend')||'milo',false,choice.reason);}if(choice.kind==='hobby')return hobby(choice.id,false,choice.reason);}
  if(visit?.arrived&&s.social<80)return shared(visit.id,false);
   if(Math.random()<.48){let options=HOBBIES.filter(h=>!available(h.id)&&!didRecently(s,h.id));if(!options.length)options=HOBBIES.filter(h=>!available(h.id));const preferred=favorite(s,'hobby')||favoriteHobby(s),fav=options.find(h=>h.id===preferred);const chosen=fav&&Math.random()<.55/(1+recentCount(s,fav.id))?fav:pickFresh(s,options);if(!chosen)return false;return hobby(chosen.id,false,chosen===fav?`อยากทำ${chosen.name}ที่ชอบ`:recentCount(s,chosen.id)?'มีเวลาว่าง อยาก'+chosen.name:`ไม่ได้${chosen.name}มาพักใหญ่แล้ว`);}return false;
 }
 function completed(task){if(task.id==='bed')remember(s,'sleep','ได้นอนพักบนเตียง');if(task.id==='shower')remember(s,'home','อาบน้ำเรียบร้อย','shower');if(task.id==='counter'&&task.recipe)remember(s,'bake','อบขนมสำเร็จ',task.recipe);if(task.id==='harvest')remember(s,'garden','เก็บผลผลิตจากสวน');if(task.id.startsWith('move-'))remember(s,'move',task.action,task.id.slice(5));
  if(task.id==='fishing')s.living.rod=RODS.filter(r=>skillLevel(s.daily.fishingXP)>=r.level).at(-1).id;   // she reaches for the best rod she can handle
  if(task.id==='catch-celebrate')keepFish(s,task.fish.id);                                                 // the first of each kind comes home to the tank
  if(task.id==='pet')remember(s,'love','ได้รับการลูบหัวและกำลังใจ');}
 function update(task,dt,time){scene.update(s,task,dt);audio.update(s,task,time,task?.phase==='walking');if(visit){const p=town.neighborPosition(visit.id);if(p&&!visit.arrived&&Math.hypot(p.x-visit.point.x,p.z-visit.point.z)<.25){visit.arrived=true;remember(s,'friend',`${FRIEND_PREFS[visit.id].name}แวะมาหาที่บ้าน`,visit.id);
  // He says hello out of the old book first, and only then does today go into it.
  say(dialogue(s,visit.id));recordBond(s,visit.id,'ได้แวะมานั่งเล่นที่บ้านของลาเต้','visit');metAgain(s,visit.id);save();}if(visit.arrived&&p&&Math.hypot(p.x-visit.point.x,p.z-visit.point.z)>2.5)visit=null;}
  if(s.autoLife&&!visit&&!getTask()&&s.minute>=600&&s.minute<1080&&s.living.lastVisitDay!==s.day&&Math.floor(time/30)!==lastVisitCheck){lastVisitCheck=Math.floor(time/30);const ids=Object.keys(FRIEND_PREFS).filter(id=>s.friendship[id]>=20);if(ids.length&&Math.random()<.20)invite(ids[Math.floor(Math.random()*ids.length)]);}
 }
 return {aquarium:scene.aquarium,update,auto,hobby,stroll,shared,completed,reset:scene.reset,leave:scene.leave,audio};
}
