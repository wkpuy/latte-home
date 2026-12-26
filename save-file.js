// Her life in a file: to keep, or to carry to another tablet. No picture and no storage in here, only what goes in and comes out.
import {restoreAlbum,KEEP} from './album-state.js?v=look42';
export const MARK='latte-little-home',BEFORE_KEY='latte-little-room-before',LIMIT=24e6;
export const fileName=(date=new Date())=>`latte-home-${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}.json`;
const read=text=>{try{const v=JSON.parse(text);return v&&typeof v==='object'?v:null;}catch{return null;}};
export const packSave=(state,album,now=Date.now())=>JSON.stringify({kind:MARK,format:1,saved:now,state,album:restoreAlbum(album??'')});
// What is in a file somebody chose, or why it cannot be opened. The game reads `state` as carefully as it reads its own.
export function openSave(text){
 if(typeof text!=='string'||!text.length||text.length>LIMIT)return {error:'ไฟล์นี้ไม่ใช่เซฟของลาเต้'};
 const v=read(text);if(!v||v.kind!==MARK||!v.state||typeof v.state!=='object'||Array.isArray(v.state)||!Number.isFinite(v.state.version))return {error:'ไฟล์นี้ไม่ใช่เซฟของลาเต้'};
 if(v.format!==1||v.state.version>5)return {error:'เซฟนี้มาจากเกมรุ่นใหม่กว่า รีเฟรชหน้าเว็บก่อนแล้วลองอีกครั้งนะ'};
 const album=restoreAlbum(JSON.stringify(v.album??[]));
 return {state:v.state,album,saved:Number.isFinite(v.saved)?v.saved:0,day:Math.max(1,Math.floor(Number(v.state.day))||1),pictures:album.length};
}
// The pictures of both, the oldest going first when there are too many: nothing here is lost for a file that has fewer.
export function bothAlbums(here,there){const seen=new Set(),all=[...here,...there].filter(p=>!seen.has(p.image)&&seen.add(p.image));return all.map((p,i)=>[p,i]).sort(([a,i],[b,j])=>a.date<b.date?-1:a.date>b.date?1:i-j).map(([p])=>p).slice(-KEEP);}
export const when=ms=>{const d=new Date(ms),M=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];return ms?`${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()+543} เวลา ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`:'ไม่ทราบวัน';};
