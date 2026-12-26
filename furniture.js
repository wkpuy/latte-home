import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {slab,woodMat,weave} from './bedroom.js?v=look40';
import {draw,roll,surface} from './surfaces.js?v=look40';
// The rest of the house, made the way such things are made: frames, cushions, glaze, steel.
const V=(x,y)=>new T.Vector2(x,y);
export function add(parent,geometry,material,x=0,y=0,z=0){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
const cloth=(color,repeat=[14,10],bump=1.5)=>new T.MeshStandardMaterial({color,roughness:1,bumpMap:weave(repeat),bumpScale:bump});
export const glaze=(color='#f3f1ea')=>new T.MeshStandardMaterial({color,roughness:.16});
export const enamel=color=>new T.MeshStandardMaterial({color,roughness:.34});
export const steel=()=>new T.MeshStandardMaterial({color:'#c3c6c6',roughness:.27,metalness:.86});
export const brass=()=>new T.MeshStandardMaterial({color:'#c39c55',roughness:.32,metalness:.8});
const dark=()=>new T.MeshStandardMaterial({color:'#24262a',roughness:.38,metalness:.3});
export const lathe=(points,seg=36)=>new T.LatheGeometry(points.map(p=>V(...p)),seg);
export const pipe=(points,r,seg=26)=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),seg,r,10,false);
export const leg=(h,r0=.03,r1=.018)=>new T.CylinderGeometry(r0,r1,h,14);
// A cushion is a sewn box: straight at the seams, swollen between them, dented where somebody has been sitting.
export function cushion(w,h,d,{puff=.35,dent=0,seed=1,fine=1}={}){const g=new T.BoxGeometry(2,2,2,Math.round(28*fine),Math.round(10*fine),Math.round(22*fine)),p=g.attributes.position,r=roll(seed*91),a=r()*6,b=r()*6;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),fx=1-Math.pow(Math.abs(x),6),fz=1-Math.pow(Math.abs(z),6),fy=1-Math.pow(Math.abs(y),4),full=Math.sqrt(Math.max(0,fx*fz));
  const round=1-.045*Math.pow(Math.abs(x),8)*Math.pow(Math.abs(z),8),swell=(1-puff)+puff*full,wrinkle=.0035*(Math.sin(x*11+a)*Math.sin(z*7+b)+Math.sin((x+z)*17+b))*full,sag=dent*Math.exp(-(x*x*3+z*z*3));
  p.setXYZ(i,x*w/2*round*(1+.018*fy*fz),y*h/2*swell+(y>0?wrinkle-sag*y:0),z*d/2*round*(1+.022*fy*fx));}
 g.computeVertexNormals();return g;}
function piping(w,d,y,material,parent,px,pz){const s=new T.CurvePath(),x=w/2-.012,z=d/2-.012,c=.05,pts=[];for(let i=0;i<4;i++){const [sx,sz]=[[1,1],[-1,1],[-1,-1],[1,-1]][i];for(let k=0;k<=4;k++){const a=i*Math.PI/2+k/4*Math.PI/2;pts.push(new T.Vector3(sx*(x-c)+Math.cos(a)*c,0,sz*(z-c)+Math.sin(a)*c));}}return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),72,.0085,6,true),material,px,y,pz);}
export function makeSofa(g){
 const linen=cloth('#8d9c86',[16,9],1.8),seam=cloth('#76856f',[60,1],.6),oak=woodMat('#8b6446');
 add(g,slab(1.94,.2,.78,.045),linen,0,.27,0);add(g,slab(1.9,.6,.17,.075,4),linen,0,.62,-.335);
 // rolled arms: a slim side with a bolster along the top of it
 for(const s of [-1,1]){add(g,slab(.17,.42,.82,.05),linen,s*.955,.41,.005);const roll=add(g,new T.CapsuleGeometry(.108,.62,8,24),linen,s*.975,.655,.005);roll.rotation.x=Math.PI/2;const face=add(g,new T.CircleGeometry(.082,28),seam,s*.975,.655,.424);face.castShadow=false;}
 for(const s of [-1,1]){const seat=add(g,cushion(.86,.2,.70,{puff:.42,dent:.018,seed:3+s}),linen,s*.435,.485,.055);seat.rotation.y=s*.008;for(const y of [.535,.435])piping(.86,.70,y,seam,g,s*.435,.055);
  const back=add(g,cushion(.85,.24,.47,{puff:.62,dent:-.01,seed:8+s}),linen,s*.43,.765,-.185);back.rotation.set(Math.PI/2-.20,0,s*.015);}
 const throwPillow=(x,z,turn,color,seed)=>{const o=add(g,cushion(.36,.17,.36,{puff:.86,seed}),cloth(color,[9,9],2.2),x,.76,z);o.rotation.set(Math.PI/2-.42,0,turn);return o;};
 throwPillow(.66,-.02,.16,'#c98a62',21);throwPillow(-.69,-.01,-.2,'#e7dcc4',22);
 for(const x of [-.86,.86])for(const z of [-.3,.32])add(g,leg(.17,.034,.022),oak,x,.085,z);
}
export function makeOttoman(g,height,color){const oak=woodMat('#8b6446');add(g,slab(.70,height-.15,.42,.045),cloth(color,[8,4],1.8),0,.09+(height-.15)/2,0);add(g,cushion(.72,.13,.44,{puff:.4,seed:31}),cloth(color,[9,6],1.8),0,height-.045,0);for(const x of [-.29,.29])for(const z of [-.15,.15])add(g,leg(.1,.026,.018),oak,x,.05,z);}
export function makeStool(g,height){const oak=woodMat('#b98b62');add(g,slab(.66,.05,.4,.022),oak,0,height-.025,0);for(const x of [-.26,.26])for(const z of [-.13,.13]){const l=add(g,leg(height-.04,.027,.02),oak,x*1.05,(height-.04)/2,z*1.05);l.rotation.set(z*.5,0,-x*.28);}add(g,slab(.5,.03,.03,.012),oak,0,height*.42,0);}

