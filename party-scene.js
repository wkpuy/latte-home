import * as T from 'three';
import {add,lathe,leg} from './furniture.js?v=look42';
import {slab,clothMat,contactShade} from './bedroom.js?v=look42';
import {surface,draw} from './surfaces.js?v=look42';
import {bakeColours} from './rooms.js?v=look42';
import {hire,handOf} from './staff.js?v=look42';
import {createWalker} from './walker.js?v=look42';
import {createPuffs} from './puffs.js?v=look42';
import {reachHand} from './character-contact.js?v=look42';
import {PARTY,GUESTS_AT,TIMES,TUNE,candlesFor} from './party-state.js?v=look42';
// Her birthday on the green before the house: a low table, a cake with a candle for each year, and everybody she knows around it.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,TAU=Math.PI*2,COLOURS=['#f28ba0','#ffd35a','#7fc3d8','#9ccf8f','#c3a4e0'];
const glow=()=>draw('soft-glow',64,64,(c,w)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w);});
const TOP=.33,TIERS=[[.225,.115,'#fff3df','#f7a9b8'],[.145,.095,'#fbd0d8','#fffaf0']],CUT=.62;
// The cake, whole or with a piece taken out of it towards the one who looks at it.
function cake(cut){
 const g=new T.Group(),mat=(c,r=.6)=>new T.MeshStandardMaterial({color:c,roughness:r,side:T.DoubleSide}),from=cut?CUT/2:0,round=TAU-(cut?CUT:0),ball=(c,x,y,z,s,k=.8)=>{const o=add(g,new T.SphereGeometry(s,12,9),mat(c,.55),x,y,z);o.scale.y=k;return o;};
 add(g,lathe([[0,0],[.09,0],[.05,.02],[.045,.045],[.27,.055],[.275,.062],[0,.062]],44),new T.MeshStandardMaterial({color:'#fdf6ec',roughness:.25}),0,0,0);let y=.062;
 for(const [r,h,c,i]of TIERS){const side=new T.LatheGeometry([[0,0],[r,0],[r+.003,.01],[r,h-.018],[r-.018,h],[0,h]].map(([a,b])=>new T.Vector2(a,b)),52,from,round);side.computeVertexNormals();add(g,side,mat(c),0,y,0);
  if(cut)for(const s of [-1,1]){const p=add(g,new T.PlaneGeometry(r,h),mat('#f3d59c',.9),0,y+h/2,0);p.position.set(Math.sin(s*from)*r/2,y+h/2,Math.cos(s*from)*r/2);p.rotation.y=s*from-Math.PI/2;for(const k of [.34,.68]){const j=add(g,new T.PlaneGeometry(r*.98,.012),mat('#e8697c',.6),p.position.x,y+h*k,p.position.z);j.rotation.y=p.rotation.y;j.translateZ(s*.002);}}
  const n=Math.round(r*72);for(let k=0;k<n;k++){const a=k/n*TAU,near=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));if(cut&&near<from+.06)continue;ball(i,Math.sin(a)*(r-.012),y+h,Math.cos(a)*(r-.012),.017);ball(i,Math.sin(a)*(r+.002),y+.008,Math.cos(a)*(r+.002),.013);if(k%2===0){const d=.022+.03*((k*7)%5)/5;const o=ball(i,Math.sin(a)*(r+.001),y+h-.012-d/2,Math.cos(a)*(r+.001),.010);o.scale.set(1,d/.018,.7);}}
  y+=h;}
 for(let k=0;k<7;k++){const a=.45+k*TAU/7,r=.185;if(cut&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<from+.12)continue;const o=ball('#e23d4c',Math.sin(a)*r,.062+TIERS[0][1]+.022,Math.cos(a)*r,.022,1.15);o.castShadow=true;ball('#6a9a4a',Math.sin(a)*r,.062+TIERS[0][1]+.045,Math.cos(a)*r,.011,.35);}
 g.userData.top=y;bakeColours(g);return g;}
function slice(){const g=new T.Group(),mat=c=>new T.MeshStandardMaterial({color:c,roughness:.6});add(g,lathe([[0,0],[.055,0],[.085,.012],[.086,.016],[.054,.007],[0,.007]],30),new T.MeshStandardMaterial({color:'#fdf6ec',roughness:.25}),0,0,0);
 const wedge=(h,y,c,k=1)=>{const s=new T.Shape();s.moveTo(0,-.052*k);s.lineTo(.036*k,.045*k);s.lineTo(-.036*k,.045*k);s.closePath();const o=add(g,new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),mat(c),0,y+h,0);o.rotation.x=Math.PI/2;};wedge(.026,.008,'#f3d59c');wedge(.008,.034,'#e8697c',.99);wedge(.024,.042,'#f3d59c');wedge(.012,.066,'#fff3df',1.05);add(g,new T.SphereGeometry(.014,12,9),mat('#e23d4c'),0,.09,.012);bakeColours(g);g.visible=false;return g;}
