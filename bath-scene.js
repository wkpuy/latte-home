import * as T from 'three';
import {pictureOnce} from './picture.js?v=look43';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {add,lathe,pipe} from './furniture.js?v=look43';
import {slab,contactShade} from './bedroom.js?v=look43';
import {roll} from './surfaces.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
import {createSpray} from './spray.js?v=look43';
import {reachHand,before} from './character-contact.js?v=look43';
// The bathroom going dull, and Latte putting the shine back: suds where she rubs, clear water over them, and there it gleams.
export const CADDY={x:2.42,z:-3.66,anchor:{x:2.42,z:-3.0},look:{x:2.42,z:-3.66}};
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mat=(color,roughness=.5,more={})=>new T.MeshStandardMaterial({color,roughness,...more});
// Water marks: rings and runs, thickest low down and in the corners.
function stains(seed,runs){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true}),r=roll(seed);
 for(let i=0;i<90;i++){const px=r()*256,py=256*Math.pow(r(),.55),l=6+r()*26,g=x.createRadialGradient(px,py,l*.3,px,py,l);g.addColorStop(0,'rgba(122,112,78,.10)');g.addColorStop(.8,'rgba(112,101,66,.17)');g.addColorStop(1,'rgba(112,101,66,0)');x.fillStyle=g;x.fillRect(px-l,py-l,l*2,l*2);}
 if(runs)for(let i=0;i<34;i++){const px=r()*256,py=r()*150,l=40+r()*110,g=x.createLinearGradient(0,py,0,py+l);g.addColorStop(0,'rgba(120,110,80,0)');g.addColorStop(.7,'rgba(116,104,70,.24)');g.addColorStop(1,'rgba(116,104,70,0)');x.fillStyle=g;x.fillRect(px,py,1.5+r()*4,l);}
 // nothing may end in a straight edge
 x.globalCompositeOperation='destination-in';for(const [a,b,e,f]of [[0,0,256,0],[0,0,0,256]]){const g=x.createLinearGradient(a,b,e,f);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.12,'#000');g.addColorStop(.88,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);}
 const t=pictureOnce(c);t.colorSpace=T.SRGBColorSpace;return t;}
