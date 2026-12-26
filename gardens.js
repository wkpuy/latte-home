import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {slab,woodMat,contactShade} from './bedroom.js?v=look42';
import {add,pipe,lathe,flagstone,picket,leafBlade,brass} from './furniture.js?v=look42';
import {surface,roll,water} from './surfaces.js?v=look42';
import {PADDIES} from './farm-state.js?v=look42';
import {PLOTS,BACK_DOOR,BACK_FENCE,SCARECROW,FLOWER_BEDS,GARDEN_SPOTS,LANE,LANE_WIDTH,fromLane,inBed} from './grounds.js?v=look42';
// The flower garden before the house, the kitchen garden behind it, the way out to that, and the lane round both.
const V=(x,y,z)=>new T.Vector3(x,y,z);
const flat=g=>{g.deleteAttribute('uv');return g.index?g.toNonIndexed():g;};
const tint=(g,c)=>{g=flat(g);const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g;};
const GREEN='#6f9148',LIGHT='#89aa58';
const stem=(h,bend=.02)=>tint(new T.TubeGeometry(new T.CatmullRomCurve3([V(bend,-.05,0),V(bend*.2,h*.5,.006),V(0,h,0)]),5,.0052,5,false),GREEN);
const blade=(l,w,lean,turn,c)=>{const g=leafBlade(l,w,{curl:.35,fold:.3});g.rotateX(-Math.PI/2+lean);g.rotateY(turn);return tint(g,c);};
const join=list=>mergeGeometries(list.map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g;}));
// Three kinds, each in two parts: what is green, and what takes the colour of the season.
const KINDS={
 tulip(){const g=lathe([[0,0],[.017,.003],[.031,.022],[.033,.044],[.026,.066],[.020,.078]],18),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),k=1+.10*Math.cos(a*3);p.setXYZ(i,p.getX(i)*k,y+(y>.05?.014*Math.cos(a*3):0)+.235,p.getZ(i)*k);}g.computeVertexNormals();
  return {bloom:join([tint(g,'#ffffff')]),green:join([stem(.24),blade(.19,.036,.95,.4,LIGHT),blade(.16,.034,.85,2.6,GREEN),blade(.13,.03,1.0,4.4,LIGHT)])};},
 daisy(){const petals=[];for(let r=0;r<2;r++)for(let i=0;i<10;i++){const g=new T.PlaneGeometry(.017,.040,1,2),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)/.04+.5;p.setXYZ(k,p.getX(k)*(y<.2?.45:1),.012+y*.036,.010*y*(r?2:.6));}g.rotateX(-Math.PI/2+.12+r*.3);g.rotateY((i+r*.5)/10*Math.PI*2);g.translate(0,.17+r*.003,0);g.computeVertexNormals();petals.push(tint(g,r?'#ffffff':'#ece6e4'));}
  const eye=new T.SphereGeometry(.0145,10,7);eye.scale(1,.6,1);eye.translate(0,.179,0);
  return {bloom:join(petals),green:join([stem(.17,.015),tint(eye,'#e6ac33'),blade(.09,.026,.55,.9,GREEN),blade(.08,.024,.5,3.0,LIGHT),blade(.085,.024,.6,5.1,GREEN)])};},
 lavender(){const buds=[],greens=[];for(let k=0;k<3;k++){const a=k*2.1,x=.022*Math.cos(a),z=.022*Math.sin(a),h=.21+.03*k;greens.push(stem(h,.0).translate(x,0,z));for(let i=0;i<13;i++){const g=new T.OctahedronGeometry(.0095*(1-i*.035));g.scale(1,1.35,1);g.translate(x+Math.cos(i*2.4)*.0075,h-.055+i*.0085,z+Math.sin(i*2.4)*.0075);buds.push(tint(g,i%2?'#ffffff':'#dcd6e6'));}}
  for(let i=0;i<5;i++)greens.push(blade(.11,.012,1.0,i*1.26,'#93a680'));return {bloom:join(buds),green:join(greens)};}
};
// What they wear from spring to winter: tulips go over to dahlias' colours, and the cold months are white, berry and moss.
const YEAR={tulip:[['#f2839b','#f7c653','#ffffff','#e9584f'],['#f58f6c','#f9d15e','#f2729a','#fff1d8'],['#d9622f','#e8a02e','#b23a2c','#f0c56a'],['#fbfaf4','#c9374a','#f3e3e6','#e8eef2']],
 daisy:[['#ffffff','#ffd9e3','#fff2bf'],['#ffffff','#ffe27a','#ffc6d3'],['#f3b04a','#fff0cf','#d9743a'],['#ffffff','#eef2f7','#f3d3d8']],
 lavender:[['#a48fd0','#b7a4dd'],['#8f78c8','#a891da'],['#9a6f9c','#b98aa8'],['#b9c3dc','#d5dcea']]};
