import * as T from 'three';
import {pictureOnce,middled} from './picture.js?v=look43';
import {ROOMS,WALLS,FIXTURES,PLOTS,shopAt,roomOf} from './house-layout.js?v=look43';
import {homeAt} from './hood-data.js?v=look43';
import {CROPS} from './room-state.js?v=look43';
import {weatherFor,sunPhase,seasonLook,seasonIndex,skyMood} from './weather-state.js?v=look43';
import {skiMood} from './ski-state.js?v=look43';
import {slab,makeBed,makeWardrobe,makeLamp,dressBedroom,makeWindow,boardFloor,contactShade} from './bedroom.js?v=look43';
import {surface} from './surfaces.js?v=look43';
import {createScenery,swaying} from './scenery.js?v=look43';
import {createGardens} from './gardens.js?v=look43';
import {atSea} from './sea-data.js?v=look43';
import {farAt} from './far-places.js?v=look43';
import {furnishWings} from './rooms.js?v=look43';
import {raiseShell} from './house-shell.js?v=look43';
import {makeSofa,makeCounter,makeVanity,makeShower,roundRug,pottedPlant,raisedBed,cropGeometry,leafMat,flagstone,picket,add,leafBlade} from './furniture.js?v=look43';

export function createHouse(d){
 // Retain the rig, its attached accessories and studio lighting.
 for(const child of [...d.scene.children])if(child.isMesh){d.scene.remove(child);child.geometry.dispose();const materials=Array.isArray(child.material)?child.material:[child.material];materials.forEach(m=>m.dispose());}
 const world=new T.Group();d.scene.add(world);const targets=[],floors=[],cropGroups=[];
 const materials=new Map();
 function material(color){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.88}));return materials.get(color);}
 function box(w,h,depth,color,x,y,z,parent=world){const m=new T.Mesh(new T.BoxGeometry(w,h,depth),material(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function round(w,h,depth,color,x,y,z,parent=world){const m=new T.Mesh(new T.SphereGeometry(1,20,12),material(color));m.scale.set(w/2,h/2,depth/2);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function label(text,x,y,z,size=.38,color='#655746'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle=color;c.font='500 40px Thonburi, sans-serif';c.textBaseline='middle';middled(c,text,256,48);
  const tex=pictureOnce(canvas);tex.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false,depthTest:true,transparent:true}));sprite.position.set(x,y,z);sprite.scale.set(size*5.3,size,1);sprite.userData.overviewLabel=true;world.add(sprite);return sprite;
 }
 // What is planted round the place. The town and the pond add their own before anything is grown.
 const garden={trees:[[-7.4,-8.2,1.12],[8.4,-8.4,1.15],[13.9,-5.0,1.08]].map(([x,z,size],i)=>({x,z,size,seed:i+1})),bushes:[],flowers:[],bare:[(x,z)=>Math.abs(x+.15)<.5&&z>3&&z<7.6]};let scenery=null;
 const unseen=o=>{o.material=new T.MeshBasicMaterial({visible:false});o.castShadow=o.receiveShadow=false;return o;};
 const paint=(o,key)=>{o.userData.decorKey=key;o.material=o.material.clone();return o;};
 const land=box(19,.28,13,'#acbd98',0,-.26,1.5);unseen(land);floors.push(land);

 // The footing the house stands on, a hand's breadth proud of the walls.
 add(world,slab(17.5,.2,7.45,.03),surface('stone','#a99d8c'),0,-.088,-.5);
 add(world,slab(3.75,.2,3.95,.03),surface('stone','#a99d8c'),10.5,-.088,-2.27);
 contactShade(world,18.3,8.2,0,-.5,.5,-.052);contactShade(world,4.6,4.7,10.4,-2.27,.45,-.0525);
 const roomFloor={};for(const r of ROOMS){const floor=roomFloor[r.id]=paint(box(r.w,.09,r.d,r.color,r.x,-.025,r.z),'floor');floors.push(floor);label(r.name,r.x,.09,r.z+1.18,.29);}
 // Fine floorboards and bathroom tiles give each room a distinct surface.
 boardFloor(roomFloor.living);boardFloor(roomFloor.kitchen);roomFloor.bathroom.material=surface('tile',roomFloor.bathroom.material.color,{share:false,scale:1.25});
 const walls=WALLS.filter(w=>w[5]!=='fence').map(([a,b,c,e,h])=>{const wall=paint(box(b-a,h,e-c,h>1?'#e8decb':'#c7b9a0',(a+b)/2,h/2,(c+e)/2),'wall');const cap=new T.Mesh(slab(b-a+.05,.07,e-c+.05,.028),material('#f9f1dd'));cap.position.set((a+b)/2,h+.012,(c+e)/2);cap.castShadow=cap.receiveShadow=true;world.add(cap);return wall;});
 const bedroom=dressBedroom(world,{floor:roomFloor.bedroom,walls});
 // Windows, artwork and two small bedside plants.
 const panes=[bedroom.glass,makeWindow(world,2.1),makeWindow(world,7.5),makeWindow(world,10.0)];
 pottedPlant(world,-4.6,2.5,{seed:3,tall:.72,within:[-4.93,9,-9,2.9]});pottedPlant(world,.42,-3.55,{seed:5,clay:'#d8cfc0',leaf:'#5c8450',tall:.5,within:[.1,9,-3.94,9]});
 for(const [w,h,x,z]of [[4.85,.13,2.5,-3.875],[3.35,.13,-6.8,-3.875],[6.95,.13,8.6,-3.875],[.05,.13,-8.475,-2.25],[.05,.13,-8.475,1.25]]){const wide=w>1;add(world,slab(wide?w:.05,h,wide?.05:3.35,.02),material('#f6ecd9'),x,.08,z);}
 const wardrobe=new T.Group();wardrobe.name='wardrobe';wardrobe.userData.wardrobe=true;world.add(wardrobe);targets.push(wardrobe);wardrobe.position.set(-6.9,0,-3.7);makeWardrobe(wardrobe);
 const wings=furnishWings(world,{wardrobe,floors:roomFloor});targets.push(wings.washer,wings.line,...wings.grabs,wings.chair,wings.desk);
 const shell=raiseShell(world,{walls});
 const fixtureGroups={};
 for(const f of FIXTURES){const g=new T.Group();g.position.set(f.x,0,f.z);world.add(g);g.userData.fixture=f.id;fixtureGroups[f.id]=g;targets.push(g);
  if(f.id==='bed'){
   makeBed(g);
  }else if(f.id==='sofa'){
   makeSofa(g);contactShade(g,2.5,1.25,0,0,.6);
  }else if(f.id==='fridge'){
   contactShade(g,1.3,1.3,0,0,.6);   // the cabinet and its door are hung in activity-motion.js
  }else if(f.id==='counter'){
   makeCounter(g);contactShade(g,2.2,1.2,0,0,.6);
  }else if(f.id==='sink'){
   makeVanity(g);contactShade(g,1.5,.95,0,.03,.55);
  }else if(f.id==='shower'){
   makeShower(g);contactShade(g,1.6,1.7,0,0,.45);
  }
 }
 const rug=roundRug();rug.position.set(-2.6,.036,1.7);rug.scale.z=.7;world.add(rug);rug.userData.decorKey='rug';
 // A winding garden path and raised beds, kept clear for walking.
 {const stone=surface('stone','#b9ae9d',{scale:1.3,bump:1.6});let i=0;for(let z=3.36;z<6.9;z+=.56){const o=add(world,flagstone(.36+.04*Math.sin(i*2.3),.23,i),stone,-.15+.07*Math.sin(i*1.9),-.062,z);o.rotation.y=.12*Math.sin(i*3.1);i++;}}
 for(const p of PLOTS){const g=new T.Group();g.position.set(p.x,0,p.z);g.userData.plot=p.id;world.add(g);targets.push(g);const soil=raisedBed(g);const crops=new T.Group();g.add(crops);cropGroups.push({crops,soil,signature:''});label(String(p.id+1),p.x,.24,p.z+.35,.18,'#fff5df');}
 {const n=[];for(let x=-5.5;x<=5.5;x+=.19)if(Math.abs(x)>.95)n.push(x);const white=surface('paint','#efe9dc',{axis:'y'}),row=new T.InstancedMesh(picket(),white,n.length),m=new T.Matrix4(),q=new T.Quaternion();n.forEach((x,i)=>row.setMatrixAt(i,m.compose(new T.Vector3(x,.0,7.2),q.setFromEuler(new T.Euler(0,0,.016*Math.sin(i*5.3))),new T.Vector3(1,1+.03*Math.sin(i*3.7),1))));row.castShadow=row.receiveShadow=true;row.raycast=()=>{};world.add(row);
  const rail=surface('paint','#e9e2d4',{axis:'x'});for(const x of [-3.22,3.22])for(const y of [.12,.36])add(world,slab(4.62,.06,.035,.01),rail,x,y,7.17);for(const x of [-5.52,-3.2,3.2,5.52])add(world,slab(.09,.66,.09,.018),white,x,.2,7.13);}
 for(const [x,z,c]of [[-1.05,6.75,'#e8b9c4'],[-1.2,6.85,'#fff6ef'],[-.95,6.95,'#e8b9c4'],[.8,6.85,'#f0cf7c'],[.95,6.95,'#fff6ef'],[1.1,6.8,'#f0cf7c'],[-5.2,6.7,'#cbb7e0'],[-5.05,6.85,'#fff6ef'],[5.1,6.8,'#e8b9c4'],[5.25,6.6,'#fff6ef']])garden.flowers.push({x,z,color:c,size:1.15});
 for(const [x,z,r]of [[-8.95,2.2,.24],[-8.97,1.2,.21],[-8.95,.2,.24],[9.1,2.72,.30],[9.1,.55,.36],[-6.2,-4.7,.4],[-7.7,-4.66,.34],[6.1,-4.7,.36],[7.9,-4.68,.42],[9.6,-4.7,.34],[11.3,-4.68,.4],[7.6,3.6,.3],[-3.4,-4.7,.42],[-2.3,-4.65,.34],[.5,-4.7,.38],[1.4,-4.72,.36],[3.6,-4.7,.42]])garden.bushes.push({x,y:-.06,z,r});
 const lamp=new T.Group();world.add(lamp);lamp.position.set(-2.66,0,-3.6);const lightShade=makeLamp(lamp);const glow=new T.PointLight('#ffc27a',0,6.5,1.8);glow.position.y=1.32;lamp.add(glow);
 // One lamp for the whole house, and it goes where she goes: above her and a step towards whoever is looking.
 // Hung in the middle of each room it was behind her more often than not, and her face was the darkest thing there.
 const roomLight=new T.PointLight('#ffdcb2',0,9,1.6);roomLight.name='room-light';roomLight.position.set(0,2,0);world.add(roomLight);const overHer=new T.Vector3(),hearth={on:false,at:new T.Vector3(),power:0};
 // Petals, leaves and snow drift past the window, so the season reaches her even when she stays indoors.
 const centred=g=>g.translate(0,-.03,0),FALLING={'🌸':centred(leafBlade(.055,.05,{curl:.5,fold:.3})),'🍂':centred(leafBlade(.115,.062,{curl:.45,fold:.25})),'❄️':new T.IcosahedronGeometry(.017,1)};
 const drift=new T.InstancedMesh(FALLING['🍂'],new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9}),90),flake=new T.Matrix4(),flakeTurn=new T.Quaternion(),flakeAt=new T.Vector3(),flakeSize=new T.Vector3(1,1,1),flakeEuler=new T.Euler();{const c=new T.Color();for(let i=0;i<drift.count;i++)drift.setColorAt(i,c.setScalar(.78+(i*29%50)/50*.4));}
 drift.name='Drift';drift.raycast=()=>{};drift.frustumCulled=false;drift.visible=false;world.add(drift);
 const cropLeaf={lettuce:leafMat('#8fbf52'),carrot:leafMat('#6b9a3f'),pumpkin:leafMat('#5d8a3e'),stem:new T.MeshStandardMaterial({color:'#86a254',roughness:.7}),gourd:new T.MeshStandardMaterial({color:'#d9822f',roughness:.45}),root:new T.MeshStandardMaterial({color:'#e0772c',roughness:.6})};
 const marker=new T.Mesh(new T.RingGeometry(.2,.26,40),new T.MeshBasicMaterial({color:'#fff7d1',side:T.DoubleSide}));marker.rotation.x=-Math.PI/2;marker.position.y=.08;marker.visible=false;world.add(marker);
 const bubbles=new T.Group();world.add(bubbles);for(let i=0;i<10;i++){const b=round(.1,.1,.1,'#dbf4ed',0,0,0,bubbles);b.userData.phase=i*2.3;}bubbles.visible=false;
 const hemi=d.scene.children.find(o=>o.isHemisphereLight),[sun,faceFill]=d.scene.children.filter(o=>o.isDirectionalLight);
 const NOON=new T.Color('#fff3e4'),GOLD=new T.Color('#ffbe85'),MOON=new T.Color('#8fa9d6'),EVENING=new T.Color('#ffd3ad'),SKYLIGHT=hemi.color.clone(),DUSK=new T.Color('#a9b6d6'),OVERCAST=new T.Color('#dbe3ea'),sunWay=new T.Vector3(),moonWay=new T.Vector3();
 sun.position.set(-3,9,7);sun.shadow.camera.left=-11;sun.shadow.camera.right=11;sun.shadow.camera.top=11;sun.shadow.camera.bottom=-11;d.scene.add(sun.target);sun.shadow.camera.far=30;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0003;
 d.camera.far=600;d.camera.updateProjectionMatrix();
 // Bright in a room at home or at whichever shop she is in; out of doors only enough to find her by.
 const INDOORS=8,OUTDOORS=3.2;
 function update(s,time,activity,riding=null,her=null){
  // Shadows fall wherever one is looking, in whole metres so they do not swim as the camera drifts.
  const look0=d.controls.target,shore=atSea(look0)||farAt(look0)==='camp',slopes=farAt(look0)==='ski',sx=Math.round(look0.x),sz=Math.round(look0.z),sy=slopes?Math.max(0,Math.round(look0.y-1)):0;sun.target.position.set(sx,sy,sz);
  const overview=!document.body.classList.contains('immersive')&&d.camera.position.distanceTo(d.controls.target)>20;world.children.forEach(o=>{if(o.userData.overviewLabel)o.visible=overview;});
  // Tone mapping is on, so the sun does the shaping and ambient stays low; lifting both only flattens the scene again.
  const weather=weatherFor(s.day),look=seasonLook(s.day),phase=sunPhase(s.minute,s.day),daylight=phase.daylight;const orbit=phase.angle;
  // Low and golden from the left in the morning, high at noon, low again from the right; after dark the same lamp is the moon.
  const height=Math.max(0,Math.cos(orbit)),low=1-T.MathUtils.smoothstep(height,.12,.72);sun.position.set(sx+Math.sin(orbit)*(daylight>0?8.5:-4),sy+4.2+height*6,sz+6.5);sun.color.copy(NOON).lerp(GOLD,low).lerp(MOON,1-daylight);hemi.color.copy(SKYLIGHT).lerp(DUSK,1-daylight);
  scenery??=createScenery(d.scene,world,{trees:garden.trees,bushes:garden.bushes,flowers:garden.flowers,bare:(x,z)=>garden.bare.some(f=>f(x,z)),floors});
  const mood=slopes?skiMood(skyMood(s.minute,s.day)):skyMood(s.minute,s.day),index=seasonIndex(s.day);scenery.season(index);garden.verge?.color.copy(scenery.ground.material.color);
  // Under cloud the light comes from everywhere and the shadows lose their edges; rain takes more of it away.
  const dull=scenery.update({camera:d.camera,focus:look0,time,night:1-daylight,low,mood,sun:sunWay.set(Math.sin(orbit)*8.5,-.4+height*9,shore?-9:6.5),moon:moonWay.set(-Math.sin(orbit)*4,3+Math.max(0,-Math.cos(orbit))*5,shore?-9:6.5)});
  hemi.intensity=.06+dull*.40+daylight*(.8-.26*dull);hemi.color.lerp(OVERCAST,dull*daylight*.7);sun.intensity=.2+dull*(1-daylight)*.1+daylight*(2.4-1.45*dull)*(1-.32*mood.rain);sun.color.lerp(OVERCAST,dull*daylight*.75);sun.shadow.intensity=1-.5*dull;sun.shadow.radius=1+3.5*dull;d.scene.environmentIntensity=.05+daylight*.22;const night=1-daylight;{const p=riding??s.position,indoors=riding??roomOf(p)??shopAt(p)??homeAt(p);const fair=farAt(p)==='fair';roomLight.intensity+=(night*(hearth.on?hearth.power:s.sleeping?0:indoors?INDOORS:fair?10:farAt(p)==='camp'?7:OUTDOORS)-roomLight.intensity)*(hearth.on?.35:.12);const at=riding??her??p;overHer.set(d.camera.position.x-at.x,0,d.camera.position.z-at.z).setLength(fair?2.2:1.25);overHer.x+=at.x;overHer.y=(fair?1.45:2)+Math.max(0,(at.y??0)-.4);overHer.z+=at.z;roomLight.position.lerp(hearth.on?hearth.at:overHer,riding?.6:.12);}{const on=s.sleeping?.3*night:T.MathUtils.smoothstep(night,.25,.8);glow.intensity=on*7;lightShade(on);wings.shade(on);shell.lit(on);for(const glass of panes){glass.emissive.set('#bfdcec').lerp(OVERCAST,dull*.6).lerp(MOON,night);glass.emissiveIntensity=.12+.35*daylight*(1-.35*mood.rain)+.1*night;}const bed=fixtureGroups.bed;bedroom.underBed.position.set(bed.position.x,.0235,bed.position.z);bedroom.underBed.rotation.z=bed.rotation.y;faceFill.intensity=.8-.35*night;d.look?.dim(night);}rug.material.color.set(s.home?.decor.rug??(s.rug==='peach'?'#e3bca8':'#c5cfb0'));
  drift.visible=!!look.drift&&!weather.rain&&!weather.snow;
  if(drift.visible){drift.geometry=FALLING[look.icon]??FALLING['🍂'];drift.material.color.set(look.drift);for(let i=0;i<drift.count;i++){const seed=i*.57,x=((i*37%90)/90-.5)*15,z=i%2?-4.6-(i%5)*.6:3.4+(i%9)*.62;flakeAt.set(x+Math.sin(time*.55+seed)*.55,6.1-((time*look.fall+seed*1.9)%6.1),z);flakeEuler.set(time*1.1+seed,time*.6+seed,Math.sin(time*.7+seed));drift.setMatrixAt(i,flake.compose(flakeAt,flakeTurn.setFromEuler(flakeEuler),flakeSize));}drift.instanceMatrix.needsUpdate=true;}
  PLOTS.forEach((p,i)=>{const state=s.plots[i],v=cropGroups[i],c=CROPS.find(c=>c.id===state?.crop),stage=!state?0:state.growth>=c.seconds?3:state.growth>c.seconds*.45?2:1;const sig=`${state?.crop}:${stage}:${state?.watered}`;if(sig===v.signature)return;v.signature=sig;for(const child of [...v.crops.children]){v.crops.remove(child);child.geometry.dispose();}v.soil.material.color.set(state?.watered?'#54402f':'#7a5d45');v.soil.material.roughness=state?.watered?.62:1;if(!c||!stage)return;const kind=c.id==='lettuce'||c.id==='pumpkin'?c.id:'carrot',g=cropGeometry(kind,stage,p.id+1);add(v.crops,g.leaves,cropLeaf[kind]);if(g.stems)add(v.crops,g.stems,cropLeaf.stem);if(g.fruit)add(v.crops,g.fruit,kind==='pumpkin'?cropLeaf.gourd:cropLeaf.root);});
  grounds.update(time,{index,night,rain:mood.rain});
  bubbles.visible=false; // Interaction-local water and foam live in activity-motion.js.
 }
 const grounds=createGardens({world,targets,floors,garden,sway:swaying});
 return {world,hearth,targets,floors,fixtureGroups,wings,shell,marker,garden,grounds,unseen,update};
}
