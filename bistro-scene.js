import * as T from 'three';
import {pictureOf} from './picture.js?v=look33';
import {BISTRO,CARE} from './house-layout.js?v=look33';
import {slab,contactShade} from './bedroom.js?v=look33';
import {add,cushion,lathe,pipe,leg,brass,steel,enamel,pottedPlant} from './furniture.js?v=look33';
import {surface,draw,roll} from './surfaces.js?v=look33';
import {bakeColours} from './rooms.js?v=look33';
import {reachHand,before} from './character-contact.js?v=look33';
import {dish,usedPlate,makeSteam} from './food.js?v=look33';
import {sunPhase} from './weather-state.js?v=look33';
import {serving,MAINS,SWEETS} from './bistro-state.js?v=look33';
import {hire,atEase,stretch,handOf} from './staff.js?v=look33';
// Marble, velvet and candlelight. Open towards us like every other room, with a gilt frame in place of a roof.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mat=(color,roughness=.6,more={})=>new T.MeshStandardMaterial({color,roughness,...more});
export const SEATED={y:.45,z:-.88},PLATE={y:.7405,z:-.20};
export function createBistro(d,house,actor){
 const {x0,x1,z0,z1,table:at}=BISTRO,W=x1-x0,D=z1-z0,all=new T.Group();all.name='Bistro';house.world.add(all);
 const gold=brass(),silver=steel(),green=mat('#2f5248',.75),dark=mat('#243f38',.7),cream=enamel('#f8f2e4'),rose=mat('#a8495a',.85),fixed=new T.Group();fixed.position.set((x0+x1)/2,0,0);all.add(fixed);
 house.garden.bare.push((x,z)=>x>x0-.25&&x<x1+.25&&z>z0-.25&&z<CARE.lane.z1+.1);const F=z1+.15;
 for(const [x,z,r]of [[-21.2,17.7,.36],[-19.4,17.7,.42],[-17.4,17.75,.38]])house.garden.bushes.push({x,y:-.06,z,r});
 // ---- the footing, a marble floor in two colours, and the red carpet up to it
 add(fixed,slab(W+.3,.2,D+.3,.03),surface('stone','#a99d8c'),0,-.088,(z0+z1)/2);
 const marble=draw('bistro-marble',1024,768,(c,w,h)=>{const r=roll(307),n=8,m=6;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const odd=(i+j)%2,a=w/n,b=h/m;c.fillStyle=odd?'#4b5a55':'#f1ebde';c.fillRect(i*a,j*b,a,b);c.save();c.beginPath();c.rect(i*a,j*b,a,b);c.clip();for(let k=0;k<5;k++){c.strokeStyle=odd?'rgba(230,238,230,.20)':'rgba(130,118,100,.22)';c.lineWidth=.7+r()*2;let x=i*a+r()*a,y=j*b;c.beginPath();c.moveTo(x,y);while(y<(j+1)*b){x+=(r()-.45)*34;y+=10+r()*18;c.lineTo(x,y);}c.stroke();}c.restore();c.strokeStyle='rgba(60,50,40,.35)';c.lineWidth=1.5;c.strokeRect(i*a,j*b,a,b);}});
 {const f=add(all,new T.PlaneGeometry(W,D),new T.MeshStandardMaterial({map:marble,roughness:.28}),(x0+x1)/2,.021,(z0+z1)/2);f.rotation.x=-Math.PI/2;f.castShadow=false;house.floors.push(f);}
 {const court=add(all,new T.BoxGeometry(W+.2,.05,CARE.lane.z0-z1),surface('stone','#d8cdb9',{scale:1.3}),(x0+x1)/2,-.045,(CARE.lane.z0+z1)/2);court.castShadow=false;house.floors.push(court);
  add(fixed,slab(1.1,.012,.8,.004),mat('#9c3a48',1),at.x-(x0+x1)/2-1.15,-.012,F+.2).castShadow=false;for(const s of [-1,1])add(fixed,slab(.03,.014,.8,.004),gold,at.x-(x0+x1)/2-1.15+s*.5,-.011,F+.2).castShadow=false;}
 // ---- a dark green wall, panelled in gold, with two tall arched mirrors
 add(fixed,new T.BoxGeometry(W,2.05,.1),green,0,1.025,z0-.05);add(fixed,slab(W+.1,.07,.16,.02),gold,0,2.08,z0-.05);add(fixed,slab(W,.16,.03,.01),dark,0,.1,z0+.02);
 const frame=(x,y,w,h)=>{for(const s of [-1,1]){add(fixed,slab(.018,h,.014,.004),gold,x+s*w/2,y,z0+.008);add(fixed,slab(w,.018,.014,.004),gold,x,y+s*h/2,z0+.008);}};for(const x of [-2.0,0,2.0])frame(x,.52,1.55,.62);
 for(const x of [-1.62,1.62]){const s=new T.Shape();s.moveTo(-.36,0);s.lineTo(.36,0);s.lineTo(.36,.62);s.absarc(0,.62,.36,0,Math.PI);s.closePath();const back=add(fixed,new T.ShapeGeometry(s,30),gold,x,.93,z0+.012);back.scale.set(1.11,1.06,1);back.position.y=.905;const g=add(fixed,new T.ShapeGeometry(s,30),mat('#c9d8d6',.12,{metalness:.35}),x,.93,z0+.02);g.castShadow=back.castShadow=false;for(const k of [-.12,.12])add(fixed,slab(.012,.95,.01,.003),gold,x+k,1.4,z0+.026);add(fixed,slab(.72,.012,.01,.003),gold,x,1.55,z0+.026);}
 {const c=document.createElement('canvas');c.width=1024;c.height=232;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#223c35';x.fillRect(0,0,1024,232);x.strokeStyle='#e2bd6c';x.lineWidth=7;x.strokeRect(14,14,996,204);x.lineWidth=2;x.strokeRect(27,27,970,178);x.fillStyle='#f0d189';x.textAlign='center';x.textBaseline='middle';x.font='600 100px Thonburi, "Noto Sans Thai", serif';x.fillText('เลอ ลาเต้ บิสโทร',512,102);x.font='italic 34px Georgia, serif';x.fillText('Le Latte Bistro',512,180);const t=pictureOf(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const o=add(all,new T.BoxGeometry(2.5,.566,.05),[gold,gold,gold,gold,mat('#fff',.6,{map:t}),gold],(x0+x1)/2,2.44,z0-.03);o.userData.homeAction='bistro';house.targets.push(o);for(const s of [-1,1])add(fixed,leg(.12,.018,.018),gold,s*1,2.14,z0-.05);}
 for(const s of [-1,1]){add(fixed,new T.BoxGeometry(.1,.34,D-.2),dark,s*(W/2+.02),.17,(z0+z1)/2-.1);add(fixed,slab(.15,.05,D-.15,.02),gold,s*(W/2+.02),.36,(z0+z1)/2-.1);}
 // ---- the gilt frame overhead, its lights, and a chandelier above the table
 const front=z1-.1,TOP=2.42,bulb=new T.MeshStandardMaterial({color:'#fff3cf',roughness:.5,emissive:'#ffce7a',emissiveIntensity:0});
 for(const s of [-1,1]){add(fixed,leg(TOP,.022,.026),gold,s*(W/2-.05),TOP/2,front);add(fixed,new T.SphereGeometry(.045,18,12),gold,s*(W/2-.05),TOP+.03,front);add(fixed,slab(.03,.03,D-.1,.01),gold,s*(W/2-.05),TOP,(z0+front)/2);add(fixed,leg(.4,.018,.018),gold,s*(W/2-.05),2.22,z0-.02);}add(fixed,slab(W-.1,.03,.03,.01),gold,0,TOP,front);
 const lights=[];{const pts=[];for(let k=0;k<2;k++)for(let i=0;i<11;i++){const u=i/10,z=k?front:z0+1.9;pts.push([(u-.5)*(W-.2),TOP-.05-.20*Math.sin(u*Math.PI),z]);}for(const k of [0,1])add(fixed,pipe(pts.slice(k*11,k*11+11),.005,40),mat('#4a4338'));const m=new T.InstancedMesh(new T.SphereGeometry(.028,12,9),bulb,pts.length),x=new T.Matrix4();pts.forEach((p,i)=>m.setMatrixAt(i,x.makeTranslation(p[0]+(x0+x1)/2,p[1]-.035,p[2])));m.frustumCulled=false;all.add(m);lights.push(m);add(fixed,slab(W-.1,.024,.024,.008),gold,0,TOP,z0+1.9);}
 {const g=new T.Group();g.position.set(at.x,0,at.z-.25);all.add(g);add(g,slab(.024,.024,D-.2,.008),gold,0,TOP,(z0+front)/2-at.z+.25);add(g,leg(.28,.006,.006),gold,0,TOP-.14,0);add(g,lathe([[0,0],[.03,.01],[.045,.05],[.02,.09],[.03,.13],[0,.16]],24),gold,0,TOP-.42,0);
  const crystal=mat('#eef6f5',.06,{metalness:.2,transparent:true,opacity:.8});for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a);add(g,pipe([[0,TOP-.36,0],[x*.14,TOP-.46,z*.14],[x*.27,TOP-.40,z*.27],[x*.30,TOP-.33,z*.30]],.007,18),gold);add(g,lathe([[0,0],[.03,.005],[.034,.016],[0,.016]],16),gold,x*.30,TOP-.33,z*.30);add(g,leg(.07,.012,.012),cream,x*.30,TOP-.285,z*.30);const f=add(g,new T.SphereGeometry(.016,10,8),bulb,x*.30,TOP-.235,z*.30);f.scale.y=1.5;f.castShadow=false;
   for(const [r,y]of [[.29,-.40],[.17,-.52]]){const q=add(g,new T.OctahedronGeometry(.016),crystal,x*r,TOP+y,z*r);q.scale.y=1.7;q.castShadow=false;}}add(g,new T.OctahedronGeometry(.035),crystal,0,TOP-.50,0).scale.y=1.5;bakeColours(g);}
 // a pane of glass over it all, so nobody eats in the rain
 {const o=add(all,new T.BoxGeometry(W-.1,.012,D-.15),mat('#e8f4f2',.05,{transparent:true,opacity:.10,depthWrite:false}),(x0+x1)/2,TOP+.03,(z0+front)/2);o.castShadow=o.receiveShadow=false;o.raycast=()=>{};}
 // ---- her table, and one more
 const linen=surface('cloth','#fbf7ef',{scale:8,bump:.3,share:false});linen.side=T.DoubleSide;
 const cloth=(()=>{const R=.545,p=[[0,0],[R-.02,0],[R,-.006],[R+.012,-.03],[R+.03,-.12],[R+.045,-.24],[R+.05,-.30]].map(q=>new T.Vector2(...q)),g=new T.LatheGeometry(p,96),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.055*Math.sin(Math.atan2(z,x)*14)*Math.min(1,-y/.2);a.setXYZ(i,x*k,y,z*k);}g.computeVertexNormals();return g;})();
 const petals=(g,x,y,z,color,s=1)=>{for(let i=0;i<9;i++){const a=i*2.4,q=i/9,o=add(g,new T.SphereGeometry(.014*s*(1.15-.4*q),10,8),mat(color,.7),x+Math.cos(a)*.013*s*q,y+.004*s*(1-q),z+Math.sin(a)*.013*s*q);o.scale.set(1,.8,1);o.castShadow=false;}};
 function setTable(g,laid){contactShade(g,1.25,1.25,0,0,.5);add(g,lathe([[0,0],[.26,0],[.27,.02],[.07,.06],[.045,.2],[.045,.66],[.12,.7],[0,.7]],32),gold);add(g,cloth,linen,0,.735,0);
  const x=laid?.33:.0,vx=laid?.02:.14,vz=laid?.37:.12;add(g,lathe([[0,0],[.045,0],[.046,.008],[.012,.018],[.011,.09],[.024,.1],[.024,.112],[0,.112]],22),gold,-x,.737,laid?.16:.1);add(g,leg(.11,.013,.013),cream,-x,.90,laid?.16:.1);
  add(g,lathe([[0,0],[.026,0],[.028,.01],[.02,.06],[.026,.1],[.022,.1],[.016,.06],[0,.012]],20),cream,vx,.737,vz);for(const [a,b,c]of [[0,.16,0],[-.028,.145,.012],[.026,.142,-.012]]){petals(g,vx+a,.737+b,vz+c,['#c8414f','#e88b97','#f4d7cf'][a?a>0?1:2:0]);add(g,leg(.07,.002,.002),mat('#5f8a46'),vx+a*.7,.737+b-.035,vz+c*.7);}
  if(laid)for(const [px,l]of [[-.20,.15],[-.235,.14],[.20,.16]]){add(g,slab(.008,.004,l,.002),gold,px,.742,PLATE.z+.02);add(g,slab(px<0?.02:.012,.003,.05,.001),gold,px,.742,PLATE.z-.075);}}
 function chair(g,z,turn){const c=new T.Group();c.position.z=z;c.rotation.y=turn;g.add(c);contactShade(c,.75,.7,0,0,.4);for(const x of [-.19,.19])for(const q of [-.17,.17])add(c,leg(.34,.016,.011),gold,x,.17,q);add(c,cushion(.50,.11,.46,{puff:.55,seed:61}),rose,0,.395,0);add(c,lathe([[.24,0],[.25,.02],[.25,.02]],30),gold,0,.345,0);
  const b=add(c,new T.CylinderGeometry(.245,.245,.075,40),rose,0,.76,-.24);b.rotation.x=Math.PI/2-.08;b.scale.set(1,1,1.15);const rim=add(c,new T.TorusGeometry(.25,.016,10,44),gold,0,.76,-.205);rim.rotation.x=-.08;rim.scale.y=1.15;for(const x of [-.13,.13])add(c,leg(.2,.012,.012),gold,x,.47,-.24);for(const [x,y]of [[0,.76],[-.09,.84],[.09,.84],[-.09,.68],[.09,.68]])add(c,new T.SphereGeometry(.011,8,6),gold,x,y,-.198+(y-.76)*-.08);}
 const hers=new T.Group();hers.position.set(at.x,0,at.z);all.add(hers);setTable(hers,true);chair(hers,-1.03,0);{const c=new T.Group();c.rotation.y=-Math.PI/2;hers.add(c);chair(c,-1.03,0);}   // the other one is for whoever comes along
 hers.userData.homeAction='bistro';house.targets.push(hers);
 {const g=new T.Group();g.position.set(x0+.95,0,z0+2.75);all.add(g);const o=new T.Group();g.add(o);setTable(o,false);o.scale.set(.86,1,.86);chair(g,-.72,0);const c=new T.Group();c.rotation.y=Math.PI/2;g.add(c);chair(c,-.74,0);bakeColours(g);}
 // ---- a counter of cakes, the coffee machine, and a gramophone in the corner
 {const g=new T.Group();g.position.set(x1-.95,0,z0+.42);all.add(g);contactShade(g,1.8,.75,0,.05,.5);add(g,slab(1.55,.80,.46,.02),dark,0,.42,0);for(const x of [-.5,0,.5]){for(const s of [-1,1]){add(g,slab(.014,.52,.01,.003),gold,x+s*.2,.42,.236);add(g,slab(.41,.014,.01,.003),gold,x,.42+s*.26,.236);}}add(g,slab(1.65,.045,.54,.015),mat('#f1ebde',.25),0,.845,0);
  const bell=(x,make)=>{add(g,lathe([[0,0],[.07,0],[.072,.008],[.012,.02],[.012,.09],[.14,.1],[.145,.112],[0,.112]],32),gold,x,.868,.02);make(x,.985,.02);const o=add(g,lathe([[.135,0],[.135,.10],[.11,.165],[.06,.2],[0,.21]],36),mat('#ffffff',.04,{transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false}),x,.98,.02);o.castShadow=false;add(g,new T.SphereGeometry(.014,12,8),gold,x,1.2,.02);};
  bell(-.52,(x,y,z)=>{add(g,new T.CylinderGeometry(.1,.1,.09,30),mat('#fbeee0',.6),x,y+.045,z);for(let i=0;i<8;i++)add(g,new T.SphereGeometry(.019,10,8),mat('#d23b3b',.3),x+.075*Math.cos(i*.785),y+.10,z+.075*Math.sin(i*.785));});
  bell(-.12,(x,y,z)=>{for(let i=0;i<10;i++){const up=i>5,a=i*1.05,r=up?.04:.075;add(g,new T.SphereGeometry(.032,14,8),mat(['#e9a9b4','#b9cf9f','#f0d58c','#b9a3d0'][i%4],.7),x+r*Math.cos(a),y+.022+(up?.04:0),z+r*Math.sin(a)).scale.y=.65;}});
  const m=new T.Group();m.position.set(.5,.868,-.02);g.add(m);add(m,slab(.36,.05,.3,.015),gold,0,.03,0);add(m,slab(.34,.25,.24,.03),silver,0,.18,-.02);add(m,slab(.38,.04,.29,.015),gold,0,.325,0);add(m,lathe([[0,0],[.05,0],[.09,.06],[.1,.13],[.06,.17],[0,.2]],30),gold,0,.34,0);for(const x of [-.07,.07]){add(m,new T.CylinderGeometry(.03,.025,.04,18),gold,x,.17,.11);add(m,leg(.1,.01,.008),mat('#3a2c26'),x,.165,.17).rotation.x=Math.PI/2;}for(const x of [-.11,0,.11])add(m,lathe([[0,0],[.022,0],[.034,.035],[.03,.035],[.019,.006]],18),cream,x,.345,.09);bakeColours(g);}
 {const g=new T.Group();g.position.set(x0+.5,0,z0+.45);all.add(g);contactShade(g,.7,.65,0,0,.45);add(g,slab(.46,.60,.4,.015),mat('#6b4330',.45),0,.31,0);add(g,slab(.5,.03,.44,.01),gold,0,.62,0);add(g,slab(.34,.09,.3,.01),mat('#7d4f38',.4),0,.68,0);add(g,new T.CylinderGeometry(.125,.125,.008,40),mat('#1d1a1a',.25),0,.732,0);add(g,new T.CylinderGeometry(.04,.04,.01,24),rose,0,.734,0);
  add(g,pipe([[.12,.735,-.1],[.14,.86,-.12],[.09,.95,-.1],[0,.98,-.02]],.014,24),gold);const horn=add(g,lathe([[.014,0],[.022,.08],[.05,.17],[.12,.25],[.22,.295],[.215,.30],[.11,.262],[.04,.18]],44),new T.MeshStandardMaterial({color:'#d4a657',roughness:.3,metalness:.75,side:T.DoubleSide}),0,.97,-.03);horn.rotation.set(.75,0,.16);bakeColours(g);}
 // Clipped trees on either side of the way in
 for(const x of [x0+.3,x1-.3]){const g=new T.Group();g.position.set(x,0,z1+.35);all.add(g);contactShade(g,.6,.6,0,0,.4,.004);add(g,slab(.36,.34,.36,.02),cream,0,.17,0);add(g,slab(.40,.03,.40,.01),gold,0,.345,0);add(g,leg(.34,.022,.028),mat('#7a5a3c'),0,.50,0);const r=roll(17);for(const [y,s]of [[.74,.20],[1.06,.145],[1.29,.09]]){const o=new T.SphereGeometry(s,26,18),p=o.attributes.position;for(let i=0;i<p.count;i++){const k=1+.07*Math.sin(p.getX(i)*61+y*9)*Math.cos(p.getZ(i)*57)+.05*Math.sin(p.getY(i)*73);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k);}o.computeVertexNormals();add(g,o,mat('#54803e',.95),0,y,0);}bakeColours(g);}
 bakeColours(fixed);
 // What is on her table moves; everything under it does not.
 const setting=new T.Group();hers.add(setting);setting.position.set(0,PLATE.y,PLATE.z);const heat=makeSteam(6);heat.position.set(0,.80,PLATE.z);hers.add(heat);heat.visible=false;
 const flame=add(all,new T.SphereGeometry(.013,12,10),new T.MeshBasicMaterial({color:'#ffd98a'}),at.x-.33,.975,at.z+.16);flame.castShadow=false;
 {const glass=new T.Group();glass.position.set(-.20,.737,PLATE.z+.24);hers.add(glass);const c=mat('#ffffff',.05,{transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false});add(glass,lathe([[0,0],[.034,0],[.035,.004],[.005,.012],[.004,.07],[.03,.095],[.038,.14],[.033,.175]],28),c).castShadow=false;add(glass,lathe([[0,.075],[.027,.096],[.034,.13],[0,.13]],26),mat('#e4637a',.12,{transparent:true,opacity:.85})).castShadow=false;}
 const chef=hire('mousse',all,[x1-1.0,z0+1.28,-.55]);
 const kit=new T.Group();all.add(kit);const cloche=new T.Group();add(cloche,lathe([[.19,0],[.195,.006],[.18,.05],[.14,.105],[.08,.14],[0,.15]],40),silver);add(cloche,lathe([[0,0],[.012,0],[.012,.014],[.022,.03],[0,.045]],18),gold,0,.148,0);kit.add(cloche);const carried=new T.Group();kit.add(carried);const used=usedPlate();
 const fork=new T.Group();add(fork,slab(.013,.20,.006,.003),gold,0,.06,0);add(fork,slab(.034,.045,.006,.003),gold,0,-.055,0);for(const x of [-.013,0,.013])add(fork,slab(.006,.05,.005,.002),gold,x,-.095,0);bakeColours(fork);const bit=add(fork,new T.SphereGeometry(.024,14,10),mat('#fff',.5),0,-.105,.004);bit.scale.set(1.1,.75,.9);kit.add(fork);
 let active=null,start=V(),yaw=0,stand=[],sit=[];const C=V();
 const put=(g,o)=>{if(g.children[0]===o)return;g.clear();if(o)g.add(o);};
 function reset(){active=null;put(setting,null);put(carried,null);put(beside,null);cloche.visible=fork.visible=heat.visible=false;atEase(chef);chef.speak(0);}
 const POST=[x1-1.0,z0+1.28],SIDE=[at.x+.70,at.z-.80];const beside=new T.Group();beside.position.set(.26,PLATE.y,.06);beside.scale.setScalar(.8);hers.add(beside);const alone=new T.Group();alone.position.set(x0+.95,PLATE.y-.004,z0+2.64);alone.scale.setScalar(.8);all.add(alone);
 // He goes from his counter to her side and back: 0 there, 1 here.
 function goes(k,t,moving){const x=T.MathUtils.lerp(POST[0],SIDE[0],k),z=T.MathUtils.lerp(POST[1],SIDE[1],k)+.25*Math.sin(Math.PI*k);chef.g.position.set(x,.02+(moving?.018*Math.abs(Math.sin(t*8)):0),z);chef.legs.forEach((l,i)=>l.rotation.x=moving?.5*Math.sin(t*8+(i?Math.PI:0)):0);}
 const heading=(x,z)=>Math.atan2(x-chef.g.position.x,z-chef.g.position.z);
 function update(s,task,dt,time,friend=null){
  const sun=sunPhase(s.minute,s.day),open=serving(s),glow=(1-sun.daylight)*(open||active?1:.12);bulb.emissiveIntensity=T.MathUtils.damp(bulb.emissiveIntensity,glow*1.5+.1,3,dt);flame.visible=open||!!active;flame.scale.set(1,1.7+.25*Math.sin(time*11)+.1*Math.sin(time*27),1);
  if(task?.id!=='eat-out'||task.phase!=='doing'){if(active)reset();return;}
  if(active!==task){reset();active=task;start.copy(actor.position);yaw=actor.rotation.y;d.samplePose('Idle',.2);stand=Object.values(d.bones).map(b=>[b,b.position.clone(),b.quaternion.clone()]);d.samplePose('Sit_Test',.65);sit=stand.map(([b])=>[b,b.position.clone(),b.quaternion.clone()]);}
  const t=task.duration-task.remaining,D=task.duration;d.samplePose('Idle',.2);
  const down=ease(t,D-1.3,D-.2),a=ease(t,.2,1.3)*(1-down);stand.forEach(([b,p,q],i)=>{b.position.lerpVectors(p,sit[i][1],a);b.quaternion.slerpQuaternions(q,sit[i][2],a);});C.set(at.x,SEATED.y,at.z+SEATED.z);actor.position.lerpVectors(start,C,a);actor.position.y+=.16*Math.sin(Math.PI*a);actor.rotation.set(0,yaw+Math.atan2(Math.sin(-yaw),Math.cos(-yaw))*a,0);d.model.updateWorldMatrix(true,true);
  const main=MAINS.find(m=>m.id===task.meal)??MAINS[0],sweet=SWEETS.find(m=>m.id===task.sweet)??SWEETS[0],second=t>=22,item=second?sweet:main,q=second?t-22:t-1.4,eatFor=second?9:13;
  // [there, set down, lid off, back] the same steps for either course
  const there=ease(q,.4,2.6)*(1-ease(q,5.4,7.4)),moving=there>.02&&there<.98,placed=ease(q,2.7,3.5),lifted=ease(q,3.9,4.8),eating=ease(q,5.2,5.6)*(1-ease(q,5.2+eatFor,5.6+eatFor));
  goes(there,t,moving);chef.g.rotation.y=moving?(q<3?heading(SIDE[0],SIDE[1]):heading(POST[0],POST[1])):there>.5?heading(at.x,at.z-.35):chef.home[2];chef.torso.rotation.z=0;chef.blink(Math.sin(time*1.4)>.98);chef.speak(there>.9&&q>4.2&&t%.5<.25?.5:0);chef.head.rotation.set(there>.9?.12:0,0,.04*Math.sin(t*2));
  const spot=setting.getWorldPosition(V()),held=chef.g.localToWorld(V(0,.62,.40)),p=held.clone().lerp(spot,placed),carrying=q>-.2&&q<3.6;
  const left=T.MathUtils.clamp(1-(q-5.6)/(eatFor-.6),0,1),o=dish(item.id);
  // The plate she has finished goes back with him when he brings the sweet.
  if(q<0){put(carried,null);put(setting,second?used:null);}
  else if(carrying&&placed<1){o.userData.left(1);put(setting,null);put(carried,o);carried.visible=true;carried.position.copy(p);}
  else{put(carried,null);put(setting,left>.03?o:used);if(left>.03)o.userData.left(left);}
  cloche.visible=q>=0&&there>.02&&q<7.2;if(cloche.visible){const up=chef.g.localToWorld(V(.05,1.0,.38)),r=p.clone().add(V(0,.012,0));cloche.position.copy(placed<1?r:r.lerp(q<5.2?up:held,q<5.2?lifted:1));cloche.rotation.set(0,0,-.5*lifted*(1-ease(q,5.2,5.8)));}
  if(there>.02||q<.6&&q>0){if(placed<1){stretch(chef,0,p.clone().add(V(-.12,.02,.06)),1);stretch(chef,1,p.clone().add(V(.12,.02,.06)),1);}else{stretch(chef,0,cloche.position.clone().add(V(0,.17,0)),1);stretch(chef,1,chef.g.localToWorld(V(-.18,.45,.30)),.8);}}else for(const i of [0,1])stretch(chef,i,C,0);
  heat.visible=!second&&lifted>.5&&left>.3;if(heat.visible)heat.userData.rise(time,.09,.36,.42*left);
 // whoever came with her has the same in front of them, on a smaller plate
  if(friend?.here&&placed===1){const f=dish(item.id,1);f.userData.left(Math.max(.03,left));put(beside,f);}else if(!friend?.here||q<0)put(beside,null);
  if(friend?.here)friend.eat(v=>forkful(v,q,left,beside,item,time));
  // what she does meanwhile
  const rest=side=>reachHand(d,actor,side,before(d,actor,side==='L'?.17:-.17,.33,.34));
  fork.visible=eating>.4;task.detail=t<1.4?'เชฟมูสส์เลื่อนเก้าอี้ให้นั่ง':q<3.8?(second?'ของหวานกำลังมา':'เชฟยกจานมาเสิร์ฟ'):q<5.3?`ทาดา! ${item.name}`:eating>.4?`กิน${item.name}`:second?'อิ่มแล้ว อร่อยที่สุดเลย':'รอของหวานอยู่';
  if(eating>.4){const b=.5+.5*Math.sin(t*2.6);reachHand(d,actor,'R',before(d,actor,-.12,.44+b*.12,.62-b*.10));rest('L');d.model.updateMatrixWorld(true);fork.position.copy(d.bones.Hand_R.getWorldPosition(V())).add(V(.055,.03,.075));fork.quaternion.copy(actor.quaternion);fork.rotateZ(.75);bit.visible=b>.35&&left>.03;bit.material.color.set(item.color);d.setExpression(b>.65?'Talk':t%6<3?'Happy':second?'Love':'Happy');d.bones.Head.rotation.z+=.04*Math.sin(t*1.3);}
  else if(q>3.9&&q<5.4&&q>0){d.setExpression('Fascinated');for(const side of ['L','R'])reachHand(d,actor,side,before(d,actor,side==='L'?.07:-.07,.50+.02*Math.sin(t*9),.40));}
  else{const pat=second&&q>5?ease(t,D-4,D-3.4)*(1-ease(t,D-1.6,D-1.2)):0;if(pat>0){for(const side of ['L','R'])reachHand(d,actor,side,before(d,actor,(side==='L'?.09:-.09)+.03*Math.sin(t*5),.30,.36));}else if(a>.5){rest('L');rest('R');}d.setExpression(pat>0?'Laugh':q>0?'Greed':'Happy');d.bones.Head.rotation.y+=q>0&&q<3?.30*(1-placed):0;}
 }
 // An animal at a table, with a fork of its own.
 const forks=new Map();function forkful(v,q,left,plate,item,time){v.rests??=[new T.Euler(.03,0,-.2),new T.Euler(.03,0,.2)];let f=forks.get(v);if(!f){f=fork.clone();f.traverse(o=>{if(o.isMesh)o.material=o.material.clone();});all.add(f);forks.set(v,f);}
  v.g.updateMatrixWorld(true);const eating=q>5.4&&left>.03;f.visible=eating;if(!eating){v.arm.rotation.set(-.8,0,.12);v.otherArm.rotation.set(-.8,0,-.12);v.arm.scale.set(1,1,1);v.otherArm.scale.set(1,1,1);return;}
  const b=.5+.5*Math.sin(q*2.2+1),p=plate.getWorldPosition(V()).add(V(0,.12,0)).lerp(v.head.localToWorld(V(0,.12,.42)),b);stretch(v,1,p.clone().add(V(.03,.06,-.03)));v.arm.rotation.set(-.8,0,.12);f.position.copy(p).add(V(0,.09,0));f.rotation.set(-.5,v.g.rotation.y,.3,'YXZ');f.children.at(-1).visible=b>.35;v.speak(b>.8?.8:b<.3?.5*Math.abs(Math.sin(time*7)):0);v.head.rotation.x=.04;}
 const rest=f=>{const g=forks.get(f);if(g)g.visible=false;};
 const shops=[{id:'eat-out',v:chef,parent:all,open:serving,busy:()=>!!active,way:{x:-20.05,z:21.15},at:{x:x0+.95,y:.31,z:z0+2.13,yaw:0},sit:true,seconds:38,hub:POST,thing:'cup',
  guest(v,t,day,time){const m=MAINS[(day+1)%MAINS.length],q=t-1,left=1-T.MathUtils.clamp((q-6)/26,0,1);if(q>3){const o=dish(m.id,2);o.userData.left(Math.max(.03,left));put(alone,o);}forkful(v,q,left,alone,m,time);this.last=v;return false;},done(){put(alone,null);rest(this.last);},
  jobs:[{kind:'wipe',at:[x1-1.35,z0+1.0],turn:Math.PI,point:V(x1-1.3,.885,z0+.62)},{kind:'sort',at:[x1-.55,z0+1.0],turn:Math.PI,point:V(x1-.45,1.24,z0+.50)},{kind:'write',at:[x1-1.0,z0+1.3],turn:-.5},{kind:'greet',at:[x1-1.0,z0+1.35],turn:-.2}]}];
 reset();return {shops,update,reset,chef,leave(){for(const f of forks.values())f.visible=false;cloche.visible=fork.visible=heat.visible=false;}};
}
