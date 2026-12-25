import * as T from 'three';
import {pictureOf} from './picture.js?v=look33';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {flagstone} from './furniture.js?v=look33';
import {createNeighbor} from './neighbor-models.js?v=look33';
import {TOWN_PLACES,TOWN_HOUSES,TOWER,FOUNTAIN,WISHES,LAMPS,BENCHES,TREES,STALLS,NEIGHBORS} from './town-data.js?v=look33';
import {sunPhase} from './weather-state.js?v=look33';
import {findPath,walkable,STREET,FOOD,SHOPS} from './house-layout.js?v=look33';
import {npcRoutine} from './npc-state.js?v=look33';
import {surface,water as waterSurface} from './surfaces.js?v=look33';
import {TOWNSFOLK,folkRoutine,folkOut,CART,cartAt} from './town-life-state.js?v=look33';
export function createTown(house){
 const world=new T.Group();house.world.add(world);const targets=[],floors=[],neighbors=[];
 // What a colour in this file is made of. Anything not named is painted board, or somebody's coat.
 const MADE_OF={};const madeOf=(kind,colours,more)=>{for(const [from,to]of Object.entries(colours))MADE_OF[from]=[kind,to,more];};
 madeOf('plaster',{'#f3e8cf':'#eadfc8','#e7d9c4':'#dccbb0','#f3dfd6':'#ead2c4'});madeOf('stone',{'#efe2ca':'#d8cbb4','#cbb69a':'#a99c88','#d5c0a2':'#c3b59d','#c8b69b':'#b9ad9a','#d9c7aa':'#c6baa6','#c1a385':'#a2968a'},{scale:1.3});madeOf('brick',{'#c79b84':'#a8654c'},{scale:1.4});
 madeOf('wood',{'#d4bd98':'#b9966a','#b98f62':'#a3764b','#d3ae7e':'#c09361','#b29a7f':'#7d5f45','#b59879':'#9b7653','#b59170':'#8f6b4b','#cdb591':'#a88559','#a68b6b':'#87674a','#b08f6c':'#96704c','#8d7154':'#6f5238'});madeOf('wood',{'#a08462':'#7f6043','#8f7a63':'#6a5140'},{axis:'y'});madeOf('metal',{'#7d7468':'#3d4245'},{roughness:.5,metalness:.55});
 const mats=new Map(),mat=c=>{if(!mats.has(c)){const [kind,to,more]=MADE_OF[c]??[];mats.set(c,kind?surface(kind,to,more):new T.MeshStandardMaterial({color:c,roughness:.8}));}return mats.get(c);};
 const ROOFS={market:'#6f7f78',seedShop:'#b0693f',teahouse:'#7a5148',milo:'#7c6048',poppy:'#a4553f'},awningCloth=new Map(),awningOf=c=>{if(!awningCloth.has(c))awningCloth.set(c,surface('cloth',c,{bump:.6}));return awningCloth.get(c);};
 const garden=house.garden;garden.trees.push(...TREES.map(([x,z,size],i)=>({x,z,size:size*1.32,seed:20+i})));
 const flower=(x,y,z,color,size,g=world)=>{g.updateWorldMatrix(true,false);const p=g.localToWorld(new T.Vector3(x,y,z));garden.flowers.push({x:p.x,y:p.y-.2*size,z:p.z,color,size});};
 function box(w,h,d,c,x,y,z,g=world){const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 function ball(w,h,d,c,x,y,z,g=world){const o=new T.Mesh(new T.SphereGeometry(1,20,12),mat(c));o.position.set(x,y,z);o.scale.set(w/2,h/2,d/2);o.castShadow=true;g.add(o);return o;}
 function label(text,x,y,z,width=3,color='#65513e'){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;const c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='500 46px Thonburi, sans-serif';c.fillText(text,384,64);const tex=pictureOf(canvas);tex.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tex,depthWrite:false,depthTest:true}));s.position.set(x,y,z);s.scale.set(width,width/6,1);s.userData.overviewLabel=true;world.add(s);return s;}
 // Seen from far off, every shop has its name over it on a small card, always the same size on the screen. A tap on the
 // card is a tap on the shop.
 const cards=[];function card(emoji,text,x,y,z,data){const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true}),q=25*Math.min(3,globalThis.devicePixelRatio||1)/68,font=`600 ${40*q}px "Noto Sans Thai",Thonburi,sans-serif`,words=emoji+' '+text;c.font=font;const w=Math.ceil(c.measureText(words).width+44*q),h=Math.round(68*q);canvas.width=w;canvas.height=h;c.fillStyle='rgba(255,250,240,.96)';c.beginPath();c.roundRect(1,1,w-2,h-2,h/2-1);c.fill();c.strokeStyle='#d9c7a6';c.lineWidth=2;c.stroke();c.font=font;c.fillStyle='#4b4034';c.textAlign='center';c.textBaseline='middle';c.fillText(words,w/2,h/2+3*q);
  const map=pictureOf(canvas);map.minFilter=T.LinearFilter;map.generateMipmaps=false;map.colorSpace=T.SRGBColorSpace;const o=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false,transparent:true,sizeAttenuation:false,fog:false,toneMapped:false}));o.center.set(.5,0);o.position.set(x,y,z);o.renderOrder=20;Object.assign(o.userData,data,{overviewLabel:true,card:w/h,y});world.add(o);targets.push(o);cards.push(o);}
 for(const r of SHOPS)card(r.emoji,r.short??r.name,(r.x0+r.x1)/2,2.75,r.z0,{homeAction:r.action});for(const p of TOWN_PLACES)card(p.icon,p.short,p.x,p.turn?4.5:4.9,p.z,{town:p.id});
 // `tall` is the height of the picture in points, `fov` how much of the world it takes in
 function sizeCards(tall,fov,small){const h=(small?17:25)/tall*2*Math.tan(fov*Math.PI/360);cards.forEach((o,i)=>{o.scale.set(h*o.userData.card,h,1);o.position.y=o.userData.y+(small&&i%2&&o.userData.homeAction?1.5:0);});}
 // ---- the green in front of her house. Nothing on it is taller than a flower, so nothing ever hides the house ----
 floors.push(house.unseen(box(17,.22,11.3,'#b5c39a',0,-.17,12.8)));
 for(const x of [-.95,.95]){box(.17,1.35,.17,'#d4bd98',x,.62,7.2);box(.24,.05,.24,'#b98f62',x,1.31,7.2);const top=ball(.17,.17,.17,'#d4bd98',x,1.40,7.2);top.castShadow=true;}
 {const stone=surface('stone','#b9ae9d',{scale:1.3,bump:1.6}),stones=[];const lay=(x,z,turn,n)=>{const g=flagstone(.37+.05*Math.sin(n*2.1),.25,n);g.rotateY(turn);g.translate(x,-.062,z);stones.push(g);garden.bare.push((a,b)=>Math.hypot(a-x,b-z)<.34);};
  for(let i=0;i<4;i++)lay((i%2-.5)*.08,7.55+i*.55,.1*Math.sin(i*2),40+i);for(let i=0;i<13;i++){const k=i/12;lay(.55+k*7.1,9.55+k*5.55+Math.sin(k*Math.PI)*.9,-.6+Math.sin(i)*.2,50+i);}
  const path=new T.Mesh(mergeGeometries(stones),stone);path.receiveShadow=true;world.add(path);}
 const picnic=new T.Group();picnic.name='PicnicLawn';picnic.position.set(-4.3,0,13.6);world.add(picnic);for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(.36,.02,.36,(i+j)%2?'#f6ead3':'#dba9a0',-.9+i*.36,-.02,-.54+j*.36,picnic);box(.46,.24,.32,'#b98f62',.62,.1,.3,picnic);box(.5,.05,.36,'#d3ae7e',.62,.24,.3,picnic);
 for(let i=0;i<46;i++){const a=i*2.399,r=1.2+Math.sqrt(i/46)*7.2,x=Math.cos(a)*r,z=13+Math.sin(a)*r*.62;if(Math.abs(x)>8.1||z<8.2||z>18||x<-6&&z<10.4||Math.hypot(x+4.3,z-13.6)<1.5)continue;for(let k=0;k<3;k++)garden.flowers.push({x:x+Math.sin(i+k*2.1)*.16*k,z:z+Math.cos(i*1.3+k*2.1)*.16*k,color:['#e79aa2','#f2c65f','#fbf6ee','#b99fd6'][i%4],size:.95});}
 garden.bare.push((x,z)=>Math.abs(x+4.25)<1.25&&Math.abs(z-13.65)<.9,(x,z)=>x<-7.4&&x>-32.4&&z>7.45&&z<10.05,(x,z)=>x<-9.5&&x>-30.4&&z>5.9&&z<7.6,(x,z)=>x<-27.1&&x>-28.6&&z>7&&z<15.6,(x,z)=>x<-14.9&&x>-26.3&&z>9.7&&z<14.3,(x,z)=>[...TOWN_PLACES,...TOWN_HOUSES,TOWER].some(p=>Math.hypot(x-p.x,z-p.z)<1.9));

 const paved=(o,kind,color)=>{o.material=surface(kind,color,{scale:kind==='cobble'?1.35:1});return o;};
 // ---- the town: west of her house, one street of houses round a square, open towards the camera ----
 const glass=new T.MeshStandardMaterial({color:'#b9d4c8',roughness:.45,emissive:'#ffce7a',emissiveIntensity:0}),bulb=new T.MeshStandardMaterial({color:'#fff3cf',roughness:.6,emissive:'#ffd58a',emissiveIntensity:0});
 floors.push(house.unseen(box(23.9,.22,15.8,'#b9c69e',-20.45,-.17,9.5)));
 floors.push(paved(box(23.6,.03,2.3,'#cfc0a8',-19.4,-.045,8.75),'cobble','#a89c8b'));                     // the street
 floors.push(paved(box(20.6,.05,1.15,'#efe5d3',-19.9,-.035,6.62),'stone','#c8bfb0'));                    // the pavement along the shops
 floors.push(paved(box(1.15,.05,8.2,'#efe5d3',-27.85,-.035,11.3),'stone','#c8bfb0'));
 floors.push(paved(box(11.2,.03,4.4,'#e3d6bf',-20.6,-.045,12),'stone','#b3a794'));                       // the square
 // the shopping street, and the ways to it
 floors.push(house.unseen(box(25.6,.22,15.4,'#b9c69e',-20,-.17,24.8)));{const L=STREET.lane;floors.push(paved(box(L.x1-L.x0,.05,L.z1-L.z0,'#cfc0a8',(L.x0+L.x1)/2,-.047,(L.z0+L.z1)/2),'cobble','#a89c8b'),paved(box(FOOD.x1-FOOD.x0+.3,.05,FOOD.front-FOOD.z1,'#efe5d3',(FOOD.x0+FOOD.x1)/2,-.045,(FOOD.front+FOOD.z1)/2),'stone','#cdc2b0'),paved(box(FOOD.x1*-1-7.4,.05,FOOD.front-FOOD.z1,'#efe5d3',(FOOD.x1-7.4)/2,-.046,(FOOD.front+FOOD.z1)/2),'stone','#cdc2b0'));for(const w of STREET.ways)floors.push(paved(box(w.x1-w.x0,.05,w.z1-w.z0,'#cfc0a8',(w.x0+w.x1)/2,-.049,(w.z0+w.z1)/2),'cobble','#b1a593'));
  garden.bare.push((x,z)=>x>L.x0-.1&&x<L.x1+.1&&z>L.z0-.1&&z<L.z1+.1,(x,z)=>x>FOOD.x0-.2&&x<-7.3&&z>FOOD.z1-.2&&z<FOOD.front+.1,(x,z)=>STREET.ways.some(w=>x>w.x0-.05&&x<w.x1+.05&&z>w.z0&&z<w.z1));}
 {const tile=new T.InstancedMesh(new T.BoxGeometry(1,.012,1),surface('stone','#ffffff',{scale:1.4,bump:1.2}),420),m=new T.Matrix4(),c=new T.Color();let n=0;
  const lay=(x,z,w,d,tone)=>{if(n<420){m.makeScale(w,1,d).setPosition(x,-.017,z);tile.setMatrixAt(n,m);tile.setColorAt(n++,c.set(tone));}};
   for(let i=0;i<20;i++)for(let j=0;j<7;j++)lay(-25.7+i*.54,10.25+j*.58,.505,.545,['#c9bca8','#bcae99','#d0c5b3','#b5a896'][(i*3+j*5+(i*j)%3)%4]);
  tile.count=n;tile.receiveShadow=true;world.add(tile);}
 // One mesh for each colour of a thing that never moves: a street of small boxes would be a thousand of them.
 function settle(g){
  g.updateMatrixWorld(true);const inverse=g.matrixWorld.clone().invert(),by=new Map(),gone=[];
  g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.userData.keep)return;(by.get(o.material)??by.set(o.material,[]).get(o.material)).push(o);gone.push(o);});
  for(const [material,list]of by){const pos=[],nor=[],idx=[],v=new T.Vector3(),n=new T.Matrix3(),m=new T.Matrix4();
   for(const o of list){m.multiplyMatrices(inverse,o.matrixWorld);n.getNormalMatrix(m);const p=o.geometry.attributes.position,q=o.geometry.attributes.normal,from=pos.length/3;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(n).normalize();nor.push(v.x,v.y,v.z);}
    if(o.geometry.index)for(const i of o.geometry.index.array)idx.push(i+from);else for(let i=0;i<p.count;i++)idx.push(from+i);}
   const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geometry.setIndex(idx);
   const one=new T.Mesh(geometry,material);one.castShadow=one.receiveShadow=true;g.add(one);}
  for(const o of gone){o.removeFromParent();o.geometry.dispose();}return g;}
 function board(text,w,h,x,y,z,g,back='#fff6e2',ink='#6b523c'){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.round(512*h/w);const c=canvas.getContext('2d',{willReadFrequently:true});c.fillStyle=back;c.fillRect(0,0,512,canvas.height);c.strokeStyle=ink;c.lineWidth=5;c.strokeRect(9,9,494,canvas.height-18);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';let size=canvas.height*.56;do{c.font=`600 ${size}px Thonburi, sans-serif`;size-=2;}while(c.measureText(text).width>460&&size>12);c.fillText(text,256,canvas.height*.53);
  const map=pictureOf(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.9}));o.position.set(x,y,z);o.userData.keep=true;g.add(o);return o;}
 const pane=(w,h,x,y,z,g)=>{box(w+.14,h+.14,.05,'#fbf3e0',x,y,z,g);const o=box(w,h,.06,'#fff',x,y,z+.012,g);o.material=glass;box(.04,h,.07,'#fbf3e0',x,y,z+.02,g);box(w,.04,.07,'#fbf3e0',x,y,z+.02,g);};
 function gable(w,d,h,wall,roofing,y,g){const roof='#fbf3e0';const s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,h);s.closePath();const e=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});e.rotateY(Math.PI/2);e.translate(-w/2,0,0);const inside=new T.Mesh(e,[mat(wall),mat(wall)]);inside.position.y=y;inside.castShadow=true;g.add(inside);
  const slope=Math.hypot(d/2,h)+.28;for(const side of [-1,1]){const o=box(w+.44,.11,slope,roof,0,y+h/2-.02,side*(d/4+.06),g);o.rotation.x=side*Math.atan2(h,d/2);o.material=roofing;const eave=box(w+.40,.09,.05,'#fbf3e0',0,y+.0,side*(d/2+.14),g);eave.castShadow=false;}const cap=box(w+.46,.09,.2,roof,0,y+h+.045,0,g);cap.material=roofing;}
 // A house on the street: rooms over whatever is below, flowers under the windows, a gable on top.
 function townHouse(p,name){const g=new T.Group();g.position.set(p.x,0,p.z);g.rotation.y=p.turn??0;g.name=name;world.add(g);const front=p.d/2,low=1.95,up=p.floors===1?0:1.8,top=low+up,wall=p.wall;
  box(p.w+.1,.2,p.d+.1,'#c1a385',0,.05,0,g);box(p.w,low,p.d,wall,0,low/2+.05,0,g);if(up){box(p.w+.1,.1,p.d+.1,'#fbf3e0',0,low+.05,0,g);box(p.w,up,p.d,wall,0,low+up/2,0,g);}
  for(const x of [-1,1])box(.12,top,.12,'#fbf3e0',x*(p.w/2-.02),top/2,front-.02,g);
  gable(p.w,p.d,p.d*.42,wall,surface('roof',ROOFS[p.id]??'#8a5a44'),top,g);box(.34,.9,.34,'#c79b84',p.w*.28,top+p.d*.42-.05,-p.d*.16,g);box(.42,.1,.42,'#fbf3e0',p.w*.28,top+p.d*.42+.42,-p.d*.16,g);
  if(up){const n=p.w>3.6?3:2;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(p.w/n);pane(.62,.72,x,low+1.14,front+.01,g);for(const s of [-1,1])box(.17,.78,.05,p.roof,x+s*.46,low+1.14,front+.02,g);box(.86,.13,.2,'#b59170',x,low+.66,front+.1,g);for(let k=0;k<9;k++)flower(x-.36+k*.09,low+.80+.05*Math.sin(k*2.3),front+.1+.05*Math.sin(k*4.1),['#e58f9a','#f2c65f','#fbf6ee','#b99fd6'][(k+i)%4],.95,g);{const p=g.localToWorld(new T.Vector3(x,low+.70,front+.1));for(const s of [-.22,0,.22]){const q=g.localToWorld(new T.Vector3(x+s,low+.68,front+.1));garden.bushes.push({x:q.x,y:q.y,z:q.z,r:.15,h:.13});}}}}
  return g;}
 for(const place of TOWN_PLACES){const g=townHouse({...place,wall:'#f3e8cf',roof:place.color},`shop-${place.id}`),front=place.d/2,k=place.w/4.5;g.userData.town=place.id;targets.push(g);
  box(.8,1.45,.06,'#b29a7f',.95*k+.12,.85,front+.02,g);{const o=box(.58,.62,.07,'#fff',.95*k+.12,1.2,front+.05,g);o.material=glass;}ball(.06,.06,.06,'#f7edd4',1.2*k+.16,.86,front+.1,g);
  pane(1.8*k,.9,-.85*k,1.12,front+.02,g);
  for(let i=0;i<9;i++){const aw=box(place.w/9,.08,1.05,i%2?'#fff1dc':place.color,-place.w/2+(i+.5)*place.w/9,1.76,front+.36,g);aw.rotation.x=.2;aw.material=awningOf(i%2?'#f1e6d2':place.color);box(place.w/9,.2,.06,i%2?'#fff1dc':place.color,aw.position.x,1.56,front+.88,g);}
  box(2.1*k,.6,.42,'#b59879',-.85*k,.32,front+.24,g);box(2.25*k,.07,.5,'#f3e1c0',-.85*k,.65,front+.24,g);
  for(let i=0;i<5;i++){const x=(-1.62+i*.385)*k;if(place.id==='market')ball(.27,.24,.27,['#d98f6f','#a9bd83','#e6c56f'][i%3],x,.79,front+.26,g);else if(place.id==='seedShop'){box(.24,.31,.08,'#e5d7b5',x,.85,front+.26,g);ball(.11,.16,.03,'#86a274',x,.88,front+.31,g);}else{ball(.25,.2,.25,i%2?'#c98f86':'#e3c390',x,.78,front+.26,g);}}
  board(place.name,place.w*.74,.42,0,2.24,front+.075,g);
  settle(g);
 }
 for(const h of TOWN_HOUSES){const g=townHouse(h,'house-'+h.id),front=h.d/2;box(1.02,1.56,.06,'#fbf3e0',-.1,.88,front+.01,g);box(.8,1.42,.07,h.roof,-.1,.82,front+.03,g);ball(.07,.07,.07,'#f7edd4',.2,.84,front+.08,g);box(1.1,.1,.5,'#d9c6a8',-.1,.05,front+.25,g);box(1.25,.08,.6,h.roof,-.1,1.78,front+.28,g);pane(.5,.62,h.w/2-.5,1.15,front+.01,g);pane(.5,.62,-h.w/2+.46,1.15,front+.01,g);board(h.name,.86,.24,-.1,1.96+.02,front+.06,g);box(.24,.3,.2,'#c98f86',h.w/2-.1,.86,front+.34,g);box(.06,.75,.06,'#a08462',h.w/2-.1,.38,front+.34,g);settle(g);}
 // The clock tower: seen from anywhere, and it tells her time.
 const tower=new T.Group();tower.name='ClockTower';tower.position.set(TOWER.x,0,TOWER.z);world.add(tower);const body=new T.Group();tower.add(body);
 box(TOWER.w+.3,.3,TOWER.d+.3,'#cbb69a',0,.1,0,body);box(TOWER.w,5.1,TOWER.d,'#efe2ca',0,2.6,0,body);for(const y of [2,3.75])box(TOWER.w+.16,.12,TOWER.d+.16,'#d5c0a2',0,y,0,body);box(1,1.6,.08,'#8f7a63',0,.85,TOWER.d/2+.02,body);pane(.5,.8,0,2.9,TOWER.d/2+.01,body);
 box(TOWER.w+.4,.18,TOWER.d+.4,'#d5c0a2',0,5.2,0,body);{const o=new T.Mesh((()=>{const g=new T.ConeGeometry(1.95,1.9,4).toNonIndexed();g.computeVertexNormals();return g;})(),surface('roof','#5f747a'));o.rotation.y=Math.PI/4;o.position.y=6.2;o.castShadow=true;body.add(o);}ball(.2,.2,.2,'#e6c56f',0,7.2,0,body);
 for(const [x,z,a]of [[0,TOWER.d/2,0],[TOWER.w/2,0,Math.PI/2]]){const o=new T.Mesh(new T.CylinderGeometry(.72,.72,.1,36),mat('#a08462'));o.rotation.set(Math.PI/2,0,-a,'YXZ');o.rotation.set(Math.PI/2,0,0);const f=new T.Group();f.position.set(x,4.5,z);f.rotation.y=a;body.add(f);f.add(o);const w=new T.Mesh(new T.CylinderGeometry(.62,.62,.12,36),mat('#fffaf0'));w.rotation.x=Math.PI/2;f.add(w);for(let i=0;i<12;i++){const q=i*Math.PI/6;box(.05,i%3?.08:.15,.02,'#6b523c',Math.sin(q)*.5,Math.cos(q)*.5,.07,f).rotation.z=-q;}}
 settle(body);
 const hands=[];for(const [x,z,a]of [[0,TOWER.d/2,0],[TOWER.w/2,0,Math.PI/2]]){const f=new T.Group();f.position.set(x,4.5,z);f.rotation.y=a;tower.add(f);const pair=[[.07,.3],[.045,.45]].map(([w,l],i)=>{const o=new T.Group();o.position.z=.085+i*.02;box(w,l,.02,'#5d4937',0,l/2-.04,0,o);f.add(o);return o;});hands.push(pair);}
 // Lamps, benches, trees, stalls and flags: what makes it a place to be rather than a row of doors.
 const street=new T.Group();street.name='TownStreet';world.add(street);
 for(const [x,z]of LAMPS){box(.2,.12,.2,'#7d7468',x,.02,z,street);box(.07,2.15,.07,'#7d7468',x,1.08,z,street);box(.34,.05,.34,'#7d7468',x,2.46,z,street);const o=ball(.25,.3,.25,'#fff',x,2.27,z,street);o.material=bulb;}
 for(const [x,z,turn]of BENCHES){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=turn;street.add(g);box(1.15,.07,.4,'#b98f62',0,.36,0,g);box(1.15,.3,.06,'#b98f62',0,.6,-.19,g);for(const s of [-.45,.45])box(.07,.36,.34,'#7d7468',s,.17,0,g);}
 STALLS.forEach(([x,z],i)=>{const g=new T.Group();g.position.set(x,0,z);street.add(g);const color=['#d9a79c','#a9bfa0'][i%2];box(2,.65,.7,'#b59879',0,.33,0,g);box(2.15,.07,.85,'#f3e1c0',0,.69,0,g);for(const a of [-1,1])for(const b of [-1,1])box(.06,1.75,.06,'#a08462',a*1,.88,b*.45,g);for(let k=0;k<7;k++)for(const b of [-1,1]){const o=box(2.3/7,.06,.72,k%2?'#fff1dc':color,-1.15+(k+.5)*2.3/7,1.86,b*.3,g);o.rotation.x=b*.38;o.material=awningOf(k%2?'#f1e6d2':color);}for(let k=0;k<8;k++)ball(.25,.23,.25,i?['#f3d59d','#dda6a0','#c9b5d3','#f7eee0'][k%4]:['#d98f6f','#a9bd83','#e6c56f','#c7746a'][k%4],-.84+k*.24,.82,(k%2-.5)*.26,g);});
 for(const [a,b]of [[LAMPS[0],LAMPS[1]],[LAMPS[1],LAMPS[2]]])for(let i=1;i<13;i++){const k=i/13,o=new T.Mesh(new T.ConeGeometry(.12,.26,3),mat(['#dda6a0','#f3d59d','#a9bfa0','#b9cfd6','#c9b5d3'][i%5]));o.position.set(a[0]+(b[0]-a[0])*k,2.25-Math.sin(k*Math.PI)*.42,a[1]+(b[1]-a[1])*k);o.rotation.x=Math.PI;o.scale.z=.12;street.add(o);}
 for(let i=0;i<30;i++){const x=-31.4+i*.73;if(TREES.some(t=>Math.hypot(t[0]-x,t[1]-16.7)<.5)||STREET.ways.some(w=>x>w.x0-.35&&x<w.x1+.35))continue;garden.bushes.push({x,y:-.06,z:16.85+.05*Math.sin(i*2.7),r:.36+.05*Math.sin(i*1.9),h:.42});if(i%2)garden.flowers.push({x:x+.1,z:16.4,color:i%4===1?'#e58f9a':'#f2c65f',size:1.1});}
 for(const [x,z]of [[-9.6,7.35],[-9.6,10.15]]){box(.3,2.5,.3,'#cdb591',x,1.2,z,street);ball(.34,.34,.34,'#faf0d8',x,2.6,z,street);}box(.16,.2,2.9,'#cdb591',-9.6,2.4,8.75,street);
 settle(street);
 for(const side of [-1,1]){const o=board('เวอร์ซาลาเต้',1.9,.48,-9.6+side*.1,2.72,8.75,world,'#1f4238','#e3c078');o.rotation.y=side*Math.PI/2;}label('เวอร์ซาลาเต้',-9.6,3.6,8.75,2.6);
 const base=new T.Mesh(new T.CylinderGeometry(.98,1.08,.3,40),mat('#c8b69b'));base.position.set(FOUNTAIN.x,.1,FOUNTAIN.z);base.castShadow=base.receiveShadow=true;world.add(base);const water=new T.Mesh(new T.CylinderGeometry(.84,.84,.035,40),waterSurface('#5f8f93',{scale:2.2,opacity:.9}));water.position.set(FOUNTAIN.x,.26,FOUNTAIN.z);world.add(water);ball(.28,.7,.28,'#d9c7aa',FOUNTAIN.x,.5,FOUNTAIN.z);ball(.7,.1,.7,'#d9c7aa',FOUNTAIN.x,.82,FOUNTAIN.z);const spray=new T.Group();world.add(spray);for(let i=0;i<8;i++)ball(.04,.16,.04,'#d6eff0',0,0,0,spray);
 const wishes=new T.Group();world.add(wishes);wishes.position.set(WISHES.x,0,WISHES.z);wishes.userData.town='wishes';targets.push(wishes);box(1.8,1.2,.15,'#a68b6b',0,1,0,wishes);box(1.65,1.05,.17,'#f6e6c5',0,1,.02,wishes);for(const x of [-.66,.66])box(.09,1,.09,'#a68b6b',x,.3,0,wishes);for(const x of [-.42,.42])box(.57,.65,.01,'#fff8e5',x,1,.12,wishes);box(2.1,.1,.4,'#c98f86',0,1.68,.03,wishes);label('กระดานข่าว',WISHES.x,2.1,WISHES.z,2.6);
 for(const n of NEIGHBORS){const v=createNeighbor(n),{g}=v;g.position.set(n.x,0,n.z);g.userData.town=n.id;g.name=`neighbor-${n.id}`;world.add(g);targets.push(g);const tag=label(n.name,0,n.id==='poppy'?1.86:1.56,0,1.5);tag.userData.overviewLabel=true;g.add(tag);neighbors.push(Object.assign(v,{phase:neighbors.length*2,n,path:[],destination:null}));}
 for(const v of neighbors){const book=new T.Group();book.name='SharedBook';v.g.add(book);box(.42,.045,.27,'#9cae9b',0,.68,.33,book);box(.38,.04,.23,'#fff0d2',0,.71,.33,book);book.visible=false;v.sharedBook=book;const pad=new T.Group();pad.name='SharedDrawingPad';v.g.add(pad);box(.38,.035,.28,'#e9d8bd',0,.67,.33,pad);box(.025,.24,.025,'#ba9571',.15,.80,.33,pad);pad.visible=false;v.sharedPad=pad;}
 const pet=new T.Group();pet.name='TownCat';pet.position.set(-18.7,0,12.1);world.add(pet);ball(.4,.27,.6,'#bdac97',0,.20,0,pet);ball(.32,.3,.30,'#d2bea5',0,.37,.23,pet);for(const x of [-.10,.10]){const ear=box(.11,.14,.1,'#bdac97',x,.56,.23,pet);ear.rotation.z=x<0?.3:-.3;ball(.025,.045,.02,'#5d4937',x,.4,.38,pet);}const tail=box(.045,.05,.42,'#bdac97',0,.29,-.38,pet);const hearts=neighbors.map(v=>{const o=ball(.12,.12,.05,'#dba4a6',0,1.6,.1,v.g);o.visible=false;return o;});
 // Three more people with somewhere of their own to be. They are not quest givers: she can walk the whole town and never speak to one.
 const folk=TOWNSFOLK.map((f,i)=>{const g=new T.Group();g.name='folk-'+f.id;const home=folkRoutine(f.id,0);g.position.set(home.x,0,home.z);world.add(g);
  ball(.5,.62,.37,f.color,0,.39,0,g);const head=ball(.62,.54,.44,f.color,0,.85,0,g);
  for(const side of [-1,1]){ball(f.id==='juno'?.14:.2,f.id==='juno'?.2:.22,.14,f.color,side*.21,f.id==='juno'?1.16:1.1,0,g);ball(.055,.08,.04,'#5d4536',side*.13,.9,.215,g);}
  ball(.17,.12,.12,'#e8d7bd',0,.78,.235,g);
  const arm=ball(.15,.4,.15,f.color,-.29,.45,0,g),otherArm=ball(.15,.4,.15,f.color,.29,.45,0,g);
  for(const x of [-.13,.13]){const foot=ball(.2,.1,.27,'#8d7a63',x,.09,.1,g);foot.userData.folkFoot=true;}
  const scarf=box(.46,.09,.34,['#b47f84','#7f9099','#c0a36a'][i%3],0,.62,0,g);scarf.castShadow=false;
  return {f,g,head,arm,otherArm,phase:i*2.1,path:[],destination:null};});
 // A delivery cart on a fixed lane. It is the one thing in town that will stop for her.
 const cart=new T.Group();cart.name='DeliveryCart';world.add(cart);cart.visible=false;
 box(1.9,.55,.95,'#b08f6c',0,.62,0,cart);box(2,.09,1.05,'#8d7154',0,.92,0,cart);
 for(let i=0;i<3;i++)box(.42,.3,.5,['#d9c69f','#c2cdae','#e0cdb0'][i],-.5+i*.5,1.1,0,cart);
 const shaft=box(.12,.1,1.1,'#a08462',0,.6,.95,cart);shaft.rotation.x=.12;
 const puller=new T.Group();puller.position.set(0,0,1.75);cart.add(puller);ball(.46,.56,.9,'#a89377',0,.5,0,puller);const pullerHead=ball(.5,.44,.4,'#a89377',0,.92,.4,puller);ball(.14,.1,.1,'#e8d7bd',0,.86,.6,puller);
 for(const side of [-1,1])for(const front of [-.3,.3]){const leg=ball(.16,.42,.16,'#8e7a62',side*.16,.22,front,puller);leg.userData.pullerLeg=front;}
 for(const side of [-1,1])ball(.16,.2,.12,'#a89377',side*.14,1.18,.34,puller);
 const wheels=[-.72,.72].map(x=>{const w=new T.Mesh(new T.CylinderGeometry(.33,.33,.1,18),mat('#7d6750'));w.position.set(x,.34,-.1);w.rotation.z=Math.PI/2;w.castShadow=true;cart.add(w);return w;});
 let lastEvent='',pendingEvent=null,pendingFolk=null,folkCooldown=0,cartX=null;
 let lastTime=null,heldNeighbor=null;
 function hold(id){heldNeighbor=id;}
 function invite(id,point,seconds=120,within=0){const v=neighbors.find(v=>v.n.id===id);if(!v)return false;const path=findPath({x:v.g.position.x,z:v.g.position.z},point);if(!path)return false;let far=0,from=v.g.position;for(const p of path){far+=Math.hypot(p.x-from.x,p.z-from.z);from=p;}
  // somebody who is expected soon comes at a run
  v.invitation={point:{...point},until:(lastTime??0)+seconds,pace:within?T.MathUtils.clamp(far/within,.85,3.4):.85};v.path=path;v.destination={...point};return true;}
 // Somebody who has been asked in: where they sit or what they turn to is for the house to say.
 function guest(id,how){const v=neighbors.find(v=>v.n.id===id);if(!v)return;if(!how&&v.asked?.at){v.g.position.set(v.destination.x,0,v.destination.z);}v.asked=how;}
 // Whether they have got to where they were asked to come, wherever on the furniture they are by now.
 const settled=id=>{const v=neighbors.find(v=>v.n.id===id);return !!v?.invitation&&!v.path.length&&v.destination.x===v.invitation.point.x&&v.destination.z===v.invitation.point.z;};
 const pose=(v,ax,az,bx,bz)=>{v.arm.rotation.set(ax,0,az);v.otherArm.rotation.set(bx,0,bz);},mixAngle=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
 function asGuest(v,how,time,walking){const {g}=v,k=how.k;if(!walking)how.then?.(v,false);if(walking||k<=0){if(how.cup)how.cup.visible=false;return;}const spot=v.destination;let yaw=g.rotation.y;
  if(how.at){g.position.set(spot.x+(how.at.x-spot.x)*k,how.at.y*k,spot.z+(how.at.z-spot.z)*k);yaw=how.at.yaw;}else if(how.face)yaw=Math.atan2(how.face.x-spot.x,how.face.z-spot.z);else yaw=how.toward??yaw;
  g.rotation.y=mixAngle(g.rotation.y,yaw,k);v.sit(how.sit);v.head.rotation.y=(how.turn??0)*k;if(how.wave)v.otherArm.rotation.set(-.2,0,(2.35+.25*Math.sin(time*9))*how.wave);v.speak(how.talk?Math.max(0,Math.sin(time*9)):0);
  if(how.cup){const on=how.cupOn;how.cup.visible=on>.05;how.cup.scale.setScalar(Math.max(.05,on));pose(v,-1.12*on-.32*how.sip,.42*on,-1.12*on-.32*how.sip,-.42*on);v.head.rotation.x-=.08*how.sip;if(how.cup.visible){g.updateWorldMatrix(true,true);const a=v.arm.hand.getWorldPosition(new T.Vector3()),b=v.otherArm.hand.getWorldPosition(new T.Vector3());how.cup.position.copy(a.add(b).multiplyScalar(.5));how.cup.position.y-=.03;how.cup.rotation.set(-.5*how.sip,g.rotation.y,0,'YXZ');}}
  how.then?.(v,true);
 }
 function dismiss(id){const v=neighbors.find(v=>v.n.id===id);if(v)v.invitation=null;}
 function update(time,minute=480,friendship={},task=null,actor=null,state=null){
  const dt=lastTime===null?0:Math.min(.1,Math.max(0,time-lastTime));lastTime=time;
  neighbors.forEach(v=>{const {g,head,phase,n}=v,routine=npcRoutine(n.id,minute);if(v.invitation&&time>v.invitation.until)v.invitation=null;const destination=v.invitation?.point??routine.place;
   const engaged=heldNeighbor===n.id||(task?.neighborId===n.id&&task.phase==='doing');
   if(!v.destination){g.position.set(routine.place.x,0,routine.place.z);v.destination=routine.place;}
   if(!engaged&&(v.destination.x!==destination.x||v.destination.z!==destination.z)){
    v.path=findPath({x:g.position.x,z:g.position.z},destination)??[];v.destination={...destination};
   }
   let walking=false;
   const pace=v.invitation?.pace??.85,beat=pace>1.6?11:pace>1?9:7;
   if(!engaged&&v.path.length){let travel=dt*pace;walking=true;while(travel>0&&v.path.length){const p=v.path[0],dx=p.x-g.position.x,dz=p.z-g.position.z,dist=Math.hypot(dx,dz);g.rotation.y=Math.atan2(dx,dz);if(dist<=travel){g.position.x=p.x;g.position.z=p.z;v.path.shift();travel-=dist;}else{g.position.x+=dx/dist*travel;g.position.z+=dz/dist*travel;travel=0;}}}
   const conversing=engaged&&actor&&Math.hypot(actor.position.x-g.position.x,actor.position.z-g.position.z)<2.2;
   if(conversing)g.rotation.y=Math.atan2(actor.position.x-g.position.x,actor.position.z-g.position.z);
   v.sharedBook.visible=conversing&&task?.id==='shared-read';v.sharedPad.visible=conversing&&task?.id==='shared-draw';
   const talking=conversing&&(task?.phase==='doing'||heldNeighbor===n.id);
   // At rest she breathes; walking, arms go against legs. Rotation is from the shoulder: minus is forward, and `z` away from the side.
   g.position.y=walking?Math.abs(Math.sin(time*beat))*(pace>1.6?.055:.03):0;v.torso.scale.y=1+.012*Math.sin(time*1.7+phase);v.torso.rotation.z=walking?Math.sin(time*beat)*.045:0;
   head.rotation.x=talking?Math.sin(time*4+phase)*.07:Math.sin(time*.8+phase)*.025;head.rotation.y=talking?0:Math.sin(time*.45+phase)*.16;head.rotation.z=talking?.05*Math.sin(time*1.7+phase):0;
   v.legs.forEach((l,i)=>{l.rotation.set(walking?Math.sin(time*beat+i*Math.PI)*(pace>1.6?.85:.62):0,0,0);});
   pose(v,walking?Math.sin(time*beat)*.6:talking?-.75+Math.sin(time*5+phase)*.22:.03,talking?-.35:-.2,walking?-Math.sin(time*beat)*.6:talking?-.4+Math.sin(time*3+phase)*.12:.03,talking?.28:.2);
   if(v.sharedBook.visible)pose(v,-1.05,.22,-1.05,-.22);if(v.sharedPad.visible){pose(v,-1.05+Math.sin(time*4+phase)*.12,.2,-1,-.2);head.rotation.x=.12+Math.sin(time*2+phase)*.035;}
   v.speak(talking?Math.max(0,Math.sin(time*9+phase)):0);v.blink((time+phase*1.7)%4.3<.12);v.ears(time,phase);v.sit(0);
   if(v.asked)asGuest(v,v.asked,time,walking);
   g.userData.routine=routine;g.userData.interacting=!!talking;g.userData.walking=walking;g.userData.socialEvent='';
  });
  const [first,second]=neighbors,near=first.g.position.distanceTo(second.g.position)<2.3,free=neighbors.every(v=>!v.invitation&&!v.g.userData.walking&&heldNeighbor!==v.n.id&&!(task?.neighborId===v.n.id&&task.phase==='doing'));
  const inPark=neighbors.every(v=>Math.hypot(v.g.position.x+18.7,v.g.position.z-11.4)<1.6),phase=Math.floor(minute/10)%3,event=['chat','disagree','pet'][phase];
  hearts.forEach(o=>o.visible=false);tail.rotation.y=Math.sin(time*3)*.35;
  if(near&&free&&inPark){
   const key=Math.floor(minute/10)+':'+event;if(key!==lastEvent){lastEvent=key;pendingEvent={event,text:event==='chat'?'ไมโลกับป๊อปปี้คุยกันที่สวน':event==='disagree'?'ไมโลกับป๊อปปี้งอนกันเรื่องขนม แล้วค่อย ๆ ใจเย็นลง':'ไมโลกับป๊อปปี้เล่นกับแมวด้วยกัน'};}
   neighbors.forEach((v,i)=>{const other=neighbors[1-i].g,target=event==='pet'?pet:other;v.g.rotation.y=Math.atan2(target.position.x-v.g.position.x,target.position.z-v.g.position.z);v.head.rotation.x=event==='pet'?.22:Math.sin(time*3+i)*.08;v.head.rotation.y=event==='disagree'?Math.sin(time*5)*.15:0;pose(v,event==='pet'?-1:event==='disagree'?-.5:-.7+Math.sin(time*4+i)*.2,event==='disagree'?-.75:-.3,event==='disagree'?-.5:-.15,event==='disagree'?.75:.25);v.speak(event==='pet'?0:Math.max(0,Math.sin(time*6+i*2)));v.g.userData.socialEvent=event;hearts[i].visible=event==='pet';});
   if(event==='pet'){pet.position.y=Math.max(0,Math.sin(time*3))*.05;tail.rotation.y=Math.sin(time*7)*.5;}else pet.position.y=0;
  }
  for(const [short,long]of hands){short.rotation.z=-(minute%720)/720*Math.PI*2;long.rotation.z=-(minute%60)/60*Math.PI*2;}
  const lit=state?1-Math.min(1,sunPhase(minute,state.day).daylight*2.5):0;glass.emissiveIntensity=lit*.75;bulb.emissiveIntensity=lit*1.6;
  spray.children.forEach((o,i)=>{const k=(time*.7+i*.125)%1,a=i*Math.PI/4;o.position.set(FOUNTAIN.x+Math.sin(a)*(.1+k*.5),.95+k*.9-k*k*1.6,FOUNTAIN.z+Math.cos(a)*(.1+k*.5));});
  // Townsfolk keep their own hours whether or not she is looking, and go home when it rains or the light goes.
  folk.forEach(v=>{const out=state?folkOut(state,v.f.id):true;v.g.visible=out;if(!out){v.path=[];v.destination=null;return;}
   const dest=folkRoutine(v.f.id,minute);
   if(!v.destination){v.g.position.set(dest.x,0,dest.z);v.destination={...dest};}
   else if(v.destination.x!==dest.x||v.destination.z!==dest.z){v.path=findPath({x:v.g.position.x,z:v.g.position.z},dest)??[];v.destination={...dest};}
   let walking=false;
   if(v.path.length){let travel=dt*.7;walking=true;while(travel>0&&v.path.length){const p=v.path[0],dx=p.x-v.g.position.x,dz=p.z-v.g.position.z,dist=Math.hypot(dx,dz);v.g.rotation.y=Math.atan2(dx,dz);if(dist<=travel){v.g.position.x=p.x;v.g.position.z=p.z;v.path.shift();travel-=dist;}else{v.g.position.x+=dx/dist*travel;v.g.position.z+=dz/dist*travel;travel=0;}}}
   const near=!!actor&&Math.hypot(actor.position.x-v.g.position.x,actor.position.z-v.g.position.z)<2.1;
   if(near&&!walking)v.g.rotation.y=Math.atan2(actor.position.x-v.g.position.x,actor.position.z-v.g.position.z);
   v.g.position.y=Math.sin(time*(walking?8:1.5)+v.phase)*(walking?.03:.008);
   v.head.rotation.x=near?Math.sin(time*3.5+v.phase)*.09:Math.sin(time*.7+v.phase)*.03;
   v.head.rotation.y=near?0:Math.sin(time*.4+v.phase)*.1;
   v.arm.rotation.x=walking?Math.sin(time*8+v.phase)*.45:0;v.otherArm.rotation.x=-v.arm.rotation.x;
   v.arm.rotation.z=near?-.7+Math.sin(time*4.5+v.phase)*.3:-.12;v.otherArm.rotation.z=near?.35:.12;
   v.g.children.filter(o=>o.userData.folkFoot).forEach((foot,i)=>{foot.position.y=.09+(walking?Math.max(0,Math.sin(time*8+i*Math.PI))*.07:0);});
   if(near&&!walking&&folkCooldown<=0&&!pendingFolk){pendingFolk=v.f.id;folkCooldown=20;}
  });
  folkCooldown=Math.max(0,folkCooldown-dt);
  // The cart runs its lane on the clock and is the one thing in town that gives way to her.
  const run=cartAt(minute);
  cart.visible=!!run;
  if(run){
   const blocked=!!actor&&Math.abs(actor.position.z-CART.z)<1.4&&Math.abs(actor.position.x-run.x)<2.8;
   if(cartX===null||Math.abs(run.x-cartX)>6)cartX=run.x;
   else if(!blocked)cartX+=(run.x-cartX)*Math.min(1,dt*1.6);
   const moved=run.heading*Math.abs(cartX-cart.position.x);
   cart.position.set(cartX,0,CART.z);cart.rotation.y=run.heading>0?Math.PI/2:-Math.PI/2;
   wheels.forEach(w=>{w.rotation.x-=moved*3;});
   puller.rotation.y=blocked?Math.sin(time*1.4)*.25:0;pullerHead.rotation.x=blocked?.18:Math.sin(time*5)*.07;
   puller.children.filter(o=>o.userData.pullerLeg!==undefined).forEach((leg,i)=>{leg.rotation.x=blocked?0:Math.sin(time*7+i*1.6)*.5;});
   cart.position.y=blocked?0:Math.abs(Math.sin(time*7))*.015;
  }
 }
 return {sizeCards,world,targets,floors,update,hold,invite,dismiss,guest,settled,consumeEvent(){const e=pendingEvent;pendingEvent=null;return e;},consumeFolk(){const f=pendingFolk;pendingFolk=null;return f;},folkPosition:id=>{const v=folk.find(v=>v.f.id===id);return v&&v.g.visible?{x:v.g.position.x,z:v.g.position.z}:null;},neighborPosition:id=>{const n=neighbors.find(x=>x.n.id===id);return n?{x:n.g.position.x,z:n.g.position.z}:null}};
}
