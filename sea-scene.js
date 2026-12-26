import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {SEA,COAST,SEA_STOP,CHAIRS,HUT,STALL,CASTLE,shoreAt,sandAt,waterAt,levelAt} from './sea-data.js?v=look38';
import {ROAD} from './road-data.js?v=look38';
import {surface,water,roll,noiseAt,draw} from './surfaces.js?v=look38';
import {add,cushion,pipe,leg,lathe,steel} from './furniture.js?v=look38';
import {slab,contactShade} from './bedroom.js?v=look38';
import {bakeColours} from './rooms.js?v=look38';
import {limb,swaying} from './scenery.js?v=look38';
import {deckChair} from './lying.js?v=look38';
import {hire} from './staff.js?v=look38';
import {plainAnimal} from './shop-life.js?v=look38';
import {signBoard,picture,FONT} from './eatery-scene.js?v=look38';
import {middled} from './picture.js?v=look38';
import {createSpray} from './spray.js?v=look38';
// The seaside, with nothing round it but sky: sand that runs down under the water, waves that come in over it, coconut palms,
// a place to change, a kitchen under a thatched roof, a long-tailed boat, and islands of rock far out.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.7,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp;
// A grid with its lines where they are wanted, its height and its colour worked out for each crossing.
function field(xs,zs,height,tone){const p=[],c=[],uv=[],ix=[],k=new T.Color();zs.forEach((z,j)=>xs.forEach((x,i)=>{p.push(x,height(x,z),z);uv.push(x,z);if(tone){tone(k,x,z);c.push(k.r,k.g,k.b);}if(i&&j){const n=xs.length,a=j*n+i;ix.push(a-n-1,a-1,a-n,a-n,a-1,a);}}));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(tone)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g;}
const span=(a,b,step)=>Array.from({length:Math.round((b-a)/step)+1},(_,i)=>a+i*step);
// The same sums as in sea-data.js, for the graphics card.
const SHORE=`float shore(float x){return -3.2+.55*sin(x*.13+1.)+.22*sin(x*.37);}
 float bed(vec2 p){float q=shore(p.x)-p.y;return q<-1.6?0.:q<3.?-.045*(q+1.6)*smoothstep(-1.6,0.,q):max(-1.7,-.207-.24*(q-3.));}`;