export function createBathScene(s,d,house,actor){
 const groups=house.fixtureGroups,all=new T.Group();all.name='Bathroom';house.world.add(all);
 const film=(map,more={})=>new T.MeshStandardMaterial({map,transparent:true,opacity:0,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,...more}),grime={shower:[],sink:[],toilet:[]};
 const dirt=(id,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.raycast=()=>{};o.receiveShadow=true;o.renderOrder=1;o.visible=false;groups[id].add(o);grime[id].push(o);return o;};
 dirt('shower',new T.PlaneGeometry(1.26,1.5),film(stains(3,true)),0,.88,-.616);dirt('shower',new T.PlaneGeometry(1.12,1.2),film(stains(8,false)),0,.0955,0).rotation.x=-Math.PI/2;
 const ring=(pts,seed)=>[new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),48),film(stains(seed,false),{side:T.DoubleSide})];
 dirt('sink',...ring([[.02,.016],[.05,.017],[.168,.04],[.24,.094],[.262,.13]],5),.08,.728,.05).scale.z=.82;
 dirt('toilet',...ring([[.118,.408],[.19,.503],[.212,.566]],7),0,0,.06).scale.z=1.24;dirt('toilet',new T.RingGeometry(.2,.31,48),film(stains(12,false)),0,.62,.06).rotation.x=-Math.PI/2;
 // ---- what she cleans with: a caddy by the wall, and a brush in its pot behind the toilet
 const caddy=new T.Group();caddy.position.set(CADDY.x,0,CADDY.z);caddy.userData.homeAction='caddy';all.add(caddy);house.targets.push(caddy);contactShade(caddy,.42,.34,0,0,.4);
 {const blue=mat('#8fb0bd',.45),cream=mat('#f2ece0',.4),coral=mat('#d98b73',.45),pink=mat('#e6b8b0',.6);add(caddy,slab(.30,.018,.20,.008),blue,0,.02,0);for(const q of [-1,1]){add(caddy,slab(.30,.10,.014,.006),blue,0,.065,q*.096);add(caddy,slab(.014,.10,.20,.006),blue,q*.146,.065,0);}
  add(caddy,pipe([[0,.09,-.09],[0,.22,-.075],[0,.27,0],[0,.22,.075],[0,.09,.09]],.009,24),cream);
  const b=add(caddy,lathe([[0,0],[.034,0],[.036,.01],[.034,.11],[.014,.14],[.013,.165],[0,.165]],20),cream,-.09,.03,-.02);b.castShadow=true;add(caddy,slab(.03,.028,.075,.008),coral,-.09,.205,-.005);add(caddy,slab(.032,.05,.02,.006),coral,-.09,.17,.024);
  add(caddy,lathe([[0,0],[.028,0],[.03,.01],[.028,.12],[.015,.135],[.015,.155],[0,.155]],18),mat('#a9bf97',.4),.09,.03,-.04);add(caddy,slab(.10,.05,.07,.02),pink,.08,.055,.045);bakeColours(caddy);}
 const sponge=new T.Group();all.add(sponge);add(sponge,slab(.135,.045,.09,.016),mat('#f1cf74',.95),0,0,0);add(sponge,slab(.135,.016,.09,.006),mat('#7f9f78',1),0,-.028,0);bakeColours(sponge);
 const pot=new T.Group();pot.position.set(-.44,0,-.34);groups.toilet.add(pot);add(pot,lathe([[0,.006],[.052,.006],[.055,0],[.062,.004],[.066,.14],[.058,.145],[.052,.02]],24),mat('#e9dfcd',.3),0,0,0);
 const brush=new T.Group();all.add(brush);add(brush,new T.CylinderGeometry(.011,.009,.36,14),mat('#f2ece0',.35),0,.26,0);add(brush,new T.SphereGeometry(.018,14,10),mat('#d98b73',.4),0,.445,0);
 {const r=roll(41),hair=Array.from({length:150},()=>{const a=r()*6.283,y=r()*.1,g=new T.CylinderGeometry(.0016,.0016,.042,4);g.rotateZ(Math.PI/2);g.translate(.021,0,0);g.rotateY(a);g.translate(0,.01+y,0);return g;});add(brush,mergeGeometries(hair),mat('#fbfaf6',.9),0,0,0);}bakeColours(brush);
 // ---- suds, clear water, a gleam
 const bubble=mergeGeometries(Array.from({length:16},(_,i)=>{const a=i*2.4,y=1-2*(i+.5)/16,q=Math.sqrt(1-y*y),k=.030+.012*Math.sin(i*5.3),g=new T.IcosahedronGeometry(.010+.010*Math.abs(Math.sin(i*3.7)),1);g.translate(Math.cos(a)*q*k*1.2,y*k*.7,Math.sin(a)*q*k*1.2);return g;}));
 const N=34,suds=new T.InstancedMesh(bubble,new T.MeshStandardMaterial({color:'#ffffff',roughness:.25,transparent:true,opacity:.93}),N);suds.frustumCulled=false;suds.raycast=()=>{};suds.receiveShadow=true;suds.visible=false;all.add(suds);
 const drops=createSpray(all,{count:90,size:.014,life:1.1});
 const gleam=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d',{willReadFrequently:true});x.translate(32,32);x.fillStyle='#fff6d2';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,l=i%2?5:31;x[i?'lineTo':'moveTo'](Math.cos(a)*l,Math.sin(a)*l);}x.fill();x.lineWidth=1.5;x.strokeStyle='#e9b949';x.stroke();const m=new T.SpriteMaterial({map:pictureOnce(c),transparent:true,depthWrite:false,toneMapped:false});return Array.from({length:5},()=>{const o=new T.Sprite(m);o.visible=false;o.raycast=()=>{};all.add(o);return o;});})();
 // ---- how each is done: where she stands, where she rubs, where the suds sit, where the water comes from. All in the fixture's own frame.
 const toe=(id,x,y,z)=>groups[id].localToWorld(V(x,y,z));
 const WAYS={
  // She works a little sideways on, so the thing she is rubbing stays in sight beside her.
  shower:{stand:()=>toe('shower',.24,.1,-.12),face:()=>toe('shower',-.42,0,-.50),rub:t=>[-.24+.17*Math.sin(t*.83)+.05*Math.sin(t*6),.80+.20*Math.sin(t*.47+.6)+.05*Math.cos(t*6),-.575],flat:false,gleam:[[-.4,1.2,-.55],[.2,1.45,-.55],[.35,.8,-.55],[-.1,.95,-.55],[.05,.35,-.5]],from:[0,1.93,-.05]},
  sink:{stand:()=>toe('sink',.62,0,.58),face:()=>toe('sink',.0,0,.0),rub:t=>[.08+.15*Math.cos(t*3.4)*(.8+.2*Math.sin(t*.7)),.785,.10+.11*Math.sin(t*3.4)],flat:true,gleam:[[-.1,.88,.2],[.28,.88,.1],[.08,1.06,-.12],[-.35,.76,.25],[.5,.8,.25]],from:[.08,.99,-.04]},
  toilet:{stand:()=>{const a=actorAnchor,c=toe('toilet',0,0,.16),w=a.clone().sub(c).setY(0).normalize().multiplyScalar(.70);return c.add(w);},face:()=>toe('toilet',0,0,.10),rub:t=>[.10*Math.cos(t*4.2),.50+.02*Math.sin(t*8.4),.10+.13*Math.sin(t*4.2)],flat:true,gleam:[[-.2,.70,.3],[.2,.72,.1],[0,1.08,-.3],[.24,.95,-.3],[-.1,.66,-.05]],from:[0,.60,-.12]}};
 let active=null,yaw=0;const start=V(),actorAnchor=V(),M=new T.Matrix4(),Q=new T.Quaternion(),S=V(),P=V(),spots=[];
 function parkBrush(){groups.toilet.updateWorldMatrix(true,false);brush.position.copy(pot.localToWorld(V(0,.02,0)));brush.rotation.set(.06,0,.05);}
 function reset(){active=null;sponge.visible=suds.visible=false;gleam.forEach(o=>o.visible=false);parkBrush();}
 const local=(x,y,z)=>before(d,actor,x,y,z);
 function carry(){sponge.visible=true;const p=local(-.21,.52,.33);sponge.position.copy(p);sponge.quaternion.copy(actor.quaternion);reachHand(d,actor,'R',p);}
 function begin(task){reset();active=task;start.copy(actor.position);yaw=actor.rotation.y;const k=task.id.slice(6);actorAnchor.set(task.anchor.x,0,task.anchor.z);if(!WAYS[k])return;const w=WAYS[k],r=roll(19);spots.length=0;
  for(let i=0;i<N;i++){const t=1.2+i/N*(task.duration-6),[x,y,z]=w.rub(t);spots.push({at:t,p:V(x+(r()-.5)*.09,k==='toilet'?.53+r()*.05:y+(w.flat?-.03+r()*.02:(r()-.5)*.09),z+(w.flat?(r()-.5)*.08:.01)),s:.7+r()*.7,a:r()*6});}}
 function update(task,dt){
  drops.update(dt);for(const [id,list]of Object.entries(grime)){const k=s.home.grime[id]*(active?.id==='scrub-'+id&&task===active?active.dirty??1:1);for(const o of list){o.visible=k>.05;o.material.opacity=Math.min(1,k*1.05);}}
  if(active&&active!==task)reset();
  if(task?.phase==='walking'&&task.holds==='sponge'){carry();return;}
  if(task?.phase!=='doing'||!task.id.startsWith('scrub-')){sponge.visible=false;return;}
  if(active!==task)begin(task);const t=task.duration-task.remaining,k=task.id.slice(6),w=WAYS[k];
  if(!w){d.samplePose('Idle',.2);const back=k==='back',a=back?1-ease(t,.2,.9):ease(t,.6,1.2),inBox=caddy.localToWorld(V(.05,.13,.03));sponge.visible=back?t<1.1:t>.3;const hand=inBox.lerp(local(-.21,.52,.33),a);sponge.position.copy(hand);sponge.quaternion.copy(actor.quaternion);reachHand(d,actor,'R',hand);d.bones.Head.rotation.x+=.12*(1-a);d.root.rotation.x=.14*(1-a);task.detail=back?'วางฟองน้ำเข้าที่':'หยิบฟองน้ำกับน้ำยา';return;}
  const D=task.duration,a=ease(t,0,.9),done=ease(t,D-2.1,D-1.5),rinsing=t>D-4.4&&t<D-2.1,scrubbing=t>1&&t<D-4.6;task.rinse=rinsing;
  d.samplePose('Idle',.2);const at=w.stand(),face=w.face();actor.position.lerpVectors(start,at,a);const want=Math.atan2(face.x-at.x,face.z-at.z);actor.rotation.set(0,yaw+Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw))*a,0);
  d.root.rotation.x=(k==='shower'?.03:.10)*a*(1-done);d.root.position.x=scrubbing?.012*Math.sin(t*6):0;d.model.updateWorldMatrix(true,true);
  const g=groups[k];g.updateWorldMatrix(true,false);const spot=toe(k,...w.rub(Math.min(t,D-4.6))),lift=ease(t,.5,1.1)*(1-ease(t,D-4.6,D-4.1));
  if(k==='toilet'){const hand=local(-.10+.03*Math.sin(t*4.2),.80,.35),up=ease(t,D-2.6,D-2.0),tip=spot.clone();tip.lerp(hand.clone().add(V(0,-.36,0)),1-Math.min(lift+.0,1));if(t>.35){const Y=hand.clone().sub(tip).normalize();brush.position.copy(hand).addScaledVector(Y,-.42);brush.quaternion.setFromUnitVectors(V(0,1,0),Y);reachHand(d,actor,'R',hand);}
   if(up>0){const q=pot.localToWorld(V(0,.02,0));brush.position.lerp(q,up);brush.quaternion.slerp(Q.identity(),up);}
   reachHand(d,actor,'L',local(.20,.66,.36));}
  else{sponge.visible=true;const rest=local(-.21,.55,.33),p=rest.clone().lerp(spot,lift);sponge.position.copy(p);sponge.quaternion.copy(g.getWorldQuaternion(Q));if(!w.flat)sponge.rotateX(Math.PI/2*lift);reachHand(d,actor,'R',p);
   const other=k==='shower'?local(.20,.62,.34):toe(k,.30,.75,.33);reachHand(d,actor,'L',local(.20,.62,.34).lerp(other,lift*.9));}
  // suds where she has been, washed down by the water
  const wash=ease(t,D-4.2,D-2.4);task.detail=scrubbing?{shower:'ถูกระเบื้องจนฟองฟู',sink:'ถูอ่างวน ๆ ให้ทั่ว',toilet:'ขัดในโถให้ถึงซอก'}[k]:rinsing?'ราดน้ำล้างฟอง':t>=D-2.1?'วาวแล้ว!':'เตรียมขัด';active.dirty=1-ease(t,1.5,D-3);
  suds.visible=t>1&&wash<1;if(suds.visible){spots.forEach((q,i)=>{const n=ease(t,q.at,q.at+.5)*(1-ease(wash,i/N*.55,i/N*.55+.45));P.copy(q.p);if(!w.flat)P.y-=.35*ease(wash,i/N*.4,1);g.localToWorld(P);suds.setMatrixAt(i,M.compose(P,Q.setFromAxisAngle(V(0,1,0),q.a),S.setScalar(Math.max(.0001,q.s*n))));});suds.instanceMatrix.needsUpdate=true;}
  if(rinsing)for(let i=0;i<3;i++)if(Math.random()<dt*30){const f=toe(k,...w.from);drops.one(f,k==='shower'?V((Math.random()-.5)*.7,-1.2,(Math.random()-.5)*.6-.5):V((Math.random()-.5)*.25,-.3,(Math.random()-.5)*.25),{low:toe(k,0,k==='shower'?.1:k==='sink'?.76:.46,0).y,last:1});}
  gleam.forEach((o,i)=>{const q=t-(D-2.2+i*.24),n=q>0&&q<.8?Math.sin(q/.8*Math.PI):0;o.visible=n>0;if(n){o.position.copy(toe(k,...w.gleam[i]));o.scale.setScalar(.13*n);o.material.rotation=q*.6;}});
  d.bones.Head.rotation.x+=(k==='shower'?-.05:.14)*(1-done);d.setExpression(done>.3?'Happy':'');
 }
 // She steps back from it with the sponge still in her hand, or lets go of it if she was called away.
 function leave(a,finished){suds.visible=false;gleam.forEach(o=>o.visible=false);d.root.position.x=0;if(active?.id.startsWith('scrub-')&&finished&&active.holds==='sponge'&&active.id!=='scrub-back')carry();else sponge.visible=false;if(active?.id==='scrub-toilet')parkBrush();}
 reset();return {update,reset,leave};
}
