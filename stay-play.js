import * as T from 'three';
import {add,cushion,lathe} from './furniture.js?v=look41';
import {slab,clothMat} from './bedroom.js?v=look41';
import {surface} from './surfaces.js?v=look41';
import {bakeColours} from './rooms.js?v=look41';
import {hire} from './staff.js?v=look41';
import {createWalker} from './walker.js?v=look41';
import {createPuffs} from './puffs.js?v=look41';
import {createReel} from './film-pictures.js?v=look41';
import {FILMS,feelAt} from './cinema-state.js?v=look41';
import {reachHand,before} from './character-contact.js?v=look41';
import {remember} from './living-state.js?v=look41';
import {holds,over,askOver,whoStays,nextPart,after,riseOf,nameOf,SAID,ARRIVE,LIE_DOWN} from './stay-state.js?v=look41';
import {DOOR} from './visit-state.js?v=look41';
// The friend who sleeps over. From the door on it is a figure of its own, in night things and with a bed on the floor beside hers;
// the one who walks about the town waits unseen until the two are the same again in the morning.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const BED={x:-1.33,z:-2.28,w:1.24,l:1.78,h:.115},HER=V(-1.80,.0,-2.02),THEIRS=V(-.89,.0,-2.02),FOOT={x:-1.33,z:-1.12},WASH={x:1.55,z:-2.2},SCREEN=V(-1.33,.0,-.98),BOWL=V(-1.33,BED.h+.01,-1.68);
function bedding(){
 const g=new T.Group(),roll=new T.Group(),top=new T.Group();g.position.set(BED.x,.0,BED.z);g.add(roll,top);
 add(roll,cushion(BED.w,BED.h,BED.l,{puff:.10,seed:11,fine:.7}),clothMat('#f6ead6',[9,12],3),0,BED.h/2,0);add(roll,slab(BED.w*.99,.012,.05,.005),surface('cloth','#d59aa0',{scale:9}),0,BED.h+.002,BED.l/2-.09);
 for(const [x,c,t]of [[-.30,'#f7d5d6',.10],[.30,'#cfe0ec',-.08]]){const o=add(top,cushion(.46,.13,.30,{puff:.34,seed:5+x*10}),clothMat(c,[6,4],3),x,BED.h+.06,-BED.l/2+.22);o.rotation.y=t;}
 g.visible=false;return {g,roll,top};}
// The blanket: flat at the edges, round over whoever is under it.
function blanket(){
 const nx=34,nz=38,w=1.44,z0=-.06,z1=.94,o=new T.PlaneGeometry(w,z1-z0,nx,nz),p=o.attributes.position,flat=[],full=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),v=(p.getY(i)-(-(z1-z0)/2))/(z1-z0),z=z0+(1-v)*(z1-z0),u=Math.abs(x)/(w/2),edge=ease(u,.90,1),fold=.008*Math.sin(x*21+z*7)+.006*Math.sin(z*26-x*9),body=.53*Math.exp(-Math.pow(Math.abs(x)/.43,3.6))*(1-.10*ease(z,.0,.6))*(1-ease(z,.72,.90)),y=T.MathUtils.lerp(BED.h+.016+fold,.03,edge*edge);p.setXYZ(i,x,y,z);flat.push(y);full.push(y+body*(1-edge));}
 o.computeVertexNormals();const m=new T.Mesh(o,surface('cloth','#dcbfae',{scale:6,bump:.7,side:T.DoubleSide,share:false}));m.castShadow=m.receiveShadow=true;m.position.set(BED.x,0,BED.z);m.visible=false;let was=-1;
 return {m,over(k){k=Math.round(k*40)/40;if(k===was)return;was=k;for(let i=0;i<p.count;i++)p.setY(i,T.MathUtils.lerp(flat[i],full[i],k));p.needsUpdate=true;o.computeVertexNormals();}};}
