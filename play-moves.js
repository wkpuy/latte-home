import * as T from 'three';
import {plantFoot,propExit,reachHand} from './character-contact.js?v=look36';
import {dumbbell,dottedBall} from './rooms.js?v=look36';
import {onMachine} from './gym-machines.js?v=look36';
import {DRILL_NAMES,drillAt,ballAt,TOUCH,ASANA_NAMES,asanaAt} from './moves-state.js?v=look36';
// Whole-body play. Every frame starts from her standing pose: first her body is put somewhere, then her feet
// are planted, then her hands reach. Positions are in her own frame: x to her left, y up, z in front.
// at her wardrobe: to put something on, or to put something new away
const DRESSER=['change','put-away'];
export function createPlayMoves(d,house,actor){
 const props=new T.Group();props.name='PlayProps';house.world.add(props);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.7});
 const hoop=new T.Group();props.add(hoop);
 const COLORS=['#d9a79c','#f3e1c0','#a9bfa0','#f3e1c0','#b9cfd6','#f3e1c0','#e6c56f','#f3e1c0'];
 COLORS.forEach((c,i)=>{const o=new T.Mesh(new T.TorusGeometry(.56,.026,10,12,Math.PI*2/COLORS.length),mat(c));o.rotation.set(Math.PI/2,0,i*Math.PI*2/COLORS.length);o.castShadow=true;hoop.add(o);});
 const ball=dottedBall();props.add(ball);
 const weights={L:dumbbell(),R:dumbbell()};props.add(weights.L,weights.R);
 const gymBall=house.wings.gymBall,ballHome=gymBall.position.clone(),rubber=gymBall.getObjectByName('GymBall');
 const STEPS=30,rope=new T.InstancedMesh(new T.CylinderGeometry(.014,.014,1,7),mat('#c98f86'),STEPS);rope.castShadow=true;rope.frustumCulled=false;props.add(rope);
 const grips=[-1,1].map(()=>{const o=new T.Mesh(new T.CylinderGeometry(.027,.027,.16,12),mat('#e6c56f'));o.castShadow=true;props.add(o);return o;});
 const movable=[hoop,ball,rope,...grips,weights.L,weights.R],exit=propExit(movable,actor),up=new T.Vector3(0,1,0),v=new T.Vector3(),q=new T.Quaternion(),m=new T.Matrix4();
 let active=null,sitting=null,feet=null,startYaw=0,strides=0;
 function reset(){exit.reset();active=null;house.wings.machines.rest();gymBall.position.copy(ballHome);rubber.scale.setScalar(1);rubber.rotation.set(0,0,0);rubber.position.y=.31;for(const o of movable){o.visible=false;o.scale.setScalar(1);}}reset();
 const wave=(t,hz)=>Math.sin(t*hz*Math.PI*2),beat=(t,hz)=>.5-.5*Math.cos(t*hz*Math.PI*2);
 function update(task,cheerful=true,dt=0){
  if(!task||task.phase!=='doing'||!task.id.startsWith('move-')&&!DRESSER.includes(task.id)){if(active)reset();return;}
  const id=DRESSER.includes(task.id)?'change':task.id.slice(5),t=task.duration-task.remaining,on=T.MathUtils.smoothstep(t,0,.6)*(1-T.MathUtils.smoothstep(t,task.duration-.6,task.duration)),root=d.root,b=d.bones;
  const seat=['bounce','legs','arms'].includes(id);if(seat&&active!==task)sitting=null;
  d.samplePose('Idle',.2);
  if(seat){   // from standing to sitting, and back
   if(!sitting){const bones=Object.values(b),up=bones.map(o=>[o,o.position.clone(),o.quaternion.clone()]);d.samplePose('Sit_Test',.65);sitting=up.map(([o,p,r])=>[o,p,r,o.position.clone(),o.quaternion.clone()]);}
   const k=T.MathUtils.smoothstep(t,.3,.9)*T.MathUtils.smoothstep(task.remaining,.35,.95);for(const [o,p0,q0,p1,q1]of sitting){o.position.lerpVectors(p0,p1,k);o.quaternion.slerpQuaternions(q0,q1,k);}}
  if(active!==task){reset();active=task;startYaw=actor.rotation.y;d.model.updateWorldMatrix(true,true);feet={};for(const s of ['L','R'])feet[s]={at:actor.worldToLocal(b['Foot_'+s].getWorldPosition(new T.Vector3())),turn:actor.quaternion.clone().invert().multiply(b['Foot_'+s].getWorldQuaternion(new T.Quaternion()))};}
  const side=s=>s==='L'?1:-1;
  // move her body: `y` up from standing; the feet stay behind unless they are told otherwise
  const body=(x,y,z,tilt=0,nod=0)=>{root.position.set(x*on,y*on,z*on);root.rotation.set(nod*on,0,tilt*on);d.model.updateWorldMatrix(true,true);};
  const foot=(s,x=0,y=0,z=0)=>plantFoot(d,actor,s,actor.localToWorld(feet[s].at.clone().add(v.set(x*on,y*on,z*on))),feet[s].turn);
  const from={};d.model.updateWorldMatrix(true,true);for(const s of ['L','R'])from[s]=actor.worldToLocal(b['Hand_'+s].getWorldPosition(new T.Vector3()));
  // `x` is outwards, whichever hand it is; it moves with her body
  const hand=(s,x,y,z)=>{const to=v.set(side(s)*x,y,z).applyQuaternion(root.quaternion).add(root.position),p=from[s].clone().lerp(to,on);reachHand(d,actor,s,actor.localToWorld(p));d.model.updateWorldMatrix(true,true);return b['Hand_'+s].getWorldPosition(new T.Vector3());};
  const face=k=>{if(cheerful)d.setExpression(k);};
  if(id==='clap'){
   const k=Math.abs(wave(t,1.25));body(0,-.012+.02*k,0,wave(t,.62)*.05);for(const s of ['L','R']){foot(s,0,s===(wave(t,.62)>0?'L':'R')?.03*k:0);hand(s,.045+.2*k,.52+.04*k,.44-.05*k);}
   b.Head.rotation.z+=wave(t,.62)*.07*on;face(t%3<2?'Laugh':'Happy');task.detail='แปะ ๆ ๆ';}
  if(id==='handsup'){
   const hop=Math.max(0,wave(t,1.1));body(0,.11*hop-.03*(1-hop),0);for(const s of ['L','R']){foot(s,.05,.11*hop);hand(s,.5+.05*wave(t,2.2),1.02+.07*hop,.26);}
   b.Head.rotation.x-=.09*on;face('Cheer');task.detail='ไชโย!';}
  if(id==='spin'){
   const k=T.MathUtils.smoothstep(t,.5,4.9),dizzy=T.MathUtils.smoothstep(t,4.7,5.1)*(1-T.MathUtils.smoothstep(t,6.1,6.8)),step=k>0&&k<1?Math.abs(wave(t,1.6)):0;
   body(.05*dizzy*wave(t,.9),.03*step,.03*dizzy*wave(t,.9),.09*dizzy*wave(t,.9));for(const s of ['L','R']){foot(s,.03,(s==='L')===(wave(t,1.6)>0)?.06*step:0);hand(s,.55-.1*dizzy,.62+.05*wave(t,.8),.2);}
   b.Head.rotation.z+=.14*dizzy*wave(t,.9);actor.rotation.y=startYaw+k*Math.PI*6;face(dizzy>.3?'Wide':k>0&&k<1?'Cheer':'Happy');task.detail=dizzy>.3?'หมุนจนมึนเลย':'หมุน ๆ ๆ';}
  if(id==='change'){
   // Something is taken from the wardrobe, she goes round in it, and there she is.
   const reach=T.MathUtils.smoothstep(t,.2,.8)*(1-T.MathUtils.smoothstep(t,1.3,1.7)),k=T.MathUtils.smoothstep(t,1.5,3.2),step=k>0&&k<1?Math.abs(wave(t,2)):0,show=T.MathUtils.smoothstep(t,3.1,3.5);
   body(0,.035*step,0,0,.05*reach);for(const s of ['L','R']){foot(s,.02,(s==='L')===(wave(t,2)>0)?.05*step:0);hand(s,.2+.3*k*(1-show)+.24*show,.5+.12*reach+.08*show,.2+.28*reach);}
   actor.rotation.y=startYaw+k*Math.PI*5;if(k>.5&&!active.done){active.done=true;task.dressed();}face(show>.4?'Cheer':k>0?'Happy':'Perk');}
  if(id==='exercise'){
   const drill=drillAt(t,task.duration);task.detail=DRILL_NAMES[drill];
   if(drill==='march'){const w=wave(t,1);body(0,.02*Math.abs(w),0,w*.03);for(const s of ['L','R']){const lift=Math.max(0,side(s)*w);foot(s,0,.15*lift,.13*lift);hand(s,.36,.42+.16*Math.max(0,-side(s)*w),.16+.24*-side(s)*w);}face('Happy');}
   if(drill==='bend'){const w=wave(t,.45);body(.05*w,-.01,0,-.26*w);for(const s of ['L','R']){foot(s,.07);if(side(s)*w<0)hand(s,.5,.62+.46*Math.abs(w),.16);else hand(s,.44,.36,.22);}face('Perk');}
   if(drill==='squat'){const k=beat(t,.62);body(0,-.11*k,-.03*k,0,.06*k);for(const s of ['L','R']){foot(s,.05);hand(s,.2+.06*(1-k),.4+.18*k,.26+.24*k);}face(k>.7?'Wide':'Happy');}
   if(drill==='star'){const k=beat(t,1.15),hop=Math.pow(Math.abs(wave(t,1.15)),.8);body(0,.1*hop,0);for(const s of ['L','R']){foot(s,.15*k,.1*hop);hand(s,.36+.2*k,.36+.68*k,.24);}face('Cheer');}}
  if(id==='run'){
   // On to the belt, a run that never gets anywhere, and off again on the side she came from.
   const g=house.wings.run,at=T.MathUtils.smoothstep(t,.2,1.2)*T.MathUtils.smoothstep(task.remaining,.3,1.2),go=T.MathUtils.smoothstep(t,1.2,2.4)*T.MathUtils.smoothstep(task.remaining,1.2,2.2),L=d.clips.Walk_Test.getClip().duration,yaw=g.rotation.y;
   if(!active.phase0)active.phase0={x:actor.position.x,z:actor.position.z};strides+=dt*(.5+1.5*go);d.samplePose(at>.02?'Walk_Test':'Idle',at>.02?strides%L:.2);
   actor.position.set(T.MathUtils.lerp(active.phase0.x,g.position.x,at),.155*T.MathUtils.smoothstep(at,.25,.7),T.MathUtils.lerp(active.phase0.z,g.position.z,at));
   actor.rotation.y=startYaw+Math.atan2(Math.sin(yaw-startYaw),Math.cos(yaw-startYaw))*T.MathUtils.smoothstep(at,.3,1);
   const w=Math.sin(strides/L*Math.PI*2);root.position.y=.022*Math.abs(w)*go;root.rotation.x=.07*go;d.model.updateWorldMatrix(true,true);
   for(const s of ['L','R']){const swing=side(s)*w,p=new T.Vector3(side(s)*.33,.50+.05*swing,.18+.17*swing);reachHand(d,actor,s,actor.localToWorld(p.lerp(actor.worldToLocal(b['Hand_'+s].getWorldPosition(new T.Vector3())),1-go)));}
   face(t%7<4.6?'Happy':'Cheer');task.detail=go<.5&&t>task.duration/2?'พักหายใจ ฟู่ว':'วิ่ง ๆ ได้ '+Math.floor(t*2.1)+' ก้าวแล้ว';}
  if(house.wings.machines.groups[id])onMachine(id,{task,t,d,actor,house,active,startYaw,side,face,wave,beat,reachHand});
  if(id==='yoga'){
   const {id:pose,k}=asanaAt(t,task.duration),in_=T.MathUtils.smoothstep(k,0,.24)*(1-T.MathUtils.smoothstep(k,.8,1)),slow=wave(t,.22);task.detail=ASANA_NAMES[pose];
   if(pose==='breathe'){const up=in_*(.5+.5*slow);body(0,.015*up,0);for(const s of ['L','R']){foot(s,.03*in_);hand(s,.36-.3*in_+.02*up,.42+.12*in_+.03*up,.18+.26*in_);}}
   if(pose==='tree'){body(.05*in_,.01*slow*in_,0,-.05*in_+.02*slow*in_);foot('L');foot('R',.03*in_,.10*in_,.10*in_);for(const s of ['L','R'])hand(s,.36-.31*in_,.42+.16*in_,.18+.26*in_);}
   if(pose==='warrior'){body(.05*in_,-.07*in_,0);for(const s of ['L','R']){foot(s,side(s)*.15*in_);hand(s,.36+.22*in_,.42+.24*in_+.01*slow,.18-.04*in_);}b.Head.rotation.y+=.5*in_;}
   if(pose==='fold'){body(0,-.05*in_,-.05*in_,0,(.34+.03*slow)*in_);for(const s of ['L','R']){foot(s,.03*in_);hand(s,.36-.14*in_,.42-.16*in_,.18+.26*in_);}}
   face(pose==='tree'&&k>.35&&k<.6?'Perk':'Happy');}
  if(id==='lift'){
   // One arm and then the other, and at the end both of them over her shoulders.
   const press=t>task.duration*.6,rep=press?Math.floor((t-task.duration*.6)*.5):Math.floor(t*.5),at={};
   if(press){const k=T.MathUtils.smoothstep(beat(t,.5),.1,.9);body(0,-.02*(1-k),0,0,-.03*k);for(const s of ['L','R']){foot(s,.05);at[s]=hand(s,.47-.02*k,.60+.34*k,.24);}face(k>.75?'Cheer':'Perk');task.detail='ชูขึ้นสองข้าง ฮึบ!';}
   else{const w=wave(t,.5);body(-.02*w,-.01,0,.03*w);for(const s of ['L','R']){const k=T.MathUtils.smoothstep(Math.max(0,side(s)*w),.05,.9);foot(s,.04);at[s]=hand(s,.42,.36+.27*k,.24+.14*k);}face(Math.abs(w)>.8?'Wide':'Happy');task.detail='ยกซ้าย ยกขวา นับได้ '+(rep*2+1);}
   for(const s of ['L','R']){const o=weights[s];o.visible=true;o.scale.setScalar(Math.max(.05,on)*1.25);o.position.copy(at[s]).add(v.set(0,.015,.05).applyQuaternion(actor.quaternion));o.quaternion.copy(actor.quaternion);}}
  if(id==='bounce'){
   // She jumps, the ball rolls in underneath, and there she sits, up and down.
   const roll=T.MathUtils.smoothstep(t,.35,1.05)*T.MathUtils.smoothstep(task.remaining,.25,.95),up=T.MathUtils.smoothstep(t,.15,.65)*T.MathUtils.smoothstep(task.remaining,.1,.6),going=T.MathUtils.smoothstep(t,1.3,2)*T.MathUtils.smoothstep(task.remaining,1.1,1.7),c=Math.abs(Math.sin(t*Math.PI*1.15)),air=.15*c*going,press=(1-Math.min(1,c*2.2))*going,hop=.14*(Math.sin(Math.PI*T.MathUtils.clamp((t-.15)/1.0,0,1))+Math.sin(Math.PI*T.MathUtils.clamp((1.05-task.remaining)/1.0,0,1)));
   actor.position.y=.485*up+hop+air-.05*press;const under=actor.localToWorld(new T.Vector3(0,0,-.07));gymBall.position.set(T.MathUtils.lerp(ballHome.x,under.x,roll),0,T.MathUtils.lerp(ballHome.z,under.z,roll));rubber.rotation.z=roll*4.1;rubber.scale.set(1+.07*press,1-.13*press,1+.07*press);rubber.position.y=.31-.035*press;
   d.model.updateWorldMatrix(true,true);const w=wave(t,.575);for(const s of ['L','R']){const p=new T.Vector3(side(s)*(.42+.08*c),.52+.26*c*going,.26);reachHand(d,actor,s,actor.localToWorld(p));}b.Head.rotation.z+=.07*w*going;d.model.updateWorldMatrix(true,true);
   face(t%5<3?'Laugh':'Cheer');task.detail='เด้งดึ๋ง ดึ๋ง';}
  if(id==='hula'){
   const a=t*Math.PI*2*1.15,x=Math.cos(a),z=Math.sin(a);body(.055*x,-.02+.012*z,.045*z,-.05*x,.04*z);for(const s of ['L','R']){foot(s,.05);hand(s,.56,.76+.05*Math.sin(a*.5+side(s)),.24);}
   const drop=T.MathUtils.smoothstep(t,task.duration-1.2,task.duration-.6);hoop.visible=true;hoop.position.copy(actor.localToWorld(v.set(-.17*x,.36+.025*Math.sin(a*.33)-.3*drop,-.17*z+.02)));hoop.quaternion.copy(actor.quaternion).multiply(q.setFromEuler(new T.Euler(.13*z,-a*.35,-.13*x)));hoop.scale.setScalar(Math.max(.05,T.MathUtils.smoothstep(t,0,.5)));
   b.Head.rotation.z+=.05*x*on;face(t%5<3.4?'Cheer':'Perk');task.detail='ฮูลาฮูปอยู่ที่เอว หมุนไม่ตกเลย';}
  if(id==='rope'){
   const turn=t*Math.PI*2*1.2,under=Math.cos(turn),hop=Math.max(0,under)*Math.max(0,under);body(0,.15*hop-.035*Math.max(0,-under)*.6,0,0,.03);const at=[];
   for(const s of ['L','R']){foot(s,.0,.15*hop,-.02*hop);at.push(hand(s,.56,.44+.03*Math.sin(turn),.2+.03*Math.cos(turn)));}
   rope.visible=true;const right=at[0].clone().sub(at[1]).multiplyScalar(.5),mid=at[0].clone().add(at[1]).multiplyScalar(.5),ahead=new T.Vector3(0,0,1).applyQuaternion(actor.quaternion),low=mid.y-actor.position.y-.02,high=1.28,reachOf=under>0?high+(low-high)*Math.pow(under,.6):high,point=(i,to)=>{const u=i/STEPS*2-1,belly=Math.pow(1-u*u,.62);return to.copy(mid).addScaledVector(right,u*(1+.26*(1-u*u))).addScaledVector(up,-under*reachOf*belly).addScaledVector(ahead,-Math.sin(turn)*.95*belly);};
   const p0=new T.Vector3(),p1=new T.Vector3(),dir=new T.Vector3();for(let i=0;i<STEPS;i++){point(i,p0);point(i+1,p1);dir.copy(p1).sub(p0);const l=dir.length();m.compose(p0.add(p1).multiplyScalar(.5),q.setFromUnitVectors(up,dir.normalize()),v.set(1,l*1.06,1));rope.setMatrixAt(i,m);}rope.instanceMatrix.needsUpdate=true;
   grips.forEach((o,i)=>{o.visible=true;o.position.copy(at[i]);o.quaternion.setFromUnitVectors(up,right.clone().normalize());});
   face(t%4<2.6?'Laugh':'Happy');task.detail='กระโดด! กระโดด! นับได้ '+Math.floor(t*1.2+.5)+' ครั้ง';}
  if(id==='ball'){
   const {from:a,to:c,k}=ballAt(t),near=s=>s===a?1-Math.min(1,k/.35):s===c?Math.max(0,(k-.65)/.35):0,nod=near('head');
   body(.025*(near('L')-near('R'))*-1,-.02-.03*nod+.05*(a==='head'&&k<.25?Math.sin(k*4*Math.PI):0),0,.05*(near('R')-near('L')));
   const spot={};for(const s of ['L','R']){const l=near(s),lift=l*l*(3-2*l);foot(s,-.02*lift,.13*lift,.2*lift);hand(s,.52,.56+.05*wave(t,1/TOUCH/2+0)*side(s),.2);spot[s]=v.set(feet[s].at.x-side(s)*.02,feet[s].at.y+.13+.15,feet[s].at.z+.3).clone();}
   spot.head=new T.Vector3(0,1.36+.1,.2);b.Head.rotation.x+=(-.2*nod)*on;
   const high=a==='head'||c==='head'?.32:.42,at=spot[a].clone().lerp(spot[c],k);at.y+=high*4*k*(1-k);at.z+=(a==='head'||c==='head'?.34:.1)*Math.sin(Math.PI*k);
   ball.visible=true;ball.position.copy(actor.localToWorld(at));ball.quaternion.copy(actor.quaternion).multiply(q.setFromEuler(new T.Euler(-t*5,0,t*1.3)));ball.scale.setScalar(Math.max(.05,on));
   face(c==='head'&&k>.4?'Wide':t%5<3?'Laugh':'Happy');task.detail='เดาะบอล ไม่ให้ตกพื้น';}
 }
 return {update,reset,leave:exit.leave};
}
