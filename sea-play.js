import * as T from 'three';
import {SEA,SEA_SPOTS,SEA_STOP,CHAIRS,CASTLE,HUT,STALL,atSea,seaPoint,seaPath,seaWalkable,sandAt,shoreAt,waterAt} from './sea-data.js?v=look43';
import {ACTS,FOODS,CASTLE_STAGES,CHEST,actBlock,buildCastle,castleStage,feetAt,findShells,goldenHour,nextAct,seaDark,seaSwimAt,wantsSea,SHELLS} from './sea-state.js?v=look43';
import {createSea,foodModel,shellModel} from './sea-scene.js?v=look43';
import {createLying} from './lying.js?v=look43';
import {before,reachHand} from './character-contact.js?v=look43';
import {stretch} from './staff.js?v=look43';
import {SWIM,swimwear} from './dress-sense.js?v=look43';
import {remember} from './living-state.js?v=look43';
// What she does by the sea, and how it looks. She goes there by taxi; whatever is asked of her there she does on the spot, and
// left to herself she fills her own day and goes home when it is over.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),HUTTING=5.6,SHELL_WAY=[[-7.2,0],[-5.6,.05],[-3.7,-.05],[-1.7,.04]];
export function setupSea(s,d,house,actor,{start,say,menu,view=()=>{},sound=()=>{},ride,place}){
 const scene=createSea(house),b=d.bones,at=p=>({x:p.x-SEA.x,z:p.z-SEA.z});let active=null,start0=V(),yaw=0,stand=[],sit=[],checked=-1,splash=0,beat=-1,drawn=0;
 place.add('sea',scene.all);
 // ---- things for her hands
 const foods=Object.fromEntries(FOODS.map(f=>{const g=foodModel(f.id);g.visible=false;scene.all.add(g);return [f.id,g];})),shells=Object.fromEntries(SHELLS.map(k=>{const g=shellModel(k.id);g.scale.setScalar(1.5);g.visible=false;scene.all.add(g);return [k.id,g];}));
 const reel=new T.Mesh(new T.CylinderGeometry(.035,.035,.14,16).rotateZ(Math.PI/2),new T.MeshStandardMaterial({color:'#c98f5a',roughness:.6}));reel.visible=false;scene.all.add(reel);
 const ball=scene.g.children.find(o=>o.userData.homeAction==='sea-ball'),ballHome=ball.position.clone();
 const lying=createLying(d,actor,scene.all,CHAIRS.map(c=>({x:SEA.x+c.x,z:SEA.z+c.z,foot:-1})),{drink:foodModel('coconut'),at:[SEA.x-3.9,.39,.8],words:['จิบน้ำมะพร้าวเย็น ๆ','นอนฟังเสียงคลื่นใต้ร่ม','นอนนับดาว ฟังเสียงคลื่น']});
 function reset(){if(!active)return;active=null;lying.reset();scene.home();ball.position.copy(ballHome);reel.visible=false;for(const g of [...Object.values(foods),...Object.values(shells)])g.visible=false;scene.curtain(0);drawn=0;}
 // ---- asking for it
 function act(id,{manual=true,reason='',anchor,look,...more}={}){
  const a=ACTS[id],blocked=actBlock(s,id);if(blocked){if(manual)say(blocked);return false;}
  const spot=SEA_SPOTS[id==='lie'?'chair'+(more.chair??0):id==='eat'?'stall':id];
  return start({id:'sea-'+id,byHand:manual,name:a.name,action:a.action,anchor:{...(anchor??spot.anchor)},look:{...(look??spot.look)},mode:'Idle',emotion:'',duration:a.seconds,reason,effects:{joy:a.joy??0,energy:a.energy??0,food:a.food??0,social:a.social??0,hygiene:a.wet?-14:0},validate:()=>!actBlock(s,id),
   complete:()=>{remember(s,'sea',a.told,'sea-'+id);return true;},message:a.said,...more},manual);}
 const eat=(food,manual=true,reason='')=>{const f=FOODS.find(f=>f.id===food)??FOODS[(s.day+Math.floor(s.minute))%FOODS.length];return act('eat',{manual,reason,food:f.id,action:'กิน'+f.name,complete:()=>{remember(s,'sea',`กิน${f.name}ที่ครัวริมเลป้าคลื่น`,'sea-eat');return true;}});};
 const lie=(chair=0,manual=true,reason='')=>{const stars=seaDark(s);return act('lie',{manual,reason,chair,stars,action:stars?'นอนดูดาวริมทะเล':'นอนเล่นใต้ร่ม',complete:()=>{remember(s,'sea',stars?'นอนนับดาวริมทะเล':ACTS.lie.told,'sea-lie');return true;}});};
 const castle=(manual=true,reason='')=>act('castle',{manual,reason,action:castleStage(s)===CASTLE_STAGES?'แต่งปราสาททราย':ACTS.castle.action,stage0:castleStage(s),complete:()=>{buildCastle(s);remember(s,'sea',ACTS.castle.told,'sea-castle');return true;}});
 const shell=(manual=true,reason='')=>act('shell',{manual,reason,complete(){this.got??=findShells(s);remember(s,'sea',`เก็บ${this.got[0].name}ได้ที่ริมทะเล`,'sea-shell');return true;}});
 const sitting=(manual=true,reason='')=>{const gold=goldenHour(s),stars=seaDark(s);return act('sit',{manual,reason,action:gold?'นั่งดูพระอาทิตย์ตก':stars?'นั่งดูดาวริมทะเล':'นั่งดูทะเล',gold,stars,complete:()=>{remember(s,'sea',gold?'นั่งดูพระอาทิตย์ตกที่ทะเล':stars?'นั่งดูดาวริมทะเล':ACTS.sit.told,'sea-sit');return true;}});};
 const nearTo=(x,z,r=1.0)=>{const from=at(actor.position),a0=Math.atan2(from.x-x,from.z-z);for(const da of [0,.6,-.6,1.2,-1.2,2,-2,3])for(const k of [r,r+.4]){const p=seaPoint(x+Math.sin(a0+da)*k,z+Math.cos(a0+da)*k);if(seaWalkable(p)&&seaPath(atSea(actor.position)?actor.position:SEA_STOP.at,p))return p;}return null;};
 function crab(i,manual=true,reason=''){const c=scene.crabs[i]??scene.crabs[0];if(c.hide>0&&c.down>.5){if(manual)say('ปูลงรูไปแล้ว เดี๋ยวก็ขึ้นมา');return false;}const p=nearTo(c.x,c.z,1.5);return !!p&&act('crab',{manual,reason,crab:i,anchor:p,look:seaPoint(c.x,c.z)});}
 function hello(i,manual=true,reason=''){const p=scene.guests[i]??scene.guests[0],q=at(p.v.g.getWorldPosition(V())),spot=p.way==='float'?seaPoint(q.x-.4,shoreAt(q.x)+.35):nearTo(q.x,q.z,1.05);if(!spot)return false;p.greet=30;return act('hello',{manual,reason,guest:i,anchor:spot,look:seaPoint(q.x,q.z),mode:'Idle'});}
 const DO={swim:(m,r)=>act('swim',{manual:m,reason:r}),castle,shell,kite:(m,r)=>act('kite',{manual:m,reason:r}),lie:(m,r)=>lie(Math.floor(Math.random()*2),m,r),eat:(m,r)=>eat('',m,r),sit:sitting,crab:(m,r)=>crab(Math.floor(Math.random()*3),m,r),hello:(m,r)=>hello(Math.floor(Math.random()*3),m,r)};
 function tapped(a){if(!a.startsWith('sea-'))return false;const id=a.slice(4);
  if(id==='stall')menu(ACTS.eat.name,FOODS.map(f=>({label:`${f.icon} ${f.name}`,run:()=>eat(f.id)})));
  else if(id==='hut'){change(SWIM.includes(s.wearing)?'':swimwear(s),true);}
  else if(id.startsWith('chair')){const c=Number(id.slice(5));menu('เก้าอี้ชายหาด',[{label:seaDark(s)?'⭐ นอนดูดาว':'⛱️ นอนเล่นใต้ร่ม',run:()=>lie(c)},{label:goldenHour(s)?'🌅 นั่งดูพระอาทิตย์ตก':'🌊 นั่งดูทะเล',run:()=>sitting()}]);}
  else if(id.startsWith('crab'))crab(Number(id.slice(4)));else if(id.startsWith('guest'))hello(Number(id.slice(5)));
  else if(id==='boat')act('boat',{anchor:seaPoint(9.25,-.55),look:seaPoint(10.6,-1.0)});else if(id==='ball')act('ball',{anchor:seaPoint(ballHome.x-.55,ballHome.z+.1),look:seaPoint(ballHome.x-.3,ballHome.z+4)});
  else if(id==='swim')menu('ทะเล',[{label:'🏊 เล่นน้ำทะเล',run:()=>DO.swim(true)},{label:'🐚 เก็บเปลือกหอย',run:()=>shell()}]);else DO[id]?.(true);return true;}
 // ---- changing in the hut: `next` is what she changes for
 function change(to,manual,next){return start({id:'sea-change',name:'ห้องเปลี่ยนชุด',action:SWIM.includes(to)?'เปลี่ยนเป็นชุดว่ายน้ำ':'เปลี่ยนเป็นชุดของวันนี้',anchor:{...SEA_SPOTS.hut.anchor},look:{...SEA_SPOTS.hut.look},mode:'Idle',emotion:'',duration:HUTTING,changed:true,dressed(){s.wearing=to;},complete(){s.wearing=to;return true;},next},manual);}
 // Before the taxi comes she is in her own things again, and before the water in her swimming things.
 function changeFirst(spec,manual){if(spec.changed)return false;const wear=s.wearing||s.clothes,to=spec.id==='sea-swim'?swimwear(s):spec.id==='ride'&&SWIM.includes(s.wearing)?s.clothes:'';if(!to||to===wear)return false;return change(to===s.clothes?'':to,manual,()=>start({...spec,reason:'',changed:true},manual));}
 const REASON={swim:'น้ำใสจัง ลงเล่นน้ำดีกว่า',castle:'มาก่อปราสาททรายกัน',shell:'ไปดูเปลือกหอยริมน้ำหน่อย',kite:'ลมดีจัง เล่นว่าวดีกว่า',lie:'ขอนอนฟังเสียงคลื่นหน่อย',eat:'กลิ่นหอมมาจากร้านป้าคลื่น หิวเลย',crab:'เอ๊ะ ปูตัวนั้นวิ่งเร็วจัง',hello:'มีเพื่อนมาเที่ยวด้วยแหละ'};
 function auto(){
  if(!s.autoLife)return false;
  if(atSea(actor.position)){const id=nextAct(s);if(id&&DO[id](false,id==='sit'?goldenHour(s)?'พระอาทิตย์จะตกแล้ว ไปดูกัน':seaDark(s)?'ดาวเต็มฟ้าเลย นั่งดูก่อนนะ':'ขอนั่งดูทะเลอีกหน่อย':REASON[id]))return true;
   return ride('home',{manual:false,reason:s.food<30?'หิวแล้ว กลับบ้านกันเถอะ':seaDark(s)?'มืดแล้ว กลับบ้านกันเถอะ':'เที่ยวเต็มอิ่มแล้ว กลับบ้านกัน'});}
  const now=Math.floor((s.day*1440+s.minute)/40);if(now===checked)return false;checked=now;return wantsSea(s)&&ride('sea',{manual:false,reason:'วันนี้อากาศดี ไปทะเลกันดีกว่า!'});}
 // ---- how each of them looks
 const poseOf=(clip,t=clip==='Idle'?.2:.65)=>{d.samplePose(clip,t);return Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);};
 const seated=k=>{d.samplePose('Idle',.2);stand.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,sit[i][1],k);o.quaternion.slerpQuaternions(q,sit[i][2],k);});};
 const fresh=()=>d.model.updateWorldMatrix(true,true),hand=side=>b['Hand_'+side].getWorldPosition(V()),reach=(side,p,k=1)=>reachHand(d,actor,side,hand(side).lerp(p,k)),own=(x,y,z,gap)=>before(d,actor,x,y,z,gap);
 const put=(x,z,time)=>actor.position.set(SEA.x+x,sandAt(x,z),SEA.z+z),W=(x,y,z)=>V(SEA.x+x,y,SEA.z+z),strides=(t,pace=1)=>d.samplePose('Walk_Test',((t*pace)%(d.clips.Walk_Test?.getClip().duration??1)));
 const hop=t=>Math.abs(Math.sin(t*8));
 const POSE={
  swim(task,t,dt,time){
   const p=seaSwimAt(t),{ring}=scene,on=ease(t,.2,1.4),wet=waterAt(p.x,p.z,time)-sandAt(p.x,p.z),floating=p.z<-6&&wet>CHEST-.02,feet=feetAt(p.x,p.z,time),off=ease(t,42,43.2);
   if(p.pace&&!floating)strides(t,.8);else d.samplePose('Idle',.2);
   actor.position.set(SEA.x+p.x,feet,SEA.z+p.z);actor.rotation.set(0,p.yaw,0);if(p.stage==='ring')actor.rotation.y=yaw+turned(yaw,Math.PI)*ease(t,0,.8);
   const bob=floating?1:0;actor.rotation.x=bob*.10*Math.sin(time*1.1);actor.rotation.z=bob*.07*Math.sin(time*.83);
   if(floating)for(const [side,k]of [['L',0],['R',Math.PI]]){b['Leg_'+side].rotation.x+=-.35+.45*Math.sin(t*5.2+k);b['Shin_'+side].rotation.x+=.35+.25*Math.sin(t*5.2+k+.8);}
   if(p.stage==='shake'){const a=ease(t,43,43.4)*(1-ease(t,45,45.6));actor.rotation.y+=.42*a*Math.sin(t*21);b.Head.rotation.z+=.24*a*Math.sin(t*21+.7);for(const e of ['L','R'])if(b['Ear_'+e])b['Ear_'+e].rotation.z+=.5*a*Math.sin(t*21+1);if(a>.3&&Math.floor(t*12)!==beat){beat=Math.floor(t*12);scene.drops.toss(W(p.x,.6,p.z),5,1.6,1.5,sandAt(p.x,p.z));}}
   fresh();
   // the ring: over her head, round her middle, and down on the sand again
   const middle=actor.localToWorld(V(0,.47,.02));if(floating)middle.y=Math.max(middle.y,waterAt(p.x,p.z,time)+.03);const ground=V(1.75,.085,-1.7),held=V(middle.x-SEA.x,middle.y,middle.z-SEA.z),wearing=on*(1-off);
   ring.position.lerpVectors(ground,held,wearing);ring.position.y+=Math.sin(Math.PI*wearing)*(1.05);ring.rotation.set(actor.rotation.x*wearing,p.yaw*wearing+.3,actor.rotation.z*wearing);
   if(wearing>.02&&wearing<.98)for(const [side,k]of [['L',1],['R',-1]])reach(side,ring.getWorldPosition(V()).add(V(k*.34*Math.cos(actor.rotation.y),0,-k*.34*Math.sin(actor.rotation.y))),.9);
   else if(wearing>=.98){const wave=p.stage==='float'?ease(Math.sin(t*.55),.80,.93):0;for(const [side,k]of [['L',1],['R',-1]]){const rest=actor.localToWorld(V(k*.40,.60,.12));if(side==='R'&&wave)rest.lerp(actor.localToWorld(V(-.42-.07*Math.sin(t*8),1.0,.18)),wave);reach(side,rest);}}
   if(Math.floor(t*2.4)!==splash&&wet>.03&&p.stage!=='ring'){splash=Math.floor(t*2.4);const deep=Math.min(1,wet/.4);scene.drops.toss(W(p.x-Math.sin(p.yaw)*.25*deep,waterAt(p.x,p.z,time)+.02,p.z-Math.cos(p.yaw)*.25*deep),p.pace?5:3,.6,p.pace?1.1:1.4,waterAt(p.x,p.z,time)-.03);if(p.pace)sound('splash');}
   d.setExpression(p.stage==='shake'?'Shy':p.stage==='in'&&t<4?'Wide':t%13<4?'Laugh':'Happy');task.detail={ring:'ใส่ห่วงยางก่อน',in:'เดินลงน้ำ เย็นเจี๊ยบเลย',float:t%16<8?'ลอยตามคลื่นเพลิน ๆ':'เตะขาว่ายไปในห่วงยาง',out:'ขึ้นจากน้ำแล้ว',shake:'สะบัดน้ำออกจากขน'}[p.stage];},
  castle(task,t){
   const D=task.duration,k=ease(t,.2,1.3)*(1-ease(t,D-1.6,D-.5)),work=ease(t,1.4,2)*(1-ease(t,D-3.6,D-2.8)),n=Math.min(1,Math.max(0,(t-2)/(D-6))),step=n*4,part=step%1;seated(k);actor.position.copy(start0);actor.position.y=sandAt(at(start0).x,at(start0).z)+.10*Math.sin(Math.PI*k);const joy=ease(t,D-3.2,D-2.7)*(1-ease(t,D-1.7,D-1.2));if(joy)actor.position.y+=.03*hop(t)*joy;
   b.Head.rotation.x+=.26*work+.03*Math.sin(t*2);b.Head.rotation.y+=.16*Math.sin(t*.8)*work;fresh();
   // three spadefuls into the bucket, then over with it, and patted into shape
   const {bucket,spade}=scene,by=V(CASTLE.x+.40,0,CASTLE.z-.62),over=V(CASTLE.x+[-.22,.22,0,0][Math.min(3,Math.floor(step))],.30,CASTLE.z-.1),dig=1-ease(part,.55,.62),flip=ease(part,.60,.72)*(1-ease(part,.90,.99)),there=ease(part,.58,.70)*(1-ease(part,.90,1));
   bucket.position.lerpVectors(by,over,work*there);bucket.position.y+=.22*Math.sin(Math.PI*there)*work;bucket.rotation.set(0,.4,-Math.PI*.98*flip*work);
   const c=part*3*Math.PI*2/.55,scoop=V(CASTLE.x+.62,.10+.07*Math.max(0,Math.sin(c)),CASTLE.z-.42).lerp(V(by.x,.26,by.z),dig?.5-.5*Math.cos(c):0),pat=V(CASTLE.x+.1*Math.sin(t*3),.36+.03*Math.sin(t*11),CASTLE.z-.16);
   const tool=dig>.5&&work>.5;spade.position.copy(tool?scoop:V(CASTLE.x+.82,.05,CASTLE.z+.15));spade.rotation.set(tool?-.5:.25,.6,tool?.5+.4*Math.cos(c):.35);
   // she faces us, so her left hand is on our right
   const L=W(0,0,0).add(tool?scoop.clone().add(V(0,.20,-.03)):bucket.position.clone().add(V(.02,.12,-.05))),R=W(0,0,0).add(dig>.5?V(CASTLE.x-.1,.22,CASTLE.z-.30):pat);
   if(work>.01){reach('L',L,work);reach('R',R,work);}if(joy)for(const [side,e]of [['L',1],['R',-1]])reach(side,actor.localToWorld(V(e*.40,1.02+.05*Math.sin(t*9),.16)),joy);
   drawn=Math.max(task.stage0,Math.min(CASTLE_STAGES,Math.floor(step)+(part>.8?1:0)));task.grow=drawn===Math.floor(step)+1&&drawn>task.stage0?ease(part,.8,.98):1;if(n>=1)drawn=CASTLE_STAGES;
   d.setExpression(joy?'Cheer':part>.6&&part<.95?'Fascinated':t%9<5?'Happy':'Perk');task.detail=joy?'เสร็จแล้ว!':dig>.5?'ตักทรายใส่ถัง':flip>.1?'คว่ำถังลงไป':'ตบทรายให้แน่น';},
  shell(task,t,dt,time){
   task.got??=findShells(s);const D=task.duration,leg=(D-3)/3,i=Math.min(2,Math.floor(t/leg)),u=t-i*leg,go=2.6,[a,z]=[SHELL_WAY[i],SHELL_WAY[i+1]],k=ease(u,.1,go),x=mix(a[0],z[0],k),zz=shoreAt(x)+.85+mix(a[1],z[1],k),down=ease(u,go,go+.8)*(1-ease(u,go+3.6,go+4.4));
   if(t>=leg*3){d.samplePose('Idle',.2);fresh();const g=shells[task.got[2].id];reach('R',own(-.08,.62,.40,.02));reach('L',own(.08,.60,.40,.02));for(const [n,k]of task.got.entries()){shells[k.id].visible=true;shells[k.id].position.copy(own((n-1)*.07,.66,.42,.03));}d.setExpression('Cheer');actor.rotation.y+=turned(actor.rotation.y,0)*Math.min(1,dt*5);task.detail='ได้มาสามอันเลย ดูสิ';return;}
   if(u<go){strides(t);}else seated(down);const px=x,pz=zz;put(px,pz);actor.position.y+=.08*Math.sin(Math.PI*down);const to=u<go?Math.atan2(z[0]-a[0],shoreAt(z[0])-shoreAt(a[0])):.35;actor.rotation.set(0,actor.rotation.y+turned(actor.rotation.y,to)*Math.min(1,dt*6),0);
   b.Head.rotation.x+=u<go?.20:.22*down;b.Head.rotation.y+=u<go?.25*Math.sin(t*1.4):0;fresh();const g=shells[task.got[i].id];for(const q of Object.values(shells))if(q!==g)q.visible=false;g.visible=u>go-.2;
   const floor=actor.localToWorld(V(-.20,.02,.46)),face=own(-.05,.56,.42,.03),up=ease(u,go+1.2,go+2);g.position.copy(floor).lerp(face,up);g.rotation.set(up*.9,t*.8*up,0);
   if(down>.05)reach('R',g.position.clone().add(V(0,.03,0)),down);if(up>.3)reach('L',g.position.clone().add(V(.10,-.02,0).applyAxisAngle(V(0,1,0),actor.rotation.y)),up*down);
   d.setExpression(up>.6?'Fascinated':u<go?'Happy':'Perk');task.detail=up>.6?`เจอ${task.got[i].name}!`:'เดินมองหาเปลือกหอยริมน้ำ';task.anchor={x:actor.position.x,z:actor.position.z};},
  kite(task,t,dt,time){
   const D=task.duration,up=ease(t,1.2,6)*(1-ease(t,D-4,D-.8)),{kite,line}=scene;d.samplePose('Idle',.2);actor.position.copy(start0);const tug=Math.sin(t*1.7)+.5*Math.sin(t*2.9);actor.rotation.y=yaw+.12*Math.sin(t*.6);actor.position.y=sandAt(at(start0).x,at(start0).z)+.025*Math.max(0,tug)*up;b.Head.rotation.x-=.24*up;b.Head.rotation.y+=.12*Math.sin(t*.5);fresh();
   const home=V(5.9,.10,.3),sky=V(8.6+.95*Math.sin(time*.7),3.5+.42*Math.sin(time*1.13)+.2*Math.sin(time*2.3),-5.4+.6*Math.cos(time*.6));if(task.to){task.held=Math.max(0,(task.held??0)-dt);task.pull=Math.min(1,Math.max(0,(task.pull??0)+dt*(task.held>0?1.6:-.7)));(task.wind??=task.to.clone()).lerp(task.to,1-Math.exp(-dt*3.2));sky.lerp(task.wind,ease(task.pull,0,1));if(!task.pull)task.to=task.wind=null;}kite.position.lerpVectors(home,sky,up);kite.scale.setScalar(mix(.72,1.15,up));kite.rotation.set(mix(-Math.PI/2+.12,-.25,up),-.25*up,.5+(-.5+.30*Math.cos(time*.7))*up);
   const r=actor.localToWorld(V(-.10,.60+.05*tug*up,.36)),l=actor.localToWorld(V(.10,.56-.04*tug*up,.36));reach('R',r);reach('L',l);reel.visible=true;reel.position.copy(r).lerp(l,.5);reel.rotation.set(t*3*up,actor.rotation.y,0);
   line.visible=up>.02;const p=line.geometry.attributes.position,to=kite.getWorldPosition(V());for(let i=0;i<13;i++){const k=i/12;p.setXYZ(i,mix(reel.position.x,to.x,k),mix(reel.position.y,to.y,k)-Math.sin(Math.PI*k)*.35*up,mix(reel.position.z,to.z,k));}p.needsUpdate=true;
   if(task.byHand&&!task.told&&t>5){task.told=true;say('จับว่าวลากไปมาได้เลยนะ!');}d.setExpression(task.pull>.5?'Laugh':up<.9?'Perk':t%10<4?'Laugh':'Fascinated');task.detail=t>D-4?'ม้วนเชือกเก็บว่าว':up<.95?'ปล่อยว่าวขึ้นฟ้า':'ว่าวขึ้นสูงแล้ว!';},
  lie(task,t,dt){lying.pose(task,dt);if(!task.stars&&t<3)task.detail='เอนตัวลงใต้ร่ม';},
  eat(task,t){
   const D=task.duration,g=foods[task.food],drink=task.food==='coconut',name=FOODS.find(f=>f.id===task.food).name,given=ease(t,3.6,4.6);d.samplePose('Idle',.2);actor.position.copy(start0);fresh();
   const over=W(STALL.x-1.28,.96,STALL.z),mine=own(-.03,drink?.50:.48,.42,.03),bite=t>5.4&&t<D-1.6?ease((t-5.4)%4,.4,1.1)*(1-ease((t-5.4)%4,2.2,2.9)):0,mouth=own(-.02,drink?.47:.56,.38,.02),p=t<4?over.clone():over.clone().lerp(mine,ease(t,4,4.9)).lerp(mouth,bite);
   g.visible=t>2.0;if(t<4){const from=W(STALL.x-.86,1.02,STALL.z+(drink?.02:.7)),k=ease(t,2,3.2);p.copy(from).lerp(over,k);p.y+=.12*Math.sin(Math.PI*k);}g.position.copy(p);g.rotation.set(0,actor.rotation.y,drink?0:-.35-.35*bite);if(drink)g.rotation.x=.25*bite;
   if(!drink&&t>5.4){const left=1-.8*ease(t,6,D-2);g.scale.set(1,1,1);g.children.forEach(o=>o.scale.setScalar(1));g.scale.setScalar(.75+.25*left);}
   if(t>3.2){reach('R',g.position.clone().add(own(-.09,.45,.40).sub(own(0,.45,.40))),ease(t,3.2,3.9));if(drink||t<5.5)reach('L',g.position.clone().add(own(.09,.45,.40).sub(own(0,.45,.40))),given);}
   b.Head.rotation.x+=.10*bite;d.setExpression(t<2?'Perk':t<4.6?'Fascinated':bite>.5?drink?'Shy':'Eat':t>D-1.6?'Love':'Happy');task.detail=t<2?'สวัสดีค่ะป้าคลื่น':t<4.6?`รับ${name}มาแล้ว`:drink?'ดูดน้ำมะพร้าวเย็นชื่นใจ':`กิน${name}ร้อน ๆ`;
   task.serving=v=>{const z=drink?.02:.60,come=ease(t,0,.7),k=t<2?1:1-ease(t,4.1,4.6);v.g.position.set(-.18,.30,mix(z,0,ease(t,2,3)));v.g.rotation.y=-Math.PI/2;v.legs.forEach(l=>l.rotation.x=0);v.head.rotation.set(.08,0,.05*Math.sin(t*2));v.speak(t>.6&&t<2||t>4.6&&t<5.8?.5*Math.abs(Math.sin(t*9)):0);v.g.updateMatrixWorld(true);const q=t>2&&t<4.3?g.position.clone():W(STALL.x-.86,1.02,STALL.z+z);for(const i of [0,1])stretch(v,i,q.clone().add(V(.04,.02,i?-.08:.08)),k*come);};
   if(t>1&&t<1.1&&!task.asked){task.asked=true;say(`ป้าคลื่น: ${name}ได้แล้วจ้า ร้อน ๆ เลย`.replace(drink?' ร้อน ๆ เลย':'',drink?' เย็นชื่นใจ':''));}},
  sit(task,t,dt,time){const D=task.duration,k=ease(t,.2,1.4)*(1-ease(t,D-1.5,D-.4));seated(k);actor.position.copy(start0);actor.position.y=sandAt(at(start0).x,at(start0).z)+.10*Math.sin(Math.PI*k);b.Head.rotation.x-=.08*k;b.Head.rotation.y+=(.20*Math.sin(t*.35)+.10)*k;b.Head.rotation.z+=.06*Math.sin(t*.5)*k;fresh();for(const [side,e]of [['L',1],['R',-1]])reach(side,actor.localToWorld(V(e*.15,.30,.28)),k);
   const point=ease(t,9,9.6)*(1-ease(t,12,12.8));if(point)reach('R',actor.localToWorld(V(-.24,.86,.55)),point);d.setExpression(point>.5?'Wide':t%12<5?'Fascinated':t>D-9?'Shy':'Happy');task.detail=task.gold?'พระอาทิตย์กำลังลงทะเล':task.stars?'ดาวเต็มท้องฟ้าเลย':'ฟังเสียงคลื่นซัดเข้าฝั่ง';},
  crab(task,t,dt){const c=scene.crabs[task.crab],to=seaPoint(c.x,c.z),D=task.duration,far=Math.hypot(to.x-start0.x,to.z-start0.z)||1,k=ease(t,.5,1.8)*Math.max(0,1-.62/far);if(t<.6){c.hide=0;c.run=true;}c.hide=Math.max(c.hide,t>1.6&&t<D-1?.4:0);const down=ease(t,2.2,3)*(1-ease(t,D-2,D-1.2));if(t>.5&&t<1.8)strides(t,1.7);else seated(down*.9);actor.position.set(mix(start0.x,to.x,k),0,mix(start0.z,to.z,k));{const q=at(actor.position);actor.position.y=sandAt(q.x,q.z)+.09*Math.sin(Math.PI*down);}actor.rotation.set(0,Math.atan2(to.x-actor.position.x,to.z-actor.position.z),0);b.Head.rotation.x+=.34*down;b.Head.rotation.z+=.12*Math.sin(t*1.2)*down;fresh();if(down>.05)reach('R',V(to.x,.10+.03*Math.sin(t*5),to.z).lerp(actor.localToWorld(V(-.1,.2,.3)),.25),down);
   d.setExpression(t<2?'Cheer':t<5?'Wide':t<D-3?'Perk':'Laugh');task.detail=t<2?'วิ่งไล่ปู!':t<D-3?'ก้มดูรูปู':'ปูไวกว่าหนูอีก';task.anchor=seaWalkable(actor.position)?{x:actor.position.x,z:actor.position.z}:task.anchor;},
  hello(task,t){const p=scene.guests[task.guest],q=p.v.g.getWorldPosition(V());p.greet=Math.max(p.greet,.3);p.face=Math.atan2(actor.position.x-q.x,actor.position.z-q.z);d.samplePose('Idle',.2);actor.rotation.set(0,Math.atan2(q.x-actor.position.x,q.z-actor.position.z),0);fresh();const w=ease(t,.2,.7)*(1-ease(t,4.4,5));reach('R',actor.localToWorld(V(-.40-.06*Math.sin(t*8),.98,.18)),w);d.setExpression(t%4<2?'Happy':'Laugh');if(t>1&&!task.said){task.said=true;say({kiki:'กี้กี้: มาเที่ยวทะเลเหมือนกันเหรอ!',nana:'นานา: ทรายนุ่มดีจังเนอะ',toto:'โตโต้: ลงมาเล่นน้ำด้วยกันสิ!'}[p.id]??'สวัสดีจ้า!');}task.detail='โบกมือให้เพื่อน';},
  boat(task,t){d.samplePose('Idle',.2);const k=ease(t,.4,1.2)*(1-ease(t,9.6,10.6));b.Head.rotation.y+=.35*Math.sin(t*.8)*k;b.Head.rotation.x-=.10*k;fresh();reach('R',actor.localToWorld(V(-.10,.62+.02*Math.sin(t*2),.50)),k);d.setExpression(t%6<3?'Fascinated':'Happy');task.detail='ผ้าสีที่หัวเรือ เขาผูกไว้ให้เดินทางปลอดภัย';},
  ball(task,t){const D=task.duration,k=ease(t,.6,1.4)*(1-ease(t,D-1.4,D-.6)),c=((t-1.4)%1.5)/1.5,fly=t>1.4&&t<D-1.5?Math.sin(Math.PI*c):0,home=W(ballHome.x,ballHome.y,ballHome.z);d.samplePose('Idle',.2);actor.position.copy(start0);actor.position.y=.05*Math.max(0,Math.sin(Math.PI*Math.min(1,c*3)))*(fly?1:0);b.Head.rotation.x-=.34*fly;fresh();const held=own(0,.56,.42,.10),p=home.lerp(held,k);p.y+=1.35*fly;ball.position.set(p.x-SEA.x,p.y,p.z-SEA.z);ball.rotation.x=t*3;const low=held.y+.16*Math.min(1,fly*3);for(const [side,e]of [['L',1],['R',-1]])reach(side,actor.localToWorld(V(e*.17,0,.40)).setY(k<1?ball.position.y:low),Math.max(k,ease(t,.1,.5)*(1-ease(t,D-.6,D-.2))));if(fly&&c<.05&&beat!==Math.floor(t)){beat=Math.floor(t);sound('pass');}d.setExpression(t%6<3?'Laugh':'Cheer');task.detail='โยนลูกบอลชายหาด';},
  change(task,t){const inside=ease(t,.5,1.3)*(1-ease(t,4.4,5.2)),shut=ease(t,1.3,1.8)*(1-ease(t,3.9,4.4)),x=HUT.x,out=SEA_SPOTS.hut.anchor.z-SEA.z;if(inside>0&&inside<1)strides(t);else d.samplePose('Idle',.2);put(x,mix(out,HUT.z+.1,inside));actor.position.y=.026*ease(inside,.3,.5);actor.rotation.set(0,t<2.8?yaw+turned(yaw,Math.PI)*ease(t,0,.4):Math.PI*(1-ease(t,2.9,3.5)),0);scene.curtain(shut);if(t>2.8&&!task.done){task.done=true;task.dressed();task.wore?.();}d.setExpression(t>4?'Cheer':'Happy');task.detail=shut>.5?'กำลังเปลี่ยนชุด':task.action;}
 };
 // A finger on the kite pulls it about the sky

 function touched(kind,ray){const task=active;if(task?.id!=='sea-kite'||kind==='tap')return false;if(kind==='up'){if(task.to)task.held=2.5;return true;}
  const t=task.duration-task.remaining,k=(SEA.z-5.4-ray.origin.z)/ray.direction.z;if(t<4||task.remaining<5||!(k>0))return false;if(kind==='down'&&ray.distanceToPoint(scene.kite.getWorldPosition(V()))>1.1)return false;
  const p=ray.origin.clone().addScaledVector(ray.direction,k);task.held=1e6;task.to=V(Math.max(4.6,Math.min(12,p.x-SEA.x)),Math.max(1.7,Math.min(5.4,p.y)),-5.4);return true;}
 const EYE={swim:[[.6,.2,-5.4],[3.4,4.3,3.4]],sit:[[-.5,.75,-3.2],[-2.9,1.75,2.7]],castle:[[2.2,.35,-1],[3.2,2.2,3.1]],kite:[[6.4,1.6,-2.4],[3.2,2.4,5.6]],lie:[[-4,.55,.9],[-6.4,2.5,-3.4]],eat:[[6.4,.9,3.2],[3.9,2.3,8.2]],change:[[HUT.x,.9,4.6],[HUT.x+1.8,2.6,10.2]]};
 function update(task,dt,time,{night=0}={}){
  const mine=task?.id?.startsWith('sea-')?task:null,p=actor.position,here=atSea(p);
  if(mine?.phase==='doing'){
   const kind=mine.id.slice(4);if(active!==mine){reset();active=mine;start0.copy(p);yaw=actor.rotation.y;beat=splash=-1;drawn=castleStage(s);stand=poseOf('Idle');sit=poseOf('Sit_Test');const eye=EYE[kind],wide=innerWidth<innerHeight?1.45:1;if(eye){const [t,e]=eye;view(W(...t),W(t[0]+(e[0]-t[0])*wide,e[1]*wide,t[2]+(e[2]-t[2])*wide));}else{const a=yaw+(Math.cos(yaw+1)>Math.cos(yaw-1)?1:-1)*1.05;view(p.clone().setY(.55),V(p.x+Math.sin(a)*3.9*wide,1.8*wide,p.z+Math.cos(a)*3.9*wide));}}
   mine.serving=null;POSE[kind]?.(mine,mine.duration-mine.remaining,dt,time);
  }else if(active&&mine?.phase!=='exiting')reset();
  if(here&&task?.phase!=='doing'&&!task?.carry){const q=at(p);p.y=sandAt(q.x,q.z);}
  if(here||place.there==='sea')scene.update(s,dt,time,{night,stage:active?.id==='sea-castle'?drawn:castleStage(s),castleGrow:active?.grow??1,hold:{serving:active?.serving},her:here?p:null});
 }
 // She has come, or gone home again.
 function arrived(){s.home.sea.came=s.day;s.home.sea.hour=s.minute;}
 return {scene,hand:touched,act,tapped,auto,update,reset,changeFirst,arrived,do:DO,eat,lie,crab,hello,change,leave(a){if(active&&a>.4){for(const g of Object.values(foods))g.visible=false;}},get active(){return active;}};
}
