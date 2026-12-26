import * as T from 'three';
import {CINEMA} from './house-layout.js?v=look38';
import {NEIGHBORS} from './town-data.js?v=look38';
import {TICKET,SHOW,HOURS,playing,showing,feelAt,seenFilm,wantsCinema} from './cinema-state.js?v=look38';
import {createCinema} from './cinema-scene.js?v=look38';
import {company,someone} from './eatery-play.js?v=look38';
import {clock} from './eatery-state.js?v=look38';
import {before,reachHand} from './character-contact.js?v=look38';
import {stretch} from './staff.js?v=look38';
import {skyMood} from './weather-state.js?v=look38';
// An evening at the pictures: a ticket and a box of popcorn at the counter, then to her seat, where the film makes her
// laugh, start or cry. It may be a friend who sits beside her.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,FACING=-1.28,BEGIN=1.6,WEST=-Math.PI/2;
export function setupCinema(s,d,house,actor,{start,say,menu,followTrip,view=()=>{},sound=()=>{}}){
 const scene=createCinema(house),[mine,theirs]=scene.boxes;let active=null,start0=V(),yaw=0,stand=[],sit=[],line='';
 const seatY=.44,her=V(CINEMA.seat.x,seatY,CINEMA.seat.z);
 function reset(){mine.visible=theirs.visible=false;scene.watch(null);active=null;}
 function watch({friend='',manual=true,reason=''}={}){
  const film=playing(s.day),who=NEIGHBORS.find(n=>n.id===friend)?.name;
  if(!showing(s)){if(manual)say(`${CINEMA.name}ยังไม่เปิด ฉาย ${clock(HOURS[0])} ถึง ${clock(HOURS[1])} นะ`);return false;}
  const show={id:'cinema-film',film:film.id,name:film.name,action:'ดูหนัง',anchor:{...CINEMA.aisle},look:{x:CINEMA.aisle.x-3,z:CINEMA.aisle.z},mode:'Idle',emotion:'',duration:SHOW+BEGIN+1.6,effects:{joy:12,energy:3,social:friend?10:1},
   company:company(friend,CINEMA.friend,{...CINEMA.friendSeat,y:.46,yaw:WEST},'cinema'),complete:()=>seenFilm(s,film,who??''),message:'หนังสนุกมากเลย ♡'};
  return start({id:'cinema-ticket',film:film.id,name:CINEMA.name,action:`ไปดูหนัง${who?'กับ'+who:''}`,anchor:{...CINEMA.anchor},look:{...CINEMA.look},mode:'Idle',emotion:'',duration:TICKET,reason,validate:()=>showing(s),
   company:company(friend,CINEMA.queue,{...CINEMA.queue,y:0,yaw:Math.PI/2-.35,stands:true},'cinema'),complete:()=>true,next:()=>start(show,manual)},manual);
 }
 const go=(friend='')=>{if(watch({friend})!==false)followTrip();};
 const ask=()=>{const film=playing(s.day);if(!showing(s)){watch({});return;}menu(film.name,[{label:'ไปดูคนเดียว',run:()=>go('')},...NEIGHBORS.map(n=>({label:'ชวน'+n.name,run:()=>go(n.id)}))]);};
 const hands=(p,k=1)=>{for(const side of ['L','R']){const h=d.bones['Hand_'+side].getWorldPosition(V());reachHand(d,actor,side,h.lerp(p.clone().add(V(side==='L'?.075:-.075,.05,0).applyAxisAngle(V(0,1,0),actor.rotation.y)),k));}};
 const hold=(box,p,turn)=>{box.visible=true;box.position.copy(p);box.rotation.set(0,turn,0);};
 // He fills a box at the machine, walks along the counter with it and holds it out.
 function serve(t){const v=scene.popper,g=v.g,there=ease(t,1.5,2.6)*(1-ease(t,4.7,5.9)),moving=there>.01&&there<.99,z=1.45+.80*there;g.position.set(5.84,.02+(moving?.018*Math.abs(Math.sin(t*8)):0),z);v.legs.forEach((l,i)=>l.rotation.x=moving?.5*Math.sin(t*8+i*Math.PI):0);g.rotation.y=moving?(t<4?Math.PI:0):WEST;v.torso.rotation.set(0,0,0);v.head.rotation.set(t<1.5?.16:.02,0,.05*Math.sin(t*2));v.speak(t>2.7&&t<3.6?.5*Math.abs(Math.sin(t*9)):0);v.blink(t%3<.1);g.updateMatrixWorld(true);
  const machine=scene.at(5.30,.90,1.30+.03*Math.sin(t*9)),chest=g.localToWorld(V(0,.56,.34)),give=scene.at(5.00,.92,2.28),p=machine.lerp(chest,ease(t,1.0,1.6)).lerp(give,ease(t,2.7,3.3)),k=t<3.7?1:1-ease(t,3.7,4.1);for(const i of [0,1])stretch(v,i,p.clone().add(V(0,.05,i?-.07:.07)),k);return p;}
 function update(task,dt,time,friend=null){
  const c=d.controls.target,near=Math.hypot(c.x-CINEMA.x,c.z-CINEMA.z)<15&&d.camera.position.distanceTo(c)<34;scene.update(s,dt,time,near);
  const at=task?.id?.startsWith('cinema-')?task:null;if(!at){if(active)reset();return;}
  if(at.phase==='walking'&&at.id==='cinema-film'){active??=at;const p=before(d,actor,0,.36,.36,.04);hands(p);hold(mine,p,actor.rotation.y);return;}
  if(at.phase!=='doing')return;
  const t=at.duration-at.remaining,left=at.remaining;
  if(active!==at){active=at;start0.copy(actor.position);yaw=actor.rotation.y;line='';if(at.id==='cinema-film'){const narrow=innerWidth<innerHeight;view(V(CINEMA.seat.x-1.15,1.05,CINEMA.seat.z+.1),V(CINEMA.seat.x+(narrow?1.4:1.1),narrow?4.2:2.9,CINEMA.seat.z+(narrow?10.5:6.6)));d.samplePose('Idle',.2);stand=Object.values(d.bones).map(b=>[b,b.position.clone(),b.quaternion.clone()]);d.samplePose('Sit_Test',.65);sit=stand.map(([b])=>[b.position.clone(),b.quaternion.clone()]);}}
  if(at.id==='cinema-ticket'){
   const p=serve(t),k=ease(t,3.3,4.0);d.samplePose('Idle',.2);d.model.updateWorldMatrix(true,true);const own=before(d,actor,0,.36,.36,.04);if(t>2.9){hands(p.clone().lerp(own,k),ease(t,2.9,3.4));}hold(mine,t<3.3?p:p.clone().lerp(own,k),actor.rotation.y);mine.visible=t>.4;
   at.detail=friend?.waiting?`รอ${friend.name}อยู่หน้าโรง`:t<2.6?'รับตั๋วหนังแล้ว รอป๊อปคอร์น':'ได้ป๊อปคอร์นแล้ว';d.setExpression(t<2.7?'Perk':t<4.6?'Fascinated':'Happy');return;}
  // ---- in her seat
  const L=at.duration,film=playing(s.day),down=ease(t,L-1.4,L-.2),a=ease(t,.2,1.4)*(1-down);d.samplePose('Idle',.2);
  stand.forEach(([b,p,q],i)=>{b.position.lerpVectors(p,sit[i][0],a);b.quaternion.slerpQuaternions(q,sit[i][1],a);});actor.position.lerpVectors(start0,her,a);actor.position.y+=.12*Math.sin(Math.PI*a);actor.rotation.set(0,yaw+Math.atan2(Math.sin(FACING-yaw),Math.cos(FACING-yaw))*a,0);
  const u=Math.min(SHOW,t-BEGIN),[from,face,words]=feelAt(film,Math.max(0,u)),fresh=u-from;scene.watch(u>=0&&left>.4?u:left<=.4?null:-1);
  const start1=face==='Wide'&&fresh>=0&&fresh<1.2&&u>1?Math.sin(Math.PI*Math.min(1,fresh/1.2)):0,laugh=face==='Laugh'||face==='Cheer';
  watching(at,friend,u,face,fresh,words,start1,laugh,a,t,film,from);
 }
 function watching(at,friend,u,face,fresh,words,jump,laugh,a,t,film,from){
  const H=d.bones.Head;H.rotation.y+=.16*a;H.rotation.z+=.03*Math.sin(t*.9)*a;if(laugh&&u>0){H.rotation.x-=.05+.05*Math.abs(Math.sin(t*7));actor.position.y+=.018*Math.abs(Math.sin(t*7));}if(face==='Cry'||face==='Sad')H.rotation.x+=.08;actor.position.y+=.05*jump;d.model.updateWorldMatrix(true,true);
  // the box in her lap, and one after another to her mouth
  const lap=before(d,actor,.09,.34+.10*jump,.40,.05);if(a<1&&t<2)hold(mine,before(d,actor,0,.36,.36,.04).lerp(lap,a),actor.rotation.y);else hold(mine,lap,actor.rotation.y);
  const cycle=(t%5.2)/5.2,still=face==='Cry'||jump>0||u<0,up=still?0:ease(cycle,.10,.26)*(1-ease(cycle,.42,.58)),top=mine.position.clone().add(V(0,.19,0)),mouth=before(d,actor,-.02,.60,.48,.03);
  const left=mine.position.clone().add(V(.085,.06,0).applyAxisAngle(V(0,1,0),actor.rotation.y)),right=face==='Cry'&&u>0?before(d,actor,-.13,.66+.02*Math.sin(t*4),.40,.02):jump>0?before(d,actor,-.13,.60,.42):top.clone().lerp(mouth,up).add(V(-.05,.02,0).applyAxisAngle(V(0,1,0),actor.rotation.y));
  if(a>.15){reachHand(d,actor,'L',d.bones.Hand_L.getWorldPosition(V()).lerp(left,a));reachHand(d,actor,'R',d.bones.Hand_R.getWorldPosition(V()).lerp(right,a));}
  d.setExpression(u<0?'Happy':up>.55&&!laugh&&face!=='Wide'?'Eat':face);
  if(friend?.here)friend.eat(v=>{v.rests??=[v.arm,v.otherArm].map(o=>o.rotation.clone());v.g.updateMatrixWorld(true);const q=v.g.localToWorld(V(0,.44,.30));hold(theirs,q,WEST);const w=((t+2.4)%5.6)/5.6,k=ease(w,.1,.26)*(1-ease(w,.42,.58)),m=v.head.localToWorld(V(0,.10,.40));stretch(v,1,q.clone().add(V(0,.05,-.08)));stretch(v,0,q.clone().add(V(0,.19,.03)).lerp(m,k));v.speak(laugh&&u>0?.7*Math.abs(Math.sin(t*8)):k>.6?.5:0);if(jump>0)v.g.position.y+=.05*jump;});else theirs.visible=false;
  at.detail=friend?.waiting?`รอ${friend.name}ก่อนนะ`:u<0?'หาที่นั่งก่อน':`${film.name}: ${words}`;
  if(u>0&&words!==line&&fresh<1){line=words;if(from>0){say(words);if(face==='Wide')sound('gasp');}}
 }
 let checked=-1;scene.tend(()=>active?.id==='cinema-ticket');
 return {...scene,scene,ask,go,watchFilm:watch,update,reset,
  auto(){if(!s.autoLife)return false;const now=Math.floor((s.day*1440+s.minute)/45);if(now===checked)return false;checked=now;if(!wantsCinema(s,skyMood(s.minute,s.day).rain>.2))return false;const friend=someone(s),who=NEIGHBORS.find(n=>n.id===friend)?.name;return watch({friend,manual:false,reason:who?`ชวน${who}ไปดูหนังดีกว่า`:`วันนี้มีหนัง${playing(s.day).kind} อยากดูจัง`});},
  leave(a){if(active?.id==='cinema-film'&&a>.3)mine.visible=theirs.visible=false;}};
}
