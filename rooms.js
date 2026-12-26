import * as T from 'three';
import {furnishMachines} from './gym-machines.js?v=look43';
import {joined,remembered,weld} from './slim.js?v=look43';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {slab,woodMat,weave,contactShade,boardFloor,makeLamp} from './bedroom.js?v=look43';
import {add,cushion,lathe,pipe,leg,glaze,enamel,steel,brass,pottedPlant,roundRug,picket} from './furniture.js?v=look43';
import {draw,roll,surface,water} from './surfaces.js?v=look43';
import {WALLS} from './house-layout.js?v=look43';
// What stands in the two wings: her dressing room and study on the left, the exercise room and the washing yard on the right.
const kept=new Map(),keep=(key,make)=>{if(!kept.has(key))kept.set(key,make());return kept.get(key);};
const wood=c=>keep('wood'+c,()=>woodMat(c)),paint=c=>keep('paint'+c,()=>enamel(c)),china=c=>keep('china'+c,()=>glaze(c)),metal=()=>keep('steel',steel),gold=()=>keep('brass',brass);
const cloth=(c,repeat=[10,8],bump=1.6)=>keep('cloth'+c+repeat,()=>new T.MeshStandardMaterial({color:c,roughness:1,side:T.DoubleSide,bumpMap:weave(repeat),bumpScale:bump}));
const rubber=c=>keep('rubber'+c,()=>new T.MeshStandardMaterial({color:c,roughness:.92}));
// A looking-glass that costs nothing: the light of the room, drawn once.
const mirror=()=>keep('mirror',()=>new T.MeshStandardMaterial({color:'#e9f0f0',roughness:.12,metalness:.25,map:draw('mirror',128,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#dfeaec');g.addColorStop(.45,'#b9cbd0');g.addColorStop(.55,'#e8f1f1');g.addColorStop(1,'#a9b9bb');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.35)';for(const [x,k]of [[20,16],[48,7]]){c.beginPath();c.moveTo(x+60,0);c.lineTo(x+60+k,0);c.lineTo(x-40+k,h);c.lineTo(x-40,h);c.fill();}})}));
// Things that never move are drawn together: one mesh for each material.
export function bake(group){
 group.updateMatrixWorld(true);const inverse=group.matrixWorld.clone().invert(),sets=new Map(),gone=[];
 group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.userData.moves||o.userData.decorKey)return;for(let q=o;q&&q!==group;q=q.parent)if(q.userData.moves||q.userData.targets)return;const key=o.material.uuid+o.castShadow+o.receiveShadow;if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o);});
 for(const list of sets.values()){if(list.length<2)continue;const names=['position','normal',...(list[0].geometry.attributes.uv?['uv']:[]),...(list[0].material.vertexColors&&list[0].geometry.attributes.color?['color']:[])];if(list.some(o=>!!o.geometry.attributes.uv!==names.includes('uv')))continue;const g=joined(list.map(o=>({g:o.geometry,m:inverse.clone().multiply(o.matrixWorld)})),names);if(!g)continue;
  const m=new T.Mesh(g,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;gone.push(...list);group.add(m);}
 for(const o of gone)o.removeFromParent();return group;
}
// Small things of many colours but no pattern are drawn together too: the colour goes into the shape, and one paint does for all.
const paints=new Map(),plainPaint=m=>m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.map&&!m.bumpMap&&!m.normalMap&&!m.roughnessMap&&!m.alphaMap&&!m.transparent&&!m.vertexColors&&!m.emissive.getHex()&&m.onBeforeCompile===T.Material.prototype.onBeforeCompile;
// (a plain paint has no pattern, so the places of a pattern are left out before the corners are counted)
const plainOnce=remembered(g=>{if(!g.attributes.uv)return weld(g);const p=new T.BufferGeometry();for(const k of ['position','normal'])if(g.attributes[k])p.setAttribute(k,g.attributes[k]);if(g.index)p.setIndex(g.index);return weld(p);});
export function bakeColours(group){
 const colour=new T.Color();group.updateMatrixWorld(true);
 group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.moves||o.userData.decorKey||Array.isArray(o.material)||!plainPaint(o.material))return;for(let q=o;q&&q!==group;q=q.parent)if(q.userData.moves||q.userData.targets)return;
  const m=o.material,rough=Math.round(m.roughness*5)/5,metal=Math.round(m.metalness*4)/4,key=[rough,metal,m.side].join();if(!paints.has(key))paints.set(key,new T.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:metal,side:m.side}));
  const g=plainOnce(o.geometry).clone(),n=g.attributes.position.count,c=new Float32Array(n*3);colour.copy(m.color);for(let i=0;i<n;i++)colour.toArray(c,i*3);g.setAttribute('color',new T.BufferAttribute(c,3));g.deleteAttribute('uv');o.geometry=g;o.material=paints.get(key);});
 return bake(group);
}
const at=(parent,x,z,turn=0)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=turn;parent.add(g);return g;};
const oval=(rx,ry,depth=.02)=>{const s=new T.Shape();s.absellipse(0,0,rx,ry,0,Math.PI*2);return new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:3,curveSegments:40});};
const flatRug=(w,d,colour,band)=>{const g=new T.Group(),o=add(g,slab(w,.02,d,.01),cloth(colour,[12,16],3),0,0,0);o.castShadow=false;for(const k of [.38,.44])for(const s of [-1,1])add(g,slab(w*.94,.006,.035,.003),cloth(band,[10,2],2),0,.012,s*d*k).castShadow=false;return g;};
function handbag(g,colour,x,y,z,k=1){const m=cloth(colour,[9,7],1.3),o=add(g,cushion(.24*k,.19*k,.11*k,{puff:.3,seed:7}),m,x,y+.1*k,z);add(g,pipe([[x-.07*k,y+.17*k,z],[x-.06*k,y+.27*k,z],[x+.06*k,y+.27*k,z],[x+.07*k,y+.17*k,z]],.008*k),wood('#8b6446'));add(g,slab(.05*k,.03*k,.02,.008),gold(),x,y+.12*k,z+.06*k);return o;}
function sunHat(g,colour,x,y,z,tilt=0){const h=add(g,lathe([[0,.1],[.07,.098],[.1,.07],[.108,.012],[.2,.0],[.205,-.006],[.1,-.004],[.095,0]],32),cloth(colour,[18,10],1.2),x,y,z);h.rotation.x=tilt;const band=add(g,new T.TorusGeometry(.108,.01,8,32),cloth('#b77f73',[10,2]),x,y+Math.cos(tilt)*.02,z+Math.sin(tilt)*.02);band.rotation.x=Math.PI/2+tilt;}

