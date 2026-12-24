import {dialogue,bond,daysApart,seasonFor,FRIEND_PREFS} from './living-state.js?v=look27';
import {SNACKS,snackFor,teahouseOpen,haveSnack} from './town-life-state.js?v=look27';
import {INGREDIENTS,RECIPES,TOWN_PLACES,NEIGHBORS,wishesFor} from './town-data.js?v=look27';
import {canBake,bake,takeIngredient,eatPastry,bringTreat,nextTreat,chat,giftPastry} from './bakery-state.js?v=look27';
import {CROPS,takeSeed} from './room-state.js?v=look27';
import {FIXTURES,walkable,findPath} from './house-layout.js?v=look27';
import {weatherFor} from './weather-state.js?v=look27';
import {npcRoutine,friendshipTier} from './npc-state.js?v=look27';
export function setupTownPlay(s,{start,changed,say,restock,followTrip,getPosition,getNeighborPosition,holdNeighbor}){
 const $=id=>document.getElementById(id);let activePlace='';
 const panel=document.createElement('details');panel.open=false;panel.className='panel town-panel';panel.id='town-panel';panel.innerHTML='<summary><span>🏘 เมืองใบชา</span><small>ร้านค้า · ร้านน้ำชา · เพื่อนบ้าน</small></summary><div id="town-destinations"></div><div id="friendships"></div><p class="panel-note">เดินออกประตูสวนไปเมือง หรือแตะจุดหมายได้เลย</p>';
 document.querySelector('.sidebar .panel').before(panel);
 const kitchen=document.createElement('details');kitchen.open=false;kitchen.className='panel recipes-panel';kitchen.innerHTML='<summary><span>🥧 ครัวขนมของลาเต้</span><small>ผลผลิตจากสวน → ขนม → ของฝากเพื่อน</small></summary><p class="panel-note">มีวัตถุดิบเริ่มต้นให้แล้ว เลือกสูตรให้น้องไปทำที่ครัว</p><div id="ingredient-stock"></div><div id="recipes"></div><h3>ตะกร้าขนม</h3><div id="pastry-stock"></div><p class="panel-note" id="bakery-totals"></p>';panel.after(kitchen);
 const dialog=document.createElement('dialog');dialog.id='town-dialog';dialog.setAttribute('aria-labelledby','town-title');dialog.innerHTML='<div class="game-top"><div><span class="eyebrow">TEALEAF VILLAGE</span><h2 id="town-title"></h2></div><button id="close-town" aria-label="ปิดร้านค้า">×</button></div><p id="town-intro"></p><div id="town-content"></div>';document.body.append(dialog);
 function close(){dialog.close();activePlace='';holdNeighbor?.(null);}
 $('close-town').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;}
 for(const p of [...TOWN_PLACES,{id:'wishes',name:'เพื่อนอยากกินอะไร',icon:'📋'}]){const b=button(`${p.icon} ${p.name}`,()=>visit(p.id));b.dataset.destination=p.id;$('town-destinations').append(b);}
 for(const n of NEIGHBORS){const b=button('',()=>visit(n.id));b.dataset.neighbor=n.id;$('friendships').append(b);}
 function requirements(r){return [...Object.entries(r.ingredients).map(([k,n])=>`${INGREDIENTS.find(i=>i.id===k).name} ${s.ingredients[k]}/${n}`),...Object.entries(r.produce).map(([k,n])=>`${CROPS.find(i=>i.id===k).name} ${s.produce[k]}/${n}`)].join(' · ');}
 for(const r of RECIPES){const row=document.createElement('div');row.className='recipe-card';row.innerHTML=`<div class="recipe-title"><span>${r.icon}</span><strong>${r.name}</strong><small>ได้ ${r.yield} ชิ้น</small></div><p id="recipe-needs-${r.id}"></p><div class="recipe-bottom"><small>กินแล้วอิ่ม +${r.food}</small><button data-bake="${r.id}">ทำขนม</button></div>`;row.querySelector('button').onclick=()=>cook(r.id);$('recipes').append(row);
 const stock=document.createElement('div');stock.className='pastry-row';stock.innerHTML=`<span>${r.icon} ${r.name} <b id="pastry-${r.id}">0</b></span><div><button data-eat="${r.id}">กิน 1 ชิ้น</button></div>`;stock.querySelector('[data-eat]').onclick=()=>start({id:'snack',name:r.name,action:`กิน${r.name}`,anchor:{...getPosition()},mode:'Eat',emotion:'Happy',duration:4,complete:()=>eatPastry(s,r.id),message:'ขนมที่ทำเองอร่อยจัง ♡'});$('pastry-stock').append(stock);}
 function cook(id,manual=true,reason=''){if(!canBake(s,id)){say('วัตถุดิบยังไม่ครบ แวะร้านของชำหรือเก็บผักก่อนนะ');return false;}const r=RECIPES.find(r=>r.id===id),counter=FIXTURES.find(f=>f.id==='counter');return start({...counter,reason,recipe:id,name:r.name,action:`ทำ${r.name}`,duration:20,effects:{},complete:()=>{const ok=bake(s,id);if(!ok)say('วัตถุดิบไม่พอแล้ว ลองเช็กสูตรอีกครั้งนะ');return ok;},message:`${r.name} ${r.yield} ชิ้นพร้อมแล้ว อยู่ในตะกร้าขนมนะ 🧺`},manual);}
 function arrival(id){activePlace=id;renderDialog();dialog.showModal();}
 function neighborTarget(n){const p=getNeighborPosition?.(n.id)??{x:n.x,z:n.z};const candidates=[{x:p.x,z:p.z-1.2},{x:p.x+1.2,z:p.z},{x:p.x-1.2,z:p.z},{x:p.x,z:p.z+1.2}];return candidates.find(q=>walkable(q)&&findPath(getPosition(),q))??candidates[0];}
 function visit(id){close();const n=NEIGHBORS.find(n=>n.id===id),p=TOWN_PLACES.find(p=>p.id===id)??n??(id==='wishes'?{name:'กระดานของเพื่อน ๆ',x:0,z:17.6,anchor:{x:0,z:16.65}}:null);if(!p)return;const target=n?neighborTarget(n):p.anchor;const look=n?(getNeighborPosition?.(n.id)??{x:n.x,z:n.z}):{x:p.x,z:p.z};const ok=start({id:'visit',neighborId:n?.id,name:p.name,action:'แวะทักทาย',anchor:target,look,mode:'Wave_Test',duration:1,complete:()=>{arrival(id);return true;}});if(ok)followTrip();}
 function bring(w,manual=true,reason=''){close();const n=NEIGHBORS.find(n=>n.id===w.neighbor);if(!n)return false;const target=neighborTarget(n),look=getNeighborPosition?.(n.id)??{x:n.x,z:n.z},ok=start({id:'bring-treat',neighborId:n.id,name:n.name,action:`เอาขนมไปฝาก${n.name}`,anchor:target,look,mode:'Wave_Test',emotion:'Happy',duration:3,reason,validate:()=>!s.ordersDone.includes(w.id)&&s.pastries[w.recipe]>=w.quantity,complete:()=>{const given=bringTreat(s,w.id);say(given?`${n.name}ดีใจมากเลย ได้กินของที่อยากกินพอดี ♡`:'วันนี้เพื่อนอยากกินอย่างอื่นแล้ว ดูกระดานอีกครั้งนะ');return given;}},manual);if(ok&&manual)followTrip();return ok;}
 // Nobody asks her to: on a dry day she thinks of what a friend felt like eating, and sees it through a step at a time.
 function auto(){const h=s.minute/60;if(h<9||h>=18||weatherFor(s.day).rain||s.energy<=45||Math.random()>.45)return false;const next=nextTreat(s);if(!next)return false;const n=NEIGHBORS.find(n=>n.id===next.wish.neighbor),r=RECIPES.find(r=>r.id===next.wish.recipe);
  if(next.kind==='bring')return bring(next.wish,false,`ทำ${r.name}เสร็จแล้ว อยากเอาไปฝาก${n.name}`);
  if(next.kind==='bake')return cook(r.id,false,`${n.name}อยากกิน${r.name} ทำไปฝากดีกว่า`);
  return restock();}
 function wishRows(root,filter){for(const o of wishesFor(s.day).filter(o=>!filter||o.neighbor===filter)){const r=RECIPES.find(r=>r.id===o.recipe),n=NEIGHBORS.find(n=>n.id===o.neighbor),row=document.createElement('div');row.className='order-card';row.innerHTML=`<strong>${r.icon} ${n.name}อยากกิน${r.name} ${o.quantity} ชิ้น</strong><p>ตอนนี้มี ${s.pastries[r.id]} ชิ้น</p>`;const b=button(s.ordersDone.includes(o.id)?'ให้แล้ววันนี้ ♡':'เอาไปฝาก',()=>bring(o));b.dataset.wish=o.id;b.disabled=s.ordersDone.includes(o.id)||s.pastries[o.recipe]<o.quantity;row.append(b);root.append(row);}}
 function renderDialog(){if(!activePlace)return;const root=$('town-content');root.replaceChildren();
  if(activePlace==='market'||activePlace==='seedShop'){
   const seed=activePlace==='seedShop';$('town-title').textContent=seed?'ร้านเมล็ดซันนี่':'ร้านของชำใบชา';$('town-intro').textContent=seed?'เมล็ดหนึ่งเมล็ด เริ่มเรื่องอร่อยได้หลายอย่าง':'ขาดอะไรหยิบกลับไปทำขนมได้เลย';
   for(const i of seed?CROPS:INGREDIENTS){const row=document.createElement('div');row.className='market-row';row.innerHTML=`<span>${i.icon} ${i.name}<small>มี ${(seed?s.seeds:s.ingredients)[i.id]} ${seed?'เมล็ด':'หน่วย'}</small></span>`;const b=button('หยิบ 1',()=>{if((seed?takeSeed:takeIngredient)(s,i.id)){changed();renderDialog();}});b.dataset.marketTake=i.id;row.append(b);root.append(row);}
  }
  else if(activePlace==='wishes'){$('town-title').textContent='วันนี้เพื่อนอยากกินอะไร';$('town-intro').textContent='ทำขนมไปฝาก เพื่อนจะดีใจและสนิทกันมากขึ้น · ปล่อยให้น้องใช้ชีวิตเอง น้องก็ทำไปฝากเองได้';wishRows(root);}
 else if(activePlace==='teahouse'){const snack=snackFor(s.day),open=teahouseOpen(s);
  $('town-title').textContent='ร้านน้ำชาป้านิ่ม';
  $('town-intro').textContent=open?`${seasonFor(s.day)}นี้ป้านิ่มทำ${snack.name}ไว้ · เปิด 08:00–20:00`:'ป้านิ่มปิดร้านแล้ว แวะใหม่ระหว่าง 08:00–20:00 นะ';
  const row=document.createElement('div');row.className='market-row';
  row.innerHTML=`<span>${snack.icon} ${snack.name}<small>อิ่ม +${snack.food} · สบายใจ +${snack.joy} · เมนูเปลี่ยนทุกฤดู</small></span>`;
  const b=button('นั่งกินที่ร้าน',()=>{close();const place=TOWN_PLACES.find(p=>p.id==='teahouse');
   start({id:'snack',name:'ร้านน้ำชาป้านิ่ม',action:'นั่งกิน'+snack.name,anchor:place.anchor,look:{x:place.x,z:place.z},mode:'Idle',emotion:'Happy',duration:9,
    complete:()=>{const got=haveSnack(s);if(got)say(`${got.icon} ${got.name}อุ่นกำลังดี นั่งกินหมดแล้วค่อยเดินกลับ`);else say('ร้านปิดไปแล้ว ไว้มาใหม่นะ');return !!got;}});});
  b.dataset.snack=snack.id;b.disabled=!open;b.title=open?'นั่งกินที่ร้าน':'ร้านยังไม่เปิด';
  row.append(b);root.append(row);
  const note=document.createElement('p');note.className='panel-note';note.textContent='มานั่งพักเฉย ๆ ก็ได้ · เมนูทั้งปี: '+SNACKS.map(x=>`${x.icon} ${x.name}`).join(' · ');root.append(note);}
 else{const n=NEIGHBORS.find(n=>n.id===activePlace),tier=friendshipTier(s.friendship[n.id]),routine=npcRoutine(n.id,s.minute);$('town-title').textContent=`${n.name} · ${tier.name}`;$('town-intro').textContent=`${dialogue(s,n.id)} · ตอนนี้${routine.label}`;
  // His own book, open on the table between them: what he remembers of the two of them, kept long after Latte's week has rolled over.
  const book=bond(s,n.id),apart=daysApart(s,n.id),note=document.createElement('p');note.className='panel-note';note.dataset.book=n.id;
  note.textContent=book?.moments.length?`${n.name}จำเรื่องของเราสองคนได้ ${book.moments.length} เรื่อง (รู้จักกันตั้งแต่วันที่ ${book.met}${apart?` · ไม่ได้เจอกัน ${apart} วัน`:''}): ${book.moments.slice(-3).map(m=>`วันที่ ${m.day} ${m.text}`).join(' · ')}`:`ยังไม่มีเรื่องของเราสองคนให้${n.name}จำ ลองคุยหรือเอาขนมไปฝากดู`;root.append(note);
  const b=button('คุยด้วยกัน ♡',()=>{close();const target=neighborTarget(n),look=getNeighborPosition?.(n.id)??{x:n.x,z:n.z};start({id:'chat',neighborId:n.id,name:n.name,action:`คุยกับ${n.name}`,anchor:target,look,mode:'Wave_Test',emotion:'Talk',duration:5,complete:()=>chat(s,n.id),message:dialogue(s,n.id)});});b.dataset.chat=n.id;root.append(b);const gift=button('🎁 ให้ขนมเป็นของฝาก',()=>{close();const target=neighborTarget(n),look=getNeighborPosition?.(n.id)??{x:n.x,z:n.z};start({id:'gift',neighborId:n.id,name:n.name,action:`ให้ขนม${n.name}`,anchor:target,look,mode:'Wave_Test',emotion:'Happy',duration:4,complete:()=>{const r=giftPastry(s,n.id);if(r)say(`ให้${r.name}กับ${n.name}แล้ว ความสนิทเพิ่มขึ้น ♡`);return !!r;}});});gift.disabled=!RECIPES.some(r=>s.pastries[r.id]>0);gift.dataset.gift=n.id;root.append(gift);wishRows(root,n.id);}
 }
 let dialogSignature='';
 function render(){if(dialog.open&&NEIGHBORS.some(n=>n.id===activePlace))holdNeighbor?.(activePlace);for(const r of RECIPES){$(`recipe-needs-${r.id}`).textContent=requirements(r);const bakeButton=document.querySelector(`[data-bake=${r.id}]`),ready=canBake(s,r.id);bakeButton.disabled=!ready;bakeButton.title=ready?'ทำสูตรนี้':'วัตถุดิบยังไม่ครบ: '+requirements(r);$(`pastry-${r.id}`).textContent=s.pastries[r.id];document.querySelector(`[data-eat=${r.id}]`).disabled=!s.pastries[r.id];}
 $('ingredient-stock').textContent=INGREDIENTS.map(i=>`${i.icon} ${i.name} ${s.ingredients[i.id]}`).join(' · ');$('bakery-totals').textContent=`ทำขนมแล้ว ${s.bakedTotal} ชิ้น`;
 for(const n of NEIGHBORS){const tier=friendshipTier(s.friendship[n.id]),routine=npcRoutine(n.id,s.minute);document.querySelector(`[data-neighbor=${n.id}]`).textContent=`${n.id==='milo'?'🐻':'🐰'} ${n.name} · ${tier.name} · ${routine.label}`;}
 const signature=JSON.stringify([s.day,Math.floor(s.minute/10),s.ingredients,s.seeds,s.pastries,s.ordersDone,s.friendship,Object.values(s.living.bonds).map(b=>`${b.moments.length}:${b.told}`)]);if(dialog.open&&signature!==dialogSignature){dialogSignature=signature;renderDialog();}}
 function talkTo(id,manual=false,reason='คิดถึงเพื่อน'){const n=NEIGHBORS.find(n=>n.id===id);if(!n)return false;const target=neighborTarget(n),look=getNeighborPosition?.(id)??n;return start({id:'chat',neighborId:id,name:n.name,action:'คุยกับ'+n.name,anchor:target,look,mode:'Wave_Test',emotion:'Talk',duration:7,reason,complete:()=>chat(s,id),message:dialogue(s,id)},manual);}
 return {render,visit,cook,talkTo,auto,get open(){return dialog.open;}};
}