// ---- kitchen ----
function shaker(g,w,h,x,y,z,paint,handle){add(g,slab(w,h,.03,.01),paint,x,y,z);const inset=add(g,slab(w-.13,h-.13,.012,.004),paint,x,y,z+.0105);inset.castShadow=false;const t=.055;for(const s of [-1,1]){add(g,slab(t,h-.004,.014,.005),paint,x+s*(w/2-t/2),y,z+.02);add(g,slab(w-.004,t,.014,.005),paint,x,y+s*(h/2-t/2),z+.02);}if(handle)add(g,new T.SphereGeometry(.019,16,12),handle,x+handle.side*(w/2-.07),y+h*.30,z+.045);}
export function makeCounter(g){
 const paint=enamel('#8fa091'),top=surface('stone','#eee9df',{scale:1.6,bump:.12,roughness:.24}),knob=brass();knob.side=1;
 add(g,slab(1.86,.72,.78,.015),paint,0,.46,-.02);add(g,slab(1.78,.1,.68,.01),dark(),0,.06,-.03);add(g,slab(2.0,.055,.93,.016),top,0,.862,0);
 shaker(g,.36,.6,-.72,.44,.385,paint,knob);const left=brass();left.side=-1;shaker(g,.36,.6,-.34,.44,.385,paint,left);for(const x of [-.72,-.34]){add(g,slab(.36,.11,.03,.01),paint,x,.785,.385);add(g,new T.SphereGeometry(.016,14,10),brass(),x,.785,.41);}
 shaker(g,.15,.72,.83,.47,.385,paint,null);
 // what a kitchen in use has standing on it
 const crock=add(g,lathe([[0,0],[.058,0],[.064,.02],[.066,.13],[.06,.145],[.053,.14],[.05,.02],[0,.02]]),glaze('#e4d7bf'),.79,.89,-.3),r=roll(47);for(let i=0;i<5;i++){const l=.17+r()*.07,s=add(g,new T.CylinderGeometry(.006,.008,l,8),woodMat(['#b98b62','#d0aa84','#a87b55'][i%3]),.79+(r()-.5)*.05,1.02+l*.2,-.3+(r()-.5)*.05);s.rotation.set((r()-.5)*.5,0,(r()-.5)*.5);if(i%2){const head=add(s,new T.SphereGeometry(.024,14,10),s.material,0,l/2+.014,0);head.scale.set(1,1.35,.35);}}
 const oil=add(g,lathe([[0,0],[.036,0],[.038,.01],[.038,.13],[.014,.175],[.013,.22],[.018,.222],[.018,.232],[0,.232]]),new T.MeshStandardMaterial({color:'#8f8b3c',roughness:.12,transparent:true,opacity:.82}),.66,.89,-.33);oil.castShadow=true;add(g,new T.CylinderGeometry(.013,.011,.03,12),woodMat('#a87b55'),.66,1.13,-.33);
 const towel=new T.PlaneGeometry(.25,.34,16,10),p=towel.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*Math.sin(p.getX(i)*38)*(.6-p.getY(i)*1.2));towel.computeVertexNormals();
 return {towel:()=>{const m=cloth('#d9b9a4',[12,14],1.2);m.side=T.DoubleSide;return new T.Mesh(towel,m);}};
}
export function makeHob(counter){const glass=new T.MeshStandardMaterial({color:'#17191c',roughness:.1,metalness:.25});add(counter,slab(.62,.018,.62,.008),glass,.3,.897,.1);
 const ring=(x,z,r)=>{const o=add(counter,new T.RingGeometry(r-.012,r,40),new T.MeshStandardMaterial({color:'#6a6d70',roughness:.5}),x,.9075,z);o.rotation.x=-Math.PI/2;o.castShadow=false;};ring(.3,.27,.19);ring(.15,-.09,.10);ring(.45,-.09,.10);
 const kettle=add(counter,lathe([[0,0],[.088,0],[.1,.02],[.098,.07],[.07,.12],[.035,.14],[.03,.15],[.012,.155],[.012,.17],[.02,.18],[.012,.192],[0,.192]]),enamel('#b5553f'),.45,.908,-.09);add(kettle,pipe([[.08,.05,0],[.13,.075,0],[.15,.12,0]],.013),kettle.material);add(kettle,pipe([[-.07,.12,0],[-.05,.2,0],[.05,.2,0],[.07,.12,0]],.008),dark());
 const pot=new T.Group();counter.add(pot);pot.name='Pot';const body=steel();add(pot,lathe([[0,.0],[.19,0],[.205,.012],[.208,.2],[.217,.206],[.214,.213],[.198,.21],[.195,.03],[0,.025]],44),body);for(const s of [-1,1])add(pot,pipe([[s*.205,.15,-.05],[s*.262,.155,-.04],[s*.262,.155,.04],[s*.205,.15,.05]],.011),body);pot.position.set(.3,.908,.27);
 const broth=new T.MeshStandardMaterial({color:'#c98f48',roughness:.22}),soup=add(pot,new T.CircleGeometry(.197,36),broth,0,.177,0);soup.rotation.x=-Math.PI/2;soup.castShadow=false;const r=roll(53),inPot=new T.Group();pot.add(inPot);for(let i=0;i<11;i++){const a=r()*6.3,d=Math.sqrt(r())*.16,o=add(inPot,new T.SphereGeometry(.016+r()*.012,10,8),new T.MeshStandardMaterial({color:['#d9772f','#7fa04b','#efe0b4'][i%3],roughness:.5}),Math.cos(a)*d,.179,Math.sin(a)*d);o.scale.y=.45;}
 const lid=new T.Group();pot.add(lid);lid.position.y=.21;add(lid,lathe([[0,.052],[.03,.05],[.1,.038],[.17,.016],[.214,.004],[.216,-.004],[.2,-.002],[0,.03]],44),body);add(lid,lathe([[0,0],[.012,0],[.012,.016],[.026,.024],[.026,.034],[0,.038]],22),dark(),0,.05,0);
 // the frying pan, and the bowl that dough is made in
 const pan=new T.Group();counter.add(pan);pan.name='Pan';pan.position.copy(pot.position);const iron=dark();iron.side=T.DoubleSide;add(pan,lathe([[0,0],[.165,0],[.18,.008],[.214,.052],[.219,.053],[.212,.046],[.17,.012],[0,.009]],44),iron);const grip=add(pan,pipe([[-.205,.045,0],[-.26,.062,0],[-.36,.07,0],[-.44,.066,0]],.014),iron);grip.castShadow=true;
 const bits=[];for(let i=0;i<46;i++){const a=i*2.4,d=Math.sqrt((i+.5)/46)*.14,o=add(pan,new T.SphereGeometry(.018+r()*.012,9,7),new T.MeshStandardMaterial({roughness:.45}),Math.cos(a)*d,.02,Math.sin(a)*d);o.scale.set(1.1,.6,.9);o.rotation.y=r()*6;bits.push({o,a,d,lift:r()});}
 const bowl=new T.Group();counter.add(bowl);bowl.position.copy(pot.position);add(bowl,lathe([[0,.004],[.08,.004],[.085,0],[.1,0],[.17,.07],[.196,.14],[.198,.147],[.188,.146],[.16,.075],[.09,.014],[0,.012]],44),glaze('#e9dcc3'));const dough=add(bowl,new T.SphereGeometry(1,28,16),new T.MeshStandardMaterial({color:'#f0dfb8',roughness:.8}),0,.085,0);dough.scale.set(.145,.045,.145);
 // what stands on the hob: nothing being made, something in the pot, in the pan, or a dough
 return {show(kind,colour,t=0){pot.visible=kind==='pot'||!kind;lid.visible=!kind;pan.visible=kind==='pan';bowl.visible=kind==='bowl';if(kind==='pot'){broth.color.set(colour);inPot.rotation.y=t*.9;}
  if(kind==='bowl'){dough.rotation.y=t*2;dough.scale.set(.145+.01*Math.sin(t*4),.045,.145-.01*Math.sin(t*4));}
  if(kind==='pan')bits.forEach(({o,a,d,lift},i)=>{o.material.color.set(i%9===4?'#6f9a42':i%9===7?'#dc7b30':colour).multiplyScalar(.82+.3*lift);const q=a+Math.sin(t*3+d*20)*.35;o.position.set(Math.cos(q)*d,.02+.012*lift+.018*Math.max(0,Math.sin(t*5+i))*lift,Math.sin(q)*d);});}};}