function dressing(world,wardrobe){
 const room=new T.Group();room.name='DressingRoom';world.add(room);
 contactShade(room,1.65,.85,wardrobe.position.x,-3.62,.55);
 // a hat box and a case on top of the wardrobe
 add(room,new T.CylinderGeometry(.17,.17,.15,28),cloth('#d8a9a4',[14,4]),-7.1,1.605,-3.72);add(room,new T.CylinderGeometry(.176,.176,.035,28),cloth('#f4e4d6',[14,2]),-7.1,1.69,-3.72);add(room,slab(.42,.16,.28,.04),cloth('#8d9c86',[9,5]),-6.62,1.61,-3.7);
 {const g=at(room,-8.22,-2.47,Math.PI/2),white=paint('#f3eadb'),oak=wood('#b98b62');g.name='DressingTable';contactShade(g,1.2,.75,0,.02,.5);
  add(g,slab(.95,.045,.46,.018),oak,0,.62,0);add(g,slab(.9,.15,.41,.012),white,0,.525,0);for(const x of [-.225,.225]){add(g,slab(.41,.11,.02,.008),white,x,.525,.212);add(g,new T.SphereGeometry(.017,14,10),gold(),x,.525,.232);}for(const x of [-.41,.41])for(const z of [-.17,.17])add(g,leg(.45,.026,.016),oak,x,.225,z);
  const frame=add(g,oval(.27,.34,.02),wood('#a87b55'),0,1.04,-.19),glass=add(g,oval(.235,.305,.006),mirror(),0,1.04,-.165);glass.castShadow=false;for(const s of [-1,1])add(g,leg(.34,.014,.014),wood('#a87b55'),s*.22,.79,-.19);
  for(const [x,h,c]of [[-.36,.12,'#e7b8b4'],[-.29,.085,'#f6ecd9'],[-.22,.1,'#b9cfd6']]){add(g,lathe([[0,0],[.024,0],[.028,.012],[.028,h*.7],[.011,h*.82],[.011,h],[0,h]],18),china(c),x,.643,-.05);add(g,new T.SphereGeometry(.013,12,8),gold(),x,.65+h,-.05);}
  add(g,lathe([[0,.01],[.05,.008],[.066,.022],[.07,.02],[.05,0],[0,0]],24),china('#f6ecd9'),.12,.643,.09);for(let i=0;i<9;i++)add(g,new T.SphereGeometry(.0085,10,8),china('#fbf6ee'),.12+.034*Math.cos(i*.7),.66,.09+.034*Math.sin(i*.7));
  add(g,leg(.2,.006,.006),gold(),.33,.74,-.04);add(g,slab(.17,.008,.008,.003),gold(),.33,.835,-.04);for(const [k,c]of [[-.06,'#e7b8b4'],[0,'#c9a45c'],[.06,'#9fb7b8']])for(let i=0;i<6;i++)add(g,new T.SphereGeometry(.007,8,6),china(c),.33+k,.825-i*.014,-.03);add(g,slab(.15,.012,.1,.005),oak,.33,.645,-.04);
  const brush=add(g,slab(.05,.018,.15,.008),wood('#8b6446'),-.02,.652,.12);brush.rotation.y=.5;
  const s=at(g,0,.52);add(s,lathe([[0,.31],[.17,.31],[.185,.325],[.185,.34],[0,.34]],30),oak);add(s,cushion(.36,.09,.36,{puff:.55,seed:12}),cloth('#d8a9a4',[9,9],2),0,.375,0);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,l=add(s,leg(.32,.02,.014),oak,Math.cos(a)*.13,.16,Math.sin(a)*.13);l.rotation.set(-Math.sin(a)*-.12,0,Math.cos(a)*.12);}contactShade(s,.55,.55,0,0,.4);}
 {const g=at(room,-8.12,-3.68),oak=wood('#8b6446');g.name='HatStand';contactShade(g,.7,.7,0,0,.4);add(g,leg(1.42,.022,.02),oak,0,.71,0);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;add(g,pipe([[0,.18,0],[Math.cos(a)*.12,.1,Math.sin(a)*.12],[Math.cos(a)*.23,.015,Math.sin(a)*.23]],.015),oak);add(g,pipe([[0,1.22,0],[Math.cos(a)*.09,1.24,Math.sin(a)*.09],[Math.cos(a)*.15,1.34,Math.sin(a)*.15]],.011),oak);}add(g,new T.SphereGeometry(.035,16,12),oak,0,1.44,0);
  sunHat(g,'#e6d3a8',.12,1.34,.1,.35);const scarf=new T.PlaneGeometry(.13,.62,6,20),p=scarf.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.018*Math.sin(p.getX(i)*50+p.getY(i)*3));scarf.computeVertexNormals();add(g,scarf,cloth('#c98a7d',[8,22],2.4),-.13,.95,.12);handbag(g,'#8fa091',.2,.86,.04,.85);}
 {const g=at(room,-8.24,-1.23,Math.PI/2+.12),oak=wood('#b98b62');g.name='LongMirror';contactShade(g,.85,.6,0,0,.42);const frame=add(g,slab(.62,1.42,.045,.02),oak,0,.8,0);const glass=add(g,slab(.52,1.32,.012,.005),mirror(),0,.8,.022);glass.castShadow=false;for(const s of [-1,1]){add(g,slab(.04,.78,.05,.012),oak,s*.345,.43,0);add(g,slab(.05,.045,.42,.015),oak,s*.345,.03,0);}}
 {const g=at(room,-5.62,-3.78),white=paint('#f3eadb');g.name='BagShelf';contactShade(g,1.1,.7,0,.03,.5);for(const s of [-1,1])add(g,slab(.035,1.06,.4,.01),white,s*.42,.53,0);for(const y of [.06,.4,.74,1.05])add(g,slab(.86,.03,.41,.008),white,0,y,0);add(g,slab(.84,1.0,.015,.004),white,0,.55,-.19);
  handbag(g,'#c98a62',-.22,.755,.02);handbag(g,'#b9869a',.17,.755,.03,.88);
  for(const [x,c]of [[-.25,'#a9bba2'],[.02,'#d39a9c'],[.27,'#d9c08a']])for(let i=0;i<3;i++)add(g,cushion(.22,.07,.26,{puff:.5,seed:60+i}),cloth(i===1?'#f1e6d3':c,[8,8]),x,.455+i*.058,.0);
  for(const [x,c]of [[-.27,'#c26d5f'],[.02,'#7d8f9c'],[.28,'#d9b36c']])for(const s of [-1,1]){const shoe=add(g,new T.SphereGeometry(1,18,12),paint(c),x+s*.055,.112,.04);shoe.scale.set(.047,.043,.1);const sole=add(g,slab(.09,.016,.19,.007),paint('#f7efe0'),x+s*.055,.084,.04);}
  sunHat(g,'#efd9c4',-.2,1.075,.02);const box=add(g,slab(.26,.15,.22,.02),cloth('#a9bfa0',[9,5]),.2,1.14,0);}
 const rug=flatRug(1.9,1.35,'#e2c3bd','#fbf0da');rug.position.set(-6.35,.034,-1.95);room.add(rug);
 bake(room);
}