function seaWater(level,sea){const m=water('#ffffff',{opacity:1,calm:1.5}),base=m.onBeforeCompile;m.onBeforeCompile=s=>{base(s);s.uniforms.uLevel=level;s.uniforms.uSea=sea;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uLevel,uSea;varying vec3 vLp;varying float vCrest;\n'+SHORE).replace('#include <begin_vertex>',`#include <begin_vertex>
   {float deep=smoothstep(.05,1.1,uLevel-bed(position.xz)),roller=sin(position.z*.95-uSea*1.15+.5*sin(position.x*.21));transformed.y=uLevel+deep*(.055*roller+.022*sin(position.x*.8+position.z*.5-uSea*1.9));vLp=transformed;vCrest=roller;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSea;varying vec3 vLp;varying float vCrest;\n'+SHORE).replace('#include <map_fragment>',`#include <map_fragment>
   float deep=max(0.,vLp.y-bed(vLp.xz)),out_=shore(vLp.x)-vLp.z,sFoam;
   {vec2 q=vLp.xz;float n=texture2D(sNoise,q*vec2(.10,.17)+uSea*vec2(.004,.012)).r*.62+texture2D(sNoise,q*vec2(.31,.43)-uSea*vec2(.007,-.016)).g*.38;
   float lace=(1.-smoothstep(.0,.055,deep))*smoothstep(.18,.5,n+.10),roll=smoothstep(.35,1.,vCrest)*smoothstep(.10,.26,deep)*(1.-smoothstep(.45,1.15,deep))*smoothstep(.40,.60,n),far=smoothstep(.93,1.,vCrest)*smoothstep(1.2,1.6,deep)*smoothstep(.60,.72,n)*(1.-smoothstep(16.,60.,out_))*.55;
   sFoam=clamp(lace*.85+roll+far,0.,1.);
   vec3 tone=mix(vec3(.33,.80,.74),vec3(.07,.52,.60),smoothstep(.25,1.5,deep));tone=mix(tone,vec3(.025,.24,.40),smoothstep(9.,70.,out_)*.92);
   diffuseColor.rgb=mix(tone,vec3(.98),sFoam);diffuseColor.a=max(mix(.20,.96,smoothstep(.02,1.25,deep)),sFoam*.94);}`).replace('clamp(.10+f*.95,0.,.92)','clamp(.05+f*.62,0.,.60)*(1.-sFoam)');};m.customProgramCacheKey=()=>'sea';return m;}
// ---- one frond: a rib that rises and falls, with narrow leaves along both its sides
function frond(){const p=[],c=[],ix=[],r=roll(61),rib=t=>[1.95*(t-.16*t*t),.62*t-1.42*t*t],put=(x,y,z,k)=>{p.push(x,y,z);c.push(k,k,k*.92);return p.length/3-1;};
 for(let i=0;i<9;i++){const [a,b]=[rib(i/9),rib((i+1)/9)],w=.022*(1-i/10),o=put(a[0],a[1],-w,.8);put(a[0],a[1],w,.8);put(b[0],b[1],-w,.85);put(b[0],b[1],w,.85);ix.push(o,o+1,o+2,o+1,o+3,o+2);}
 for(let i=0;i<25;i++){const t=.10+.89*i/24,[x,y]=rib(t),long=(.16+.52*Math.sin(Math.PI*Math.min(1,.16+.80*t)))*(.9+.2*r()),wide=.034;for(const s of [-1,1]){const dark=.62+.3*r(),a=put(x-wide,y+.004,s*.012,dark*.7),b=put(x+wide,y,s*.012,dark*.7),e=put(x+long*.52,y-long*(.22+.12*r()),s*long*.86,dark*1.15);ix.push(a,b,e);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g;}
const PALMS=[[-11.6,6.2,3.9,.9],[-13.6,3.6,4.5,-.7],[-15.8,6.9,3.6,.5],[11.4,6.3,4.2,-1.0],[12.9,3.4,3.7,.8],[15.2,6.8,4.4,.3],[-20,4.4,4.2,.9],[-24,6.9,3.8,-.8],[19.6,4.6,4.0,.8],[23.8,6.6,4.6,-.6],[-29,4,4.4,.8],[29,3.6,4.1,-.7]];
function palms(g){const wood=[],nuts=[],at=[],r=roll(47),behind=Array.from({length:22},(_,i)=>[-52+i*5+r()*3,15.5+r()*9,3.6+r()*1.8,(r()-.5)*2]),all=[...PALMS,...behind];
 for(const [i,[x,z,h,lean]]of all.entries()){const top=V(x+lean,h,z+(r()-.6)*.7);wood.push(limb([V(x,-.12,z),V(x+lean*.12,h*.34,z),V(x+lean*.5,h*.72,z+(top.z-z)*.5),top],.15,.075,8));if(i<PALMS.length)wood.push(limb([V(x,-.12,z),V(x,.22,z)],.24,.13,8));
  const n=i<PALMS.length?13:9;for(let k=0;k<n;k++)at.push({p:top,a:k*2.4+i,lift:.42-.72*(k/n)+(r()-.5)*.16,s:(.86+r()*.3)*(h>4?1.12:1)});if(i<PALMS.length)for(let k=0;k<5;k++)nuts.push(new T.SphereGeometry(.10,12,9).applyMatrix4(new T.Matrix4().compose(V(top.x+Math.cos(k*1.3+i)*.15,h-.13-.05*(k%2),top.z+Math.sin(k*1.3+i)*.15),new T.Quaternion(),V(.92,1.12,.92))));}
 const trunk=new T.Mesh(mergeGeometries(wood),surface('bark','#a58e74',{axis:'y',scale:1.4}));trunk.castShadow=trunk.receiveShadow=true;g.add(trunk);const n=new T.Mesh(mergeGeometries(nuts),mat('#8fa348',.6));n.castShadow=true;g.add(n);
 const crown=new T.InstancedMesh(frond(),swaying('#ffffff',.5),at.length),m=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();at.forEach((o,i)=>{q.setFromEuler(new T.Euler(0,o.a,o.lift,'YXZ'));crown.setMatrixAt(i,m.compose(o.p,q,V(o.s,o.s,o.s)));crown.setColorAt(i,c.set(i%5?'#6f9c4a':'#93ac55').multiplyScalar(.85+.3*r()));});crown.castShadow=crown.receiveShadow=true;crown.frustumCulled=false;crown.raycast=()=>{};g.add(crown);}
// ---- islands: rock that falls straight into the sea, with a wood on top
function islands(g){const list=[],r=roll(73),k=new T.Color(),rock=new T.Color('#b9b0a0'),wood=new T.Color('#5f8a55'),foot=new T.Color('#6d675e');
 for(const [x,z,w,h,s]of [[-46,-92,13,17,1],[-31,-104,9,25,2],[-19,-112,7,10,3],[34,-108,15,14,4],[52,-96,8,22,5],[-78,-84,16,13,6],[86,-88,17,18,7],[8,-140,24,9,8]]){const o=new T.SphereGeometry(1,40,22,0,Math.PI*2,0,Math.PI*.58),p=o.attributes.position,c=[];
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),side=1-Math.abs(y),n=noiseAt(a*.09+s*.31,y*.05+s*.17)-.5,rib=Math.sin(a*7+s)*.05+Math.sin(a*13+s*2)*.035,round=Math.pow(Math.max(0,1-Math.pow(Math.max(0,y),3.2)),.5),q=Math.hypot(p.getX(i),p.getZ(i))||1,wide=(round*(1+rib*side*2+n*.34))*(y<.04?.90:1);p.setXYZ(i,p.getX(i)/q*wide*w*.5,(y*(1+n*.30))*h*.5+(y>.3?noiseAt(a*.4+s,y*.7)*1.1:0),p.getZ(i)/q*wide*w*.42);}
  o.computeVertexNormals();const N=o.attributes.normal;for(let i=0;i<p.count;i++){const up=ease(N.getY(i),.22,.62),low=1-ease(p.getY(i),0,1.2);k.copy(rock).multiplyScalar(.78+.45*noiseAt(p.getX(i)*.07+s,p.getY(i)*.012)).lerp(wood,up*.95).lerp(foot,low*.8);c.push(k.r,k.g,k.b);}
  o.setAttribute('color',new T.Float32BufferAttribute(c,3));o.translate(x,-.3,z);list.push(o);}
 const o=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({vertexColors:true,roughness:1}));o.name='Islands';o.raycast=()=>{};g.add(o);}
// Land behind the road and at both ends of the bay, so that the beach is a bay and not a strip.
function hills(g){const list=[],k=new T.Color(),r=roll(37);for(const [x,z,w,h]of [[-62,-6,30,9],[-72,10,34,13],[64,-8,30,10],[74,9,34,12],[-44,48,40,9],[-12,54,44,11],[24,52,46,9],[56,44,36,11],[-70,36,36,12]]){const o=new T.SphereGeometry(1,96,36,0,Math.PI*2,0,Math.PI/2),p=o.attributes.position,c=[];for(let i=0;i<p.count;i++){const n=noiseAt(p.getX(i)*.11+x*.01,p.getZ(i)*.11+z*.01)+.16*noiseAt(p.getX(i)*.9+x*.03,p.getZ(i)*.9+p.getY(i)*.5+z*.03,2);p.setXYZ(i,p.getX(i)*w*.5*(1+.2*n),p.getY(i)*h*(.75+.5*n),p.getZ(i)*w*.36*(1+.2*n));k.set(noiseAt(p.getX(i)*.35+x,p.getZ(i)*.35+z,1)>.55?'#6f9350':'#5f8a4b').multiplyScalar(.58+.62*noiseAt(p.getX(i)*1.1+x*.07,p.getZ(i)*1.1+p.getY(i)*.6+z*.05,2));if(z<0&&p.getY(i)<1.4)k.lerp(new T.Color('#a89c88'),.8);c.push(k.r,k.g,k.b);}o.setAttribute('color',new T.Float32BufferAttribute(c,3));o.computeVertexNormals();o.translate(x,-.25,z);list.push(o);}
 const o=new T.Mesh(mergeGeometries(list),new T.MeshStandardMaterial({vertexColors:true,roughness:1}));o.name='Hills';o.raycast=()=>{};g.add(o);}
// ---- a boat with a long tail, its bow on the sand and ribbons round the bow
function longtail(){const g=new T.Group(),N=22,M=8,p=[],ix=[],at=t=>({w:.52*Math.pow(Math.sin(Math.PI*Math.min(1,.12+.80*t)),.6)*(1-ease(t,.80,1)*.86),keel:.03+.95*Math.pow(ease(t,.62,1),1.5)+.10*ease(1-t,.75,1),top:.44+.10*ease(1-t,.6,1)+1.05*Math.pow(ease(t,.55,1),1.7)});
 for(let i=0;i<=N;i++){const t=i/N,s=at(t),z=1.9-3.9*t;for(let j=0;j<=M;j++){const a=j/M*Math.PI-Math.PI/2,x=Math.sin(a)*s.w,y=s.keel+(s.top-s.keel)*(1-Math.pow(Math.cos(a),.8));p.push(x,y,-z);if(i&&j){const n=M+1,k=i*n+j;ix.push(k-n-1,k-n,k-1,k-n,k,k-1);}}}
 const hull=new T.BufferGeometry();hull.setAttribute('position',new T.Float32BufferAttribute(p,3));hull.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));hull.setIndex(ix);hull.computeVertexNormals();
 const wood=mat('#a9713f',.55,{side:T.DoubleSide}),dark=mat('#7a4c2b',.6),plank=mat('#c79257',.7);add(g,hull,wood);for(const s of [-1,1])add(g,pipe(Array.from({length:9},(_,i)=>{const t=i/8,q=at(t);return [s*q.w,q.top,-1.9+3.9*t];}),.022,40),dark);
 for(const z of [-1.1,-.35,.4])add(g,slab(.86,.035,.24,.01),plank,0,.32,z);add(g,slab(.6,.03,2.5,.01),plank,0,.15,-.35);
 for(const x of [-.44,.44])for(const z of [-1.25,.25])add(g,leg(.86,.016,.016),dark,x,.86,z);const roof=add(g,new T.CylinderGeometry(.72,.72,1.75,20,1,true,-.72,1.44).rotateX(Math.PI/2).rotateZ(Math.PI),mat('#f3e6cc',.9,{side:T.DoubleSide}),0,.70,-.5);roof.rotation.z=Math.PI;
 for(const [i,c]of ['#e24f6a','#f6c33c','#3fae7a'].entries()){const t=.945-.02*i,q=at(t),y=q.top-.10-i*.06,z=-1.9+3.9*t;const o=add(g,new T.TorusGeometry(.10,.028,8,22),mat(c,.8),0,y-.02,z-.02);o.rotation.x=1.05;o.scale.set(.95,1.4,1);for(const s of [-1,1]){const w=add(g,cushion(.05,.42,.014,{puff:.2,seed:i+3}),mat(c,.8),s*(.05+.03*i),y-.28,z+.06);w.rotation.z=s*(.10+.06*i);}}
 add(g,slab(.24,.26,.34,.05),mat('#4a5258',.4),0,.64,-1.72);const shaft=add(g,leg(1.7,.018,.018),steel(),0,.50,-2.45);shaft.rotation.x=Math.PI/2-.42;bakeColours(g);return g;}
// ---- what she builds, one stage after another
export function sandCastle(){const g=new T.Group(),sand=mat('#d3b176',1),deep=mat('#c29f66',1),stages=Array.from({length:4},()=>{const q=new T.Group();g.add(q);return q;});
 add(stages[0],lathe([[.44,-.02],[.37,.05],[.30,.10],[0,.10]],36),sand).scale.z=.84;add(stages[0],slab(.42,.10,.32,.03),sand,0,.13,0);
 const tower=(q,x,z,h,r)=>{add(q,new T.CylinderGeometry(r*.84,r,h,22),sand,x,.08+h/2,z);for(let i=0;i<6;i++){const a=i*Math.PI/3;add(q,slab(r*.42,.035,r*.36,.006),sand,x+Math.cos(a)*r*.62,.08+h+.012,z+Math.sin(a)*r*.62).rotation.y=-a;}add(q,slab(r*.4,h*.24,.012,.004),deep,x,.08+h*.55,z+r*.92);};
 for(const [i,[x,z]]of [[-.22,.17],[.22,.17],[-.22,-.17],[.22,-.17]].entries())tower(stages[i<2?1:2],x,z,.20,.075);tower(stages[2],0,0,.34,.115);
 add(stages[3],new T.ConeGeometry(.105,.13,22),deep,0,.51,0);const pole=add(stages[3],leg(.20,.004,.004),mat('#b98b62'),0,.66,0);pole.castShadow=false;const flag=add(stages[3],new T.PlaneGeometry(.11,.07),mat('#e2574c',.8,{side:T.DoubleSide}),.057,.72,0);flag.castShadow=false;
 for(const [x,y,z,c]of [[-.08,.15,.165,'#f7c6c2'],[.08,.15,.165,'#fff1dc'],[0,.09,.36,'#f3a86a'],[-.30,.05,.22,'#fff1dc'],[.30,.05,.22,'#f7c6c2']]){const o=add(stages[3],new T.SphereGeometry(.024,12,8),mat(c,.4),x,y,z);o.scale.set(1,.55,.9);}
 for(const q of stages){bakeColours(q);q.visible=false;}return {g,show(n,grow=1){stages.forEach((q,i)=>{q.visible=i<n;q.scale.y=i===n-1?Math.max(.05,grow):1;});}};}
// ---- shells
export function shellModel(id){const g=new T.Group(),m=(c,r=.38)=>mat(c,r);
 if(id==='fan'||id==='pink'){const c=id==='fan'?['#f0b592','#fbe3cf']:['#f3a9b2','#fde2e2'];for(let i=0;i<9;i++){const a=(i-4)*.21,o=add(g,new T.SphereGeometry(1,10,6),m(c[i%2]),Math.sin(a)*.026,.008,-Math.cos(a)*.026);o.scale.set(.0085,.010,.032);o.rotation.y=-a;}add(g,slab(.024,.010,.012,.003),m(c[0]),0,.007,.006);}
 if(id==='spiral'){for(let i=0;i<7;i++){const r=.022*Math.pow(.78,i);add(g,new T.TorusGeometry(r*.62,r*.55,8,14),m(i%2?'#e9cda4':'#c98f62'),0,.022,-.03+.014*i*(1-i*.04));}add(g,new T.ConeGeometry(.006,.02,8),m('#c98f62'),0,.022,.058).rotation.x=Math.PI/2;}
 if(id==='star'){for(let i=0;i<5;i++){const a=i*Math.PI*.4,o=add(g,new T.SphereGeometry(1,10,6),m('#ef8b4e',.85),Math.sin(a)*.024,.008,Math.cos(a)*.024);o.scale.set(.013,.009,.030);o.rotation.y=a;}}
 if(id==='moon'){const o=add(g,new T.SphereGeometry(.030,18,12),m('#fdf6ea',.25),0,.010,0);o.scale.y=.45;add(g,new T.TorusGeometry(.016,.003,6,20),m('#e8d3bb'),0,.021,0).rotation.x=Math.PI/2;}
 bakeColours(g);return g;}
function crab(){const g=new T.Group(),c=mat('#e8744a',.45),o=add(g,new T.SphereGeometry(.05,18,12),c,0,.045,0);o.scale.set(1.25,.62,.9);for(const s of [-1,1]){add(g,leg(.035,.004,.004),c,s*.02,.085,.03);add(g,new T.SphereGeometry(.011,10,8),mat('#2c2320',.2),s*.02,.106,.032);const claw=add(g,new T.SphereGeometry(.024,12,8),c,s*.075,.045,.05);claw.scale.set(1,.7,1.3);for(let i=0;i<3;i++){const l=add(g,pipe([[s*.045,.045,-.02+i*.018],[s*.085,.06,-.035+i*.026],[s*.105,.002,-.045+i*.034]],.0055,8),c);l.castShadow=false;}}bakeColours(g);return g;}
// ---- what is sold, small enough for one hand
export const foodModel=id=>{const g=new T.Group();
 if(id==='coconut'){add(g,new T.SphereGeometry(.105,24,18),mat('#8fb055',.6),0,0,0).scale.y=1.05;add(g,new T.CylinderGeometry(.052,.06,.03,22),mat('#fbf6e8',.7),0,.10,0);add(g,new T.CylinderGeometry(.036,.036,.006,20),mat('#e9f0ea',.1),0,.116,0);const st=add(g,leg(.17,.006,.006),mat('#e2574c',.5),.012,.17,0);st.rotation.z=-.22;add(g,new T.SphereGeometry(.02,10,8),mat('#d74f8a',.6),-.045,.125,.01);}
 if(id==='prawn'){add(g,leg(.34,.006,.004),mat('#d9b987'),0,0,0);for(const y of [.02,.10]){const o=add(g,new T.TorusGeometry(.032,.017,10,18,4.2),mat('#f07a4b',.4),0,y+.02,.0);o.rotation.z=y*9;const f=add(g,new T.ConeGeometry(.016,.03,8),mat('#d9502f',.5),.02,y+.055,0);f.rotation.z=-1;}}
 if(id==='corn'){add(g,leg(.16,.007,.006),mat('#d9b987'),0,-.09,0);add(g,lathe([[0,-.02],[.026,-.01],[.034,.05],[.030,.13],[.012,.175],[0,.18]],18),mat('#f2bf3e',.5),0,0,0);for(let i=0;i<14;i++){const a=i*2.4,y=.012+i*.010;const o=add(g,new T.SphereGeometry(.009,6,5),mat(i%3?'#ffd35e':'#b9762e',.5),Math.cos(a)*.031,y,Math.sin(a)*.031);o.castShadow=false;}}
 bakeColours(g);return g;};
export function createSea(house){
 const all=new T.Group(),g=new T.Group(),still=new T.Group();all.name='Sea';g.position.set(SEA.x,0,SEA.z);all.add(g);g.add(still);house.world.add(all);const {targets,floors,unseen}=house;
 const tap=(id,w,h,l,x,y,z,to=g)=>{const o=new T.Group();o.userData.homeAction='sea-'+id;o.position.set(x,y,z);const b=unseen(new T.Mesh(new T.BoxGeometry(w,h,l)));o.add(b);to.add(o);targets.push(o);return o;};
 // ---- sand and sea
 const xs=[-78,-66,-56,-48,-42,-37,-33,...span(-30,30,1),33,37,42,48,56,66,78],zs=[-24,-20,-17,-15,-13,-11.5,...span(-10,0,.4),1,2.5,4.5,6.5,8.6],edge=3.0;
 const sand=new T.Mesh(field(xs,zs,sandAt,(c,x,z)=>{const q=shoreAt(x)-z,wet=ease(q,-.55-.35*noiseAt(x*.05,.3),.35);c.setRGB(1,1,1).lerp(new T.Color('#b39a78'),wet*.85).multiplyScalar(.95+.1*noiseAt(x*.021,z*.021));}),surface('sand','#f1dcb0',{vertexColors:true,share:false}));sand.receiveShadow=true;sand.name='Sand';g.add(sand);floors.push(sand);
 const level={value:-.115},clock={value:0},wx=[-170,-130,-100,-80,-65,-54,-46,-40,-35,...span(-32,32,.8),35,40,46,54,65,80,100,130,170],wz=[-170,-140,-115,-95,-80,-68,-58,-50,-43,-37,-32,-28,-25,-22.5,...span(-20.4,-1.2,.48)];
 const sheet=new T.Mesh(field(wx,wz,()=>0),seaWater(level,clock));sheet.name='SeaWater';sheet.frustumCulled=false;sheet.renderOrder=2;sheet.userData.homeAction='sea-swim';g.add(sheet);targets.push(sheet);
 const land=new T.Mesh(field(span(-90,90,12),[12.7,20,30,45,70],()=>-.05),surface('grass','#8aa655',{ground:true,share:false}));land.receiveShadow=true;g.add(land);
 islands(g);hills(g);palms(g);
 // ---- the road, and the pavement along it
 const road=(w,x,z,l,m,y)=>{const o=new T.Mesh(new T.PlaneGeometry(l,w).rotateX(-Math.PI/2),m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o;};
 floors.push(road(ROAD.wide,0,COAST.z,170,surface('stone','#77777c',{scale:2.2,bump:.35}),ROAD.y));for(const s of [-1,1])road(.15,0,COAST.z+s*(ROAD.wide/2+.07),170,mat('#d9d2c2',.9),ROAD.y+.012);
 {const n=60,o=new T.InstancedMesh(new T.PlaneGeometry(1.1,.07).rotateX(-Math.PI/2),mat('#f4efe2',.85),n),m=new T.Matrix4();for(let i=0;i<n;i++)o.setMatrixAt(i,m.makeTranslation(-71+i*2.4,ROAD.y+.006,COAST.z));o.frustumCulled=false;o.raycast=()=>{};g.add(o);}
 {const o=add(g,new T.BoxGeometry(160,.12,1.28),surface('tile','#e3d3b8',{scale:.7}),0,-.062,9.13);o.castShadow=false;floors.push(o);const lip=add(g,new T.BoxGeometry(160,.14,.12),surface('stone','#cbb99b',{axis:'x'}),0,-.06,8.5);lip.castShadow=false;}
 // ---- the stop
 {const post=mat('#3f6a78',.5),[x,z]=[SEA_STOP.sign.x-SEA.x,SEA_STOP.sign.z-SEA.z],s=new T.Group();s.position.set(x,0,z);s.userData.homeAction='stop-sea';g.add(s);const p=new T.Group();s.add(p);add(p,new T.CylinderGeometry(.13,.15,.05,20),post,0,.025,0);add(p,leg(1.72,.028,.032),post,0,.88,0);add(p,new T.SphereGeometry(.045,14,10),mat('#e8b04a',.4),0,1.76,0);bakeColours(p);
  const board=picture(192,192,(k,w,h)=>{k.fillStyle='#fffaf0';k.fillRect(0,0,w,h);k.font='104px "Apple Color Emoji","Noto Color Emoji",sans-serif';k.fillStyle='#000';middled(k,'🚕',w/2,h/2+6);}),plate=picture(320,96,(k,w,h)=>{k.fillStyle='#3f6a78';k.fillRect(0,0,w,h);k.fillStyle='#fff6e2';k.font='600 42px '+FONT;middled(k,SEA_STOP.name,w/2,h/2+4);});
  const face=add(s,new T.CylinderGeometry(.22,.22,.035,32),[post,board,board],0,1.5,.03);face.rotation.set(Math.PI/2,Math.PI/2,0);add(s,new T.BoxGeometry(.72,.21,.03),[post,post,post,post,plate,plate],0,1.13,.03);const b=unseen(new T.Mesh(new T.BoxGeometry(.8,1.8,.6)));b.position.y=.9;s.add(b);targets.push(s);contactShade(g,.6,.6,x,z,.4,.004);}
 // ---- two chairs under one parasol
 CHAIRS.forEach((c,i)=>{const q=new T.Group();q.position.set(c.x,0,c.z);q.rotation.y=Math.PI;g.add(q);deckChair(q,i);bakeColours(q);q.userData.homeAction='sea-chair'+i;targets.push(q);});
 {const q=new T.Group();q.position.set(-3.9,0,1.75);still.add(q);add(q,leg(2.15,.024,.024),mat('#b98b62'),0,1.05,0);for(let i=0;i<8;i++){const o=add(q,new T.ConeGeometry(1.35,.42,3,1,true,i*Math.PI/4,Math.PI/4),mat(i%2?'#fff8ea':'#e2675a',.92,{side:T.DoubleSide}),0,2.05,0);o.castShadow=true;}add(q,new T.SphereGeometry(.035,12,10),mat('#b98b62'),0,2.28,0);
  const t=new T.Group();t.position.set(-3.9,0,.8);still.add(t);add(t,new T.CylinderGeometry(.17,.17,.03,26),mat('#c79a68'),0,.27,0);for(let i=0;i<3;i++)add(t,leg(.27,.012,.012),mat('#c79a68'),Math.cos(i*2.1)*.1,.135,Math.sin(i*2.1)*.1);contactShade(g,.6,.6,-3.9,.8,.45,.004);}
 // ---- where one changes
 const hut=new T.Group();hut.position.set(HUT.x,0,HUT.z);g.add(hut);const drapes=[];{const w=new T.Group();hut.add(w);const wood=mat('#fff6e6',.7),W=1.7;for(const x of [-W/2,W/2])for(const z of [-W/2,W/2])add(w,leg(2.0,.035,.035),wood,x,1.0,z);for(const z of [-W/2,W/2])add(w,slab(W+.06,.05,.05,.015),wood,0,1.98,z);for(const x of [-W/2,W/2])add(w,slab(.05,.05,W,.015),wood,x,1.98,0);
  const strip=['#4fa3a8','#fff8ea'];for(let i=0;i<9;i++){const u=-W/2+(i+.5)*W/9,m=mat(strip[i%2],.95,{side:T.DoubleSide});add(w,new T.BoxGeometry(W/9,1.9,.012),m,u,1.0,-W/2);for(const s of [-1,1])add(w,new T.BoxGeometry(.012,1.9,W/9),m,s*W/2,1.0,u);}
  for(let i=0;i<4;i++){const o=add(w,new T.ConeGeometry(1.42,.72,4,1,true,i*Math.PI/2,Math.PI/2),mat(strip[i%2],.95,{side:T.DoubleSide}),0,2.34,0);o.rotation.y=Math.PI/4;}add(w,new T.SphereGeometry(.06,14,10),mat('#e8b04a',.4),0,2.72,0);add(w,slab(W,.05,W,.02),mat('#d9b88c'),0,.0,0);add(w,slab(1.1,.05,.03,.01),wood,0,1.35,-W/2+.05);
  for(const [x,c]of [[-.3,'#f3a7a0'],[.05,'#f6d06a'],[.36,'#8cc4bd']]){const o=add(w,cushion(.24,.42,.04,{puff:.3,seed:4}),mat(c,1),x,1.12,-W/2+.09);o.castShadow=false;}bakeColours(w);contactShade(g,2.2,2.2,HUT.x,HUT.z,.45,.004);
  for(const s of [-1,1]){const p=new T.Group();p.position.set(s*W/2,0,W/2);hut.add(p);const n=[];for(let i=0;i<5;i++)n.push(add(p,new T.BoxGeometry(W/10,1.82,.012),mat(strip[(i+1)%2],.95),-s*(i+.5)*W/10,1.03,.02*Math.sin(i*2)));bakeColours(p);drapes.push(p);}
  const b=add(hut,new T.BoxGeometry(1.15,.25,.03),[wood,wood,wood,wood,signBoard('ห้องเปลี่ยนชุด','👙','#2f6f78','#fff8ea'),wood],0,1.80,W/2+.10);b.castShadow=false;}
 hut.userData.homeAction='sea-hut';targets.push(hut);
 // ---- the kitchen: a counter towards the beach, a grill, a heap of coconuts, and Pa Kluen behind it
 const stall=new T.Group();stall.position.set(STALL.x,0,STALL.z);stall.userData.homeAction='sea-stall';g.add(stall);targets.push(stall);const bulbs=mat('#fff3cf',.5,{emissive:'#ffce7a',emissiveIntensity:0}),coals=mat('#e2562c',.8,{emissive:'#ff5a22',emissiveIntensity:.8});
 {const w=new T.Group();stall.add(w);const bam=mat('#c9a063',.7),dark=mat('#8b5f41',.75);for(const x of [-1.1,1.1])for(const z of [-1.35,1.35])add(w,leg(2.15,.045,.045),bam,x,1.07,z);
  add(w,slab(.42,.80,2.6,.02),mat('#d9b98a',.8),-.92,.40,0);add(w,slab(.56,.05,2.76,.018),dark,-.92,.82,0);for(let i=0;i<13;i++)add(w,leg(.76,.03,.03),bam,-1.15,.40,-1.2+i*.2);
  // thatch in three courses
  for(let c=0;c<3;c++)for(const s of [-1,1]){const o=add(w,new T.BoxGeometry(.78,.09,3.35-c*.06),mat(['#b08c55','#bd9a62','#c9a76d'][c],1),s*(1.13-.50*c),2.10+.29*c,0);o.rotation.z=-s*.52;}for(let i=0;i<34;i++)for(const s of [-1,1]){const o=add(w,new T.ConeGeometry(.045,.24,5),mat(i%3?'#b08c55':'#a07c48',1),s*1.42,1.88,-1.62+i*.098);o.rotation.x=Math.PI;o.castShadow=false;}
  add(w,slab(.5,.72,1.2,.02),dark,.72,.36,-.55);
  // the grill on the counter
  add(w,slab(.40,.13,.72,.03),mat('#3a3d42',.5),-.90,.90,.72);add(stall,slab(.32,.02,.62,.005),coals,-.90,.965,.72).userData.moves=true;for(let i=0;i<8;i++)add(w,leg(.38,.004,.004),steel(),-.90,.99,.45+i*.077).rotation.z=Math.PI/2;
  for(const [i,z]of [.50,.62,.74].entries()){const f=foodModel('prawn');f.position.set(-.92,1.005,z);f.rotation.set(0,i*.1,Math.PI/2);w.add(f);}for(const z of [.86,.96]){const f=foodModel('corn');f.position.set(-.86,1.02,z);f.rotation.set(0,0,Math.PI/2);w.add(f);}
  for(const [x,y,z]of [[-.95,.95,-.55],[-.80,.95,-.78],[-1.0,.95,-.85],[-.86,1.11,-.70]]){add(w,new T.SphereGeometry(.105,20,14),mat('#8fb055',.6),x,y,z);}
  for(const [x,z]of [[-1.0,.10],[-.82,.02]]){const f=foodModel('coconut');f.position.set(x,.95,z);w.add(f);}add(w,slab(.44,.34,.52,.04),mat('#e9f2f3',.35),.72,.90,-.5);add(w,slab(.46,.06,.54,.02),mat('#4fa3a8',.4),.72,1.09,-.5);
  for(let i=0;i<9;i++){const u=i/8;add(stall,new T.SphereGeometry(.035,10,8),bulbs,-1.36,1.80-.10*Math.sin(Math.PI*((u*2)%1)),-1.45+u*2.9).castShadow=false;}bakeColours(w);
  const sign=signBoard('ครัวริมเลป้าคลื่น','🦐','#b5453a','#fff3d9'),wood=mat('#8b5f41',.75);const a=add(stall,new T.BoxGeometry(1.9,.42,.05),[wood,wood,wood,wood,sign,wood],0,2.42,1.72),b=add(stall,new T.BoxGeometry(.05,.42,1.9),[wood,sign,wood,wood,wood,wood],-1.30,2.38,0);a.castShadow=b.castShadow=false;contactShade(g,3,3.4,STALL.x,STALL.z,.45,.004);}
 add(stall,slab(.62,.28,2.3,.02),mat('#b98b62',.8),-.18,.14,0);const cook=hire('kluen',stall,[-.18,.1,-Math.PI/2]);
 // ---- the boat, the castle, things that lie about
 const boat=longtail();boat.position.set(10.6,-.02,-1.2);boat.rotation.y=.22;boat.rotation.z=.05;g.add(boat);boat.userData.homeAction='sea-boat';targets.push(boat);contactShade(g,1.7,4,10.6,-1.2,.5,.004);
 const castle=sandCastle();castle.g.position.set(CASTLE.x,0,CASTLE.z);g.add(castle.g);const plot=tap('castle',1.0,.7,.9,CASTLE.x,.3,CASTLE.z);
 const heap=new T.Group();heap.position.set(CASTLE.x,0,CASTLE.z);g.add(heap);add(heap,lathe([[.30,-.01],[.22,.03],[.10,.085],[0,.10]],26),mat('#d9b980',1),.1,0,0);bakeColours(heap);
 const bucket=new T.Group();{const m=mat('#e2574c',.4);add(bucket,lathe([[0,0],[.075,0],[.10,.16],[.106,.16],[.092,.01],[0,.012]],24),m);add(bucket,lathe([[.093,.13],[0,.13]],24),mat('#d3b176',1));add(bucket,pipe([[-.10,.15,0],[-.08,.25,0],[.08,.25,0],[.10,.15,0]],.007,14),mat('#fff8ea',.5));bakeColours(bucket);}g.add(bucket);
 const spade=new T.Group();{add(spade,leg(.20,.011,.011),mat('#f6c244',.4),0,.14,0);add(spade,slab(.09,.11,.014,.01),mat('#f6c244',.4),0,.0,0);add(spade,slab(.09,.022,.022,.01),mat('#f6c244',.4),0,.245,0);bakeColours(spade);}g.add(spade);
 {const r=roll(19);for(let i=0;i<16;i++){const x=-12+r()*24,o=shellModel(['fan','spiral','star','moon','pink'][i%5]);o.position.set(x,sandAt(x,shoreAt(x)+.4+r()*1.2)+.002,shoreAt(x)+.3+r()*1.3);o.rotation.y=r()*6;o.traverse(q=>q.castShadow=false);still.add(o);}}
 tap('shell',5.4,.3,1.1,-5.2,.05,-2.2);
 // the ball
 const ball=new T.Group();['#fff8ea','#e2574c','#fff8ea','#f6c244','#fff8ea','#4f9fb8'].forEach((c,i)=>add(ball,new T.SphereGeometry(.19,8,20,i*Math.PI/3,Math.PI/3),mat(c,.35)));bakeColours(ball);ball.position.set(3.6,.19,4.1);ball.rotation.set(.5,.4,.3);g.add(ball);ball.userData.homeAction='sea-ball';targets.push(ball);contactShade(g,.5,.5,3.6,4.1,.45,.004);
 // her float ring
 const ring=new T.Group();['#f08c7d','#fff3e2'].forEach((c,k)=>{const m=mat(c,.32);for(let i=k;i<10;i+=2){const o=add(ring,new T.TorusGeometry(.40,.11,16,8,Math.PI/5),m);o.rotation.set(Math.PI/2,0,i*Math.PI/5);}});bakeColours(ring);ring.userData.homeAction='sea-swim';g.add(ring);targets.push(ring);
 // the kite: a diamond with a tail, its line and the reel
 const kite=new T.Group();{const shape=(p,c)=>{const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));o.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length*2),2));o.computeVertexNormals();return add(kite,o,mat(c,.8,{side:T.DoubleSide}));};const a=[0,.62,0],b=[.46,.12,-.06],c=[0,-.62,0],e=[-.46,.12,-.06],m=[0,.12,.05];shape([a,m,b],'#e2574c');shape([a,e,m],'#f6c244');shape([m,c,b],'#f6c244');shape([m,e,c],'#4fa3a8');for(let i=0;i<7;i++){const o=add(kite,cushion(.13,.05,.012,{puff:.2,seed:i+1}),mat(['#e2574c','#f6c244','#4fa3a8'][i%3],.9),.06*Math.sin(i*1.4),-.75-i*.17,0);o.rotation.z=.5*Math.sin(i*2);}bakeColours(kite);}g.add(kite);
 const line=new T.Line(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(13*3),3)),new T.LineBasicMaterial({color:'#fffdf4',transparent:true,opacity:.8}));line.frustumCulled=false;line.visible=false;line.raycast=()=>{};all.add(line);
 {const o=tap('kite',1.0,.5,.9,5.9,.2,.3);kite.userData.homeAction='sea-kite';targets.push(kite);}
 // what goes on in the background: a sail far out, three gulls, three small crabs
 const sail=new T.Group();add(sail,slab(1.5,.3,.5,.12),mat('#fffaf0',.5),0,.12,0);{const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute([.05,.35,0,.05,2.6,0,1.0,.4,0,-.05,.35,0,-.05,2.2,0,-.72,.4,0],3));o.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));o.computeVertexNormals();add(sail,o,mat('#fff3df',.9,{side:T.DoubleSide}));}bakeColours(sail);sail.scale.setScalar(1.7);g.add(sail);
 const gulls=Array.from({length:3},(_,i)=>{const q=new T.Group(),white=mat('#fbfaf6',.9,{side:T.DoubleSide}),b=add(q,new T.SphereGeometry(.09,10,8),white);b.scale.set(.6,.6,1.9);const wings=[-1,1].map(s=>{const w=new T.Group(),o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute([0,0,.09,0,0,-.08,s*.34,.05,.0,s*.34,.05,0,0,0,-.08,s*.62,-.02,-.12],3));o.computeVertexNormals();add(w,o,white);q.add(w);return w;});q.traverse(o=>o.castShadow=false);g.add(q);return {q,wings,i};});
 const holes=[[-1.8,-1.9],[4.6,-1.7],[-9.8,-1.0]],crabs=holes.map(([x,z],i)=>{const q=crab();q.userData.homeAction='sea-crab'+i;g.add(q);const b=unseen(new T.Mesh(new T.SphereGeometry(.24,8,6)));q.add(b);targets.push(q);const h=new T.Mesh(new T.CircleGeometry(.055,18).rotateX(-Math.PI/2),mat('#7d6546',1));h.position.set(x,sandAt(x,z)+.006,z);g.add(h);return {q,x,z,at:x,down:0,seed:i*2.1,hide:0};});
 // others who came here for the day
 const mats=[[-12.0,.2,'#e2675a'],[7.6,-1.0,'#4fa3a8']];for(const [x,z,c]of mats){add(still,slab(.9,.02,1.7,.008),mat(c,1),x,.006,z).castShadow=false;add(still,slab(.9,.022,.12,.008),mat('#fff8ea',1),x,.007,z-.6).castShadow=false;add(still,slab(.9,.022,.12,.008),mat('#fff8ea',1),x,.007,z+.6).castShadow=false;}
 const guests=[['kiki','sit',-12.0,.35,Math.PI-.5],['nana','walk',-9,-2.0,0],['toto','float',4.6,-9.2,0]].map(([id,way,x,z,yaw],i)=>{const v=plainAnimal(id);v.g.position.set(x,0,z);v.g.rotation.y=yaw;g.add(v.g);v.g.userData.homeAction='sea-guest'+i;targets.push(v.g);const b=unseen(new T.Mesh(new T.BoxGeometry(.8,1.3,.8)));b.position.y=.6;v.g.add(b);return {id,way,v,x,z,yaw,seed:i*2.3,greet:0,u:0};});
 const ring2=ring.clone();ring2.userData={};g.add(ring2);
 bakeColours(still);const drops=createSpray(all,{count:60});let shown=true,time0=null;
 function home(){ring.position.set(1.75,.085,-1.7);ring.rotation.set(.0,.3,0);bucket.position.set(CASTLE.x+.62,0,CASTLE.z-.1);bucket.rotation.set(0,.4,0);spade.position.set(CASTLE.x+.82,.05,CASTLE.z+.15);spade.rotation.set(.25,.6,.35);kite.position.set(5.9,.10,.3);kite.rotation.set(-Math.PI/2+.12,0,.5);kite.scale.setScalar(.72);line.visible=false;}
 home();
 function update(s,dt,time,{night=0,stage=0,castleGrow=1,hold={},her=null}={}){
  clock.value=time;level.value=levelAt(time);bulbs.emissiveIntensity=night*2.6;coals.emissiveIntensity=.6+.35*Math.sin(time*5)*Math.sin(time*2.3);castle.show(stage,castleGrow);heap.visible=stage===0;
  const y=(x,z)=>waterAt(x,z,time);sail.position.set(-60+((time*.55+70)%130),y(0,-58),-58);sail.rotation.set(.03*Math.sin(time*.9),0,.05*Math.sin(time*.7));
  for(const {q,wings,i}of gulls){const a=time*(.16+.02*i)+i*2.2,r=9+i*3,flap=Math.sin(time*(3.2+i*.4)+i)*(Math.sin(time*.3+i*2)>.1?1:.12);q.position.set(Math.cos(a)*r+2*i,5.6+i*.9+.5*Math.sin(time*.4+i),-13+Math.sin(a)*r*.6);q.rotation.set(0,-a+(0),-.18);wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*(.12+.5*flap));}
  for(const c of crabs){const near=her&&Math.hypot(her.x-SEA.x-c.at,her.z-c.z)<1.0;c.hide=Math.max(0,c.hide-dt);if(near&&c.hide<=0||c.run){c.at+=Math.sign(c.x-c.at)*Math.min(Math.abs(c.x-c.at),dt*1.5);if(Math.abs(c.at-c.x)<.01){c.run=false;c.hide=Math.max(c.hide,near?5:4);}}else if(c.hide<=0){const go=Math.sin(time*.31+c.seed),to=c.x+.85*Math.sin(time*.47+c.seed*1.7);if(go>-.2)c.at+=(to-c.at)*Math.min(1,dt*3);}
   const under=c.hide>0&&Math.abs(c.at-c.x)<.02?1:0;c.down+=(under-c.down)*Math.min(1,dt*6);const step=Math.abs(c.at-(c.last??c.at))/Math.max(dt,1e-3);c.last=c.at;c.q.position.set(c.at,sandAt(c.at,c.z)-.13*c.down+.004*Math.abs(Math.sin(time*22))*Math.min(1,step*4),c.z);c.q.rotation.set(0,.2*Math.sin(time*.9+c.seed),.06*Math.sin(time*20)*Math.min(1,step*3));}
  // after dark the others have gone home
  const late=night>.75;for(const p of guests){p.v.g.visible=!late;if(!late)live(p,dt,time,y,her);}ring2.visible=!late;for(const {q}of gulls)q.visible=!late;ring2.position.set(guests[2].v.g.position.x,y(guests[2].v.g.position.x,guests[2].v.g.position.z)+.02,guests[2].v.g.position.z);ring2.rotation.set(.05*Math.sin(time*1.2),time*.1,.05*Math.cos(time));
  keeper(dt,time,hold);drops.update(dt);}
 // she walks from the coconuts to the grill and back, unless she serves
 let turn=0;function keeper(dt,time,{serving=null}={}){const v=cook;v.torso.scale.y=1+.012*Math.sin(time*1.9);v.blink(time%3.9<.12);v.speak(0);v.ears(time,1);v.arm.rotation.copy(v.rests[0]);v.otherArm.rotation.copy(v.rests[1]);v.arm.scale.set(1,1,1);v.otherArm.scale.set(1,1,1);if(serving){serving(v);return;}
  const far=.62*Math.sin(time*.22),go=.62*.22*Math.cos(time*.22);v.g.position.set(-.18,.30+.012*Math.abs(Math.sin(time*7))*Math.min(1,Math.abs(go)*8),far);v.legs.forEach((l,i)=>l.rotation.x=.4*Math.sin(time*7+i*Math.PI)*Math.min(1,Math.abs(go)*8));v.g.rotation.y=-Math.PI/2;v.head.rotation.set(.16+.04*Math.sin(time*1.3),.2*Math.sin(time*.5),0);v.g.updateMatrixWorld(true);v.arm.rotation.x-=.9+.2*Math.sin(time*3);v.otherArm.rotation.x-=.9+.2*Math.sin(time*3+1.4);}
 function live(p,dt,time,y,near){const {v}=p,q=v.g;p.greet=Math.max(0,p.greet-dt);v.torso.scale.y=1+.012*Math.sin(time*1.8+p.seed);v.head.rotation.set(.03*Math.sin(time*.8+p.seed),.18*Math.sin(time*.45+p.seed),0);v.blink((time+p.seed)%4.1<.12);v.speak(p.greet>0?.5*Math.abs(Math.sin(time*9)):0);v.ears(time,p.seed);for(const [i,a]of [v.arm,v.otherArm].entries()){a.rotation.copy(v.rests[i]);a.scale.set(1,1,1);}v.legs.forEach(l=>l.rotation.set(0,0,0));
  if(p.way==='sit'){q.position.set(p.x,.0,p.z);v.sit(1);q.position.y=-.10;q.rotation.y=p.greet>0?p.face:p.yaw;}
  if(p.way==='walk'){const L=13,at=()=>{const k=p.u%(L*2);return -10+(k<L?k:2*L-k);};if(!p.greet){const was=at();p.u+=dt*.55;const x=at();
   // somebody in the way: she turns round
   if(near&&Math.abs(near.z-SEA.z-shoreAt(x)-.75)<1.9&&Math.abs(near.x-SEA.x-x)<1.4&&Math.abs(near.x-SEA.x-x)<Math.abs(near.x-SEA.x-was))p.u=L*2-p.u%(L*2);}const k=p.u%(L*2),x=at(),z=shoreAt(x)+.75,go=p.greet?0:1;q.position.set(x,sandAt(x,z)+.025*go*Math.abs(Math.sin(time*7)),z);q.rotation.y=p.greet>0?p.face:k<L?Math.PI/2:-Math.PI/2;v.legs.forEach((l,i)=>l.rotation.x=go*.55*Math.sin(time*7+i*Math.PI));v.arm.rotation.x=.45*go*Math.sin(time*7);v.otherArm.rotation.x=-v.arm.rotation.x;}
  if(p.way==='float'){const x=p.x+.9*Math.sin(time*.13),z=p.z+.5*Math.cos(time*.17);q.position.set(x,y(x,z)-.46,z);q.rotation.y=p.greet>0?p.face:time*.12;v.arm.rotation.z-=1.0;v.otherArm.rotation.z+=1.0;v.arm.rotation.x+=.3*Math.sin(time*3);v.otherArm.rotation.x-=.3*Math.sin(time*3);v.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(time*4+i*Math.PI));}
  if(p.greet>0){v.otherArm.rotation.set(-.3,0,2.4+.3*Math.sin(time*8));}}
 const curtain=k=>drapes.forEach(p=>{p.scale.x=mix(.18,1,k);});curtain(0);
 // Only one of the two places is ever drawn: the village and what belongs to it, or the sea.
 return {all,g,still,ring,bucket,spade,kite,line,castle,cook,hut,crabs,guests,drops,curtain,home,update};
}
