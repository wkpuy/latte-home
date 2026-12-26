import {propExit,reachHand,plantFoot,before} from './character-contact.js?v=look38';
import {BASE_FIXTURES,fixtureAngle,FIXTURES} from './house-layout.js?v=look38';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {weave,slab,woodMat} from './bedroom.js?v=look38';
import {MEALS} from './daily-life-state.js?v=look38';
import {makeSteam} from './food.js?v=look38';
import {glaze,enamel,steel,pipe,makeToilet,toiletLid,makeHob,makeCarrot,makeOttoman,makeStool,makeCounter,wateringCan} from './furniture.js?v=look38';

// Furniture interactions own a sampled pose, props and contact points. The
// approach position stays in the navigation state; only the visible actor moves.
export function createActivityMotion(d,house,actor){
 const groups=house.fixtureGroups,props=new T.Group();house.world.add(props);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.8});
 const cream=enamel('#ebe4d3'),wood=woodMat('#b98b62'),metal=steel(),green=mat('#8fa779'),pink=mat('#c3a1a8');
 function mesh(geo,m,parent,pos){const o=new T.Mesh(geo,m);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const box=(w,h,z,m,p,x=0,y=0,zz=0)=>mesh(slab(w,h,z,Math.min(.03,Math.min(w,h,z)*.3),3),m,p,[x,y,zz]);
 const ell=(w,h,z,m,p,x=0,y=0,zz=0)=>{const o=mesh(new T.SphereGeometry(1,24,16),m,p,[x,y,zz]);o.scale.set(w/2,h/2,z/2);return o;};
 const cylinder=(r,h,m,p,x,y,z)=>mesh(new T.CylinderGeometry(r,r,h,24),m,p,[x,y,z]);
 // A real cavity and a hinged door replace the solid refrigerator block.
 const fridge=groups.fridge;
 box(.95,.1,.9,cream,fridge,0,.06,0);box(.95,.1,.9,cream,fridge,0,1.53,0);box(.08,1.5,.9,cream,fridge,-.435,.78,0);box(.08,1.5,.9,cream,fridge,.435,.78,0);box(.85,1.5,.06,cream,fridge,0,.78,-.42);
 for(const y of [.4,.8,1.16])box(.81,.035,.75,cream,fridge,0,y,.02);
 const foodTray=new T.Group();fridge.add(foodTray);ell(.3,.07,.23,wood,foodTray,-.18,.88,.15);box(.15,.24,.15,green,fridge,.2,1.3,.13);box(.16,.2,.16,pink,fridge,-.22,.53,.1);
 const door=new T.Group();door.position.set(.475,0,.49);fridge.add(door);box(.95,1.04,.07,cream,door,-.475,.55,0);box(.95,.43,.07,cream,door,-.475,1.315,0);for(const [y,h]of [[1.3,.2]]){const top=mesh(pipe([[-.82,y-h/2,.035],[-.82,y-h/2,.075],[-.82,y+h/2,.075],[-.82,y+h/2,.035]],.012,30),metal,door,[0,0,0]);}for(const dy of [-.17,.17])box(.022,.022,.05,metal,door,-.82,.87+dy,.055);const handle=box(.028,.40,.028,metal,door,-.82,.87,.082);{const note=box(.13,.15,.004,mat('#f7eccf'),door,-.36,1.33,.038);note.rotation.z=.06;box(.03,.03,.012,mat('#c96a52'),door,-.36,1.395,.044);box(.11,.09,.004,mat('#bcd0c4'),door,-.56,1.26,.038).rotation.z=-.08;}handle.name='FridgeHandle';const gripPoint=new T.Object3D();gripPoint.name='FridgeGrip';gripPoint.position.y=-.07;handle.add(gripPoint);door.name='FridgeDoor';
 const toilet=groups.toilet;toilet.clear();makeToilet(toilet);
 const lid=new T.Group();lid.position.set(0,.61,-.23);toilet.add(lid);mesh(toiletLid(),glaze('#f8f6f0'),lid,[0,0,.34]);lid.rotation.x=-1.5;
 // Soft quilt is a raised surface over the torso; face remains above the fold.
 const blanketGeo=new T.PlaneGeometry(d.look?2.1:1.56,d.look?1.16:.95,64,36);const points=blanketGeo.attributes.position;
 // over her short round body the quilt is a soft hill that comes down past her feet; the taller model keeps the long one
 const quiltHeight=d.look?(x,z)=>.545+.62*Math.exp(-Math.pow(Math.abs(x)/.515,2.6))*(1-T.MathUtils.smoothstep(z,.02,.58))+.006*Math.cos(x*25+z*12):(x,z)=>.66+.5*Math.exp(-x*x*5)+.009*Math.cos(x*25+z*12);
 for(let i=0;i<points.count;i++){const x=points.getX(i),z=points.getY(i);if(!d.look){points.setXYZ(i,x,quiltHeight(x,z),z);continue;}
  // past the edge of the mattress it hangs, in the same loose folds as the made bed
  const y=-z+.105,side=Math.max(0,Math.abs(x)-.80),foot=Math.max(0,y-.37),bend=t=>.06*(1-Math.exp(-t/.05)),on=Math.min(1,(side+foot)/.12),px=Math.sign(x)*(Math.min(Math.abs(x),.80)+bend(side)+(side?.016*on*Math.sin(y*15):0)),pz=Math.min(y,.37)+bend(foot)*1.7+(foot?.016*on*Math.sin(x*13):0),corner=side&&foot?.05*Math.min(1,Math.min(side,foot)/.05):0;
  points.setXYZ(i,px+Math.sign(x)*corner,quiltHeight(px,Math.min(y,.37))+.03-Math.max(side,foot)*.96,pz+corner);}
 blanketGeo.computeVertexNormals();const blanket=mesh(blanketGeo,new T.MeshStandardMaterial({color:'#bda0ab',roughness:1,side:T.DoubleSide,bumpMap:weave([20,18]),bumpScale:1.1}),groups.bed,[0,0,.61]);blanket.visible=false;blanket.userData.decorKey='bed';
 const foldGeo=new T.PlaneGeometry(1.56,.12,24,2),fp=foldGeo.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i),z=fp.getY(i);fp.setXYZ(i,x,quiltHeight(x,z)+.014,z);}foldGeo.computeVertexNormals();const fold=mesh(foldGeo,new T.MeshStandardMaterial({color:'#e1c5cd',roughness:1,side:T.DoubleSide}),groups.bed,[0,0,.19]);fold.visible=false;fold.userData.decorKey='bed';
 // Visible preparation and cooking equipment.
 const counter=groups.counter;
 box(.5,.03,.42,wood,counter,-.66,.905,.13);const carrot=makeCarrot(counter,-.56,.945,.16,.2);makeCarrot(counter,-.52,.944,-.01,-.12);
 // The carrot gets shorter as the rounds pile up beside it.
 const rounds=Array.from({length:7},(_,i)=>{const o=mesh(new T.CylinderGeometry(.026-.001*i,.026-.001*i,.012,18),mat('#ea8a3a'),counter,[-.80+.045*(i%3)+.01*i,.932+.004*(i%2),.17+.035*(i%4)]);o.rotation.set(.1*Math.sin(i*3),i,.12*Math.cos(i*5));o.visible=false;return o;});

 const hob=makeHob(counter);hob.show();
 const step=box(1.7,.16,.38,wood,props,3.32,.08,2.64);step.visible=false;
 const ovenWindow=box(.68,.44,.025,new T.MeshStandardMaterial({color:'#2b2620',emissive:'#e78b35',emissiveIntensity:0}),counter,.3,.38,.39);
 const ovenDoor=new T.Group();ovenDoor.position.set(.3,.13,.41);counter.add(ovenDoor);box(.74,.52,.035,metal,ovenDoor,0,.26,0);box(.56,.32,.012,new T.MeshStandardMaterial({color:'#15171a',roughness:.08,transparent:true,opacity:.86}),ovenDoor,0,.24,.02);mesh(pipe([[-.29,.455,.015],[-.29,.455,.06],[.29,.455,.06],[.29,.455,.015]],.011,40),metal,ovenDoor,[0,0,0]);{const m=new T.MeshStandardMaterial({color:'#d3a48a',roughness:1,side:T.DoubleSide,bumpMap:weave([6,8]),bumpScale:1.4}),g=new T.PlaneGeometry(.2,.27,18,8),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.008*Math.sin(p.getX(i)*52)*(.6-p.getY(i)*2));g.computeVertexNormals();mesh(g,m,ovenDoor,[-.14,.325,.076]);}
 box(.74,.13,.03,metal,counter,.3,.735,.395);for(const x of [.02,.16,.44,.58])cylinder(.024,.03,mat('#33363a'),counter,x,.735,.42).rotation.x=Math.PI/2;
 const bakingTray=new T.Group();counter.add(bakingTray);box(.49,.035,.38,metal,bakingTray);for(const x of [-.13,.13])ell(.19,.11,.18,mat('#ddbd88'),bakingTray,x,.07,0);bakingTray.visible=false;
 const knife=new T.Group();props.add(knife);box(.03,.18,.08,metal,knife,0,.08,0);box(.045,.13,.055,wood,knife,0,-.05,0);knife.visible=false;
 const spoon=new T.Group();props.add(spoon);box(.03,.3,.03,wood,spoon);ell(.09,.035,.13,wood,spoon,0,-.17,0);spoon.visible=false;
 const can=new T.Group();props.add(can);{const c=wateringCan('#86a98f');c.scale.setScalar(1.15);c.position.set(0,-.235,.05);can.add(c);}can.visible=false;
 const trowel=new T.Group();props.add(trowel);box(.06,.22,.05,wood,trowel);ell(.13,.24,.035,metal,trowel,0,-.19,0);trowel.visible=false;
 const produce=ell(.2,.22,.17,mat('#e7a45a'),props);produce.visible=false;
 const waterMaterial=new T.MeshBasicMaterial({color:'#a6e2e9',transparent:true,opacity:.62,depthWrite:false});
 // Falling water is many thin threads, each at its own speed; a handful of thick ones reads as sticks.
 const THREADS=110,streams=new T.InstancedMesh(new T.CylinderGeometry(.0022,.0035,1,5),new T.MeshBasicMaterial({color:'#e9f6fa',transparent:true,opacity:.5,depthWrite:false}),THREADS);streams.frustumCulled=false;house.world.add(streams);
 const thread=new T.Object3D(),pour=place=>{for(let i=0;i<THREADS;i++){place(thread,i,(Math.sin(i*127.1)*43758.5453%1+1)%1,(Math.sin(i*311.7)*24634.6345%1+1)%1);thread.updateMatrix();streams.setMatrixAt(i,thread.matrix);}streams.instanceMatrix.needsUpdate=true;};
 const faucet=box(.025,.27,.025,waterMaterial,groups.sink,0,.97,-.04);faucet.visible=false;
 const steam=makeSteam(8);counter.add(steam);steam.position.set(.3,1.08,.27);steam.visible=false;
 // Lather: clumps of small bubbles, never one smooth ball.
 const lather=mergeGeometries(Array.from({length:26},(_,i)=>{const a=i*2.4,y=1-2*(i+.5)/26,r=Math.sqrt(1-y*y),k=.036+.012*Math.sin(i*5.3),g=new T.IcosahedronGeometry(.012+.011*Math.abs(Math.sin(i*3.7)),2);g.translate(Math.cos(a)*r*k*1.2,y*k*.7,Math.sin(a)*r*k*1.2);return g;}));
 const suds=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.28,clearcoat:.6,transparent:true,opacity:.9}),foam=new T.Group();house.world.add(foam);for(let i=0;i<14;i++){const o=mesh(lather,suds,foam,[0,0,0]);o.castShadow=false;o.scale.setScalar(.8+.5*Math.abs(Math.sin(i*1.9)));}foam.visible=false;
 const footOrientation={};d.samplePose('Idle',.2);d.model.updateWorldMatrix(true,true);for(const side of ['L','R'])footOrientation[side]=actor.getWorldQuaternion(new T.Quaternion()).invert().multiply(d.bones['Foot_'+side].getWorldQuaternion(new T.Quaternion()));d.play('Idle');
 for(const [id,height,make]of [['sofa',.4,(g,h)=>makeOttoman(g,h,'#a78b6d')],['toilet',.39,makeStool]]){const support=new T.Group();support.position.z=id==='sofa'?.62:.62;support.name=id+'Footrest';groups[id].add(support);make(support,height);}
 let leaveDoor=null;let startYaw=0,active=null,start=new T.Vector3(),baseBones=new Map(),standingBones=new Map(),baseVisible=[];
 const smooth=t=>T.MathUtils.smoothstep(t,0,1),lerp=T.MathUtils.lerp;
 function sample(name,time){d.samplePose(name,time);baseBones=new Map(Object.values(d.bones).map(b=>[b,{p:b.position.clone(),q:b.quaternion.clone()}]));}
 function enter(task){active=task;start.copy(actor.position);startYaw=actor.rotation.y;baseVisible=[];d.model.traverse(o=>{if(o.name.startsWith('Outfit_'))baseVisible.push([o,o.visible]);});sample('Idle',.2);standingBones=baseBones;const seated=['sofa','toilet','plant','water','harvest','weed'].includes(task.id);if(seated)sample('Sit_Test',.65);}
 const exit=propExit([knife,spoon,can,trowel,produce],actor);
 function reset(){leaveDoor=null;exit.reset();undoProps();active=null;const forward=new T.Vector3(0,0,1).applyQuaternion(actor.quaternion);actor.rotation.set(0,Math.atan2(forward.x,forward.z),0);d.root.rotation.set(0,0,0);for(const [o,v] of baseVisible)o.visible=v;baseVisible=[];door.rotation.y=0;foodTray.visible=true;lid.rotation.x=-1.5;hob.show();step.visible=blanket.visible=fold.visible=streams.visible=foam.visible=faucet.visible=steam.visible=knife.visible=spoon.visible=can.visible=trowel.visible=produce.visible=false;groups.bed.children[2].visible=true;d.setCookie(false);}
 const reach=(side,target)=>reachHand(d,actor,side,target);
 const local=(x,y,z)=>before(d,actor,x,y,z);
 const shiftFor=id=>{const f=FIXTURES.find(x=>x.id===id),b=BASE_FIXTURES.find(x=>x.id===id);return f&&b?{x:f.x-b.x,z:f.z-b.z}:{x:0,z:0};};
 const world=(p,shift)=>new T.Vector3(p.x+shift.x,p.y,p.z+shift.z);
 function held(o,side,offset=new T.Vector3()){d.model.updateWorldMatrix(true,true);o.visible=true;o.position.copy(d.bones['Hand_'+side].getWorldPosition(new T.Vector3())).add(offset);o.quaternion.copy(actor.quaternion);}
 function updatePose(task){
  if(!task||task.phase!=='doing'||!['bed','sofa','toilet','shower','sink','fridge','counter','plant','water','harvest','weed','stretch','lookaround'].includes(task.id)){carrot.scale.y=1;rounds.forEach(o=>o.visible=false);if(active)reset();ovenDoor.rotation.x=0;ovenWindow.material.emissiveIntensity=0;bakingTray.visible=false;return;}if(active!==task)enter(task);
  const t=task.duration-task.remaining,inT=smooth(t/.9),outT=smooth((t-(task.duration-1))/.9),hold=inT*(1-outT);task.detail='';
  for(const [b,v] of baseBones){const rest=standingBones.get(b);b.position.lerpVectors(rest.p,v.p,hold);b.quaternion.slerpQuaternions(rest.q,v.q,hold);}
  const id=task.id,shift=shiftFor(id);
  if(id==='stretch'){for(const side of ['L','R']){const b=d.bones['Arm_'+side];if(b)b.rotation.z+=(side==='L'?1:-1)*.85*hold;}if(d.bones.Head)d.bones.Head.rotation.x-=.12*hold;task.detail='ยืดแขน สูดหายใจ แล้วผ่อนคลาย';return;}
  if(id==='lookaround'){if(d.bones.Head)d.bones.Head.rotation.y+=Math.sin(t*.8)*.35*hold;task.detail='มองซ้ายขวาอย่างสนใจ';return;}

  let dest=start.clone(),yaw=actor.rotation.y;
  if(id==='bed'){dest.set(-3.75,.82,-1.85);yaw=0;d.root.rotation.x=-Math.PI/2*hold;blanket.visible=fold.visible=t>.7&&outT<.2;groups.bed.children[2].visible=!blanket.visible;task.detail=outT>0?'ลุกจากเตียง':inT<1?'เอนตัวบนหมอน':'นอนหงายใต้ผ้าห่ม';}
  if(id==='sofa'){dest.set(-3.7,.49,.36);yaw=0;task.detail=outT>0?'ลุกจากโซฟา':'นั่งพักบนเบาะ';}
  if(id==='toilet'){dest.set(1,d.look?.63:.48,d.look?-1.16:-1.2);yaw=0;task.detail=t<7?'เข้าห้องน้ำ':'กดชักโครก';lid.rotation.x=-1.5;}
  if(id==='shower'){dest.set(4,.1,-2.83);yaw=0;task.detail=t<1?'เข้าฝักบัว':t>task.duration-2?'ล้างฟองออก':'สระผมและถูตัว';baseVisible.forEach(([o,v])=>o.visible=hold>.8?false:v);}
  if(id==='sink'){dest.set(1.35,0,-2.93);yaw=Math.PI;task.detail='เปิดน้ำ ล้างมือและล้างหน้า';}
  if(id==='fridge'){dest.set(3.87,0,1.13);yaw=Math.PI;task.detail=t<2?'เปิดตู้เย็น':t<3.8?'หยิบขนมจากชั้น':'ปิดตู้เย็น แล้วกินขนม';}
  if(id==='counter'){step.position.set(3.32+shift.x,.08,2.64+shift.z);step.visible=true;dest.set(task.pickupOnly?3.72:lerp(2.82,3.72,smooth((t-3.5)/.8)),.16,2.64);yaw=Math.PI;task.detail=t<4?'หั่นส่วนผสม':t<task.duration-2?'คนอาหารบนเตา':'ตักอาหารชิม';}
  dest.x+=shift.x;dest.z+=shift.z;actor.position.lerpVectors(start,dest,hold);actor.rotation.set(0,startYaw+Math.atan2(Math.sin(yaw-startYaw),Math.cos(yaw-startYaw))*hold,0);
  if(id==='bed'){d.model.traverse(o=>{if(o.name.startsWith('Eye')&&o.morphTargetDictionary){o.morphTargetInfluences.fill(0);o.morphTargetInfluences[o.morphTargetDictionary.Blink]=hold;}});return;}
  streams.visible=id==='shower'&&hold>.9;foam.visible=id==='shower'&&hold>.9&&t<task.duration-2;faucet.visible=id==='sink'&&hold>.8;steam.visible=id==='counter'&&t>3.5&&outT<.3;
  if(streams.visible)pour((o,i,p,q)=>{const a=p*6.283,r=Math.sqrt(q)*.15,fall=(t*(2.3+p*.7)+q*5+i*.17)%1.8,spread=1+fall*.55;o.rotation.set(0,0,0);o.scale.set(1,.07+fall*.09,1);o.position.set(4+shift.x+Math.cos(a)*r*spread,1.93-fall,-2.9+shift.z+Math.sin(a)*r*spread);});
  if(foam.visible){foam.children.forEach((o,i)=>o.position.set(4+shift.x+Math.sin(i*2.4+t)*.3,.45+(i%4)*.19,-2.83+shift.z+Math.cos(i*2.4+t)*.22));}
  if(steam.visible)steam.userData.rise(t,.11,.6,.6);
  if(id==='counter'&&!task.pickupOnly){const m=MEALS.find(m=>m.id===task.meal);hob.show(task.recipe?'bowl':m?.raw?'bowl':m?.pan?'pan':'pot',m?.color??'#c98f48',t);}
  if(id==='shower'){reach('R',local(-.23,.85+Math.sin(t*5)*.13,.29));reach('L',local(.2,.75+Math.cos(t*5)*.12,.31));}
  if(id==='sink'){reach('R',local(-.15,t%3>1.8?.92:.69,.35));reach('L',local(.12,t%3>1.8?.92:.69,.33));}
  if(id==='toilet'&&t>7){reach('L',world(new T.Vector3(1.2,.96,-1.57),shift));streams.visible=true;pour((o,i,p,q)=>{const a=t*(6+q*3)+p*6.283,r=.07+.1*q;o.rotation.set(0,-a-Math.PI/2,Math.PI/2);o.scale.set(1,.05,1);o.position.set(1+shift.x+Math.cos(a)*r*.8,.50+.1*q,-1.24+shift.z+Math.sin(a)*r);});}
  if(id==='fridge'){
   door.rotation.y=1.7*smooth(t/1.3)*(1-smooth((t-3.2)/1));foodTray.visible=t<3.2;
   if(t<3.8)reach('R',world(new T.Vector3(4.03,.92,.73),shift));else{reach('R',local(-.12,.86+Math.sin(t*7)*.035,.27));d.setCookie(!task.meal);d.setExpression(task.meal?'Happy':'Talk');}if(outT>.5)d.setCookie(false);
  }
  if(id==='counter'){
   if(task.pickupOnly){task.detail='หยิบอาหารที่เตรียมไว้';return;}
   if(t<4){reach('R',world(new T.Vector3(3.14,1.04+Math.sin(t*9)*.06,2.12),shift));reach('L',world(new T.Vector3(3.12,.99,2.06),shift));held(knife,'R');knife.rotation.x=Math.PI*.25;carrot.scale.y=1-.13*t;rounds.forEach((o,i)=>o.visible=t>.5+i*.45);}
   else if(!task.recipe||t<8){knife.visible=false;const target=world(new T.Vector3(4.1+Math.sin(t*5)*.06,1.17,2.26+Math.cos(t*5)*.06),shift);reach('R',target);held(spoon,'R');spoon.position.copy(target);spoon.rotation.x=-.3;if(t>task.duration-2&&!task.recipe&&!task.meal){reach('R',local(-.13,.86,.3));held(spoon,'R');d.setExpression('Talk');}}
  if(task.recipe){task.detail=t<4?'เตรียมส่วนผสม':t<8?'ผสมแป้งและขึ้นรูป':t<10?'นำถาดเข้าเตาอบ':t<16?'กำลังอบขนม':t<18?'นำขนมออกจากเตา':'พักขนมบนถาด';steam.visible=t>16;const transferIn=smooth((t-8)/2),transferOut=smooth((t-16)/2);ovenDoor.rotation.x=1.4*(smooth((t-7.8)/.4)*(1-smooth((t-9.6)/.4))+smooth((t-15.8)/.4)*(1-smooth((t-17.6)/.4)));ovenWindow.material.emissiveIntensity=t>10&&t<16?1.6:0;bakingTray.visible=t<10||t>16;bakingTray.position.set(.3,lerp(1.01,.43,transferIn*(1-transferOut)),lerp(.22,.64,transferIn*(1-transferOut)));if(t>=8){spoon.visible=false;knife.visible=false;if(t<10||t>16&&t<18){reach('R',world(new T.Vector3(4.1,.67,2.53),shift));reach('L',world(new T.Vector3(3.93,.67,2.5),shift));}}}
  }
  if(['plant','water','harvest','weed'].includes(id)){const p=local(id==='water'?-.24:-.18,id==='weed'?.20+.10*Math.abs(Math.sin(t*3.2)):id==='water'?.42:.24,id==='water'?.42:.38);reach('R',p);reach('L',local(.17,.28,.35));task.detail=task.rice?({plant:'ปักดำต้นข้าว',water:'เติมน้ำเข้านา',harvest:'เกี่ยวรวงข้าวใส่กระเป๋า'}[id]):id==='weed'?'ถอนหญ้าทีละกอ':task.tree?'ขุดหลุมแล้วลงต้นกล้า':task.flowers?'รดน้ำให้ชุ่ม':id==='plant'?'พรวนดินและวางเมล็ด':id==='water'?'เทน้ำลงโคนต้น':'เด็ดผลผลิตใส่กระเป๋า';if(id==='plant'){held(trowel,'R');trowel.rotation.x=Math.sin(t*7)*.4;}if(id==='water'){held(can,'R');can.rotation.set(.42,0,0);streams.visible=true;pour((o,i,a,b)=>{const f=(t*1.6+a)%1;o.position.copy(local(-.24+(b-.5)*.07,.27-.27*f*f-.02*f,.68+.10*f+(a-.5)*.03));o.rotation.set(0,0,0);o.scale.set(1.6,.05,1.6);});}if(id==='harvest'){held(produce,'R');}}
 }
 let transformed=null;
 const movable=[...props.children,streams,foam];
 function transformObject(o,f,angle){const x=o.position.x-f.x,z=o.position.z-f.z,c=Math.cos(angle),s=Math.sin(angle);o.position.x=f.x+x*c+z*s;o.position.z=f.z-x*s+z*c;o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle));}
 function undoProps(){if(transformed){for(const o of movable)transformObject(o,transformed.f,-transformed.angle);transformed=null;}}
 function update(task){undoProps();const f=FIXTURES.find(f=>f.id===task?.id),angle=f?fixtureAngle(f.id):0;
  if(f&&task.phase==='doing'&&angle){transformObject(actor,f,-angle);updatePose(task);transformObject(actor,f,angle);for(const o of movable)transformObject(o,f,angle);transformed={f,angle};}
  else updatePose(task);
 }
 function contacts(task,feetOnly=false){
  if(task?.phase!=='doing')return;
  const id=task.fixtureId??task.id,t=task.duration-task.remaining,f=groups[id];if(!f)return;
  const blend=smooth(t/.9)*(1-smooth((t-(task.duration-1))/.9));
  if(id==='sofa'||['toilet','shower'].includes(task.id)){
   for(const side of ['L','R']){
    const point=id==='shower'?new T.Vector3(side==='L'?.143:-.143,.20,.07):new T.Vector3(side==='L'?.143:-.143,id==='sofa'?.48:d.look?.70:.47,d.look&&id==='toilet'?.44:.30);
    const current=d.bones['Foot_'+side].getWorldPosition(new T.Vector3()),target=current.lerp(f.localToWorld(point),blend);
    plantFoot(d,actor,side,target,footOrientation[side]);
   }
  }
  if(task.id==='fridge'&&!feetOnly){
   const open=smooth((t-1)/.9)*(1-smooth((t-3.15)/.85));door.rotation.y=.68*open;
   f.updateWorldMatrix(true,true);const grip=gripPoint.getWorldPosition(new T.Vector3());
   const destination=f.worldToLocal(grip.clone()).add(new T.Vector3(-.27,-.80,-.45));destination.y=0;
   const approach=smooth(t/.8),departure=smooth((t-4.1)/.9);
   const origin=new T.Vector3(task.anchor.x,0,task.anchor.z);
   actor.position.lerpVectors(origin,f.localToWorld(destination),approach*(1-departure));
   actor.rotation.set(0,fixtureAngle('fridge')+Math.PI/2,0);d.model.updateWorldMatrix(true,true);
   const weight=smooth((t-.65)/.35)*(1-smooth((t-4)/.25));
   const hand=d.bones.Hand_R.getWorldPosition(new T.Vector3());reachHand(d,actor,'R',hand.lerp(grip,weight));
   const pickup=f.localToWorld(new T.Vector3(-.18,.91,.23)),carry=local(.18,.65,.30);
   const take=smooth((t-2.15)/.6);if(t>1.9)reachHand(d,actor,'L',pickup.lerp(carry,take));
   foodTray.visible=t<2.4;
   task.detail=t<1?'เอื้อมจับมือเปิดตู้เย็น':t<1.9?'จับมือเปิดและดึงประตู':t<2.8?'หยิบอาหารออกจากชั้น':t<4.1?'ถืออาหารแล้วปิดประตู':'ถืออาหารไปที่โต๊ะ';
  }
 }
 const poseUpdate=update;
 return {update(task){poseUpdate(task);contacts(task);},contacts,reset,leave(a){exit.leave(a);if(leaveDoor===null)leaveDoor=door.rotation.y;door.rotation.y=leaveDoor*(1-smooth(a/.55));if(active?.id==='fridge'&&a<.65){const p=d.bones.Hand_R.getWorldPosition(new T.Vector3()),grip=gripPoint.getWorldPosition(new T.Vector3());reachHand(d,actor,'R',p.lerp(grip,1-smooth((a-.45)/.20)));}},get active(){return active?.id??null;},props:{door,blanket,streams,foam,knife,spoon,lid}};
}
