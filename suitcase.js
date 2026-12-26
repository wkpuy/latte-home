import * as T from 'three';
import {add,cushion} from './furniture.js?v=look43';
import {slab} from './bedroom.js?v=look43';
import {HOME,PACKING,RESTS,isTrip,mustPack,restAt} from './suitcase-state.js?v=look43';
import {FAR,farAt} from './far-places.js?v=look43';
import {ownedKit} from './ski-state.js?v=look43';
import {owns} from './shop-goods.js?v=look43';
import {reachHand} from './character-contact.js?v=look43';
import {remember} from './living-state.js?v=look43';
import {STEP} from './transit-play.js?v=look43';
// How it is packed, pulled along, put behind the taxi and unpacked again.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),mat=(color,roughness=.6,more={})=>new T.MeshStandardMaterial({color,roughness,...more});
const W=.38,H=.46,D=.20,KEEP=/^(ride|pack|unpack|bag-\w+|sea-change|change|dress)$/;
// It stands on its wheels, its lid towards +z; the lid is hung on its left side.
function model(){
 const g=new T.Group(),shell=mat('#7fbfb4',.42),rim=mat('#fff2dc',.5),dark=mat('#4b4a52',.5),steel=mat('#c4ccd2',.3,{metalness:.7}),lining=mat('#f6d9cf',.95),lid=new T.Group(),handle=new T.Group(),y=H/2+.045;
 const half=(to,z,s)=>{add(to,slab(W,H,D/2,.045),shell,0,0,z);for(const x of [-.11,-.037,.037,.11])add(to,slab(.026,H*.80,.012,.005),shell,x,0,z+s*(D/4+.003));add(to,slab(W-.05,H-.05,.012,.03),lining,0,0,z-s*(D/4+.001));};
 const back=new T.Group();back.position.y=y;g.add(back);half(back,-D/4,-1);lid.position.set(-W/2,y,0);g.add(lid);const inner=new T.Group();inner.position.x=W/2;lid.add(inner);half(inner,D/4,1);
 add(back,slab(W+.008,H+.008,.016,.04),rim,0,0,-.009);for(const s of [-1,1])add(back,slab(.034,.030,.050,.008),steel,W/2+.004,s*.10,.004);
 // where it has been
 const heart=new T.Shape();heart.moveTo(0,-.030);heart.bezierCurveTo(-.050,.004,-.030,.040,0,.016);heart.bezierCurveTo(.030,.040,.050,.004,0,-.030);const stick=(geo,color,x,yy,turn=0)=>{const o=add(inner,geo,mat(color,.7),x,yy,D/2+.0095);o.rotation.z=turn;o.castShadow=false;};
 stick(new T.ShapeGeometry(heart,8),'#e8697a',-.085,.12,.2);stick(new T.CircleGeometry(.036,24),'#ffd15c',.085,.07);stick(new T.CircleGeometry(.040,5),'#fff6e6',.055,-.13,.3);stick(new T.CircleGeometry(.026,3),'#4f8a63',.055,-.128,Math.PI/2);stick(new T.PlaneGeometry(.075,.046),'#7fa9dc',-.075,-.06,-.18);
 add(back,new T.TorusGeometry(.045,.008,8,16,Math.PI),dark,0,H/2,-D/4);
 for(const x of [-1,1])for(const z of [-1,1]){const w=add(g,new T.CylinderGeometry(.024,.024,.018,14).rotateZ(Math.PI/2),dark,x*(W/2-.05),.024,z*(D/2-.045));w.castShadow=false;}
 for(const x of [-1,1])add(handle,new T.CylinderGeometry(.0065,.0065,.30,8),steel,x*.075,-.15,0);add(handle,new T.CapsuleGeometry(.013,.150,6,12).rotateZ(Math.PI/2),dark,0,0,0);handle.position.set(0,H+.05,-D/2+.025);g.add(handle);
 return {g,back,lid,handle,set open(k){lid.rotation.y=-k*Math.PI*.97;},set pulled(k){handle.position.y=H+.05+.21*k;}};
}
function folded(color){const g=new T.Group();add(g,cushion(.15,.05,.17,{puff:.35,seed:4,fine:.5}),mat(color,.95),0,.025,0);add(g,cushion(.142,.034,.16,{puff:.35,seed:5,fine:.5}),mat(color,.95),.003,.058,.003);return g;}
function bear(){const g=new T.Group(),fur=mat('#b98457',1),pale=mat('#f0d6b4',1),ink=mat('#3b2a24',.4),ball=(r,m,x,y,z,sy=1)=>add(g,new T.SphereGeometry(r,18,12).scale(1,sy,1),m,x,y,z);ball(.045,fur,0,.045,0,1.05);ball(.042,fur,0,.118,.004);for(const s of [-1,1]){ball(.016,fur,s*.032,.152,0);ball(.018,fur,s*.046,.062,.018);ball(.021,fur,s*.028,.014,.036);ball(.0045,ink,s*.015,.124,.042);}ball(.017,pale,0,.110,.036,.8);ball(.005,ink,0,.115,.053);return g;}
export function setupSuitcase(s,d,house,actor,{start,say,menu,view=()=>{},sound=()=>{},wear=()=>{},trip=()=>null,go=()=>false}){
 const bag=model(),all=new T.Group(),b=d.bones,colors=['#ffffff','#ffffff','#ffffff'],things=[...colors.map(folded),bear()];all.name='Suitcase';all.userData.homeAction='suitcase';all.add(bag.g,...things);house.world.add(all);house.targets.push(all);bag.g.add(house.unseen(new T.Mesh(new T.BoxGeometry(.5,.62,.4).translate(0,.31,0))));for(const o of things)o.visible=false;
 let mine=false,active=null,yaw=0,from=null,shown='';const start0=V();
 const rest=()=>restAt(actor.position),paint=to=>{(PACKING[to]??PACKING.sea).forEach((c,i)=>things[i].traverse(o=>{if(o.isMesh)o.material.color.set(c);}));};
 // ---- what she does with it
 function pack(to,manual,reason,then){paint(to);return start({id:'pack',to,name:'กระเป๋าเดินทาง',action:'แพ็คกระเป๋า',anchor:{...HOME.stand},look:{x:HOME.stand.x,z:-3.7},mode:'Idle',emotion:'',duration:20,reason:reason||'ไปเที่ยวต้องแพ็คกระเป๋าก่อน!',effects:{joy:4},validate:()=>!s.home.bag.packed&&!s.home.health?.ill,
  complete(){s.home.bag.packed=to;mine=true;if(to==='ski'){const kit=ownedKit(s,owns);if(kit){s.home.ski.kit=kit;wear(kit.clothes);}}return true;},message:'แพ็คเสร็จแล้ว ไปกันเลย ♡',next:then},manual);}
 function unpack(manual){return start({id:'unpack',name:'กระเป๋าเดินทาง',action:'เก็บของจากกระเป๋า',anchor:{...HOME.stand},look:{x:HOME.stand.x,z:-3.7},mode:'Idle',emotion:'',duration:12,effects:{joy:2},validate:()=>!!s.home.bag.packed,complete(){remember(s,'trip','เก็บกระเป๋าหลังกลับจากเที่ยว','unpack');home();return true;},message:'ถึงบ้านแล้ว เก็บของเรียบร้อย'},manual);}
 function put(manual){const r=RESTS[farAt(actor.position)];if(!r)return false;return start({id:'bag-down',name:'กระเป๋าเดินทาง',action:'เอากระเป๋าไปวาง',anchor:{...r.stand},look:{x:r.at.x,z:r.at.z},mode:'Idle',emotion:'',duration:2.8,effects:{},complete(){mine=false;return true;},message:''},manual);}
 function fetch(manual,then){const r=rest();return start({id:'bag-up',name:'กระเป๋าเดินทาง',action:'ไปหยิบกระเป๋า',anchor:{...r.stand},look:{x:r.at.x,z:r.at.z},mode:'Idle',emotion:'',duration:2.2,effects:{},complete(){mine=true;return true;},message:'',next:then},manual);}
 // Put away, whichever way it came about; what was put on for the journey comes off with it.
 function home(){s.home.bag.packed='';mine=false;if(s.home.ski.kit&&s.wearing===s.home.ski.kit.clothes)wear('');}
 // Before she sets off: gives true when there is something to do with the suitcase first, after which `then` is called.
 function first(to,{manual,reason},then){const off=farAt(actor.position);if(mustPack(s,to,off))return pack(to,manual,reason,then);if(off&&s.home.bag.packed&&!mine)return fetch(manual,then);return false;}
 // What follows a ride with it: it is put where she stays, or unpacked at home.
 const after=(to,manual)=>mine?()=>isTrip(to)?put(manual):farAt(actor.position)?false:unpack(manual):undefined;
 function tapped(a){if(a!=='suitcase')return false;if(active){say(active.id==='unpack'?'กำลังเก็บของอยู่เลย':'กำลังแพ็คอยู่เลย');return true;}
  if(s.home.bag.packed&&farAt(actor.position)){menu('กระเป๋าเดินทาง',[{label:'🏠 เก็บของกลับบ้านกัน',run:()=>go('home')}]);return true;}if(mine)return true;menu('แพ็คไปไหนดี',Object.keys(RESTS).map(id=>({label:`${FAR[id].stop.icon} ${FAR[id].stop.go}`,run:()=>go(id)})));return true;}
 // ---- where it is
 const lay=(p,turn,tilt=0)=>{bag.g.position.copy(p);bag.g.rotation.set(tilt,turn,0,'YXZ');},put_=r=>{lay(V(r.at.x,0,r.at.z),r.at.yaw);bag.open=0;bag.pulled=0;};
 const fresh=()=>d.model.updateWorldMatrix(true,true),hand=q=>b['Hand_'+q].getWorldPosition(V()),reach=(q,p,k=1)=>{if(k>.004)reachHand(d,actor,q,hand(q).lerp(p,k));},own=(x,y,z)=>{actor.updateWorldMatrix(true,false);return actor.localToWorld(V(x,y,z));};
 // Behind her and a little to her left, tipped on its wheels while she walks.
 let tip=0,heading=0;const beside=()=>own(.33,0,-.16-.27*tip);
 function pull(dt,walking,k=1){tip+=((walking?1:0)-tip)*Math.min(1,dt*6);heading+=turned(heading,actor.rotation.y)*Math.min(1,dt*8);const p=beside();p.y=actor.position.y;lay(p,heading,.46*tip);bag.open=0;bag.pulled=1;bag.g.updateWorldMatrix(true,true);if(k){fresh();reach('L',bag.handle.getWorldPosition(V()).add(V(0,.03,0)),k);}}
 // Lying open at her side, and what lies in it
 const OPEN=V(-6.28,.10,-2.62),TURN=-.12,slot=i=>{const x=[-.085,.085,-.085,.085][i],z=[-.11,-.11,.10,.10][i];return V(OPEN.x+x*Math.cos(TURN)+z*Math.sin(TURN),.085,OPEN.z-x*Math.sin(TURN)+z*Math.cos(TURN));},flat=k=>{const r=HOME.at,p=V(mix(r.x,OPEN.x,k),.10*k,mix(r.z,OPEN.z+H/2+.04,k));p.y+=.16*Math.sin(Math.PI*k);lay(p,mix(r.yaw,TURN,k),-Math.PI/2*ease(k,.35,1));};
 const cupboard=V(-6.9,.72,-3.40),toCase=1.05,toWall=Math.PI;
 // One thing carried across: `out` from the cupboard into the case, or the other way. `c`: how far she is with it, 0 to 1.
 function carry(i,c,out){const o=things[i],a=out?toWall:toCase,z=out?toCase:toWall,turn=ease(c,.36,.56),bend=out?ease(c,.56,.70)*(1-ease(c,.84,.97)):1-ease(c,.18,.34),grab=ease(c,.06,.2),done=ease(c,.72,.8);actor.rotation.y=a+turned(a,z)*turn;b.Spine&&(b.Spine.rotation.x+=.34*bend);b.Head.rotation.x+=.10*bend;fresh();const held=own(0,.47-.10*bend,.40),start_=out?cupboard:slot(i),end=out?slot(i):cupboard,p=start_.clone().lerp(held,ease(c,.2,.36)).lerp(end,ease(c,.58,.76));o.visible=out?c>.16:c<.80;o.position.copy(p);o.rotation.y=mix(out?0:TURN,out?TURN:0,turn);const k=grab*(1-done);for(const [q,e]of [['L',1],['R',-1]]){const side=V(Math.cos(actor.rotation.y)*e*.085,.03,-Math.sin(actor.rotation.y)*e*.085);reach(q,p.clone().add(side),k);}}
 const POSE={
  pack(task,t,dt){const D=task.duration,T0=2.2,EACH=3.4,END=T0+EACH*4,i=Math.floor((t-T0)/EACH);d.samplePose('Idle',.2);const out=ease(t,.1,1.4),up=ease(t,END+1.1,END+2.1);
   if(t<END+1.1)flat(out);else{const p=OPEN.clone();lay(V(mix(OPEN.x,HOME.stand.x+.62,up),.10*(1-up),mix(OPEN.z+H/2+.04,HOME.stand.z+.12,up)),mix(TURN,.2,up),-Math.PI/2*(1-up));void p;}bag.open=ease(t,1.4,2.1)*(1-ease(t,END+.1,END+.8));bag.pulled=ease(t,END+2,END+2.5);
   for(let q=0;q<4;q++){things[q].visible=t>T0+EACH*(q+1)&&t<END+.75;if(things[q].visible){things[q].position.copy(slot(q));things[q].rotation.y=TURN;}}
   if(i>=0&&i<4){carry(i,((t-T0)%EACH)/EACH,true);if(((t-T0)%EACH)<dt)task.n=i;task.detail=['พับชุดเก่งใส่กระเป๋า','ผ้าเช็ดตัวก็ต้องเอา','เผื่อไว้อีกชุด','พาน้องหมีไปด้วย!'][i];d.setExpression(i===3?'Love':['Perk','Happy','Fascinated'][i%3]);}
   else{actor.rotation.y+=turned(actor.rotation.y,t<T0?toCase:up>.6?.35:toCase)*Math.min(1,dt*7);const push=ease(t,END,END+.35)*(1-ease(t,END+.9,END+1.2)),joy=ease(t,END+2.6,END+3)*(1-ease(t,D-.7,D-.1));b.Spine&&(b.Spine.rotation.x+=.36*Math.max(push,ease(t,.1,.5)*(1-ease(t,1.7,2.1))));fresh();if(push)for(const [q,e]of [['L',1],['R',-1]])reach(q,OPEN.clone().add(V(e*.08,.12,.02)),push);if(t<2.1){const p=bag.g.position.clone();for(const [q,e]of [['L',1],['R',-1]])reach(q,p.add(V(e*.05,.12,-.12)),ease(t,.3,.9)*(1-ease(t,1.6,2.1)));}if(joy)reach('R',own(-.40,1.0,.12),joy);if(up>.8)reach('L',bag.handle.getWorldPosition(V()),ease(t,END+2,END+2.5));
    if(push>.9&&!task.shut){task.shut=true;sound('door');}task.detail=t<T0?'เอากระเป๋าออกมาก่อน':up>.5?'พร้อมเที่ยวแล้ว!':'ปิดกระเป๋า... แน่นนิดนึง';d.setExpression(joy>.3?'Cheer':t<T0?'Perk':'Happy');}},
  unpack(task,t,dt){const D=task.duration,T0=1.9,EACH=2.7,i=Math.floor((t-T0)/EACH),END=T0+EACH*3;d.samplePose('Idle',.2);const k=ease(t,0,1.1)*(1-ease(t,END+.8,D-.2));flat(k);bag.open=ease(t,1.1,1.8)*(1-ease(t,END+.1,END+.7));bag.pulled=0;const list=[1,2,3];things[0].visible=false;
   for(const [n,q]of list.entries()){things[q].visible=t>1.1&&t<T0+EACH*n;if(things[q].visible){things[q].position.copy(slot(q));things[q].rotation.y=TURN;}}
   if(i>=0&&i<3){carry(list[i],((t-T0)%EACH)/EACH,false);d.setExpression(i===2?'Love':'Happy');task.detail=i===2?'น้องหมีกลับบ้านแล้ว':'เก็บเข้าตู้ให้เรียบร้อย';}else{actor.rotation.y+=turned(actor.rotation.y,toCase)*Math.min(1,dt*7);const bend=ease(t,.2,.6)*(1-ease(t,1.5,1.9))+ease(t,END,END+.3)*(1-ease(t,END+.8,END+1.2));b.Spine&&(b.Spine.rotation.x+=.34*bend);fresh();for(const [q,e]of [['L',1],['R',-1]])reach(q,bag.g.position.clone().add(V(e*.08,.14,-.14)),bend);task.detail='คิดถึงบ้านจัง';d.setExpression('Happy');}},
  'bag-down'(task,t,dt){const r=rest(),k=ease(t,.2,1.1);d.samplePose('Idle',.2);from??=bag.g.position.clone();lay(from.clone().lerp(V(r.at.x,0,r.at.z),k),mix(heading,heading+turned(heading,r.at.yaw),k),.25*(1-k));bag.pulled=1-ease(t,1.2,1.7);fresh();reach('L',bag.handle.getWorldPosition(V()),1-ease(t,1.5,1.9));reach('R',bag.g.position.clone().add(V(0,H+.08,.02)),ease(t,1.5,1.9)*(1-ease(t,2.3,2.7)));d.setExpression('Happy');task.detail='วางตรงนี้นะ';},
  'bag-up'(task,t){const r=rest(),k=ease(t,.9,1.9);d.samplePose('Idle',.2);const p=V(r.at.x,0,r.at.z).lerp(beside(),k);lay(p,r.at.yaw+turned(r.at.yaw,actor.rotation.y)*k,0);heading=bag.g.rotation.y;bag.pulled=ease(t,.4,.9);fresh();reach('L',bag.handle.getWorldPosition(V()),ease(t,.2,.7));d.setExpression('Perk');task.detail='กลับบ้านกันนะ กระเป๋า';}
 };
 function update(task,dt,time){
  const p=actor.position,far=farAt(p),mineTask=POSE[task?.id]?task:null,ride=trip();shown=far;
  // On the road it is strapped behind the taxi.
  if(ride&&mine&&ride.phase!=='wait'&&ride.phase!=='done'){const c=ride.car,rack=c.localToWorld(V(0,.30,-1.47)),k=ride.phase==='in'?ease(ride.t,.2,STEP*.75):ride.phase==='off'?1-ease(ride.t,.5,STEP+.2):1;if(ride.phase==='in')from??=bag.g.position.clone();else from=null;const other=ride.phase==='in'?from:own(.33,0,-.16),q=other.clone().lerp(rack,k);q.y+=.35*Math.sin(Math.PI*k);tip=0;heading=mix(ride.phase==='in'?heading:c.rotation.y,c.rotation.y,1);lay(q,c.rotation.y+Math.PI*k);bag.open=0;bag.pulled=1-k;all.visible=true;return;}
  if(mineTask?.phase==='doing'){
   if(active!==mineTask){active=mineTask;from=null;start0.copy(p);yaw=actor.rotation.y;heading=bag.g.rotation.y;const w=innerWidth<innerHeight?1.4:1;if(/pack/.test(mineTask.id))view(V(-6.55,.55,-2.85),V(-6.55+1.05*w,.55+1.15*w,-2.85+3.5*w));if(mineTask.id==='unpack')paint(s.home.bag.packed);}
   d.root.rotation.set(0,0,0);POSE[mineTask.id](mineTask,mineTask.duration-mineTask.remaining,dt,time);all.visible=true;return;}
  if(active&&mineTask?.phase!=='exiting'){active=null;for(const o of things)o.visible=false;}
  if(mineTask?.phase==='exiting')return;from=null;
  // Something else to do: it is left where it belongs.
  if(mine&&task?.phase==='doing'&&!KEEP.test(task.id)){if(far)mine=false;else home();}
  if(!far&&!mine&&s.home.bag.packed)home();
  if(mine){all.visible=true;pull(dt,task?.phase==='walking',1);return;}
  put_(rest());all.visible=!far||!!s.home.bag.packed;
 }
 return {all,first,after,tapped,update,pack,unpack,put,get mine(){return mine;},get active(){return active;},reset(){if(active){active=null;for(const o of things)o.visible=false;bag.open=0;}}};
}