export function createGardens(house){
 const {world,targets,garden,floors}=house,front=new T.Group(),back=new T.Group();front.name='FrontGarden';back.name='BackGarden';world.add(front,back);
 const stone=surface('stone','#b9ae9d',{scale:1.3,bump:1.6}),pale=surface('stone','#ddd3c2',{scale:1.6}),soil=surface('soil','#6a4f3a',{scale:1.2}),white=surface('paint','#efe9dc',{axis:'y'}),r=roll(613);
 // ---- the lane: beaten earth with a little gravel in it, ragged where the grass comes in
 {const pos=[],uv=[],index=[],n=LANE.length;for(let i=0;i<n;i++){const a=LANE[(i+n-1)%n],b=LANE[(i+1)%n],p=LANE[i],l=Math.hypot(b.x-a.x,b.z-a.z),nx=(b.z-a.z)/l,nz=-(b.x-a.x)/l;for(let k=0;k<5;k++){const u=k/2-1,w=LANE_WIDTH/2*u*(1+(k%4?0:.10*Math.sin(i*1.9+k)+.06*Math.sin(i*.7)));pos.push(p.x+nx*w,-.046+.012*(1-u*u),p.z+nz*w);uv.push(k/4,i/4);}}
  for(let i=0;i<n;i++)for(let k=0;k<4;k++){const a=i*5+k,b=((i+1)%n)*5+k;index.push(a,a+1,b,a+1,b+1,b);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();if(g.attributes.normal.getY(2)<0){g.setIndex(index.map((_,i)=>index[i-i%3+2-i%3]));g.computeVertexNormals();}
  const lane=add(world,g,surface('stone','#cdb893',{scale:2.4,bump:1.2}));lane.castShadow=false;lane.name='Lane';lane.material.side=T.DoubleSide;floors.push(lane);garden.bare.push((x,z)=>fromLane(x,z)<LANE_WIDTH/2-.02);}
 // ---- flower beds: turned earth, a ring of stones round it, and flowers close together
 const spots={tulip:[],daisy:[],lavender:[]};garden.bare.push((x,z)=>inBed(x,z,.1));
 for(const b of FLOWER_BEDS){const g=new T.SphereGeometry(1,36,10,0,Math.PI*2,0,Math.PI/2);g.scale(b.rx,.09,b.rz);const heap=add(front,g,soil,b.x,-.055,b.z);heap.castShadow=false;heap.userData.homeAction='flowers-'+b.id;targets.push(heap);
  const round=Math.round(Math.PI*(b.rx+b.rz)/.2),stones=[];for(let i=0;i<round;i++){const a=i/round*Math.PI*2,o=new T.SphereGeometry(1,9,7);o.scale(.075+.022*r(),.052+.02*r(),.062+.014*r());o.rotateY(-a+r()*.4);o.translate(b.x+Math.cos(a)*(b.rx+.03),-.03,b.z+Math.sin(a)*(b.rz+.03));stones.push(o);}add(front,mergeGeometries(stones),stone);
  const n=Math.round(b.rx*b.rz*Math.PI*(b.hole?52:58));for(let i=0;i<n;i++){const a=i*2.39996,q=Math.sqrt((i+.5)/n)*.93;if(b.hole&&q<b.hole/b.rx+.12)continue;const x=b.x+Math.cos(a)*q*b.rx+(r()-.5)*.05,z=b.z+Math.sin(a)*q*b.rz+(r()-.5)*.05;if(b.id==='rabbit'&&Math.hypot(x-b.x,z-b.z)<.42)continue;
   // the tall ones at the back, the low ones in front, in drifts and not in rows
   const deep=(z-b.z)/b.rz+.25*Math.sin(x*4.1+b.x);spots[b.hole?(q>.78?'daisy':i%3?'tulip':'lavender'):deep<-.28?'lavender':deep<.42?'tulip':'daisy'].push([x,.0+.03*(1-q),z,.85+r()*.35]);}}
 for(let x=-5.35;x<=5.35;x+=.115){if(Math.abs(x+.1)<1.0)continue;const kind=['daisy','tulip','daisy','lavender'][Math.floor((x+6)/.8)%4];spots[kind].push([x+(r()-.5)*.05,-.05,7.42+(r()-.5)*.18,.72+r()*.25]);}
 const plants=[],greens=[],bend=house.sway;for(const [kind,list]of Object.entries(spots)){const g=KINDS[kind](),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();for(const part of ['green','bloom']){const o=new T.InstancedMesh(g[part],bend('#ffffff',.25),list.length),t=roll(97);o.raycast=()=>{};o.receiveShadow=true;o.castShadow=part==='bloom';list.forEach(([x,y,z,s],i)=>o.setMatrixAt(i,m.compose(V(x,y,z),q.setFromEuler(e.set((t()-.5)*.28,t()*6.283,(t()-.5)*.28)),V(s,s,s))));o.computeBoundingSphere();front.add(o);if(part==='bloom')plants.push({o,kind,list});else greens.push(o);}}
 // a rabbit clipped out of box, in the middle of the round bed
 {const {x,z}=FLOWER_BEDS[1];garden.bushes.push({x,y:-.02,z,r:.36,h:.44,dense:3},{x,y:.42,z:z+.05,r:.24,h:.26,dense:3},{x:x-.11,y:.68,z:z+.02,r:.065,h:.40,dense:3.4,leaf:.7},{x:x+.11,y:.68,z:z+.02,r:.065,h:.40,dense:3.4,leaf:.7});}
 // ---- a fountain: two bowls on a foot, and the water that runs over
 const spout=new T.Group(),{x:fx,z:fz}=GARDEN_SPOTS.fountain.look;spout.position.set(fx,-.05,fz);spout.userData.homeAction='fountain';front.add(spout);targets.push(spout);
 add(spout,lathe([[0,.02],[.40,.02],[.42,.05],[.42,.19],[.46,.21],[.46,.245],[.41,.25],[.38,.22],[.37,.08],[0,.08]],52),pale);add(spout,lathe([[0,.08],[.10,.08],[.085,.13],[.055,.2],[.05,.36],[.075,.42],[.0,.44]],30),pale);add(spout,lathe([[0,.42],[.08,.425],[.19,.47],[.235,.53],[.25,.535],[.245,.555],[.21,.545],[.09,.47],[0,.46]],44),pale);add(spout,lathe([[0,.46],[.03,.47],[.026,.56],[.045,.6],[.03,.645],[0,.65]],20),pale);
 const pool=water('#6fa3a5',{opacity:.86,scale:2.2}),low=add(spout,new T.CircleGeometry(.385,44),pool,0,.198,0),high=add(spout,new T.CircleGeometry(.215,34),pool,0,.536,0);for(const o of [low,high]){o.rotation.x=-Math.PI/2;o.castShadow=false;}
 const drops=new T.InstancedMesh(new T.SphereGeometry(.0085,7,5),new T.MeshStandardMaterial({color:'#eaf6f7',roughness:.05,transparent:true,opacity:.8}),150),dm=new T.Matrix4(),dq=new T.Quaternion(),ds=V(1,1.7,1),dp=V(0,0,0);drops.raycast=()=>{};drops.frustumCulled=false;spout.add(drops);
 // ---- a bench under the kitchen window
 const bench=new T.Group();bench.position.set(GARDEN_SPOTS.bench.x,-.05,GARDEN_SPOTS.bench.z);bench.userData.homeAction='bench';front.add(bench);targets.push(bench);{const oak=woodMat('#b98a5e'),iron=surface('paint','#e9e2d4',{axis:'y'});for(let i=0;i<4;i++)add(bench,slab(1.24,.03,.088,.012),oak,0,.375,-.12+i*.103);for(let i=0;i<3;i++)add(bench,slab(1.24,.078,.026,.012),oak,0,.50+i*.108,-.205-i*.018).rotation.x=-.16;
  for(const s of [-1,1]){add(bench,slab(.05,.37,.05,.012),iron,s*.55,.185,.17);add(bench,slab(.05,.80,.05,.012),iron,s*.55,.40,-.20).rotation.x=-.05;add(bench,slab(.05,.035,.42,.012),iron,s*.55,.555,.0);add(bench,slab(.045,.19,.045,.012),iron,s*.55,.46,.17);}contactShade(bench,1.7,.85,0,.05,.5,.012);
  const c=surface('cloth','#e7b8a8',{scale:5}),o=add(bench,new T.SphereGeometry(1,24,16),c,.42,.52,-.09);o.scale.set(.16,.15,.065);o.rotation.x=-.3;}
 // three lanterns by the path
 const wicks=[];for(const [x,z]of [[-.92,3.75],[.66,4.75],[-.92,5.75],[.66,6.65]]){const g=new T.Group();g.position.set(x,-.05,z);front.add(g);add(g,new T.CylinderGeometry(.013,.016,.30,10),brass(),0,.15,0);add(g,lathe([[0,.40],[.066,.375],[.07,.365],[.05,.365],[.046,.3],[.03,.29],[0,.29]],22),brass());const lit=new T.MeshStandardMaterial({color:'#fff4d6',emissive:'#ffc874',emissiveIntensity:0});add(g,new T.CylinderGeometry(.04,.036,.062,16),lit,0,.33,0);wicks.push(lit);}
 // butterflies, on fine days
 const wing=(()=>{const g=new T.CircleGeometry(.034,9);g.scale(1,1.25,1);g.translate(.034,0,0);g.rotateX(-Math.PI/2);return g;})(),flutter=new T.InstancedMesh(wing,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.8}),12);flutter.raycast=()=>{};flutter.frustumCulled=false;front.add(flutter);for(let i=0;i<12;i++)flutter.setColorAt(i,new T.Color(['#f7d56a','#ffffff','#f2a4b8','#a9c6ea','#f6b26b','#ffffff'][i>>1]));

 // ---- behind the house: a door out of the bedroom, a step, a path between the beds, a fence with a gate to the lane
 {const mid=(BACK_DOOR.x0+BACK_DOOR.x1)/2,w=BACK_DOOR.x1-BACK_DOOR.x0,frame=surface('paint','#f4eddd',{axis:'y'});for(const s of [-1,1])add(back,slab(.07,1.68,.17,.018),frame,mid+s*(w/2-.02),.84,BACK_DOOR.z);
  // the door itself stands open against the wall outside
  const door=new T.Group();door.position.set(BACK_DOOR.x0+.03,0,BACK_DOOR.z-.06);door.rotation.y=2.75;back.add(door);const dw=w-.1,sage=surface('paint','#9db2a0',{axis:'y'}),glass=new T.MeshStandardMaterial({color:'#cfe2e4',transparent:true,opacity:.4,roughness:.05,side:T.DoubleSide,depthWrite:false});for(const x of [.05,dw-.05])add(door,slab(.1,1.58,.045,.01),sage,x,.81,0);for(const y of [.07,.62,1.55])add(door,slab(dw,.13,.045,.01),sage,dw/2,y,0);add(door,slab(dw-.12,.46,.02,.006),sage,dw/2,.34,0);add(door,slab(.03,.9,.03,.006),sage,dw/2,1.08,0);const pane=add(door,new T.PlaneGeometry(dw-.14,.85),glass,dw/2,1.08,0);pane.castShadow=false;add(door,new T.SphereGeometry(.026,14,10),brass(),dw-.06,.78,.045);
  add(back,slab(1.3,.13,.62,.03),pale,mid,-.035,-4.42);let i=0;for(let z=-5.05;z>-11.1;z-=.56){const o=add(back,flagstone(.36+.04*Math.sin(i*2.3),.23,i+20),stone,-.55+.07*Math.sin(i*1.9),-.062,z);o.rotation.y=.12*Math.sin(i*3.1);i++;}garden.bare.push((x,z)=>Math.abs(x+.55)<.48&&z<-4&&z>-11.2,(x,z)=>PLOTS.some(p=>Math.abs(x-p.x)<.55&&Math.abs(z-p.z)<.55),(x,z)=>PADDIES.some(p=>Math.abs(x-p.x)<1.15&&Math.abs(z-p.z)<.8));}
 {const F=BACK_FENCE,list=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();for(let x=F.x0;x<=F.x1+.01;x+=.19)if(x<F.gate[0]||x>F.gate[1])list.push([x,F.z,0]);for(let z=F.z+.19;z<-5.9;z+=.19)list.push([F.x0,z,Math.PI/2],[F.x1,z,Math.PI/2]);
  const row=new T.InstancedMesh(picket(),white,list.length);list.forEach(([x,z,a],i)=>row.setMatrixAt(i,m.compose(V(x,0,z),q.setFromEuler(e.set(0,a,.016*Math.sin(i*5.3))),V(1,1+.03*Math.sin(i*3.7),1))));row.castShadow=row.receiveShadow=true;row.raycast=()=>{};back.add(row);const rail=surface('paint','#e9e2d4',{axis:'x'});
  for(const [a,b]of [[F.x0,F.gate[0]],[F.gate[1],F.x1]])for(const y of [.12,.36])add(back,slab(b-a,.06,.035,.01),rail,(a+b)/2,y,F.z+.03);for(const x of [F.x0,F.x1])for(const y of [.12,.36])add(back,slab(.035,.06,-5.9-F.z,.01),rail,x+(x<0?.03:-.03),y,(F.z-5.9)/2);for(const x of [F.x0,F.gate[0],F.gate[1],F.x1])add(back,slab(.09,.68,.09,.018),white,x,.21,F.z);for(const x of [F.x0,F.x1])add(back,slab(.09,.68,.09,.018),white,x,.21,-5.85);}
 // somebody to keep the birds off: a straw hat, a checked shirt, arms held out
 {const g=new T.Group();g.position.set(SCARECROW.x,-.05,SCARECROW.z);g.rotation.y=-.35;g.userData.homeAction='scarecrow';back.add(g);targets.push(g);const pole=woodMat('#9a7650'),straw=surface('cloth','#d9b45e',{scale:4}),shirt=surface('cloth','#b9594a',{scale:5}),sack=surface('cloth','#e6cfa0',{scale:5}),ink=new T.MeshStandardMaterial({color:'#4b3524',roughness:.8});
  add(g,new T.CylinderGeometry(.022,.026,1.1,10),pole,0,.55,0);const arm=add(g,new T.CylinderGeometry(.016,.016,1.0,10),pole,0,.80,0);arm.rotation.z=Math.PI/2;add(g,lathe([[0,.44],[.17,.45],[.175,.52],[.14,.72],[.12,.84],[.05,.89],[0,.89]],24),shirt);for(const s of [-1,1]){const a=add(g,new T.CylinderGeometry(.052,.075,.30,16),shirt,s*.22,.80,0);a.rotation.z=-s*Math.PI/2;for(let i=0;i<9;i++){const l=add(g,new T.CylinderGeometry(.004,.003,.15,5),straw,s*.44,.80+.03*Math.sin(i*2.1),.03*Math.cos(i*2.1));l.rotation.set(.35*Math.cos(i*2.1),0,s*Math.PI/2+.35*Math.sin(i*2.1));}}
  add(g,new T.SphereGeometry(.145,24,18),sack,0,1.0,0);for(const s of [-1,1])add(g,new T.SphereGeometry(.016,10,8),ink,s*.05,1.02,.135);add(g,pipe([[-.05,.965,.133],[0,.945,.142],[.05,.965,.133]],.005,14),ink);add(g,new T.SphereGeometry(.02,10,8),surface('cloth','#e48f5a',{scale:6}),0,.995,.145);add(g,lathe([[0,1.24],[.07,1.235],[.095,1.12],[.10,1.09],[.24,1.055],[.245,1.045],[.1,1.07],[0,1.08]],30),straw);add(g,lathe([[.099,1.095],[.103,1.1],[.099,1.125]],30),shirt);}
 garden.bushes.push({x:-5.6,y:-.06,z:-5.3,r:.34},{x:5.2,y:-.06,z:-5.2,r:.36},{x:7.2,y:-.06,z:-5.3,r:.3},{x:-7.9,y:-.06,z:-6.1,r:.36});

 const dryness=new T.Color('#b59a63');let shown=-1;
 function season(index){if(index===shown)return;shown=index;const c=new T.Color();for(const {o,kind,list}of plants){const set=YEAR[kind][index],t=roll(41);list.forEach(([x,,z],i)=>{const n=Math.floor((.5+.5*Math.sin(x*2.3+z*1.7+kind.length))*set.length*.99);o.setColorAt(i,c.set(set[t()<.75?n:Math.floor(t()*set.length)]).multiplyScalar(.9+.14*t()));});o.instanceColor.needsUpdate=true;}}
 const FL=[[-3.9,5.7],[-3.8,3.9],[3.3,5.7],[-4.6,5.2],[3.7,6.2],[-3.2,4.3]];
 function update(time,{index=0,night=0,rain=0}={}){season(index);for(const w of wicks)w.emissiveIntensity=2.2*T.MathUtils.smoothstep(night,.25,.8);
  for(let i=0;i<drops.count;i++){const jet=i<54,a=i*2.39996,k=(time*(jet?1.15:1.5)+i*.41421)%1;if(jet){const reach=.035+.10*((i*7%11)/11);dp.set(Math.cos(a)*reach*k*1.6,.65+.62*k-.80*k*k,Math.sin(a)*reach*k*1.6);}else dp.set(Math.cos(a)*(.245+.055*k),.54-.345*k*k,Math.sin(a)*(.245+.055*k));drops.setMatrixAt(i,dm.compose(dp,dq,ds));}drops.instanceMatrix.needsUpdate=true;
  flutter.visible=night<.4&&rain<.1&&index!==3;if(flutter.visible){const e=new T.Euler(),q=new T.Quaternion(),q2=new T.Quaternion();FL.forEach(([x,z],i)=>{const t=time*.35+i*7,px=x+.75*Math.sin(t*1.3)+.2*Math.sin(t*4.1),pz=z+.45*Math.cos(t*.9)+.15*Math.cos(t*3.3),y=.38+.16*Math.sin(t*2.2)+.05*Math.sin(time*5+i),yaw=Math.atan2(Math.cos(t*1.3),-Math.sin(t*.9)),flap=.25+.95*Math.abs(Math.sin(time*7+i*2));q.setFromEuler(e.set(0,yaw,0));for(const s of [0,1]){q2.setFromEuler(e.set(0,0,s?Math.PI-flap:flap));flutter.setMatrixAt(i*2+s,dm.compose(dp.set(px,y,pz),q2.premultiply(q),V(1,1,1)));}});flutter.instanceMatrix.needsUpdate=true;}}
 function thirsty(k){for(const {o}of plants){o.scale.y=1-.30*k;o.material.color.set('#ffffff').lerp(dryness,k*.75);}for(const o of greens){o.scale.y=1-.30*k;o.material.color.set('#ffffff').lerp(dryness,k*.9);}}
 return {front,back,update,thirsty};
}
