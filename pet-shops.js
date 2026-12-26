import * as T from 'three';
import {PUPPIES,PETSHOP,VET,PENS,TABLES,PET_ROW} from './pet-data.js?v=look42';
import {slab,contactShade} from './bedroom.js?v=look42';
import {add,lathe,pipe,leg,glaze,enamel,steel,brass,pottedPlant,roundRug} from './furniture.js?v=look42';
import {surface,draw,roll} from './surfaces.js?v=look42';
import {bakeColours} from './rooms.js?v=look42';
import {picture,signBoard,FONT} from './eatery-scene.js?v=look42';
import {middled} from './picture.js?v=look42';
import {hire} from './staff.js?v=look42';
import {createSpray} from './spray.js?v=look42';
import {good,collar,bowls,held} from './pet-things.js?v=look42';
import {BREEDS,BREED_IDS,KINDS,kindOf} from './dog-breeds.js?v=look42';
import {createDog} from './dog-model.js?v=look42';
import {createMotion} from './dog-motion.js?v=look42';
// The fourth row of the town: puppies waiting for somebody, the shop with everything they need, and the clinic.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.7,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),turned=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);return o;},ease=T.MathUtils.smoothstep;
export const petShopOpen=s=>s.minute>=540&&s.minute<1230;
const paw=(c,x,y,r,turn=0)=>{c.save();c.translate(x,y);c.rotate(turn);c.beginPath();c.ellipse(0,r*.25,r*.62,r*.5,0,0,7);c.fill();for(const [a,b,w]of [[-.72,-.30,.22],[-.27,-.68,.25],[.27,-.68,.25],[.72,-.30,.22]]){c.beginPath();c.ellipse(a*r,b*r,w*r,w*r*1.3,a*.5,0,7);c.fill();}c.restore();};
function shell(house,R,{wall:inside,side,trim,floor,rough=.55,sign:[emoji,ink,paper],tall=2.4}){
 const all=new T.Group(),still=new T.Group();all.name='pets-'+R.id;all.position.set(R.x,0,R.z0);all.add(still);const W=R.x1-R.x0,D=R.z1-R.z0,{garden,floors}=house;
 garden.bare.push((x,z)=>x>R.x0-.3&&x<R.x1+.3&&z>R.z0-.25&&z<R.front+.1);
 add(still,slab(W+.3,.2,D+.2,.03),surface('stone','#a99d8c'),0,-.088,D/2);const f=add(all,new T.PlaneGeometry(W,D),mat('#fff',rough,{map:floor}),0,.021,D/2);f.rotation.x=-Math.PI/2;f.castShadow=false;floors.push(f);
 const wall=(w,h,d,color,x,y,z)=>{const o=add(still,new T.BoxGeometry(w,h,d),mat(color,.9),x,y,z);o.userData.moves=o.material.userData.lit=true;return o;};
 wall(W+.1,tall,.1,inside,0,tall/2,-.05);for(const s of [-1,1]){wall(.1,.62,3.9,side,s*W/2,.31,1.95);add(still,slab(.15,.05,3.94,.02),trim,s*W/2,.64,1.95);}add(still,slab(W+.2,.07,.17,.02),trim,0,tall+.02,-.05);
 const wide=Math.min(4.4,W-1.2),o=add(all,new T.BoxGeometry(wide,.64,.12),[trim,trim,trim,trim,signBoard(R.name,emoji,ink,paper),trim],0,tall+.42,-.02);o.castShadow=true;add(still,slab(wide+.16,.80,.07,.03),trim,0,tall+.42,-.07);
 return {all,still,W,D};}
