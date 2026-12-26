import * as T from 'three';
import {CINEMA} from './house-layout.js?v=look38';
import {slab,contactShade} from './bedroom.js?v=look38';
import {add,cushion,lathe,pipe,leg,steel,brass,pottedPlant} from './furniture.js?v=look38';
import {surface,draw,roll} from './surfaces.js?v=look38';
import {bakeColours} from './rooms.js?v=look38';
import {hire} from './staff.js?v=look38';
import {picture,signBoard,FONT} from './eatery-scene.js?v=look38';
import {middled} from './picture.js?v=look38';
import {createReel} from './film-pictures.js?v=look38';
import {playing,showing,SHOW,feelAt} from './cinema-state.js?v=look38';
import {sunPhase} from './weather-state.js?v=look38';
// The picture house: on the left the hall, its screen turned a little towards whoever looks in from the street; on the
// right the foyer, with tickets, popcorn and what is on today.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.7,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),TALL=2.45;
export const RISE=[0,.13,.26],SCREEN={x:-5.36,y:1.40,z:1.78,w:3.24,h:1.82,yaw:1.08};
export function popcorn(){const g=new T.Group(),m=mat('#fffdf6',.7,{map:draw('popcorn-box',128,64,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#fffaf0':'#d2453a';c.fillRect(i*16,0,16,h);}})}),puff=mat('#fdf1cf',.95),r=roll(33);add(g,new T.CylinderGeometry(.082,.060,.15,26,1,true),m,0,.075,0).material.side=T.DoubleSide;const heap=new T.Group();g.add(heap);for(let i=0;i<22;i++){const a=i*2.4,q=.07*Math.sqrt((i+.5)/22);add(heap,new T.SphereGeometry(.019+.006*r(),8,6),puff,Math.cos(a)*q,.152+.03*(1-q/.07)+.008*r(),Math.sin(a)*q).castShadow=false;}bakeColours(heap);return g;}
export function createCinema(house){
 const C=CINEMA,all=new T.Group(),still=new T.Group();all.name='Cinema';all.position.set(C.x,0,C.z0);house.world.add(all);all.add(still);const W=C.x1-C.x0,D=C.z1-C.z0,{garden,floors,targets}=house;all.userData.homeAction='cinema';targets.push(all);
 const wine=mat('#7a2636',.85),velvet=mat('#a2303f',.95),gold=brass(),chrome=steel(),dark=mat('#2b2230',.9),cream=mat('#fbf2df',.6),bulbs=[0,1].map(()=>mat('#fff3cf',.45,{emissive:'#ffc866',emissiveIntensity:.3}));
 // ---- ground, floor and the pavement in front
 {const g=house.unseen(new T.Mesh(new T.BoxGeometry(25.6,.2,10.4)));g.position.set(-20-C.x,-.16,37-C.z0);all.add(g);floors.push(g);}
 garden.bare.push((x,z)=>x>C.x0-.25&&x<C.x1+.25&&z>C.z0-.25&&z<C.front+.1,(x,z)=>x>C.x1-.1&&x<-15.3&&z>C.z1-.5&&z<C.front+.1);
 add(still,slab(W+.3,.2,D+.2,.03),surface('stone','#a99d8c'),0,-.088,D/2);
 const plane=(x0,x1,map,rough=.8)=>{const o=add(all,new T.PlaneGeometry(x1-x0,D),mat('#ffffff',rough,{map}),(x0+x1)/2,.021,D/2);o.rotation.x=-Math.PI/2;o.castShadow=false;floors.push(o);};
 plane(-W/2,2.2,draw('hall-carpet',512,320,(c,w,h)=>{const r=roll(11);c.fillStyle='#5c2331';c.fillRect(0,0,w,h);for(let y=0;y<9;y++)for(let x=0;x<14;x++){const a=x*38+(y%2)*19,b=y*38;c.strokeStyle='rgba(222,170,96,.38)';c.lineWidth=2;c.beginPath();c.moveTo(a,b-13);c.lineTo(a+13,b);c.lineTo(a,b+13);c.lineTo(a-13,b);c.closePath();c.stroke();c.fillStyle='rgba(222,170,96,.35)';c.beginPath();c.arc(a,b,2.6,0,7);c.fill();}for(let i=0;i<4000;i++){c.fillStyle=r()<.5?'rgba(0,0,0,.09)':'rgba(255,220,200,.05)';c.fillRect(r()*w,r()*h,2,2);}}),.95);
 plane(2.2,W/2,draw('foyer-floor',512,512,(c,w,h)=>{for(let y=0;y<8;y++)for(let x=0;x<6;x++){c.fillStyle=(x+y)%2?'#f7ecd9':'#c9756c';c.fillRect(x*w/6,y*h/8,w/6,h/8);c.strokeStyle='rgba(70,30,30,.12)';c.strokeRect(x*w/6,y*h/8,w/6,h/8);}}),.35);
 {const p=add(all,new T.BoxGeometry(W+.3,.05,C.front-C.z1),surface('stone','#cdc2b0'),0,-.045,(C.front+C.z1)/2-C.z0);p.castShadow=false;floors.push(p);const q=add(all,new T.BoxGeometry(-15.35-C.x1+.1,.05,C.front-C.z1+.4),surface('stone','#cdc2b0'),(C.x1-15.35)/2-C.x,-.0462,(C.front+C.z1-.4)/2-C.z0);q.castShadow=false;floors.push(q);}
 // ---- walls
 const wall=(w,h,d,color,x,y,z,parent=still)=>{const o=add(parent,new T.BoxGeometry(w,h,d),mat(color,.9),x,y,z);o.userData.moves=o.material.userData.lit=true;return o;};
 wall(8.5,TALL,.1,'#4a2433',-2.0,TALL/2,-.05);wall(4.05,TALL,.1,'#f3dfc4',4.225,TALL/2,-.05);wall(.1,.95,4.6,'#4a2433',-6.2,.475,2.3);wall(.1,.5,4.6,'#f3dfc4',6.2,.25,2.3);wall(.1,1.25,3.05,'#5a2a3a',2.2,.625,1.525);
 for(const [w,x]of [[8.5,-2.0],[4.05,4.225]])add(still,slab(w,.07,.17,.02),gold,x,TALL+.02,-.05);for(const [x,h]of [[-6.2,.97],[2.2,1.27]])add(still,slab(.16,.05,x<0?4.64:3.09,.02),gold,x,h,x<0?2.3:1.525);add(still,slab(.16,.05,4.64,.02),gold,6.2,.52,2.3);
 add(still,slab(4.0,.62,.03,.01),wine,4.2,.33,.012);add(still,slab(4.0,.035,.05,.01),gold,4.2,.65,.018);
 // curtained panels and a lamp between them, along the back of the hall
 for(let i=0;i<4;i++){const g=new T.PlaneGeometry(1.0,1.75,36,2),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,.035*Math.sin(p.getX(k)*42));g.computeVertexNormals();const o=add(still,g,mat('#8c2f40',.95,{side:T.DoubleSide}),-2.75+i*1.32,1.22,.065);o.castShadow=false;add(still,slab(1.06,.05,.09,.015),gold,-2.75+i*1.32,2.11,.05);if(i<3){add(still,lathe([[0,-.09],[.05,-.02],[.085,.06],[.08,.062],[.045,-.01],[0,-.07]],18),gold,-2.09+i*1.32,1.62,.07);const l=add(all,new T.SphereGeometry(.045,14,10),bulbs[0],-2.09+i*1.32,1.66,.08);l.castShadow=false;}}
 // ---- the screen
 const reel=createReel(),screen=new T.Group();screen.position.set(SCREEN.x,0,SCREEN.z);screen.rotation.y=SCREEN.yaw;all.add(screen);const sheet=new T.MeshBasicMaterial({map:reel.texture,toneMapped:false}),s0=new T.Group();screen.add(s0);const cloth=add(screen,new T.PlaneGeometry(SCREEN.w,SCREEN.h),sheet,0,SCREEN.y,.03);cloth.castShadow=cloth.receiveShadow=false;
 add(s0,slab(SCREEN.w+.2,SCREEN.h+.2,.06,.02),mat('#17131a',.9),0,SCREEN.y,-.01);add(s0,slab(SCREEN.w+.5,.42,.55,.03),mat('#4a2c26',.6),0,.21,.10);add(s0,slab(SCREEN.w+.54,.03,.59,.012),gold,0,.425,.10);
 for(const e of [-1,1]){const g=new T.PlaneGeometry(.52,SCREEN.h+.42,26,8),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,.05*Math.sin(p.getX(k)*46+e));g.computeVertexNormals();add(s0,g,mat('#a2303f',.95,{side:T.DoubleSide}),e*(SCREEN.w/2+.10),SCREEN.y+.02,.10);}
 {const g=new T.PlaneGeometry(SCREEN.w+.72,.34,64,4),p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k);p.setZ(k,.04*Math.sin(x*34));p.setY(k,y-(.5-y/.34)*.07*Math.abs(Math.sin(x*2.6)));}g.computeVertexNormals();add(s0,g,mat('#8c2f40',.95,{side:T.DoubleSide}),0,SCREEN.y+SCREEN.h/2+.12,.16);add(s0,slab(SCREEN.w+.8,.05,.12,.02),gold,0,SCREEN.y+SCREEN.h/2+.30,.12);}
 // its light on the floor and on those in front
 const glow=new T.MeshBasicMaterial({map:draw('screen-glow',128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h*.5,0,w/2,h*.5,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),pool=add(all,new T.PlaneGeometry(4.6,3.8).rotateX(-Math.PI/2),glow,-3.6,.035,2.1);pool.castShadow=pool.receiveShadow=false;
 // ---- three rows of two, each a step higher
 [-2.35,-1.2,-.05].forEach((x,i)=>{if(RISE[i]){add(still,slab(1.14,RISE[i],2.15,.015),wine,x+.0,RISE[i]/2+.02,1.975);add(still,slab(.03,.02,2.15,.006),gold,x-.565,RISE[i]+.025,1.975);}for(const z of [1.55,2.40]){const g=new T.Group();g.position.set(x,RISE[i]+.02,z);g.rotation.y=-Math.PI/2;still.add(g);add(g,slab(.70,.26,.50,.04),dark,0,.15,-.02);add(g,cushion(.68,.15,.52,{puff:.45,seed:60+i}),velvet,0,.345,.01);const b=add(g,cushion(.70,.68,.14,{puff:.4,seed:63+i}),velvet,0,.69,-.28);b.rotation.x=-.10;add(g,slab(.74,.70,.05,.03),dark,0,.66,-.35).rotation.x=-.10;for(const e of [-1,1]){add(g,slab(.07,.30,.44,.02),dark,e*.385,.36,-.01);add(g,slab(.095,.04,.46,.018),mat('#c9a26b',.5),e*.385,.525,-.01);}contactShade(g,.95,.8,0,0,.4,.004);}});
 // ---- the foyer: the counter with its two, the popcorn machine, tickets and drinks
 {const g=new T.Group();g.position.set(5.22,0,2.15);still.add(g);contactShade(g,.9,3.1,0,0,.45);add(g,slab(.46,.78,2.72,.03),wine,0,.40,0);add(g,slab(.56,.045,2.84,.02),cream,0,.81,0);for(let i=0;i<9;i++)add(g,slab(.012,.62,.05,.004),gold,-.236,.40,-1.2+i*.3);add(g,slab(.02,.04,2.74,.008),gold,-.24,.74,0);
  // popcorn in a glass case on it
  const m=new T.Group();m.position.set(.02,.833,-.92);g.add(m);add(m,slab(.42,.10,.52,.02),mat('#d2453a',.4),0,.05,0);add(m,slab(.42,.09,.52,.02),mat('#d2453a',.4),0,.64,0);for(const a of [-1,1])for(const b of [-1,1])add(m,slab(.02,.5,.02,.004),gold,a*.19,.35,b*.24);const r=roll(5),puff=mat('#fdf1cf',.95);for(let i=0;i<110;i++){const a=i*2.4,q=Math.sqrt((i+.5)/110);add(m,new T.SphereGeometry(.021+.008*r(),7,5),puff,Math.cos(a)*q*.16,.115+.16*(1-q*q)+.02*r(),Math.sin(a)*q*.21).castShadow=false;}add(m,lathe([[0,0],[.07,0],[.085,.08],[.08,.08],[.066,.008],[0,.006]],20),chrome,0,.44,0);
  // the ticket desk
  add(g,slab(.05,.20,.28,.012),dark,.05,.94,.95).rotation.z=.25;for(let i=0;i<4;i++)add(g,slab(.09,.004,.05,.002),mat(['#f2c14e','#f2a2b4','#8fc1b5','#f2c14e'][i],.8),-.10,.837+i*.005,.55+i*.012).rotation.y=.2*i;add(g,lathe([[0,0],[.03,0],[.034,.02],[.012,.03],[.012,.05],[0,.05]],16),gold,-.10,.833,1.18);
  for(let i=0;i<3;i++)for(let k=0;k<3;k++)add(g,lathe([[0,0],[.028,0],[.036,.085],[.034,.085],[.026,.006],[0,.006]],16),mat(['#d2453a','#fbf2df','#d2453a'][k],.5),.10,.833+k*.03,-.30+i*.10);}
 const glassy=add(all,new T.BoxGeometry(.38,.46,.48),new T.MeshStandardMaterial({color:'#e8f4f4',transparent:true,opacity:.16,roughness:.05,depthWrite:false}),5.24,1.18,1.23);glassy.castShadow=false;
 const pops=new T.InstancedMesh(new T.SphereGeometry(.02,7,5),mat('#fdf1cf',.95),8);pops.position.set(5.24,1.27,1.23);pops.userData.moves=true;all.add(pops);
 // what is on today, in a frame of lamps, and what they sell
 let poster=null;const frame=new T.Group();frame.position.set(3.02,0,.30);still.add(frame);contactShade(frame,1.0,.5,0,0,.35);add(frame,slab(.80,1.30,.05,.02),gold,0,.92,-.02);for(const x of [-.3,.3])add(frame,slab(.05,.34,.24,.01),gold,x,.16,-.02);
 {const o=add(all,new T.PlaneGeometry(1.25,.80),picture(640,410,(x,w,h)=>{x.fillStyle='#fff6e2';x.fillRect(0,0,w,h);x.strokeStyle='#a2303f';x.lineWidth=12;x.strokeRect(10,10,w-20,h-20);x.fillStyle='#7a2636';x.font='600 46px '+FONT;middled(x,'ก่อนเข้าโรง',w/2,76);x.font='40px '+FONT;x.textAlign='left';[['🍿','ป๊อปคอร์นเนย'],['🥤','น้ำผลไม้เย็น'],['🎟️','ที่นั่งนุ่ม ๆ']].forEach(([e,n],i)=>{x.font='48px "Apple Color Emoji","Noto Color Emoji",sans-serif';x.fillText(e,70,160+i*82);x.font='40px '+FONT;x.fillText(n,156,156+i*82);});}),5.05,1.55,.012);o.castShadow=false;add(still,slab(1.33,.88,.03,.01),gold,5.05,1.55,-.005);}
 // the name over the door, with lamps running round it
 {const o=add(all,new T.BoxGeometry(3.5,.75,.12),[wine,wine,wine,wine,signBoard(C.name,'🎬','#ffe7ad','#8c2f3b'),wine],4.1,2.98,-.02);o.castShadow=true;for(const x of [2.9,5.3])add(still,leg(.2,.025,.025),gold,x,2.52,-.05);const ring=[];for(let i=0;i<=16;i++)for(const y of [-1,1])ring.push([-1.8+i*.225,y*.44]);for(let i=0;i<3;i++)for(const x of [-1,1])ring.push([x*1.8,-.22+i*.22]);for(const k of [0,1]){const l=ring.filter((_,i)=>(i>>1)%2===k),m=new T.InstancedMesh(new T.SphereGeometry(.035,10,8),bulbs[k],l.length),q=new T.Matrix4();l.forEach(([x,y],i)=>m.setMatrixAt(i,q.makeTranslation(4.1+x,2.98+y,.055)));m.userData.moves=true;all.add(m);}add(still,slab(3.72,1.0,.08,.03),gold,4.1,2.98,-.075);}
 // a rope on posts, two plants, a bush or two behind
 for(const z of [2.72,3.95]){for(const x of [3.05]){add(still,lathe([[0,0],[.11,0],[.10,.02],[.02,.035],[.018,.62],[.03,.63],[.03,.67],[0,.69]],18),gold,x,.02,z+.4);}}add(still,pipe([[3.05,.62,3.12],[3.05,.48,3.72],[3.05,.62,4.35]],.022),velvet);
 pottedPlant(all,-5.75,4.35,{seed:91,tall:.6,clay:'#8c2f3b'});pottedPlant(all,6.0,4.75,{seed:92,tall:.6,clay:'#c9a26b'});for(let i=0;i<17;i++)garden.bushes.push({x:C.x0+.4+i*.72,y:-.06,z:C.z0-.7+.08*Math.sin(i*2.3),r:.33+.07*Math.sin(i*1.7)});
 bakeColours(still);
 // ---- those who work there, and the box she is given
 const seller=hire('film',all,[5.84,3.05,-Math.PI/2]),popper=hire('corn',all,[5.84,1.45,-Math.PI/2]),boxes=[popcorn(),popcorn()];for(const b of boxes){b.visible=false;house.world.add(b);}
 const at=(x,y,z)=>V(C.x+x,y,C.z0+z);let hers=null,last=-2,today=0;
 let tending=()=>false;const munch=k=>(v,t)=>{v.head.rotation.x=.04*Math.sin(t*5);return false;};
 const seat=(x,z,i)=>({x:C.x+x,y:RISE[i]+.32,z:C.z0+z,yaw:-Math.PI/2}),open=s=>showing(s),busy=()=>false;
 const shops=[{id:'film-tickets',v:seller,parent:all,open,busy,way:{x:C.x-2.35,z:C.z0+3.35},at:seat(-2.35,2.40,0),sit:true,seconds:44,hub:[5.84,2.6],guest:munch(1),
   jobs:[{kind:'write',at:[5.84,3.05],turn:-Math.PI/2},{kind:'wipe',at:[5.84,2.75],turn:-Math.PI/2,point:at(5.25,.84,2.75)},{kind:'greet',at:[5.84,3.05],turn:-Math.PI/2}]},
  {id:'film-popcorn',v:popper,parent:all,open,busy,way:{x:C.x-.05,z:C.z0+3.35},at:seat(-.05,2.40,2),sit:true,seconds:40,tends:()=>tending(),hub:[5.84,1.8],guest:munch(2),
   jobs:[{kind:'scoop',at:[5.84,1.40],turn:-Math.PI/2,point:at(5.28,1.06,1.30)},{kind:'wipe',at:[5.84,1.85],turn:-Math.PI/2,point:at(5.25,.84,1.90)},{kind:'greet',at:[5.84,1.45],turn:-Math.PI/2}]}];
 const M=new T.Matrix4();
 function update(s,dt,time,near){const film=playing(s.day),on=showing(s),night=1-sunPhase(s.minute,s.day).daylight;
  if(film!==today){today=film;last=-2;const m=picture(320,520,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a2338');g.addColorStop(1,'#7a3a4c');x.fillStyle=g;x.fillRect(0,0,w,h);x.font='150px "Apple Color Emoji","Noto Color Emoji",sans-serif';x.fillStyle='#fff';middled(x,film.emoji,w/2,250);x.fillStyle=film.ink;x.font='600 34px '+FONT;const l=x.measureText(film.name).width;if(l>w-34)x.font=`600 ${34*(w-34)/l}px ${FONT}`;middled(x,film.name,w/2,360);x.fillStyle='#fff3dc';x.font='25px '+FONT;middled(x,'หนัง'+film.kind,w/2,404);x.font='600 28px '+FONT;middled(x,'วันนี้ฉาย',w/2,66);});m.userData.poster=true;m.emissive.set('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=.12;if(poster){poster.material.map.dispose();poster.material.dispose();poster.material=m;}else{poster=add(all,new T.PlaneGeometry(.70,1.14),m,3.02,.96,.312);poster.castShadow=false;}}
  // while nobody is near, the screen shows only what is on
  const t=hers??(near&&on?(time%(SHOW+6)):-1),frame=t<0?-1:Math.floor(t*(hers!==null?8:4));if(frame!==last){last=frame;reel.show(film,t,SHOW);}
  sheet.color.setScalar(on?1:.42);glow.color.set(film.ink);glow.opacity=on?(.10+.10*night)*(t>=0?.85+.15*Math.sin(time*7):1):0;
  bulbs.forEach((m,k)=>m.emissiveIntensity=on?(.35+.75*night)*(.45+.55*((Math.sin(time*3+k*Math.PI)>0)?1:.15)):.05);
  pops.visible=on&&near;if(pops.visible)for(let i=0;i<8;i++){const u=(time*1.3+i*.37)%1,a=i*2.4;pops.setMatrixAt(i,M.makeTranslation(Math.cos(a)*.10*u,.02+.16*Math.sin(Math.PI*u)-.10*u,Math.sin(a)*.14*u));}if(pops.visible)pops.instanceMatrix.needsUpdate=true;}
 return {g:all,shops,seller,popper,boxes,update,watch(t){hers=t;},tend(f){tending=f;},film:s=>playing(s.day),at};
}