export function carrotGeometry(){const g=lathe([[0,0],[.006,.004],[.012,.04],[.02,.1],[.027,.17],[.03,.2],[.024,.215],[0,.217]],16),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1+.05*Math.sin(y*170);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}g.computeVertexNormals();return g;}
export function makeCarrot(parent,x,y,z,turn){const g=new T.Group();g.position.set(x,y,z);g.rotation.set(0,turn,Math.PI/2);parent.add(g);add(g,carrotGeometry(),new T.MeshStandardMaterial({color:'#e0772c',roughness:.6}));const green=new T.MeshStandardMaterial({color:'#6f9243',roughness:.8,side:T.DoubleSide});for(let i=0;i<6;i++)add(g,pipe([[0,.21,0],[Math.sin(i*2)*.02,.25,Math.cos(i*2)*.02],[Math.sin(i*2)*.05,.29+i%2*.03,Math.cos(i*2)*.05]],.0045,8),green);return g;}

// ---- bathroom ----
export function makeVanity(g){
 const oak=woodMat('#b98e66'),china=glaze(),chrome=steel(),top=surface('stone','#ebe8e1',{scale:1.8,bump:.1,roughness:.2});
 add(g,slab(1.2,.5,.62,.02),oak,0,.43,0);for(const s of [-1,1]){add(g,slab(.565,.44,.022,.008),woodMat('#c59b72'),s*.292,.43,.316);add(g,slab(.2,.014,.018,.006),brass(),s*.292,.6,.336);}for(const x of [-.52,.52])for(const z of [-.24,.24])add(g,leg(.19,.028,.02),oak,x,.095,z);
 add(g,slab(1.3,.05,.74,.016),top,0,.705,.01);
 const bowl=add(g,lathe([[0,.012],[.05,.012],[.17,.035],[.245,.09],[.268,.13],[.282,.133],[.286,.122],[.262,.06],[.19,.005],[.08,-.004],[0,-.004]],48),china,.08,.728,.05);bowl.scale.z=.82;const water=add(g,new T.CircleGeometry(.235,36),new T.MeshStandardMaterial({color:'#b9dce0',roughness:.05,transparent:true,opacity:.55}),.08,.80,.05);water.rotation.x=-Math.PI/2;water.scale.y=.82;water.castShadow=false;add(g,new T.CylinderGeometry(.022,.022,.006,18),chrome,.08,.745,.05);
 add(g,pipe([[.08,.73,-.24],[.08,.95,-.24],[.08,1.04,-.2],[.08,1.05,-.1],[.08,1.0,-.04]],.017,36),chrome);add(g,new T.CylinderGeometry(.034,.038,.02,20),chrome,.08,.74,-.24);for(const s of [-1,1]){add(g,new T.CylinderGeometry(.018,.022,.06,16),chrome,.08+s*.13,.76,-.24);const h=add(g,slab(.075,.012,.018,.005),chrome,.08+s*.15,.795,-.24);h.rotation.y=s*.3;}
 add(g,lathe([[0,0],[.036,0],[.038,.01],[.036,.1],[.02,.12],[.012,.125],[.012,.15],[0,.15]]),glaze('#93a99e'),.47,.73,-.18);add(g,pipe([[.47,.88,-.18],[.47,.905,-.18],[.47,.905,-.14]],.006,10),chrome);
 const cup=add(g,lathe([[0,.006],[.03,.006],[.032,0],[.036,.004],[.04,.085],[.036,.085],[.031,.012]]),glaze('#e9dcc6'),.47,.73,.02);for(const [s,c]of [[1,'#d98a72'],[-1,'#6f9aa8']]){const b=add(cup,slab(.009,.15,.006,.003),new T.MeshStandardMaterial({color:c,roughness:.4}),s*.012,.085,0);b.rotation.z=-s*.16;add(b,slab(.011,.026,.013,.003),new T.MeshStandardMaterial({color:'#fbfaf5'}),0,.076,.006);}
}
export function makeShower(g){
 const chrome=steel(),china=glaze('#efeee9');add(g,slab(1.3,.09,1.4,.03),china,0,.045,0);add(g,slab(1.14,.012,1.24,.05),glaze('#e2e2dc'),0,.087,0);add(g,new T.CylinderGeometry(.045,.045,.008,24),chrome,0,.097,.1);
 const wall=add(g,slab(1.3,1.72,.07,.012),surface('tile','#a9c4bd',{scale:1.9,axis:'y'}),0,.93,-.655);wall.name='ShowerWall';
 add(g,pipe([[0,.75,-.6],[0,1.9,-.6],[0,2.02,-.56],[0,2.04,-.44],[0,2.04,-.1],[0,2.0,-.02]],.014,60),chrome);add(g,lathe([[0,.03],[.03,.03],[.05,.016],[.165,.008],[.17,0],[.16,-.006],[0,-.006]],40),chrome,0,1.965,-.02);
 add(g,slab(.24,.05,.05,.02),chrome,0,.95,-.6);for(const s of [-1,1])add(g,new T.CylinderGeometry(.026,.026,.04,18),chrome,s*.13,.95,-.6).rotation.z=Math.PI/2;
 const pane=add(g,slab(.018,1.55,1.28,.006),new T.MeshStandardMaterial({color:'#dcebea',transparent:true,opacity:.2,roughness:.04,depthWrite:false}),.635,.88,0);pane.castShadow=false;add(g,slab(.03,.03,1.3,.01),chrome,.635,1.665,0);for(const z of [-.64,.64])add(g,slab(.03,1.58,.022,.008),chrome,.635,.88,z);
 add(g,slab(.34,.025,.12,.01),china,-.36,1.02,-.565);for(const [x,c]of [[-.45,'#c98a72'],[-.36,'#e8dcc4'],[-.28,'#8fa99a']])add(g,lathe([[0,0],[.028,0],[.03,.01],[.028,.11],[.013,.13],[.013,.15],[0,.15]],20),glaze(c),x,1.033,-.56);
}
export function makeToilet(g){
 const china=glaze(),chrome=steel();const base=add(g,lathe([[0,0],[.2,0],[.205,.02],[.17,.09],[.155,.2],[.19,.33],[.27,.44],[.31,.52],[.312,.56],[.29,.572],[.22,.566],[.2,.5],[.12,.4],[0,.37]],48),china,0,.0,.06);base.scale.z=1.24;
 const water=add(g,new T.CircleGeometry(.16,30),new T.MeshStandardMaterial({color:'#a8ccd0',roughness:.04}),0,.455,.08);water.rotation.x=-Math.PI/2;water.scale.y=1.25;water.castShadow=false;
 const seat=add(g,new T.TorusGeometry(.252,.05,14,52),glaze('#f8f6f0'),0,.592,.06);seat.rotation.x=Math.PI/2;seat.scale.set(1,1.25,.52);
 add(g,slab(.28,.32,.26,.05),china,0,.36,-.3);add(g,slab(.58,.5,.21,.045,4),china,0,.72,-.36);add(g,slab(.61,.045,.235,.02),china,0,.985,-.36);add(g,new T.CylinderGeometry(.03,.034,.016,22),chrome,0,1.012,-.36);
 // a roll of paper on its stand, where a hand would look for it
 const stand=new T.Group();stand.position.set(.46,0,-.1);g.add(stand);add(stand,new T.CylinderGeometry(.075,.08,.014,28),chrome,0,.007,0);add(stand,new T.CylinderGeometry(.008,.008,.5,10),chrome,0,.25,0);for(const y of [.14,.27])add(stand,lathe([[.02,-.055],[.056,-.055],[.058,-.045],[.058,.045],[.056,.055],[.02,.055],[.02,-.055]],28),cloth('#f8f6f1',[6,3],.6),0,y,0);
}
export function toiletLid(){const s=new T.Shape();s.absellipse(0,0,.305,.375,0,Math.PI*2);const g=new T.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelSize:.014,bevelThickness:.012,bevelSegments:4,curveSegments:40});g.rotateX(-Math.PI/2);return g;}

