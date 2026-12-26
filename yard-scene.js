import * as T from 'three';
import {PLOTS,GARDEN_SPOTS,FLOWER_BEDS,TOOL_CORNER,inBed} from './grounds.js?v=look43';
import {PADDIES} from './farm-state.js?v=look43';
import {slab,woodMat,contactShade} from './bedroom.js?v=look43';
import {add,pipe,lathe,enamel,steel,wateringCan} from './furniture.js?v=look43';
import {surface,roll} from './surfaces.js?v=look43';
import {blades,swaying,lonePlant} from './scenery.js?v=look43';
import {createSpray} from './spray.js?v=look43';
import {hire,handOf} from './staff.js?v=look43';
import {createWalker} from './walker.js?v=look43';
import {reachHand,plantFoot,before} from './character-contact.js?v=look43';
import {seasonIndex} from './weather-state.js?v=look43';
import {tall,thirst,weeds,growth,plantAt,PLANTS,ROWS,BEDS} from './yard-state.js?v=look43';
import {planWay,rideAt} from './bike-state.js?v=look43';
// Grass that has grown long, the weeds between the flowers, what is kept to see to it, what has been planted, and the gardener.
const V=(x,y,z)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep;
export const GATE={x:-10.4,z:8.9};
const AREAS={front:{at:[-8.3,8.45,3.3,7.0],n:820},back:{at:[-6.0,6.0,-10.4,-4.85],n:620}};
const GRIP={x:.13,y:.60,back:.42};
export const PACE=1.25;
const BEHIND={x:-1.42,z:-4.98,yaw:-.35};
export function createYardScene(s,d,house,actor){
 const {world}=house,r=roll(977),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),Y=V(0,1,0);
 const covered=(x,z)=>inBed(x,z,.12)||Math.abs(x+.15)<.42&&z>3||Math.abs(x+.55)<.4&&z<0||PLOTS.some(p=>Math.abs(x-p.x)<.55&&Math.abs(z-p.z)<.55)||PADDIES.some(p=>Math.abs(x-p.x)<1.1&&Math.abs(z-p.z)<.75)||Math.hypot(x-3.35,z-5.75)<.6||x>TOOL_CORNER.x-.9&&x<TOOL_CORNER.x+.9&&z<4;
 // ---- long grass, one lot before the house and one behind, each tuft knowing when on her way she comes by it
 const long={};for(const [part,{at:[x0,x1,z0,z1],n}]of Object.entries(AREAS)){const plan=planWay(ROWS[part].map(([x,z])=>({x,z})),PACE),list=[];
  while(list.length<n){const x=x0+(x1-x0)*r(),z=z0+(z1-z0)*r();if(covered(x,z))continue;let when=0,near=99;plan.samples.forEach((p,i)=>{if(i%5)return;const l=Math.hypot(p.x-x,p.z-z);if(l<near){near=l;when=i/plan.samples.length;}});list.push({x,z,s:.7+r()*.6,a:r()*6.283,when,seed:r()<.10});}
  const grass=new T.InstancedMesh(blades(7,.38,.016,part==='front'?61:67,{lean:.75,spread:.07,dark:.5}),swaying('#8fae4a',.3),n),heads=list.filter(t=>t.seed),puff=new T.InstancedMesh(dandelion(),swaying('#ffffff',.3),heads.length);
  for(const o of [grass,puff]){o.receiveShadow=true;o.raycast=()=>{};o.frustumCulled=false;o.position.y=-.055;o.visible=false;world.add(o);}
  const lay=done=>{list.forEach((t,i)=>{const k=t.when<done?.0001:t.s;grass.setMatrixAt(i,m4.compose(V(t.x,0,t.z),q.setFromAxisAngle(Y,t.a),V(k*1.1,k,k*1.1)));});heads.forEach((t,i)=>{const k=t.when<done?.0001:t.s;puff.setMatrixAt(i,m4.compose(V(t.x+.05,0,t.z),q.setFromAxisAngle(Y,t.a),V(k,k,k)));});grass.instanceMatrix.needsUpdate=puff.instanceMatrix.needsUpdate=true;};lay(0);long[part]={plan,grass,puff,lay,done:0};}
 // ---- weeds in the flower beds
 const wild=[];for(const b of FLOWER_BEDS)for(let i=0;i<24;i++){const a=i*2.4,k=Math.sqrt((i+.5)/24)*.95;if(b.hole&&k<.6)continue;wild.push([b.x+Math.cos(a)*k*b.rx,b.z+Math.sin(a)*k*b.rz,.8+r()*.5,r()*6.3,b.id]);}
 const weed=new T.InstancedMesh(blades(9,.34,.020,71,{lean:.8,spread:.05,dark:.5}),swaying('#7d9440',.3),wild.length);weed.receiveShadow=true;weed.raycast=()=>{};weed.frustumCulled=false;world.add(weed);let weeded=-1;const pulled={};
 function layWeeds(k){wild.forEach(([x,z,l,a,id],i)=>{const n=pulled[id]?0:i/wild.length<k*1.15?l*(.35+.65*k):0;weed.setMatrixAt(i,m4.compose(V(x,-.03,z),q.setFromAxisAngle(Y,a),V(n+.0001,n+.0001,n+.0001)));});weed.instanceMatrix.needsUpdate=true;weed.visible=k>.02;}
 // ---- the corner by the study wall where the garden things are: a rack with a spade and a rake, the can, pots with saplings, the mower
 const corner=new T.Group();corner.position.set(TOOL_CORNER.x,-.05,TOOL_CORNER.z);corner.userData.homeAction='garden-tools';world.add(corner);house.targets.push(corner);
 {const oak=woodMat('#a77b52'),grey=steel(),clay=surface('stone','#b8704e',{scale:3}),green=enamel('#6f9a86'),leaf=new T.MeshStandardMaterial({color:'#6d9a48',roughness:.7,side:T.DoubleSide});for(const x of [-.72,.72])add(corner,slab(.055,.92,.055,.012),oak,x,.46,-.16);for(const y of [.3,.8])add(corner,slab(1.5,.07,.035,.01),oak,0,y,-.13);
  {const g=new T.Group();g.position.set(-.5,0,-.08);g.rotation.x=-.08;corner.add(g);add(g,new T.CylinderGeometry(.014,.014,.74,10),oak,0,.58,0);add(g,slab(.13,.2,.016,.007),grey,0,.12,0);add(g,slab(.12,.022,.022,.008),oak,0,.96,0);}
  {const g=new T.Group();g.position.set(-.22,0,-.08);g.rotation.x=-.08;corner.add(g);add(g,new T.CylinderGeometry(.013,.013,.88,10),oak,0,.5,0);add(g,slab(.22,.02,.02,.006),grey,0,.07,.0);for(let i=0;i<8;i++)add(g,new T.CylinderGeometry(.004,.003,.07,5),grey,-.095+i*.027,.035,.012);}
  add(corner,lathe([[0,0],[.10,0],[.105,.02],[.095,.17],[.085,.175],[0,.17]],26),green,.12,0,.05);{const sp=add(corner,pipe([[.2,.05,.05],[.29,.13,.05],[.33,.2,.05]],.014),green);sp.castShadow=true;const o=add(corner,new T.CylinderGeometry(.03,.016,.03,14),green,.34,.215,.05);o.rotation.z=-.7;add(corner,pipe([[.04,.16,.05],[.03,.26,.05],[.12,.29,.05],[.18,.17,.05]],.010),green);}
  for(const [x,z,k]of [[.45,.06,1],[.64,-.02,.85],[.60,.18,.75]]){add(corner,lathe([[0,0],[.055,0],[.075,.12],[.08,.125],[.08,.14],[.066,.14],[.06,.12],[0,.115]].map(([a,b])=>[a*k,b*k]),22),clay,x,0,z);for(let i=0;i<7;i++){const l=add(corner,new T.SphereGeometry(1,10,7),leaf,x+Math.cos(i*2.4)*.045*k,(.18+.03*(i%4))*k,z+Math.sin(i*2.4)*.045*k);l.scale.set(.04*k,.012*k,.022*k);l.rotation.set(0,-i*2.4,.5);}add(corner,new T.CylinderGeometry(.005,.006,.2*k,6),oak,x,.2*k,z);}
  contactShade(corner,1.8,.7,0,0,.4,.012);const cover=house.unseen(new T.Mesh(new T.BoxGeometry(1.7,1.0,.6)));cover.position.set(0,.5,0);corner.add(cover);}
 const HOME={x:TOOL_CORNER.x+1.3,z:TOOL_CORNER.z+.02,yaw:.15};
 const mower=new T.Group();mower.userData.homeAction='garden-tools';world.add(mower);house.targets.push(mower);let reel;
 {const red=enamel('#d0604c'),grey=steel(),rubber=new T.MeshStandardMaterial({color:'#4a4441',roughness:.9}),oak=woodMat('#b98a5e');for(const x of [-.17,.17]){const w=add(mower,new T.TorusGeometry(.075,.022,10,26),rubber,x,.097,0);w.rotation.y=Math.PI/2;add(mower,new T.CylinderGeometry(.062,.062,.024,22),red,x,.097,0).rotation.z=Math.PI/2;}
  reel=new T.Group();reel.position.set(0,.097,0);mower.add(reel);for(let i=0;i<5;i++){const a=i*Math.PI*2/5,p=[];for(let k=0;k<=8;k++){const x=-.14+.28*k/8,b=a+k*.16;p.push([x,.056*Math.cos(b),.056*Math.sin(b)]);}add(reel,pipe(p,.0055),grey);}
  add(mower,slab(.32,.045,.06,.014),red,0,.175,.0);const bag=add(mower,slab(.30,.17,.24,.05),surface('cloth','#8aa06c',{scale:6}),0,.115,-.18);bag.name='Bag';for(const x of [-.12,.12])add(mower,pipe([[x*1.1,.12,-.02],[x,.36,-.20],[x,GRIP.y,-GRIP.back]],.011),grey);add(mower,pipe([[-GRIP.x-.05,GRIP.y,-GRIP.back],[0,GRIP.y+.006,-GRIP.back],[GRIP.x+.05,GRIP.y,-GRIP.back]],.012),grey);for(const x of [-1,1]){const g=add(mower,new T.CapsuleGeometry(.018,.08,6,12),oak,x*GRIP.x,GRIP.y,-GRIP.back);g.rotation.z=Math.PI/2;}contactShade(mower,.5,.6,0,-.08,.42,.012);
  const cover=house.unseen(new T.Mesh(new T.BoxGeometry(.5,.66,.7)));cover.position.set(0,.33,-.16);mower.add(cover);}
 const parkMower=()=>{mower.position.set(HOME.x,-.045,HOME.z);mower.rotation.set(0,HOME.yaw,0);spare.visible=true;};
 // another one behind the house, by the back door, so that the grass there is mown from there
 const spare=mower.clone();spare.name='MowerBehind';spare.userData.homeAction='garden-tools-back';spare.position.set(BEHIND.x,-.045,BEHIND.z);spare.rotation.set(0,BEHIND.yaw,0);world.add(spare);house.targets.push(spare);parkMower();
 const clip=createSpray(world,{count:50,size:.013,color:'#9cc25a',gravity:6,life:.8});let gap=0;
 function pushMower(p,yaw,went,dt,go,ahead=.34){mower.position.set(p.x+Math.sin(yaw)*(GRIP.back+ahead),-.045,p.z+Math.cos(yaw)*(GRIP.back+ahead));mower.rotation.set(0,yaw,0);reel.rotation.x=went/.05;gap-=dt;if(go>.5&&gap<0){gap=.05;clip.one(V(mower.position.x-Math.sin(yaw)*.08+(Math.random()-.5)*.24,.08,mower.position.z-Math.cos(yaw)*.08),V((Math.random()-.5)*.5-Math.sin(yaw)*.5,.8+Math.random()*.6,(Math.random()-.5)*.5-Math.cos(yaw)*.5),{low:-.05});}}
 const grips=()=>{mower.updateMatrixWorld(true);return [-1,1].map(x=>mower.localToWorld(V(x*GRIP.x,GRIP.y+.02,-GRIP.back)));};
 // ---- what has been planted
 const planted=new T.Group();planted.name='Planted';world.add(planted);const views=new Map();
 function showPlants(index){const seen=new Set();for(const p of s.home.yard.plants){const k=PLANTS[p.kind].where+p.spot,stage=Math.floor(growth(s,p)*6),sig=`${p.kind}:${stage}:${index}`;seen.add(k);const old=views.get(k);if(old?.sig===sig)continue;if(old)drop(old);const {x,z}=plantAt(p),g=lonePlant(p.kind,{x,z,grown:(stage+.6)/6.6,index,seed:p.spot+3});g.userData.homeAction='plant-'+s.home.yard.plants.indexOf(p);const tap=house.unseen(new T.Mesh(new T.CylinderGeometry(.34,.34,PLANTS[p.kind].where==='back'?.7+1.2*stage/6:.7,10)));tap.position.set(x,.35+(PLANTS[p.kind].where==='back'?.6*stage/6:0),z);g.add(tap);planted.add(g);views.set(k,{g,sig});}for(const [k,v]of views)if(!seen.has(k)){drop(v);views.delete(k);}}
 const drop=v=>{planted.remove(v.g);v.g.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();});};house.targets.push(planted);
 // ---- her, at it
 let task=null,from=V(0,0,0),yaw0=0,stood=[],sat=[];
 function blend(k){d.samplePose('Idle',.2);stood.forEach(([o,a,b],i)=>{o.position.lerpVectors(a,sat[i][1],k);o.quaternion.slerpQuaternions(b,sat[i][2],k);});}
 function enter(now){task=now;from.copy(actor.position);yaw0=actor.rotation.y;if(now.id==='yard-bench'){d.samplePose('Idle',.2);stood=Object.values(d.bones).map(o=>[o,o.position.clone(),o.quaternion.clone()]);d.samplePose('Sit_Test',.65);sat=stood.map(([o])=>[o,o.position.clone(),o.quaternion.clone()]);}}
 const turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),hand=(side,x,y,z,k=1)=>{const h=d.bones['Hand_'+side].getWorldPosition(V(0,0,0));reachHand(d,actor,side,h.lerp(before(d,actor,x,y,z),k));};
 function mine(now,dt,time){
  if(!now?.id?.startsWith('yard-')||now.phase!=='doing'){if(task){if(now?.phase!=='exiting'||task.id==='yard-mow')parkMower();if(now?.phase!=='exiting')task=null;}return;}
  if(task!==now)enter(now);const t=now.duration-now.remaining,left=now.remaining,on=ease(t,.1,.8)*ease(left,.05,.7);
  if(now.id==='yard-mow'){spare.visible=now.part!=='back';const L=long[now.part],p=rideAt(L.plan,Math.max(0,t-.9)),go=ease(t,.6,1.1)*ease(left,0,.4),k=ease(t,0,.8);actor.position.set(T.MathUtils.lerp(from.x,p.x,k),0,T.MathUtils.lerp(from.z,p.z,k));actor.rotation.set(0,yaw0+turned(yaw0,p.yaw)*k,0);d.clips.Walk_Test?.setEffectiveTimeScale(.35+.6*go*p.v/PACE);
   pushMower(actor.position,actor.rotation.y,p.went,dt,go,.40);d.model.updateWorldMatrix(true,true);const [a,b]=grips();d.bones.Head.rotation.x+=.06;reachHand(d,actor,'R',a);reachHand(d,actor,'L',b);L.done=(t-.9)/(now.duration-1.2);L.lay(L.done);d.setExpression(t%9<5?'Happy':t%9<7?'Wide':'Laugh');s.position={x:p.x,z:p.z};now.anchor={x:p.x,z:p.z};now.detail='เข็นเครื่องตัดหญ้าไปทีละแถว';}
  else if(now.id==='yard-bench'){const B=GARDEN_SPOTS.bench;blend(on);actor.position.lerpVectors(from,V(B.x-.12,.285,B.z+.06),on);actor.position.y+=.08*Math.sin(Math.PI*on);actor.rotation.set(0,yaw0+turned(yaw0,0)*on,0);d.model.updateWorldMatrix(true,true);if(on>.5)for(const [side,x]of [['L',1],['R',-1]])hand(side,x*.13,.30,.30,(on-.5)*2);d.bones.Head.rotation.y+=.28*Math.sin(t*.45)*on;d.bones.Head.rotation.x-=.05*on;d.setExpression(t%13<8?'Happy':'Love');now.detail='นั่งรับลมดูดอกไม้';}
  else if(now.id==='yard-smell'){const low=on*(.5+.5*ease(Math.sin(t*1.1-1),-.2,.7));d.root.rotation.x=.20*low;for(const [side,x]of [['L',1],['R',-1]])hand(side,x*.11,.42,.34,on);d.bones.Head.rotation.x+=.14*low;d.setExpression(low>.75?'Love':'Fascinated');now.detail='ก้มดมดอกไม้';}
  else if(now.id==='yard-fountain'){const dip=on*(.6+.4*Math.sin(t*2.2));d.root.rotation.x=.10*on;hand('R',-.12,.42+.05*Math.sin(t*2.2),.46,on);hand('L',.12,.44,.34,on);d.bones.Head.rotation.x+=.08*on;if(Math.random()<dt*4&&dip>.7)clear.one(actor.localToWorld(V(-.1,.45,.5)),V((Math.random()-.5)*.7,1.1,(Math.random()-.5)*.7),{low:.1});d.setExpression(t%7<4?'Laugh':'Wide');now.detail='เอามือรองน้ำพุเล่น';}
  else if(now.id==='yard-scarecrow'){hand('R',-.44-.07*Math.sin(t*9),.80,.18,on*(t%4<2.6?1:.3));d.setExpression(t%4<2.6?'Laugh':'Happy');now.detail='โบกมือทักหุ่นไล่กา';}
 }
 const clear=createSpray(world,{count:40,life:.9});
 // ---- the gardener
 const who={w:null,phase:'',t:0,part:'',bed:0,jobs:[]},hat=()=>{const g=new T.Group(),straw=surface('cloth','#dfbf74',{scale:4});add(g,lathe([[0,.15],[.10,.14],[.16,.06],[.17,.0],[.34,-.03],[.35,-.045],[.17,-.015],[0,0]],36),straw);add(g,new T.TorusGeometry(.168,.016,8,34),surface('cloth','#6f9a5a',{scale:6}),0,.02,0).rotation.x=Math.PI/2;return g;};
 const can=wateringCan('#7da3b8');world.add(can);can.visible=false;
 function person(){if(who.w)return who.w;const v=hire('kla',world,[GATE.x,GATE.z,0]);v.g.name='Gardener';const h=hat();h.position.set(0,.53,0);h.rotation.x=-.08;v.head.add(h);who.w=createWalker(v,1.7);return who.w;}
 function send(jobs){const w=person();w.g.visible=true;w.g.position.set(GATE.x,.02,GATE.z);who.jobs=[...jobs];who.phase='coming';who.t=0;const first=jobs.find(j=>long[j]);w.go(first?long[first].plan.samples[0]:BEDS[1].anchor);}
 function next(){const j=who.jobs.shift();who.t=0;if(!j){who.phase='proud';return;}who.part=j;if(long[j]){who.phase='to-mow';who.w.go(long[j].plan.samples[0]);}else{who.phase='to-bed';who.bed=0;who.w.go(BEDS[0].anchor);}}
 function dismiss(){who.phase='';who.jobs=[];if(who.w)who.w.g.visible=false;can.visible=false;if(task?.id!=='yard-mow')parkMower();}
 // What has just been done, for whoever keeps count: 'here', 'front', 'back', 'beds', 'done' or 'gone'
 function gardener(dt,time){
  if(!who.phase)return '';const {w}=who,{g,v}=w;who.t+=dt;w.rest(time,1.7);let event='';
  if(who.phase==='coming'){if(!w.step(dt,time)){who.phase='hello';who.t=0;return 'here';}}
  else if(who.phase==='hello'){w.face(actor.position.x,actor.position.z,dt);w.wave(time);w.talk(time);if(who.t>2.6)next();}
  else if(who.phase==='to-mow'){if(!w.step(dt,time)&&task?.id!=='yard-mow'){who.phase='mow';who.t=0;}}
  else if(who.phase==='mow'){spare.visible=who.part!=='back';const L=long[who.part],p=rideAt(L.plan,who.t*1.25),go=who.t*1.25<L.plan.seconds;g.position.x=p.x;g.position.z=p.z;g.rotation.y=p.yaw;w.legs(time,.8);pushMower(p,p.yaw,p.went,dt,1);const [a,b]=grips();v.torso.rotation.x=.10;g.updateMatrixWorld(true);w.reach(0,a);w.reach(1,b);L.done=who.t*1.25/L.plan.seconds;L.lay(L.done);if(!go){event=who.part;parkMower();next();}}
  else if(who.phase==='to-bed'){can.visible=true;if(!w.step(dt,time)){who.phase='bed';who.t=0;}g.updateMatrixWorld(true);can.position.copy(handOf(v,0)).add(V(0,-.2,0));can.rotation.set(0,g.rotation.y,0);}
  else if(who.phase==='bed'){const b=BEDS[who.bed],k=ease(who.t,.2,.8)*(1-ease(who.t,5.2,5.8)),first=who.t<2.8;w.face(b.x,b.z,dt);v.torso.rotation.x=.24*k;g.updateMatrixWorld(true);const to=g.localToWorld(V(-.10,first?.26+.10*Math.abs(Math.sin(who.t*4)):.46,.42));w.reach(0,to,k);if(first){w.reach(1,g.localToWorld(V(.16,.28+.10*Math.abs(Math.cos(who.t*4)),.40)),k);if(who.t>1.4&&!pulled[b.id]){pulled[b.id]=true;weeded=-1;}}
   can.visible=!first;if(!first){can.position.copy(handOf(v,0)).add(V(0,-.17,0));can.rotation.set(.75,g.rotation.y,0,'YXZ');if(Math.random()<dt*36)clear.one(can.localToWorld(V((Math.random()-.5)*.03,.15,.21)),V(Math.sin(g.rotation.y)*.5+(Math.random()-.5)*.2,.1,Math.cos(g.rotation.y)*.5+(Math.random()-.5)*.2),{low:0});}
   if(who.t>5.9){if(++who.bed<BEDS.length){who.phase='to-bed';w.go(BEDS[who.bed].anchor);}else{can.visible=false;event='beds';for(const k in pulled)delete pulled[k];next();}}}
  else if(who.phase==='proud'){can.visible=false;w.face(actor.position.x,actor.position.z,dt);if(who.t<2.6){w.wave(time);w.talk(time);}else w.bow((who.t-2.6)/1.2);if(!who.told){who.told=true;event='done';}if(who.t>4){who.told=false;who.phase='leaving';w.go(GATE);}}
  else if(who.phase==='leaving'&&!w.step(dt,time)){dismiss();return 'gone';}
  return event;}
 let at=-9,sway=0;
 function update(now,dt,time){
  mine(now,dt,time);const event=gardener(dt,time);clip.update(dt);clear.update(dt);sway+=dt;
  for(const [part,L]of Object.entries(long)){const g=tall(s,part),k=g*g*.35+g*.65;L.grass.visible=k>.03;L.grass.scale.y=Math.max(.05,k);L.puff.visible=g>.45;L.puff.scale.y=Math.max(.05,k);if(L.done&&!(task?.id==='yard-mow'&&task.part===part)&&!(who.phase==='mow'&&who.part===part)){L.done=0;L.lay(0);}}
  const w=weeds(s);if(Math.abs(w-weeded)>.02){weeded=w;layWeeds(w);}
  if(time-at>1){at=time;showPlants(seasonIndex(s.day));house.grounds.thirsty(thirst(s));}
  return event;}
 return {update,send,dismiss,who,reset(){task=null;if(who.phase!=='mow')parkMower();},pull(id){pulled[id]=true;weeded=-1;},grown(){for(const k in pulled)delete pulled[k];weeded=-1;},long};
}
function dandelion(){const parts=[],put=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);parts.push({g,a,n});};put(new T.CylinderGeometry(.005,.006,.24,5).translate(0,.12,0),'#8aa05a');const b=new T.SphereGeometry(.030,10,8);b.scale(1,.55,1);b.translate(0,.25,0);put(b,'#f4cc3a');for(let i=0;i<9;i++){const p=new T.PlaneGeometry(.014,.034);p.rotateX(-1.1);p.translate(0,.25,.036);p.rotateY(i*.7);put(p,'#f7d85a');}
 const n=parts.reduce((s,p)=>s+p.n,0),pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let i=0;for(const p of parts){pos.set(p.g.attributes.position.array,i);nor.set(p.g.attributes.normal.array,i);col.set(p.a,i);i+=p.n*3;}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,3));return g;}
