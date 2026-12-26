import {NEEDS} from './room-state.js?v=look42';
import {coatSays} from './fur-state.js?v=look42';
import {feeling,MEALS} from './daily-life-state.js?v=look42';
import {HOBBIES} from './living-state.js?v=look42';
import {favorite} from './home-life-state.js?v=look42';
import {NEIGHBORS} from './town-data.js?v=look42';
import {friendshipTier} from './npc-state.js?v=look42';
import {HOMES} from './hood-data.js?v=look42';
import {timesSeen} from './hood-state.js?v=look42';
import {skills,STAGES} from './growth-state.js?v=look42';
// Four buttons and a card. Everything else is done by tapping her, or the thing itself.
const NEED={food:['🍚','อิ่มท้อง'],energy:['⚡','มีแรง'],joy:['🎈','สนุก'],hygiene:['🫧','สะอาด'],social:['💞','มีเพื่อน']};
const ROOM={living:'ห้องนั่งเล่น',bedroom:'ห้องนอน',bathroom:'ห้องน้ำ',kitchen:'ห้องครัว',garden:'สวน',dressing:'ห้องแต่งตัว',study:'ห้องหนังสือ',gym:'ห้องออกกำลังกาย',laundry:'ลานซักล้าง'};
const clock=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(Math.floor(m%60)).padStart(2,'0')}`;
const el=(tag,cls,text)=>{const o=document.createElement(tag);if(cls)o.className=cls;if(text!==undefined)o.textContent=text;return o;};
export function setupLifeUI(s,{ill=()=>null,cook,furniture,audio,album,saves,save,dress,shop,pet,togglePause}){
 const $=id=>document.getElementById(id),sheet=$('sheet'),pages=['life','home','album','save','furniture','decor','sound','dress','shop','pet','cook'];let page='',drawn='';
 const TITLE={life:'ลาเต้วันนี้',home:'บ้านของเรา',album:'สมุดภาพของลาเต้',save:'เก็บเซฟ',furniture:'ย้ายของในบ้าน',decor:'เปลี่ยนสีบ้าน',dress:'แต่งตัว',sound:'เสียง',cook:'วันนี้ทำอะไรกินดี'};
 for(const [id,[icon,name]]of Object.entries(NEED)){const row=el('label','need');row.append(el('span','',`${icon} ${name}`));const bar=document.createElement('progress');bar.max=100;bar.id=id+'-bar';row.append(bar);$('needs').append(row);}
 const coat=el('p','coat');$('needs').append(coat);
 function open(id){
  if(page==='furniture'&&id!=='furniture')furniture.edit(false);
  if(page==='dress'&&id!=='dress')dress(false);if(page==='shop'&&id!=='shop')shop.close();if(page==='pet'&&id!=='pet')pet.close();const dressing=id==='dress'&&page!=='dress';
  page=id;drawn='';sheet.hidden=!id;for(const p of pages)$(p+'-page').hidden=p!==id;
  $('sheet-back').hidden=!['album','save','furniture','decor','sound','dress'].includes(id);$('sheet-title').textContent=id==='shop'?shop.title():id==='pet'?pet.title():TITLE[id]??'';sheet.scrollTop=0;
  $('life-button').setAttribute('aria-expanded',String(id==='life'));$('home-button').setAttribute('aria-expanded',String(!!id&&id!=='life'));document.body.classList.toggle('sheet-open',!!id);
  if(id==='furniture')furniture.edit(true);if(id==='save')saves.open();if(dressing)dress(true);if(id==='cook')cook.draw();render();
 }
 const toggle=id=>open(page&&(id==='life')===(page==='life')?'':id);
 $('life-button').onclick=()=>toggle('life');$('home-button').onclick=()=>toggle('home');$('sheet-close').onclick=()=>open('');$('sheet-back').onclick=()=>open('home');
 for(const id of ['album','save','furniture','decor','sound'])$('go-'+id).onclick=()=>open(id);
 $('go-wardrobe').onclick=()=>open('dress');$('go-pause').onclick=()=>{togglePause();render();};
 // Sound on or off, and how loud: on its own page, which the house button leads to.
 $('sound-toggle').onclick=async()=>{await audio.enable();render();save();};
 for(const [id,key]of [['music-volume','music'],['effects-volume','effects']]){$(id).value=s.living.audio[key];$(id).oninput=e=>{s.living.audio[key]=Number(e.target.value);s.living.audio.chosen=true;audio.apply();save();};}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&page)open('');});
 const note=(root,text)=>root.replaceChildren(el('p','note',text));
 function life(mood){
  const sick=ill();$('mood-icon').textContent=sick?.icon??mood.icon;$('mood-name').textContent=sick?.name??mood.name;$('mood-reason').textContent=sick?(s.home.health.treated?'กินยาแล้ว นอนพักเดี๋ยวก็หาย':'ไม่ค่อยสบาย อยากไปหาหมอ'):mood.reason;
  coat.textContent='🪮 ขน: '+coatSays(s);
  for(const id of NEEDS){const bar=$(id+'-bar');bar.value=s[id];bar.className=s[id]<35?'low':'';}
  const told=new Set(),today=s.living.memories.filter(e=>e.day===s.day).reverse().filter(e=>!told.has(e.text)&&told.add(e.text)).slice(0,7),known=skills(s),firsts=s.living.firsts.slice(-4).reverse();
  const like=[['meal',MEALS],['hobby',HOBBIES]].map(([k,list])=>list.find(x=>x.id===favorite(s,k))?.name).filter(Boolean),place=ROOM[favorite(s,'place')];
  const now=JSON.stringify([today,known,firsts,like,place,s.friendship,s.home.hood.seen]);if(now===drawn)return;drawn=now;
  const day=$('today');if(!today.length)note(day,'วันนี้เพิ่งเริ่ม ยังไม่มีเรื่องเล่าเลย');else day.replaceChildren(...today.map(e=>{const p=el('p','moment');p.append(el('time','',clock(e.minute)),el('span','',e.text));return p;}));
  const list=$('skills');if(!known.length)note(list,'ยังไม่ได้ลองทำอะไรบ่อย ๆ เลย');else list.replaceChildren(...known.map(k=>{const row=el('p','skill'),dots=el('span','dots');row.append(el('span','',`${k.icon} ${k.name}`),dots,el('small','',STAGES[k.stage-1].name));for(let i=0;i<STAGES.length;i++)dots.append(el('i',i<k.stage?'on':''));return row;}));
  const first=$('firsts');if(!firsts.length)note(first,'ยังไม่มี');else first.replaceChildren(...firsts.map(e=>{const p=el('p','moment');p.append(el('time','',`วันที่ ${e.day}`),el('span','',e.text));return p;}));
  $('likes').replaceChildren(...[...NEIGHBORS.map(n=>`${n.id==='milo'?'🐻':'🐰'} ${n.name} · ${friendshipTier(s.friendship[n.id]).name}`),...HOMES.filter(h=>timesSeen(s,h.id)).map(h=>`${h.icon} ${h.name} · ${friendshipTier(timesSeen(s,h.id)*9).name}`),...(like.length?[`♡ ช่วงนี้ชอบ${like.join(' กับ ')}`]:[]),...(place?[`⌂ มุมโปรดคือ${place}`]:[])].map(t=>el('p','',t)));
 }
 function render(){const mood=feeling(s);$('face-icon').textContent=mood.icon;$('face-name').textContent=mood.name;
  if(page==='life')life(mood);
  if(page==='album')album.render();
  if(page==='home'){$('go-sound').firstElementChild.textContent=s.living.audio.enabled?'🔊':'🔇';$('go-pause').lastElementChild.textContent=s.timeScale?'หยุดเวลา':'เดินเวลาต่อ';}
  if(page==='sound'){$('sound-toggle').textContent=s.living.audio.enabled?'ปิดเสียง':'เปิดเสียง';$('sound-toggle').setAttribute('aria-pressed',String(s.living.audio.enabled));}
 }
 return {render,open,get page(){return page;}};
}