// ---- the round rug, the pots, the raised beds ----
export function roundRug(){const map=draw('braided',512,512,(c,w)=>{const r=roll(71);c.fillStyle='#d9d3c6';c.fillRect(0,0,w,w);for(let ring=0;ring<17;ring++){const d=8+ring*15,n=Math.max(8,Math.round(d*.62)),v=[232,214,240,205][ring%4];for(let i=0;i<n;i++){const a=i/n*6.283+ring*.2,q=v+r()*18-9;c.save();c.translate(w/2+Math.cos(a)*d,w/2+Math.sin(a)*d);c.rotate(a+Math.PI/2+.5);c.fillStyle=`rgb(${q},${q-3},${q-9})`;c.beginPath();c.ellipse(0,0,7.6,4.6,0,0,7);c.fill();c.strokeStyle='rgba(70,55,40,.35)';c.lineWidth=1.1;c.stroke();c.restore();}}});
 const g=new T.CylinderGeometry(1.13,1.15,.03,72),uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+p.getX(i)/2.3,.5+p.getZ(i)/2.3);const m=new T.Mesh(g,new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:3,roughness:1,color:'#c5cfb0'}));m.receiveShadow=true;return m;}
export function leafBlade(l,w,{curl=.35,fold=.18}={}){const g=new T.PlaneGeometry(1,1,4,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)*2,t=p.getY(i)+.5,half=w/2*Math.pow(Math.sin(Math.PI*Math.pow(t,.72)),.8);p.setXYZ(i,x*half,Math.abs(x)*half*fold*2-curl*l*t*t,l*t*(1-.12*curl*t));}g.computeVertexNormals();return g;}
const vein=()=>draw('leaf-vein',128,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#cfd6c4');g.addColorStop(.5,'#f2f5e6');g.addColorStop(1,'#d6dccb');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,235,.8)';c.lineWidth=4;c.beginPath();c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();c.lineWidth=1.6;for(let y=10;y<h;y+=20)for(const s of [-1,1]){c.beginPath();c.moveTo(w/2,y);c.quadraticCurveTo(w/2+s*30,y-10,w/2+s*62,y-34);c.stroke();}});
export const leafMat=(color='#5f8a46')=>new T.MeshStandardMaterial({color,map:vein(),roughness:.5,side:T.DoubleSide});
export function pottedPlant(world,x,z,{seed=1,clay='#b8704e',leaf='#4f7f43',tall=.62,within}={}){
 const g=new T.Group();g.position.set(x,0,z);world.add(g);add(g,lathe([[0,.02],[.115,.02],[.12,.0],[.128,.01],[.172,.27],[.196,.275],[.2,.33],[.182,.335],[.176,.3],[0,.3]],32),surface('plaster',clay,{scale:2.4,bump:.8,roughness:.8}));add(g,lathe([[0,0],[.16,0],[.185,.025],[.178,.028],[.155,.01],[0,.01]],32),surface('plaster',clay,{scale:2.4,roughness:.8}));
 const soil=add(g,new T.CircleGeometry(.176,24),surface('soil','#6d5440',{scale:2}),0,.302,0);soil.rotation.x=-Math.PI/2;soil.castShadow=false;
 const r=roll(seed*401),leaves=[],stems=[];for(let i=0;i<13;i++){const a=i*2.399+r()*.4,out=.10+r()*.17,h=.3+tall*(.35+.65*(1-i/13))+r()*.06,top=[Math.cos(a)*out,h,Math.sin(a)*out];stems.push(pipe([[Math.cos(a)*.03,.29,Math.sin(a)*.03],[Math.cos(a)*out*.5,(h+.3)/2+.05,Math.sin(a)*out*.5],top],.006,8));const b=leafBlade(.24+r()*.09,.15+r()*.05,{curl:.4+r()*.3});b.rotateX(-.35-r()*.3);b.rotateY(Math.PI/2-a);b.translate(...top);leaves.push(b);}
 const all=mergeGeometries(leaves),q=all.attributes.position;
 // `within`, [x0,x1,z0,z1] of the room, keeps the leaves on this side of its walls.
 if(within)for(let i=0;i<q.count;i++){const press=(v,a,b)=>v<a?a+.015*Math.sin(i):v>b?b-.015*Math.sin(i):v;q.setX(i,press(q.getX(i),within[0]-x,within[1]-x));q.setZ(i,press(q.getZ(i),within[2]-z,within[3]-z));}if(within)all.computeVertexNormals();
 add(g,all,leafMat(leaf));add(g,mergeGeometries(stems),new T.MeshStandardMaterial({color:'#7d9a58',roughness:.7}));return g;}
// A watering can that pours forward, its handle where a hand comes down on it.
export function wateringCan(colour='#6f9a86'){const g=new T.Group(),m=enamel(colour);add(g,lathe([[0,0],[.075,0],[.08,.015],[.07,.13],[0,.13]],26),m);add(g,pipe([[0,.03,.07],[0,.09,.15],[0,.14,.19]],.011),m);const o=add(g,new T.CylinderGeometry(.028,.012,.025,16),m,0,.15,.2);o.rotation.x=.8;add(g,pipe([[0,.12,-.06],[0,.21,-.05],[0,.22,.03],[0,.13,.06]],.008),m);return g;}
export function raisedBed(g){const plank=surface('wood','#a87d56',{axis:'x'}),side=surface('wood','#a07650',{axis:'z'});for(const s of [-1,1]){add(g,slab(.94,.2,.045,.012),plank,0,.045,s*.445);add(g,slab(.045,.2,.86,.012),side,s*.445,.045,0);for(const q of [-1,1])add(g,slab(.06,.25,.06,.014),surface('wood','#8f6845',{axis:'y'}),s*.44,.05,q*.44);}
 const soil=new T.PlaneGeometry(.85,.85,22,22),p=soil.attributes.position,r=roll(59);for(let i=0;i<p.count;i++)p.setZ(i,.018*Math.sin(p.getY(i)*22)+.012*(r()-.5));soil.computeVertexNormals();const o=add(g,soil,surface('soil','#7a5d45',{scale:1.6,share:false}),0,.118,0);o.rotation.x=-Math.PI/2;o.castShadow=false;return o;}
// Three plants to a bed, as they come up: seed leaves, then a plant, then something to pick.
export function cropGeometry(id,stage,seed=1){const leaves=[],fruit=[],stems=[],r=roll(seed*67+stage);
 for(const [x,z]of [[-.21,-.2],[.21,.02],[-.17,.22]]){const y=.12,size=[0,.34,.68,1][stage];
  if(id==='lettuce'){for(let ring=0;ring<(stage===1?1:3);ring++){const n=stage===1?4:7;for(let i=0;i<n;i++){const l=(.19-ring*.032)*size,g=leafBlade(l,l*1.05,{curl:-.12-ring*.12,fold:.1}),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,p.getY(k)+.012*size*Math.sin(p.getX(k)*90)*Math.sin(p.getZ(k)*70));g.computeVertexNormals();g.rotateX(-.35-ring*.42);g.rotateY(i/n*6.283+ring*.5+r()*.2);g.translate(x,y,z);leaves.push(g);}}}
  else if(id==='pumpkin'){const n=stage===1?3:6;for(let i=0;i<n;i++){const a=i/n*6.283+r(),h=(.08+r()*.07)*size,l=.16*size,g=leafBlade(l,l*1.2,{curl:.25,fold:.12});g.rotateY(Math.PI/2-a);g.translate(x+Math.cos(a)*.05*size,y+h,z+Math.sin(a)*.05*size);leaves.push(g);stems.push(pipe([[x,y,z],[x+Math.cos(a)*.03*size,y+h*.7,z+Math.sin(a)*.03*size],[x+Math.cos(a)*.05*size,y+h,z+Math.sin(a)*.05*size]],.005,6));}
   if(stage===3){const g=new T.SphereGeometry(.105,40,20),p=g.attributes.position;for(let k=0;k<p.count;k++){const a=Math.atan2(p.getZ(k),p.getX(k)),q=1-.10*Math.pow(Math.abs(Math.cos(a*5)),3),t=p.getY(k)/.105;p.setXYZ(k,p.getX(k)*q*1.12,p.getY(k)*.78-.012*Math.exp(-(1-Math.abs(t))*9)*Math.sign(t),p.getZ(k)*q*1.12);}g.computeVertexNormals();g.translate(x+.05,y+.075,z+.04);fruit.push(g);stems.push(pipe([[x+.05,y+.14,z+.04],[x+.055,y+.175,z+.045],[x+.075,y+.19,z+.05]],.012,8));}}
  else{const n=stage===1?4:9;for(let i=0;i<n;i++){const a=i*2.4+r()*.5,l=(.17+r()*.09)*size,o=.32+r()*.45,tip=[x+Math.cos(a)*l*o,y+l,z+Math.sin(a)*l*o];stems.push(pipe([[x,y,z],[x+Math.cos(a)*l*o*.35,y+l*.55,z+Math.sin(a)*l*o*.35],tip],.0038,8));for(let k=0;k<7;k++){const t=.35+k*.1,g=leafBlade(.055*size*(1.3-t*.6),.016*size,{curl:.2});g.rotateX(-.5);g.rotateY(Math.PI/2-a+(k%2?1:-1)*1.0);g.translate(mix(x,tip[0],t),y+l*Math.pow(t,.85),mix(z,tip[2],t));leaves.push(g);}}
   if(stage===3){const g=new T.CylinderGeometry(.027,.024,.05,16);g.translate(x,y+.01,z);fruit.push(g);}}}
 return {leaves:mergeGeometries(leaves),fruit:fruit.length?mergeGeometries(fruit):null,stems:stems.length?mergeGeometries(stems):null};}
