import * as T from 'three';
import {CAMP,CAMP_SPOTS,CAMP_STOP,TENT,FIRE,LOG,SIDE,MAT,SCOPE,DECK,SIGN,HAMMOCK,TABLE,FLOWERS,atCamp,campPoint,campPath,campWalkable} from './camp-data.js?v=look42';
import {ACTS,DISHES,TOAST,actBlock,campDark,campNight,golden,mistAt,misty,nextAct,raised,toasted,wantsCamp,wetCamp} from './camp-state.js?v=look42';
import {createCamp,dishModel,mugModel,spoonModel,stickModel} from './camp-scene.js?v=look42';
import {sunPhase,skyMood} from './weather-state.js?v=look42';
import {before,reachHand} from './character-contact.js?v=look42';
import {atEase,stretch} from './staff.js?v=look42';
import {fillBowl} from './pet-state.js?v=look42';
import {remember} from './living-state.js?v=look42';
// What she does on the mountain, and how it looks. She comes in the afternoon, sleeps in her tent, and goes home the next
// morning when the mist has lifted.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),RECLINE=1.30,WAKE=5.5,PALE=new T.Color('#fffaf2'),GOLD=new T.Color('#dd9a45'),BURNT=new T.Color('#33241d');
export function setupCamp(s,d,house,actor,{start,say,menu,view=()=>{},sound=()=>{},ride,place}){
 const scene=createCamp(house),b=d.bones,local=p=>({x:p.x-CAMP.x,z:p.z-CAMP.z});let active=null,start0=V(),yaw=0,stand=[],sit=[],checked=-1,beat=-1;const hold={};
 place.add('camp',scene.all);
 // ---- things for her hands
 const hidden=o=>{o.visible=false;scene.all.add(o);return o;},stick=stickModel(),mug=hidden(mugModel()),spoon=hidden(spoonModel()),dishes=Object.fromEntries(DISHES.map(f=>[f.id,hidden(dishModel(f.id))])),bloom=hidden(scene.flower());hidden(stick.g);for(const o of stick.sweet)o.material=o.material.clone();
 function reset(){if(!active)return;active=null;scene.home();for(const k of Object.keys(hold))delete hold[k];for(const o of [stick.g,mug,spoon,bloom,...Object.values(dishes)])o.visible=false;atEase(scene.keeper);scene.pitch(s.home.camp.pitched?undefined:{cloth:0,up:0,awning:0,peg:[0,0,0,0]});}
 // ---- asking for it
 function act(id,{manual=true,reason='',anchor,look,...more}={}){
  const a=ACTS[id],blocked=actBlock(s,id);if(blocked){if(manual)say(blocked);return false;}const spot=CAMP_SPOTS[id];
  return start({id:'camp-'+id,byHand:manual,name:a.name,action:a.action,anchor:{...(anchor??spot.anchor)},look:{...(look??spot.look)},mode:'Idle',emotion:'',duration:a.seconds,reason,effects:{joy:a.joy??0,energy:a.energy??0,food:a.food??0,social:a.social??0},validate:()=>!actBlock(s,id),
   complete:()=>{remember(s,'camp',a.told,'camp-'+id);return true;},message:a.said,...more},manual);}
 const plain=id=>(manual=true,reason='')=>act(id,{manual,reason});
 const pitch=(manual=true,reason='')=>act('pitch',{manual,reason,complete:()=>{s.home.camp.pitched=true;remember(s,'camp',ACTS.pitch.told,'camp-pitch');return true;}});
 const sleep=(manual=true,reason='')=>act('sleep',{manual,reason,overnight:true,dreams:true,wake:WAKE,duration:ACTS.sleep.seconds,complete:()=>{fillBowl(s);remember(s,'camp',ACTS.sleep.told,'camp-sleep');return true;}});
 const eat=(dish='',manual=true,reason='')=>{const f=DISHES.find(f=>f.id===dish)??DISHES[(s.day+Math.floor(s.minute/60))%DISHES.length],a=ACTS.eat;return act('eat',{manual,reason,dish:f.id,action:'กิน'+f.name,effects:{joy:a.joy,energy:a.energy,food:f.food},complete:()=>{remember(s,'camp',`กิน${f.name}ฝีมือลุงดอย`,'camp-eat');return true;}});};
 const viewing=(manual=true,reason='')=>{const gold=golden(s),dark=campDark(s);return act('view',{manual,reason,gold,dark,action:gold?'ดูพระอาทิตย์ตกบนดอย':dark?'ดูไฟหมู่บ้านข้างล่าง':ACTS.view.action,message:gold?'พระอาทิตย์ลับเขาไปแล้ว สวยจังเลย':dark?'ข้างล่างไฟระยิบระยับเหมือนดาวเลย':ACTS.view.said,complete:()=>{remember(s,'camp',gold?'ดูพระอาทิตย์ตกบนดอย':ACTS.view.told,'camp-view');return true;}});};
 const nearTo=(x,z,r=1.1)=>{const from=local(atCamp(actor.position)?actor.position:CAMP_STOP.at),a0=Math.atan2(from.x-x,from.z-z);for(const k of [r,r+.35,r+.7])for(const da of [0,.6,-.6,1.2,-1.2,2,-2,3]){const p=campPoint(x+Math.sin(a0+da)*k,z+Math.cos(a0+da)*k);if(campWalkable(p)&&campPath(atCamp(actor.position)?actor.position:CAMP_STOP.at,p))return p;}return null;};
 function hello(i=0,manual=true,reason=''){const p=scene.guests[i]??scene.guests[0],spot=nearTo(p.x-.35,p.z,1.0);return !!spot&&act('hello',{manual,reason,guest:i,anchor:spot,look:campPoint(p.x,p.z)});}
 const DO={pitch,fire:plain('fire'),stars:plain('stars'),scope:plain('scope'),sleep,rest:plain('rest'),mist:plain('mist'),view:viewing,photo:plain('photo'),hammock:plain('hammock'),eat:(m,r)=>eat('',m,r),flowers:plain('flowers'),hello:(m,r)=>hello(Math.floor(Math.random()*2),m,r)};
 function tapped(a){if(!a.startsWith('camp-'))return false;const id=a.slice(5);
  if(id==='tent'){if(!s.home.camp.pitched)pitch();else if(campNight(s))sleep();else DO.rest(true);}
  else if(id==='kitchen')menu(ACTS.eat.name,DISHES.map(f=>({label:`${f.icon} ${f.name}`,run:()=>eat(f.id)})));
  else if(id.startsWith('guest'))hello(Number(id.slice(5)));else if(id==='view')misty(s)&&!wetCamp(s)?DO.mist(true):viewing();
  else if(id==='stars'&&!campDark(s))DO.stars(true);else DO[id]?.(true);return true;}
 const REASON={pitch:'กางเต็นท์ก่อนเลย คืนนี้จะได้มีที่นอน',fire:'หนาวแล้ว ไปนั่งข้างกองไฟกัน',stars:'ฟ้ามืดสนิทเลย ไปนอนดูดาวกัน',scope:'ขอส่องกล้องหน่อยนะ',sleep:'ง่วงแล้ว คืนนี้นอนในเต็นท์กัน',rest:'ขอนอนเล่นในเต็นท์หน่อย',mist:'ทะเลหมอกมาแล้ว รีบไปดูกัน!',photo:'ถ่ายรูปกับป้ายก่อนดีกว่า',hammock:'เปลน่านั่งจังเลย',eat:'หอมกลิ่นข้าวจากครัวลุงดอย หิวเลย',flowers:'ดอกคอสมอสบานเต็มเลย ไปดูใกล้ ๆ',hello:'มีเพื่อนมากางเต็นท์ด้วยแหละ'};
 function auto(){
  if(!s.autoLife)return false;
  if(atCamp(actor.position)){const id=nextAct(s);if(id&&DO[id]?.(false,id==='view'?golden(s)?'พระอาทิตย์จะตกแล้ว ไปดูกัน':'ไปดูวิวตรงลานกัน':REASON[id]))return true;
   return ride('home',{manual:false,reason:s.home.health?.ill?'ไม่ค่อยสบาย ขอกลับบ้านก่อนนะ':'เก็บของเสร็จแล้ว กลับบ้านกัน คิดถึงบ้านแล้ว'});}
  const now=Math.floor((s.day*1440+s.minute)/40);if(now===checked)return false;checked=now;return wantsCamp(s)&&ride('camp',{manual:false,reason:'พรุ่งนี้อากาศดี ไปนอนเต็นท์บนดอยกันดีกว่า!'});}
 // ---- how each of them looks
 const poseOf=(clip,t=clip==='Idle'?.2:.65)=>{d.samplePose(clip,t);return Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);};
 const seated=k=>{d.samplePose('Idle',.2);stand.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,sit[i][1],k);o.quaternion.slerpQuaternions(q,sit[i][2],k);});};
 const fresh=()=>d.model.updateWorldMatrix(true,true),hand=side=>b['Hand_'+side].getWorldPosition(V()),reach=(side,p,k=1)=>{if(k>.004)reachHand(d,actor,side,hand(side).lerp(p,k));},own=(x,y,z,gap)=>before(d,actor,x,y,z,gap),at=(x,y,z)=>actor.localToWorld(V(x,y,z)),W=(x,y,z)=>V(CAMP.x+x,y,CAMP.z+z);
 const strides=t=>d.samplePose('Walk_Test',t%(d.clips.Walk_Test?.getClip().duration??1)),here0=()=>local(start0);
 // Along a way of [second, x, z]: on foot between two places that differ, else standing; `face` is where she looks when she stands.
 function going(t,way,face,dt){let i=0;while(i<way.length-2&&t>=way[i+1][0])i++;const [t0,x0,z0]=way[i],[t1,x1,z1]=way[i+1],k=ease(t,t0,t1),far=Math.hypot(x1-x0,z1-z0),on=far>.05&&t>t0&&t<t1;actor.position.set(CAMP.x+mix(x0,x1,k),0,CAMP.z+mix(z0,z1,k));const to=on?Math.atan2(x1-x0,z1-z0):face;actor.rotation.set(0,actor.rotation.y+turned(actor.rotation.y,to)*Math.min(1,dt*7),0);if(on)strides(t);else d.samplePose('Idle',.2);return on;}
 const settle=task=>{task.anchor={x:actor.position.x,z:actor.position.z};};
 // Down on her back, her feet towards us and her head on the pillow: `k` sits her down, `back` lays her flat, on a floor so high.
 function lay(t,x,z,floor,k,back){seated(k);actor.position.lerpVectors(start0,W(x,floor-.02,z),k);actor.position.y+=.10*Math.sin(Math.PI*k);actor.rotation.set(0,yaw+turned(yaw,0)*k,0);d.root.rotation.set(-RECLINE*back,0,0);d.root.position.set(0,.05*back,0);
  for(const [o,q]of [['L',1],['R',-1]]){b['Leg_'+o].rotation.x+=(RECLINE*.97+.03*Math.sin(t*1.1+q))*back;b['Shin_'+o].rotation.x-=.05*back;}b.Head.rotation.x+=.16*back;}
 const blink=(t,every=9)=>t%every<.16;
 const POSE={
  pitch(task,t,dt){
   const D=task.duration,x=TENT.x,z=TENT.z,R=[x+1.98,z+2.30],L=[x-1.98,z+2.30],M=[x+.1,z+2.05],r=raised(t),peg=q=>ease(t,q,q+3.4);
   const walking=going(t,[[0,here0().x,here0().z],[1.3,...M],[14.0,...M],[15.2,...R],[19.4,...R],[21.2,...L],[25.0,...L],[26,...M],[D,...M]],t<14.2?Math.PI:t<19.6?-2.5:t<25.2?2.5:t<29.6?Math.PI:1.0,dt);
   scene.pitch({...r,peg:[peg(15.6),peg(21.4),peg(21.4),peg(15.6)]});const spread=ease(t,1.5,2.1)*(1-ease(t,5.4,6.2)),pull=ease(t,7.4,8.1)*(1-ease(t,13.6,14.2)),lift=ease(t,26,26.6)*(1-ease(t,29,29.6)),joy=ease(t,30,30.5)*(1-ease(t,D-.9,D-.3)),knock=Math.max(ease(t,15.3,15.7)*(1-ease(t,19,19.4)),ease(t,21.3,21.7)*(1-ease(t,24.6,25)));
   if(!walking){b.Spine&&(b.Spine.rotation.x+=.34*spread-.16*pull+.40*knock);b.Head.rotation.x+=.24*spread+.16*knock-.16*(pull+lift);actor.position.z+=.10*pull*Math.sin(t*3.1);}
   if(joy)actor.position.y=.05*Math.abs(Math.sin(t*7))*joy;fresh();
   const flap=Math.sin(t*4.6);if(spread)for(const [side,k]of [['L',1],['R',-1]])reach(side,at(k*(.26+.12*flap),.30+.05*flap,.42),spread);
   if(pull)for(const [side,k]of [['L',1],['R',-1]])reach(side,at(k*.07,.62+.10*Math.sin(t*3.1+k),.40-.05*Math.sin(t*3.1)),pull);
   const o=scene.mallet;o.visible=knock>.02;if(knock){const c=(t*1.55)%1,down=c<.28?ease(c,0,.28):1-ease(c,.34,.95),p=at(-.14,mix(.72,.36,down),mix(.34,.44,down));reach('R',p,knock);reach('L',at(.16,.20,.34),knock);o.position.copy(hand('R'));o.rotation.set(mix(-.3,1.35,down),actor.rotation.y,0,'YXZ');const n=Math.floor(t*1.55-.28);if(n!==beat){beat=n;sound('bump');}}
   if(lift)for(const [side,k]of [['L',1],['R',-1]])reach(side,at(k*.24,.62+.42*r.awning,.34),lift);if(joy)for(const [side,k]of [['L',1],['R',-1]])reach(side,at(k*.42,1.02+.04*Math.sin(t*9),.16),joy);
   d.setExpression(joy>.4?'Cheer':knock>.5?'Perk':pull>.5?'Wide':blink(t)?'Sleepy':'Happy');task.detail=t<6.4?'คลี่ผ้าเต็นท์ออก':t<14.2?'ดึงเชือกให้เต็นท์ตั้งขึ้น':t<25.4?'ตอกสมอบกให้แน่น':t<29.6?'ยกชายคาขึ้น':'เสร็จแล้ว!';settle(task);},
  fire(task,t,dt,time){
   const D=task.duration,k=ease(t,.4,1.7)*(1-ease(t,D-1.5,D-.4)),seat=W(LOG.x-.12,.19,LOG.z+.06);seated(k);actor.position.lerpVectors(start0,seat,k);actor.position.y+=.10*Math.sin(Math.PI*k);actor.rotation.set(0,yaw+turned(yaw,0)*k,0);
   const i=t<TOAST.first+TOAST.each?0:1,u=t-TOAST.first-TOAST.each*i;task.cut??=[null,null];if(u>0&&task.cut[i]===null&&u>=(task.byHand?12.8:8.4))task.cut[i]=u;const cut=task.cut[i]??99,over=ease(u,0,.9)*(1-ease(u,cut,cut+.9)),v=u-cut,face=ease(v,.3,1.4)*(1-ease(v,9.4,10.4)),blow=face*(1-ease(v,2.8,3.3)),bites=v<3.3?0:Math.min(3,Math.floor((v-3.3)/1.9)+1),chew=v>3.3&&v<9.2;
   b.Head.rotation.x+=(.10*over-.06*face+.05*Math.sin(t*.9))*k;b.Head.rotation.y+=.10*Math.sin(t*.45)*k*(1-face);fresh();
   const show=k>.6&&t<D-1.6;stick.g.visible=show;if(show){const turnBy=t*1.6*over,mine=at(-.13,.40,.34),tip=W(FIRE.x-.10,.50+.02*Math.sin(t*1.3),FIRE.z-.30),lips=own(-.02,.565,.42,.05),base=mine.clone().lerp(lips.clone().add(V(-.34,-.40,.26)),face),to=tip.clone().lerp(lips,face);if(!over&&!face)to.lerp(at(-.05,.80,.72),.7);
    stick.g.position.copy(base);stick.g.quaternion.setFromUnitVectors(V(0,1,0),to.clone().sub(base).normalize()).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),turnBy));reach('R',base.clone().addScaledVector(to.clone().sub(base).normalize(),.05),k);reach('L',face>.2?base.clone().addScaledVector(to.clone().sub(base).normalize(),.15).add(V(.03,0,0)):at(.14,.30,.30),k);
    const q=task.cut[i]===null?Math.max(0,u):cut,tone=toasted(q),c=V;stick.sweet.forEach((o,n)=>{o.visible=u>-1.4&&(n===0?bites<2:bites<3);o.scale.setScalar(1+.10*ease(q,2,9));o.material.color.copy(PALE).lerp(GOLD,ease(q,2.2,8.2)).lerp(BURNT,ease(q,9.4,12.6));});task.tone=tone;void c;if(tone==='burnt'&&u<cut&&Math.random()<dt*14)scene.sparks.one(tip.clone(),V((Math.random()-.5)*.2,.4,0));}
   else for(const [side,e]of [['L',1],['R',-1]])reach(side,at(e*.14,.30,.30),k);
   if(task.byHand&&u>5.2&&u<5.4&&i===0&&!task.told){task.told=true;say('พอเหลืองทองแล้ว แตะที่มาร์ชเมลโลว์ให้หนูหน่อยนะ!');}
   d.setExpression(blow>.6?'Shy':chew?(v%1.9<1.1?'Eat':task.tone==='burnt'?'Laugh':'Love'):task.tone==='burnt'&&u>9?'Wide':over>.5?(t%8<4?'Fascinated':'Happy'):blink(t)?'Sleepy':'Happy');task.detail=blow>.6?'เป่าก่อน ร้อนมาก':chew?{pale:'นุ่ม ๆ หวาน ๆ',golden:'เหลืองกรอบ ข้างในยืดเลย!',burnt:'ไหม้นิดนึง แต่ก็อร่อยนะ'}[task.tone]:over>.4?'ย่างมาร์ชเมลโลว์ หมุนไปเรื่อย ๆ':'นั่งผิงไฟอุ่น ๆ';},
  stars(task,t,dt,time){
   const D=task.duration,k=ease(t,.3,1.6)*(1-ease(t,D-1.6,D-.4)),back=ease(t,2,4)*(1-ease(t,D-3.6,D-2)),i=[9,24,35].findIndex(q=>t>q&&t<q+4.6),u=i<0?0:t-[9,24,35][i],point=i<0||i===2?0:ease(u,.7,1.3)*(1-ease(u,3.6,4.3)),wish=i===2?ease(u,.8,1.5)*(1-ease(u,4,4.6)):0;lay(t,MAT.x,MAT.z+.10,0,k,back);
   if(i>=0&&task.fell!==i&&u>.3){task.fell=i;scene.shoot(V([-16,22,4][i],[62,52,70][i],0));sound('shiny');}b.Head.rotation.z+=.05*Math.sin(t*.4)*back;fresh();
   for(const [side,e]of [['L',1],['R',-1]]){const lap=at(e*.13,.30,.30).lerp(b.Head.getWorldPosition(V()).add(V(e*.13,.12,.52)),back);if(side==='R'&&point)lap.lerp(b.Head.getWorldPosition(V()).add(V(-.24,.52,.30)),point);if(wish)lap.lerp(b.Head.getWorldPosition(V()).add(V(e*.045,.30,.40)),wish);reach(side,lap,k);}
   if(task.byHand&&t>5.5&&!task.told){task.told=true;say('แตะบนฟ้าได้นะ เผื่อมีดาวตก!');}
   d.setExpression(wish>.5?'Happy':point>.5?'Wide':t%14<8?'Fascinated':blink(t)?'Sleepy':'Happy');task.detail=wish>.5?'หลับตาขอพร':i>=0?'ดาวตก! เห็นไหม':back<.4?'เอนตัวลงบนเสื่อ':t%16<8?'ทางช้างเผือกชัดมากเลย':'นับดาวได้ร้อยดวงแล้ว';},
  scope(task,t,dt){
   const D=task.duration,[x,z]=[SCOPE.x-.02,SCOPE.z+.62],look=ease(t,1.4,2.2)*(1-ease(t,D-7,D-6.2)),joy=ease(t,D-6,D-5.4)*(1-ease(t,D-1.4,D-.8)),dark=campDark(s);going(t,[[0,here0().x,here0().z],[.9,x,z],[D,x,z]],t<D-6.4?Math.PI:-2.4,dt);
   scene.barrel.rotation.set(.34+.10*Math.sin(t*.7)*look,.22*Math.sin(t*.45)*look,0,'YXZ');if(b.Spine)b.Spine.rotation.x+=.20*look;b.Head.rotation.x+=.05*look;b.Head.rotation.z+=.10*look;fresh();
   const e=scene.barrel.localToWorld(V(0,0,.20));reach('R',e.clone().add(V(.10,-.02,-.08)),look);reach('L',scene.barrel.localToWorld(V(-.08,-.03,.02)),look);if(joy){reach('R',at(-.36,.98+.03*Math.sin(t*8),.22),joy);reach('L',at(.20,.56,.30),joy);}
   d.setExpression(joy>.4?(t%3<1.5?'Wide':'Laugh'):look>.5?'Perk':'Happy');task.detail=joy>.4?dark?'เห็นหลุมบนดวงจันทร์ด้วย!':'เห็นนกบินอยู่ไกล ๆ เลย!':look>.5?'ค่อย ๆ หมุนหาให้เจอ':'มองผ่านกล้อง';settle(task);},
  sleep(task,t,dt,time){bed(task,t,true,time);},rest(task,t,dt,time){bed(task,t,false,time);},
  mist(task,t,dt){over(task,t,dt,true);},view(task,t,dt){over(task,t,dt,false);},
  photo(task,t,dt){const D=task.duration;going(t,[[0,here0().x,here0().z],[D,here0().x,here0().z]],-.12,dt);const p=ease(t,1.2,1.8)*(1-ease(t,D-2,D-1.3)),two=ease(t,8.6,9.1);if(t>8.9)actor.position.y=.05*Math.abs(Math.sin(t*6))*p;b.Head.rotation.z+=.14*p;fresh();reach('R',W(SIGN.x+.74,.92,SIGN.z+.12),p*(1-two));reach('L',at(.22,.80,.32).lerp(at(.44,1.0,.14),two),p);reach('R',at(-.44,1.0,.14),p*two);for(const [i,q]of [5,10.6].entries())if(t>q&&(task.shots??0)===i){task.shots=i+1;sound('shutter');}
   d.setExpression(two>.5?'Cheer':t<1.4?'Perk':'Happy');task.detail=t<5?'ยิ้มหน่อย หนึ่ง สอง...':t<8.6?'แชะ!':'ขออีกรูปนะ กระโดดด้วย!';},
  hammock(task,t,dt){
   const D=task.duration,k=ease(t,.4,1.8)*(1-ease(t,D-1.6,D-.4)),a=scene.hammock.rotation.x;hold.hammock=k>.9;if(hold.hammock&&Math.abs(scene.swing.a)<.17&&t<D-5)scene.push(dt*.55*(Math.sign(scene.swing.v)||1));if(t>D-5)scene.swing.v*=1-dt*1.6;
   seated(k);actor.position.lerpVectors(start0,W(HAMMOCK.x,1.42-Math.cos(a)*1.03,HAMMOCK.z-Math.sin(a)*1.03),k);actor.position.y+=.10*Math.sin(Math.PI*k);actor.rotation.set(a*k,yaw+turned(yaw,0)*k,0);for(const [o,e]of [['L',0],['R',.5]])b['Shin_'+o].rotation.x+=k*(.30-1.6*a+.10*Math.sin(t*2+e));b.Head.rotation.z+=.08*Math.sin(t*.6)*k;fresh();
   for(const [side,e]of [['L',1],['R',-1]])reach(side,at(e*.44,.40,.06),k);if(task.byHand&&t>4&&!task.told){task.told=true;say('แตะที่หนูสิ จะได้แกว่งแรงขึ้น!');}
   d.setExpression(Math.abs(a)>.32?'Laugh':t%13<5?'Shy':blink(t)?'Sleepy':'Happy');task.detail=Math.abs(a)>.32?'ว้าว สูงจัง!':'แกว่งเปลฟังเสียงลม';},
  eat(task,t,dt){
   const D=task.duration,k=ease(t,.4,1.8)*(1-ease(t,D-1.6,D-.4)),g=dishes[task.dish],x=TABLE.x-.28,seat=W(x,.215,TABLE.z-TABLE.back+.03);seated(k);actor.position.lerpVectors(start0,seat,k);actor.position.y+=.12*Math.sin(Math.PI*k);actor.rotation.set(0,yaw+turned(yaw,0)*k,0);
   const lay_=W(x,TABLE.high+.002,TABLE.z-.10),eating=t>8&&t<D-3,c=(t-8)%3.6,up=eating?ease(c,.7,1.3)*(1-ease(c,2.0,2.6)):0,left=1-.92*ease(t,9,D-3.5),blow=t>6.4&&t<8;b.Head.rotation.x+=(.12+.05*Math.sin(t))*k*(1-up)*(t>5?1:0);fresh();
   // he brings it from the stove
   const v=scene.keeper,home=v.home,by=[TABLE.x+1.02,TABLE.z-.30],come=ease(t,2.4,3.6)*(1-ease(t,6.2,7.4)),give=ease(t,4,5),moving=come>.02&&come<.98;hold.serve=q=>{q.g.position.set(mix(home[0],by[0],come),.02+(moving?.015*Math.abs(Math.sin(t*8)):0),mix(home[1],by[1],come));q.g.rotation.y=mix(home[2],-1.75,ease(come,0,.5));q.legs.forEach((l,i)=>l.rotation.x=moving?.45*Math.sin(t*8+i*Math.PI):0);q.head.rotation.set(.08,0,.04*Math.sin(t*2));q.speak(t>4.2&&t<6?.5*Math.abs(Math.sin(t*9)):0);q.g.updateMatrixWorld(true);if(t<5.2){const p=q.g.localToWorld(V(0,.40,.34));g.position.copy(p.lerp(lay_,give));}else g.position.copy(lay_);const near=ease(t,1.2,1.8)*(1-ease(t,5,5.6));for(const i of [0,1])stretch(q,i,g.position.clone().add(V(0,.04,i?-.10:.10)),near);};
   g.visible=t>1.4&&t<D-.6;g.food.scale.set(1,1,1);g.food.scale.setScalar(Math.max(.05,Math.sqrt(left)));
   spoon.visible=eating;if(eating){const dip=lay_.clone().add(V(-.02,.075,-.02)),lips=own(-.01,.545,.40,.03),p=dip.lerp(lips,up);spoon.position.copy(p);spoon.rotation.set(.25*up,0,-.5+.2*up);reach('R',p.clone().add(V(-.11,.05,-.03)));reach('L',lay_.clone().add(V(.15,.05,-.05)));}else{const wai=ease(t,3.6,4.2)*(1-ease(t,5.4,6));for(const [side,e]of [['L',1],['R',-1]]){const p=at(e*.15,.36,.30);if(wai)p.lerp(own(e*.022,.50,.34,.02),wai);if(blow)p.lerp(lay_.clone().add(V(e*.13,.06,-.05)),ease(t,6.4,6.9));reach(side,p,k);}}
   if(t>4.4&&!task.said){task.said=true;say({porridge:'ลุงดอย: ข้าวต้มร้อน ๆ มาแล้ว เป่าก่อนนะลูก',eggs:'ลุงดอย: ไข่กระทะ ไข่จากแม่ไก่หลังดอยเลย',soup:'ลุงดอย: ฟักทองลูกนี้ปลูกเองนะ หวานเจี๊ยบ'}[task.dish]);}
   d.setExpression(blow?'Shy':up>.6?'Eat':t<4?'Perk':t>D-3?'Love':t%9<5?'Happy':'Fascinated');task.detail=t<4?'รอของกินร้อน ๆ':blow?'เป่าก่อน ยังร้อนอยู่':t>D-3?'หมดเกลี้ยงเลย ขอบคุณค่ะลุงดอย':`กิน${DISHES.find(f=>f.id===task.dish).name}`;},
  flowers(task,t,dt){
   const D=task.duration,to=campPoint(FLOWERS.x+1.15,FLOWERS.z-.55),face=Math.atan2(to.x-start0.x,to.z-start0.z);going(t,[[0,here0().x,here0().z],[D,here0().x,here0().z]],t<9.4?face:.35,dt);const low=ease(t,.8,1.8)*(1-ease(t,8.2,9.2)),sniff=low*ease(Math.sin(t*1.9),.1,.8),show=ease(t,9.6,10.4)*(1-ease(t,D-1.6,D-.8));if(b.Spine)b.Spine.rotation.x+=.34*low;b.Head.rotation.x+=.14*low+.05*sniff;b.Head.rotation.z+=.12*show;fresh();
   bloom.visible=t>6.6&&t<D-.8;const by=at(-.12,.34,.46),held=own(-.10,.50,.42,.05),p=by.clone().lerp(held,Math.max(show,ease(t,7.4,8.4)));reach('R',p,Math.max(low,show));reach('L',at(.15,.30,.34).lerp(at(.13,.46,.36),show),Math.max(low,show));bloom.position.copy(hand('R')).add(V(0,.07,.03));bloom.rotation.set(.12,actor.rotation.y,.1*Math.sin(t*2));
   d.setExpression(sniff>.6?'Shy':show>.5?'Love':'Fascinated');task.detail=show>.5?'ดอกนี้ลมพัดหล่นมา ขอเก็บไว้นะ':sniff>.5?'สูดลมหายใจ หอมจัง':'ดอกสีชมพูเต็มไปหมด';},
  hello(task,t){const p=scene.guests[task.guest],q=W(p.x,0,p.z);p.greet=Math.max(p.greet,.3);p.face=Math.atan2(actor.position.x-q.x,actor.position.z-q.z);d.samplePose('Idle',.2);actor.rotation.set(0,Math.atan2(q.x-actor.position.x,q.z-actor.position.z),0);fresh();reach('R',at(-.40-.06*Math.sin(t*8),.98,.18),ease(t,.2,.7)*(1-ease(t,4.4,5)));d.setExpression(t%4<2?'Happy':'Laugh');if(t>1&&!task.said){task.said=true;say({son:'พี่สน: มานั่งฟังเพลงด้วยกันสิ',fa:'น้องฟ้า: พรุ่งนี้ตื่นมาดูหมอกด้วยกันนะ!'}[p.id]);}task.detail='โบกมือให้เพื่อน';}
 };
 // In her tent: a nap, or the whole night with the bag drawn over her
 function bed(task,t,night,time){
  const left=task.remaining,k=ease(t,.4,2.2)*(1-ease(-left,-1.5,-.3)),back=ease(t,2.6,4.6)*(1-ease(-left,-4.6,-3.0)),x=TENT.x,z=TENT.z+.16,far=left>30?0:ease(-left,-4.4,-3.4),up=ease(-left,-3.6,-3.0)*(1-ease(-left,-2.0,-1.5));
  lay(t,x,z,.13,k,back);if(k<1){const q=ease(k,0,.6);actor.position.x=mix(start0.x,CAMP.x+x,q);}b.Head.rotation.z+=(night?.10:.05*Math.sin(t*.5))*back;if(!night)for(const [o,e]of [['L',0],['R',1.6]])b['Shin_'+o].rotation.x+=.24*Math.max(0,Math.sin(t*2.2+e))*back;
  if(night&&back>.9)b.Head.rotation.x+=.012*Math.sin(time*1.5);fresh();const head=b.Head.getWorldPosition(V());
  for(const [side,e]of [['L',1],['R',-1]]){const p=at(e*.14,.30,.30);if(back)p.lerp(night?W(x+e*.15,.46,z-.02):head.clone().add(V(e*.13,.10,.46)),back);if(up)p.lerp(at(e*.36,1.04,.06),up);reach(side,p,k);}
  const {bag}=scene.tent;bag.visible=night&&back>.45;bag.position.set(0,.02,.02+.55*(1-ease(back,.5,1)));bag.scale.set(1,Math.max(.25,back)*(1+.012*Math.sin(time*1.5)),1);
  d.setExpression(up>.3?'Laugh':night&&back>.85?'Asleep':night?'Sleepy':t%12<6?'Happy':blink(t)?'Sleepy':'Shy');task.detail=night?up>.1||left<5?'บิดขี้เกียจ เช้าแล้ว':back>.8?'หลับปุ๋ยในถุงนอน':'มุดเข้าถุงนอน':'นอนฟังเสียงลมข้างนอก';}
 // On the platform over the valley: she looks out over it, then round to us with it behind her.
 function over(task,t,dt,mist){
  const D=task.duration,out=mist?20:D-8,x=DECK.x+.1,z=DECK.z-.42,here=here0(),away=t<out,lean=ease(t,2.4,3.2)*(1-ease(t,out-1,out-.2)),cup=mist?ease(t,out+.8,out+1.8)*(1-ease(t,D-1.6,D-.8)):0,sip=cup*Math.max(ease(t,out+5,out+5.8)*(1-ease(t,out+8,out+8.8)),ease(t,out+14,out+14.8)*(1-ease(t,out+17,out+17.8))),wow=ease(t,5,5.6)*(1-ease(t,8.4,9.2));
  const on=going(t,[[0,here.x,here.z],[1.9,x,z],[D-2.0,x,z],[D,here.x,here.z]],away?Math.PI:.18,dt),q=local(actor.position);actor.position.y=DECK.high*ease(-q.z,-(DECK.z+DECK.d/2+.12),-(DECK.z+DECK.d/2-.10))+(wow>.5&&mist?.04*Math.abs(Math.sin(t*7)):0);
  if(!on){b.Head.rotation.x-=.05*lean;b.Head.rotation.y+=.30*Math.sin(t*.4)*lean;b.Head.rotation.z+=.07*Math.sin(t*.5);}fresh();
  if(lean)for(const [side,e]of [['L',1],['R',-1]]){const p=W(x-e*.24,DECK.high+.44,DECK.z-DECK.d/2+.10);reach(side,p,lean*(side==='R'?1-wow:1));}if(wow)reach('R',at(-.30,.98,.42),wow);
  mug.visible=cup>.02;if(cup){const p=own(0,.42,.40,.02).lerp(own(0,.53,.38,.02),sip);mug.position.copy(p).add(V(0,-.05,0));mug.rotation.set(-.55*sip,actor.rotation.y+Math.PI,0,'YXZ');reach('R',p.clone().add(at(-.07,0,0).sub(at(0,0,0))),cup);reach('L',p.clone().add(at(.07,0,0).sub(at(0,0,0))),cup);if(sip<.2&&Math.random()<dt*3)scene.steam(p.clone().add(V(0,.06,0)));}
  else if(!away&&!mist)for(const [side,e]of [['L',1],['R',-1]])reach(side,at(e*.40,.94+.03*Math.sin(t*3),.05),ease(t,out+1,out+1.8)*(1-ease(t,D-2.8,D-2)));
  d.setExpression(wow>.5?'Wide':sip>.5?'Shy':away?'Fascinated':mist?(t%10<5?'Love':'Happy'):t%6<3?'Cheer':'Happy');task.detail=mist?away?wow>.5?'ว้าว หมอกเต็มหุบเขาเลย!':'ทะเลหมอกไหลช้า ๆ เหมือนคลื่น':cup>.4?'จิบโกโก้อุ่น ๆ หน้าทะเลหมอก':'หนาวนิด ๆ แต่ชอบจัง':task.gold?'พระอาทิตย์กำลังลับเขา':task.dark?'ไฟบ้านข้างล่างเหมือนดาว':away?'มองภูเขาไกล ๆ':'สูดอากาศให้เต็มปอด';settle(task);}
 // ---- a hand of one's own: the marshmallow off the fire, a star down from the sky, the hammock a little higher
 function touched(kind,ray){const task=active;if(kind!=='tap'||!task)return false;const t=task.duration-task.remaining;
  if(task.id==='camp-fire'){const i=t<TOAST.first+TOAST.each?0:1,u=t-TOAST.first-TOAST.each*i;if(!stick.g.visible||u<1||task.cut?.[i]!==null||ray.distanceToPoint(stick.sweet[0].getWorldPosition(V()))>.42)return false;task.cut[i]=u;sound('pop');return true;}
  if(task.id==='camp-stars'){const k=(CAMP.z-105-ray.origin.z)/ray.direction.z;if(!(k>0))return false;const p=ray.origin.clone().addScaledVector(ray.direction,k);if(p.y<16)return false;scene.shoot(V(p.x-CAMP.x,p.y,0));sound('shiny');return true;}
  if(task.id==='camp-hammock'){if(ray.distanceToPoint(actor.position.clone().setY(actor.position.y+.5))>.75||t<2||task.remaining<6)return false;scene.push(.75*(Math.sign(scene.swing.v)||1));sound('laugh');return true;}
  return false;}
 const EYE={pitch:[[TENT.x-.05,.72,TENT.z+1.0],[TENT.x+4.9,1.9,TENT.z+2.3]],fire:[[FIRE.x-.05,.62,FIRE.z-.75],[FIRE.x+1.75,1.25,FIRE.z+3.0]],stars:[[MAT.x-.05,1.98,MAT.z-1.4],[MAT.x+.85,.62,MAT.z+3.6]],scope:[[SCOPE.x-.05,.66,SCOPE.z+.25],[SCOPE.x-2.5,1.15,SCOPE.z-2.5]],sleep:[[TENT.x,.48,TENT.z],[TENT.x+.95,1.12,TENT.z+3.7]],rest:[[TENT.x,.48,TENT.z],[TENT.x+.95,1.12,TENT.z+3.7]],mist:[[DECK.x-.25,.98,DECK.z-1.2],[DECK.x+1.35,1.75,DECK.z+3.6]],view:[[DECK.x-.25,.95,DECK.z-1.2],[DECK.x+1.5,1.85,DECK.z+3.9]],photo:[[SIGN.x+.55,.72,SIGN.z],[SIGN.x+.75,1.15,SIGN.z+4.1]],hammock:[[HAMMOCK.x,.80,HAMMOCK.z],[HAMMOCK.x+1.3,1.45,HAMMOCK.z+4.4]],eat:[[TABLE.x+.15,.62,TABLE.z-.3],[TABLE.x-1.35,1.55,TABLE.z+3.4]],flowers:[[FLOWERS.x+1.5,.5,FLOWERS.z-.6],[FLOWERS.x+2.6,1.35,FLOWERS.z+3.0]]};
 let shown=null;
 function update(task,dt,time){
  const mine=task?.id?.startsWith('camp-')?task:null,p=actor.position,here=atCamp(p);
  if(mine?.phase==='doing'){
   const kind=mine.id.slice(5);if(active!==mine){reset();active=mine;start0.copy(p);yaw=actor.rotation.y;beat=-1;stand=poseOf('Idle');sit=poseOf('Sit_Test');const eye=EYE[kind],wide=innerWidth<innerHeight?1.42:1;if(eye){const [t,e]=eye;view(W(...t),W(t[0]+(e[0]-t[0])*wide,t[1]+(e[1]-t[1])*wide,t[2]+(e[2]-t[2])*wide));}else{const a=yaw+(Math.cos(yaw+1)>Math.cos(yaw-1)?1:-1)*1.05;view(p.clone().setY(.55),V(p.x+Math.sin(a)*3.7*wide,1.7*wide,p.z+Math.cos(a)*3.7*wide));}}
   POSE[kind]?.(mine,mine.duration-mine.remaining,dt,time);
  }else if(active&&mine?.phase!=='exiting')reset();
  if(here||place.there==='camp'){const ph=sunPhase(s.minute,s.day),mood=skyMood(s.minute,s.day),wet=wetCamp(s),up=s.home.camp.pitched,night=1-ph.daylight;if(shown!==up&&active?.id!=='camp-pitch'){shown=up;scene.pitch(up?undefined:{cloth:0,up:0,awning:0,peg:[0,0,0,0]});}if(active?.id==='camp-pitch')shown=null;
   scene.update(dt,time,{night,low:1-ease(Math.max(0,Math.cos(ph.angle)),.12,.72),dull:mood.cover??0,mist:mistAt(s),wet,lit:s.minute>930||s.minute<560||active?.id==='camp-fire',hold,air:d.scene.fog?.color,asleep:!!s.sleeping,pitched:up});
   // the one lamp that can be moved stands in the fire when she sits by it, and in her tent when she sleeps
   const h=house.hearth,q=local(p),fire=!wet&&Math.hypot(q.x-FIRE.x,q.z-FIRE.z)<2.9,tent=/^camp-(sleep|rest)$/.test(active?.id??'')&&Math.abs(q.x-TENT.x)<1.2;h.on=here&&(fire||tent);if(h.on){if(tent)h.at.copy(W(TENT.x+.62,.95,TENT.z+.75));else h.at.copy(W(FIRE.x+.05,.80,FIRE.z+.10));h.power=tent?(s.sleeping?1.5:3.4):8.5*(.88+.08*Math.sin(time*11)+.06*Math.sin(time*17.3));}}
  else house.hearth.on=false;
 }
 // She has come. Whoever stays at home is fed until tomorrow.
 function arrived(){s.home.camp.came=s.day;s.home.camp.hour=s.minute;s.home.camp.pitched=false;fillBowl(s);}
 return {scene,hand:touched,act,tapped,auto,update,reset,arrived,do:DO,eat,hello,leave(a){if(active&&a>.4)for(const o of [stick.g,mug,spoon,bloom,...Object.values(dishes)])o.visible=false;},get active(){return active;}};
}