// a counter one is served at, with a till
function counter(g,x,z,w,front,top){add(g,slab(w,.60,.46,.02),front,x,.32,z);add(g,slab(w+.10,.045,.54,.014),top,x,.64,z);add(g,slab(.20,.11,.16,.02),mat('#fbf7ee',.4),x-w*.24,.715,z-.02);turned(add(g,slab(.17,.11,.014,.006),mat('#39464a',.3),x-w*.24,.80,z-.05),-.4);contactShade(g,w+.3,.75,x,z,.4);}
export function createPetShops(d,house){
 const world=new T.Group();world.name='Pets';house.world.add(world);const {garden,floors}=house;
 // paving before all three, and a hedge behind
 {const x0=PUPPIES.x0-.3,x1=VET.x1+.3,z0=PUPPIES.z1,z1=PUPPIES.front,o=add(world,new T.BoxGeometry(x1-x0,.05,z1-z0),surface('stone','#d3c8b6'),(x0+x1)/2,-.0455,(z0+z1)/2);o.castShadow=false;floors.push(o);garden.bare.push((x,z)=>x>x0&&x<x1&&z>z0-.4&&z<z1+.08);for(let i=0;i<23;i++){const x=PUPPIES.x0+.4+i*.93;if(PET_ROW.some(r=>x>r.x0-.2&&x<r.x1+.2))garden.bushes.push({x,y:-.06,z:PUPPIES.z0-.62+.07*Math.sin(i*2.1),r:.31+.06*Math.sin(i*1.9)});}}
 const gold=brass(),chrome=steel(),oak=mat('#c39a6b',.55),cream=mat('#fbf4e6',.5),targets=[],put=(o,action)=>{o.userData.homeAction=action;return o;};
 // ================ the puppies
 const coral=mat('#e08a70',.55),P=shell(house,PUPPIES,{wall:'#fbe6d6',side:'#f6d7c4',trim:coral,rough:.4,sign:['🐶','#8a4a36','#fff3e4'],floor:draw('puppy-floor',560,360,(c,w,h)=>{for(let i=0;i<14;i++)for(let k=0;k<9;k++){c.fillStyle=(i+k)%2?'#f3dfc6':'#fbefdd';c.fillRect(i*40,k*40,40,40);}c.fillStyle='rgba(214,140,112,.34)';const r=roll(5);for(let i=0;i<16;i++)paw(c,20+r()*520,130+r()*215,9+r()*5,r()*6);})});
 world.add(P.all);put(P.all,'puppies');targets.push(P.all);
 {const g=P.still,UP=.26,white=mat('#fffaf0',.45),glass=mat('#dcecef',.05,{transparent:true,opacity:.20,depthWrite:false});
  PENS.forEach((p,i)=>{const b=BREEDS[BREED_IDS[i]],tint=['#f1c9b0','#f4d9a4','#cfdcb9','#c4dbe2','#e6cfe0'][i];
   add(g,slab(p.w*2+.02,UP,p.d*2,.02),coral,p.x,UP/2+.01,p.z);const mat_=add(g,slab(p.w*2-.08,.05,p.d*2-.06,.02),surface('cloth',tint,{scale:7,bump:1.4}),p.x,UP+.025,p.z);mat_.castShadow=false;
   for(const s of i===0?[-1,1]:[1])add(g,slab(.045,.36+UP,p.d*2+.04,.014),white,p.x+s*(p.w+.055),(.36+UP)/2+.01,p.z);
   const pane=add(P.all,new T.BoxGeometry(p.w*2+.05,.27,.014),glass,p.x,.20+UP,p.z+p.d+.02);pane.castShadow=false;pane.userData.moves=true;add(g,slab(p.w*2+.10,.09,.045,.014),white,p.x,UP+.02,p.z+p.d+.02);add(g,slab(p.w*2+.10,.03,.05,.012),white,p.x,.345+UP,p.z+p.d+.02);{const o=add(g,new T.PlaneGeometry(.30,.18),picture(150,90,(c,w,h)=>{c.fillStyle='#e08a70';c.fillRect(0,0,w,h);c.fillStyle='#fff3e4';paw(c,w/2,h/2+6,24);}),p.x,UP*.52,p.z+p.d+.012);o.castShadow=false;}
   const bowl=bowls();bowl.g.scale.setScalar(.62);bowl.g.position.set(p.x+(i%2?-.36:.36),UP+.05,p.z-.42);g.add(bowl.g);const toy=good(i%2?'toy-duck':'toy-rope');toy.scale.setScalar(.7);toy.position.set(p.x+(i%2?.40:-.40),UP+.05,p.z+.30);toy.rotation.y=i*1.3;g.add(toy);
   const card=add(P.all,new T.PlaneGeometry(1.06,.46),picture(460,200,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle=tint;x.fillRect(0,0,18,h);x.fillStyle='#8a4a36';x.textBaseline='middle';x.font='600 58px '+FONT;middled(x,b.name,w/2+8,72);x.font='30px '+FONT;const [a1,a2]=(m=>[b.about.slice(0,m),b.about.slice(m+1)])(b.about.indexOf(' ',Math.floor(b.about.length*.38)));middled(x,a1,w/2+8,126);middled(x,a2,w/2+8,164);}),p.x,1.30,.012);card.castShadow=false;add(g,slab(1.14,.54,.025,.01),coral,p.x,1.30,-.002);});
  // bunting, a shelf of framed families, the counter with a jar of biscuits
  const cord=[];for(let i=0;i<=30;i++){const u=i/30*6;cord.push([-3.3+i*.22,2.18-.16*Math.abs(Math.sin(u*Math.PI/2)),.05]);}add(g,pipe(cord,.007,90),oak);for(let i=1;i<30;i++){const s=new T.Shape();s.moveTo(-.07,0);s.lineTo(.07,0);s.lineTo(0,-.15);const f=add(g,new T.ShapeGeometry(s),mat(['#e08a70','#f4d28a','#9fc0a2','#9cc0cf'][i%4],.9,{side:T.DoubleSide}),...cord[i]);f.position.z=.056;f.castShadow=false;}
  counter(g,2.87,3.0,.98,mat('#f0b99f',.6),oak);const jar=add(P.all,lathe([[0,0],[.075,0],[.082,.02],[.082,.15],[.066,.17],[0,.17]],26),mat('#e4f0ee',.05,{transparent:true,opacity:.4}),3.20,.665,3.0);jar.castShadow=false;add(g,new T.CylinderGeometry(.07,.07,.025,24),coral,3.20,.845,3.0);const r=roll(3);for(let i=0;i<9;i++){const b=add(g,slab(.05,.014,.02,.006),mat('#c98f52',.9),3.20+(r()-.5)*.07,.69+i*.013,3.0+(r()-.5)*.07);b.rotation.y=r()*6;}
  const rug=add(g,new T.CylinderGeometry(1.05,1.05,.012,50),mat('#f6cdb8',1),-.4,.027,2.75);rug.castShadow=false;const r2=add(g,new T.CylinderGeometry(.86,.86,.013,50),mat('#fdf3e2',1),-.4,.028,2.75);r2.castShadow=false;pottedPlant(P.all,-3.1,3.9,{seed:131,tall:.55,clay:'#e08a70'});pottedPlant(P.all,3.15,3.95,{seed:133,tall:.5,clay:'#f4d28a'});
  P.still.userData.done=true;bakeColours(g);}
 // One puppy in every pen, another of its kind each day. They are only there while somebody is near enough to see them.
 const inPens=PENS.map((p,i)=>({p,breed:BREED_IDS[i],dog:null,kind:'',seed:i*1.7,pose:'sit',until:0,x:0,z:0,yaw:0,tx:0,tz:0}));let shown=null;const showing={kind:'',dog:null,mo:null,g:null,t:0};
 const spare=new T.Vector3();
 const kindToday=(breed,day)=>{const list=KINDS.filter(k=>kindOf(k).breed===breed);return list[(day*3+breed.length)%list.length];};
 let built=0;
 function puppies(s,dt,time,actor){
  const far=d.camera.position.distanceTo(spare.set(PUPPIES.x,.5,PUPPIES.z)),near=far<17,gone=far>30;built-=dt;
  for(const q of inPens){
   if(gone){if(q.dog){P.all.remove(q.dog.g);q.dog.dispose();q.dog=null;}continue;}
   const want=showing.kind&&kindOf(showing.kind).breed===q.breed?q.kind||kindToday(q.breed,s.day):kindToday(q.breed,s.day);
   if((!q.dog||q.kind!==want)&&near&&built<=0){if(q.dog){P.all.remove(q.dog.g);q.dog.dispose();}q.kind=want;q.dog=createDog(want,{grown:.18,fine:.6});q.mo=createMotion(q.dog);P.all.add(q.dog.g);q.x=q.p.x;q.z=q.p.z+.05;q.until=0;built=.12;}
   if(!q.dog)continue;const g=q.dog.g;if(time>q.until||q.until-time>20){q.pose=['sit','stand','walk','down','bow','walk','belly','sleep'][Math.floor(Math.abs(Math.sin(time*3.7+q.seed))*7.99)];q.until=time+(q.pose==='walk'?2.4:q.pose==='sleep'?9:4.5);const a=Math.sin(time*5.1+q.seed),b=Math.cos(time*3.3+q.seed*2);q.tx=q.p.x+a*.30;q.tz=q.p.z+.12+b*.24;}
   const watched=actor&&Math.hypot(actor.position.x-(PUPPIES.x+q.p.x),actor.position.z-(PUPPIES.z0+q.p.z))<2.6;let pose=q.pose;if(watched&&['walk','sleep','down'].includes(pose))pose=Math.sin(q.seed*3)>0?'sit':'beg';
   if(pose==='walk'){const dx=q.tx-q.x,dz=q.tz-q.z,l=Math.hypot(dx,dz);if(l>.03){const v=Math.min(l,dt*.32);q.x+=dx/l*v;q.z+=dz/l*v;q.yaw+=Math.atan2(Math.sin(Math.atan2(dx,dz)-q.yaw),Math.cos(Math.atan2(dx,dz)-q.yaw))*Math.min(1,dt*6);}else pose='stand';}
   else{const want2=watched?Math.atan2(actor.position.x-PUPPIES.x-q.x,actor.position.z-PUPPIES.z0-q.z):.35*Math.sin(q.seed*2);q.yaw+=Math.atan2(Math.sin(want2-q.yaw),Math.cos(want2-q.yaw))*Math.min(1,dt*3);}
   g.position.set(q.x,.31,q.z);g.rotation.y=q.yaw;q.mo.update(pose,Math.min(dt,.05),time+q.seed,{speed:.32,happy:watched?.9:.35});q.dog.near(d.camera);}
 }
 // The one that is being looked at comes out and sits before her.
 const SHOW=V(-.35,.03,3.15);
 function show(kind){if(showing.kind===kind)return;if(showing.dog){P.all.remove(showing.dog.g);showing.dog.dispose();showing.dog=null;}showing.kind=kind;if(kind){showing.dog=createDog(kind,{grown:.18});showing.mo=createMotion(showing.dog);P.all.add(showing.dog.g);showing.t=0;}}
 function shownNow(dt,time,actor){const o=showing;if(!o.dog)return;o.t+=dt;const hop=Math.max(0,1-o.t*2.2);o.dog.g.position.set(SHOW.x,SHOW.y+.22*hop*Math.abs(Math.sin(o.t*9)),SHOW.z);o.dog.g.rotation.y=.42+.35*Math.sin(time*.4);const u=o.t%13;o.mo.update(u<5?'sit':u<8?'stand':u<10?'beg':'sit',Math.min(dt,.05),time,{happy:1,look:[.3*Math.sin(time*.8),.3]});o.dog.near(d.camera);}
 // ================ everything they need
 const teal=mat('#3f7f7a',.5),G=shell(house,PETSHOP,{wall:'#e3efe6',side:'#cfe3d8',trim:teal,rough:.45,sign:['🦴','#fff3cf','#3f7f7a'],floor:draw('petshop-floor',512,384,(c,w,h)=>{const r=roll(33);for(let y=0;y<12;y++)for(let x=-1;x<4;x++){const v=r(),a=x*150+(y%2)*75;c.fillStyle=`rgb(${206+v*22},${170+v*22},${122+v*20})`;c.fillRect(a,y*32,150,32);c.strokeStyle='rgba(90,55,25,.25)';c.strokeRect(a,y*32,150,32);}})});
 world.add(G.all);put(G.all,'petshop');targets.push(G.all);
 {const g=G.still,shelf=(y,x=0,w=5.8,z=.36,deep=.46)=>add(g,slab(w,.04,deep,.01),oak,x,y,z);for(const x of [-2.92,-1.0,1.0,2.92])add(g,slab(.05,1.62,.48,.01),oak,x,.81,.36);for(const y of [.10,.60,1.10,1.60])shelf(y);
  const stock=(id,x,y,k,turn=0)=>{const o=good(id);o.scale.setScalar(k);o.position.set(x,y,.36);o.rotation.y=turn;g.add(o);return o;};
  for(const [i,id]of ['bed-oat','bed-berry','bed-sage'].entries()){const o=stock(id,-2.45+i*.52,.76,.40);turned(o,1.15,0,0);o.position.z=.30;stock(id,-2.38+i*.48,.13,.40);}
  for(let i=0;i<7;i++){const b=held('bag');b.visible=true;b.position.set(-.78+i*.26,.29+(i%2?.0:.01),.38);b.rotation.y=.1*Math.sin(i*3);g.add(b);b.children.forEach(o=>o.material=o.material.clone());}
  for(let i=0;i<4;i++)stock('toy-duck',-.70+i*.24,.62,1.15,.3*Math.sin(i*2));for(let i=0;i<3;i++)stock('toy-rope',.40+i*.03,.62+i*.055,1,.2*i);for(let i=0;i<2;i++)stock('feeder',1.32+i*.42,.12,.78);stock('feeder',2.45,.12,.78,-.2);
  for(let i=0;i<4;i++){const b=bowls();b.g.scale.setScalar(.62);b.g.position.set(1.30+i*.42,.62,.38);g.add(b.g);}
  // collars and scarves on stands, one beside the other
  for(const [i,id]of ['collar-red','collar-blue','collar-bell','collar-flower'].entries()){const q=add(g,leg(.17,.028,.032),cream,-2.5+i*.42,1.205,.36);void q;const o=collar(id.slice(7));o.scale.setScalar(.095);o.position.set(-2.5+i*.42,1.215,.36);o.rotation.x=.22;g.add(o);const b=add(g,new T.SphereGeometry(.088,18,14),cream,-2.5+i*.42,1.22,.36);b.scale.y=1.1;}
  for(const [i,id]of ['scarf-red','scarf-star','scarf-sage','bow-pink'].entries()){const x=-.66+i*.44,b=add(g,new T.SphereGeometry(.095,18,14),cream,x,1.27,.36);b.scale.y=1.25;add(g,leg(.12,.03,.05),cream,x,1.17,.36);const o=good(id);o.position.set(x,id==='bow-pink'?1.25:1.29,.36);g.add(o);}
  {const r=roll(8);for(let i=0;i<9;i++)add(g,slab(.13,.20+.05*r(),.13,.02),mat(['#e9b660','#8fae9a','#e79bad','#9cc0cf'][i%4],.7),1.20+i*.19,1.235,.36);for(let i=0;i<12;i++)add(g,lathe([[0,0],[.055,0],[.06,.02],[.06,.13],[.05,.145],[0,.145]],18),mat(['#f4ead6','#c9dcc8','#f1c9b0'][i%3],.35),-2.6+i*.47,1.62,.36);}
  // two kennels to walk round, a table of cushions, the counter
  const k1=good('kennel-cedar');k1.scale.setScalar(.74);k1.position.set(-2.52,.02,1.18);k1.rotation.y=.35;g.add(k1);const k2=good('kennel-mint');k2.scale.setScalar(.62);k2.position.set(-1.84,.02,1.30);k2.rotation.y=.2;g.add(k2);
  add(g,new T.CylinderGeometry(.66,.66,.04,40),oak,0,.42,1.40).scale.z=.55;for(const [x,z]of [[-.45,-.12],[.45,-.12],[-.45,.12],[.45,.12]])add(g,leg(.40,.025,.018),oak,x,.21,1.40+z);contactShade(g,1.6,.9,0,1.4,.4);
  for(const [i,id]of ['bed-berry','toy-duck','bed-sage'].entries()){const o=good(id);o.scale.setScalar(i===1?1.25:.44);o.position.set([-.34,.0,.36][i],.44,1.40+(i===1?.12:0));g.add(o);}
  counter(g,2.02,2.6,.98,teal,oak);for(let i=0;i<3;i++)add(g,lathe([[0,0],[.05,0],[.055,.10],[.04,.12],[0,.12]],18),mat(['#e79bad','#f3c95e','#9cc0cf'][i],.4),2.18+i*.12,.665,2.62);pottedPlant(G.all,-2.75,3.9,{seed:141,tall:.55,clay:'#3f7f7a'});pottedPlant(G.all,2.72,3.9,{seed:143,tall:.5,clay:'#e9b660'});
  {const o=add(g,new T.CylinderGeometry(.95,.95,.012,46),mat('#a9cdbd',1),-.35,.027,2.55);o.castShadow=false;const q=add(g,new T.CylinderGeometry(.78,.78,.013,46),mat('#f6f0dc',1),-.35,.028,2.55);q.castShadow=false;}
  bakeColours(g);}
 // ================ the clinic
 const green=mat('#6fa183',.5),C=shell(house,VET,{wall:'#cfe6dc',side:'#bcdccf',trim:green,rough:.3,sign:['🐾','#3f7a5c','#fbfff8'],floor:draw('vet-floor',640,352,(c,w,h)=>{for(let i=0;i<20;i++)for(let k=0;k<11;k++){c.fillStyle=(i*7+k*3)%5?'#eef3ee':'#dbe9e1';c.fillRect(i*32,k*32,32,32);c.strokeStyle='rgba(90,120,105,.18)';c.strokeRect(i*32,k*32,32,32);}})});
 world.add(C.all);put(C.all,'vet');targets.push(C.all);const lamp=mat('#fffaf0',.3,{emissive:'#fff3d8',emissiveIntensity:0});let tubWater,foam;
 {const g=C.still,white=mat('#fbfbf7',.35);
  // cupboards along the wall, with jars; a chart of dogs; a lamp over the table
  add(g,slab(7.6,.70,.30,.015),white,0,.36,.20);add(g,slab(7.7,.04,.35,.01),mat('#c9ded3',.4),0,.73,.21);for(let i=0;i<10;i++){add(g,slab(.70,.56,.014,.006),mat('#f2f6f1',.4),-3.42+i*.76,.36,.357);add(g,new T.SphereGeometry(.014,12,8),chrome,-3.14+i*.76,.52,.372);}
  const r=roll(12);for(let i=0;i<20;i++){const x=-3.6+i*.375+.06*r();if(i%6===3)continue;add(g,lathe([[0,0],[.045,0],[.05,.02],[.05,.10+.05*r()],[.03,.16],[0,.17]],18),mat(['#9cc4bd','#f4e3b8','#e7b7a6','#b9d3e4'][i%4],.25),x,.75,.20);}
  const chart=(x,y,w,h,paint)=>{const o=add(C.all,new T.PlaneGeometry(w,h),picture(Math.round(w*420),Math.round(h*420),paint),x,y,.012);o.castShadow=false;add(g,slab(w+.07,h+.07,.02,.008),green,x,y,-.002);};
  chart(-2.2,1.55,1.05,.72,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.fillStyle='#6fa183';x.font='600 44px '+FONT;x.textBaseline='middle';middled(x,'น้องหมาแข็งแรงดี',w/2,46);x.fillStyle='#d9a066';for(let i=0;i<3;i++){const a=85+i*135,b=196;x.beginPath();x.ellipse(a,b,46,26,0,0,7);x.fill();x.beginPath();x.ellipse(a+44,b-30,24,22,0,0,7);x.fill();for(const q of [-28,-12,14,30])x.fillRect(a+q,b+14,9,34);x.fillStyle=['#a9602f','#eedcb8','#5b3423'][i];}x.fillStyle='#c9584f';paw(x,w-52,h-46,20);});
  chart(.45,1.55,.92,.72,(x,w,h)=>{x.fillStyle='#a9d3e6';x.fillRect(0,0,w,h);x.fillStyle='#2f5f7c';x.font='600 46px '+FONT;x.textBaseline='middle';middled(x,'มุมอาบน้ำ',w/2,52);x.fillStyle='rgba(255,255,255,.95)';const q=roll(4);for(let i=0;i<24;i++){x.beginPath();x.arc(30+q()*(w-60),110+q()*160,8+q()*22,0,7);x.fill();}});
  chart(2.45,1.55,.92,.72,(x,w,h)=>{x.fillStyle='#fbeee6';x.fillRect(0,0,w,h);x.fillStyle='#b7745f';x.font='600 46px '+FONT;x.textBaseline='middle';middled(x,'มุมตัดขน',w/2,52);x.lineWidth=14;x.strokeStyle='#b7745f';x.beginPath();x.moveTo(130,230);x.lineTo(270,110);x.moveTo(130,110);x.lineTo(270,230);x.stroke();for(const y of [96,244]){x.beginPath();x.arc(114,y,20,0,7);x.stroke();}});
  // the table one is looked at on, with scales in it
  const table=(x,y,top)=>{add(g,slab(1.08,.05,.60,.02),top,x,y-.025,1.35);add(g,slab(1.0,.03,.52,.012),mat('#39464a',.8),x,y+.0,1.35).scale.y=.4;for(const a of [-.42,.42]){add(g,leg(y-.07,.030,.030),chrome,x+a,(y-.07)/2+.02,1.35);add(g,slab(.06,.03,.50,.012),chrome,x+a,.035,1.35);}contactShade(g,1.3,.85,x,1.35,.42);};
  table(-2.2,TABLES.check.y,white);table(2.45,TABLES.trim.y,mat('#f1d9cd',.5));
  add(g,leg(1.02,.018,.022),chrome,-1.52,.53,.78);add(g,pipe([[-1.52,1.02,.78],[-1.52,1.30,.80],[-1.75,1.40,1.0],[-2.0,1.34,1.18]],.014),chrome);{const o=add(C.all,lathe([[.02,.09],[.05,.08],[.15,0],[.14,-.004],[.03,.06]],32),lamp,-2.02,1.28,1.20);o.rotation.z=.25;}
  // the arm that keeps one from falling off the trimming table, and what is used there
  add(g,pipe([[2.95,.55,1.12],[2.95,1.25,1.12],[2.90,1.32,1.14],[2.55,1.34,1.22]],.013),chrome);add(g,slab(.36,.62,.32,.02),mat('#e6c3b3',.5),3.45,.33,1.05);for(const [i,id]of ['clipper','brush','nail'].entries()){const o=held(id);o.visible=true;o.position.set(3.36+i*.09,.70,1.05);o.rotation.set(id==='brush'?0:-1.4,.4*i,0);g.add(o);}
  // the tub: warm water, a hose on the wall, towels
  const tub=lathe([[0,.10],[.40,.10],[.46,.14],[.50,.40],[.545,.42],[.545,.45],[.47,.45],[.43,.17],[0,.15]],48),t=add(g,tub,glaze('#fbfaf6'),.45,0,1.35);t.scale.set(1,1,.68);for(const [a,b]of [[-.30,-.16],[.30,-.16],[-.30,.16],[.30,.16]])add(g,new T.SphereGeometry(.05,14,10),gold,.45+a,.06,1.35+b);contactShade(g,1.3,.95,.45,1.35,.45);
  tubWater=add(C.all,new T.CircleGeometry(.455,44),mat('#b9dfe8',.08,{transparent:true,opacity:.72,depthWrite:false}),.45,.30,1.35);tubWater.rotation.x=-Math.PI/2;tubWater.scale.y=.68;tubWater.castShadow=false;
  add(g,pipe([[.95,.76,.40],[.98,1.0,.50],[.95,1.05,.72],[.88,.80,.90],[.92,.52,1.0]],.012),chrome);for(let i=0;i<4;i++)add(g,slab(.30,.055,.20,.02),mat(['#fbfaf6','#b9d3e4','#f1d9cd','#c9ded3'][i],1),-.62,.77+i*.055,.22);
  foam=new T.InstancedMesh(new T.SphereGeometry(1,12,9),mat('#ffffff',.55),60);foam.frustumCulled=false;foam.raycast=()=>{};foam.visible=false;C.all.add(foam);
  // a bench to wait on, a scale on the floor, plants
  add(g,slab(.44,.07,1.0,.03),mat('#8fbf9a',.9),-3.58,.38,3.15);for(const z of [2.75,3.55])add(g,slab(.40,.34,.05,.012),oak,-3.58,.18,z);contactShade(g,.7,1.3,-3.58,3.15,.4);
  pottedPlant(C.all,-3.62,4.05,{seed:151,tall:.6,clay:'#6fa183'});pottedPlant(C.all,3.6,3.9,{seed:153,tall:.55,clay:'#9cc0cf'});add(g,slab(.62,.05,.46,.02),chrome,-1.0,.045,3.2);add(g,leg(.62,.014,.016),chrome,-1.0,.35,2.99);add(g,slab(.20,.12,.03,.01),mat('#39464a',.3),-1.0,.70,2.99);
  bakeColours(g);}
 const drops=createSpray(world,{count:90,size:.011,color:'#cfe8f2',life:.9});
 // ---- who works here
 const near=(R,x,z)=>[R.x+x,R.z0+z],at=(R,x,y,z)=>V(R.x+x,y,R.z0+z);
 const pie=hire('pie',house.world,[...near(PUPPIES,2.87,2.45),0]),tao=hire('taohu',house.world,[...near(PETSHOP,2.02,2.08),0]),fern=hire('fern',house.world,[...near(VET,...TABLES.check.staff),0]),foamy=hire('foam',house.world,[...near(VET,...TABLES.trim.staff),0]);
 let guest=false,atVet=false;
 const shops=[
  {id:'puppies',v:pie,open:petShopOpen,busy:()=>guest==='puppies',serve:[...near(PUPPIES,1.35,2.35),-.35],way:{x:PUPPIES.x-1.4,z:PUPPIES.z0+2.35},at:{x:PUPPIES.x-1.39,y:.02,z:PUPPIES.z0+2.0,yaw:Math.PI},sit:false,seconds:15,tend:'wear',hub:near(PUPPIES,1.6,2.1),thing:'jar',jobs:[{kind:'greet',turn:0},{kind:'write',at:near(PUPPIES,.7,2.1),turn:Math.PI},{kind:'sweep',at:near(PUPPIES,-1.6,3.4),turn:.3},{kind:'wipe',point:at(PUPPIES,2.9,.665,3.0),at:near(PUPPIES,2.87,2.45),turn:0}]},
  {id:'petshop',v:tao,open:petShopOpen,busy:()=>guest==='petshop',serve:[...near(PETSHOP,.95,2.35),-.5],way:{x:PETSHOP.x+.35,z:PETSHOP.z0+2.45},at:{x:PETSHOP.x+.1,y:.02,z:PETSHOP.z0+2.15,yaw:Math.PI},sit:false,seconds:14,tend:'wear',hub:near(PETSHOP,1.25,1.9),thing:'folded',jobs:[{kind:'wipe',point:at(PETSHOP,2.05,.665,2.6),at:near(PETSHOP,2.02,2.08),turn:0},{kind:'sort',point:at(PETSHOP,1.3,.70,.42),at:near(PETSHOP,1.3,1.0),turn:Math.PI},{kind:'greet',turn:0},{kind:'sort',point:at(PETSHOP,2.3,1.16,.42),at:near(PETSHOP,2.3,1.0),turn:Math.PI}]},
  {id:'vet',v:fern,open:s=>s.minute>=480&&s.minute<1260,busy:()=>atVet==='check'||atVet==='nails',hub:near(VET,-2.9,.72),thing:'jar',jobs:[{kind:'wipe',point:at(VET,-2.2,.55,1.3),at:near(VET,...TABLES.check.staff),turn:0},{kind:'sort',point:at(VET,-3.0,.80,.24),at:near(VET,-3.0,.72),turn:Math.PI},{kind:'write',at:near(VET,...TABLES.check.staff),turn:0}]},
  {id:'groomer',v:foamy,open:s=>s.minute>=480&&s.minute<1260,busy:()=>atVet==='bath'||atVet==='trim',hub:near(VET,1.5,.66),thing:'folded',jobs:[{kind:'wipe',point:at(VET,2.45,.59,1.3),at:near(VET,...TABLES.trim.staff),turn:0},{kind:'fold',point:at(VET,2.45,.60,1.3),at:near(VET,...TABLES.trim.staff),turn:0},{kind:'sort',point:at(VET,1.4,.80,.24),at:near(VET,1.4,.66),turn:Math.PI}]}];
 const foamAt=(()=>{const r=roll(77);return Array.from({length:60},()=>({u:r(),a:r()*6.28,k:.35+.65*r(),r:.018+.024*r()}));})(),M=new T.Matrix4(),q0=new T.Quaternion();
 return {world,targets,shops,staff:{pie,tao,fern,foamy},show,showing,SHOW,drops,
  // where a puppy stands in the world while it is being looked at
  showAt:()=>V(PUPPIES.x+SHOW.x,SHOW.y,PUPPIES.z0+SHOW.z),
  serving(id){guest=id;},working(id){atVet=id;},
  // bubbles over a dog in the tub: `k` how many of them, at a place given by a function of 0..1 along its back
  bubbles(k,along,time=0){foam.visible=k>0;if(k<=0)return;foamAt.forEach((o,i)=>{const p=along(o.u,o.a,o.k),s=k>i/60?o.r*(.85+.15*Math.sin(time*3+i)):0;M.compose(p,q0,V(s,s,s));foam.setMatrixAt(i,M);});foam.instanceMatrix.needsUpdate=true;},toClinic:p=>C.all.worldToLocal(p),
  update(s,dt,time,actor,night){if(dt<=0)return;puppies(s,dt,time,actor);shownNow(dt,time,actor);drops.update(dt);tubWater.position.y=.30+.003*Math.sin(time*2);lamp.emissiveIntensity=night*1.1+(atVet==='check'||atVet==='nails'?.8:0);}};
}
