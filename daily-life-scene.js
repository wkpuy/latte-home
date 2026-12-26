import {propExit,plantFoot,reachHand,before} from './character-contact.js?v=look40';
import {FISHING_POND,BITE,pondEdge} from './pond-layout.js?v=look40';
import * as T from 'three';
import {slab,woodMat,contactShade} from './bedroom.js?v=look40';
import {surface as made,water as waterSurface,roll} from './surfaces.js?v=look40';
import {blades,swaying} from './scenery.js?v=look40';
import {leg,glaze,cushion} from './furniture.js?v=look40';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {feeling,MEALS} from './daily-life-state.js?v=look40';
import {dish,usedPlate,makeSteam} from './food.js?v=look40';
export const DINING={x:1.25,z:.85},SEAT={y:.45,z:.77,plate:-.20},POND=FISHING_POND.anchor;
export function createDailyScene(d,house,actor,say=()=>{}){
 const world=house.world,targets=[];const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.8});
 const wood=woodMat('#b08259'),cream=glaze('#f4eee0'),water=mat('#82bfcb'),pink=mat('#e4a4b6');
 function mesh(g,m,parent,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const box=(w,h,l,m,p,x=0,y=0,z=0)=>mesh(slab(w,h,l,Math.min(.022,Math.min(w,h,l)*.3),2),m,p,x,y,z);
 const ball=(x,y,z,m,p,a=0,b=0,c=0)=>{const o=mesh(new T.SphereGeometry(1,20,12),m,p,a,b,c);o.scale.set(x,y,z);return o;};
 const dining=new T.Group();dining.name='DiningTable';dining.userData.daily='dining';world.add(dining);targets.push(dining);dining.position.set(1.25,0,1.65);
 box(1,.05,1.1,wood,dining,0,.715,0);for(const z of [-.42,.42])box(.78,.075,.025,wood,dining,0,.655,z);for(const x of [-.40,.40]){box(.025,.075,.82,wood,dining,x,.655,0);for(const z of [-.43,.43])mesh(leg(.69,.034,.021),wood,dining,x,.345,z);}{const top=contactShade(dining,1.35,1.45,0,0,.42);}
 // Latte from her own world is short with a big head: her chair stands back and she sits up on it, chin above the plate.
 const chairStart=dining.children.length;box(.52,.045,.5,wood,dining,0,.372,-.8);for(const [y,h]of [[.86,.09],[.70,.05]])box(.50,h,.028,wood,dining,0,y,-1.035);for(const x of [-.235,.235])box(.036,.56,.036,wood,dining,x,.63,-1.035);for(const x of [-.12,0,.12])box(.024,.33,.018,wood,dining,x,.55,-1.035);mesh(cushion(.46,.09,.44,{puff:.5,seed:41}),new T.MeshStandardMaterial({color:'#93a483',roughness:1}),dining,0,.425,-.8);for(const x of [-.215,.215])for(const z of [-1.01,-.6])mesh(leg(.36,.025,.018),wood,dining,x,.18,z);
 const footrest=box(.62,.055,.26,wood,dining,0,.3125,-.50);footrest.name='DiningFootrest';if(d.look){footrest.visible=false;for(const o of dining.children.slice(chairStart))o.position.z-=.25;}
 // The dish itself moves between her hands and the table: there is one of it.
 const plate=new T.Group();plate.name='MealPlate';plate.position.set(0,.7405,d.look?SEAT.plate:-.31);dining.add(plate);plate.visible=false;
 const used=usedPlate();function serve(place,what){if(place.children[0]===what)return;place.clear();if(what)place.add(what);}
 const heat=makeSteam(6);heat.position.set(0,.80,plate.position.z);dining.add(heat);heat.visible=false;
 const pond=new T.Group();pond.name='FishingPond';pond.userData.daily='fish';world.add(pond);targets.push(pond);pond.position.set(FISHING_POND.x,0,FISHING_POND.z);
 // Continue the town lawn eastward without overlapping its existing ground.
 house.unseen(box(7.4,.22,6.4,wood,world,12.2,-.17,15.1));house.garden.bare.push((x,z)=>Math.hypot((x-FISHING_POND.x)/3.3,(z-FISHING_POND.z)/2.35)<1,(x,z)=>x>8&&x<9.5&&Math.abs(z-15.3)<.5);
 const count=96,edgePoints=[];for(let i=0;i<count;i++){const a=i/count*Math.PI*2,r=pondEdge(a);edgePoints.push(new T.Vector2(Math.cos(a)*FISHING_POND.rx*r,-Math.sin(a)*FISHING_POND.rz*r));}
 const shape=new T.Shape(edgePoints),waterMat=waterSurface('#3f5f50',{opacity:.9});const surface=mesh(new T.ShapeGeometry(shape),waterMat,pond,0,-.015,0);surface.rotation.x=-Math.PI/2;surface.name='PondWater';surface.castShadow=false;
 function bankRing(inner,outer,low,high,color){const positions=[],indices=[];for(let i=0;i<count;i++){const p=edgePoints[i];positions.push(p.x*inner,low,-p.y*inner,p.x*outer,high,-p.y*outer);}for(let i=0;i<count;i++){const a=i*2,b=((i+1)%count)*2;indices.push(a,b,a+1,b,b+1,a+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();color.side=T.DoubleSide;mesh(g,color,pond).castShadow=false;}
 bankRing(.985,1.09,-.045,.07,made('soil','#7d6a4e',{share:false,axis:'x'}));bankRing(1.09,1.27,.07,-.06,house.garden.verge=made('grass','#7c9d48',{share:false,ground:true,axis:'x'}));
 // Untrimmed reed patches and occasional rocks, leaving the west fishing bank clear.
 {const r=roll(211),reeds=[],heads=[],rocks=[];for(let i=0;i<54;i++){const a=i*.71+r()*.3;if(Math.cos(a)<-.72)continue;const e=pondEdge(a),k=1.03+r()*.12,x=Math.cos(a)*FISHING_POND.rx*e*k,z=Math.sin(a)*FISHING_POND.rz*e*k,h=.34+r()*.4,g=blades(7,h,.017,300+i,{lean:.32,spread:.06,dark:.5});g.translate(x,-.02,z);reeds.push(g);
   if(i%4===0){const s=new T.CapsuleGeometry(.017,.085,4,8);s.translate(x,h*1.12,z);heads.push(s);const t=new T.CylinderGeometry(.004,.005,h*1.12,5);t.translate(x,h*.56,z);heads.push(t);}
   if(i%3===0){const g=new T.IcosahedronGeometry(.09+r()*.11,3),p=g.attributes.position,s=i*1.7;for(let k=0;k<p.count;k++){const n=1+.16*Math.sin(p.getX(k)*23+s)*Math.cos(p.getZ(k)*19+s)+.09*Math.sin(p.getY(k)*37+s);p.setXYZ(k,p.getX(k)*n*1.25,p.getY(k)*n*.68,p.getZ(k)*n);}g.computeVertexNormals();g.rotateY(r()*6);g.translate(x*.97+.1*r(),.03,z*.97);rocks.push(g);}}
  const reed=mesh(mergeGeometries(reeds),swaying('#7f9a4d',.6),pond);reed.name='Reeds';reed.castShadow=true;mesh(mergeGeometries(heads.map(g=>g.toNonIndexed())),mat('#6b4a2e'),pond);mesh(mergeGeometries(rocks),made('stone','#8f8b82',{scale:1.6,bump:1.5}),pond);
  // lily pads, each with the notch it folds from
  const pads=[];for(const [x,z,s]of [[1.5,.6,.2],[1.85,.35,.15],[1.7,.95,.13],[-.4,-1.15,.17],[-.05,-1.3,.13]]){const g=new T.CircleGeometry(s,28,.25,Math.PI*2-.5);g.rotateX(-Math.PI/2);g.rotateY(x*3);g.translate(x,-.004,z);pads.push(g);}const pad=mesh(mergeGeometries(pads),new T.MeshStandardMaterial({color:'#5f8745',roughness:.45,side:T.DoubleSide}),pond);pad.castShadow=false;pad.renderOrder=2;}
 house.garden.trees.push({x:9.1,z:12.6,size:1.15,seed:61},{x:15,z:13,size:1.4,seed:62},{x:15.1,z:17.8,size:1.25,seed:63});
 // A short timber fishing platform on the near bank.
 for(let i=0;i<6;i++)box(.19,.08,.85,wood,world,8.22+i*.20,.025,15.3);for(const z of [14.96,15.64])box(.09,.35,.09,wood,world,9.20,-.09,z);
 const fishes=[];for(let i=0;i<4;i++){const f=new T.Group();pond.add(f);const fm=new T.MeshBasicMaterial({color:'#415f53',transparent:true,opacity:.26});ball(.14,.013,.045,fm,f);const tail=mesh(new T.ConeGeometry(.04,.07,3),fm,f,-.15,0,0);tail.rotation.z=Math.PI/2;fishes.push(f);}
 const float=ball(.03,.045,.03,mat('#d9a275'),pond,-2.3,.025,0);float.visible=false;
 const ripples=[];for(let i=0;i<3;i++){const r=mesh(new T.RingGeometry(.06,.067,40),new T.MeshBasicMaterial({color:'#d4e3cd',transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}),pond,-2.3,-.009+i*.001,0);r.rotation.x=-Math.PI/2;r.visible=false;ripples.push(r);}
 const rod=new T.Group();world.add(rod);const pole=mesh(new T.CylinderGeometry(.013,.023,1.25,12),wood,rod,0,.60,0);pole.rotation.z=-.4;pole.position.z=.05;const lineGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),line=new T.Line(lineGeo,new T.LineBasicMaterial({color:'#ded8be'}));world.add(line);rod.visible=line.visible=false;
 const spoon=new T.Group();world.add(spoon);box(.025,.21,.025,wood,spoon,0,.05,0);ball(.045,.016,.06,cream,spoon,0,-.075,0);const mouthful=ball(.032,.018,.042,new T.MeshStandardMaterial({roughness:.4}),spoon,0,-.062,0);mouthful.visible=false;spoon.visible=false;
 const emotionFX=new T.Group();emotionFX.name='EmotionEffects';d.scene.add(emotionFX);d.bones.Head.attach(emotionFX);
 // Add in the model's neutral coordinates, then attach to the head bone.
 function headObject(o){d.root.updateWorldMatrix(true,true);o.position.copy(d.root.localToWorld(o.position.clone()));d.scene.add(o);d.bones.Head.attach(o);return o;}
 const onFace=(i,down,old)=>d.look?.byEye(i,down)??old;
 const tears=[-.134,.2].map((x,i)=>headObject(ball(.019,.034,.016,new T.MeshBasicMaterial({color:'#7fd0ee'}),d.scene,...onFace(i,44,[x,1,.337]))));
 const brows=[-.134,.2].map((x,i)=>{const o=box(.12,.022,.016,mat('#77513b'),d.scene,...onFace(i,-48,[x,1.14,.327]));o.rotation.z=i?.32:-.32;return headObject(o);});
 const hearts=[];for(const x of [-.50,.52,-.40]){const shape=new T.Shape();shape.moveTo(0,-.04);shape.bezierCurveTo(-.09,.01,-.03,.08,0,.035);shape.bezierCurveTo(.03,.08,.09,.01,0,-.04);const o=mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:'#e98eaf',side:T.DoubleSide}),d.scene,x,1.12,.35);headObject(o);hearts.push(o);}
 const sparks=[];for(const [x,y]of [[-.52,1.08],[.54,1.16],[-.40,1.42],[.43,.92]]){const shape=new T.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.013:.05;shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}const o=mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:'#f6c945',side:T.DoubleSide}),d.scene,x,y,.33);headObject(o);sparks.push(o);}
 for(const o of [...tears,...brows,...hearts,...sparks])o.visible=false;const tearRest=tears.map(o=>o.position.clone()),heartRest=hearts.map(o=>o.position.clone()),sparkRest=sparks.map(o=>o.position.clone());
 const carried=new T.Group();carried.name='CarriedMeal';world.add(carried);carried.visible=false;
 const carriedHeat=makeSteam(5);
 const holding=new T.Group();holding.position.y=-.012;carried.add(holding,carriedHeat);carriedHeat.position.y=.06;carriedHeat.visible=false;
 const carry=(id,full=true)=>{const o=id?dish(id):used;if(id)o.userData.left(1);serve(holding,o);carriedHeat.visible=!!id&&hot(id);if(carriedHeat.visible)carriedHeat.userData.rise(elapsed,.06,.3,.4);};
 const hot=id=>MEALS.find(m=>m.id===id)?.slot!==3;
 const standBones=new Map(),sitBones=new Map(),footOrientation={};
 d.samplePose('Idle',.2);for(const b of Object.values(d.bones))standBones.set(b,{p:b.position.clone(),q:b.quaternion.clone()});
 d.model.updateWorldMatrix(true,true);for(const side of ['L','R'])footOrientation[side]=actor.getWorldQuaternion(new T.Quaternion()).invert().multiply(d.bones['Foot_'+side].getWorldQuaternion(new T.Quaternion()));
 d.samplePose('Sit_Test',.65);for(const b of Object.values(d.bones))sitBones.set(b,{p:b.position.clone(),q:b.quaternion.clone()});
 d.play('Idle');
 const caught=new T.Group();caught.name='CaughtFish';world.add(caught);caught.visible=false;
 const fishMaterial=mat('#abc7b4');
 ball(.22,.10,.065,fishMaterial,caught);
 const caughtTail=mesh(new T.ConeGeometry(.10,.16,3),fishMaterial,caught,-.27,0,0);caughtTail.rotation.z=Math.PI/2;caughtTail.scale.z=.5;
 const fin=mesh(new T.ConeGeometry(.065,.10,3),fishMaterial,caught,0,.1,0);fin.scale.z=.3;
 for(const z of [-.06,.06])ball(.02,.02,.01,mat('#373d38'),caught,.14,.025,z);
 const rack=box(.50,.045,.34,wood,house.fixtureGroups.sink,-.36,.865,.15);rack.name='DishRack';
 const cleanPlate=mesh(new T.CylinderGeometry(.20,.18,.028,24),cream,house.fixtureGroups.sink,-.36,.90,.15);cleanPlate.name='CleanPlate';cleanPlate.visible=false;
 const tote=new T.Group();tote.name='MealCarryBag';world.add(tote);tote.visible=false;
 for(const x of [-.27,.27])box(.025,.35,.24,wood,tote,x,-.15,0);
 for(const z of [-.12,.12])box(.56,.35,.025,wood,tote,0,-.15,z);
 box(.56,.025,.24,wood,tote,0,-.325,0);
 let lastTask=null,leaveFrom=null;
 let active=null,elapsed=0,nextGesture=0,gestureStart=-10;
 const exit=propExit([carried,caught,rod,spoon],actor);
 function reset(){exit.reset();leaveFrom=null;tote.visible=false;active=null;carried.visible=false;caught.visible=false;rod.visible=line.visible=spoon.visible=plate.visible=heat.visible=float.visible=false;ripples.forEach(o=>o.visible=false);d.setCookie(false);}
 const reach=(side,target)=>reachHand(d,actor,side,target);
 // What floats round her head goes with the face she is making, not with the feeling behind it.
 let felt=0,away=0;function express(kind,dt){felt+=dt;away=T.MathUtils.damp(away,kind==='Sulk'?.55:kind==='Peek'?.2:0,7,dt);const pop=(o,rest,a,rise)=>{o.position.copy(rest);o.position.y+=a*rise;o.scale.setScalar(Math.max(.01,Math.sin(a*Math.PI)));};
  tears.forEach((o,i)=>{o.visible=kind==='Cry';o.position.copy(tearRest[i]);o.position.y-=((felt*1.1+i*.5)%1)*.15;});
  brows.forEach(o=>o.visible=!d.look&&['Angry','Furious'].includes(kind));
  hearts.forEach((o,i)=>{o.visible=kind==='Love';pop(o,heartRest[i],(felt*.45+i/3)%1,.34);});
  sparks.forEach((o,i)=>{o.visible=['Fascinated','Greed'].includes(kind);pop(o,sparkRest[i],(felt*.8+i*.27)%1,.03);});}
 function update(s,task,dt){lastTask=task;if(active&&active!==task)reset();elapsed+=dt;const mood=feeling(s);
 fishes.forEach((o,i)=>{const a=elapsed*.18+i*1.6;o.position.set(Math.cos(a)*(1+i*.35),-.025,Math.sin(a)*(.5+i*.19));o.rotation.y=-a-Math.PI/2;});
 carried.visible=!!task?.carry&&(task.phase==='walking'||task.id==='sink'&&task.phase==='doing');
 if(carried.visible){const washing=task.id==='sink'&&task.phase==='doing',height=washing?.80:.67;carry(task.carry==='meal'?task.meal:null);carried.position.copy(before(d,actor,0,height,.30));carried.quaternion.copy(actor.quaternion);reach('R',before(d,actor,washing?Math.sin(elapsed*8)*.07:-.18,height+.02,.30));reach('L',before(d,actor,.18,height,.30));if(washing){const a=T.MathUtils.smoothstep(task.duration-task.remaining,task.duration-1.3,task.duration-.3);carried.position.lerp(cleanPlate.getWorldPosition(new T.Vector3()),a);for(const side of ['L','R'])reach(side,carried.position.clone().add(new T.Vector3(side==='L'?.16:-.16,0,0).applyQuaternion(actor.quaternion)));cleanPlate.visible=a===1;carried.visible=a<1;}}
 // Pick up the prepared dish before leaving the counter, keeping the same prop during the walk.
 if(task?.phase==='doing'&&['counter','fridge'].includes(task.id)&&task.meal){
  const t=task.duration-task.remaining,isFridge=task.id==='fridge',pickup=isFridge?2.35:task.duration-2.4;
  if(t>=pickup){
   carried.visible=true;carry(task.meal);
   const group=house.fixtureGroups[task.id],from=group.localToWorld(isFridge?new T.Vector3(-.18,.91,.23):new T.Vector3(-.08,.97,.40));
   const to=before(d,actor,isFridge?.18:0,.67,.30),a=T.MathUtils.smoothstep(t,pickup,pickup+.75);
   carried.position.lerpVectors(from,to,a);carried.quaternion.copy(actor.quaternion);
   for(const side of isFridge?['L']:['L','R'])reach(side,carried.position.clone().add(new T.Vector3(side==='L'?.16:-.16,0,0).applyQuaternion(actor.quaternion)));
  }
 }
 if(!task){d.samplePose('Idle',.2);if(elapsed>nextGesture){gestureStart=elapsed;nextGesture=elapsed+6+Math.random()*9;}const a=elapsed-gestureStart,h=d.bones.Head;if(['sad','regret','crying'].includes(mood.id)){h.rotation.x+=.18;for(const side of ['L','R'])d.bones['Arm_'+side].rotation.z+=(side==='L'?1:-1)*.1;}if(['angry','furious'].includes(mood.id)){h.rotation.y+=Math.sin(elapsed*6)*.035;if(!d.look)for(const side of ['L','R'])d.bones['Ear_'+side].rotation.z+=(side==='L'?1:-1)*.14;}if(mood.id==='love')h.rotation.z+=.12;if(mood.id==='sulk'){h.rotation.y+=away;h.rotation.x-=.05;}if(mood.id==='happy'&&a<.7&&s.daily.emotion)d.root.position.y=Math.sin(a/.7*Math.PI)*.07;if(s.food<35)h.rotation.y+=.25;}
 if(!task||task.phase!=='doing'||!['dining','fishing','catch-celebrate','emotion'].includes(task.id)){if(active)reset();plate.visible=(s.daily.dirtyDishes??0)>0&&!(task?.carry==='plate');if(plate.visible)serve(plate,used);heat.visible=false;return;}
 if(active!==task){reset();active=task;}const t=task.duration-task.remaining;
 if(task.id==='emotion'){const h=d.bones.Head;if(['sad','regret','crying'].includes(mood.id))h.rotation.x+=.18+Math.sin(t*3)*.025;if(['angry','furious'].includes(mood.id)){h.rotation.y+=Math.sin(t*(mood.id==='furious'?13:4))*.07;for(const side of ['L','R'])d.bones['Arm_'+side].rotation.z+=(side==='L'?1:-1)*.22;}if(mood.id==='fascinated'||mood.id==='greed')h.rotation.z+=Math.sin(t)*.12;if(mood.id==='sulk'){h.rotation.y+=away;h.rotation.x-=.05;}if(mood.id==='laugh'){h.rotation.x+=-.07+Math.sin(t*9)*.035;h.rotation.z+=Math.sin(t*2.2)*.07;}return;}
 if(task.id==='dining'){
 const seating=T.MathUtils.smoothstep(t,1,1.8)*(1-T.MathUtils.smoothstep(t,task.duration-1.6,task.duration-.8));for(const [b,v]of sitBones){const rest=standBones.get(b);b.position.lerpVectors(rest.p,v.p,seating);b.quaternion.slerpQuaternions(rest.q,v.q,seating);}actor.position.set(DINING.x,(d.look?SEAT.y:.32)*seating,DINING.z+(d.look?SEAT.z-DINING.z:.17)*T.MathUtils.smoothstep(t,0,.5)*(1-T.MathUtils.smoothstep(t,task.duration-.5,task.duration)));actor.rotation.set(0,0,0);d.model.updateWorldMatrix(true,true);if(!d.look)for(const side of ['L','R']){const p=d.bones['Foot_'+side].getWorldPosition(new T.Vector3()),target=dining.localToWorld(new T.Vector3(side==='L'?.143:-.143,.42,-.50));plantFoot(d,actor,side,p.lerp(target,seating),footOrientation[side]);}const placing=t<1,picking=t>task.duration-1;plate.visible=!placing&&!picking;spoon.visible=!placing&&!picking;const left=T.MathUtils.clamp((task.remaining-1.6)/(task.duration-4),0,1);if(plate.visible){serve(plate,left>.04?dish(task.meal):used);dish(task.meal).userData.left(left);}heat.visible=plate.visible&&left>.3&&hot(task.meal);if(heat.visible)heat.userData.rise(elapsed,.09,.36,.42*left);if(placing||picking){
  carried.visible=true;carry(placing?task.meal:null);
  const table=plate.getWorldPosition(new T.Vector3()),hand=before(d,actor,0,.67,.30);
  const a=placing?T.MathUtils.smoothstep(t,0,1):1-T.MathUtils.smoothstep(t,task.duration-1,task.duration);
  carried.position.lerpVectors(hand,table,a);carried.quaternion.copy(actor.quaternion);
  for(const side of ['L','R'])reach(side,carried.position.clone().add(new T.Vector3(side==='L'?.16:-.16,0,0)));
  task.detail=placing?'ค่อย ๆ วางจานบนโต๊ะ':'ลุกขึ้นแล้วหยิบจานไปล้าง';return;
 }
 const bite=.5+.5*Math.sin(t*2.8);const p=d.look?before(d,actor,-.12,.44+bite*.12,.62-bite*.10):before(d,actor,-.12,.62+bite*.24,.46-bite*.15);reach('R',p);d.model.updateMatrixWorld(true);spoon.position.copy(d.bones.Hand_R.getWorldPosition(new T.Vector3()));spoon.quaternion.copy(actor.quaternion);if(d.look){spoon.position.add(new T.Vector3(.055,-.02,.075).applyQuaternion(actor.quaternion));spoon.rotateZ(.5);}mouthful.visible=bite>.35&&left>.02;if(mouthful.visible)mouthful.material.color.set(MEALS.find(m=>m.id===task.meal)?.color??'#e4b674');d.setExpression(bite>.65?'Talk':'Happy');task.detail='นั่งตักอาหารทีละคำที่โต๊ะ';return;}
 if(task.id==='catch-celebrate'){
 d.samplePose('Idle',.2);caught.visible=true;fishMaterial.color.set(task.fish.color);
 const lift=T.MathUtils.smoothstep(t,0,1),stow=T.MathUtils.smoothstep(t,4.2,5.5);
 const p=before(d,actor,0,.48+.36*lift-.5*stow,.47);
 caught.position.copy(p);caught.quaternion.copy(actor.quaternion);caught.rotateZ(Math.sin(t*13)*.08*(1-stow));caught.scale.setScalar(1-.9*stow);
 reach('R',before(d,actor,-.17,.48+.36*lift-.5*stow,.47));
 reach('L',before(d,actor,.17,.48+.36*lift-.5*stow,.47));
 d.bones.Head.rotation.z+=Math.sin(t*4)*.07*(1-stow);d.setExpression(stow>.5?'Happy':'Laugh');
 task.detail=t<1?'ยกปลาขึ้นมาดู':stow>0?'เก็บปลาเข้ากระเป๋า':'ดีใจจัง! ตกได้'+task.fish.name;return;
 }
 if(task.id==='fishing'){
 d.samplePose('Idle',.2);
 rod.visible=line.visible=float.visible=true;const target=before(d,actor,-.12,.68,.34);reach('R',target);d.model.updateMatrixWorld(true);rod.position.copy(d.bones.Hand_R.getWorldPosition(new T.Vector3()));rod.quaternion.copy(actor.quaternion);rod.rotation.x+=.45+Math.sin(t)*.035;rod.updateMatrixWorld(true);const tip=rod.localToWorld(new T.Vector3(.243,1.176,.05)),end=float.getWorldPosition(new T.Vector3());line.geometry.attributes.position.setXYZ(0,...tip);line.geometry.attributes.position.setXYZ(1,...end);line.geometry.attributes.position.needsUpdate=true;line.geometry.computeBoundingSphere();if(task.byHand&&!task.told&&t>1.2){task.told=true;say('พอทุ่นจมปุ๊บ แตะที่น้ำเลยนะ!');}const biting=task.remaining<BITE;float.position.y=biting?-.045+Math.sin(t*15)*.045:.025+Math.sin(t*2)*.025;if(task.struck)rod.rotation.x-=.55*T.MathUtils.smoothstep(1-task.remaining,0,.4);d.setExpression(task.struck?'Laugh':biting?'Wide':t%9<5?'Happy':'Perk');ripples.forEach((o,i)=>{o.visible=true;o.scale.setScalar(1+((t+i*.7)%2)*2);});task.detail=t<2?'เหวี่ยงเบ็ดลงน้ำ':task.struck?'ติดแล้ว! ดึงขึ้นมา':task.remaining<BITE?'ทุ่นขยับแล้ว… ค่อย ๆ ดึงเบ็ด':'ถือคันเบ็ด รอปลามากินเหยื่อ';}
 }
 return {targets,update,express,reset,get busy(){return active;},leave:(a,finished=false)=>{
  line.visible=false;
  if(carried.visible||leaveFrom){
   if(!leaveFrom)leaveFrom=carried.position.clone();
   const continuing=finished&&['counter','fridge','dining'].includes(lastTask?.id);
   const target=before(d,actor,0,continuing?.67:.40,.30);
   carried.position.lerpVectors(leaveFrom,target,a);carried.quaternion.copy(actor.quaternion);
   if(!continuing){tote.visible=true;tote.position.copy(before(d,actor,0,.50,.30));tote.quaternion.copy(actor.quaternion);carried.visible=a<.95;}
   for(const side of ['L','R']){const hand=d.bones['Hand_'+side].getWorldPosition(new T.Vector3()),grip=carried.position.clone().add(new T.Vector3(side==='L'?.16:-.16,0,0).applyQuaternion(actor.quaternion));reach(side,hand.lerp(grip,continuing?1:1-T.MathUtils.smoothstep(a,.8,1)));}
  }else exit.leave(a);
 }};
}