const mix=(a,b,t)=>a+(b-a)*t;
// ---- dining ----
export function diningTop(){return slab(1,.05,1.1,.022,4);}
export function flagstone(rx,rz,seed){const r=roll(seed*53+7),s=new T.Shape(),n=9;for(let i=0;i<n;i++){const a=i/n*6.283,k=.86+r()*.2,x=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.62)*rx*k,y=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.62)*rz*k;s[i?'lineTo':'moveTo'](x,y);}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.02,bevelThickness:.016,bevelSegments:2});g.rotateX(-Math.PI/2);return g;}
export function picket(){const s=new T.Shape();s.moveTo(-.055,0);s.lineTo(.055,0);s.lineTo(.055,.5);s.quadraticCurveTo(.05,.56,0,.6);s.quadraticCurveTo(-.05,.56,-.055,.5);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.022,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:2,curveSegments:5});g.translate(0,-.1,-.011);return g;}
// Straw tied under a stick, and cotton strings under another: all the strands of one are a single mesh.
function strands(n,long,r,place){const one=new T.CylinderGeometry(r,r*.7,long,5);one.translate(0,-long/2,0);const all=[],M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion();for(let i=0;i<n;i++){const {at,lean}=place(i);all.push(one.clone().applyMatrix4(M.compose(new T.Vector3(...at),Q.setFromEuler(E.set(...lean)),new T.Vector3(1,1,1))));}return mergeGeometries(all);}
export function makeBroom(g){const r=roll(83);add(g,new T.CylinderGeometry(.015,.017,.78,12),woodMat('#b69872'),0,.23,0);add(g,strands(110,.24,.0045,()=>{const x=r()*2-1,z=r()*2-1;return {at:[x*.05,-.12+.01*r(),z*.022],lean:[-z*.13,0,x*.42+(r()-.5)*.08]};}),new T.MeshStandardMaterial({color:'#d2b36f',roughness:1}));
 add(g,lathe([[.018,.05],[.03,.03],[.05,-.012],[.056,-.03],[.05,-.03]],20),new T.MeshStandardMaterial({color:'#b5574c',roughness:.8}),0,-.105,0).scale.z=.55;}
export function makeMop(g){const r=roll(29);add(g,new T.CylinderGeometry(.015,.017,.66,12),woodMat('#b79971'),0,.27,0);add(g,slab(.13,.035,.05,.012),steel(),0,-.055,0);add(g,strands(64,.13,.0075,()=>{const x=r()*2-1,z=r()*2-1;return {at:[x*.055,-.06,z*.02],lean:[-z*.75,0,x*.8]};}),new T.MeshStandardMaterial({color:'#f1eadb',roughness:1}));}
