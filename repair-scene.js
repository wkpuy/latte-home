import * as T from 'three';
import {FIXTURES,SPOTS,findPath} from './house-layout.js?v=look43';
import {reachHand,before} from './character-contact.js?v=look43';
import {createNeighbor} from './neighbor-models.js?v=look43';
import {hire,stretch,handOf} from './staff.js?v=look43';
import {slab} from './bedroom.js?v=look43';
import {steel,enamel,pipe,add} from './furniture.js?v=look43';
import {createSpray} from './spray.js?v=look43';
import {createPuffs} from './puffs.js?v=look43';
import {BREAKS} from './repair-state.js?v=look43';
// What shows that something is broken, the telephone, and the one who comes to mend it.
const V=(x,y,z)=>new T.Vector3(x,y,z),FLOOR=.08;
export const GATE={x:-10.6,z:8.8};   // where the lane from town comes up to her garden
const WORK=15,PACE=1.75;
export function createRepairScene(s,d,house,actor){
 const world=house.world,wet=new T.MeshStandardMaterial({color:'#a9ced6',roughness:.03,metalness:.1,transparent:true,opacity:.62,depthWrite:false});
 const puddle=new T.Group();world.add(puddle);puddle.visible=false;
 for(const [x,z,r,k]of [[0,0,.34,.8],[.27,.1,.2,.9],[-.24,.13,.18,.75],[.08,-.2,.16,1],[-.12,.31,.1,.8]]){const o=add(puddle,new T.CircleGeometry(r,40),wet,x,0,z);o.rotation.x=-Math.PI/2;o.scale.y=k;o.castShadow=false;o.position.y=.001*r*10;}
 const suds=new T.Group();world.add(suds);suds.visible=false;{const m=new T.MeshPhysicalMaterial({color:'#fdfeff',roughness:.35,transparent:true,opacity:.86,sheen:.4});for(let i=0;i<34;i++){const a=i*2.4,q=Math.sqrt((i+.5)/34),r=.035+.045*((i*37%11)/11);const o=add(suds,new T.SphereGeometry(r,12,9),m,Math.cos(a)*q*.34,r*.5+(1-q)*.11,Math.sin(a)*q*.2);o.castShadow=false;}}
 const drops=createSpray(world,{count:170,size:.021,life:1.4}),sparks=createSpray(world,{count:46,size:.008,glow:true,tail:3,life:.6,gravity:7,color:'#ffd27a'}),smoke=createPuffs(world,40);
 const things={targets:[]};
 // Where on each thing the trouble shows, in its own frame: [x,y,z] and where the wet gathers.
 const at=id=>BREAKS[id]?.fixture?FIXTURES.find(f=>f.id===id):SPOTS[id];
 const frame=id=>id==='washer'?house.wings.washer:id==='treadmill'?world.getObjectByName('Treadmill'):house.fixtureGroups[id];
 const TROUBLE={fridge:[-.1,.2,.5],counter:[.3,1.0,.27],toilet:[0,.60,.10],sink:[0,1.05,-.02],shower:[0,1.95,-.02],washer:[0,.42,.31],treadmill:[0,.34,-.5]};
 const spot=(id,p=TROUBLE[id])=>frame(id).localToWorld(V(...p));
 const POOLED={fridge:[.05,0,.72],toilet:[.12,0,.62],sink:[0,0,.62],shower:[-.3,0,.95],washer:[0,0,.52]};
 let since=0,gap=0,shown='';
 function signs(dt,time){
  const id=s.home.repair.broken;if(id!==shown){shown=id;since=0;puddle.visible=suds.visible=false;}
  if(!id)return;since+=dt;const quiet=who.k>.35,k=Math.min(1,since/6),p=spot(id);
  if(POOLED[id]){puddle.visible=true;const q=spot(id,POOLED[id]);puddle.position.set(q.x,FLOOR+.004,q.z);puddle.scale.setScalar(.25+.75*k);}
  if(id==='washer'){suds.visible=true;const q=spot(id,[0,0,.44]);suds.position.set(q.x,FLOOR,q.z);suds.rotation.y=.02*Math.sin(time*2);suds.scale.setScalar((.3+.7*k)*(1+.02*Math.sin(time*3)));}
  gap-=dt;if(quiet||gap>0)return;
  if(id==='toilet'){gap=.022;const a=Math.random()*6.3;drops.one(p.clone().add(V(Math.cos(a)*.24,0,Math.sin(a)*.26)),V(Math.cos(a)*.35,.45+Math.random()*.5,Math.sin(a)*.35),{low:FLOOR});}
  else if(id==='sink'){gap=.010;drops.one(p,V((Math.random()-.5)*1.1,2.1+Math.random()*.9,(Math.random()-.1)*1.0),{low:FLOOR});}
  else if(id==='shower'){gap=.012;const a=Math.random()*6.3;drops.one(p.clone().add(V(Math.cos(a)*.12,0,Math.sin(a)*.12)),V(Math.cos(a)*.9,.2,Math.sin(a)*.9),{low:FLOOR+.04});}
  else if(id==='fridge'){gap=.5;drops.one(p.clone().add(V((Math.random()-.5)*.2,.05,0)),V(0,0,.05),{low:FLOOR});if(Math.random()<.7)smoke.one(p.clone().add(V((Math.random()-.5)*.4,1.34,-.5)),V(0,.42,.05),{life:2.4,from:.16,to:.55,color:'#57534f',then:'#a5a19b',thick:.8});if(Math.random()<.10)sparks.toss(p.clone().add(V(0,1.3,-.35)),9,.9,1.4,FLOOR);}
  else if(id==='washer'){gap=.35;smoke.one(p.clone().add(V((Math.random()-.5)*.3,0,.02)),V((Math.random()-.5)*.1,.18,.12),{life:1.8,from:.03,to:.06,color:'#ffffff',thick:.8});}
  else{gap=.10;smoke.one(p,V((Math.random()-.5)*.08,.42,(Math.random()-.5)*.08),{life:2.4,from:.16,to:.6,color:'#4a4643',then:'#9b9690',thick:.85});if(Math.random()<.08)sparks.toss(p,9,.8,1.5,FLOOR);}
 }
 // ---- the telephone
 const phone=new T.Group();world.add(phone);phone.visible=false;add(phone,slab(.075,.15,.014,.012),enamel('#d9808b'),0,0,0);const lit=add(phone,slab(.062,.128,.004,.004),new T.MeshBasicMaterial({color:'#dff1ff'}),0,0,.009);lit.castShadow=false;
 // ---- the repairer, a red box, a wrench
 const who={v:null,phase:'',k:0,t:0,path:[],id:''};
 const box=new T.Group();world.add(box);box.visible=false;{const red=enamel('#c8483a'),grey=steel();add(box,slab(.30,.13,.15,.02),red,0,.065,0);const lid=add(box,slab(.31,.035,.16,.014),red,0,.145,0);lid.name='Lid';add(box,pipe([[-.09,.16,0],[-.08,.225,0],[.08,.225,0],[.09,.16,0]],.011),grey);add(box,slab(.05,.035,.012,.004),grey,0,.125,.078);}
 const wrench=new T.Group();world.add(wrench);wrench.visible=false;{const m=steel();add(wrench,slab(.026,.19,.012,.005),m,0,.05,0);const jaw=add(wrench,new T.TorusGeometry(.032,.012,10,24,4.6),m,0,.168,0);jaw.rotation.z=-.75;}
 function person(){if(who.v)return who.v;who.v=hire('boon',world,[GATE.x,GATE.z,0]);who.v.g.name='Repairer';return who.v;}
 function go(to,phase){const v=person(),path=findPath({x:v.g.position.x,z:v.g.position.z},to);who.path=path??[{...to}];who.phase=phase;who.t=0;}
 function send(id){const v=person();who.id=id;v.g.visible=true;v.g.position.set(GATE.x,0,GATE.z);go(at(id).anchor,'coming');}
 function dismiss(){who.phase='';who.k=0;who.id='';if(who.v)who.v.g.visible=false;box.visible=wrench.visible=false;}
 const A=new T.Vector3();
 // Returns what has just happened, for whoever tells the story: 'here', 'mended' or 'gone'.
 function repairer(dt,time){
  if(!who.phase)return '';const v=who.v,g=v.g;who.t+=dt;let event='';v.blink((time*.9)%4.1<.12);v.ears?.(time,3);v.speak(0);g.scale.y=1;v.torso.rotation.set(0,0,0);v.head.rotation.set(0,0,0);
  const swing=(i,x)=>{const a=i?v.otherArm:v.arm;a.scale.set(1,1,1);a.rotation.copy(v.rests[i]);a.rotation.x+=x;};
  if(who.phase==='coming'||who.phase==='leaving'){
   let travel=dt*PACE;while(travel>0&&who.path.length){const p=who.path[0],x=p.x-g.position.x,z=p.z-g.position.z,l=Math.hypot(x,z);if(l>.001)g.rotation.y+=Math.atan2(Math.sin(Math.atan2(x,z)-g.rotation.y),Math.cos(Math.atan2(x,z)-g.rotation.y))*(1-Math.exp(-dt*12));if(l<=travel){g.position.x=p.x;g.position.z=p.z;who.path.shift();travel-=l;}else{g.position.x+=x/l*travel;g.position.z+=z/l*travel;travel=0;}}
   g.position.y=.03*Math.abs(Math.sin(time*9));v.legs.forEach((l,i)=>l.rotation.x=.62*Math.sin(time*9+(i?Math.PI:0)));swing(0,.5*Math.sin(time*9+Math.PI));swing(1,.12*Math.sin(time*9));
   g.updateMatrixWorld(true);box.visible=true;box.position.copy(handOf(v,1)).add(V(0,-.235,0));box.rotation.set(0,g.rotation.y+Math.PI/2,0);
   if(!who.path.length){if(who.phase==='coming'){who.phase='working';who.t=0;event='here';}else{dismiss();return 'gone';}}
   return event;}
  const look=at(who.id).look,turn=Math.atan2(look.x-g.position.x,look.z-g.position.z);
  if(who.phase==='working'){
   const t=who.t;g.position.y=0;v.legs.forEach(l=>l.rotation.x=0);const face=t<2.2?Math.atan2(actor.position.x-g.position.x,actor.position.z-g.position.z):turn;g.rotation.y+=Math.atan2(Math.sin(face-g.rotation.y),Math.cos(face-g.rotation.y))*(1-Math.exp(-dt*7));
   const down=T.MathUtils.smoothstep(t,2.4,3.2)*(1-T.MathUtils.smoothstep(t,WORK-1.2,WORK-.4));who.k=T.MathUtils.smoothstep(t,WORK*.55,WORK*.75);
   g.updateMatrixWorld(true);A.copy(g.localToWorld(V(.40,FLOOR,.12)));box.visible=true;box.position.lerpVectors(handOf(v,1).add(V(0,-.235,0)),A,T.MathUtils.smoothstep(t,1.6,2.4));box.rotation.set(0,g.rotation.y,0);
   if(down>0){const target=spot(who.id),reach=g.localToWorld(V(-.05,.52,.42));target.sub(reach);target.setLength(Math.min(target.length(),.28)).add(reach);if(target.y<.34)target.y=.34;
    v.torso.rotation.x=.28*down;v.head.rotation.x=.12*down+.05*Math.sin(t*2.1);v.head.rotation.z=.08*Math.sin(t*1.3);const work=Math.sin(t*7),hand=target.clone().add(V(0,.05*work,0));g.updateMatrixWorld(true);
    stretch(v,0,hand,down);stretch(v,1,target.clone().add(g.getWorldDirection(V(0,0,0)).cross(V(0,1,0)).multiplyScalar(-.14)),down);wrench.visible=true;g.updateMatrixWorld(true);wrench.position.copy(handOf(v,0));wrench.rotation.set(.9,g.rotation.y,.5*work);
    if(t>3.4&&t<WORK*.7&&Math.random()<dt*2.2&&!POOLED[who.id])sparks.toss(target,7,.7,1.2,FLOOR);}
   else{wrench.visible=false;swing(0,0);swing(1,0);if(t<2.2){v.otherArm.rotation.set(-.2,0,0);v.arm.rotation.set(-.75,0,-(2.0+.3*Math.sin(time*9)));v.speak(Math.max(0,Math.sin(time*9)));}}
   if(t>=WORK){who.phase='proud';who.t=0;event='mended';}
   return event;}
  // proud: turned to her, a wave, and home
  const face=Math.atan2(actor.position.x-g.position.x,actor.position.z-g.position.z);g.rotation.y+=Math.atan2(Math.sin(face-g.rotation.y),Math.cos(face-g.rotation.y))*(1-Math.exp(-dt*7));swing(1,0);v.arm.rotation.set(-.75,0,-(2.0+.3*Math.sin(time*9)));v.speak(who.t<2.6?Math.max(0,Math.sin(time*9)):0);v.torso.rotation.x=.22*Math.sin(Math.min(1,Math.max(0,who.t-2.6)/1.2)*Math.PI);
  if(who.t>4.2){swing(0,0);who.k=0;go(GATE,'leaving');}
  return '';}
 const local=(x,y,z)=>actor.localToWorld(V(x,y,z));
 function update(task,dt,time){
  signs(dt,time);const event=repairer(dt,time);drops.update(dt);sparks.update(dt);smoke.update(dt);
  phone.visible=false;if(task?.phase!=='doing')return event;const t=task.duration-task.remaining;
  if(task.id==='repair-call'){const up=T.MathUtils.smoothstep(t,.2,.9)*(1-T.MathUtils.smoothstep(t,task.duration-.8,task.duration-.1));d.model.updateWorldMatrix(true,true);const from=before(d,actor,-.2,.42,.30),ear=before(d,actor,-.36,.80,.20);const p=from.lerp(ear,up);reachHand(d,actor,'R',p);phone.visible=t>.1&&t<task.duration-.1;phone.position.copy(p).add(local(0,.05,.02).sub(local(0,0,0)));phone.quaternion.copy(actor.quaternion);phone.rotateY(-.9*up);phone.rotateZ(.2*up);d.setExpression(up>.5&&t%2.6<1.7?'Talk':'Wide');if(d.bones.Head)d.bones.Head.rotation.z-=.06*up;}
  else if(task.id==='repair-look'){d.setExpression(t<1.6?'Wide':'Sad');for(const side of ['L','R'])reachHand(d,actor,side,before(d,actor,(side==='L'?1:-1)*.17,.60+.012*Math.sin(t*5),.34));if(d.bones.Head)d.bones.Head.rotation.y+=.12*Math.sin(t*1.8);}
  else if(task.id==='repair-thanks'){const c=t%1.0;d.setExpression('Happy');for(const side of ['L','R'])reachHand(d,actor,side,before(d,actor,(side==='L'?1:-1)*(.03+.12*Math.abs(Math.sin(c*Math.PI*2))),.56,.38));}
  return event;}
 return {update,send,dismiss,who,at,spot,reset(){phone.visible=false;},trouble:p=>sparks.toss(p,14,1,1.8,FLOOR)};
}
