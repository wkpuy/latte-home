import * as T from 'three';
import {ALBUM_KEY,wanted,caption,addPicture,restoreAlbum,saveAlbum,localDate} from './album-state.js?v=look42';
import {sunPhase} from './weather-state.js?v=look42';
import {FRIEND_PREFS} from './living-state.js?v=look42';
import {homeOf} from './hood-data.js?v=look42';
// Now and then somebody takes a picture of her: one more look at the scene from a good place, kept small.
const W=360,H=270;
export function setupAlbum(s,d,house,actor,{friend}){
 let album=[];try{album=restoreAlbum(localStorage.getItem(ALBUM_KEY));}catch{}const camera=new T.PerspectiveCamera(32,4/3,.05,400),paper=document.createElement('canvas');paper.width=W;paper.height=H;let done=null,drawn=-1,changed=0;const root=document.getElementById('album-page');
 function shoot(m){
  const c=d.renderer.domElement,k=Math.min(c.width/W,c.height/H),w=W*k,h=H*k,yaw=m.world?0:actor.rotation.y,turn=([x,y,z])=>new T.Vector3(actor.position.x+x*Math.cos(yaw)+z*Math.sin(yaw),y+(m.world?0:actor.position.y),actor.position.z-x*Math.sin(yaw)+z*Math.cos(yaw));
  camera.fov=2*Math.atan(Math.tan(Math.PI/180*16)*c.height/h)*180/Math.PI;camera.aspect=c.width/c.height;camera.updateProjectionMatrix();camera.position.copy(turn(m.from));camera.lookAt(turn(m.to));
  // a roof is no use to anybody with a camera, and names are not written in the air
  const hidden=[];for(const o of [house.shell.top,house.shell.upper])if(o?.visible){o.visible=false;hidden.push(o);}d.scene.traverse(o=>{if(o.userData.overviewLabel&&o.visible){o.visible=false;hidden.push(o);}});
  // a camera opens its eye wider in the dark
  const was=d.renderer.toneMappingExposure;d.renderer.toneMappingExposure=1+.75*(1-sunPhase(s.minute,s.day).daylight);d.renderer.render(d.scene,camera);d.renderer.toneMappingExposure=was;for(const o of hidden)o.visible=true;
  paper.getContext('2d').drawImage(c,(c.width-w)/2,(c.height-h)/2,w,h,0,0,W,H);return paper.toDataURL('image/jpeg',.82);
 }
 // Called before anything moves, so what is taken is what was last on the screen.
 function update(task){
  if(!task||task.phase!=='doing'||task===done)return;const m=wanted(album,task.id,s.day);if(!m){done=task;return;}if(task.duration-task.remaining<m.after)return;done=task;
  const image=shoot(m),id=friend();addPicture(album,{image,text:caption(m,FRIEND_PREFS[id]?.name??homeOf(id)?.name),ref:m.id,day:s.day,date:localDate()});saveAlbum(album,localStorage);changed++;
 }
 function render(){
  if(changed===drawn)return;drawn=changed;if(!album.length){const p=document.createElement('p');p.className='note';p.textContent='ยังไม่มีรูปเลย เดี๋ยวลาเต้ค่อย ๆ เก็บมาให้ดูนะ';root.replaceChildren(p);return;}
  root.replaceChildren(...[...album].reverse().map((p,i)=>{const b=document.createElement('button'),img=document.createElement('img'),t=document.createElement('strong'),when=document.createElement('small');b.className='photo';b.type='button';b.setAttribute('aria-pressed','false');img.src=p.image;img.alt='';img.width=W;img.height=H;t.textContent=p.text;when.textContent=new Date(p.date+'T12:00').toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'2-digit'});b.append(img,t,when);b.style.setProperty('--lean',`${((p.day*7+i*5)%5-2)*.5}deg`);
   b.onclick=()=>{const big=b.getAttribute('aria-pressed')!=='true';for(const o of root.children)o.setAttribute('aria-pressed','false');b.setAttribute('aria-pressed',String(big));b.scrollIntoView({block:'nearest',behavior:'smooth'});};return b;}));
 }
 return {update,render,get all(){return album;},get count(){return album.length;}};
}