const SPINES=['#8c5a4a','#c79a5b','#6f8a7a','#4f6478','#b9796d','#d8c49a','#7a6a8a','#a7b48c','#e6d9c0','#5c4a3e'];
function books(g,x0,x1,y,tall,z,seed){const r=roll(seed),sets=SPINES.map(()=>[]);let x=x0;while(x<x1-.05){if(r()<.06){x+=.05+r()*.05;continue;}const w=.018+r()*.026,h=tall*(.68+r()*.3),d=.16+r()*.07,b=slab(w,h,d,.004,1);const lean=r()<.08?.16:0;b.rotateZ(-lean);b.translate(x+w/2+lean*h*.45,y+h/2,z-d/2);sets[Math.floor(r()*sets.length)].push(b.index?b.toNonIndexed():b);x+=w+.002+lean*h*.9;}
 sets.forEach((s,i)=>{if(s.length)add(g,mergeGeometries(s),keep('spine'+i,()=>new T.MeshStandardMaterial({color:SPINES[i],roughness:.75})));});}
function study(world){
 const room=new T.Group();room.name='Study';world.add(room);const oak=wood('#a87b55'),light=wood('#cfa883');
 const desk=at(room,-6.9,2.35);
 {const g=desk;g.name='Desk';g.userData.homeAction='desk';g.userData.targets=true;contactShade(g,1.6,.95,0,0,.45);
  add(g,slab(1.3,.05,.6,.02,4),light,0,.715,0);add(g,slab(.36,.6,.52,.012),light,.43,.39,.0);for(const y of [.22,.41,.59]){add(g,slab(.32,.165,.02,.008),wood('#dcb893'),.43,y,-.265);add(g,new T.SphereGeometry(.014,12,8),gold(),.43,y,-.283);}for(const z of [-.24,.24])add(g,leg(.69,.03,.02),light,-.58,.345,z);add(g,slab(.9,.2,.02,.006),light,-.18,.58,.27);
  // turned to her, not to us
  const lap=at(g,-.43,-.02,Math.PI-.55);lap.position.y=.742;add(lap,slab(.3,.014,.2,.006),steel(),0,.007,0);const screen=new T.Group();screen.position.set(0,.012,-.1);screen.rotation.x=-.3;lap.add(screen);add(screen,slab(.3,.2,.01,.005),metal(),0,.1,0);const lit=add(screen,new T.PlaneGeometry(.275,.175),new T.MeshBasicMaterial({color:'#dfeef0'}),0,.1,.0065);lit.castShadow=false;add(lap,slab(.26,.004,.1,.002),rubber('#3a3d40'),0,.016,-.02);
  const cup=add(g,lathe([[0,0],[.04,0],[.043,.1],[.038,.1],[.036,.01],[0,.01]],20),china('#a9bfa0'),.3,.742,.18);for(const [k,c]of [[-1,'#d98f6f'],[0,'#e6c56f'],[1,'#7f97a8']]){const p=add(g,new T.CylinderGeometry(.006,.006,.17,8),paint(c),.3+k*.014,.84,.18+k*.008);p.rotation.z=k*-.14;}
  for(const [i,c]of [[0,'#6f8a7a'],[1,'#d8c49a'],[2,'#b9796d']]){const b=add(g,slab(.24-i*.02,.034,.17,.006),paint(c),.52,.76+i*.035,.14);b.rotation.y=.2-i*.17;}
  const lamp=at(g,.5,-.1);lamp.position.y=.742;add(lamp,lathe([[0,0],[.06,0],[.062,.012],[.02,.022],[0,.022]],24),gold());add(lamp,pipe([[0,.02,0],[.01,.2,0],[-.05,.31,0],[-.13,.33,0]],.007),gold());const hood=add(lamp,lathe([[.02,.06],[.035,.055],[.075,0],[.07,0],[.03,.05]],28),paint('#6f8a7a'),-.15,.275,0);hood.rotation.z=.22;hood.material.side=T.DoubleSide;}
 {const g=at(room,-6.9,1.43);contactShade(g,.75,.8,0,0,.42);add(g,slab(.52,.045,.5,.014),oak,0,.372,0);for(const [y,h]of [[.86,.09],[.70,.05]])add(g,slab(.5,h,.028,.012),oak,0,y,-.235);for(const x of [-.235,.235])add(g,slab(.036,.56,.036,.012),oak,x,.63,-.235);for(const x of [-.12,0,.12])add(g,slab(.024,.33,.018,.006),oak,x,.55,-.235);add(g,cushion(.46,.09,.44,{puff:.5,seed:41}),cloth('#b9796d',[10,10]),0,.425,0);for(const x of [-.215,.215])for(const z of [-.21,.2])add(g,leg(.36,.025,.018),oak,x,.18,z);}
 {const g=at(room,-8.27,.35,Math.PI/2);g.name='Bookcase';contactShade(g,1.65,.75,0,.04,.55);for(const x of [-.69,0,.69])add(g,slab(.035,1.36,.36,.01),oak,x,.7,0);for(const y of [.06,.38,.7,1.02,1.37])add(g,slab(1.42,.032,.37,.01),oak,0,y,0);add(g,slab(1.4,1.32,.015,.004),light,0,.7,-.175);
  [[-.66,-.03,.076,.27],[.03,.66,.076,.27],[-.66,-.2,.396,.27],[.03,.66,.396,.27],[-.66,-.03,.716,.26],[.25,.66,.716,.26],[-.66,-.03,1.036,.27],[.03,.42,1.036,.27]].forEach(([a,b,y,h],i)=>books(g,a,b,y,h,.135+.012*(i%3),301+i*13));
  add(g,new T.SphereGeometry(.075,20,14),china('#d9c08a'),-.11,.475,.02);const globe=add(g,new T.SphereGeometry(.11,28,18),new T.MeshStandardMaterial({roughness:.4,map:draw('globe',256,128,(c,w,h)=>{const r=roll(57);c.fillStyle='#8fb7c4';c.fillRect(0,0,w,h);for(let i=0;i<34;i++){c.fillStyle=['#a9bb84','#cbb98a','#92aa74'][i%3];c.beginPath();c.ellipse(r()*w,h*(.2+r()*.6),8+r()*22,5+r()*13,r()*3,0,7);c.fill();}})}),.42,1.55,.0);globe.rotation.z=.4;add(g,new T.TorusGeometry(.125,.006,8,40,Math.PI*1.1),gold(),.42,1.55,0).rotation.z=-1.2;add(g,lathe([[0,0],[.07,0],[.07,.012],[.014,.03],[.012,.05],[0,.05]],24),gold(),.42,1.385,0);
  add(g,slab(.2,.24,.02,.006),wood('#cba27b'),.12,.84,.05).rotation.x=-.12;add(g,slab(.16,.2,.006,.002),cloth('#c9d6c4',[6,6]),.12,.843,.063).rotation.x=-.12;
  pottedPlant(g,-.4,0,{seed:14,clay:'#e4d7bf',leaf:'#5f8a46',tall:.3});g.children.at(-1).position.y=1.385;}
 const chair=at(room,-7.1,.0);chair.name='Armchair';chair.userData.homeAction='armchair';chair.userData.targets=true;
 {const g=chair,linen=cloth('#c7a27c',[10,8],1.9),dark=wood('#7a563b');contactShade(g,1.3,1.2,0,0,.55);add(g,slab(.88,.2,.74,.045),linen,0,.27,0);add(g,slab(.86,.62,.17,.08,4),linen,0,.64,-.31);for(const s of [-1,1]){add(g,slab(.15,.42,.76,.05),linen,s*.41,.41,.01);const r=add(g,new T.CapsuleGeometry(.09,.58,8,20),linen,s*.42,.64,.01);r.rotation.x=Math.PI/2;}
  add(g,cushion(.64,.2,.66,{puff:.45,dent:.02,seed:5}),linen,0,.485,.06);const back=add(g,cushion(.63,.24,.47,{puff:.62,seed:9}),linen,0,.765,-.17);back.rotation.x=Math.PI/2-.2;for(const x of [-.36,.36])for(const z of [-.28,.3])add(g,leg(.17,.032,.02),dark,x,.085,z);
  const knit=new T.PlaneGeometry(.34,.7,8,22),p=knit.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=(i/9|0)/22*.7-.35,over=Math.max(0,Math.abs(v)-.09);p.setXYZ(i,.42+Math.sign(v)*(Math.min(Math.abs(v),.09)+.012*Math.min(1,over*30)),.745-over+.004*Math.sin(u*40),u+.02);}knit.computeVertexNormals();add(g,knit,cloth('#7f9a93',[7,14],2.8));bake(chair);}
 const lamp=at(room,-6.42,-.2);lamp.userData.moves=true;const shade=makeLamp(lamp);
 const rug=roundRug();rug.position.set(-6.85,.036,1.02);rug.scale.set(.72,1,.5);rug.userData.moves=true;rug.userData.decorKey='rug';room.add(rug);
 pottedPlant(room,-5.4,2.66,{seed:9,clay:'#c9b7a0',tall:.66,within:[-9,-5.16,-9,2.9]});
 bake(desk);bake(room);return {chair,desk,shade};
}

