import * as T from 'three';
import {lathe,enamel} from './furniture.js?v=look42';
import {reachHand,before} from './character-contact.js?v=look42';
import {remember} from './living-state.js?v=look42';
import {first} from './growth-state.js?v=look42';
import {createHood} from './hood-scene.js?v=look42';
import {HOMES,HOOD,PLACES,SEATS,homeOf,homeAt,inHome} from './hood-data.js?v=look42';
import {callPlan,DOING,LINES,asleep,visited,timesSeen,wantsCall} from './hood-state.js?v=look42';
// Going to see a neighbour: a knock, a hello, a look round, a seat and something hot, the thing they like best, goodbye.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function setupHood(s,d,house,actor,{start,say,menu,getTask,followTrip,invite,stay=()=>false}){
 const scene=createHood(house),plan=callPlan();let call=null,active=null,checked=-1,greeted=-99;
 const mug=(()=>{const g=new T.Group(),m=enamel('#e79a86'),o=new T.Mesh(lathe([[0,0],[.045,0],[.055,.012],[.057,.1],[.05,.1],[.047,.02],[0,.018]],28),m),h=new T.Mesh(new T.TorusGeometry(.03,.009,10,22),m),c=new T.Mesh(new T.CircleGeometry(.05,24),new T.MeshStandardMaterial({color:'#8a5b38',roughness:.35}));h.position.set(.066,.052,0);c.rotation.x=-Math.PI/2;c.position.y=.088;o.castShadow=true;g.add(o,h,c);g.visible=false;house.world.add(g);return g;})();
 const needles=(()=>{const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#f1dfbf',roughness:.5}),y=new T.MeshStandardMaterial({color:'#d98a94',roughness:1,side:T.DoubleSide});for(const e of [-1,1]){const o=new T.Mesh(new T.CylinderGeometry(.006,.004,.26,8),m);o.position.set(e*.03,.03,0);o.rotation.z=e*1.0;g.add(o);}const w=new T.Mesh(new T.PlaneGeometry(.13,.17),y);w.position.y=-.06;g.add(w);g.visible=false;house.world.add(g);return g;})();
 const brush=(()=>{const g=new T.Group(),h=new T.Mesh(new T.CylinderGeometry(.007,.009,.20,10),new T.MeshStandardMaterial({color:'#d9764f',roughness:.6})),t=new T.Mesh(new T.ConeGeometry(.014,.045,12),new T.MeshStandardMaterial({color:'#5f93c3',roughness:.9}));h.position.y=.08;t.position.y=-.04;t.rotation.x=Math.PI;g.add(h,t);g.visible=false;house.world.add(g);return g;})();
 const away=()=>{for(const o of [mug,needles,brush])o.visible=false;};
 function leave(){if(!call)return;const f=scene.byId(call.id);f.host=null;f.what='';f.up=0;scene.homes[call.id].held=false;scene.rise(f);f.v.sit(0);call=null;away();}
 // One part of the visit after another. The one who lives there is told where to be; she waits for them.
 function step(id,i,manual,reason=''){
  const p=plan[i],h=homeOf(id),place=PLACES[p.id],spot=inHome(h,place.her),them=inHome(h,place.them),look={step:inHome(h,[HOOD.door,0]),hello:{x:them.x,z:them.z+.75},look:inHome(h,[-.1,4]),sit:inHome(h,[-.18,5]),own:inHome(h,[.62,5]),bye:{x:them.x,z:them.z+.75}}[p.id];
  return start({id:'hood-'+p.id,home:id,name:'บ้าน'+h.name,action:p.id==='step'&&i===0?`ไปเยี่ยม${h.name}`:p.id==='own'?h.own:DOING[p.id],anchor:spot,look,mode:'Idle',emotion:'Happy',duration:p.seconds,reason,effects:{joy:p.id==='bye'?1:4,social:p.id==='sit'?14:5,food:p.id==='sit'?6:0,energy:p.id==='sit'?3:0},
   validate:()=>!asleep(id,s.minute)||!!call,
   onBegin(){if(call?.id!==id)leave();call??={id,idle:0,manual};call.idle=0;},
   complete(){if(p.id==='bye'){const n=visited(s,id);first(s,'friend-'+id,`รู้จักกับ${h.name}`);remember(s,'friend',n===1?`ไปบ้าน${h.name}ครั้งแรก ได้${h.own}`:`ไปเยี่ยม${h.name} ได้${h.own}`,id);s.home.hood.outDay=s.day;leave();}return true;},
   message:p.id==='bye'?`สนุกจัง ไว้มาหา${h.name}อีกนะ ♡`:'',next:()=>i+1<plan.length&&step(id,i+1,manual)},manual);}
 function visit(id,manual=true,reason=''){const h=homeOf(id),f=scene.byId(id);if(asleep(id,s.minute)&&!f.call){if(manual)say(`${h.name}หลับแล้ว ไว้พรุ่งนี้ค่อยมานะ`);return false;}if(f.call){if(manual)say(`${h.name}อยู่บ้านเราแล้วไง`);return false;}
  const ok=step(id,0,manual,reason);if(ok&&manual)followTrip();return ok;}
 // Asking them over: they walk to her door by themselves.
 function ask(id){const h=homeOf(id);menu('บ้าน'+h.name,[{label:'ไปเยี่ยม',run:()=>visit(id)},{label:'ชวนมาบ้าน',run:()=>bring(id)},{label:'ชวนมานอนค้าง',run:()=>stay(id)}]);}
 function bring(id){const h=homeOf(id);if(asleep(id,s.minute)){say(`${h.name}หลับแล้ว ไว้พรุ่งนี้ค่อยชวนนะ`);return false;}
  return start({id:'repair-call',name:h.name,action:`โทรชวน${h.name}`,inPlace:true,anchor:{...s.position},look:{x:s.position.x+.35,z:s.position.z+2},mode:'Idle',emotion:'',duration:5,onBegin(){say(`ฮัลโหล ${h.name} มาเล่นบ้านเราไหม`);},complete:()=>invite(id),message:`${h.name}บอกว่าเดี๋ยวเดินมานะ`},true);}
 const tapped=a=>{if(!a.startsWith('hood-'))return false;ask(a.slice(5));return true;};
 const auto=()=>{if(!s.autoLife)return false;const now=Math.floor((s.day*1440+s.minute)/40);if(now===checked)return false;checked=now;const id=wantsCall(s);return !!id&&visit(id,false,`ไปเยี่ยม${homeOf(id).name}ดีกว่า`);};
 // ---- them, while she is there
 const nearly=(f,x,z,dt)=>f.w.face(x,z,dt);
 function hosting(f,dt,time){
  const {w,v,h}=f,task=getTask(),id=call.step,place=PLACES[id]??PLACES.hello,to=inHome(h,place.them),t=call.t,on=task?.phase==='doing'&&task.home===h.id;
  if(id!==f.at){f.at=id;f.up=0;if(id!=='sit')scene.rise(f);}
  scene.send(f,to);if(w.step(dt,time)){call.here=0;return;}call.here=Math.min(1,call.here+dt*1.6);const k=call.here,says=call.talk;
  if(id==='sit'){f.up=Math.min(1,f.up+dt*.9);const a=f.up*(on&&task.remaining<1?Math.max(0,task.remaining):1);scene.sitting(f,SEATS.them,a,dt);const sip=ease(Math.sin(t*.5+1.4),.8,.96)*(says?0:1);f.cup.visible=a>.85;if(a>.85)scene.hold(f,sip);v.head.rotation.y=says||call.reply?-.5:-.12;w.talk(time,says);return;}
  if(id==='own'){nearly(f,h.x+place.them[0],HOOD.z+4,dt);scene.busy(f,time,k);v.head.rotation.y=says||t%7<2.4?-.45:0;if(f.h.id==='rin')w.talk(time,t%6<4.4);else w.talk(time,says);return;}
  if(id==='look'){const side=Math.floor(t/3.2)%3,to2=[[h.x-1.5,HOOD.z-1.4],[h.x+.4,HOOD.z+4],[h.x+1.9,HOOD.z+.8]][side];nearly(f,...to2,dt);v.g.updateMatrixWorld(true);w.reach(side===0?0:1,v.g.localToWorld(V(side===0?-.22:.22,.80+.02*Math.sin(t*5),.52)),k*ease(Math.sin((t%3.2)/3.2*Math.PI),.1,.5));w.talk(time,says);return;}
  nearly(f,actor.position.x,actor.position.z+(id==='step'?0:.75),dt);w.talk(time,says);if(id==='hello'||id==='bye'){if(t%5<2.8)w.wave(time,k*ease(t,.1,.6));}else if(id==='step')v.head.rotation.x=-.05;
 }
 // ---- and she herself
 let from=V(),yaw0=0,stood=[],sat=[];
 function enter(task){active=task;from.copy(actor.position);yaw0=actor.rotation.y;d.samplePose('Idle',.2);stood=Object.values(d.bones).map(o=>[o,o.position.clone(),o.quaternion.clone()]);if(task.id==='hood-sit'){d.samplePose('Sit_Test',.65);sat=stood.map(([o])=>[o,o.position.clone(),o.quaternion.clone()]);}call.said=false;call.here=0;call.t=0;}
 const hand=(side,x,y,z,k=1)=>{const h=d.bones['Hand_'+side].getWorldPosition(V());reachHand(d,actor,side,h.lerp(before(d,actor,x,y,z),k));};
 function update(task,dt,time){
  const at=task?.id?.startsWith('hood-')?task:null;
  if(call){call.idle=at&&at.home===call.id?0:call.idle+dt;if(call.idle>1.2)leave();}
  if(call){call.step=at?.phase==='walking'?at.id.slice(5):at?.id.slice(5)??call.step??'step';const f=scene.byId(call.id);f.host=hosting;scene.homes[call.id].held=['step','hello','bye'].includes(call.step)&&(call.here>.3||call.step!=='step');}
  else if(at?.phase==='walking'){const h=homeOf(at.home),p=actor.position;if(Math.hypot(p.x-h.x,p.z-HOOD.z)<6)call={id:at.home,idle:0,here:0,t:0,step:'step'};}
  if(!at||at.phase!=='doing'||!call){if(active){active=null;away();}}
  else{
   if(active!==at)enter(at);const f=scene.byId(call.id),id=at.id.slice(5),h=homeOf(call.id);
   // she waits until they have got there
   if(call.here<.5&&at.remaining<at.duration-(id==='step'?2.6:.9))at.remaining=Math.min(at.duration,at.remaining+dt);
   const t=at.duration-at.remaining,left=at.remaining,on=ease(t,.1,.8)*ease(left,.05,.8),L=LINES[h.id],b=d.bones;call.t=t;
   const first2=id==='sit'?t>3&&t<7:id==='own'?t>1.2&&t<4.6:id==='step'?false:t>.7&&t<4,again=id==='sit'&&t>13&&t<17;call.talk=(first2||again)&&call.here>.5;call.reply=id==='sit'&&(t>8&&t<12||t>18&&t<21.5);
   if(call.talk){const k=again?2:1;if(call.said!==k){call.said=k;const line=id==='sit'?L.sit[k-1]:L[id];if(line)say(`${h.name}: ${line}`);}}
   if(id==='sit'){const a=ease(t,.3,1.6)*ease(left,.2,1.4);d.samplePose('Idle',.2);stood.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,sat[i][1],a);o.quaternion.slerpQuaternions(q,sat[i][2],a);});actor.position.lerpVectors(from,V(h.x+SEATS.her,.45,HOOD.z+SEATS.z),a);actor.rotation.set(0,yaw0+turned(yaw0,.14)*a,0);d.model.updateWorldMatrix(true,true);
    const sip=ease(Math.sin(t*.55-1),.72,.95)*(call.reply||call.talk?0:1),cup=ease(t,2,2.8)*ease(left,1.6,2.4);mug.visible=cup>.05;mug.scale.setScalar(Math.max(.05,cup));if(mug.visible){mug.position.copy(actor.localToWorld(V(0,.385+.13*sip,.39-.03*sip)));mug.rotation.set(-.5*sip,actor.rotation.y+Math.PI,0,'YXZ');for(const [side,x]of [['L',.062],['R',-.062]])reachHand(d,actor,side,mug.position.clone().add(V(x,.05,0).applyAxisAngle(V(0,1,0),actor.rotation.y)));}
    b.Head.rotation.y+=(call.talk||call.reply?.42:.12)*a;b.Head.rotation.x+=-.06*sip+.03*Math.sin(t*1.1);d.setExpression(sip>.5?'Shy':call.reply?(t%2<1?'Laugh':'Happy'):call.talk?'Perk':t%11<7?'Happy':'Love');at.detail=call.reply?'คุยกันหัวเราะคิกคัก':call.talk?`ฟัง${h.name}เล่า`:'จิบชาอุ่น ๆ';}
   else{d.samplePose('Idle',.2);d.model.updateWorldMatrix(true,true);
    if(id==='step'){const knock=ease(t,.2,.6)*(1-ease(t,1.7,2.1)),wave=ease(t,2.7,3.2)*ease(left,.1,.5);if(knock>.02)hand('R',-.10,.72,.42+.05*Math.abs(Math.sin(t*9)),knock);if(wave>.02)hand('R',-.42-.06*Math.sin(t*9),.80,.20,wave);if(t<.2&&!call.knocked){call.knocked=true;say('ก๊อก ๆ มีใครอยู่ไหมเอ่ย');}d.setExpression(call.here>.5&&t>2.6?'Cheer':'Wide');at.detail='ยืนรอหน้าประตู';}
    else if(id==='hello'||id==='bye'){hand('R',-.42-.06*Math.sin(t*9),.80,.20,on*(id==='bye'||t<3.4?1:Math.max(0,1-(t-3.4)*2)));d.setExpression(id==='bye'?(t<3?'Happy':'Love'):t<3?'Cheer':'Happy');at.detail=id==='bye'?'โบกมือลา':'ทักทายกัน';}
    else if(id==='look'){const side=Math.floor(t/3.2)%3,yaw=[-2.2,.1,1.25][side],want=turned(actor.rotation.y,yaw);actor.rotation.y+=want*(1-Math.exp(-dt*3.4));if(left<.8)actor.rotation.y+=turned(actor.rotation.y,0)*(1-Math.exp(-dt*6));for(const [e,x]of [['L',1],['R',-1]])hand(e,x*.09,.42,.34,on);b.Head.rotation.x-=.06*on;d.setExpression(['Fascinated','Wide','Love'][side]);at.detail='มองดูรอบบ้าน';}
    else if(id==='own'){scene.homes[h.id].playing=call.here>.5;const turn=(call.talk||t%7<2.4?.42:0)*on;b.Head.rotation.y+=turn;b.Head.rotation.x+=.10*on;const kind=h.id;
     if(kind==='yaifai'){needles.visible=on>.4;for(const [e,x]of [['L',1],['R',-1]])hand(e,x*(.075+.012*Math.sin(t*6+x)),.50+.018*Math.sin(t*6+x*2),.36,on);needles.position.copy(actor.localToWorld(V(0,.52,.42)));needles.rotation.set(0,actor.rotation.y,.06*Math.sin(t*6));}
     else if(kind==='phukan'){const x=-.12+.09*Math.sin(t*1.9),z=.42+.04*Math.sin(t*3.1);hand('R',x,.60,z,on);hand('L',.15,.50,.34,on);brush.visible=on>.4;brush.position.copy(actor.localToWorld(V(x,.60,z+.045)));brush.rotation.set(.35,actor.rotation.y,.25*Math.sin(t*1.9),'YXZ');}
     else if(kind==='keng'){const c=Math.abs(Math.sin(t*6));for(const [e,x]of [['L',1],['R',-1]])hand(e,x*(.04+.11*c),.56,.36,on);actor.position.y=.03*Math.abs(Math.sin(t*6))*on;}
     else if(kind==='rin'){for(const [e,x]of [['L',1],['R',-1]])hand(e,x*.11,.50+.02*Math.sin(t*2.4),.32,on);d.root.rotation.z=.05*Math.sin(t*2.4)*on;}
     else for(const [e,x]of [['L',1],['R',-1]])hand(e,x*.10,.56+.03*Math.sin(t*1.8+x),.40,on);
     d.setExpression(kind==='rin'?(t%6<4.4?'Talk':'Love'):kind==='keng'?(t%4<2.4?'Laugh':'Cheer'):t%9<4?'Fascinated':t%9<7?'Happy':'Love');at.detail=h.own;}}
  }
  scene.update(s,dt,time);
  // somebody out on the lane says hello when she goes by
  if(!call&&time-greeted>45&&(!task||task.phase==='walking'||task.id==='bike'))for(const f of scene.folk){const p=f.v.g.position,l=Math.hypot(p.x-actor.position.x,p.z-actor.position.z);if(l<2.8&&!f.call&&f.what!=='sleep'&&!homeAt(p)){greeted=time;f.hi=time+3;say(`${f.h.name}: ${LINES[f.h.id].meet}`);break;}}
  for(const f of scene.folk)if(f.hi>time){f.w.wave(time);f.w.face(actor.position.x,actor.position.z,dt);f.w.talk(time);}
 }
 return {scene,visit,ask,bring,tapped,auto,update,get id(){return call?.id??'';},reset(){active=null;away();d.root.rotation.z=0;},known:()=>HOMES.filter(h=>timesSeen(s,h.id)).map(h=>({...h,times:timesSeen(s,h.id)}))};
}
