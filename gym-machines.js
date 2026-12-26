import * as T from 'three';
import {slab,contactShade} from './bedroom.js?v=look40';
import {add,pipe,cushion,enamel,steel} from './furniture.js?v=look40';
import {SPOTS} from './house-layout.js?v=look40';
import {bake} from './rooms.js?v=look40';
// Four machines, made to her size: rings to hang from, one for her legs, one for her waist and one for her arms.
// Each stands just behind the place where she stops in front of it, and looks the same way she does.
export const SEAT=.40;
const MACHINES={rings:{back:.62},legs:{back:.72},waist:{back:.72},arms:{back:.72}},RING={x:.52,y:1.13,z:.22},BAR=2.02;
export function furnishMachines(world){
 const frame=enamel('#efe9dd'),dark=enamel('#4a4d50'),chrome=steel(),pad=c=>new T.MeshStandardMaterial({color:c,roughness:.75}),plates=['#e6c56f','#d98f8a','#9fb7a0','#8fb0bd'].map(c=>enamel(c));
 const all=new T.Group();all.name='Machines';world.add(all);
 const place=id=>{const g=new T.Group(),p=SPOTS[id].anchor;g.name='Machine_'+id;g.position.set(p.x,.04,p.z-MACHINES[id].back);all.add(g);return g;},moving=(parent,name)=>{const g=new T.Group();g.name=name;g.userData.moves=true;parent.add(g);return g;};
 // A stack of plates on two rods; `lift` says how high the ones in use have gone.
 const stack=(g,x,z,n,used)=>{for(const s of [-1,1])add(g,new T.CylinderGeometry(.011,.011,.92,10),chrome,x+s*.055,.5,z);add(g,slab(.22,.04,.2,.012),frame,x,.97,z);add(g,slab(.24,.05,.24,.012),dark,x,.025,z);const up=moving(g,'stack');for(let i=0;i<n;i++)add(i>=n-used?up:g,slab(.17,.036,.13,.008),plates[i%4],x,.075+i*.041,z);bake(up);return up;};
 const chair=(g,colour)=>{add(g,cushion(.46,.09,.42,{puff:.3,seed:31}),pad(colour),0,SEAT-.045,.0);add(g,slab(.42,.03,.38,.01),dark,0,SEAT-.1,0);const back=add(g,cushion(.40,.44,.08,{puff:.3,seed:32}),pad(colour),0,SEAT+.27,-.27);back.rotation.x=-.12;add(g,slab(.07,SEAT+.42,.05,.012),frame,0,(SEAT+.42)/2,-.33);add(g,slab(.09,SEAT-.1,.09,.014),frame,0,(SEAT-.1)/2,0);add(g,slab(.1,.05,.8,.014),frame,0,.027,-.02);};
 const rings=place('rings'),legs=place('legs'),waist=place('waist'),arms=place('arms'),part={};
 {const g=rings;contactShade(g,1.9,.7,0,0,.4,.004);for(const s of [-1,1]){add(g,slab(.075,BAR,.075,.018),frame,s*.84,BAR/2,0);add(g,slab(.1,.05,.72,.016),dark,s*.84,.027,0);for(const e of [-1,1])add(g,pipe([[s*.84,.04,e*.3],[s*.84,.34,e*.03]],.018),frame);}
  add(g,new T.CylinderGeometry(.024,.024,1.72,16),chrome,0,BAR-.02,0).rotation.z=Math.PI/2;
  part.rings=[-1,1].map(s=>{const o=moving(g,'ring');o.position.set(s*RING.x,BAR-.02,0);const strap=add(o,slab(.034,BAR-.02-RING.y-.09,.008,.003),pad('#c98f86'),0,-(BAR-.02-RING.y-.09)/2,0);strap.castShadow=true;add(o,new T.TorusGeometry(.03,.012,8,20),chrome,0,0,0).rotation.y=Math.PI/2;add(o,new T.TorusGeometry(.092,.016,12,34),pad('#cfa27a'),0,-(BAR-.02-RING.y),0);return bake(o);});bake(g);}
 {const g=legs;contactShade(g,1.1,1.1,0,0,.5,.004);chair(g,'#a9bfa0');add(g,slab(.42,.045,.07,.012),frame,.25,.03,-.3);part.legStack=stack(g,.46,-.3,8,4);for(const s of [-1,1])add(g,pipe([[s*.2,SEAT-.12,-.05],[s*.29,SEAT-.06,-.05],[s*.3,SEAT+.09,-.02],[s*.3,SEAT+.1,.1]],.015),chrome);
  part.lever=moving(g,'lever');part.lever.position.set(0,SEAT-.13,.2);part.bar=add(part.lever,slab(.05,1,.03,.008),frame,0,-.5,0);part.roller=moving(g,'roller');add(part.roller,new T.CapsuleGeometry(.05,.42,8,18),pad('#d98f8a')).rotation.z=Math.PI/2;bake(g);}
 {const g=waist;contactShade(g,1.1,.95,0,0,.5,.004);add(g,slab(.84,.05,.62,.03),dark,0,.027,0);part.disc=moving(g,'disc');add(part.disc,new T.CylinderGeometry(.27,.28,.04,44),frame,0,.075,0);for(const s of [-1,1])add(part.disc,slab(.13,.012,.24,.008),pad('#8fb0bd'),s*.1,.097,.02);bake(part.disc);
  for(const s of [-1,1]){add(g,pipe([[s*.38,.04,-.25],[s*.5,.3,-.25],[s*.53,.5,-.2],[s*.52,.6,-.02],[s*.5,.6,.16]],.021),frame);add(g,new T.CapsuleGeometry(.029,.13,6,16),pad('#e6c56f'),s*.5,.6,.13).rotation.x=Math.PI/2;}add(g,pipe([[-.52,.45,-.22],[-.3,.5,-.31],[.3,.5,-.31],[.52,.45,-.22]],.016),chrome);bake(g);}
 {const g=arms;contactShade(g,1.6,1.0,0,-.05,.5,.004);chair(g,'#d98f8a');add(g,slab(1.36,.05,.09,.014),dark,0,.027,-.3);add(g,slab(1.4,.07,.08,.016),frame,0,1.72,-.3);part.armStacks=[];part.cables=[];part.grips=[];
  for(const s of [-1,1]){add(g,slab(.06,1.72,.07,.014),frame,s*.7,.86,-.3);part.armStacks.push(stack(g,s*.56,-.3,7,4));add(g,pipe([[s*.64,1.72,-.3],[s*.62,1.76,-.1],[s*.6,1.72,.1]],.02),frame);const wheel=add(g,new T.CylinderGeometry(.045,.045,.025,20),dark,s*.6,1.7,.12);wheel.rotation.z=Math.PI/2;
   const cable=add(g,new T.CylinderGeometry(.006,.006,1,6),dark);cable.userData.moves=true;part.cables.push(cable);const grip=moving(g,'grip');add(grip,new T.CapsuleGeometry(.021,.13,6,14),pad('#4a4d50')).rotation.z=Math.PI/2;part.grips.push(grip);}bake(g);}
 const up=new T.Vector3(0,1,0),v=new T.Vector3(),a=new T.Vector3(),q=new T.Quaternion();
 // where the pads are, by where her feet are, in the frame of the machine
 function lever(at){part.roller.position.copy(at);v.copy(at).sub(part.lever.position);part.lever.rotation.x=Math.atan2(-v.z,-v.y);part.bar.scale.y=v.length();part.bar.position.y=-v.length()/2;}
 function grip(i,at){part.grips[i].position.copy(at);a.set((i?1:-1)*.6,1.67,.14);v.copy(at).sub(a);part.cables[i].position.copy(a).addScaledVector(v,.5);part.cables[i].scale.y=v.length();part.cables[i].quaternion.copy(q.setFromUnitVectors(up,v.normalize()));}
 const lift=(o,k)=>{o.position.y=.2*k;};
 function rest(){for(const o of part.rings)o.rotation.set(0,0,0);part.disc.rotation.y=0;lever(a.set(0,.14,.25).clone());lift(part.legStack,0);part.armStacks.forEach(o=>lift(o,0));for(const i of [0,1])grip(i,new T.Vector3((i?1:-1)*.58,1.36,.16));}rest();
 return {groups:{rings,legs,waist,arms},part,lever,grip,lift,rest,sizes:{rings:[1.46,2.05,.6,0],legs:[1.0,.98,.95,.05],waist:[1.15,.72,.75,0],arms:[1.5,1.78,.9,0]}};
}
// What she does on each of them. `h` is what play-moves knows of her body.
export function onMachine(id,{task,t,d,actor,house,active,startYaw,side,face,wave,beat,reachHand}){
 const {groups,part,lever,grip,lift}=house.wings.machines,g=groups[id],b=d.bones,S=T.MathUtils.smoothstep,left=task.remaining,at=S(t,.15,1.0)*S(left,.15,1.0),go=S(t,1.1,1.9)*S(left,1.1,1.9),V=(x,y,z)=>new T.Vector3(x,y,z);
 if(!active.phase0)active.phase0={x:actor.position.x,z:actor.position.z};
 const seated=id==='legs'||id==='arms',floor=g.position.y,to={rings:[0,-.20,0],legs:[0,.02,SEAT-.10],waist:[0,-.01,.095],arms:[0,.02,SEAT-.10]}[id],hop=.1*Math.sin(Math.PI*at);
 actor.position.set(T.MathUtils.lerp(active.phase0.x,g.position.x+to[0],at),(floor+to[2])*S(at,.2,.9)+hop,T.MathUtils.lerp(active.phase0.z,g.position.z+to[1],at));
 actor.rotation.y=startYaw+Math.atan2(Math.sin(-startYaw),Math.cos(-startYaw))*S(at,0,.8);
 const hands=(place,k=1)=>{d.model.updateWorldMatrix(true,true);for(const s of ['L','R']){const from=b['Hand_'+s].getWorldPosition(V());reachHand(d,actor,s,from.lerp(place(s),k));}d.model.updateWorldMatrix(true,true);},here=(x,y,z)=>g.localToWorld(V(x,y,z));
 if(seated)for(const s of ['L','R'])b['Leg_'+s].rotation.x+=.62*at;
 if(id==='rings'){
  const late=t>task.duration*.55,pull=late?.35+.1*wave(t,.6):S(beat(t,.42),.1,.9),swing=.13*wave(t,.6)*(late?1:.35)*go,rise=(.17+.20*pull)*go;
  actor.position.y+=rise;actor.position.z+=swing*.9;d.root.rotation.x=-swing*.55;
  for(const o of part.rings)o.rotation.x=-swing*.5;
  for(const s of ['L','R']){const w=late?(.55+.5*beat(t,.6)):.18+.16*wave(t,.84)*side(s);b['Leg_'+s].rotation.x-=w*go;b['Shin_'+s].rotation.x+=w*.9*go;}
  g.updateWorldMatrix(true,true);const hold=S(t,.8,1.3)*S(left,.8,1.3);for(const o of part.rings)o.rotation.x+=-.12*hold;g.updateWorldMatrix(true,true);
  hands(s=>part.rings[s==='L'?1:0].localToWorld(V(0,-(BAR-.02-RING.y)-.085,.01)),hold);
  face(late?'Laugh':pull>.7?'Wide':'Perk');task.detail=late?'แกว่งขา ห้อยตัวเล่น':'โหนห่วง ดึงตัวขึ้น ฮึบ!';}
 if(id==='legs'){
  const k=S(beat(t-1.9,.42),.08,.92)*go;for(const s of ['L','R']){b['Leg_'+s].rotation.x-=.74*k;b['Shin_'+s].rotation.x-=.05*k;}
  d.root.rotation.x=-.05*k*go;hands(s=>here(side(s)*.31,SEAT+.13,.1),at);
  const feet=['L','R'].map(s=>g.worldToLocal(b['Foot_'+s].getWorldPosition(V()))),mid=feet[0].add(feet[1]).multiplyScalar(.5);mid.x=0;mid.y+=.04+.10*k;mid.z+=.17-.04*k;lever(V(0,.14,.25).lerp(mid,S(at,.8,1)));lift(part.legStack,k);
  face(k>.75?'Wide':t%8<5?'Happy':'Perk');task.detail='เตะขาขึ้น ฮึบ นับได้ '+Math.max(1,Math.floor((t-1.9)*.42+1))+' ครั้ง';}
 if(id==='waist'){
  const w=wave(t,.48)*go;d.root.rotation.y=.62*w;part.disc.rotation.y=.62*w;b.Head.rotation.y-=.62*w;b.Head.rotation.z+=.05*w;for(const s of ['L','R'])b['Shin_'+s].rotation.x+=.10*go;d.root.position.y=-.012*go+.014*Math.abs(w);
  hands(s=>here(side(s)*.5,.64,.13),S(at,.6,1));face(t%6<4?'Happy':'Laugh');task.detail='บิดเอวซ้าย บิดเอวขวา';}
 if(id==='arms'){
  const k=S(beat(t-1.9,.42),.08,.92)*go,hold=S(t,.9,1.5)*S(left,.7,1.3);d.root.rotation.x=.06*k;const spot=s=>here(side(s)*(.55-.10*k),1.33-.50*k,.26+.08*k);
  hands(spot,hold);for(const [i,s]of [[0,'R'],[1,'L']]){const h=g.worldToLocal(b['Hand_'+s].getWorldPosition(V()));grip(i,V((i?1:-1)*.58,1.36,.16).lerp(h.add(V(0,.0,.035)),hold));}part.armStacks.forEach(o=>lift(o,k));
  face(k>.75?'Wide':t%8<5?'Happy':'Perk');task.detail='ดึงลง ปล่อยขึ้น แขนแข็งแรง';}
 d.model.updateWorldMatrix(true,true);
}