export function dumbbell(){const g=new T.Group();add(g,new T.CylinderGeometry(.013,.013,.13,12),metal()).rotation.z=Math.PI/2;for(const s of [-1,1])add(g,new T.CylinderGeometry(.042,.042,.055,6),paint('#d98f8a'),s*.07).rotation.z=Math.PI/2;return bake(g);}
export function dottedBall(){const g=new T.Group();add(g,new T.SphereGeometry(.135,28,20),paint('#fbf3e0'));for(let i=0;i<8;i++){const a=i*2.399,y=1-2*(i+.5)/8,r=Math.sqrt(1-y*y),dot=add(g,new T.SphereGeometry(.05,14,10),paint(['#d98f6f','#a9bfa0','#b9cfd6','#e6c56f'][i%4]));dot.castShadow=false;dot.position.set(Math.cos(a)*r,y,Math.sin(a)*r).multiplyScalar(.103);}return bake(g);}
function gym(world){
 const room=new T.Group();room.name='Gym';world.add(room);const grey=rubber('#4a4d50'),black=rubber('#2c2e31');
 // interlocking mats, and hers unrolled on top of them
 const floor=add(room,slab(6.96,.022,3.32,.006),rubber('#6d7471'),8.6,.032,-2.27);floor.castShadow=false;for(let i=1;i<9;i++){if(i<4){const a=add(room,slab(6.96,.003,.012,.001),black,8.6,.0435,-3.93+i*.83);a.castShadow=false;}const b=add(room,slab(.012,.003,3.32,.001),black,5.12+i*.84,.0435,-2.27);b.castShadow=false;}
 const mat=add(room,slab(.68,.016,1.72,.006),cloth('#a78fb0',[30,60],.7),7.1,.052,-1.55);mat.rotation.y=.2;mat.castShadow=false;const edge=add(room,slab(.6,.004,1.62,.001),cloth('#b9a3c2',[30,60],.7),7.1,.061,-1.55);edge.rotation.y=.2;edge.castShadow=false;
 const run=at(room,5.98,-3.0,.6);run.name='Treadmill';run.userData.targets=true;let belt;
 {const g=run,body=paint('#e9e6df');contactShade(g,.95,1.6,0,0,.55);add(g,slab(.6,.11,1.34,.035),body,0,.095,0);const track=draw('belt',64,256,(c,w,h)=>{const r=roll(77);c.fillStyle='#3b3d40';c.fillRect(0,0,w,h);for(let i=0;i<700;i++){const v=40+r()*60;c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(r()*w,r()*h,2,2);}c.fillStyle='#8f959a';c.fillRect(0,20,w,7);c.fillRect(0,148,w,7);});belt=new T.MeshStandardMaterial({map:track.clone(),roughness:.95});belt.map.repeat.set(1,1.5);belt.map.needsUpdate=true;
  const top=add(g,new T.PlaneGeometry(.44,1.2),belt,0,.153,0);top.rotation.x=-Math.PI/2;top.castShadow=false;top.userData.moves=true;for(const z of [-.62,.62]){const r=add(g,new T.CylinderGeometry(.035,.035,.46,16),black,0,.118,z);r.rotation.z=Math.PI/2;}
  // low rails and a low panel, so that one sees who is running
  for(const s of [-1,1]){add(g,pipe([[s*.29,.12,.5],[s*.3,.42,.52],[s*.3,.55,.44],[s*.3,.56,.12]],.016),metal());add(g,new T.CapsuleGeometry(.021,.14,6,14),black,s*.3,.56,.17).rotation.x=Math.PI/2;}add(g,slab(.62,.1,.05,.02),body,0,.47,.545).rotation.x=-.5;const panel=add(g,slab(.24,.055,.006,.003),new T.MeshStandardMaterial({color:'#20343a',emissive:'#7fd8c8',emissiveIntensity:.35,roughness:.3}),0,.486,.518);panel.rotation.x=-.5;bake(g);}
 const pair=new T.Group();
 {const g=at(room,8.95,-3.72);g.name='Weights';contactShade(g,1.3,.65,0,0,.5);for(const x of [-.54,.54]){add(g,slab(.045,.62,.05,.012),grey,x,.33,-.1);add(g,slab(.05,.045,.42,.012),grey,x,.025,0);}for(const [y,z]of [[.3,.02],[.55,-.05]]){const s=add(g,slab(1.1,.03,.2,.01),grey,0,y,z);s.rotation.x=.22;}
  const pastel=['#d98f8a','#e6c56f','#9fb7a0','#8fb0bd'];pair.userData.moves=true;g.add(pair);for(const x of [-.32,0]){const o=dumbbell();o.position.set(x,.605,-.045);o.rotation.y=Math.PI/2;pair.add(o);}[[-.38,.3,.045],[-.12,.3,.05],[.14,.3,.055],[.4,.3,.06],[.32,.55,.04]].forEach(([x,y,r],i)=>{const m=paint(pastel[y>.5?2:i%4]),z=y>.5?-.045:.03,b=add(g,new T.CylinderGeometry(.013,.013,.13,12),metal(),x,y+.02+r,z);b.rotation.x=Math.PI/2;for(const s of [-1,1]){const e=add(g,new T.CylinderGeometry(r,r,.055,6),m,x,y+.02+r,z+s*.07);e.rotation.set(Math.PI/2,Math.PI/6,0);}});
  const bell=add(g,new T.SphereGeometry(.09,20,14),paint('#6f8a7a'),-.33,.09,.27);add(g,pipe([[-.38,.14,.27],[-.385,.23,.27],[-.275,.23,.27],[-.28,.14,.27]],.014),bell.material);}
 const gymBall=at(room,7.56,-2.95);gymBall.userData.moves=true;
 {const ball=add(gymBall,new T.SphereGeometry(.27,40,28),new T.MeshStandardMaterial({color:'#8fb0bd',roughness:.45,map:draw('ribs',8,128,(c,w,h)=>{for(let y=0;y<h;y++){const v=236+18*Math.sin(y/h*Math.PI*2*13);c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(0,y,w,1);}})}),0,.31,0);ball.name='GymBall';contactShade(gymBall,.6,.6,0,0,.55,.048);}
 {add(room,slab(1.1,1.18,.03,.012),wood('#cba27b'),5.75,.92,-3.98);const glass=add(room,slab(1.0,1.08,.01,.004),mirror(),5.75,.92,-3.965);glass.castShadow=false;}
 const hoop=new T.Group();hoop.userData.moves=true;room.add(hoop);['#d9a79c','#f3e1c0','#a9bfa0','#f3e1c0','#b9cfd6','#f3e1c0','#e6c56f','#f3e1c0'].forEach((c,i)=>{const o=add(hoop,new T.TorusGeometry(.5,.024,8,10,Math.PI/4),paint(c));o.rotation.z=i*Math.PI/4;});hoop.position.set(7.92,.56,-3.88);hoop.rotation.set(-.12,0,0);bake(hoop);
 for(let i=0;i<3;i++)add(room,cushion(.3,.06,.2,{puff:.4,seed:80+i}),cloth(['#f4ead8','#b9cfd6','#f4ead8'][i],[9,7]),6.75,.075+i*.05,-3.78);add(room,lathe([[0,0],[.036,0],[.038,.01],[.038,.15],[.018,.18],[.018,.2],[0,.2]],20),paint('#d98f8a'),7.02,.045,-3.78);
 // a rope on its hook between the looking-glass and the window, and the ball she keeps in the air
 const rope=at(room,6.58,-3.93);rope.userData.moves=true;{const cord=paint('#c98f86');add(rope,slab(.09,.13,.02,.01),wood('#cba27b'),0,1.12,-.02);add(rope,pipe([[0,1.13,0],[0,1.12,.05],[0,1.15,.07]],.009),metal());for(const [w,l,z]of [[.075,.27,.03],[.06,.24,.042],[.085,.30,.018]])add(rope,pipe(Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return [Math.sin(a)*w,1.13-l+Math.cos(a)*l,z];}),.0085,60),cord);for(const s of [-1,1]){add(rope,pipe([[s*.02,1.13,.045],[s*.065,1.0,.05],[s*.07,.62,.045]],.0085,20),cord);const grip=add(rope,new T.CylinderGeometry(.02,.023,.15,14),paint('#e6c56f'),s*.07,.55,.045);grip.castShadow=true;}bake(rope);}
 const football=dottedBall();football.position.set(8.12,.18,-3.3);football.userData.moves=true;room.add(football);
 bake(room);
 // What a finger can hit: the things themselves are thin, small or low.
 const grabs=[],grab=(what,[w,h,d],[x,y,z],turn=0,parent=world)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));o.position.set(x,y,z);o.rotation.y=turn;o.userData.homeAction='gym-'+what;o.userData.moves=true;parent.add(o);grabs.push(o);};
 grab('treadmill',[.8,.62,1.45],[5.98,.31,-3.0],.6);grab('mat',[.84,.07,1.9],[7.1,.055,-1.55],.2);grab('weights',[1.2,.74,.6],[8.95,.37,-3.68]);
 grab('ball',[.62,.62,.62],[0,.31,0],0,gymBall);grab('hoop',[1.06,.74,.1],[7.92,.38,-3.86]);grab('rope',[.3,.8,.16],[6.58,.82,-3.88]);grab('football',[.36,.36,.36],[8.12,.18,-3.3]);
 const machines=furnishMachines(world);for(const [id,g]of Object.entries(machines.groups)){const [w,h,d,z]=machines.sizes[id];grab(id,[w,h,d],[0,h/2,z],0,g);}
 return {belt,hoop,run,pair,gymBall,rope,football,machines,grabs};
}


