import {MEALS,knows,canCook,cookedTimes,mealSlot} from './daily-life-state.js?v=look35';
import {el} from './dressing.js?v=look35';
import {CROPS} from './room-state.js?v=look35';
// The page that opens at the stove: what there is to cook with, and a picture of everything she can make.
// What grew here or was caught here comes first. The things she cannot make yet are at the end, faint.
export const DISH_SHEET={cols:8};
const ICON={...Object.fromEntries(CROPS.map(c=>[c.id,c.icon])),fish:'🐟'},NAME={...Object.fromEntries(CROPS.map(c=>[c.id,c.name])),fish:'ปลา'},SLOT=['มื้อเช้า','มื้อกลางวัน','มื้อเย็น','ของว่าง'];
export function dishPicture(id){const i=MEALS.findIndex(m=>m.id===id),o=el('i','dish'),rows=Math.ceil(MEALS.length/DISH_SHEET.cols);o.style.backgroundSize=`${DISH_SHEET.cols*100}% ${rows*100}%`;o.style.backgroundPosition=`${i%DISH_SHEET.cols/(DISH_SHEET.cols-1)*100}% ${Math.floor(i/DISH_SHEET.cols)/(rows-1)*100}%`;return o;}
const fishIn=(s,kind)=>kind==='any'?Object.values(s.daily.fish).reduce((a,b)=>a+b,0):s.daily.fish[kind]??0;
export const wants=m=>[...Object.entries(m.needs??{}),...(m.fish?[['fish',1]]:[])];
export const lacks=(s,m)=>wants(m).find(([k,n])=>k==='fish'?fishIn(s,m.fish)<n:s.produce[k]<n)?.[0]??'';
export function setupCookMenu(s,root,{cook,say,fetch,close}){
 function card(m){const b=el('button'),known=knows(s,m),miss=known&&lacks(s,m);b.append(dishPicture(m.id),el('span','',m.name));if(wants(m).length){const n=el('small');for(const [k,c]of wants(m))n.append(el('b',miss===k?'out':'',ICON[k]+(c>1?c:'')));b.append(n);}
  b.classList.toggle('later',!known);b.classList.toggle('short',!!miss);b.onclick=()=>{if(!known){say(`${m.name}ยังทำไม่เป็น ทำกับข้าวบ่อย ๆ เดี๋ยวก็เก่ง`);return;}close();if(miss)fetch(miss,m);else cook(m.id);};return b;}
 function draw(){const parts=[],stock=el('p','stock'),have=[...CROPS.map(c=>[ICON[c.id],s.produce[c.id]]),['🐟',fishIn(s,'any')]];stock.append(...have.map(([i,n])=>el('span',n?'':'none',`${i} ${n}`)));
  const any=el('button','dress-any','🎲 ให้น้องเลือกเอง');any.onclick=()=>{close();cook();};
  const known=MEALS.filter(m=>knows(s,m)),ours=known.filter(m=>wants(m).length).sort((a,b)=>!!lacks(s,a)-!!lacks(s,b)),now=mealSlot(s),section=(title,list)=>{if(!list.length)return;const grid=el('div','dress-grid');grid.append(...list.map(card));parts.push(el('h3','',title),grid);};
  section('จากสวนและบ่อของเรา',ours);for(const slot of [now,...[0,1,2,3].filter(i=>i!==now)])section(SLOT[slot],known.filter(m=>m.slot===slot&&!wants(m).length));
  const later=MEALS.filter(m=>!knows(s,m)).sort((a,b)=>a.at-b.at),soon=later.length?later[0].at-cookedTimes(s):0;section(`ทำบ่อย ๆ เดี๋ยวก็ทำเป็น`,later);
  if(later.length)parts.splice(parts.length-1,0,el('p','note',`อีก ${soon} ครั้งจะได้เมนูใหม่`));root.replaceChildren(stock,any,...parts);}
 return {draw,name:k=>NAME[k],ready:m=>canCook(s,m.id)};
}
