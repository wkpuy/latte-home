import * as T from 'three';
import {lathe,enamel} from './furniture.js?v=look41';
import {reachHand} from './character-contact.js?v=look41';
import {visitPlan,morningAfter,mayVisit,visitChance,SAID,DOOR,SOFA} from './visit-state.js?v=look41';
import {HOMES,homeOf} from './hood-data.js?v=look41';
import {asleep,visited} from './hood-state.js?v=look41';
import {FRIEND_PREFS,recordBond,metAgain,shareFriend,remember} from './living-state.js?v=look41';
// The two from town and the five from across the lane, all alike here.
const nameOf=id=>FRIEND_PREFS[id]?.name??homeOf(id).name,CALLERS=[...Object.keys(FRIEND_PREFS),...HOMES.map(h=>h.id)];
// The friend walks over by themself, is met at the door, and the two of them spend a while in the house.
const mug=colour=>{const g=new T.Group(),m=enamel(colour),o=new T.Mesh(lathe([[0,0],[.045,0],[.055,.012],[.057,.1],[.05,.1],[.047,.02],[0,.018]],28),m),h=new T.Mesh(new T.TorusGeometry(.03,.009,10,22),m),c=new T.Mesh(new T.CircleGeometry(.05,24),new T.MeshStandardMaterial({color:'#7a4a33',roughness:.35}));h.position.set(.066,.052,0);c.rotation.x=-Math.PI/2;c.position.y=.088;for(const [x,z]of [[-.012,.01],[.014,-.008]]){const w=new T.Mesh(new T.BoxGeometry(.018,.012,.018),new T.MeshStandardMaterial({color:'#fff8ee',roughness:.9}));w.position.set(x,.092,z);w.rotation.y=x*40;g.add(w);}o.castShadow=true;g.add(o,h,c);g.visible=false;return g;};
export function setupVisit(s,d,house,actor,town,{start,getTask,say,save,festival,staying={on:()=>false,begin(){}}}){
 let said={},visit=null,checked=-1,active=null,startYaw=0;const from=new T.Vector3(),hers=mug('#e79a86'),theirs=mug('#8fb0bd');house.world.add(hers,theirs);let stand=null,seated=null;
 function invite(id,night=false){if(visit||!night&&staying.on()||!town.invite(id,DOOR,400))return false;said={};visit={id,step:-1,steps:null,night};if(!night)s.living.lastVisitDay=s.day;save();return true;}
 // Somebody who slept here: the cocoa of the morning after, and then home.
 function adopt(id,lines){if(visit||!town.invite(id,DOOR,600))return false;said=lines;visit={id,step:0,steps:morningAfter()};s.living.lastVisitDay=s.day;save();return true;}
 function home(){town.guest(visit.id,null);town.dismiss(visit.id);visit=null;}
 // What comes next while somebody is here; anything pressing of her own goes first.
 function auto(){
  if(!visit||visit.step<0)return false;const step=visit.steps[visit.step];if(!step){home();return false;}
  if(!town.invite(visit.id,step.friend,240)){home();return false;}
  const id=visit.id,name=nameOf(id);
  return start({id:'company-'+step.id,name,action:step.name,anchor:{...step.her},look:step.look??{...step.friend},mode:'Idle',emotion:'Happy',duration:step.seconds,reason:step.id==='greet'?name+(visit.night?'มานอนค้างด้วย!':'มาหาที่บ้านด้วย!'):'',effects:{joy:step.id==='bye'?0:5,social:step.id==='bye'?2:7,food:step.id==='sofa'?6:0},
   complete(){if(!visit)return true;visit.step++;if(visit.night){const {id}=visit;visit=null;active=null;town.guest(id,{k:0,sit:0,hide:true});staying.begin(id);return true;}if(step.id==='sofa'&&!shareFriend(s,id))visited(s,id);if(step.id==='bye'){remember(s,'friend',`${name}มาเที่ยวที่บ้านทั้งบ่าย`,id);home();}return true;}},false);
 }
 function update(task,dt,time){
  if(s.autoLife&&!visit&&!staying.on()&&!getTask()&&s.position.z<8&&mayVisit(s)&&Math.floor(time/30)!==checked){checked=Math.floor(time/30);const ids=CALLERS.filter(id=>FRIEND_PREFS[id]||!asleep(id,s.minute)),id=ids[Math.floor(Math.random()*ids.length)];if(Math.random()<visitChance(s,id))invite(id);}
  if(visit&&visit.step<0&&town.settled(visit.id)){visit.step=0;visit.steps=visitPlan(s,festival());say(`${nameOf(visit.id)}${visit.night?'มานอนค้างด้วย':'มาหาที่บ้าน'} ♡`);recordBond(s,visit.id,'ได้แวะมานั่งเล่นที่บ้านของลาเต้','visit');metAgain(s,visit.id);save();}
  if(!task||task.phase!=='doing'||!task.id.startsWith('company-')||!visit){if(active)reset();return;}
  const id=task.id.slice(8),t=task.duration-task.remaining,ease=(a,b)=>T.MathUtils.smoothstep(t,a,b),on=ease(.1,.9)*(1-ease(task.duration-.9,task.duration)),b=d.bones;
  if(active!==task){reset();active=task;from.copy(actor.position);startYaw=actor.rotation.y;d.samplePose('Idle',.2);stand=Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);d.samplePose('Sit_Test',.65);seated=stand.map(([o])=>[o,o.position.clone(),o.quaternion.clone()]);active.here=0;}
  const here=town.settled(visit.id);if(here)active.here=Math.min(1,active.here+dt*1.1);if(!here&&active.here===0&&task.remaining<task.duration-1.2)task.remaining=Math.min(task.duration-1.2,task.remaining+dt);   // she waits for whoever is still walking
  const k=active.here*(1-ease(task.duration-1.1,task.duration-.1)),line=t>(id==='sofa'?9:1.6)&&t<(id==='sofa'?13:4.8),reply=id==='sofa'?t>14&&t<19||t>24&&t<28:t>4.8&&t<8,friendly={k,sit:0,talk:line&&k>.5,wave:0,cup:null};
  if(line&&!active.said&&k>.5){active.said=true;say(`${nameOf(visit.id)}: ${said[id]??SAID[visit.id][id]}`);}
  d.samplePose('Idle',.2);
  if(id==='sofa'){const a=ease(.3,1.6)*(1-ease(task.duration-1.4,task.duration-.2));stand.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,seated[i][1],a);o.quaternion.slerpQuaternions(q,seated[i][2],a);});actor.position.lerpVectors(from,at.set(SOFA.x-.43,.49,SOFA.z),a);actor.rotation.y=startYaw+turn(.16-startYaw)*a;
   friendly.at={x:SOFA.x+.45,y:.31,z:SOFA.z-.02,yaw:-.2};friendly.sit=k;d.model.updateWorldMatrix(true,true);
   const sip=T.MathUtils.smoothstep(Math.sin(t*.55-1),.72,.95)*(reply||line?0:1),cup=ease(2,2.8)*(1-ease(task.duration-2.4,task.duration-1.6));hers.visible=cup>.05;hers.scale.setScalar(Math.max(.05,cup));
   if(hers.visible){hers.position.copy(actor.localToWorld(at.set(.0,.385+.13*sip,.39-.03*sip)));hers.rotation.set(-.5*sip,actor.rotation.y+Math.PI,0,'YXZ');for(const [side,x]of [['L',.062],['R',-.062]])reachHand(d,actor,side,hers.position.clone().add(at.set(x,.05,0).applyAxisAngle(UP,actor.rotation.y)));}
   b.Head.rotation.y+=(line||reply?.42:.12)*a;b.Head.rotation.x+=-.06*sip+.03*Math.sin(t*1.1);if(reply)b.Head.rotation.x+=.06*Math.sin(t*6);
   friendly.cup=theirs;friendly.cupOn=ease(3,3.8)*(1-ease(task.duration-2.4,task.duration-1.6))*k;friendly.sip=T.MathUtils.smoothstep(Math.sin(t*.5+1.4),.75,.95)*(line?0:1);friendly.turn=line||reply?-.45:-.12;
   d.setExpression(sip>.5?'Shy':reply?(t%2<1?'Laugh':'Happy'):line?'Perk':t%11<7?'Happy':'Love');task.detail=reply?'คุยกันหัวเราะคิกคัก':line?'ฟังเพื่อนเล่า':'จิบโกโก้อุ่น ๆ';}
  else{const round=id==='corner'?ease(5,5.9)*(1-ease(8,9)):0;actor.rotation.y=startYaw+turn(.4-startYaw)*round;const wave=id==='greet'||id==='bye'?on*k:0;d.model.updateWorldMatrix(true,true);
   if(wave>.02){const h=b.Hand_R.getWorldPosition(new T.Vector3());reachHand(d,actor,'R',h.lerp(actor.localToWorld(at.set(-.42-.06*Math.sin(t*9),.78,.2)),wave));friendly.wave=wave;}
   if(id==='tank'||id==='corner'){for(const [side,x]of [['L',1],['R',-1]]){const h=b['Hand_'+side].getWorldPosition(new T.Vector3());reachHand(d,actor,side,h.lerp(actor.localToWorld(at.set(x*.09,.42,.34)),on));}b.Head.rotation.x+=.08*on;b.Head.rotation.y+=(line||reply?(id==='tank'?-.4:.45):.1*Math.sin(t*.9))*on;const L=visit.steps[visit.step].look;friendly.face=L;friendly.turn=line||reply?(id==='tank'?.4:-.4):0;}
   d.setExpression(id==='bye'?(t<3?'Happy':'Love'):line?'Perk':reply?'Laugh':id==='greet'?'Cheer':'Fascinated');if(id==='corner'&&round>.4){d.setExpression('Happy');friendly.face={x:visit.steps[visit.step].friend.x+.8,z:visit.steps[visit.step].friend.z+3};}task.detail={greet:'โบกมือรับเพื่อน',tank:'ชี้ให้เพื่อนดูปลา',corner:'ยืนดูด้วยกัน',bye:'โบกมือลา'}[id];}
  town.guest(visit.id,friendly);
 }
 const at=new T.Vector3(),UP=new T.Vector3(0,1,0),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function reset(){active=null;hers.visible=theirs.visible=false;if(visit)town.guest(visit.id,null);}
 // called away in the middle of a visit: they go out together instead
 const part=id=>{if(visit?.id===id)home();};
 return {update,auto,invite,adopt,get here(){return !!visit;},reset,part,get id(){return visit?.id??'';}};
}
