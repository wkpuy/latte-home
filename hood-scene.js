import * as T from 'three';
import {HOOD,HOMES,PLACES,HAUNTS,SEATS,inHome} from './hood-data.js?v=look43';
import {pastime,strollTo} from './hood-state.js?v=look43';
import {slab as rounded,woodMat,contactShade} from './bedroom.js?v=look43';
import {add,cushion as pillow,lathe,pipe,leg,steel,brass,pottedPlant,picket,flagstone} from './furniture.js?v=look43';
import {surface,draw,roll} from './surfaces.js?v=look43';
import {bakeColours,bake} from './rooms.js?v=look43';
import {signBoard} from './eatery-scene.js?v=look43';
import {hire} from './staff.js?v=look43';
import {createWalker} from './walker.js?v=look43';
import {trackAt,lap} from './park-data.js?v=look43';
import {bow} from './tailor.js?v=look43';
import {sunPhase} from './weather-state.js?v=look43';
// Five small houses across the lane, open at the front, and the five who live in them.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mat=(color,roughness=.75,more={})=>new T.MeshStandardMaterial({color,roughness,...more});
const LOOK={
 yaifai:{wall:'#eedfd0',paper:['#eedfd0','#e6d0c4'],out:'#e8d3bd',roof:'#a8604c',door:'#7f9d86',floor:'#c79c6c',couch:'#b98a9c',quilt:'#c7a3b4',rug:['#b98a9c','#f6ead9','#d9b3a8'],ink:'#7a4f5e',shelf:'#b48a62'},
 phukan:{wall:'#f3ecdf',paper:['#f5efe4','#eef0e6'],out:'#f0c98a',roof:'#4f7f8f',door:'#d9764f',floor:'#d9b98a',couch:'#5f93a3',quilt:'#f0c67a',rug:['#e2a24f','#fff6e4','#5f93a3'],ink:'#2f5f70',shelf:'#d0aa80'},
 keng:{wall:'#dcebf1',paper:['#dcebf1','#cfe2ec'],out:'#a9cbdc',roof:'#c8513f',door:'#f0b93f',floor:'#d2a877',couch:'#e07a5c',quilt:'#6d9fc4',rug:['#e07a5c','#fff3d6','#6d9fc4'],ink:'#b0402f',shelf:'#e6c99a'},
 rin:{wall:'#e6e2f0',paper:['#e8e4f1','#ddd7ea'],out:'#d3cbe4',roof:'#5d5f86',door:'#e7a9b9',floor:'#b98a62',couch:'#8a86b8',quilt:'#e7b7c4',rug:['#8a86b8','#fbf5e8','#e7b7c4'],ink:'#4d4f7c',shelf:'#a77b5a'},
 don:{wall:'#e3e7d2',paper:['#e4e8d4','#d8dfc3'],out:'#c9d0a8',roof:'#7a5a44',door:'#6f8a4c',floor:'#b48658',couch:'#8f7a54',quilt:'#8fa66a',rug:['#8fa66a','#f3ead0','#b98a55'],ink:'#4f6330',shelf:'#8b6446'}};
