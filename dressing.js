import {OUTFITS,SLOTS,PICTURES,SHEET} from './outfits.js?v=look42';
import {ownsIt,wornAt,putOn} from './shop-goods.js?v=look42';
// The page where she is dressed: a picture of every thing, one touch puts it on, another takes it off.
// It is seen on her at once; she stands in her dressing room while it is open.
const TABS=[['clothes','👗','ชุด'],...Object.entries(SLOTS).map(([id,slot])=>[id,slot.icon,slot.name])];
export const el=(tag,cls,text)=>{const o=document.createElement(tag);if(cls)o.className=cls;if(text!==undefined)o.textContent=text;return o;};
// Its picture off the sheet.
export function picture(key){const i=PICTURES.indexOf(key.replace('clothes:','')),o=el('i');if(i<0)return o;const rows=Math.ceil(PICTURES.length/SHEET.cols);o.style.backgroundSize=`${SHEET.cols*100}% ${rows*100}%`;o.style.backgroundPosition=`${i%SHEET.cols/(SHEET.cols-1)*100}% ${Math.floor(i/SHEET.cols)/(rows-1)*100}%`;return o;}
export function setupDressing(s,root,{changed}){
 const tabs=el('div','dress-tabs'),grid=el('div','dress-grid'),any=el('button','dress-any','🎲 ให้น้องเลือกเอง');tabs.setAttribute('role','tablist');root.append(tabs,grid,any);let tab='clothes';
 const worn=slot=>wornAt(s,slot),put=(slot,id)=>putOn(s,slot,id),hers=slot=>(slot==='clothes'?OUTFITS:SLOTS[slot].items).filter(([id])=>ownsIt(s,slot,id));
 for(const [id,icon,name]of TABS){const b=el('button');b.setAttribute('role','tab');b.dataset.tab=id;b.append(el('span','',icon),el('strong','',name));b.onclick=()=>{tab=id;draw();grid.scrollTop=0;};tabs.append(b);}
 function draw(){for(const b of tabs.children){const on=b.dataset.tab===tab;b.setAttribute('aria-selected',String(on));b.classList.toggle('has',b.dataset.tab!=='clothes'&&worn(b.dataset.tab)!=='none');}
  const list=hers(tab);if(!list.length){grid.replaceChildren(el('p','note','ยังไม่มีเลย ไปเลือกที่ร้านในเมืองกัน'));return;}
  grid.replaceChildren(...list.map(([id,name])=>{const b=el('button');b.append(picture(tab==='clothes'?id:tab+':'+id),el('span','',name));b.setAttribute('aria-pressed',String(worn(tab)===id));b.onclick=()=>{put(tab,tab!=='clothes'&&worn(tab)===id?'none':id);changed();const at=grid.scrollTop;draw();grid.scrollTop=at;};return b;}));}
 // What she would put together herself: some days she wears a lot, some days hardly anything.
 any.onclick=()=>{const one=list=>list[Math.floor(Math.random()*list.length)][0];let next;do next=one(hers('clothes').filter(([id])=>!['none','swim','coral'].includes(id)));while(next===s.clothes);put('clothes',next);for(const slot of Object.keys(SLOTS)){const items=hers(slot);put(slot,items.length&&Math.random()<({hat:.35,ears:.5,neck:.45,face:.3,bag:.3,feet:.7,hands:.15}[slot])?one(items):'none');}if(s.hat!=='none'&&s.wear.ears!=='none')s.hat='none';changed();draw();};
 return {draw};
}