function tablet(reel){const g=new T.Group();add(g,slab(.50,.33,.022,.012),new T.MeshStandardMaterial({color:'#56504e',roughness:.4}),0,.235,0).rotation.x=.20;const s=add(g,new T.PlaneGeometry(.455,.284),new T.MeshBasicMaterial({map:reel.texture,toneMapped:false}),0,.237,-.013);s.rotation.set(-.20,Math.PI,0,'YXZ');s.castShadow=false;add(g,slab(.34,.09,.20,.03),surface('wood','#b98a62',{axis:'x'}),0,.045,.02);g.position.copy(SCREEN);g.visible=false;return g;}
function popcorn(){const g=new T.Group();add(g,lathe([[0,0],[.075,0],[.125,.075],[.13,.09],[.12,.09],[.07,.012],[0,.012]],34),new T.MeshStandardMaterial({color:'#e8735c',roughness:.35}),0,0,0);const a=new T.MeshStandardMaterial({color:'#fff3cf',roughness:.8}),b=new T.MeshStandardMaterial({color:'#ffe19a',roughness:.8});for(let i=0;i<46;i++){const t=i*2.4,r=.108*Math.sqrt(i/46);add(g,new T.IcosahedronGeometry(.019+.004*(i%3),1),i%4?a:b,Math.cos(t)*r,.088+.026*(1-i/46)+.006*Math.sin(i*5),Math.sin(t)*r);}bakeColours(g);g.position.copy(BOWL);g.visible=false;return g;}
const nightcap=(v,colour)=>{const m=surface('cloth',colour,{scale:8,bump:.4}),h=new T.Group();h.position.set(0,.50,-.02);h.rotation.x=-.10;add(h,new T.TorusGeometry(.20,.034,12,40),new T.MeshStandardMaterial({color:'#fff8ee',roughness:.95}),0,.02,0).rotation.x=Math.PI/2;const pts=[[0,0,0],[.01,.12,-.01],[.06,.21,-.02],[.15,.24,-.02],[.24,.17,.01]].map(p=>V(...p)),path=new T.CatmullRomCurve3(pts),o=new T.TubeGeometry(path,26,1,20,false),p=o.attributes.position;for(let i=0;i<=26;i++){const c=path.getPoint(i/26),r=.198*Math.pow(1-i/26,.8)+.012;for(let j=0;j<=20;j++){const k=i*21+j;p.setXYZ(k,c.x+(p.getX(k)-c.x)*r,c.y+(p.getY(k)-c.y)*r,c.z+(p.getZ(k)-c.z)*r);}}o.computeVertexNormals();add(h,o,m);add(h,new T.SphereGeometry(.048,16,12),new T.MeshStandardMaterial({color:'#fff8ee',roughness:1}),.245,.155,.01);v.head.add(h);};
export function setupStay(s,d,house,actor,callers,{start,say,save,sound=()=>{},view=()=>{},busy=()=>false,adopt}){
 const world=house.world,b=d.bones,puffs=createPuffs(world,40);let set=null,me=null,checked=-1,hidden=0,active=null,stand=null,sit=null,yaw=0,beat=-1,line=0;const from=V();
 const on=()=>!!s.home.stay.id&&s.home.stay.part!=='asked',name=()=>nameOf(s.home.stay.id);
 function things(){return set??=(()=>{const reel=createReel(),bed=bedding(),cover=blanket(),screen=tablet(reel),bowl=popcorn(),pillows=['#f7d5d6','#cfe0ec'].map(c=>{const g=new T.Group();add(g,cushion(.44,.14,.30,{puff:.36,seed:7}),clothMat(c,[6,4],3),0,0,0);g.visible=false;return g;});
  const glow=new T.Mesh(new T.CircleGeometry(.62,30),new T.MeshBasicMaterial({color:'#8fb4e6',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));{const p=glow.geometry.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=i?0:1;c.push(k,k,k);}glow.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));glow.material.vertexColors=true;}glow.rotation.x=-Math.PI/2;glow.position.set(BED.x,BED.h+.03,-1.62);glow.raycast=()=>{};
  world.add(bed.g,cover.m,screen,bowl,glow,...pillows);return {reel,bed,cover,screen,bowl,pillows,glow};})();}
 // ---- the friend: one figure in day things, one in night things, only one of them to be seen
 function build(id,part){const make=night=>{const v=hire(night?{id,night:true}:id,world,[DOOR.x,DOOR.z,0]);if(night)nightcap(v,v.night);v.g.visible=false;v.g.userData.homeAction='stay-friend';return {v,w:createWalker(v,1.35)};};
  me={id,day:make(false),night:make(true),wear:'day',doing:'',k:0,change:0,seed:id.length};house.targets.push(me.day.v.g,me.night.v.g);
  if(part){me.wear='night';me.doing=part==='night'?'lie':'seat';me.k=1;place(me.night.v.g,FOOT);things().bed.g.visible=true;things().bed.roll.scale.set(1,1,1);}}
 const place=(g,p,turn)=>{g.position.set(p.x,.02,p.z);if(turn!==undefined)g.rotation.y=turn;},body=()=>me[me.wear];
 function gone(){if(!me)return;for(const k of ['day','night']){const {v}=me[k];world.remove(v.g);house.targets.splice(house.targets.indexOf(v.g),1);v.g.traverse(o=>o.geometry?.dispose());}me=null;if(set){for(const o of [set.bed.g,set.cover.m,set.screen,set.bowl,set.glow,...set.pillows])o.visible=false;}}
 function end(){const {id}=s.home.stay;if(id){callers.guest(id,null);callers.dismiss(id);}gone();over(s);save();}
 // ---- the evening, one thing after another
 function ask(id,manual=true){if(!askOver(s,id)){if(manual)say(s.home.stay.id?`คืนนี้${name()}มานอนด้วยแล้วนะ`:s.home.health?.ill?'ไว้หายดีก่อนค่อยชวนนะ':'ดึกแล้ว ไว้พรุ่งนี้ค่อยชวนนะ');return false;}save();if(manual)say(s.minute<ARRIVE?`${nameOf(id)}บอกว่าเย็นนี้จะมานอนด้วย ♡`:`${nameOf(id)}กำลังเก็บหมอน เดี๋ยวมานะ`);return true;}
 const act=(part,spec)=>start({id:'stay-'+part,name:name(),mode:'Idle',emotion:'Happy',effects:{joy:6,social:8},complete(){const a=s.home.stay;if(a.part===part){a.part=after[part];if(part==='film')remember(s,'friend',`${name()}มานอนค้าง ดูหนังกินป๊อปคอร์นด้วยกัน`,a.id);if(part==='pillow'){a.last=a.day;a.times++;}save();}return true;},...spec},false);
 const DO={lay:()=>act('lay',{action:'ปูที่นอนให้'+name(),anchor:{x:-1.75,z:-1.12},look:{x:BED.x,z:BED.z},duration:9,reason:'ปูที่นอนข้างเตียงเรานะ'}),
  film:()=>act('film',{action:`ดูหนังกับ${name()}`,anchor:{x:-2.18,z:-1.2},look:{x:-2.1,z:2},duration:47,reason:'ได้เวลาดูหนังแล้ว',effects:{joy:12,social:14,food:8}}),
  pillow:()=>act('pillow',{action:`ตีหมอนกับ${name()}`,anchor:{x:-2.35,z:-1.08},look:{x:0,z:-1.08},duration:19,emotion:'Laugh',reason:'ตีหมอนกันไหม!',effects:{joy:14,social:10,energy:-6}})};
 function auto(){if(!on()||!me)return false;const part=nextPart(s);if(!part||me.doing==='change'||part!=='lay'&&me.doing!=='seat')return false;return DO[part]();}
 // Met at the door: from here on they are ours.
 function begin(id){const a=s.home.stay;a.id=id;a.day=s.day;a.part='lay';build(id);const at=callers.where?.(id)??DOOR;place(me.day.v.g,at,Math.PI*.9);me.doing='change';me.change=0;me.day.w.go(WASH);save();}
 function tapped(kind){if(kind!=='stay-friend'||!me)return false;say(`${name()}: ${me.doing==='lie'?'คร่อก... ฟี้...':SAID.greet[Math.floor(Math.random()*3)]}`);if(me.doing==='seat')me.hi=2.2;return true;}
 // Back to whom she has always known: the same clothes at the same place, and the usual visit goes on from there.
 function handOver(){const {id}=s.home.stay;gone();over(s);callers.guest(id,null);adopt(id,{sofa:SAID.sofa,bye:SAID.bye});save();}
 // ---- where the friend is and what they do
 function friend(dt,time){
  const {v,w}=body(),{g}=v,a=s.home.stay;me.day.v.g.visible=me.wear==='day';me.night.v.g.visible=me.wear==='night';w.rest(time,me.seed);v.legs.forEach(l=>l.rotation.set(0,0,0));
  const night=a.part==='night'&&(s.minute>=LIE_DOWN||s.minute<riseOf(s));
  if(me.doing==='change'){g.rotation.x=0;if(w.step(dt,time))return;me.change+=dt;const c=me.change;w.face(WASH.x,WASH.z+3,dt);if(c<1.5&&Math.floor(c*9)!==me.puff){me.puff=Math.floor(c*9);for(let i=0;i<3;i++)puffs.one(V(g.position.x+(Math.random()-.5)*.5,.15+Math.random()*1.0,g.position.z+.15+(Math.random()-.5)*.3),V((Math.random()-.5)*.3,.25,.1),{life:1.3,from:.35,to:.75,color:'#ffffff',thick:.95});}
   if(c>1.1&&!me.swapped){me.swapped=true;const to=me.wear==='day'?'night':'day',n=me[to].v.g;n.position.copy(g.position);n.rotation.copy(g.rotation);me.wear=to;sound('shiny');return;}
   if(c>2.2){me.swapped=false;me.change=0;if(me.wear==='night'){me.doing='toBed';w.go(FOOT);}else{me.doing='toDoor';w.go(DOOR);}}return;}
  if(me.doing==='toDoor'){if(!w.step(dt,time)){handOver();}return;}
  if(me.doing==='toBed'){if(w.step(dt,time))return;w.face(FOOT.x-.3,FOOT.z+2,dt);if(set?.bed.g.visible&&a.part!=='lay'){me.doing='seat';me.k=0;}else w.talk(time,time%6<2);return;}
  if(me.doing==='rise'){me.k=Math.max(0,me.k-dt*.9);lying(g,v,me.k,time);if(me.k<=0){g.rotation.x=0;me.doing='change';me.change=0;w.go(WASH);me.roll=1;}return;}
  if(active?.id==='stay-pillow'&&active.phase==='doing')return;   // see below
  if(night&&me.doing==='seat'){me.k-=dt*1.1;if(me.k<=0){me.doing='lie';me.k=0;}}
  if(me.doing==='lie'){if(a.part==='night'&&!night&&s.minute<11*60){a.part='morning';save();}
   if(a.part==='morning'){if(me.up){me.doing='rise';me.k=1;return;}}me.k=Math.min(1,me.k+dt*.7);lying(g,v,me.k,time);if(me.k>.98&&!me.wished&&night){me.wished=true;say(`${name()}: ${SAID.night[a.day%2]}`);}return;}
  if(me.doing==='seat'){if(!night)me.k=Math.min(1,me.k+dt*1.1);seated(g,v,ease(me.k,0,1),time,dt);if(active?.id==='stay-film'&&active.phase==='doing')watching(v,w,time);else if(me.hi>0){me.hi-=dt;w.wave(time,1);w.talk(time,true);}else{v.head.rotation.y=.35*Math.sin(time*.4);v.head.rotation.x=.05*Math.sin(time*.9);}}
 }
 const seated=(g,v,k)=>{g.position.set(T.MathUtils.lerp(FOOT.x,THEIRS.x,k),.02+(BED.h-.11)*k+.10*Math.sin(Math.PI*k),T.MathUtils.lerp(FOOT.z,THEIRS.z,k));g.rotation.set(0,g.rotation.y+turned(g.rotation.y,-.12)*Math.max(.1,k),0);v.sit(k);};
 const lying=(g,v,k,time)=>{const a=ease(k,0,1);g.rotation.set(-Math.PI/2*a,0,0);g.position.set(T.MathUtils.lerp(FOOT.x,BED.x,a),.02+(BED.h+.16)*a+.10*Math.sin(Math.PI*a),T.MathUtils.lerp(FOOT.z,BED.z+.72,a));v.torso.scale.y=1+.016*Math.sin(time*1.25);if(a>.6){v.blink(true);v.head.rotation.x=.10;}};
 // popcorn from the bowl to the mouth, and a face that goes with the film
 function watching(v,w,time){const u=(time*.42+.5)%1,k=ease(u,.05,.30)*(1-ease(u,.78,.95)),up=ease(u,.34,.52);v.g.updateMatrixWorld(true);const bowl=BOWL.clone().add(V(.05,.13,0)),mouth=v.head.localToWorld(V(-.02,.16,.36));w.reach(0,bowl.lerp(mouth,up),k);const laugh=/Laugh|Cheer/.test(me.feel);if(laugh){v.head.rotation.x=-.10+.07*Math.sin(time*13);v.speak(.6+.4*Math.sin(time*13));}else if(me.feel==='Wide'){v.head.rotation.x=-.06;v.speak(.75);}else v.head.rotation.x=.08;if(/Love|Cry|Sad|Shy/.test(me.feel))v.head.rotation.z=.16;}
 const poseOf=mode=>{d.samplePose(mode,mode==='Idle'?.2:.65);return Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);};
 const blend=k=>stand.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,sit[i][1],k);o.quaternion.slerpQuaternions(q,sit[i][2],k);});
 const fresh=()=>d.model.updateWorldMatrix(true,true),reach=(side,p,k=1)=>{fresh();reachHand(d,actor,side,b['Hand_'+side].getWorldPosition(V()).lerp(p,k));};
 const POSE={
  lay(task,t,dt){const {bed}=things(),k=ease(t,.2,1.0)*(1-ease(t,7.6,8.6)),un=ease(t,1.4,4.6);bed.g.visible=true;bed.roll.scale.set(1,1+1.4*(1-un),Math.max(.12,un));bed.roll.position.z=(1-un)*BED.l*.44;bed.top.visible=t>5;bed.top.position.y=.5*(1-ease(t,5,5.6));bed.top.scale.setScalar(Math.max(.01,ease(t,5,5.5)));d.samplePose('Idle',.2);b.Head.rotation.x+=.16*k;
   const push=.5+.5*Math.sin(t*4);for(const [side,x]of [['L',1],['R',-1]])reach(side,before(d,actor,x*.17,.36+.06*push*(x>0?1:-1),.40+.05*push),k);d.setExpression(t<5?'Perk':'Cheer');task.detail=t<4.6?'คลี่ฟูกออก':t<6?'วางหมอนสองใบ':'ตบ ๆ ให้นุ่ม';},
  film(task,t,dt,time){const {reel,screen,bowl,glow}=things(),D=task.duration,k=ease(t,.2,1.5)*(1-ease(t,D-1.4,D-.2)),film=FILMS[(s.home.stay.day+s.home.stay.times)%FILMS.length],ft=Math.max(0,t-1.2),feel=feelAt(film,ft),show=ease(t,.8,1.6)*(1-ease(t,D-1.6,D-.8));screen.visible=bowl.visible=show>.02;screen.scale.setScalar(Math.max(.01,show));bowl.scale.setScalar(Math.max(.01,show));
   if(Math.floor(t*10)!==beat){beat=Math.floor(t*10);reel.show(film,ft,D-3);}glow.visible=true;glow.material.opacity=show*(.34+.10*Math.sin(t*3.1)+.05*Math.sin(t*7.7));
   blend(k);actor.position.lerpVectors(from,V(HER.x,BED.h-.015,HER.z),k);actor.position.y+=.10*Math.sin(Math.PI*k);actor.rotation.y=yaw+turned(yaw,.12)*k;me.feel=feel[1];
   const u=(t*.40)%1,go=ease(u,.05,.28)*(1-ease(u,.80,.96)),up=ease(u,.34,.54),laugh=/Laugh|Cheer/.test(feel[1]);b.Head.rotation.x+=(.10+(laugh?.06*Math.sin(t*12):0))*k;if(/Love|Cry|Sad|Shy/.test(feel[1]))b.Head.rotation.z-=.14*k;fresh();const mouth=before(d,actor,.03,.80,.40),dip=BOWL.clone().add(V(-.05,.13,.0));reach('L',dip.lerp(mouth,up),go*k);reach('R',actor.localToWorld(V(-.15,.32,.29)),k*.9);
   d.setExpression(go>.5&&up>.8&&!laugh?'Talk':feel[1]);task.detail=feel[2];if(feel[2]!==line&&t>2){line=feel[2];if(ft>6)say(feel[2]);if(laugh)sound('laugh');}},
  pillow(task,t,dt,time){const {pillows}=things(),D=task.duration,{v,w}=body(),{g}=v,k=ease(t,.2,1)*(1-ease(t,D-1,D)),last=t>D-5.2,n=Math.floor((t-1.4)/1.25),u=((t-1.4)/1.25)%1,mine=n%2===0,play=t>1.4&&!last;d.samplePose('Idle',.2);
   const spot={x:-1.28,z:-1.05};g.rotation.x=0;v.sit(0);if(me.k>0)me.k=Math.max(0,me.k-dt*1.6);const back=ease(t,D-1.2,D-.1);g.position.set(T.MathUtils.lerp(THEIRS.x,spot.x,1-me.k),.02+(BED.h-.11)*me.k+.10*Math.sin(Math.PI*me.k),T.MathUtils.lerp(THEIRS.z,spot.z,1-me.k));g.rotation.y+=turned(g.rotation.y,-Math.PI/2+back*1.3)*Math.min(1,dt*6);actor.rotation.y=yaw+turned(yaw,Math.PI/2)*Math.min(1,t*1.5);
   const swing=play?Math.sin(Math.PI*ease(u,.05,.62)):0,hit=play?Math.max(0,Math.sin(Math.PI*ease(u,.40,.95))):0,laugh=last?1:0;
   if(play&&u>.42&&n!==beat){beat=n;const p=V(mine?spot.x-.18:actor.position.x+.22,.85,-1.0);for(let i=0;i<11;i++)puffs.one(p.clone().add(V((Math.random()-.5)*.25,Math.random()*.25,(Math.random()-.5)*.25)),V((Math.random()-.5)*1.3,.5+Math.random()*1.0,(Math.random()-.3)*.9),{life:2.0+Math.random(),from:.055,to:.075,color:i%3?'#ffffff':'#fff1dc',thick:1,drag:2.4,tall:.6});sound('pass');if(n===1||n===5)say(`${name()}: ${SAID.pillow[n===1?0:1]}`);}
   if(last&&beat!==99){beat=99;say(`${name()}: ${SAID.pillow[2]}`);sound('laugh');}
   actor.position.set(from.x+(mine?.10*swing:-.10*hit),mine?0:.03*hit,from.z);actor.rotation.z=(mine?0:.10*hit);b.Head.rotation.x+=laugh*(.10+.05*Math.sin(t*14));
   if(!mine){g.position.x-=.10*swing;g.rotation.z=0;}else{g.position.x+=.10*hit;g.rotation.z=-.10*hit;v.head.rotation.x=-.12*hit;}if(last){v.torso.rotation.x=.12+.05*Math.sin(t*13);v.speak(.5+.5*Math.sin(t*13));}else if(play)v.speak(hit*.8);
   // both hands on the pillow: up over the head, and down in front
   const hold=(sw,own)=>own.set(0,T.MathUtils.lerp(.52,1.02,Math.sin(Math.PI*ease(sw,0,.5)))-(sw>.5?.30*ease(sw,.5,1):0),.34+.30*ease(sw,.45,.9)*(1-ease(sw,.92,1)));
   const pose=play?u:0,wind=mine?Math.sin(Math.PI*ease(pose,0,.46)):0,strike=mine?ease(pose,.40,.58)*(1-ease(pose,.78,1)):0,h=V(-.52*wind+.04*strike,.50+.14*wind+.14*strike,.43-.26*wind+.27*strike),f=hold(mine?0:pose,V());fresh();const hp=actor.localToWorld(h);pillows[0].position.copy(hp);pillows[0].rotation.set(-1.0+.7*strike,actor.rotation.y-1.1*wind,.5*wind,'YXZ');
   for(const [side,x]of [['L',1],['R',-1]])reach(side,actor.localToWorld(V(h.x+x*(side==='R'?.17:.17-.10*wind),h.y,h.z)),k*(side==='L'?1-wind:1));
   g.updateMatrixWorld(true);pillows[1].position.copy(g.localToWorld(V(0,f.y*.92,f.z+.02)));pillows[1].rotation.set(-1.0+1.2*(mine?0:swing),g.rotation.y,0,'YXZ');for(const e of [0,1])w.reach(e,g.localToWorld(V(e?.17:-.17,f.y*.92,f.z)),k);
   for(const p of pillows){p.visible=k>.05;p.scale.setScalar(Math.max(.01,k));}const {top}=things().bed;top.visible=k<.3;d.setExpression(last?'Laugh':mine?'Cheer':hit>.4?'Wide':'Laugh');task.detail=last?'หัวเราะจนหมดแรง':mine?'ฟาดเบา ๆ หนึ่งที':'โดนเข้าเต็ม ๆ';}
 };
 function hide(){const {id}=s.home.stay;callers.guest(id,{k:0,sit:0,hide:true});}
 function update(task,dt,time){
  const a=s.home.stay;puffs.update(dt);
  if(!a.id){if(me)gone();const now=Math.floor(s.minute/20)+s.day*100;if(s.autoLife&&now!==checked&&!busy()&&!task&&s.position.z<8&&Math.abs(s.position.x)<13){checked=now;const id=whoStays(s);if(id)ask(id,false);}return;}
  if(!holds(s)){if(a.part==='asked'){say(`${name()}ติดธุระ ไว้คืนอื่นนะ`);over(s);save();}else end();return;}
  if(a.part==='asked'){if(s.minute>=ARRIVE&&!busy()&&s.position.z<9&&Math.abs(s.position.x)<14)adopt.night(a.id);return;}
  if(!me)build(a.id,a.part==='morning'?'night':a.part);
  // the other one waits by the door where nobody sees them
  if((hidden-=dt)<=0){hidden=40;callers.invite(a.id,DOOR,400);hide();}
  const mine=task?.id?.startsWith('stay-')&&task.phase==='doing'?task:null;me.up=!(task?.id==='bed')&&s.position.z<30;
  if(mine){if(active!==mine){reset();active=mine;from.copy(actor.position);yaw=actor.rotation.y;beat=-1;line='';stand=poseOf('Idle');sit=poseOf('Sit_Test');const wide=innerWidth<innerHeight?1.4:1;view(V(-1.62,.62,-1.6),V(-1.62-1.35*wide,1.95*wide,-1.6+3.5*wide));}friend(dt,time);POSE[mine.id.slice(5)](mine,mine.duration-mine.remaining,dt,time);}
  else{if(active)reset();friend(dt,time);}
  if(!me)return;const {bed,cover}=things();if(me.roll>0){me.roll-=dt*.6;const k=Math.max(0,me.roll);bed.roll.scale.set(1,1+1.4*(1-k),Math.max(.12,k));bed.top.visible=false;if(k<=0){bed.g.visible=false;me.roll=0;}}
  const covered=me.doing==='lie'||me.doing==='rise';cover.m.visible=bed.g.visible&&a.part!=='lay'&&me.k>.5&&covered;if(cover.m.visible)cover.over(ease(me.k,.6,1));
 }
 function reset(){active=null;line='';actor.rotation.z=0;if(!set)return;set.screen.visible=set.bowl.visible=set.glow.visible=false;for(const p of set.pillows)p.visible=false;if(set.bed.g.visible){set.bed.roll.scale.set(1,1,1);set.bed.roll.position.z=0;set.bed.top.visible=s.home.stay.part!=='lay';set.bed.top.scale.setScalar(1);set.bed.top.position.y=0;if(s.home.stay.part==='lay')set.bed.g.visible=false;}}
 return {update,auto,ask,begin,reset,tapped,do:DO,end,get on(){return on();},get id(){return on()?s.home.stay.id:'';},get me(){return me;}};
}