function balloons(list){const g=new T.Group();for(const [x,y,z,c]of list){const m=new T.MeshPhysicalMaterial({color:c,roughness:.16,clearcoat:.6}),o=add(g,new T.SphereGeometry(.13,26,20),m,x,y,z);o.scale.y=1.18;add(g,new T.ConeGeometry(.016,.026,10),m,x,y-.162,z);const p=new T.CatmullRomCurve3([V(x,y-.17,z),V(x*.55+.02,y*.5,z*.55),V(0,.06,0)]);add(g,new T.TubeGeometry(p,14,.0035,5,false),new T.MeshStandardMaterial({color:'#f4ead8',roughness:.9}),0,0,0);}add(g,slab(.13,.07,.13,.02),new T.MeshStandardMaterial({color:'#fff3df',roughness:.8}),0,.035,0);bakeColours(g);g.userData.moves=true;return g;}

export function createParty(house,actor,d,{gift,note=()=>{},away=()=>{}}){
 const g=new T.Group(),V0=V(),puffs=createPuffs(g,26),years=candlesFor();g.position.set(PARTY.x,-.05,PARTY.z);g.name='Party';
 // ---- the table, and what is on the grass around it
 const table=new T.Group();table.userData.homeAction='party';g.add(table);
 {const rug=add(table,new T.CircleGeometry(1.02,60),clothMat('#f6e4d2',[16,16],2),0,.012,-.02);rug.rotation.x=-Math.PI/2;rug.receiveShadow=true;rug.castShadow=false;const ring=add(table,new T.RingGeometry(.90,.95,60),surface('cloth','#e79aa6',{scale:8}),0,.015,-.02);ring.rotation.x=-Math.PI/2;ring.castShadow=false;
  const cloth=new T.LatheGeometry([[0,TOP],[.46,TOP],[.485,TOP-.012],[.50,TOP-.07],[.525,TOP-.2]].map(([a,b])=>new T.Vector2(a,b)),120),p=cloth.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.055*Math.cos(a*14)*Math.max(0,(TOP-.012-y)/.2);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}cloth.computeVertexNormals();const m=surface('cloth','#fffaf2',{scale:7,bump:.4});m.side=T.DoubleSide;add(table,cloth,m,0,0,0);add(table,leg(TOP-.02,.12,.17),surface('wood','#b98b62',{axis:'y'}),0,(TOP-.02)/2,0);contactShade(table,1.2,1.2,0,0,.4,.02);
  for(let i=0;i<10;i++){const a=(i+.5)*TAU/10;add(table,new T.SphereGeometry(.022,12,9),new T.MeshStandardMaterial({color:COLOURS[i%5],roughness:.5}),Math.cos(a)*.535,TOP-.10,Math.sin(a)*.535).scale.y=1.2;}
  for(const [x,z,c]of [[-.34,.12,'#f7c25a'],[.34,.14,'#e88a9a'],[-.30,-.20,'#9ccf8f'],[.31,-.18,'#8fc6e0']]){add(table,lathe([[0,0],[.028,0],[.036,.085],[.033,.085],[.028,.07],[0,.07]],24),new T.MeshStandardMaterial({color:c,roughness:.35}),x,TOP,z);add(table,leg(.07,.004,.004),new T.MeshStandardMaterial({color:'#fffaf2'}),x+.012,TOP+.10,z).rotation.z=-.2;}}
 for(const o of [gift(table,.24,.17,.22,'#f28ba0','#fff6e6',-.95,.52,.35,.012),gift(table,.17,.22,.17,'#7fc3d8','#ffd35a',-1.16,.28,-.3,.012),gift(table,.28,.11,.2,'#ffd35a','#f28ba0',1.02,.50,-.3,.012),gift(table,.15,.12,.15,'#c3a4e0','#fffaf0',1.02,.50,.4,.13)])o.userData.kind='gift';
 bakeColours(table);
 const bunches=[balloons([[-.16,1.02,0,COLOURS[0]],[.12,1.16,.05,COLOURS[1]],[.02,.86,.14,COLOURS[2]]]),balloons([[-.13,1.12,.04,COLOURS[4]],[.15,.98,0,COLOURS[0]],[0,.84,.14,COLOURS[3]]])];bunches[0].position.set(-1.45,.01,-.42);bunches[1].position.set(1.45,.01,-.42);g.add(...bunches);
 const whole=cake(false),cutOne=cake(true),top=TOP+whole.userData.top;for(const o of [whole,cutOne]){o.position.y=TOP;o.userData.moves=true;o.userData.homeAction='party';g.add(o);}cutOne.visible=false;
 // ---- candles, one for each year
 const lights=new T.Group();lights.position.y=top;lights.userData.moves=true;g.add(lights);const flames=[],wax=new T.Group();lights.add(wax);
 for(let i=0;i<years;i++){const a=i/years*TAU,r=years===1?0:years<5?.055:.095,x=Math.sin(a)*r,z=Math.cos(a)*r;add(wax,leg(.075,.0075,.0075),new T.MeshStandardMaterial({color:COLOURS[(i+2)%5],roughness:.5}),x,.037,z);for(let k=0;k<3;k++)add(wax,new T.TorusGeometry(.0078,.0018,6,14),new T.MeshStandardMaterial({color:'#fffaf2'}),x,.018+k*.02,z).rotation.x=Math.PI/2+.35;
  const f=new T.Group();f.position.set(x,.088,z);const core=new T.Mesh(new T.SphereGeometry(1,10,10),new T.MeshBasicMaterial({color:'#ffcf5a',toneMapped:false}));core.scale.set(.0075,.017,.0075);const halo=new T.Sprite(new T.SpriteMaterial({map:glow(),color:'#ffb14a',transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));halo.scale.setScalar(.17);halo.raycast=()=>{};f.add(core,halo);lights.add(f);flames.push(f);}bakeColours(wax);
 // ---- paper in the air
 const N=110,paper=new T.InstancedMesh(new T.PlaneGeometry(.028,.018),new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide}),N),bits=Array.from({length:N},()=>({age:99,p:V(),v:V(),s:0})),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),ONE=V(1,1,1);paper.frustumCulled=false;paper.castShadow=false;paper.visible=false;paper.raycast=()=>{};{const c=new T.Color();for(let i=0;i<N;i++)paper.setColorAt(i,c.set(COLOURS[i%5]));}g.add(paper);
 function burst(){bits.forEach((b,i)=>{const s=i%2?1:-1,a=Math.random();b.age=-a*.25;b.p.set(s*1.35,.75,-.35);b.v.set(-s*(.3+1.5*Math.random()),2.6+1.5*Math.random(),(Math.random()-.3)*1.4);b.s=Math.random()*9;});paper.visible=true;}
 function flutter(dt){if(!paper.visible)return;let any=false;bits.forEach((b,i)=>{b.age+=dt;const t=Math.max(0,b.age),far=(1-Math.exp(-1.7*t))/1.7,y=Math.max(.02,b.p.y+(b.v.y+.55)*far-.55*t),on=t<11;any||=on;Q.setFromEuler(E.set(y>.02?t*3+b.s:Math.PI/2,b.s,y>.02?t*2.3:0));ONE.setScalar(on?1:0);paper.setMatrixAt(i,M.compose(V0.set(b.p.x+b.v.x*far+.08*Math.sin(t*2+b.s),y,b.p.z+b.v.z*far),Q,ONE));});paper.instanceMatrix.needsUpdate=true;if(!any)paper.visible=false;}
 // ---- nothing grows up through the cloth on the day it lies there
 let mown=null;
 function mow(){if(mown)return;const M0=new T.Matrix4(),P=V(),found=[];house.world.traverse(o=>{if(o.isInstancedMesh&&(o.name==='Grass'||o.name==='Flowers'))found.push(o);});if(!found.length)return;mown=found.map(o=>{const kept=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,M0);P.setFromMatrixPosition(M0);if(Math.hypot(P.x-PARTY.x,P.z-PARTY.z)<1.1){kept.push([i,M0.clone()]);o.setMatrixAt(i,M0.scale(V(.0001,.0001,.0001)));}}o.instanceMatrix.needsUpdate=true;return [o,kept];});}
 function grow(){if(!mown)return;for(const [o,kept]of mown){for(const [i,m]of kept)o.setMatrixAt(i,m);o.instanceMatrix.needsUpdate=true;}mown=null;}
 // ---- those who come
 let folk=null,mode='off',clock=0,state=null,last=-1,hers=null;
 const people=()=>folk??=GUESTS_AT.map((p,i)=>{const [x,z]=p.from,v=hire(p.id,house.world,[x,z,0]),plate=slice();house.world.add(plate);v.g.visible=false;v.g.userData.homeAction='party-guest';v.g.userData.who=p.id;house.targets.push(v.g);return {...p,i,v,plate,w:createWalker(v,2.0)};});
 function come(){if(mode==='here')return;if(mode==='off')for(const f of people()){f.v.g.position.set(f.from[0],.02,f.from[1]);f.v.g.rotation.y=f.from[0]<PARTY.x?Math.PI/2:-Math.PI/2;}for(const f of people()){f.v.g.visible=true;f.w.go({x:PARTY.x+f.at[0],z:PARTY.z+f.at[1]});}mode='here';away(true);}
 function go(){if(mode!=='here')return;mode='going';clock=0;for(const f of folk){f.plate.visible=false;f.w.go({x:f.from[0],z:f.from[1]});}}
 function off(){if(mode==='off')return;mode='off';for(const f of folk){f.v.g.visible=false;f.plate.visible=false;}away(false);}
 function crowd(dt,time){
  if(mode==='off')return;clock+=dt;const t=state?.t??-1,sing=t>=TIMES.sing&&t<TIMES.wish,cheer=t>=TIMES.blow+1.1&&t<TIMES.eat,eating=t>=TIMES.eat+1.2;let moving=false;
  for(const f of folk){const {v,w,i}=f,{g:o}=v,ph=i*1.37;w.rest(time,ph);
   if(mode==='going'&&clock<1.6+i*.12){w.face(PARTY.x,PARTY.z-.9,dt);w.wave(time+ph,1);w.talk(time+ph,i%3===0);moving=true;continue;}
   if(w.step(dt,time+ph)){moving=true;continue;}if(mode==='going'){o.visible=false;continue;}
   w.face(PARTY.x+f.eye[0],PARTY.z+f.eye[1],dt,5);v.head.rotation.y=.10*Math.sin(time*.6+ph);
   const clap=k=>{o.updateMatrixWorld(true);const a=.035+.055*Math.abs(Math.sin(time*TUNE.pace*Math.PI));for(const e of [0,1])w.reach(e,o.localToWorld(V0.set((e?1:-1)*a,.56,.34)).clone(),k);};
   if(sing){v.torso.rotation.z=.07*Math.sin(time*TUNE.pace*Math.PI/2);v.head.rotation.z=.08*Math.sin(time*TUNE.pace*Math.PI/2);w.talk(time+ph*.1,true);clap(ease(t,TIMES.sing,TIMES.sing+.6));}
   else if(cheer){o.position.y=.02+.13*Math.abs(Math.sin(time*6+ph));if(i%2)clap(1);else w.wave(time+ph,1);w.talk(time+ph,true);}
   else if(eating){const u=(time*.30+ph*.3)%1,k=ease(t,TIMES.eat+1.2,TIMES.eat+2),up=ease(u,.25,.45)*(1-ease(u,.62,.8));o.updateMatrixWorld(true);w.reach(1,o.localToWorld(V0.set(.09,.55,.36)).clone(),k);o.updateMatrixWorld(true);f.plate.visible=k>.3;f.plate.position.copy(handOf(v,1)).add(V0.set(-.03,.065,.05).applyAxisAngle(ONE.set(0,1,0),o.rotation.y));f.plate.rotation.y=o.rotation.y;const mouth=v.head.localToWorld(V(-.02,.13,.36)),bite=f.plate.position.clone();bite.y+=.09;w.reach(0,bite.lerp(mouth,up),k);v.speak(up>.8?.5:.25*Math.max(0,Math.sin(time*9))*(1-up));}
   else if(t>=TIMES.wish&&t<TIMES.eat){v.head.rotation.x=.06;if(i%2)clap(.0);}else if(clock<3&&t<0)w.wave(time+ph,1);
   if(!eating)f.plate.visible=false;}
  if(mode==='going'&&!moving)off();}
 // ---- what she does
 let yaw=0,own=null;
 function pose(task){
  const mine=task?.id==='festive-birthday';if(mine&&task.phase==='walking')come();if(!mine||task.phase!=='doing'){if(state)reset();else if(mode==='here'&&!mine)go();return;}
  come();if(!state){state={t:0};yaw=actor.rotation.y;last=-1;own??=(()=>{const o=slice();house.world.add(o);return o;})();}
  const t=state.t=task.duration-task.remaining,b=d.bones,on=ease(t,.1,.8)*(1-ease(t,task.duration-.7,task.duration)),beat=d.elapsed??performance.now()/1000;d.samplePose('Idle',.2);d.model.updateWorldMatrix(true,true);
  const hand=(s,x,y,z,k=on)=>{const from=b['Hand_'+s].getWorldPosition(V());reachHand(d,actor,s,from.lerp(actor.localToWorld(V(x*(s==='L'?1:-1),y,z)),k));d.model.updateWorldMatrix(true,true);};
  if(t<TIMES.sing){d.setExpression(t<3?'Wide':'Cheer');const u=t*1.2;d.root.rotation.z=.03*Math.sin(u*4);for(const s of ['L','R'])hand(s,.12,.52+.03*Math.sin(u*5),.30);task.detail=t<3?'เพื่อน ๆ มากันเต็มเลย!':'มีเค้กด้วย';}
  else if(t<TIMES.wish){const u=(t-TIMES.sing)*TUNE.pace;d.root.rotation.z=.055*Math.sin(u*Math.PI/2);b.Head.rotation.z+=.09*Math.sin(u*Math.PI/2);const a=.02+.06*Math.abs(Math.sin(u*Math.PI));for(const s of ['L','R'])hand(s,a,.50,.36);d.setExpression(u%16<10?'Laugh':'Happy');task.detail='ทุกคนร้องเพลงวันเกิดให้';
   const n=Math.floor(u);if(n!==last){last=n;const [hz,len,bass]=TUNE.at(n);if(hz){note('voice',hz,len/TUNE.pace*.95,.55);note('piano',hz,len/TUNE.pace,.55);}if(bass)note('bass',bass,.5,.5);if(n%2)note('snare',0,0,.10);}}
  else if(t<TIMES.blow){const k=ease(t,TIMES.wish,TIMES.wish+.8);b.Head.rotation.x+=.13*k;for(const s of ['L','R'])hand(s,.025,.53,.30);d.setExpression('Happy');task.detail='หลับตา... อธิษฐานก่อนนะ';}
  else if(t<TIMES.eat){const u=t-TIMES.blow,k=ease(u,.0,.6)*(1-ease(u,1.2,1.7)),up=ease(u,1.4,2.0);d.root.rotation.x=.17*k;for(const s of ['L','R'])hand(s,T.MathUtils.lerp(.12,.30,up),T.MathUtils.lerp(.42,.80+.05*Math.sin(t*11),up),T.MathUtils.lerp(.28,.12,up));actor.position.y=.07*Math.abs(Math.sin(t*6))*up;d.setExpression(u<1.3?'Wide':'Cheer');task.detail=u<1.3?'ฟู่...':'ดับหมดเลย เย้!';
   if(u>.65&&!state.out){state.out=true;note('hat',0,0,.4);for(const f of flames){f.visible=false;for(let i=0;i<3;i++)puffs.one(V(f.position.x,top+.09,f.position.z),V((Math.random()-.5)*.05,.16+.05*i,.10),{life:1.5,from:.03,to:.16,color:'#f2f0f0',thick:.5});}}
   if(u>1.3&&!state.paper){state.paper=true;burst();for(const [i,h]of [523,659,784,1047].entries())setTimeout(()=>note('piano',h,.4,.7),i*110);}}
  else{const u=t-TIMES.eat;whole.visible=false;cutOne.visible=true;lights.visible=false;const v=(u*.27)%1,k=ease(u,.8,1.6)*on,upTo=ease(v,.30,.48)*(1-ease(v,.64,.82));own.visible=k>.35;own.position.copy(actor.localToWorld(V(.07,.44,.40)));own.rotation.y=actor.rotation.y;hand('L',.10,.43,.36,k);hand('R',T.MathUtils.lerp(.0,.02,upTo),T.MathUtils.lerp(.52,.63,upTo),T.MathUtils.lerp(.42,.36,upTo),k);b.Head.rotation.x+=.05*(1-upTo);d.setExpression(upTo>.7?'Love':u%9<5?'Happy':'Laugh');task.detail='เค้กอร่อยจัง แบ่งกันกินนะ';}
 }
 function reset(){state=null;whole.visible=lights.visible=true;cutOne.visible=false;for(const f of flames)f.visible=true;if(own)own.visible=false;actor.position.y=0;go();}
 function update(dt,time,night){mow();puffs.update(dt);flutter(dt);bunches.forEach((o,i)=>o.rotation.set(.035*Math.sin(time*.7+i),0,.05*Math.sin(time*.55+i*2)));flames.forEach((f,i)=>{f.scale.y=1+.16*Math.sin(time*13+i*2)+.08*Math.sin(time*23+i);f.children[1].material.opacity=.42+.38*night+.08*Math.sin(time*11+i);});crowd(dt,time);}
 house.targets.push(table,whole,cutOne);
 return {g,pose,update,reset,show(v){g.visible=v;if(!v){off();grow();}},get busy(){return !!state||mode!=='off';},get mode(){return mode;}};
}