const EAVES=1.72,PEAK=2.78;
// Seen from across the garden, so with fewer corners than her own things.
const slab=(w,h,d,r=.03,steps=1)=>rounded(w,h,d,r,r>.035?2:steps),cushion=(w,h,d,more)=>pillow(w,h,d,{...more,fine:.5});
export function createHood(house){
 const {world,targets,floors,garden}=house,all=new T.Group();all.name='Hood';world.add(all);
 const cream=mat('#fbf5e8',.6),gold=brass(),chrome=steel(),glass=mat('#d3e4e8',.1,{emissive:'#ffd08a',emissiveIntensity:0}),bulb=mat('#fff3cf',.5,{emissive:'#ffce7a',emissiveIntensity:0}),paints=new Map(),paint=(c,k=.75)=>{const id=c+k;if(!paints.has(id))paints.set(id,mat(c,k));return paints.get(id);};
 const white=surface('paint','#efe9dc',{axis:'y'}),stone=surface('stone','#b9ae9d',{scale:1.3,bump:1.6}),footing=surface('stone','#a99d8c');
 garden.bare.push((x,z)=>z<HOOD.z+HOOD.deep+.2&&z>HOOD.z-HOOD.deep-.3&&HOMES.some(h=>Math.abs(x-h.x)<HOOD.half+.15),(x,z)=>z<-12.3&&z>-14.5&&HOMES.some(h=>Math.abs(x-h.x-HOOD.door)<.34));
 const homes={},pickets=[],r=roll(733);
 for(const h of HOMES){
  const k=LOOK[h.id],g=new T.Group(),still=new T.Group(),W=HOOD.half*2,D=HOOD.deep;g.position.set(h.x,0,HOOD.z);all.add(g);g.add(still);const wood=paint(k.shelf,.6),out=mat(k.out,.9);
  // ---- floor, walls, gable
  add(still,slab(W+.18,.2,D*2+.18,.03),footing,0,-.088,0);contactShade(world,W+.7,D*2+.7,h.x,HOOD.z,.45,-.0525);
  const floor=add(all,new T.PlaneGeometry(W-.06,D*2),mat(k.floor,.55,{map:draw('hood-floor',512,512,(c,w,H)=>{const q=roll(41);for(let j=0;j<12;j++){const b=H/12;let x=-q()*w*.4;while(x<w){const l=w*(.28+q()*.3),v=232+q()*23|0;c.fillStyle=`rgb(${v},${v-3},${v-9})`;c.fillRect(x,j*b,l,b);c.fillStyle='rgba(70,45,20,.30)';c.fillRect(x,j*b,2,b);x+=l;}c.fillStyle='rgba(70,45,20,.26)';c.fillRect(0,j*b,w,2);}})}),h.x,.021,HOOD.z);floor.rotation.x=-Math.PI/2;floor.castShadow=false;floors.push(floor);
  const paper=draw('hood-paper-'+h.id,128,128,(c,w)=>{c.fillStyle=k.paper[0];c.fillRect(0,0,w,w);c.fillStyle=k.paper[1];if(h.id==='phukan')return;if(h.id==='keng'){for(const [x,y]of [[32,32],[96,96]])for(let i=0;i<5;i++){const a=i*1.257-1.57;c.beginPath();c.arc(x+Math.cos(a)*6,y+Math.sin(a)*6,5,0,7);c.fill();}}else if(h.id==='don'){for(const [x,y]of [[32,40],[96,104]]){c.beginPath();c.ellipse(x-8,y,5,13,-.6,0,7);c.ellipse(x+8,y,5,13,.6,0,7);c.fill();}}else for(let i=0;i<4;i++)c.fillRect(i*32,0,h.id==='rin'?5:15,w);});
  {const s=new T.Shape();s.moveTo(-HOOD.half,0);s.lineTo(HOOD.half,0);s.lineTo(HOOD.half,EAVES);s.lineTo(0,PEAK);s.lineTo(-HOOD.half,EAVES);s.closePath();const back=new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:false});add(still,back,out,0,0,-D-.1);const inner=new T.ShapeGeometry(s),iv=inner.attributes.uv;for(let i=0;i<iv.count;i++)iv.setXY(i,iv.getX(i)*1.4,iv.getY(i)*1.4);add(g,inner,mat('#ffffff',.92,{map:paper}),0,0,-D+.004).castShadow=false;
   // the side walls come down in a curve from the back, so that one looks in over them
   const side=new T.Shape();side.moveTo(-D,0);side.lineTo(-D,EAVES);side.bezierCurveTo(-D+.5,EAVES-.04,-D+.65,.46,-D+1.35,.44);side.lineTo(D,.44);side.lineTo(D,0);side.closePath();for(const e of [-1,1]){const o=add(still,new T.ExtrudeGeometry(side,{depth:.09,bevelEnabled:false}),out,e*HOOD.half-(e>0?.045:-.045)+.045*0,0,0);o.rotation.y=-Math.PI/2;o.position.x+=.045;add(still,pipe([[e*HOOD.half,EAVES,-D],[e*HOOD.half,EAVES-.06,-D+.27],[e*HOOD.half,EAVES*.62,-D+.62],[e*HOOD.half,.52,-D+1.0],[e*HOOD.half,.455,-D+1.4],[e*HOOD.half,.455,D]],.055,40),cream);}}
  add(still,slab(W-.05,.13,.03,.01),cream,0,.085,-D+.02);
  // the roof reaches a little way over the back of the room
  {const run=Math.hypot(HOOD.half+.25,PEAK-EAVES+.11),a=Math.atan2(PEAK-EAVES,HOOD.half),tiles=surface('roof',k.roof,{scale:1.15});for(const e of [-1,1]){const o=new T.Group();o.position.set(0,PEAK+.05,-D+.02);o.rotation.z=-e*a;still.add(o);add(o,slab(run,.09,.86,.02),tiles,e*run/2,.02,0);add(o,slab(run,.13,.05,.014),cream,e*run/2,-.005,.44);}add(still,slab(.2,.1,.92,.03),tiles,0,PEAK+.12,-D+.02);
   add(still,new T.BoxGeometry(.36,.95,.36),surface('brick','#b98a72'),1.25,PEAK-.05,-D-.05);add(still,slab(.46,.09,.46,.02),footing,1.25,PEAK+.45,-D-.05);}
  // ---- the front: a low wall, and a door that stands in its frame
  for(const [a,b]of [[-HOOD.half,HOOD.door-.47],[HOOD.door+.47,HOOD.half]]){add(still,new T.BoxGeometry(b-a,.36,.1),out,(a+b)/2,.18,D);add(still,slab(b-a+.04,.06,.16,.02),cream,(a+b)/2,.38,D);}
  for(const e of [-1,1])add(still,slab(.075,1.5,.14,.018),cream,HOOD.door+e*.47,.75,D);add(still,slab(1.12,.1,.2,.02),cream,HOOD.door,1.5,D);add(still,slab(1.06,.06,.42,.02),footing,HOOD.door,-.02,D+.24);
  add(still,slab(1.06,.25,.05,.02),cream,HOOD.door,1.675,D+.02);add(g,new T.PlaneGeometry(1.02,.22),signBoard(h.name,h.icon,k.ink,'#fffaf0'),HOOD.door,1.675,D+.048).castShadow=false;
  const door=new T.Group();door.position.set(HOOD.door-.43,0,D);door.userData.moves=true;g.add(door);{const leaf=paint(k.door,.55);add(door,slab(.86,1.42,.05,.02),leaf,.43,.73,0);for(const y of [.36,.0])if(y)add(door,slab(.62,.42,.062,.02),paint(new T.Color(k.door).multiplyScalar(.86).getStyle(),.55),.43,y,0);add(door,new T.TorusGeometry(.17,.028,10,34),cream,.43,1.05,.0).scale.z=1.6;const eye=add(door,new T.CircleGeometry(.165,30),glass,.43,1.05,.032);eye.castShadow=false;for(const z of [-.05,.05])add(door,new T.SphereGeometry(.028,14,10),gold,.77,.68,z);bakeColours(door);}
  // ---- a window over the couch, and curtains in the colour of the quilt
  const pane=(x,y,w,H)=>{const o=add(g,new T.PlaneGeometry(w,H),glass,x,y,-D+.022);o.castShadow=false;for(const e of [-1,1]){add(still,slab(.06,H+.1,.05,.012),cream,x+e*w/2,y,-D+.03);const c=add(still,lathe([[.055,-H*.56],[.075,-H*.4],[.05,-H*.05],[.085,H*.5],[.08,H*.58]],14),paint(k.quilt,.95),x+e*(w/2+.09),y,-D+.075);c.scale.z=.42;}for(const e of [-1,0,1])add(still,slab(w+.08,.05,.05,.012),cream,x,y+e*H/2,-D+.03);add(still,slab(.04,H,.04,.01),cream,x,y,-D+.03);const rod=add(still,leg(w+.52,.012,.012),gold,x,y+H*.6,-D+.09);rod.rotation.z=Math.PI/2;};pane(.28,1.36,.86,.60);
  // ---- the bed, whose quilt lies over whoever is in it
  const bed=new T.Group();bed.position.set(-1.82,0,-1.06);still.add(bed);add(bed,slab(.96,.18,1.78,.04),wood,0,.24,0);add(bed,slab(.90,.17,1.70,.07),paint('#fff8ea',.95),0,.40,.0);for(const e of [-1,1])add(bed,leg(.17,.035,.025),wood,e*.4,.08,.8);{const o=add(bed,slab(.98,.86,.07,.03),wood,0,.43,-.90);const c=add(bed,new T.CylinderGeometry(.49,.49,.07,40,1,false,-Math.PI/2,Math.PI),wood,0,.84,-.90);c.rotation.x=Math.PI/2;c.rotation.order='YXZ';c.scale.z=.45;add(bed,slab(.98,.36,.06,.03),wood,0,.24,.89);}
  add(bed,cushion(.66,.18,.38,{puff:.55,seed:h.x*3+31}),paint('#fffdf6',.95),0,.54,-.58);contactShade(g,1.35,2.1,-1.82,-1.02,.45);
  const quilt=new T.Group();quilt.position.set(-1.82,.48,-.70);quilt.userData.moves=true;g.add(quilt);{const o=add(quilt,cushion(1.0,.17,1.24,{puff:.4,seed:7}),paint(k.quilt,.95),0,.02,0);add(quilt,slab(1.0,.07,.18,.03),paint('#fffaf0',.95),0,.075,-.56);for(let i=0;i<3;i++)for(let j=0;j<4;j++)if((i+j)%2)add(quilt,slab(.27,.03,.25,.014),paint(k.rug[(i+j)%4>1?1:2],.95),-.31+i*.31,.095,-.30+j*.28);quilt.traverse(o=>{if(o!==quilt)o.position.z+=.03;});bakeColours(quilt);}
  // ---- the couch, for two
  const couch=new T.Group();couch.position.set(.28,0,-1.38);still.add(couch);{const c=paint(k.couch,.98),c2=paint(new T.Color(k.couch).lerp(new T.Color('#ffffff'),.12).getStyle(),.98);add(couch,slab(1.92,.2,.76,.045),c,0,.25,0);add(couch,slab(1.88,.62,.18,.08,4),c,0,.58,-.33);for(const e of [-1,1]){add(couch,slab(.17,.40,.80,.05),c,e*.94,.39,0);add(couch,new T.CapsuleGeometry(.10,.60,8,20),c,e*.95,.62,0).rotation.x=Math.PI/2;add(couch,cushion(.84,.19,.68,{puff:.42,seed:4+e}),c2,e*.43,.44,.05);add(couch,cushion(.82,.22,.42,{puff:.6,seed:9+e}),c2,e*.42,.70,-.19).rotation.x=Math.PI/2-.2;for(const z of [-.28,.3])add(couch,leg(.16,.032,.022),wood,e*.84,.08,z);}
   add(couch,cushion(.33,.15,.33,{puff:.86,seed:21}),paint(k.rug[0],1),.70,.70,.0).rotation.set(Math.PI/2-.42,0,.2);}contactShade(g,2.4,1.2,.28,-1.36,.5);
  // ---- the kitchen corner
  const cook=new T.Group();cook.position.set(1.86,0,-1.64);still.add(cook);{add(cook,slab(.86,.70,.56,.02),paint('#fbf4e6',.6),0,.37,0);add(cook,slab(.92,.05,.62,.016),wood,0,.745,0);for(const e of [-1,1]){add(cook,slab(.38,.50,.02,.01),paint(k.door,.6),e*.205,.36,.285);add(cook,new T.SphereGeometry(.018,10,8),gold,e*.05,.5,.30);}add(cook,new T.CylinderGeometry(.13,.13,.012,30),paint('#3a3b3e',.4),-.2,.775,.02);
   add(cook,lathe([[0,0],[.095,0],[.11,.04],[.10,.12],[.05,.155],[0,.16]],26),paint(k.couch,.3),-.2,.782,.02);add(cook,new T.SphereGeometry(.018,10,8),gold,-.2,.955,.02);add(cook,pipe([[-.11,.83,.02],[-.04,.87,.02],[-.01,.92,.02]],.013,10),paint(k.couch,.3));add(cook,pipe([[-.28,.90,.02],[-.25,1.0,.02],[-.15,1.0,.02],[-.12,.90,.02]],.009,14),chrome);
   for(const [x,c,H]of [[.12,'#fffdf6',.09],[.24,k.quilt,.09],[.34,k.rug[2],.13]])add(cook,lathe([[0,0],[.04,0],[.045,H],[.038,H],[.034,.012],[0,.012]],18),paint(c,.3),x,.77,.06);
   add(cook,slab(.90,.03,.20,.01),wood,0,1.22,-.25);for(let i=0;i<5;i++)add(cook,lathe([[0,0],[.05,0],[.055,.10],[.04,.115],[.04,.13],[0,.135]],18),paint([k.couch,'#fffaf0',k.rug[2],k.quilt,'#e6c98f'][i],.4),-.34+i*.17,1.236,-.25);contactShade(g,1.2,.95,1.86,-1.62,.45);}
  // ---- a rug, a standing lamp, a few pictures
  k.rug.forEach((c,i)=>{const o=add(still,new T.CylinderGeometry(.86-i*.19,.86-i*.19,.012,48),paint(c,1),-.05,.026+i*.004,.18);o.scale.z=.72;o.castShadow=false;});
  add(still,lathe([[0,0],[.12,0],[.125,.015],[.02,.03],[0,.03]],24),gold,-.98,.02,-1.66);add(still,leg(1.18,.012,.012),gold,-.98,.62,-1.66);{const s=add(g,lathe([[.085,.20],[.15,0]],28),bulb,-.98,1.14,-1.66);s.material.side=T.DoubleSide;s.castShadow=false;}
  const frame=(x,y,w,H,c,art)=>{add(still,slab(w,H,.035,.01),paint(c,.6),x,y,-D+.03);art(x,y,-D+.052);};
  const things=FURNISH[h.id]({g,still,wood,k,paint,cream,gold,chrome,frame,D,targets,world:all,h});
  // ---- the garden: a fence with a gap, stones to the door, a box for letters, something of their own
  const line=(x0,x1,z,turn=0)=>{for(let u=x0+.08;u<x1-.03;u+=.17)pickets.push(turn?[h.x+z,HOOD.z+u,1]:[h.x+u,HOOD.z+z,0]);const w=x1-x0;for(const y of [.10,.32])add(all,turn?slab(.03,.05,w,.01):slab(w,.05,.03,.01),white,turn?h.x+z-.03:h.x+(x0+x1)/2,y-.02,turn?HOOD.z+(x0+x1)/2:HOOD.z+z-.03);};
  line(-2.62,HOOD.door-.47,HOOD.fence);line(HOOD.door+.47,2.62,HOOD.fence);line(D,HOOD.fence,2.625,1);if(h===HOMES[0])line(D,HOOD.fence,-2.625,1);
  for(const e of [-1,1]){add(all,slab(.09,.66,.09,.018),white,h.x+HOOD.door+e*.47,.18,HOOD.z+HOOD.fence);add(all,new T.SphereGeometry(.06,14,10),white,h.x+HOOD.door+e*.47,.54,HOOD.z+HOOD.fence);}
  for(let i=0;i<4;i++){const o=add(all,flagstone(.30+.03*Math.sin(i*2.1+h.x),.19,i+Math.round(h.x+9)),stone,h.x+HOOD.door+.05*Math.sin(i*2+h.x),-.062,HOOD.z+2.62+i*.47);o.rotation.y=.2*Math.sin(i*3+h.x);}
  const post=new T.Group();post.position.set(h.x+HOOD.door+.80,-.05,HOOD.z+HOOD.fence+.14);all.add(post);add(post,slab(.05,.62,.05,.012),cream,0,.31,0);{const b=add(post,new T.CapsuleGeometry(.075,.16,6,18),paint(k.door,.4),0,.67,0);b.rotation.x=Math.PI/2;b.scale.y=1;add(post,slab(.012,.10,.03,.004),paint('#d8503f',.5),.085,.74,-.03);}bakeColours(post);
  const flower=[['#e58f9a','#f7d0d8'],['#f2b04a','#e2734a'],['#e2584a','#f6d24a'],['#b9a2de','#f3e6fb'],['#fff6e6','#f2c65f']][HOMES.indexOf(h)];for(let i=0;i<34;i++){const front=i%2,x=front?h.x-.75+r()*3.2:h.x-.75+r()*3.0,z=front?HOOD.z+HOOD.fence-.16-r()*.16:HOOD.z+D+.18+r()*.2;garden.flowers.push({x,z,color:flower[i%4>1?1:0],size:.9+r()*.35});}
  garden.bushes.push({x:h.x-2.25,y:-.06,z:HOOD.z+D+.35,r:.27},{x:h.x+2.2,y:-.06,z:HOOD.z+D+.32,r:.24});
  g.userData.homeAction='hood-'+h.id;targets.push(g);bakeColours(still);bake(still);
  homes[h.id]={h,g,door,quilt,things,open:0};
 }
 {const n=pickets.length,o=new T.InstancedMesh(picket(),white,n),m=new T.Matrix4(),q=new T.Quaternion(),Y=V(0,1,0);pickets.forEach(([x,z,t],i)=>o.setMatrixAt(i,m.compose(V(x,-.02,z),q.setFromAxisAngle(Y,t*Math.PI/2),V(1,.88+.03*Math.sin(i*3.7),1))));o.castShadow=o.receiveShadow=true;o.raycast=()=>{};o.computeBoundingSphere();all.add(o);}
 bake(all);
 // ---- who lives there
 const cups=k=>{const g=new T.Group();add(g,lathe([[0,0],[.042,0],[.05,.012],[.052,.095],[.046,.095],[.043,.018],[0,.016]],24),mat(k,.3));add(g,new T.TorusGeometry(.028,.008,8,18),mat(k,.3)).position.set(.06,.05,0);const t=add(g,new T.CircleGeometry(.045,20),mat('#8a5b38',.4));t.rotation.x=-Math.PI/2;t.position.y=.084;g.visible=false;world.add(g);return g;};
 const folk=HOMES.map((h,i)=>{const at=inHome(h,HAUNTS.stand),v=hire(h.id,all,[at.x,at.z,0]);if(h.id==='keng')v.g.scale.setScalar(.84);v.g.traverse(o=>{if(!o.isMesh)return;o.geometry.computeBoundingSphere();const q=o.getWorldScale(V());if(o.geometry.boundingSphere.radius*Math.max(q.x,q.y,q.z)<.08)o.castShadow=false;});wear[h.id]?.(v);v.g.name='Neighbour-'+h.id;v.g.userData.homeAction='hood-'+h.id;targets.push(v.g);const w=createWalker(v,h.id==='yaifai'?1.05:h.id==='keng'?1.9:1.45);return {h,i,w,v,cup:cups(LOOK[h.id].couch),what:'',to:null,away:0};});
 // By lamplight everything in there is a little brighter, the couch and those on it too: see shop-light.js.
 const lamplit=new Map();all.traverse(o=>{const m=o.material;if(!o.isMesh||o.isInstancedMesh||!m?.isMeshStandardMaterial||m.map||m.transparent||m.emissive.getHex()||!m.vertexColors&&!m.isMeshPhysicalMaterial)return;if(!lamplit.has(m)){const c=m.clone();c.userData={...c.userData,lit:true};if(m.vertexColors)c.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;');};if(m.vertexColors)c.customProgramCacheKey=()=>'lamplit';lamplit.set(m,c);}o.material=lamplit.get(m);});
 const byId=id=>folk.find(f=>f.h.id===id),same=(a,b)=>a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<.02,P=V();
 // Sent somewhere; does nothing when that is where they are going already.
 function send(f,to,pace){if(same(f.to,to))return;f.up=0;const p=f.v.g.position,h=f.h;if(f.down){p.set(f.down.x,.02,f.down.z);f.down=null;f.v.g.rotation.set(0,f.v.g.rotation.y,0);}f.to={...to};f.w.go(to);void pace;void h;}
 const sitting=(f,x,k,dt)=>{const g=f.v.g,h=f.h;f.down??={x:g.position.x,z:g.position.z};const a=ease(k,0,1);g.position.set(T.MathUtils.lerp(f.down.x,h.x+x,a),.02+.27*a+.06*Math.sin(Math.PI*a),T.MathUtils.lerp(f.down.z,HOOD.z+SEATS.z,a));const y=g.rotation.y;g.rotation.y=y+Math.atan2(Math.sin(-y),Math.cos(-y))*(1-Math.exp(-dt*6));f.v.sit(a);};
 const rise=f=>{if(!f.down)return;f.v.g.position.set(f.down.x,.02,f.down.z);f.v.g.rotation.x=0;f.down=null;};
 // An ordinary moment of an ordinary day.
 function ownTime(f,s,dt,time){
  const {w,v,h,i}=f,g=v.g,what=pastime(h.id,s.minute,s.day),lane=1+i%2,to=what==='park'?trackAt(4+i*8,lane):what==='stroll'?strollTo(h.id,s.minute):inHome(h,HAUNTS[what]);
  if(!f.to){f.to=to;g.position.set(to.x,.02,to.z);w.stop();}
  if(what!==f.what){f.up=0;f.lap=null;rise(f);}f.what=what;send(f,to);if(w.step(dt,time)){f.up=0;return;}
  f.up=Math.min(1,(f.up??0)+dt*.9);const t=time+i*5.3,k=ease(f.up,0,1);
  if(what==='sleep'){f.down??={x:g.position.x,z:g.position.z};g.rotation.set(-Math.PI/2*k,0,0);g.position.set(T.MathUtils.lerp(f.down.x,h.x-1.82,k),.02+.70*k,T.MathUtils.lerp(f.down.z,HOOD.z-.80,k));v.blink(true);if(h.id==='rin')v.head.children.forEach(o=>{if(o.name==='Ear')o.rotation.x=1.25*k;});v.torso.scale.y=1+.018*Math.sin(t*1.1);return;}
  // Their rounds: each joins in where the others leave room, so nobody runs into anybody.
  if(what==='park'){const pace=1.9,round=lap(lane),now=(time*pace%round+round)%round;if(f.lap===null&&Math.min(now,round-now)<pace*dt*1.6)f.lap=true;if(!f.lap){w.face(g.position.x+4,g.position.z,dt);v.torso.rotation.z=.16*Math.sin(t*1.6);w.swing(0,-.4);w.swing(1,-.4);return;}
   const p=trackAt(4+i*8+time*pace,lane);g.position.x=p.x;g.position.z=p.z;g.rotation.y=p.yaw;w.legs(t*1.15);w.swing(0,.8*Math.sin(t*1.15*9+Math.PI));w.swing(1,.8*Math.sin(t*1.15*9));v.torso.rotation.x=.08;return;}
  if(what==='sit'){sitting(f,SEATS.alone,k,dt);if(h.id==='yaifai')knit(f,t,k);else{f.cup.visible=k>.9;const sip=ease(Math.sin(t*.5),.75,.95);hold(f,sip);}v.head.rotation.y=.25*Math.sin(t*.35);return;}
  if(what==='own'){w.face(h.x+1.16,HOOD.z+2,dt);busy(f,t,k);return;}
  if(what==='kitchen'){w.face(h.x+1.8,HOOD.z-1.7,dt);g.updateMatrixWorld(true);w.reach(0,P.set(h.x+1.66+.05*Math.sin(t*3),.86,HOOD.z-1.46+.04*Math.cos(t*3)),k);v.head.rotation.x=.12;return;}
  if(what==='garden'){w.face(h.x+.55+.4*Math.sin(t*.12),HOOD.z+5,dt,3);g.updateMatrixWorld(true);v.torso.rotation.x=.18*k;w.reach(0,g.localToWorld(P.set(-.12,.30+.08*Math.abs(Math.sin(t*2.2)),.40)),k);w.reach(1,g.localToWorld(P.set(.14,.32+.08*Math.abs(Math.cos(t*2.2)),.38)),k);return;}
  w.face(g.position.x+Math.sin(t*.13),HOOD.z+9,dt,2);v.head.rotation.y=.3*Math.sin(t*.4);}
 const hold=(f,sip,k=1)=>{const g=f.v.g;g.updateMatrixWorld(true);const c=g.localToWorld(P.set(0,.55+.10*sip,.32-.03*sip)).clone();f.cup.position.copy(c);f.cup.rotation.set(-.5*sip,g.rotation.y,0,'YXZ');for(const e of [0,1])f.w.reach(e,g.localToWorld(P.set(e?.055:-.055,.60+.10*sip,.31-.03*sip)),k);f.v.head.rotation.x-=.06*sip;};
 const knit=(f,t,k)=>{const g=f.v.g;g.updateMatrixWorld(true);for(const e of [0,1])f.w.reach(e,g.localToWorld(P.set((e?1:-1)*(.07+.015*Math.sin(t*6+e)),.55+.02*Math.sin(t*6+e*3),.33)),k);f.v.head.rotation.x=.14*k;};
 // At the thing they like best: what their hands do there.
 function busy(f,t,k=1){const g=f.v.g,id=f.h.id,to=[[-.14,0],[.14,0]];g.updateMatrixWorld(true);
  if(id==='yaifai')to.forEach((p,e)=>{p[0]+=.03*Math.sin(t*6+e*2);p[1]=.03*Math.sin(t*6+e*3);});
  else if(id==='phukan'){to[0][0]=-.10+.12*Math.sin(t*1.7);to[0][1]=.05*Math.sin(t*2.9);}
  else if(id==='rin')to.forEach((p,e)=>{p[0]+=.07*Math.sin(t*(e?1.3:1.7));p[1]=.035*Math.abs(Math.sin(t*(e?5:4)+e));});
  else if(id==='don')to.forEach((p,e)=>{p[0]*=.7;p[1]=.04*Math.sin(t*2+e);});
  else to.forEach((p,e)=>{p[1]=.12+.10*Math.sin(t*7+e*3);});
  to.forEach(([x,y],e)=>f.w.reach(e,g.localToWorld(P.set(x,.66+y,.42)),k));f.v.torso.rotation.x=.10*k;f.v.head.rotation.x=.10*k+.03*Math.sin(t*1.4);}
 // ---- as a guest in her house, the way the two from town are: see visit-play.js
 function guestPose(f,how,dt,time){const {v,w}=f,g=v.g,k=how.k,spot=f.to;how.then?.(v,false);if(k<=0){f.cup.visible=false;if(how.cup)how.cup.visible=false;return;}let yaw=g.rotation.y;
  if(how.at){g.position.set(T.MathUtils.lerp(spot.x,how.at.x,k),.02+how.at.y*k,T.MathUtils.lerp(spot.z,how.at.z,k));yaw=how.at.yaw;}else if(how.face)yaw=Math.atan2(how.face.x-spot.x,how.face.z-spot.z);
  g.rotation.y+=Math.atan2(Math.sin(yaw-g.rotation.y),Math.cos(yaw-g.rotation.y))*k;v.sit(how.sit);v.head.rotation.y=(how.turn??0)*k;if(how.wave)w.wave(time,how.wave);w.talk(time,!!how.talk);how.then?.(v,true);
  if(how.cup){const on=how.cupOn;how.cup.visible=on>.05;how.cup.scale.setScalar(Math.max(.05,on));if(on>.05){g.updateMatrixWorld(true);how.cup.position.copy(g.localToWorld(P.set(0,.55+.10*how.sip,.32)));how.cup.rotation.set(-.5*how.sip,g.rotation.y,0,'YXZ');for(const e of [0,1])w.reach(e,g.localToWorld(P.set(e?.055:-.055,.60+.10*how.sip,.31)),on);}}}
 let clock=0,lit=0,gone=false;
 function update(s,dt,time){clock=time;if(dt<=0)return;
  for(const f of folk){const {w,v,h}=f,p=v.g.position;w.rest(time,f.i*1.3);v.sit(0);f.cup.visible=false;
   if(f.call&&time>f.call.until&&!f.how){f.call=null;f.to=null;f.w.go(inHome(h,HAUNTS.stand));f.to=inHome(h,HAUNTS.stand);f.what='back';}
   if(f.call){rise(f);if(!w.step(dt,time)&&f.how)guestPose(f,f.how,dt,time);}
   else if(f.host)f.host(f,dt,time);else ownTime(f,s,dt,time);
   v.g.visible=!(f.call&&f.how?.hide)&&!gone;}
  for(const id in homes){const o=homes[id],x=o.h.x+HOOD.door,z=HOOD.z+HOOD.deep,near=folk.some(f=>Math.hypot(f.v.g.position.x-x,f.v.g.position.z-z)<1.15)||o.held;o.open=T.MathUtils.damp(o.open,near?1:0,5,dt);o.door.rotation.y=1.9*o.open;const f=byId(id),k=f.what==='sleep'&&!f.call&&!f.host?ease(f.up??0,.3,1):0;o.quilt.position.y=.48+.21*k;o.quilt.scale.set(1,1+1.7*k,1);o.things.update?.(dt,time,o.playing||f.what==='own'&&!w0(f));o.playing=false;}
  const night=1-sunPhase(s.minute,s.day).daylight,want=night*(s.minute<1310&&s.minute>330?1:.12);lit=Math.abs(want-lit)<.004?want:T.MathUtils.damp(lit,want,2.5,dt);bulb.emissiveIntensity=lit*1.5;glass.emissiveIntensity=lit*.35;}
 const w0=f=>f.w.walking;
 const api={away(on){gone=on;},homes,folk,byId,update,sitting,rise,busy,knit,hold,send,has:id=>!!byId(id),
  // the same few words the town uses for its own two
  invite(id,point,seconds=120){const f=byId(id);if(!f)return false;rise(f);f.call={point:{...point},until:clock+seconds};f.to=null;send(f,point);return f.w.walking||same(f.v.g.position,point);},
  settled(id){const f=byId(id);return !!f?.call&&!f.w.walking&&same(f.to,f.call.point);},
  guest(id,how){const f=byId(id);if(!f)return;if(!how&&f.how?.at)f.v.g.position.set(f.to.x,.02,f.to.z);f.how=how;},
  dismiss(id){const f=byId(id);if(f?.call){f.call=null;f.how=null;f.what='back';f.to=null;send(f,inHome(f.h,HAUNTS.stand));}},
  position(id){const p=byId(id)?.v.g.position;return p?{x:p.x,z:p.z}:null;}};
 return api;
}
// What they have on that is theirs alone
const wear={
 yaifai(v){const m=mat('#6d5a4a',.4),g=new T.Group();for(const e of [-1,1]){const o=add(g,new T.TorusGeometry(.066,.0075,8,28),m,e*.135,.29,.305);o.rotation.y=e*.36;}add(g,slab(.09,.010,.010,.004),m,0,.30,.332);v.head.add(g);const bun=add(v.head,new T.SphereGeometry(.10,20,14),mat('#efe8e0',.95),0,.63,-.10);bun.scale.y=.85;const shawl=add(v.torso,lathe([[.275,.20],[.285,.23],[.25,.34],[.17,.46],[.15,.47]],40),mat('#e9d8b8',1,{side:T.DoubleSide}));shawl.scale.z=.92;},
 phukan(v){const m=mat('#d9764f',.95),b=add(v.head,new T.SphereGeometry(1,28,16),m,.05,.70,-.02);b.scale.set(.22,.07,.21);b.rotation.z=-.22;add(v.head,new T.SphereGeometry(.02,10,8),m,.07,.775,-.02);},
 rin(v){const b=bow(.16,mat('#f0b93f',.8,{side:T.DoubleSide}));b.position.set(.16,.60,.10);b.rotation.set(-.3,.2,-.35);v.head.add(b);},
 don(v){const g=new T.Group(),m=mat('#cfae6a',.95,{side:T.DoubleSide});add(g,lathe([[0,.15],[.10,.14],[.16,.06],[.17,0],[.31,-.03],[.32,-.045],[.17,-.015],[0,0]],34),m);add(g,new T.TorusGeometry(.168,.015,8,30),mat('#6f8a4c',.9),0,.02,0).rotation.x=Math.PI/2;g.position.set(0,.53,-.01);g.rotation.x=-.10;v.head.add(g);}
};
// The one thing each of them has that nobody else has. It stands at the front of the room, between them and us, and low.
const X=1.14,Z=1.10;
const table=(still,wood,x=X,z=Z,w=1.30,d=.72,h=.52)=>{add(still,slab(w,.05,d,.02),wood,x,h-.025,z);for(const a of [-1,1])for(const b of [-1,1])add(still,leg(h-.05,.03,.02),wood,x+a*(w/2-.09),(h-.05)/2,z+b*(d/2-.09));contactShade(still.parent,w+.4,d+.4,x,z,.42);};
const FURNISH={
 yaifai({g,still,wood,paint,gold,frame,D}){table(still,wood);const wool=['#d98a94','#8fb0a6','#e8c06a','#a98bb0','#f3e6d6'];
  const ball=(x,y,z,c,q=.075)=>{add(still,new T.SphereGeometry(q,18,14),paint(c,1),x,y,z);for(let i=0;i<3;i++){const o=add(still,new T.TorusGeometry(q*.98,.006,6,26),paint(new T.Color(c).multiplyScalar(.86).getStyle(),1),x,y,z);o.rotation.set(i*1.1,i*.7,i);o.castShadow=false;}};
  add(still,lathe([[0,0],[.17,0],[.21,.13],[.225,.14],[.21,.15],[.16,.02],[0,.02]],30),paint('#c39a63',.9),X+.36,.52,Z+.02);[[.27,.62,-.04,0],[.42,.63,.0,1],[.36,.64,.10,2],[.35,.70,.02,4]].forEach(([x,y,z,c])=>ball(X+x,y,Z+z,wool[c]));ball(X-.48,.585,Z+.18,wool[3],.065);
  // a scarf that is on its way, on two needles
  const s=new T.PlaneGeometry(.17,.66,4,24),p=s.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)+.33;p.setXYZ(i,p.getX(i)+.03*Math.sin(v*9),.004+.012*Math.abs(Math.sin(v*14)),v-.30);}s.computeVertexNormals();const cl=add(g,s,mat('#ffffff',1,{side:T.DoubleSide,map:draw('hood-scarf',32,128,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=['#d98a94','#f3e6d6'][i%2];c.fillRect(0,i*h/8,w,h/8);}})}),X-.14,.528,Z+.02);cl.rotation.y=.35;for(const e of [-1,1]){const n=add(still,leg(.30,.006,.006),paint('#f1dfbf',.5),X-.22+e*.03,.56,Z-.26);n.rotation.set(0,.3*e,Math.PI/2-.2*e);}
  // more of it on a shelf, and somebody's portrait
  add(still,slab(.80,.03,.20,.01),wood,-1.72,1.40,-D+.12);wool.forEach((c,i)=>ball(-2.02+i*.15,1.49,-D+.13,c,.065));frame(-1.0,1.52,.30,.36,'#b48a62',(x,y,z)=>{add(still,slab(.24,.30,.006,.003),paint('#f7efe0',.9),x,y,z);for(const [a,b,q,c]of [[0,-.03,.075,'#d9a066'],[-.05,.045,.028,'#d9a066'],[.05,.045,.028,'#d9a066']])add(still,new T.CylinderGeometry(q,q,.006,20),paint(c,.9),x+a,y+b,z+.005).rotation.x=Math.PI/2;});
  add(still,lathe([[0,0],[.10,0],[.13,.05],[.13,.09],[0,.09]],24),paint('#d98a94',.9),1.95,.02,1.55);return {};},
 phukan({g,still,wood,paint,frame,D}){table(still,wood);const sheet=add(g,new T.PlaneGeometry(.66,.46),mat('#ffffff',.9,{map:draw('hood-paint',256,180,(c,w,h)=>{const q=roll(7);c.fillStyle='#fffdf6';c.fillRect(0,0,w,h);const a=c.createLinearGradient(0,12,0,h*.62);a.addColorStop(0,'#8ec3d6');a.addColorStop(1,'#f8d6a4');c.fillStyle=a;c.fillRect(12,12,w-24,h-24);c.fillStyle='#f2a24a';c.beginPath();c.arc(176,72,20,0,7);c.fill();c.fillStyle='#7fa65a';c.beginPath();c.ellipse(80,190,150,78,0,0,7);c.fill();c.fillStyle='#5f8a4c';c.beginPath();c.ellipse(220,200,120,70,0,0,7);c.fill();for(let i=0;i<26;i++){c.fillStyle=['#e2566a','#f6d24a','#ffffff'][i%3];c.beginPath();c.arc(20+q()*210,130+q()*34,3.4,0,7);c.fill();}})}),X-.04,.528,Z+.0);sheet.rotation.set(-Math.PI/2,0,Math.PI);sheet.castShadow=false;
  ['#e2584a','#f2b04a','#f6e05a','#6fa65a','#5f93c3','#8a6fb8'].forEach((c,i)=>{const x=X+.42+(i%2)*.12,z=Z-.24+Math.floor(i/2)*.17;add(still,lathe([[0,0],[.045,0],[.045,.06],[.038,.06],[.038,.04],[0,.04]],18),paint('#fffaf0',.4),x,.52,z);add(still,new T.CylinderGeometry(.037,.037,.006,18),paint(c,.4),x,.565,z);});
  add(still,lathe([[0,0],[.05,0],[.055,.13],[.048,.13],[.044,.012],[0,.012]],20),paint('#5f93a3',.4),X-.52,.52,Z+.16);for(let i=0;i<5;i++){const o=add(still,leg(.26,.006,.007),paint(['#d9764f','#c39a63','#5f93a3','#c39a63','#e2a24f'][i],.6),X-.52+Math.cos(i*1.26)*.02,.70,Z+.16+Math.sin(i*1.26)*.02);o.rotation.set(.16*Math.sin(i*1.26),0,-.16*Math.cos(i*1.26));}
  const art=(id,f)=>draw('hood-art-'+id,128,128,f),hang=(x,y,w,h,c,t)=>frame(x,y,w,h,c,(a,b,z)=>{const o=add(g,new T.PlaneGeometry(w-.06,h-.06),mat('#ffffff',.9,{map:t}),a,b,z+.002);o.castShadow=false;});
  hang(-1.86,1.36,.46,.40,'#d9764f',art('fish',(c,w)=>{c.fillStyle='#bfe0e6';c.fillRect(0,0,w,w);for(const [x,y,k]of [[44,50,'#e2734a'],[84,86,'#f2b04a']]){c.fillStyle=k;c.beginPath();c.ellipse(x,y,20,12,0,0,7);c.moveTo(x-16,y);c.lineTo(x-34,y-12);c.lineTo(x-34,y+12);c.fill();c.fillStyle='#2f2a30';c.beginPath();c.arc(x+10,y-3,2.4,0,7);c.fill();}}));
  hang(-1.22,1.66,.36,.44,'#5f93a3',art('vase',(c,w)=>{c.fillStyle='#fbe9d2';c.fillRect(0,0,w,w);c.fillStyle='#4f7f8f';c.beginPath();c.ellipse(64,98,20,26,0,0,7);c.fill();for(let i=0;i<7;i++){c.fillStyle=['#e2566a','#f2b04a','#fff'][i%3];c.beginPath();c.arc(64+Math.cos(i*2.4)*24,46+Math.sin(i*2.4)*20,11,0,7);c.fill();}}));
  hang(1.12,1.78,.42,.34,'#e2a24f',art('hill',(c,w)=>{c.fillStyle='#f6c9a4';c.fillRect(0,0,w,w);c.fillStyle='#e2734a';c.beginPath();c.arc(64,60,22,0,7);c.fill();c.fillStyle='#5d5f86';c.beginPath();c.moveTo(0,128);c.lineTo(40,62);c.lineTo(74,112);c.lineTo(98,78);c.lineTo(128,128);c.fill();}));
  const board=add(still,slab(.46,.60,.03,.01),paint('#fffdf6',.9),2.10,.72,.02);board.rotation.set(-.15,-1.25,0,'YXZ');for(const e of [-1,1])add(still,leg(1.05,.016,.013),wood,2.14,.5,.02+e*.17).rotation.z=.08;return {};},
 keng({g,still,wood,paint,D,gold}){add(still,slab(1.36,.26,.82,.03),paint('#7fae62',.95),X,.15,Z);contactShade(g,1.7,1.15,X,Z,.42);const rail=paint('#7a6a5e',.5),tie=paint('#b48a62',.8);for(const q of [.24,.29])add(still,(()=>{const o=new T.TorusGeometry(q,.007,6,60);o.rotateX(Math.PI/2);o.scale(1.9,1,1);return o;})(),rail,X,.292,Z);for(let i=0;i<28;i++){const a=i/28*Math.PI*2,o=add(still,slab(.09,.008,.022,.003),tie,X+Math.cos(a)*.265*1.9,.284,Z+Math.sin(a)*.265);o.rotation.y=-Math.atan2(Math.sin(a)*1.9,Math.cos(a));o.castShadow=false;}
  for(const [x,z,s]of [[-.12,.02,1],[.10,-.08,.8],[.16,.08,.65]]){add(still,leg(.06*s,.008,.01),tie,X+x,.31,Z+z);add(still,new T.ConeGeometry(.055*s,.15*s,12),paint('#4f7f43',.9),X+x,.41*(.85+.15*s),Z+z);}add(still,slab(.13,.08,.10,.01),paint('#fff3d6',.8),X-.02,.32,Z+.10);{const o=add(still,new T.CylinderGeometry(.001,.10,.07,4),paint('#c8513f',.8),X-.02,.395,Z+.10);o.rotation.y=Math.PI/4;}
  const cars=['#e2584a','#f2b93f','#6d9fc4'].map((c,i)=>{const t=new T.Group();t.userData.moves=true;g.add(t);add(t,slab(.075,.05,.14,.012),paint(c,.4),0,.045,0);if(!i){const b=add(t,new T.CylinderGeometry(.03,.03,.085,16),paint('#3a4a6a',.4),0,.085,.025);b.rotation.x=Math.PI/2;add(t,new T.CylinderGeometry(.013,.010,.05,12),gold,0,.125,.05);add(t,slab(.07,.07,.045,.01),paint(c,.4),0,.095,-.045);}else add(t,new T.SphereGeometry(.03,12,8),paint(i>1?'#fff3d6':'#7fae62',.8),0,.08,0);for(const e of [-1,1])for(const z of [-.04,.04])add(t,new T.CylinderGeometry(.017,.017,.012,12),paint('#3a3b3e',.5),e*.036,.017,z).rotation.z=Math.PI/2;return bakeColours(t);});
  let run=0;const set=()=>cars.forEach((t,i)=>{const a=run-i*.36,x=Math.cos(a)*.265*1.9,z=Math.sin(a)*.265;t.position.set(X+x,.292,Z+z);t.rotation.y=Math.atan2(-Math.sin(a)*1.9,Math.cos(a));});set();
  // flags along the wall, a kite, and a chest of toys
  add(still,pipe([[-2.2,1.66,-D+.05],[-1.6,1.52,-D+.05],[-.9,1.80,-D+.05]],.006,20),paint('#fffaf0',.8));for(let i=0;i<8;i++){const u=i/7,o=add(still,new T.ConeGeometry(.065,.13,3),paint(['#e2584a','#f2b93f','#6d9fc4','#7fae62'][i%4],.9),-2.15+u*1.2,1.50+.22*Math.pow(Math.abs(u-.42)*1.6,2),-D+.06);o.scale.z=.12;o.rotation.z=Math.PI;}
  {const o=add(still,slab(.34,.34,.015,.004),paint('#f2b93f',.9),1.32,1.86,-D+.05);o.rotation.z=Math.PI/4;const q=add(still,slab(.17,.17,.017,.004),paint('#e2584a',.9),1.32,1.86,-D+.055);q.rotation.z=Math.PI/4;}
  add(still,slab(.52,.30,.34,.03),paint('#6d9fc4',.7),1.98,.17,-.35);add(still,new T.SphereGeometry(.11,20,14),paint('#e2584a',.5),1.90,.40,-.36);add(still,slab(.13,.13,.13,.012),paint('#f2b93f',.6),2.10,.38,-.30).rotation.y=.4;add(still,new T.SphereGeometry(.13,22,16),paint('#fffaf0',.5),-.35,.15,1.45);
  return {update(dt,time,on){if(on){run+=dt*1.5;set();}}};},
 rin({g,still,wood,paint,gold,cream,D}){const body=paint('#8d5a44',.32);const s=new T.Shape();s.moveTo(-.62,-.36);s.lineTo(.62,-.36);s.lineTo(.62,.02);s.bezierCurveTo(.62,.36,.18,.18,.10,.36);s.bezierCurveTo(.0,.50,-.62,.52,-.62,.20);s.closePath();const top=new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:3,curveSegments:24});top.rotateX(Math.PI/2);add(still,top,body,X,.66,Z+.02);for(const [x,z]of [[-.5,-.25],[.5,-.25],[-.35,.33]])add(still,leg(.50,.035,.022),body,X+x,.26,Z+z);contactShade(g,1.6,1.2,X,Z,.45);
  // the keys are on the far side, where whoever plays it stands
  add(still,slab(1.10,.03,.17,.008),cream,X,.60,Z-.44);add(still,slab(1.16,.05,.2,.01),body,X,.565,Z-.44);for(let i=0;i<21;i++)if(![2,6,9,13,16,20].includes(i))add(still,slab(.022,.02,.10,.004),paint('#2b2830',.4),X-.51+i*.0505,.625,Z-.40);const book=add(still,slab(.36,.012,.24,.004),paint('#fffdf6',.9),X-.05,.70,Z-.05);book.rotation.x=.0;for(let j=0;j<4;j++)add(still,slab(.30,.002,.006,.001),paint('#6a73a8',.9),X-.05,.708,Z-.13+j*.05);
  {const o=new T.Group();o.position.set(-1.72,1.30,-D+.08);o.rotation.z=.32;still.add(o);const w=paint('#d9a25a',.4);for(const [y,q]of [[-.13,.145],[.06,.11]]){const c=add(o,new T.CylinderGeometry(q,q,.06,30),w,0,y,0);c.rotation.x=Math.PI/2;}add(o,slab(.12,.2,.058,.01),w,0,-.03,0);const c=add(o,new T.CylinderGeometry(.045,.045,.064,20),paint('#3a2c24',.8),0,.01,0);c.rotation.x=Math.PI/2;add(o,slab(.04,.42,.03,.008),paint('#6b4a37',.5),0,.34,.02);add(o,slab(.07,.12,.03,.01),paint('#6b4a37',.5),0,.58,.02);}
  const note=(x,y,c,k=1)=>{const b=add(still,new T.SphereGeometry(.045*k,14,10),paint(c,.6),x,y,-D+.04);b.scale.set(1.15,.85,.35);add(still,slab(.012*k,.17*k,.012,.003),paint(c,.6),x+.045*k,y+.085*k,-D+.04);add(still,slab(.06*k,.03*k,.012,.004),paint(c,.6),x+.07*k,y+.15*k,-D+.04).rotation.z=-.5;};note(-.62,1.92,'#8a86b8');note(-.30,2.10,'#e7a9b9',1.15);note(.75,1.98,'#f0b93f');note(1.22,1.72,'#8a86b8',1.1);
  return {};},
 don({g,still,wood,paint,D,k}){table(still,wood);const clay=paint('#b8704e',.9),green=['#6f9a5a','#5d8a4c','#88a868'];
  const cactus=(x,y,z,q,i,flower)=>{add(still,lathe([[0,0],[.045*q,0],[.062*q,.075*q],[.068*q,.078*q],[.068*q,.092*q],[.055*q,.092*q],[.052*q,.08*q],[0,.08*q]],20),clay,x,y,z);const m=paint(green[i%3],.85);if(i%3===0){const b=add(still,new T.SphereGeometry(.058*q,18,14),m,x,y+.125*q,z);b.scale.y=.95;for(let a=0;a<8;a++){const o=add(still,new T.TorusGeometry(.0575*q,.005*q,5,20,Math.PI),paint(green[2],.9),x,y+.125*q,z);o.rotation.set(0,a*Math.PI/8,Math.PI/2);o.castShadow=false;}}else if(i%3===1){add(still,new T.CapsuleGeometry(.032*q,.13*q,6,14),m,x,y+.17*q,z);for(const e of [-1,1])add(still,pipe([[x+e*.03*q,y+(.14+e*.02)*q,z],[x+e*.07*q,y+(.15+e*.02)*q,z],[x+e*.075*q,y+(.21+e*.02)*q,z]],.018*q,10),m);}else for(let a=0;a<9;a++){const o=add(still,new T.SphereGeometry(1,10,8),m,x+Math.cos(a*2.4)*.028*q,y+(.10+.012*(a%3))*q,z+Math.sin(a*2.4)*.028*q);o.scale.set(.045*q,.014*q,.02*q);o.rotation.set(0,-a*2.4,.55);}
   if(flower){for(let a=0;a<6;a++){const o=add(still,new T.SphereGeometry(1,8,6),paint(flower,.8),x+Math.cos(a)*.016*q,y+(i%3===1?.275:.19)*q,z+Math.sin(a)*.016*q);o.scale.set(.016*q,.008*q,.010*q);}}};
  [[-.52,.16,1.25,0,'#f08aa6'],[-.30,.22,1.0,1,''],[-.08,.18,1.1,2,''],[.17,.22,.95,0,''],[.40,.16,1.3,1,'#f6d24a'],[.56,-.12,1.0,2,'']].forEach(([x,z,q,i,f])=>cactus(X+x,.52,Z+z,q,i,f));add(still,lathe([[0,0],[.15,0],[.17,.05],[.16,.05],[.14,.015],[0,.015]],26),clay,X-.10,.52,Z-.14);add(still,new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),paint('#5d4533',1),X-.10,.53,Z-.14).scale.set(.145,.045,.145);cactus(X-.10,.54,Z-.14,.75,1,'');
  add(still,slab(.86,.03,.2,.01),wood,-1.72,1.40,-D+.12);[0,1,2,1].forEach((i,j)=>cactus(-2.05+j*.22,1.415,-D+.13,.95,i,['','#f08aa6','',''][j]));
  add(still,slab(.42,.52,.02,.006),paint('#f3ead0',.9),-1.0,1.62,-D+.03);for(let i=0;i<5;i++){const o=add(still,new T.SphereGeometry(1,12,8),paint(green[i%3],.9),-1.0+(i%2?.07:-.07),1.46+i*.075,-D+.045);o.scale.set(.065,.028,.006);o.rotation.z=(i%2?1:-1)*.5;}add(still,slab(.012,.42,.008,.003),paint(green[1],.9),-1.0,1.60,-D+.045);
  pottedPlant(g,2.0,.35,{seed:71,tall:.62,clay:'#a9684a',leaf:'#4f7f43'});pottedPlant(g,-.95,1.62,{seed:73,tall:.40,clay:'#d8cfc0',leaf:'#6b9a3f'});return {};}
};