function laundry(world){
 const room=new T.Group();room.name='LaundryYard';world.add(room);const white=paint('#f1f1ee'),concrete=surface('stone','#cfcac0',{scale:1.4,bump:.5});
 const washer=at(room,7.72,-.1);washer.name='WashingMachine';washer.userData.homeAction='laundry';washer.userData.targets=true;let drum,door;
 {const g=washer;contactShade(g,.9,.85,0,0,.6);add(g,slab(.62,.84,.56,.03),white,0,.44,0);add(g,slab(.6,.13,.02,.008),paint('#e2e3df'),0,.77,.278);add(g,slab(.15,.075,.012,.005),white,-.2,.775,.29);add(g,new T.CylinderGeometry(.033,.036,.03,24),metal(),.06,.775,.295).rotation.x=Math.PI/2;const face=add(g,slab(.13,.045,.006,.003),new T.MeshStandardMaterial({color:'#1f2f33',emissive:'#8fe0d0',emissiveIntensity:.4,roughness:.3}),.2,.775,.291);
  add(g,new T.TorusGeometry(.2,.028,14,44),metal(),0,.42,.285);const hole=add(g,new T.CircleGeometry(.19,40),new T.MeshStandardMaterial({color:'#4b5154',roughness:.5,metalness:.4}),0,.42,.283);hole.castShadow=false;
  drum=new T.Group();drum.userData.moves=true;drum.position.set(0,.42,.288);g.add(drum);for(let i=0;i<7;i++){const a=i*.9,o=add(drum,new T.SphereGeometry(1,12,8),cloth(['#a9bba2','#d39a9c','#8faab8','#f1e6d3'][i%4],[4,4]),Math.cos(a)*.085,Math.sin(a)*.085-.015,.002);o.scale.set(.07,.05,.014);o.rotation.z=a;o.castShadow=false;}bake(drum);
  // hinged on its left
  door=new T.Group();door.userData.moves=true;door.position.set(-.2,.42,.3);g.add(door);add(door,new T.TorusGeometry(.17,.022,12,40),paint('#dfe2e0'),.2,0,.012);const glass=add(door,new T.SphereGeometry(.165,28,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:'#cfe3e6',transparent:true,opacity:.3,roughness:.05,depthWrite:false}),.2,0,.01);glass.rotation.x=Math.PI/2;glass.scale.y=.28;glass.castShadow=false;add(door,slab(.025,.08,.02,.008),metal(),.385,0,.028);
  for(const x of [-.25,.25])for(const z of [-.21,.21])add(g,new T.CylinderGeometry(.025,.03,.03,12),rubber('#2c2e31'),x,.015,z);
  add(g,lathe([[0,0],[.055,0],[.06,.02],[.06,.13],[.03,.17],[.03,.2],[0,.2]],22),paint('#8fb0bd'),-.19,.862,-.05);add(g,slab(.13,.16,.09,.015),paint('#e6c56f'),.02,.94,-.06);add(g,slab(.1,.07,.004,.002),paint('#fff6e2'),.02,.945,-.014);bake(g);}
 {const g=at(room,5.6,-.14);g.name='LaundrySink';contactShade(g,1.0,.8,0,0,.5);for(const x of [-.31,.31])add(g,slab(.08,.5,.4,.012),concrete,x,.25,0);for(const [w,h,d,x,y,z]of [[.76,.05,.52,0,.52,0],[.76,.2,.05,0,.63,.235],[.76,.2,.05,0,.63,-.235],[.05,.2,.5,-.355,.63,0],[.05,.2,.5,.355,.63,0]])add(g,slab(w,h,d,.016),concrete,x,y,z);const w=add(g,new T.PlaneGeometry(.66,.42),water('#8fb4b8',{scale:3}),0,.655,0);w.rotation.x=-Math.PI/2;w.castShadow=false;w.userData.moves=true;
  add(g,pipe([[0,.72,-.23],[0,.95,-.24],[0,1.0,-.17],[0,.96,-.1],[0,.92,-.095]],.014),metal());add(g,slab(.09,.014,.02,.006),metal(),0,.99,-.23);const board=add(g,slab(.3,.4,.02,.008),wood('#cba27b'),-.12,.72,.11);board.rotation.x=-.75;for(let i=0;i<7;i++){const k=add(g,slab(.26,.012,.012,.005),wood('#dcb893'),-.12,.60+i*.036,.215-i*.034);}add(g,slab(.09,.035,.06,.015),china('#c7d7b4'),.27,.755,.235);}
 // the line itself, with room between the posts for a whole wash
 const line=new T.Group();line.name='Clothesline';line.userData.homeAction='clothesline';line.position.set(6.9,0,2.3);world.add(line);
 {const post=wood('#a68d70');for(const s of [-1,1]){add(line,leg(1.36,.03,.026),post,s*.98,.68,0);add(line,slab(.05,.045,.46,.014),post,s*.98,1.3,0);add(line,lathe([[0,.05],[.11,.045],[.14,0],[0,0]],22),concrete,s*.98,.02,0);}for(const z of [-.19,0,.19])add(line,pipe([[-.98,1.32,z],[0,1.295,z],[.98,1.32,z]],.0055,12),cloth('#efe6d4',[2,40],.5));contactShade(line,.4,.4,-.98,0,.35);contactShade(line,.4,.4,.98,0,.35);bake(line);}
 const pegs=add(room,lathe([[0,0],[.1,0],[.13,.13],[.122,.13],[.095,.012],[0,.012]],26),wood('#c4a273'),8.28,.02,.42);
 {const g=at(room,8.26,1.0);add(g,lathe([[0,0],[.13,0],[.16,.22],[.168,.225],[.168,.235],[.15,.23],[.12,.012],[0,.012]],30),paint('#8fb0bd'));add(g,pipe([[-.16,.2,0],[-.12,.3,.06],[.12,.3,.06],[.16,.2,0]],.005),metal());const pole=add(g,leg(1.0,.013,.013),wood('#cba27b'),.05,.55,-.03);pole.rotation.z=-.16;contactShade(g,.5,.5,0,0,.4);}
 const drain=add(room,new T.CylinderGeometry(.09,.09,.008,24),metal(),6.7,.025,.95);drain.castShadow=false;for(let i=-2;i<3;i++)add(room,slab(.11,.004,.009,.001),rubber('#2c2e31'),6.7,.03,.95+i*.024).castShadow=false;
 pottedPlant(room,5.42,2.62,{seed:21,clay:'#b8704e',leaf:'#6b9a3f',tall:.5,within:[5.16,9,-9,9]});pottedPlant(room,8.25,2.65,{seed:23,clay:'#a9684a',leaf:'#4f7f43',tall:.62});
 // a low fence on the two open sides
 {const n=[];for(const [x0,x1,z0,z1,,kind]of WALLS)if(kind==='fence'){const along=x1-x0>z1-z0,l=along?x1-x0:z1-z0;for(let u=.08;u<l;u+=.165)n.push(along?[x0+u,(z0+z1)/2,0]:[(x0+x1)/2,z0+u,Math.PI/2]);const rail=surface('paint','#e9e2d4',{axis:along?'x':'z'});for(const y of [.14,.36])add(room,along?slab(l,.05,.03,.01):slab(.03,.05,l,.01),rail,(x0+x1)/2-(along?0:.03),y,(z0+z1)/2-(along?.03:0));}
  const row=new T.InstancedMesh(picket(),surface('paint','#efe9dc',{axis:'y'}),n.length),m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);n.forEach(([x,z,a],i)=>row.setMatrixAt(i,m.compose(new T.Vector3(x,0,z),q.setFromAxisAngle(Y,a),new T.Vector3(1,.86,1))));row.castShadow=row.receiveShadow=true;row.raycast=()=>{};room.add(row);}
 bake(room);
 return {washer,drum,door,line};
}
export function furnishWings(world,{wardrobe,floors}){
 boardFloor(floors.dressing);boardFloor(floors.study);boardFloor(floors.gym);floors.laundry.material=surface('tile',floors.laundry.material.color,{share:false,scale:.95});
 dressing(world,wardrobe);const books=study(world),sport=gym(world),yard=laundry(world);let turned=0;
 // `drum` is how fast the washing turns, `open` its door, `belt` the speed underfoot in metres a second
 function update(dt,{drum=0,open=0,belt=0,using=''}={}){turned+=dt*drum;yard.drum.rotation.z=-turned;yard.door.rotation.y=-open*1.9;sport.belt.map.offset.y=(sport.belt.map.offset.y-dt*belt*1.25)%1;for(const [move,thing]of [['hula',sport.hoop],['rope',sport.rope],['ball',sport.football],['lift',sport.pair]])thing.visible=using!==move;}
 return {...books,...sport,...yard,update};
}
