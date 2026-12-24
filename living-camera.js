import * as T from 'three';
import {FIXTURES} from './house-layout.js?v=look31';
const HINTS={bistro:'🍽️ เลอ ลาเต้ บิสโทร','care-doctor':'🩺 คลินิกหมอมะลิ','care-dentist':'🦷 หมอฟันข้าวปั้น','care-salon':'✂️ ร้านตัดขนฟูฟู',caddy:'🧽 ขัดห้องน้ำ',tools:'🧹 กวาด ถู ดูดฝุ่น','mess-shards':'🧹 เก็บเศษจาน','mess-food':'🧽 ถูพื้น','mess-paws':'🧽 ถูรอยเท้า','mess-water':'🧽 เช็ดน้ำ','mess-crumbs':'🌀 ดูดเศษอาหาร',treadmill:'🏃 วิ่งบนลู่',desk:'📔 เขียนไดอารี่ วาดรูป',armchair:'📖 อ่านหนังสือ',laundry:'👕 ซักผ้า',clothesline:'🧺 ตากผ้า เก็บผ้า',window:'🪟 หน้าต่าง'};
export function setupLivingCamera(d,targets){
 const stage=document.getElementById('stage');let dragging=false,lastHover=0;
const exit=document.createElement('button');exit.id='exit-immersive';exit.textContent='×';exit.setAttribute('aria-label','ออกจากเต็มจอและแสดงเมนู');exit.title='แสดงเมนู';exit.hidden=true;document.querySelector('.room').append(exit);
 const leaving=[];function immersive(on){if(!on&&document.body.classList.contains('immersive'))for(const f of leaving)f();document.body.classList.toggle('immersive',on);exit.hidden=!on;}
 async function fill(){try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen({navigationUI:'hide'});}catch{/* Embedded browsers may deny fullscreen; the in-page immersive view still works. */}}
 function enter(full=true){immersive(true);if(full)fill();}
 async function leaveImmersive(){immersive(false);if(document.fullscreenElement)try{await document.exitFullscreen();}catch{}}
 exit.onclick=leaveImmersive;document.addEventListener('keydown',e=>{if(e.key==='Escape')leaveImmersive();});
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)immersive(false);});
 const hint=document.createElement('div');hint.id='object-hint';hint.hidden=true;hint.setAttribute('aria-hidden','true');stage.append(hint);const ray=new T.Raycaster(),canvas=d.renderer.domElement;
 canvas.addEventListener('pointerdown',()=>{dragging=true;hint.hidden=true;});window.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointerleave',()=>hint.hidden=true);
 canvas.addEventListener('pointermove',e=>{if(dragging||e.pointerType==='touch'||performance.now()-lastHover<65)return;lastHover=performance.now();const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),d.camera);const hit=ray.intersectObjects(targets(),true).find(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true;});let text='';for(let o=hit?.object;o;o=o.parent){if(o.userData.fixture){text=FIXTURES.find(f=>f.id===o.userData.fixture)?.action??'';break;}if(o.userData.daily){text=o.userData.daily==='fish'?'🎣 ตกปลา':'🍽️ กินอาหารที่โต๊ะ';break;}if(o.userData.wardrobe){text='👕 เปลี่ยนชุด';break;}if(HINTS[o.userData.homeAction]){text=HINTS[o.userData.homeAction];break;}if(o.userData.plot!==undefined){text='🌱 ดูแลแปลงผัก';break;}if(o.userData.town){text='แวะไปหา';break;}}
 hint.hidden=!text;if(text){hint.textContent=text;hint.style.left=Math.max(8,Math.min(r.width-150,e.clientX-r.left+15))+'px';hint.style.top=Math.max(8,Math.min(r.height-40,e.clientY-r.top+16))+'px';}
 });return {enter,fill,onLeave:f=>leaving.push(f)};
}
