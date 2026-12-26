import {packSave,openSave,bothAlbums,fileName,when,BEFORE_KEY} from './save-file.js?v=look42';
import {ALBUM_KEY,restoreAlbum,saveAlbum} from './album-state.js?v=look42';
// The page where her life is put in a file, and taken out of one again. `current()` is how she is now; `replace(text)` puts
// another state in its place and opens the game anew.
export function setupSavePage(root,{current,replace,album}){
 const el=(tag,cls,text)=>{const o=document.createElement(tag);if(cls)o.className=cls;if(text!==undefined)o.textContent=text;return o;};
 const button=(cls,text,run)=>{const b=el('button',cls,text);b.type='button';b.onclick=run;return b;};
 const kept=()=>{try{return localStorage.getItem(BEFORE_KEY);}catch{return null;}};let found=null,told='';
 async function keep(){
  navigator.storage?.persist?.().catch(()=>{});
  const file=new File([packSave(current(),JSON.stringify(album()))],fileName(),{type:'application/json'});
  // On a tablet the sheet for sharing is where one saves to Files, or hands it straight to the other tablet.
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});told='ส่งไฟล์เซฟไปแล้ว เก็บไว้ดี ๆ นะ ♡';}catch(e){told=e?.name==='AbortError'?'':'ส่งไฟล์ไม่สำเร็จ ลองอีกครั้งนะ';}draw();return;}
  const a=el('a'),url=URL.createObjectURL(file);a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);told=`เก็บเป็นไฟล์ ${file.name} แล้ว`;draw();
 }
 async function chosen(file){found=null;told='';if(!file)return;let text='';try{text=await file.text();}catch{/* told below */}const got=openSave(text);if(got.error)told=got.error;else found=got;draw();}
 function take(){const {state,album:theirs}=found;try{localStorage.setItem(BEFORE_KEY,JSON.stringify(current()));}catch{told='ที่ว่างในเบราว์เซอร์ไม่พอเก็บของเดิม เลยยังไม่ได้เปิดไฟล์นี้';found=null;draw();return;}
  saveAlbum(bothAlbums(restoreAlbum(JSON.stringify(album())),theirs),{setItem:(k,v)=>localStorage.setItem(ALBUM_KEY,v)});replace(JSON.stringify(state));}
 function back(){const text=kept();if(!text)return;localStorage.removeItem(BEFORE_KEY);replace(text);}
 let asking=false;
 function draw(){
  const out=[];
  if(found)out.push(el('p','',`ไฟล์นี้เก็บไว้เมื่อ ${when(found.saved)}`),el('p','note',`วันที่ ${found.day} ของน้อง · รูปในสมุด ${found.pictures} ใบ`),el('p','','ถ้าเปิด น้องกับของทุกอย่างในเครื่องนี้จะเปลี่ยนเป็นของในไฟล์'),button('shop-take','เปิดไฟล์นี้',take),button('dress-any','ไม่เอา',()=>{found=null;draw();}));
  else if(asking)out.push(el('p','','กลับไปใช้น้องคนที่อยู่ในเครื่องนี้ก่อนเปิดไฟล์ใช่ไหม'),button('shop-take','ใช่ กลับไป',back),button('dress-any','ไม่ใช่',()=>{asking=false;draw();}));
  else{
   const pick=el('input');pick.type='file';pick.accept='.json,application/json';pick.hidden=true;pick.onchange=()=>chosen(pick.files[0]);
   out.push(el('p','note','น้องอยู่ในเครื่องนี้เครื่องเดียว เก็บเป็นไฟล์ไว้ เผื่อเปลี่ยนเครื่องหรือเบราว์เซอร์ล้างข้อมูล'),button('shop-take','เก็บเป็นไฟล์',keep),button('dress-any','เปิดไฟล์ที่เก็บไว้',()=>pick.click()),pick);
   if(kept())out.push(button('dress-any','กลับไปใช้ของเดิมก่อนเปิดไฟล์',()=>{asking=true;draw();}));}
  if(told){const p=el('p','note',told);p.setAttribute('role','status');out.push(p);}
  root.replaceChildren(...out);
 }
 return {open(){found=null;asking=false;told='';draw();},chosen};
}
