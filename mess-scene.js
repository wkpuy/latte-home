import * as T from 'three';
import {add,lathe,pipe,makeBroom,makeMop} from './furniture.js?v=look41';
import {slab,woodMat,contactShade} from './bedroom.js?v=look41';
import {bakeColours,bake} from './rooms.js?v=look41';
import {roll} from './surfaces.js?v=look41';
import {createSpray} from './spray.js?v=look41';
import {dish} from './food.js?v=look41';
import {reachHand,before} from './character-contact.js?v=look41';
import {PACE,PRINTS,floorAt,along,wayLength} from './mess-state.js?v=look41';
const mat=(color,roughness=.6,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep;
const FLOOR=.027,CHINA='#f6f2e8';
// The rugs lie a little higher than the boards.
const RUGS=[[-2.6,1.7,1.15,.8],[-6.85,1.02,.83,.58]],ground=(x,z)=>RUGS.some(([a,b,w,d])=>((x-a)/w)**2+((z-b)/d)**2<1)||Math.abs(x+6.35)<.95&&Math.abs(z+1.95)<.68?.058:FLOOR;
// A cordless one: a head on the floor, a tube, and the motor and dust cup under the handle. Its foot is at 0, its length runs up.
function makeVacuum(g){
 const cream=mat('#f2ece0',.32),sage=mat('#8fa98c',.35),dark=mat('#3b3e40',.5),metal=mat('#c9cccd',.3,{metalness:.5}),coral=mat('#d98b73',.4);
 const head=new T.Group();head.userData.moves=true;g.add(head);add(head,slab(.27,.042,.10,.016),cream,0,.028,0);add(head,slab(.25,.012,.085,.004),dark,0,.006,0);add(head,slab(.27,.014,.018,.006),coral,0,.03,.05);for(const s of [-1,1]){const w=add(head,new T.CylinderGeometry(.018,.018,.014,14),dark,s*.1,.018,-.055);w.rotation.z=Math.PI/2;}
 add(g,new T.SphereGeometry(.028,16,12),dark,0,.05,0);add(g,new T.CylinderGeometry(.015,.015,.26,16),metal,0,.185,0);add(g,new T.CylinderGeometry(.023,.023,.05,16),sage,0,.32,0);
 // motor, then the cup one sees the dust in, on the far side of the tube; above them the grip
 add(g,new T.CylinderGeometry(.054,.046,.14,24),cream,0,.415,.004);add(g,new T.CylinderGeometry(.055,.055,.016,24),coral,0,.485,.004);const cup=add(g,new T.CylinderGeometry(.052,.052,.15,24),mat('#cfe0e2',.08,{transparent:true,opacity:.38,depthWrite:false}),0,.40,.108);cup.castShadow=false;add(g,new T.CylinderGeometry(.02,.03,.11,16),sage,0,.41,.108);const dust=add(g,new T.CylinderGeometry(.046,.046,.035,20),mat('#a99a86',1),0,.345,.108);add(g,new T.CylinderGeometry(.054,.054,.018,24),dark,0,.32,.108);add(g,new T.CylinderGeometry(.054,.054,.026,24),cream,0,.485,.108);
 add(g,pipe([[0,.49,0],[0,.60,0],[0,.70,-.005],[0,.745,-.04],[0,.73,-.085],[0,.62,-.095],[0,.50,-.07],[0,.455,-.03]],.0155,34),cream);add(g,slab(.055,.05,.085,.014),dark,0,.455,-.05);
 dust.userData.moves=true;return {head,dust};}
function makePan(g){const c=mat('#8fb0bd',.45,{side:T.DoubleSide}),d=mat('#6f93a1',.45);add(g,slab(.27,.01,.2,.004),c,0,.008,0).rotation.x=-.03;add(g,slab(.27,.07,.012,.005),c,0,.04,-.1);for(const s of [-1,1])add(g,slab(.012,.05,.2,.004),c,s*.13,.03,0);add(g,slab(.27,.006,.02,.002),d,0,.005,.105);const stick=add(g,new T.CylinderGeometry(.011,.011,.5,12),woodMat('#b69872'),0,.3,-.125);stick.rotation.x=-.05;add(g,new T.SphereGeometry(.016,12,10),d,0,.55,-.137);}
// A puddle: an uneven round with a soft raised edge.
function blob(seed){const g=new T.CircleGeometry(1,64),n=new T.RingGeometry(.0001,1,64,9);g.dispose();const p=n.attributes.position,r=roll(seed),a1=r()*6,a2=r()*6;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),l=Math.hypot(x,y),a=Math.atan2(y,x),k=1+.16*Math.sin(a*3+a1)+.09*Math.sin(a*5+a2)+.04*Math.sin(a*9);p.setXYZ(i,x*k,Math.pow(Math.max(0,1-l*l),.4),-y*k);}n.computeVertexNormals();return n;}
export function createMessScene(s,d,house,actor){
 const world=house.world,all=new T.Group();all.name='Messes';world.add(all);const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=V(),S=V(),UP=V(0,1,0),NONE=new T.Matrix4().makeScale(0,0,0);
 const many=(g,m,n,shadow=true)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.castShadow=shadow;o.receiveShadow=true;o.raycast=()=>{};for(let i=0;i<n;i++)o.setMatrixAt(i,NONE);all.add(o);return o;};
 const touch=(o,kind)=>{o.userData.homeAction='mess-'+kind;house.targets.push(o);return o;};
 // ---- what she cleans with, and where it hangs
 const stand=new T.Group();stand.name='ToolStand';stand.position.set(8.28,0,-.24);stand.userData.homeAction='tools';world.add(stand);house.targets.push(stand);
 {const oak=woodMat('#b98b62');contactShade(stand,.6,.5,0,0,.4);for(const x of [-.2,.2]){add(stand,slab(.03,.64,.03,.008),oak,x,.32,-.13);add(stand,slab(.035,.03,.24,.008),oak,x,.035,-.04);}add(stand,slab(.44,.06,.022,.008),oak,0,.6,-.13);add(stand,slab(.44,.022,.05,.008),oak,0,.03,.03);for(const x of [-.14,0,.14])add(stand,new T.CylinderGeometry(.007,.007,.06,8),oak,x,.6,-.1).rotation.x=Math.PI/2;bake(stand);}
 const tools={};for(const [name,build,lift,x]of [['broom',makeBroom,.36,-.14],['mop',makeMop,.19,0],['vacuum',null,0,.14]]){const g=new T.Group();g.name='Tool-'+name;world.add(g);let parts=null;if(build){const inner=new T.Group();inner.position.y=lift;g.add(inner);build(inner);bakeColours(inner);}else{parts=makeVacuum(g);bakeColours(parts.head);bakeColours(g);}g.userData.homeAction='tools';house.targets.push(g);tools[name]={g,x,...parts,long:{broom:.95,mop:.76,vacuum:.70}[name]};}
 const park=t=>{t.g.scale.setScalar(1);t.g.position.set(stand.position.x+t.x,FLOOR,stand.position.z-.02);t.g.rotation.set(-.13,0,0);if(t.head)t.head.rotation.set(.13,0,0);};Object.values(tools).forEach(park);
 const pan=new T.Group();all.add(pan);makePan(pan);pan.visible=false;
 // ---- the messes themselves
 const puddle=touch(new T.Mesh(blob(12),mat('#ecddbc',.28,{transparent:true,opacity:.95})),'food');puddle.receiveShadow=true;all.add(puddle);const wee=touch(new T.Mesh(blob(31),mat('#e3c65a',.08,{transparent:true,opacity:.62,depthWrite:false})),'pee');wee.renderOrder=2;all.add(wee);const weeTap=touch(new T.Mesh(new T.CircleGeometry(.3,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})),'pee');all.add(weeTap);let weeing=0;const bits=many(new T.SphereGeometry(1,9,7),mat('#ffffff',.6),20);
 const bitAt=(()=>{const r=roll(77);return Array.from({length:20},()=>{const a=r()*6.283,l=Math.sqrt(r())*.27;return {x:Math.cos(a)*l,z:Math.sin(a)*l,s:.009+r()*.012,far:l};});})();
 // The plate is cut the way china breaks: five uneven pieces and a handful of chips.
 const plateLine=[[0,.0],[.07,0],[.075,.006],[.13,.012],[.185,.034],[.187,.04],[.18,.042],[.128,.021],[.072,.014],[0,.013]],china=mat(CHINA,.2,{side:T.DoubleSide}),pieces=new T.Group();all.add(pieces);touch(pieces,'shards');
 {const cuts=[0,1.05,2.5,3.35,4.7,6.283];for(let i=0;i<5;i++){const g=new T.LatheGeometry(plateLine.map(p=>new T.Vector2(...p)),12,cuts[i],cuts[i+1]-cuts[i]),mid=(cuts[i]+cuts[i+1])/2,cx=Math.sin(mid)*.09,cz=Math.cos(mid)*.09;g.translate(-cx,0,-cz);const o=add(pieces,g,china);o.userData.rest={x:cx+Math.sin(mid)*(.09+.05*(i%3)),z:cz+Math.cos(mid)*(.08+.06*(i%2)),yaw:(i*1.7)%2-1,tilt:i%2?.16:-.1,flip:i===3};o.userData.whole={x:cx,z:cz};}}
 const messTap=touch(new T.Mesh(new T.CircleGeometry(.36,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})),'shards');all.add(messTap);const crumbTap=touch(new T.Mesh(messTap.geometry,messTap.material),'crumbs');all.add(crumbTap);
 const chips=many(new T.TetrahedronGeometry(.016),china,14),chipAt=(()=>{const r=roll(31);return Array.from({length:14},()=>{const a=r()*6.283,l=.12+r()*.3;return {x:Math.cos(a)*l,z:Math.sin(a)*l,a:r()*6,s:.5+r()*.8};});})();
 const crumbs=many(new T.IcosahedronGeometry(1,0),mat('#c99a5b',.9),34),crumbAt=(()=>{const r=roll(9);return Array.from({length:34},(_,i)=>{const a=r()*6.283,l=Math.sqrt(r())*.34;return {x:Math.cos(a)*l,z:Math.sin(a)*l,s:.004+r()*.008,c:['#d8b27a','#f3ead6','#b07a45'][i%3]};});})();{const c=new T.Color();crumbAt.forEach((q,i)=>crumbs.setColorAt(i,c.set(q.c)));}
 // Her own round feet, in mud: a sole and three toes.
 const sole=(()=>{const one=new T.Shape();one.absellipse(0,-.012,.034,.044,0,Math.PI*2);const toes=[-.026,0,.026].map((x,i)=>{const t=new T.Shape();t.absellipse(x,.042+(i===1?.009:0),.0115,.014,0,Math.PI*2);return t;}),g=new T.ShapeGeometry([one,...toes],14);g.rotateX(-Math.PI/2);g.rotateY(Math.PI);return g;})();
 const prints=many(sole,mat('#6a4d34',.95,{transparent:true,opacity:.72,depthWrite:false}),PRINTS,false);prints.renderOrder=2;const printTap=touch(new T.Mesh(new T.PlaneGeometry(.9,.9).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})),'paws');all.add(printTap);
 const pool=many(blob(23),mat('#86a3a8',.02,{transparent:true,opacity:.42,depthWrite:false,metalness:.1}),PRINTS,false);pool.renderOrder=2;const poolTap=touch(new T.Mesh(messTap.geometry,messTap.material),'water');all.add(poolTap);const left=Array(PRINTS).fill(1);
 // Where a mop has been shines until it dries, and where there is dust to take up one sees it go.
 const wet=many(blob(5).scale(1,.0001,1),mat('#dfeceb',.03,{transparent:true,opacity:.075,depthWrite:false}),40,false);wet.renderOrder=2;const damp=Array.from({length:40},()=>({x:0,z:0,r:0,a:0,age:99}));let nextDamp=0,lastDamp=null;
 const dust=many(new T.IcosahedronGeometry(1,0),mat('#8d8171',1),90,false);let motes=[];
 const drops=createSpray(all,{count:80,size:.016,color:'#ecddbc',life:1.2});const dropColour=all.children.at(-1).material;dropColour.emissive=dropColour.color;dropColour.emissiveIntensity=.35;dropColour.roughness=.35;dropColour.opacity=.95;
 const held=new T.Group();all.add(held);const spare=add(new T.Group(),lathe(plateLine,40),china.clone()),cloth=add(all,slab(.15,.02,.13,.008),mat('#a9c0b0',1));cloth.visible=held.visible=false;
 // ---- hands on a stick
 const local=(x,y,z)=>before(d,actor,x,y,z),reach=(side,p)=>reachHand(d,actor,side,p),X=V(),Y=V(),Z=V(),flat=new T.Quaternion();
 function hold(t,foot,grip,both=true){
  Y.copy(grip).sub(foot).normalize();X.set(1,0,0).applyQuaternion(actor.quaternion);Z.crossVectors(X,Y).normalize();X.crossVectors(Y,Z).normalize();t.g.position.copy(foot);t.g.quaternion.setFromRotationMatrix(M.makeBasis(X,Y,Z));t.g.scale.setScalar(1);
  if(t.head)t.head.quaternion.copy(t.g.quaternion).invert().multiply(flat.copy(actor.quaternion));
  const u=Math.min(t.long,foot.distanceTo(grip));reach('R',foot.clone().addScaledVector(Y,u));if(both)reach('L',foot.clone().addScaledVector(Y,u-.19).add(V(.02,0,0).applyQuaternion(actor.quaternion)));}
 const carrying=t=>[local(-.30,.10,.30),local(-.23,t.long*.86,.27)];
 // At work: `x` to her left, `z` before her, drawn back from whatever stands in the way.
 let out=.5;function work(t,x,z,dt){const at=r=>{const q=actor.localToWorld(P.set(x,0,r));return floorAt(q,.1);};let r=z;while(r>.30&&!at(r))r-=.04;out=T.MathUtils.damp(out,r,14,dt);const foot=actor.localToWorld(V(x,0,out));foot.y=ground(foot.x,foot.z);const h=t.head?Math.sqrt(Math.max(.1,t.long**2-(out-.29)**2)):.60;hold(t,foot,local(-.09+x*.25,h,.29));return foot;}
 let active=null,broken=false,yaw=0,seen=0,lead=null;const start=V();
 function reset(){active=null;lead=null;held.visible=cloth.visible=pan.visible=false;held.clear();motes=[];}
 function dampen(x,z,r){if(lastDamp&&Math.hypot(lastDamp.x-x,lastDamp.z-z)<.13)return;lastDamp={x,z};Object.assign(damp[nextDamp=(nextDamp+1)%damp.length],{x,z,r,a:seen*3,age:0});}
 const crockery=(kind,gone,at)=>{   // the pieces: thrown outwards for 0..1, then gathered into the pan
  const m=s.home.mess.shards;pieces.visible=chips.visible=messTap.visible=!!m;if(m)messTap.position.set(m.x,FLOOR+.004,m.z);for(let i=0;i<14;i++){const q=chipAt[i],g=m?T.MathUtils.clamp(gone*1.5-i/14*.5,0,1):1,k=kind;chips.setMatrixAt(i,!m?NONE:M.compose(P.set(T.MathUtils.lerp(m.x+q.x*k,at?.x??m.x,g),FLOOR+.006+.22*k*(1-k)*q.s*2+.02*g,T.MathUtils.lerp(m.z+q.z*k,at?.z??m.z,g)),Q.setFromEuler(E.set(q.a+k*4,q.a*2,k*3)),S.setScalar(q.s)));}chips.instanceMatrix.needsUpdate=true;if(!m)return;
  pieces.children.forEach((o,i)=>{const r=o.userData.rest,w=o.userData.whole,g=T.MathUtils.clamp(gone*1.7-i*.16,0,1),e=ease(g,0,1),x=m.x+T.MathUtils.lerp(w.x,r.x,kind),z=m.z+T.MathUtils.lerp(w.z,r.z,kind);
   o.position.set(T.MathUtils.lerp(x,(at?.x??x)+(i-2)*.03,e),FLOOR+.002+(r.flip?.04*kind:0)+.3*kind*(1-kind)+.022*e+.012*i*e,T.MathUtils.lerp(z,(at?.z??z)+(i%2)*.04-.02,e));o.rotation.set((r.flip?Math.PI*kind:0)+r.tilt*kind,r.yaw*kind,0);o.scale.setScalar(1-.18*e);});};
 let burst=1,tint=new T.Color();
 function draw(cleaning,p,at,foot,dt){
  const m=s.home.mess;china.color.set(m.shards?.color??CHINA);crockery(burst,cleaning==='shards'?p:0,at);
  wee.visible=weeTap.visible=!!m.pee;weeing=m.pee?Math.min(1,weeing+dt*.7):0;if(m.pee){const k=(cleaning==='pee'?1-p:1)*ease(weeing,0,1);wee.position.set(m.pee.x,FLOOR+.001,m.pee.z);weeTap.position.set(m.pee.x,FLOOR+.004,m.pee.z);wee.scale.set(.15*k+.001,.005,.12*k+.001);wee.rotation.y=(1-k)*1.2;}
  puddle.visible=bits.visible=!!m.food;if(m.food){const k=cleaning==='food'?1-p:1,grow=ease(burst,0,1),c=m.food.color??'#ecddbc';puddle.material.color.set(c);puddle.position.set(m.food.x,FLOOR,m.food.z);puddle.scale.set(.25*k*grow+.001,.012*k+.0005,.21*k*grow+.001);puddle.rotation.y=(1-k)*1.4;
   bitAt.forEach((q,i)=>{const on=i/20<k*1.05;bits.setMatrixAt(i,on?M.compose(P.set(m.food.x+q.x*grow,FLOOR+q.s*.5,m.food.z+q.z*grow),Q.identity(),S.set(q.s*1.2,q.s*.8,q.s)):NONE);bits.setColorAt(i,tint.set(c).offsetHSL(0,0,[-.16,.08,-.05][i%3]));});bits.instanceColor.needsUpdate=true;}else for(let i=0;i<20;i++)bits.setMatrixAt(i,NONE);bits.instanceMatrix.needsUpdate=true;
  crumbs.visible=crumbTap.visible=!!m.crumbs;if(m.crumbs){crumbTap.position.set(m.crumbs.x,FLOOR+.004,m.crumbs.z);crumbAt.forEach((q,i)=>{const x=m.crumbs.x+q.x,z=m.crumbs.z+q.z;if(cleaning!=='crumbs')q.gone=0;else if(!q.gone&&(foot&&Math.hypot(foot.x-x,foot.z-z)<.15||p>.93))q.gone=.01;if(q.gone)q.gone=Math.min(1,q.gone+dt*6);const g=q.gone??0;crumbs.setMatrixAt(i,g===1?NONE:M.compose(P.set(T.MathUtils.lerp(x,foot?.x??x,g),FLOOR+q.s*.6,T.MathUtils.lerp(z,foot?.z??z,g)),Q.identity(),S.setScalar(q.s*(1-g*.6))));});crumbs.instanceMatrix.needsUpdate=true;}
  pool.visible=poolTap.visible=!!m.water;if(m.water){const w=m.water.points,o=w[0],far=q=>Math.hypot(q[0]-o[0],q[1]-o[1]),gone=Math.hypot(actor.position.x-o[0],actor.position.z-o[1]);poolTap.position.set(o[0],FLOOR+.004,o[1]);for(let i=0;i<PRINTS;i++){const q=w[i];if(!q){pool.setMatrixAt(i,NONE);continue;}
    if(cleaning!=='water')left[i]=1;else if(foot&&Math.hypot(foot.x-q[0],foot.z-q[1])<q[2]+.1||p>.08&&gone>far(q)+.05||p>.9)left[i]=Math.max(0,left[i]-dt*1.6);
    pool.setMatrixAt(i,left[i]?M.compose(P.set(q[0],FLOOR+.0008,q[1]),Q.setFromAxisAngle(UP,i*2.1),S.set(q[2]*left[i],.004,q[2]*(.8+.05*(i%3))*left[i])):NONE);}pool.instanceMatrix.needsUpdate=true;}
  const pts=m.paws?.points??[];prints.visible=!!pts.length;printTap.visible=!!pts.length;if(pts.length){const mid=pts[pts.length>>1];printTap.position.set(mid[0],FLOOR+.002,mid[1]);if(cleaning!=='paws')wiped.clear();for(let i=0;i<PRINTS;i++){const q=pts[i];if(q&&cleaning==='paws'&&(foot&&Math.hypot(foot.x-q[0],foot.z-q[1])<.17||p>.05&&Math.hypot(actor.position.x-pts[0][0],actor.position.z-pts[0][1])>Math.hypot(q[0]-pts[0][0],q[1]-pts[0][1])+.08||p>.96))wiped.add(i);prints.setMatrixAt(i,q&&!wiped.has(i)?M.compose(P.set(q[0],ground(q[0],q[1])+.001,q[1]),Q.setFromAxisAngle(UP,q[2]),S.setScalar(1.15-.03*i)):NONE);}prints.instanceMatrix.needsUpdate=true;}
 }
 const wiped=new Set();
 function settle(dt){let any=false;damp.forEach((q,i)=>{q.age+=dt;const k=q.age<26?Math.min(1,q.age*4)*(1-ease(q.age,9,26)):0;if(k)any=true;wet.setMatrixAt(i,k?M.compose(P.set(q.x,FLOOR+.0006+i*.00002,q.z),Q.setFromAxisAngle(UP,q.a),S.set(q.r*k,1,q.r*k)):NONE);});wet.visible=any;if(any)wet.instanceMatrix.needsUpdate=true;
  dust.visible=motes.length>0;if(motes.length){for(let i=0;i<90;i++){const q=motes[i];dust.setMatrixAt(i,q&&q.k>0?M.compose(P.set(q.x,ground(q.x,q.z)+.003,q.z),Q.identity(),S.set(q.s*q.k,q.s*.5*q.k,q.s*q.k)):NONE);}dust.instanceMatrix.needsUpdate=true;}}
 function strew(way){const r=roll(Math.floor(way[0].x*50)+400),l=wayLength(way);motes=Array.from({length:90},()=>{const p=along(way,r()*l),x=p.x+(r()-.5)*.4+Math.sin(p.turn)*.4,z=p.z+(r()-.5)*.4+Math.cos(p.turn)*.4;return {x,z,s:.004+r()*.009,k:floorAt({x,z},.02)?1:0};});}
 function broke(task){if(task.broken)return;task.broken=true;task.broke(task.meal&&dish(task.meal).userData.china);burst=0;}
 // She lets go: it slides off her hands, drops, and she jumps.
 function letGo(task,t,when,thing,dt){
  const fall=.42,hit=when+fall,at=task.at;d.samplePose('Idle',.2);const k=t-when;held.visible=t<hit;
  if(held.children[0]!==thing){held.clear();held.add(thing);}held.scale.setScalar(1);
  if(k<0){held.position.copy(local(0,.67,.30));held.quaternion.copy(actor.quaternion);const wob=ease(t,when-.5,when);held.rotateZ(Math.sin(t*17)*.10*wob);held.rotateX(.3*wob);d.root.rotation.x=.12*wob;}
  else if(t<hit){const u=k/fall,from=local(0,.66,.32);held.position.set(T.MathUtils.lerp(from.x,at.x,u),T.MathUtils.lerp(from.y+.06*Math.sin(u*Math.PI),FLOOR+.03,u*u),T.MathUtils.lerp(from.z,at.z,u));held.quaternion.copy(actor.quaternion);held.rotateX(.3+u*1.5);}
  if(t>=hit&&!task.broken){broke(task);if(task.meal){dropColour.color.set(s.home.mess.food?.color??'#ecddbc');drops.toss(V(at.x,FLOOR+.03,at.z),30,.55,1.7,FLOOR);}else{dropColour.color.set(CHINA);drops.toss(V(at.x,FLOOR+.03,at.z),16,.7,1.5,FLOOR);}}
  const after=t-hit,grab=ease(k,0,.2),jump=after>0&&after<.4?Math.sin(after/.4*Math.PI):0,cheeks=ease(after,.05,.35)*(1-ease(after,3.0,3.8)),droop=ease(after,2.0,2.8);
  if(k<0||k<.2)for(const side of ['R','L']){const p=held.position.clone().add(V(side==='L'?.16:-.16,0,0).applyQuaternion(actor.quaternion));reach(side,p);}
  else{for(const side of ['R','L']){const q=side==='L'?1:-1,open=local(q*.24,.60,.36),face=local(q*.25,.72,.33),rest=d.bones['Hand_'+side].getWorldPosition(V());reach(side,open.lerp(face,cheeks).lerp(rest,1-Math.max(cheeks,1-ease(after,.05,.35))));}d.root.rotation.x=.12*(1-grab);}
  const back=ease(after,0,.4)*.14*(1-ease(t,task.duration-.8,task.duration));d.root.position.y=.09*jump;actor.position.set(start.x-Math.sin(actor.rotation.y)*back,0,start.z-Math.cos(actor.rotation.y)*back);
  d.bones.Head.rotation.x+=.16*ease(k,0,.3)+.10*droop;if(droop)d.bones.Head.rotation.z+=.05*Math.sin(t*2)*droop;d.setExpression(k<-.1?'Happy':after<1.9?'Wide':'Sad');task.detail=k<0?'ถือจานอยู่ดี ๆ':after<1.9?'ตกใจ จานหล่นพื้นแล้ว':'ไม่เป็นไร เดี๋ยวเก็บให้สะอาด';}
 const inUse=task=>task?.phase==='walking'?task.tool:task?.phase==='doing'?task.tool??task.takes:null;
 function update(task,dt,time){
  seen+=dt;drops.update(dt);burst=Math.min(1,burst+dt*3.2);const now=inUse(task);for(const [n,t]of Object.entries(tools))if(n!==now)park(t);
  let cleaning='',p=0,at=null,foot=null;
  if(!task||active&&active!==task)reset();
  if(task?.phase==='walking'&&task.tool){const t=tools[task.tool],[a,b]=carrying(t);hold(t,a,b,false);}
  if(task?.phase==='doing'&&(/^(mishap|tool|clean|chore)-/.test(task.id)||task.spill)){
   if(active!==task){reset();active=task;start.copy(actor.position);yaw=actor.rotation.y;out=.5;lastDamp=null;if(task.id==='chore-vacuum'||task.id==='chore-sweep')strew(task.way);}
   const t=task.duration-task.remaining,t0=tools[task.tool??task.takes];
   if(task.id==='mishap-drop'){letGo(task,t,.55,dish(task.meal),dt);}
   else if(task.id==='mishap-plate'){const c=house.fixtureGroups.sink.getObjectByName('CleanPlate');if(c)c.visible=false;letGo(task,t,2.1,spare,dt);cloth.visible=t<2.1;if(cloth.visible){const q=local(.05+.07*Math.sin(t*6),.70,.36+.05*Math.cos(t*6));cloth.position.copy(q);cloth.quaternion.copy(actor.quaternion);reach('L',q);d.setExpression('Happy');}}
   else if(task.spill){const over=task.duration-6.2;if(t>over-1&&t<over+1.4){const g=house.fixtureGroups.counter,from=g.localToWorld(V(.3+.2*Math.cos(t*31),1.14,.27+.2*Math.sin(t*31)));if(!task.broken&&t>over){task.broken=true;task.at=task.spill.over(task);burst=0;dropColour.color.set(s.home.mess.food?.color??'#ecddbc');}
     if(t>over)for(let i=0;i<4;i++)if(Math.random()<dt*18){const T0=.42,a=task.at;drops.one(from,V((a.x-from.x)/T0*(.8+Math.random()*.4),1.0+Math.random()*.5,(a.z-from.z)/T0*(.8+Math.random()*.4)),{low:FLOOR,last:1});}}
    if(t>over&&t<over+2.2)d.setExpression('Wide');}
   else if(task.id==='tool-fetch'||task.id==='tool-back'){d.samplePose('Idle',.2);const back=task.id==='tool-back',k=back?1-ease(t,.1,.8):ease(t,.7,1.4),[a,b]=carrying(t0),g0=V(stand.position.x+t0.x,FLOOR,stand.position.z-.02),g1=g0.clone().add(V(0,t0.long*.9,-.1));hold(t0,g0.lerp(a,k),g1.lerp(b,k),false);d.bones.Head.rotation.x+=.08*(1-k);task.detail=back?'แขวนเก็บเข้าที่':'หยิบของออกมาใช้';}
   else{   // at work on a floor
    const sweep=task.tool==='broom',mop=task.tool==='mop',run=task.duration-2.2;p=T.MathUtils.clamp((t-.9)/run,0,1);
    if(task.way){const l=wayLength(task.way),v=Math.min(PACE,l/run),q=along(task.way,(t-.9)*v),going=t>.9&&!q.end;d.samplePose(going?'Walk_Test':'Idle',going?(t*.62)%d.clips.Walk_Test.getClip().duration:.2);
     if(t>.9)yaw+=Math.atan2(Math.sin(q.turn-yaw),Math.cos(q.turn-yaw))*(1-Math.exp(-dt*6));actor.position.set(q.x,0,q.z);actor.rotation.set(0,yaw,0);task.anchor={x:q.x,z:q.z};}
    else d.samplePose('Idle',.2);
    d.model.updateWorldMatrix(true,true);const x=mop?.19*Math.sin(t*3.1):sweep?-.02+.13*Math.sin(t*3.4):.05*Math.sin(t*1.6),z=mop?.50+.05*Math.cos(t*3.1):sweep?.50+.06*Math.cos(t*3.4):.52+.10*Math.sin(t*2.7);
    cleaning=task.id.startsWith('clean-')?task.id.slice(6):'';
    if(cleaning==='crumbs')foot=work(t0,.26*Math.sin(t*1.3),.56+.16*Math.sin(t*2.6),dt);
    else if(cleaning==='shards'){pan.visible=true;const up=ease(t,task.duration-1.5,task.duration-.7);pan.position.copy(actor.localToWorld(V(.20,FLOOR+.16*up,.46)));pan.quaternion.copy(actor.quaternion);pan.rotateX(-.25*up);foot=work(t0,.05+.17*Math.sin(t*3.2),.60+.09*Math.cos(t*3.2),dt);reach('L',pan.localToWorld(V(0,.54,-.137)));at=pan.localToWorld(V(0,.012,-.01));p=T.MathUtils.clamp((t-1)/(task.duration-3),0,1);}
    else foot=work(t0,x,z,dt);
    if(mop)dampen(foot.x,foot.z,.15);for(const q of motes)if(q.k>0&&Math.hypot(q.x-foot.x,q.z-foot.z)<.19)q.k=Math.max(0,q.k-dt*7);
    if(t0.dust)t0.dust.scale.y=.6+1.6*p;d.bones.Head.rotation.x+=.13;d.setExpression(cleaning&&p<.6?'':p>.85?'Happy':'');task.detail={vacuum:'เครื่องดูดฝุ่นร้องหึ่ง ๆ',mop:'ถูไปถูมาจนพื้นเงา',broom:'กวาดฟืด ๆ ทีละแถว'}[task.tool];}
  }
  draw(cleaning,p,at,foot,dt);settle(dt);
 }
 // Finished, she keeps hold of what she has to hang back; stopped half way, it goes out of her hands.
 function leave(a,finished){held.visible=cloth.visible=false;const name=active&&(active.tool??active.takes);if(!name||active.id==='tool-back')return;const t=tools[name];if(pan.visible)pan.scale.setScalar(1);
  if(finished){lead??={g:t.g.position.clone(),q:t.g.quaternion.clone()};const [a1,b]=carrying(t),from=lead.g.clone(),top=V(0,t.long,0).applyQuaternion(lead.q).add(lead.g);hold(t,from.lerp(a1,a),top.lerp(b,a),false);pan.visible=a<.5&&pan.visible;}
  else{t.g.scale.setScalar(Math.max(.001,1-a));if(pan.visible)pan.visible=a<.5;}}
 return {update,reset,leave,tools};
}
