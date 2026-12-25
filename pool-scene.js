import * as T from 'three';
import {POOL} from './house-layout.js?v=look33';
import {WATER,FLOOR,MIDDLE,RING,SWIM,swimAt} from './pool-state.js?v=look33';
import {surface,water,air,noise,roll,draw} from './surfaces.js?v=look33';
import {add,pipe,cushion,flagstone,steel} from './furniture.js?v=look33';
import {slab,woodMat,contactShade} from './bedroom.js?v=look33';
import {bakeColours} from './rooms.js?v=look33';
import {createSpray} from './spray.js?v=look33';
import {reachHand} from './character-contact.js?v=look33';

const stripes=(a,b)=>new T.MeshStandardMaterial({roughness:.9,map:draw('stripes'+a+b,128,8,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(i*w/8,0,w/8,h);}})});
// How far the backs of the chairs are let down, and how far she lies back in one.
const LEAN=.50,RECLINE=1.04;
export function createPool(d,house,actor){
 const {x0,x1,z0,z1,deck,loungers}=POOL,W=x1-x0,L=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,pool=new T.Group();pool.name='Pool';house.world.add(pool);
 house.garden.bare.push((x,z)=>x>deck.x0-.12&&x<deck.x1+.12&&z>deck.z0-.12&&z<deck.z1+.12,(x,z)=>x>8.6&&x<9.8&&Math.abs(z-1.78)<.34);
 for(const [x,z,r]of [[10.3,-3.55,.36],[11.5,-3.6,.42],[12.9,-3.55,.38],[14.2,-3.6,.44],[15.6,-3.55,.38],[16.75,-2.3,.4],[16.8,-.2,.34],[16.75,2.1,.42],[16.6,4.1,.38]])house.garden.bushes.push({x,y:-.06,z,r});
 const fixed=new T.Group();pool.add(fixed);const stone=surface('tile','#ddd0ba',{share:false,scale:.62}),edge=surface('stone','#efe8da',{scale:1.6,bump:.6}),tile=surface('tile','#8fd0d6',{share:false,scale:1.7}),band=surface('tile','#4f9fb0',{share:false,scale:3.2}),chrome=steel();
 // Paving all the way round, and a rounded lip where one sits with one's feet in.
 for(const [a,b,c,e]of [[deck.x0,x0,deck.z0,deck.z1],[x1,deck.x1,deck.z0,deck.z1],[x0,x1,deck.z0,z0],[x0,x1,z1,deck.z1]]){const o=add(fixed,new T.BoxGeometry(b-a,.2,e-c),stone,(a+b)/2,-.105,(c+e)/2);o.name='PoolDeck';}
 for(const [a,b,c,e]of [[x0-.2,x0+.03,z0-.2,z1+.2],[x1-.03,x1+.2,z0-.2,z1+.2],[x0,x1,z0-.2,z0+.03],[x0,x1,z1-.03,z1+.2]])add(fixed,slab(b-a,.07,e-c,.03),edge,(a+b)/2,-.018,(c+e)/2);
 for(const [i,x]of [9.02,9.4].entries()){const f=add(fixed,flagstone(.2,.32,i+31),stone,x,-.045,1.78);f.receiveShadow=true;}
 // The basin: walls that are seen only from inside it, a darker course at the waterline, and the way in.
 const wall=(w,x,z,turn)=>{const g=add(fixed,new T.PlaneGeometry(w,-FLOOR),tile,x,FLOOR/2,z);g.rotation.y=turn;const b=add(fixed,new T.PlaneGeometry(w,.13),band,x+Math.sin(turn)*.004,-.115,z+Math.cos(turn)*.004);b.rotation.y=turn;g.castShadow=b.castShadow=false;};
 wall(L,x0,cz,Math.PI/2);wall(L,x1,cz,-Math.PI/2);wall(W,cx,z0,0);wall(W,cx,z1,Math.PI);
 const bottom=add(fixed,new T.PlaneGeometry(W,L),tile,cx,FLOOR,cz);bottom.rotation.x=-Math.PI/2;bottom.castShadow=false;
 for(let i=0;i<3;i++){const y=-.24*(i+1);add(fixed,slab(1.16,y-FLOOR,.29,.02),surface('tile','#c8e9ea',{share:false,scale:1.7}),x0+.6,(y+FLOOR)/2,z0+.145+i*.285);}
 for(const x of [x0+.12,x0+1.12])add(fixed,pipe([[x,0,z0-.32],[x,.44,z0-.3],[x,.5,z0-.2],[x,.42,z0+.1],[x,-.05,z0+.72],[x,-.62,z0+.78]],.018),chrome);
 // what lies about on the edge
 const beds=loungers.map((l,i)=>{const g=new T.Group();g.position.set(l.x,0,l.z);pool.add(g);const oak=woodMat('#b98b62');contactShade(g,1.0,1.95,0,0,.5,.004);for(const s of [-1,1]){add(g,slab(.05,.06,1.5,.015),oak,s*.31,.25,.12);for(const z of [-.5,.78])add(g,slab(.05,.24,.05,.012),oak,s*.31,.12,z);}
  const cloth=stripes('#f6efe0',i?'#e9a59a':'#7fb2b8'),back=new T.Group();add(g,cushion(.64,.09,1.06,{puff:.3,seed:91+i}),cloth,0,.32,.34);back.position.set(0,.29,-.16);back.rotation.x=LEAN;g.add(back);add(back,cushion(.64,.09,.74,{puff:.3,seed:93+i}),cloth,0,.05,-.36);add(back,slab(.66,.03,.76,.012),oak,0,-.01,-.36);add(back,cushion(.42,.08,.2,{puff:.45,seed:95+i}),new T.MeshStandardMaterial({color:i?'#7fb2b8':'#e79a86',roughness:.9}),0,.12,-.62);
  for(const s of [-1,1])add(g,slab(.035,.4,.035,.01),oak,s*.27,.30,-.62).rotation.x=-.35;
  if(i){const towel=add(g,slab(.34,.05,.24,.02),stripes('#fff7ec','#f0b9a4'),0,.39,.66);towel.rotation.y=.12;}
  bakeColours(g);g.userData.homeAction='lounger-'+i;house.targets.push(g);return g;});
 {const x=15.08,z=-.62,g=new T.Group();g.position.set(x,0,z);fixed.add(g);contactShade(g,.6,.6,0,0,.5,.004);add(g,new T.CylinderGeometry(.21,.24,.07,28),stone,0,.035,0);add(g,new T.CylinderGeometry(.019,.019,1.72,12),woodMat('#a57d57'),0,.9,0);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,c=add(g,new T.ConeGeometry(1.0,.34,3,1,true,a,Math.PI/4),new T.MeshStandardMaterial({color:i%2?'#fdf6e8':'#e79a86',roughness:.92,side:T.DoubleSide}),0,1.68,0);c.castShadow=true;}add(g,new T.SphereGeometry(.03,12,10),woodMat('#a57d57'),0,1.87,0);}
 {const x=15.075,z=1.42,g=new T.Group();g.position.set(x,0,z);fixed.add(g);contactShade(g,.55,.55,0,0,.45,.004);const oak=woodMat('#b98b62');add(g,new T.CylinderGeometry(.15,.15,.03,28),oak,0,.27,0);for(let i=0;i<3;i++){const l=add(g,new T.CylinderGeometry(.014,.014,.28,8),oak,Math.cos(i*2.1)*.1,.135,Math.sin(i*2.1)*.1);l.rotation.z=Math.cos(i*2.1)*.2;}
  add(g,slab(.1,.02,.15,.005),new T.MeshStandardMaterial({color:'#8fb0bd',roughness:.8}),.06,.296,.03);}
 for(const [x,z,s]of [[9.9,3.45,1],[13.95,3.42,2]]){const g=new T.Group();g.position.set(x,0,z);fixed.add(g);add(g,new T.CylinderGeometry(.15,.11,.24,24),surface('stone','#c9785a'),0,.12,0);const r=roll(s*40);for(let i=0;i<16;i++){const a=r()*6.3,l=add(g,new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:i%4?'#6f9a57':'#f0b2b8',roughness:.8}),Math.cos(a)*.09*r()*1.6,.26+r()*.12,Math.sin(a)*.09*r()*1.6);l.scale.set(.05,.032,.05);}}
 bakeColours(fixed);for(const o of fixed.children)o.userData.homeAction='pool-side';house.floors.push(fixed);
 // light bent by the water, running over the bottom; after dark it comes from the lamps in the wall
 const lightOn={value:1},tint={value:new T.Color('#ffffff')},caustic=new T.Mesh(new T.PlaneGeometry(W,L),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uTime:air.uTime,sNoise:{value:noise()},uOn:lightOn,uTint:tint},
  vertexShader:'varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec2 vP;uniform float uTime,uOn;uniform vec3 uTint;uniform sampler2D sNoise;
   float web(vec2 p){float a=texture2D(sNoise,p*.31+uTime*vec2(.013,.009)).r,b=texture2D(sNoise,p*.27-uTime*vec2(.010,.014)).g;return pow(1.-min(1.,abs(a-b)*5.5),5.);}
   void main(){float k=web(vP)+.6*web(vP.yx*1.7+3.);gl_FragColor=vec4(uTint*k*uOn*.42,1.);}`}));caustic.rotation.x=-Math.PI/2;caustic.position.set(cx,FLOOR+.012,cz);pool.add(caustic);
 const lamps=new T.MeshStandardMaterial({color:'#f4fbf8',emissive:'#bff4ee',emissiveIntensity:0,roughness:.3});for(const z of [-.9,1.9])for(const s of [-1,1]){const o=add(pool,new T.CylinderGeometry(.09,.09,.02,24),lamps,s<0?x0+.012:x1-.012,-.55,z);o.rotation.z=Math.PI/2;o.castShadow=false;}
 const sheet=water('#3fa9b8',{opacity:.5,scale:2.2,calm:.8}),top=new T.Mesh(new T.PlaneGeometry(W,L),sheet);sheet.emissive.set('#2fb6bf');sheet.emissiveIntensity=0;top.rotation.x=-Math.PI/2;top.position.set(cx,WATER,cz);top.name='PoolWater';top.userData.homeAction='pool';top.receiveShadow=true;top.renderOrder=2;pool.add(top);house.targets.push(top);
 // things that float about by themselves
 const ring=new T.Group();pool.add(ring);['#f08c7d','#fff3e2'].forEach((c,k)=>{const m=new T.MeshStandardMaterial({color:c,roughness:.32});for(let i=k;i<10;i+=2){const o=add(ring,new T.TorusGeometry(.42,.125,18,8,Math.PI/5),m);o.rotation.set(Math.PI/2,0,i*Math.PI/5);}});
 const duck=new T.Group();pool.add(duck);{const y=new T.MeshStandardMaterial({color:'#f6c945',roughness:.35}),o=add(duck,new T.SphereGeometry(.085,22,16),y,0,.035,0);o.scale.set(.9,.72,1.15);add(duck,new T.SphereGeometry(.056,20,14),y,0,.125,.045);const b=add(duck,new T.SphereGeometry(.022,12,8),new T.MeshStandardMaterial({color:'#e8843c',roughness:.4}),0,.118,.1);b.scale.set(1,.45,1);for(const s of [-1,1])add(duck,new T.SphereGeometry(.008,8,6),new T.MeshStandardMaterial({color:'#33241c',roughness:.2}),s*.026,.142,.09);const tail=add(duck,new T.ConeGeometry(.03,.06,10),y,0,.07,-.1);tail.rotation.x=-.9;duck.scale.setScalar(1.15);}
 const ball=new T.Group();pool.add(ball);['#f6efe0','#e2574c','#f6efe0','#e6b84f','#f6efe0','#5a9fb8'].forEach((c,i)=>add(ball,new T.SphereGeometry(.17,8,20,i*Math.PI/3,Math.PI/3),new T.MeshStandardMaterial({color:c,roughness:.35})));
 for(const o of [ring,duck,ball])bakeColours(o);
 // ---- water that is thrown about: each drop knows where it left and how fast, and is over when it falls back
 const drops=createSpray(pool,{count:70}),throwDrops=(at,n,out,up,low=WATER)=>drops.toss(at,n,out,up,low);
 const rings=Array.from({length:6},()=>{const o=new T.Mesh(new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({color:'#eafcfc',transparent:true,opacity:0,depthWrite:false}));o.rotation.x=-Math.PI/2;o.visible=false;o.renderOrder=3;pool.add(o);return {o,age:9,size:1};});let nextRing=0;
 const ripple=(x,z,size=.6)=>{if(x<x0+.1||x>x1-.1||z<z0+.1||z>z1-.1)return;const r=rings[nextRing=(nextRing+1)%rings.length];r.age=0;r.size=size;r.o.position.set(x,WATER+.004+nextRing*.0006,z);};
 const at=new T.Vector3();let last=null,stroke=0,wake=0,active=null;
 function scene(time,night,rain){
  const dt=last===null?0:Math.min(.1,Math.max(0,time-last));last=time;
  lightOn.value=.25+.75*(1-night)*(1-.7*rain)+night*1.1;tint.value.set('#fffbe8').lerp(at0.set('#7ff0e6'),night);lamps.emissiveIntensity=night*3;sheet.emissiveIntensity=night*.34;
  const w=swimming?swimAt(swimming.duration-swimming.remaining).ring:{...RING,y:WATER};ring.position.set(w.x+(swimming?0:.06*Math.sin(time*.23)),w.y+.012*Math.sin(time*1.4),w.z+(swimming?0:.07*Math.sin(time*.19+1)));ring.rotation.set(.03*Math.sin(time*1.1),time*.05,.03*Math.cos(time*.9));
  duck.position.set(13.1+.14*Math.sin(time*.13),WATER+.01*Math.sin(time*1.7),-1.45+.22*Math.sin(time*.1+2));duck.rotation.set(.05*Math.sin(time*1.5),time*.12,.05*Math.sin(time*1.2+1));
  ball.position.set(10.85+.1*Math.sin(time*.11),WATER+.07+.012*Math.sin(time*1.3),2.55+.13*Math.sin(time*.14));ball.rotation.set(time*.07,time*.05,.4);
  drops.update(dt);
  for(const r of rings){r.age+=dt;const k=r.age/1.9;r.o.visible=k<1;if(k<1){r.o.scale.setScalar(.12+k*r.size);r.o.material.opacity=.42*(1-k);}}
 }
 const at0=new T.Color();let swimming=null;
 // ---- and her in it
 function pose(task,dt){
  if(task?.phase==='doing'&&task.id==='sunbathe'){rest(task,dt);return;}
  if(!task||task.phase!=='doing'||task.id!=='swim'){if(active||resting&&task?.phase!=='exiting')reset();return;}
  const t=task.duration-task.remaining,p=swimAt(t),b=d.bones,root=d.root;active=swimming=task;
  const walking=p.stage==='in'&&t>.3&&t<3.4||p.stage==='out'&&t<48.9;stroke+=dt;
  d.samplePose(walking?'Walk_Test':'Idle',walking?(stroke*.72)%d.clips.Walk_Test.getClip().duration:.2);
  // `p` is the middle of her; her feet are `MIDDLE` away from it along her body
  actor.rotation.set(0,p.yaw,0);const back=Math.sin(p.tilt)*MIDDLE;actor.position.set(p.x-Math.sin(p.yaw)*back,p.y-Math.cos(p.tilt)*MIDDLE,p.z-Math.cos(p.yaw)*back);
  root.position.set(0,0,0);root.rotation.set(p.tilt,0,0);const prone=T.MathUtils.clamp(p.tilt/1.12,0,1),lying=T.MathUtils.clamp(-p.tilt/.95,0,1),beat=stroke*Math.PI*2*.95;
  if(prone>.02){root.rotation.z=Math.sin(beat)*.07*prone;b.Head.rotation.x-=.92*prone;
   for(const [s,k]of [['L',1],['R',-1]]){b['Leg_'+s].rotation.x+=(.42*Math.sin(beat*1.6+(k>0?0:Math.PI))-.1)*prone;b['Shin_'+s].rotation.x+=.35*prone*(1+Math.sin(beat*1.6+(k>0?1:4.1)));}
   d.model.updateWorldMatrix(true,true);
   for(const [s,k]of [['L',1],['R',-1]]){const a=beat+(k>0?0:Math.PI),from=actor.worldToLocal(b['Hand_'+s].getWorldPosition(new T.Vector3())),to=new T.Vector3(k*.2,WATER-actor.position.y+.03+.13*Math.sin(a),back+.62+.19*Math.cos(a));reachHand(d,actor,s,actor.localToWorld(from.lerp(to,prone)));
    if(prone>.8&&Math.sin(a)>.2&&Math.sin(a-dt*Math.PI*1.9)<=.2){const h=b['Hand_'+s].getWorldPosition(at);throwDrops(at.clone().setY(WATER+.02),4,.5,1.1);ripple(h.x,h.z,.42);}}
   if((wake-=dt)<0){wake=.42;ripple(actor.position.x+Math.sin(p.yaw)*.2,actor.position.z+Math.cos(p.yaw)*.2,.75);throwDrops(at.set(actor.position.x,WATER+.02,actor.position.z),3,.45,1.4);}}
  if(lying>.02){b.Head.rotation.x+=.5*lying;b.Head.rotation.z+=Math.sin(t*.8)*.06*lying;for(const [s,k]of [['L',1],['R',-1]]){b['Leg_'+s].rotation.x-=(.75+.14*Math.sin(t*2.1+(k>0?0:Math.PI)))*lying;b['Shin_'+s].rotation.x+=(.25+.2*Math.sin(t*2.1+(k>0?.6:3.7)))*lying;}
   d.model.updateWorldMatrix(true,true);for(const [s,k]of [['L',1],['R',-1]]){const from=b['Hand_'+s].getWorldPosition(new T.Vector3()),to=new T.Vector3(p.x+(Math.cos(p.yaw)*k*.5),WATER+.13,p.z-(Math.sin(p.yaw)*k*.5));reachHand(d,actor,s,from.lerp(to,lying));}
   if((wake-=dt)<0&&p.stage==='float'){wake=1.6;ripple(p.x,p.z,1.0);}}
  if(p.stage==='in'&&t>1.6&&(wake-=dt)<0){wake=.6;ripple(p.x,p.z,.7);}
  if(p.stage==='shake'){const k=t-49.8,on=T.MathUtils.smoothstep(k,.2,.5)*(1-T.MathUtils.smoothstep(k,2.1,2.7)),w=Math.sin(k*Math.PI*2*4.6);root.rotation.y=.3*w*on;b.Head.rotation.z+=.2*Math.sin(k*Math.PI*2*4.6-.7)*on;b.Head.rotation.y+=.22*w*on;for(const s of ['L','R'])b['Arm_'+s].rotation.z+=(s==='L'?1:-1)*(.35+.15*w)*on;
   if(on>.4&&Math.random()<dt*40)throwDrops(at.set(p.x,.45+Math.random()*.5,p.z),3,1.5,.7,0);}
  if(['shake','turn','in','out'].includes(p.stage)&&t>46&&Math.random()<dt*7)throwDrops(at.set(p.x+(Math.random()-.5)*.4,p.y-.1,p.z+(Math.random()-.5)*.3),1,.05,0,p.y-MIDDLE);
  task.detail={in:'ค่อย ๆ ลงน้ำ',swim:'ว่ายท่าลูกหมา ตุ๋ม ๆ',climb:'ปีนขึ้นห่วงยาง',float:'ลอยตัวดูฟ้า',back:'ว่ายกลับเข้าฝั่ง',out:'ขึ้นจากน้ำ',turn:'ขึ้นจากน้ำ',shake:'สะบัดน้ำ บรื๋อ'}[p.stage];
  d.setExpression({in:t>2.4?'Wide':'Happy',swim:t%9<6?'Happy':'Cheer',climb:'Wide',float:t%8<5.5?'Shy':'Happy',back:'Happy',out:'Happy',turn:'Happy',shake:t<52.4?'':'Cheer'}[p.stage]);
 }
 // ---- lying in the sun, or under the stars: she sits down at the foot of the chair, swings up her legs and leans back
 const juice=new T.Group();pool.add(juice);{const glass=new T.MeshStandardMaterial({color:'#ffffff',roughness:.06,transparent:true,opacity:.3,depthWrite:false});add(juice,new T.CylinderGeometry(.04,.031,.12,20,1,true),glass,0,.06,0).castShadow=false;add(juice,new T.CylinderGeometry(.036,.029,.085,20),new T.MeshStandardMaterial({color:'#f3a64f',roughness:.15}),0,.047,0);const straw=add(juice,new T.CylinderGeometry(.0045,.0045,.17,8),new T.MeshStandardMaterial({color:'#e2574c'}),.012,.11,0);straw.rotation.z=-.2;const slice=add(juice,new T.CylinderGeometry(.028,.028,.007,20),new T.MeshStandardMaterial({color:'#f7c948',roughness:.5}),-.036,.122,0);slice.rotation.z=Math.PI/2;}
 const JUICE=new T.Vector3(15.07,.29,1.36);juice.position.copy(JUICE);
 // the towel she draws over her lap
 const wrap=(()=>{const g=new T.PlaneGeometry(1,1,34,22),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=.5-p.getY(i),e=Math.pow(Math.abs(u),3.2);p.setXYZ(i,u*.40,.385+.235*(1-e)*(1-.30*v)+.008*Math.sin(v*19+u*4)+.006*Math.sin(u*13),-.02+v*.62+.02*Math.sin(u*5));}g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.95,side:T.DoubleSide,map:draw('beach-towel',256,256,(c,w,h)=>{c.fillStyle='#fff6e6';c.fillRect(0,0,w,h);[['#7fb2b8',0,26],['#f0b9a4',44,14],['#7fb2b8',74,8],['#7fb2b8',174,8],['#f0b9a4',198,14],['#7fb2b8',230,26]].forEach(([k,y,t])=>{c.fillStyle=k;c.fillRect(0,y,w,t);});c.fillStyle='#e9b84e';for(let i=0;i<5;i++){const x=28+i*50;c.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5,q=k%2?7:16;c.lineTo(x+Math.sin(a)*q,128-Math.cos(a)*q);}c.fill();}})}));o.castShadow=o.receiveShadow=true;o.visible=false;pool.add(o);return o;})();
 let resting=null,stand=[],sit=[],yaw0=0;const from0=new T.Vector3(),seatAt=new T.Vector3();
 function rest(task,dt){
  const b=d.bones,l=loungers[task.chair],t=task.duration-task.remaining,D=task.duration,ease=(a,c)=>T.MathUtils.smoothstep(t,a,c);
  if(resting!==task){resting=task;from0.copy(actor.position);yaw0=actor.rotation.y;d.samplePose('Idle',.2);stand=Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);d.samplePose('Sit_Test',.65);sit=stand.map(([o])=>[o,o.position.clone(),o.quaternion.clone()]);}
  d.samplePose('Idle',.2);const a=ease(.2,1.3)*(1-ease(D-1.2,D-.2)),back=ease(1.8,3.6)*(1-ease(D-3,D-1.6));
  stand.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,sit[i][1],a);o.quaternion.slerpQuaternions(q,sit[i][2],a);});
  seatAt.set(l.x,.40-.03*back,l.z+T.MathUtils.lerp(.62,.22,back));actor.position.lerpVectors(from0,seatAt,a);actor.position.y+=.12*Math.sin(Math.PI*a);actor.rotation.set(0,yaw0+Math.atan2(Math.sin(-yaw0),Math.cos(-yaw0))*a,0);
  d.root.rotation.set(-RECLINE*back,0,0);d.root.position.set(0,0,0);
  for(const [s,k]of [['L',1],['R',-1]]){b['Leg_'+s].rotation.x+=(RECLINE*.95+.03*Math.sin(t*1.1+k))*back;b['Shin_'+s].rotation.x-=.05*back;}
  b.Head.rotation.x+=.20*back;b.Head.rotation.z+=.05*Math.sin(t*.5)*back;b.Head.rotation.y+=(l.x<15?-.10:.10)*back+.1*Math.sin(t*.35)*back;d.model.updateWorldMatrix(true,true);
  // a drink from the table between the chairs, with the hand that is nearest to it
  const near=l.x<JUICE.x?'L':'R',other=near==='L'?'R':'L',side=near==='L'?1:-1,sip=[8,21].reduce((n,q)=>Math.max(n,ease(q+.9,q+1.8)*(1-ease(q+4,q+4.9))),0),hold=[8,21].reduce((n,q)=>Math.max(n,ease(q,q+.8)*(1-ease(q+5.1,q+5.9))),0);
  const lap=s=>d.bones['Hand_'+s].getWorldPosition(new T.Vector3()).lerp(actor.localToWorld(at.set((s==='L'?.13:-.13),.36,.30)).clone(),back);
  reachHand(d,actor,other,lap(other));
  if(hold>.01){const mouth=b.Head.getWorldPosition(new T.Vector3()).add(new T.Vector3(side*.06,.04,.42)),p=JUICE.clone().lerp(mouth,sip);p.y+=.12*Math.sin(Math.PI*sip);reachHand(d,actor,near,b['Hand_'+near].getWorldPosition(new T.Vector3()).lerp(p.clone().add(at.set(-side*.02,.05,.03)),hold));juice.position.copy(hold>.85?p:JUICE);juice.rotation.set(-.3*sip,0,-side*.2*sip);}
  else{reachHand(d,actor,near,lap(near));juice.position.copy(JUICE);juice.rotation.set(0,0,0);}
  d.setExpression(sip>.6?'Shy':task.stars?(t%12<7?'Fascinated':'Happy'):t>27&&t<34?'Sleepy':t%10<6?'Happy':'Shy');
  wrap.visible=back>.35;wrap.position.set(l.x,0,l.z+.06+.3*(1-ease(2.4,4)));wrap.scale.set(1,Math.max(.2,back),1);
  task.detail=back<.3?'เอนตัวลงบนเก้าอี้ผ้าใบ':sip>.3?'จิบน้ำส้มเย็น ๆ':task.stars?'นอนนับดาวริมสระ':'นอนอาบแดด อุ่นสบาย';
 }
 function reset(){active=swimming=resting=null;wrap.visible=false;juice.position.copy(JUICE);juice.rotation.set(0,0,0);}
 scene(0,0,0);last=null;
 return {update:scene,pose,reset,top};
}
