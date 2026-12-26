import {WEAR,SPOTS} from './house-layout.js?v=look43';
import {SHOP_ROOM} from './ski-data.js?v=look43';
import {GOODS,HOURS,owns,takeHome,nameOf,shopOf,shopOpen,wantsNew,wornAt,putOn} from './shop-goods.js?v=look43';
import {createWearShops} from './wear-scene.js?v=look43';
import {el,picture} from './dressing.js?v=look43';
// Tap a clothes shop: she walks there, and a page opens with everything it has. One touch puts a thing on her, the one
// button takes it. What was taken is kept on and carried home; what was only tried on stays in the shop.
const KIND={clothes:'ชุด',feet:'รองเท้า',hat:'หมวก',face:'แว่นตา',hands:'ถุงมือ'};
export function setupWearShops(s,d,house,actor,{root,start,say,followTrip,open,equip,changed}){
 const scene=createWearShops(d,house,actor),grid=el('div','dress-grid'),take=el('button','shop-take');root.append(grid,take);let shop='',held='',before=null,got=[];
 const room=id=>id==='ski'?SHOP_ROOM:WEAR.rooms.find(r=>r.id===id),slotOf=key=>key.split(':'),SLOT_LIST=['clothes','feet','hat','face','hands'];
 const snapshot=()=>Object.fromEntries(SLOT_LIST.map(slot=>[slot,wornAt(s,slot)]));
 const putBack=slot=>putOn(s,slot,before[slot]),drop=()=>{for(const slot of SLOT_LIST)if(!owns(s,slot+':'+wornAt(s,slot)))putBack(slot);};
 function draw(){const at=root.parentElement?.scrollTop??0,parts=[];let kind='';for(const key of GOODS[shop]){const [slot,id]=slotOf(key);if(slot!==kind&&['shoes','ski'].includes(shop)){kind=slot;parts.push(el('h3','',KIND[slot]));}const b=el('button');b.append(picture(key),el('span','',nameOf(key)));if(owns(s,key))b.classList.add('mine');b.setAttribute('aria-pressed',String(wornAt(s,slot)===id));b.onclick=()=>touch(key);parts.push(b);}
  grid.replaceChildren(...parts);take.disabled=!held||owns(s,held);take.textContent=!held?'แตะลองใส่ก่อนได้เลย':owns(s,held)?'✓ อยู่ในตู้แล้ว':'🛍️ ซื้อชิ้นนี้';if(root.parentElement)root.parentElement.scrollTop=at;}
 function touch(key){const [slot,id]=slotOf(key);if(wornAt(s,slot)===id){putOn(s,slot,before[slot]===id?'none':before[slot]);if(slot==='clothes'&&s.clothes==='none')putBack(slot);held='';}else{putOn(s,slot,id);held=key;}equip();draw();}
 take.onclick=()=>{if(!held||!takeHome(s,held))return;got.push(held);before[slotOf(held)[0]]=slotOf(held)[1];s.lastShopped=s.day;say(`ได้${nameOf(held)}แล้ว ♡`);changed();draw();};
 const shut=id=>{say(`${room(id).name} เปิด ${HOURS[0]/60} โมงเช้าถึง ${HOURS[1]/60-18} ทุ่มนะ`);return false;};
 const spec=id=>{const r=room(id);return {id:'shop-'+id,shop:id,name:r.name,action:'เลือกของที่'+r.name,anchor:{...r.anchor},look:{...r.look},mode:'Idle',emotion:'Happy',validate:()=>shopOpen(s)||s.minute<HOURS[1]+30};};
 // Home with it, into the wardrobe.
 const putAway=list=>start({id:'put-away',name:'ตู้เสื้อผ้า',action:'เอาของใหม่กลับไปเก็บเข้าตู้',anchor:{...SPOTS.wardrobe.anchor},look:{...SPOTS.wardrobe.look},mode:'Idle',emotion:'Happy',duration:5,dressed(){},effects:{joy:8},message:list.length>1?`ของใหม่ ${list.length} ชิ้นอยู่ในตู้แล้ว ♡`:`${nameOf(list[0])}อยู่ในตู้แล้ว ♡`},false);
 function go(id){if(!shopOpen(s))return shut(id);const ok=start({...spec(id),duration:1e6,onBegin(){queueMicrotask(()=>open(id));}});if(ok)followTrip();return ok;}
 // She goes by herself: looks, tries it on, and takes it home in a bag. What was chosen for her today stays on her.
 function auto(){if(!shopOpen(s))return false;const key=wantsNew(s);if(!key)return false;const id=shopOf(key),[slot,what]=slotOf(key);let was=null;const off=()=>{if(was!==null){putOn(s,slot,was);was=null;equip();}};
  return start({...spec(id),duration:24,reason:`อยากได้${KIND[slot]}ใหม่จัง ไปเดินดูร้านกันดีกว่า`,tries(left){if(left<16&&left>3&&was===null&&!owns(s,key)){was=wornAt(s,slot);const kept=s.wearing;putOn(s,slot,what);s.wearing=slot==='clothes'?'':kept;equip();}else if(left<=3)off();},undo:off,keeps:()=>was===null?{}:slot==='clothes'?{clothes:was}:slot==='hat'?{hat:was}:{wear:{...s.wear,[slot]:was}},complete(){off();takeHome(s,key);s.lastShopped=s.day;return true;},message:`เลือกได้${nameOf(key)} ♡`,next:Object.assign(()=>putAway([key]),{home:true})},false);}
 return {...scene,go,auto,name:id=>room(id)?.name??'',
  begin(id){shop=id;held='';got=[];before=snapshot();draw();},
  // what goes into a save while she is still trying things on
  kept(){const wear={...s.wear};for(const slot of ['feet','face','hands'])if(!owns(s,slot+':'+wear[slot]))wear[slot]=before[slot];return {clothes:owns(s,'clothes:'+s.clothes)?s.clothes:before.clothes,hat:owns(s,'hat:'+s.hat)?s.hat:before.hat,wear};},
  // shut the page: gives what was bought, if anything
  end(){drop();equip();const list=got;got=[];shop='';return list;},putAway,
  update(task2,dt,time){scene.update(s,task2,dt,time);if(task2?.tries&&task2.phase==='doing')task2.tries(task2.remaining);}};
}
