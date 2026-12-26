import * as T from 'three';
import {LAWN,GRILL,TABLE,OTHER,COOLER} from './quarter-data.js?v=look43';
import {SKEWERS,MARSH,toneAt,lawnOpen,lawnWet} from './barbecue-state.js?v=look43';
import {slab,contactShade} from './bedroom.js?v=look43';
import {add,cushion,lathe,pipe,leg,steel,pottedPlant} from './furniture.js?v=look43';
import {surface,draw,roll} from './surfaces.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
import {signBoard} from './eatery-scene.js?v=look43';
import {halo} from './krathong-scene.js?v=look43';
import {createPuffs} from './puffs.js?v=look43';
import {createSpray} from './spray.js?v=look43';
import {stretch,handOf} from './staff.js?v=look43';
import {plainAnimal} from './shop-life.js?v=look43';
import {sunPhase} from './weather-state.js?v=look43';
// The green where anybody may light a fire: two grills of brick, a long table, lamps on a line, and Lung Than who keeps the coals.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mats=new Map(),mat=(color,roughness=.7,more)=>{if(more)return new T.MeshStandardMaterial({color,roughness,...more});const k=color+roughness;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,roughness}));return mats.get(k);},ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp;
// ---- one thing on a stick. It lies along z, the bare end towards -z; what the fire changes has a colour of its own.
const LONG=.40;
export function skewer(kind){
 const g=new T.Group(),still=new T.Group(),meat=new T.MeshStandardMaterial({color:SKEWERS.find(f=>f.id===kind)?.raw??'#fffaf2',roughness:.5}),cooked=[],lump=(w,h,d,seed,m,z,x=0)=>{const o=add(g,cushion(w,h,d,{puff:.55,seed,fine:.4}),m,x,0,z);if(m===meat)cooked.push(o);return o;},bit=(q,m,z)=>add(still,q,m,0,0,z);
 g.add(still);add(still,new T.CylinderGeometry(.005,.004,LONG+.14,7).rotateX(Math.PI/2),mat('#dcbf8c',.85),0,0,-.07);
 const pepper=(c,z)=>bit(cushion(.062,.052,.020,{puff:.5,seed:3,fine:.4}),mat(c,.35),z);
 if(kind==='pork'||kind==='chicken'){[-.10,.0,.10].forEach((z,i)=>lump(.078,.066,.052,5+i,meat,z));for(const [i,z]of [-.15,-.05,.05,.15].entries())pepper(kind==='pork'?['#c8322c','#5d9a3f','#f4ecd8','#c8322c'][i]:['#5d9a3f','#f0c33c','#5d9a3f','#f0c33c'][i],z);}
 else if(kind==='sausage')for(const [i,z]of [-.10,.035,.165].entries()){const o=add(g,new T.CapsuleGeometry(.030,.072,6,14).rotateX(Math.PI/2),meat,0,0,z-.02);cooked.push(o);for(const k of [-1,1])add(still,new T.TorusGeometry(.0305,.003,5,14),mat('#7a2f1e',.6),0,0,z-.02+k*.018);void i;}
 else if(kind==='prawn')for(const [i,z]of [-.09,.07].entries()){const a=add(g,new T.TorusGeometry(.046,.024,10,20,Math.PI*1.25),meat,0,.0,z);a.rotation.set(0,Math.PI/2,i?.3:-.1);cooked.push(a);const t=add(still,new T.ConeGeometry(.024,.05,8),mat('#e2643a',.5),0,-.045,z+.05);t.rotation.x=2.2;}
 else if(kind==='corn')for(const z of [-.09,.02,.13]){const o=add(g,new T.CylinderGeometry(.046,.046,.078,20).rotateX(Math.PI/2),meat,0,0,z);cooked.push(o);for(let i=0;i<12;i++)for(let k=0;k<3;k++){const a=i/12*6.283;const e=add(g,new T.SphereGeometry(.0125,6,5),meat,Math.cos(a)*.044,Math.sin(a)*.044,z+(k-1)*.024);e.castShadow=false;}}
 else if(kind==='mushroom')for(const z of [-.11,-.01,.09]){const o=add(g,new T.SphereGeometry(.046,16,10,0,6.283,0,Math.PI*.6),meat,0,-.004,z);o.scale.y=.85;cooked.push(o);add(still,leg(.034,.016,.014),mat('#f6ecd8',.7),0,-.025,z);if(z<.08)pepper('#5d9a3f',z+.05);}
 else for(const z of [.05,.115,.18]){const o=add(g,new T.CylinderGeometry(.032,.032,.052,18).rotateX(Math.PI/2),meat,0,0,z);cooked.push(o);}
 // the stripes a hot grate leaves
 const char=new T.MeshStandardMaterial({color:'#3a2018',roughness:.8,transparent:true,opacity:0,depthWrite:false});if(kind!=='marsh'&&kind!=='prawn'&&kind!=='mushroom')for(let i=0;i<5;i++)for(const s of [-1,1]){const o=add(g,new T.PlaneGeometry(.052,.007).rotateX(-Math.PI/2),char,0,s*(kind==='sausage'?.0315:kind==='corn'?.058:.0345),-.10+i*.055);if(s<0)o.rotation.x=Math.PI;o.castShadow=false;}
 bakeColours(still);
 return {g,kind,set(k){if(kind==='marsh')meat.color.set('#fffaf2').lerp(new T.Color('#c98a3e'),k*.85);else meat.color.setHex(toneAt(kind,k));char.opacity=ease(k,.45,.95)*.75;},left(n){cooked.forEach((o,i)=>o.visible=i/cooked.length<n);still.visible=n>0;}};}
export const rand3=(r,a)=>(r()-.5)*a;
// A grill of brick with a grate, a shelf to each side of it, and coals that glow.
function brickGrill(parent,{x,z,w,d,top=.52},grate,targets,action){
 const g=new T.Group(),still=new T.Group();g.position.set(x,0,z);g.userData.homeAction=action;parent.add(g);targets.push(g);g.add(still);
 const brick=draw('bbq-brick',512,256,(c,W,H)=>{const r=roll(77);c.fillStyle='#cdbfa9';c.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){const v=r();c.fillStyle=`rgb(${166+v*34},${84+v*26},${62+v*20})`;c.fillRect(i*68+(j%2)*34+3,j*32+3,62,26);c.fillStyle='rgba(60,24,14,.10)';for(let k=0;k<4;k++)c.fillRect(i*68+(j%2)*34+3+r()*56,j*32+3+r()*22,5,3);}}),wall=(W,H,D,px,py,pz)=>{const m=new T.MeshStandardMaterial({map:brick.clone(),roughness:.95});m.map.repeat.set(Math.max(W,D)/.9,H/.45);m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.needsUpdate=true;return add(g,new T.BoxGeometry(W,H,D),m,px,py,pz);};
 wall(w,top-.05,d,0,(top-.05)/2-.02,0);const stone=mat('#b9b0a2',.9),iron=mat('#2c2b2d',.55);
 for(const s of [-1,1])add(still,slab((w-grate)/2+.05,.05,d+.08,.015),stone,s*(w/2-(w-grate)/4+.02),top-.03,0);for(const s of [-1,1])add(still,slab(grate+.02,.05,.07,.012),stone,0,top-.03,s*(d/2+.005));
 add(still,slab(grate*.55,.20,.02,.01),iron,0,.17,d/2);add(still,slab(grate*.5,.02,.03,.008),steel(),0,.29,d/2+.012);
 const bed=add(g,new T.PlaneGeometry(grate,d-.08,1,1).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:'#2a1a16',roughness:1,emissive:'#ffffff',emissiveIntensity:0,emissiveMap:draw('bbq-coals',256,128,(c,W,H)=>{const r=roll(5);c.fillStyle='#5a1204';c.fillRect(0,0,W,H);for(let i=0;i<150;i++){const q=6+r()*12,a=r();c.fillStyle=a<.35?'#1c0b08':a<.7?'#c8380c':a<.92?'#ff7a24':'#ffc46a';c.beginPath();c.ellipse(r()*W,r()*H,q,q*.7,r()*3,0,7);c.fill();}})}),0,top-.044,0);bed.castShadow=false;
 const bars=new T.Group();g.add(bars);for(let i=0;i<=16;i++)add(bars,new T.CylinderGeometry(.005,.005,d-.05,6).rotateX(Math.PI/2),steel(),-grate/2+i*grate/16,top-.012,0);for(const s of [-1,1])add(bars,new T.CylinderGeometry(.008,.008,grate,8).rotateZ(Math.PI/2),steel(),0,top-.012,s*(d/2-.06));bakeColours(bars);
 bakeColours(still);contactShade(parent,w+.5,d+.5,x,z,.5,.004);return {g,bed};}
export function createBarbecue(house){
 const all=new T.Group();all.name='Barbecue';house.world.add(all);const {garden,floors,targets}=house,r=roll(41),tap=(o,a='bbq-grill')=>{o.userData.homeAction=a;targets.push(o);return o;};
 // ---- the ground: warm slabs with grass between them
 const [x0,x1,z0,z1]=LAWN.pad,pad=new T.Group();all.add(pad);{const shades=['#d9c7ab','#cfbb9d','#dccdb6','#c9b596'];let z=z0,k=0;while(z<z1-.1){let x=x0;const d=.62+.10*r();while(x<x1-.1){const w=Math.min(x1-x,.62+.55*r());add(pad,slab(w-.05,.05,Math.min(d,z1-z)-.05,.018),mat(shades[Math.floor(r()*4)],.93),x+w/2,-.034,z+Math.min(d,z1-z)/2).castShadow=false;x+=w;}z+=d;k++;}void k;bakeColours(pad);const o=add(all,new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2),mat('#8d9a6a',1),(x0+x1)/2,-.052+.02,(z0+z1)/2);o.castShadow=false;o.position.y=-.030;floors.push(o);garden.bare.push((x,q)=>x>x0-.05&&x<x1+.05&&q>z0-.05&&q<z1+.05);const hit=house.unseen(new T.Mesh(new T.BoxGeometry(x1-x0,.05,z1-z0)));hit.position.set((x0+x1)/2,-.03,(z0+z1)/2);all.add(hit);floors.push(hit);}
 const wood=mat('#a9764c',.8),pale=surface('wood','#c79a68',{axis:'x'}),dark=mat('#6f4c36',.85);
 // ---- the two grills
 const mine=brickGrill(all,GRILL,1.16,targets,'bbq-grill'),theirs=brickGrill(all,{...OTHER.grill,top:GRILL.top},.66,targets,'bbq-grill');
 const tray=(x,z,w,color)=>{const g=new T.Group();g.position.set(x,GRILL.top,z);all.add(g);add(g,slab(w,.018,.52,.012),mat(color,.4),0,.004,0);for(const s of [-1,1]){add(g,slab(.014,.03,.52,.005),mat(color,.4),s*w/2,.016,0);add(g,slab(w,.03,.014,.005),mat(color,.4),0,.016,s*.26);}bakeColours(g);return g;};
 const rawTray=tap(tray(GRILL.x-.77,GRILL.z,.32,'#e9eef0')),plate=tray(GRILL.x+.77,GRILL.z,.32,'#f2c65f');
 const other=[0,1,2].map(i=>{const k=skewer(SKEWERS[(i*2+1)%6].id);k.g.position.set(OTHER.grill.x-.18+i*.18,GRILL.top+.03,OTHER.grill.z);k.set(.55);all.add(k.g);return k;});
 // ---- the long table with its bench, laid for four, and a smaller one for whoever comes by
 const bench=(x,z,w,action)=>{const g=new T.Group();g.position.set(x,0,z);all.add(g);tap(g,action);for(let i=0;i<4;i++)add(g,slab(w,.045,TABLE.d/4-.01,.012),pale,0,TABLE.top-.022,-TABLE.d/2+(i+.5)*TABLE.d/4);for(let i=0;i<2;i++)add(g,slab(w,.045,.16,.012),pale,0,TABLE.bench-.022,TABLE.sit-.085+i*.17);const n=w>2.5?3:2;for(let i=0;i<n;i++){const px=(i/(n-1)-.5)*(w-.5);for(const s of [-1,1]){const o=add(g,slab(.07,.68,.07,.015),dark,px,.30,s*.16);o.rotation.x=-s*.34;}add(g,slab(.06,.06,1.0,.012),dark,px,.31,-.32);for(const s of [-1,1])add(g,slab(.06,.34,.05,.01),dark,px,.16,TABLE.sit+s*.10);}
  const cloth=add(g,new T.PlaneGeometry(w*.86,.44).rotateX(-Math.PI/2),mat('#fff',.95,{map:draw('bbq-check'+w,512,96,(c,W,H)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,W,H);c.fillStyle='rgba(208,72,60,.55)';for(let i=0;i<W;i+=32)c.fillRect(i,0,16,H);for(let i=0;i<H;i+=32)c.fillRect(0,i,W,16);})}),0,TABLE.top+.004,.02);cloth.castShadow=false;contactShade(all,w+.5,1.7,x,z-.2,.45,.004);return g;};
 const table=bench(TABLE.x,TABLE.z,TABLE.w,'bbq-table'),small=bench(OTHER.table.x,OTHER.table.z,OTHER.table.w,'bbq-table');
 const china=mat('#fbf7ee',.3),cup=(g,x,z,c)=>{add(g,lathe([[0,0],[.028,0],[.036,.085],[.032,.085],[.026,.01],[0,.01]],20),mat('#e7f3f2',.15),x,TABLE.top,z);add(g,new T.CylinderGeometry(.031,.028,.055,18),mat(c,.3),x,TABLE.top+.037,z);};
 const laid=(g,x,i)=>{add(g,lathe([[0,.004],[.075,.004],[.105,.018],[.110,.018],[.08,0],[0,0]],30),china,x,TABLE.top+.010,-.12);cup(g,x+.17,.04,['#f0913a','#c8506a','#7fb24a','#f0913a'][i%4]);};
 {const g=new T.Group();table.add(g);TABLE.seats.forEach((x,i)=>laid(g,x,i));const bowl=(x,c)=>{add(g,lathe([[0,0],[.03,0],[.052,.035],[.047,.035],[.028,.008],[0,.008]],22),china,x,TABLE.top+.004,.20);add(g,new T.CylinderGeometry(.043,.036,.008,20),mat(c,.25),x,TABLE.top+.030,.20);};bowl(-.10,'#a83420');bowl(.10,'#5c7a34');bowl(.62,'#6a3a22');bakeColours(g);const q=new T.Group();small.add(q);[-.42,.42].forEach((x,i)=>laid(q,x,i+1));bakeColours(q);}
 const jug=new T.Group();table.add(jug);jug.position.set(-.86,TABLE.top,.16);add(jug,lathe([[0,0],[.062,0],[.07,.02],[.058,.17],[.066,.20],[.060,.20],[.052,.17],[0,.02]],28),mat('#dff0f0',.08,{transparent:true,opacity:.42,depthWrite:false}),0,0,0);add(jug,new T.CylinderGeometry(.056,.062,.12,24),mat('#f08a5a',.2),0,.07,0);
 const platter=new T.Group();platter.position.set(TABLE.x,TABLE.top+.012,TABLE.z+.10);all.add(platter);add(platter,slab(.62,.016,.30,.012),wood,0,0,0);
 // ---- a tub of ice with bottles in it
 const tub=tap(new T.Group(),'bbq-cooler');tub.position.set(COOLER.x,0,COOLER.z);all.add(tub);{const w=new T.Group();tub.add(w);const tin=mat('#7fb7c4',.35);add(w,lathe([[0,0],[.19,0],[.24,.28],[.252,.30],[.235,.30],[.18,.02],[0,.02]],36),tin,0,.02,0);for(const s of [-1,1])add(w,pipe([[s*.23,.24,-.05],[s*.29,.25,0],[s*.23,.24,.05]],.009),steel());for(let i=0;i<22;i++){const a=i*2.4,q=.20*Math.sqrt((i+.5)/22),o=add(w,slab(.055,.05,.055,.01),mat('#e8f6fb',.08),Math.cos(a)*q,.285+.012*(i%3),Math.sin(a)*q);o.rotation.set(i,i*2,i*.7);o.castShadow=false;}for(const [i,c]of ['#c8506a','#7fb24a','#f0913a','#c8506a','#5a9bc4'].entries()){const a=i*1.25+.4,o=new T.Group();o.position.set(Math.cos(a)*.12,.25,Math.sin(a)*.11);o.rotation.set(Math.sin(a)*.3,0,-Math.cos(a)*.3);w.add(o);add(o,lathe([[0,0],[.032,0],[.034,.12],[.014,.165],[.014,.20],[0,.20]],18),mat(c,.2),0,0,0);add(o,new T.CylinderGeometry(.017,.017,.015,14),mat('#f6e3b4',.3),0,.205,0);}bakeColours(w);contactShade(all,.75,.7,COOLER.x,COOLER.z,.45,.004);}
 // ---- the posts, the lamps on their line round three sides, and the name of the place
 const frame=new T.Group();all.add(frame);const posts=[[.9,32.0],[4.95,32.0],[9.0,32.0],[13.3,32.0],[.9,38.4],[13.3,38.4]],HIGH=2.42;for(const [x,z]of posts){add(frame,leg(HIGH+.05,.042,.052),dark,x,HIGH/2,z);add(frame,new T.SphereGeometry(.06,14,10),dark,x,HIGH+.05,z);contactShade(all,.5,.5,x,z,.4,.004);}
 const bulbs=[],strand=(a,b,n,sag=.26)=>{const at=t=>V(mix(a[0],b[0],t),HIGH-sag*4*t*(1-t),mix(a[1],b[1],t));add(frame,pipe(Array.from({length:9},(_,i)=>at(i/8).toArray()),.007,24),mat('#4a4038',.9)).castShadow=false;for(let i=0;i<n;i++){const p=at((i+.5)/n);bulbs.push([p.x,p.y-.05,p.z]);}};
 strand(posts[0],posts[1],9);strand(posts[1],posts[2],9);strand(posts[2],posts[3],9);strand(posts[0],posts[4],12,.34);strand(posts[3],posts[5],12,.34);
 const bulbMat=new T.MeshBasicMaterial({color:'#9a8a6a',toneMapped:false}),haloMat=new T.PointsMaterial({map:halo(),size:.62,color:'#ffc678',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});{const o=new T.InstancedMesh(new T.SphereGeometry(.034,10,8),bulbMat,bulbs.length),M=new T.Matrix4();bulbs.forEach((p,i)=>o.setMatrixAt(i,M.makeTranslation(...p)));o.raycast=()=>{};o.frustumCulled=false;all.add(o);const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(bulbs.flat(),3));const h=new T.Points(q,haloMat);h.raycast=()=>{};h.frustumCulled=false;h.renderOrder=6;all.add(h);}
 {const o=add(all,new T.BoxGeometry(2.7,.50,.07),[wood,wood,wood,wood,signBoard(LAWN.name,'🍢','#fff3dc','#7a4a34'),wood],6.95,1.86,32.02);for(const s of [-1,1])add(frame,leg(1.72,.035,.04),dark,6.95+s*1.18,.86,31.98);tap(o,'bbq-table');}
 // a heap of wood, and pots of what one puts on top
 {const g=new T.Group();g.position.set(13.0,0,33.1);all.add(g);tap(g);const bark=mat('#7a5840',.95),cut=mat('#dcbc8c',.85);for(let j=0;j<4;j++)for(let i=0;i<5-j;i++){const o=add(g,new T.CylinderGeometry(.075,.08,.50,12).rotateX(Math.PI/2),bark,(i-(4-j)/2)*.165,.055+j*.135,0);void o;for(const s of [-1,1])add(g,new T.CircleGeometry(.068,14),cut,(i-(4-j)/2)*.165,.055+j*.135,s*.2515).rotation.y=s>0?0:Math.PI;}bakeColours(g);contactShade(all,1.2,.8,13.0,33.1,.45,.004);}
 for(const [x,z,i]of [[1.35,32.5,0],[8.55,32.45,1],[12.85,37.9,2]])pottedPlant(all,x,z,{seed:180+i,tall:.46,clay:['#b8704e','#7fa3a0','#c98a4a'][i],leaf:'#5f9a4a'});
 for(let i=0;i<20;i++)garden.bushes.push({x:.9+i*.65,y:-.06,z:31.38+.08*Math.sin(i*2.7),r:.24+.05*Math.sin(i*1.9)});
 for(let i=0;i<13;i++)garden.bushes.push({x:14.15+.1*Math.sin(i*2.1),y:-.06,z:32.0+i*.62,r:.33+.07*Math.sin(i*1.7)});
 bakeColours(frame);
 // ---- fire: puffs, sparks, and a soft light on the ground
 const smoke=createPuffs(all,34),flames=createPuffs(all,18,{glow:true}),sparks=createSpray(all,{count:30,size:.008,glow:true,gravity:-.5,life:1.4,drag:.6,color:'#ffb454'}),shineOf=(x,z,s,c)=>{const o=new T.Mesh(new T.CircleGeometry(1,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:halo(),color:c,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));o.scale.setScalar(s);o.position.set(x,.012,z);o.renderOrder=3;o.raycast=()=>{};all.add(o);return o;},pools=[shineOf(GRILL.x,GRILL.z+.2,2.3,'#ff9a4c'),shineOf(OTHER.grill.x,OTHER.grill.z,1.7,'#ff9a4c'),shineOf(TABLE.x,TABLE.z,3.2,'#ffc27a'),shineOf(OTHER.table.x,OTHER.table.z,2.6,'#ffc27a')];
 // ---- Lung Than, who sees to the coals, sweeps, and wipes the tables
 const keeper=plainAnimal('than');all.add(keeper.g);keeper.home=[OTHER.grill.x,OTHER.grill.z-.66,0];keeper.g.position.set(keeper.home[0],.02,keeper.home[1]);tap(keeper.g,'bbq-keeper');
 const W=(x,y,z)=>V(x,y,z),snack=skewer('chicken');snack.g.visible=false;all.add(snack.g);
 const shops=[{id:'bbq',v:keeper,open:s=>lawnOpen(s)&&!lawnWet(s),busy:()=>false,way:{x:OTHER.table.x-.42,z:OTHER.table.z+TABLE.sit-.62},at:{x:OTHER.table.x-.42,y:TABLE.bench-.13,z:OTHER.table.z+TABLE.sit,yaw:0},sit:true,seconds:34,hub:[OTHER.grill.x-1.1,OTHER.grill.z-.66],
  guest(v,t,day,time){const c=t%4.4,k=ease(c,.4,1.1)*(1-ease(c,2.2,2.9)),on=t>2;v.g.updateMatrixWorld(true);snack.g.visible=on&&t<32;if(!on)return false;const m=v.head.localToWorld(V(0,.12,.42)),p=v.g.localToWorld(V(-.10,.52,.40)).lerp(m,k);snack.set(1);snack.left(Math.max(.34,1-t/30));snack.g.position.copy(p).add(V(-.12,0,.0));snack.g.rotation.set(0,Math.PI/2,0);stretch(v,0,p.clone().add(V(-.18,-.01,-.01)),1);v.speak(k<.3?.6*Math.abs(Math.sin(time*8)):0);v.head.rotation.y=.3*Math.sin(t*.6)*(1-k);return false;},
  done(){snack.g.visible=false;},
  jobs:[{kind:'turn',at:[OTHER.grill.x,OTHER.grill.z-.66],turn:0,point:W(OTHER.grill.x,GRILL.top+.05,OTHER.grill.z-.05)},{kind:'wipe',at:[OTHER.table.x-1.25,OTHER.table.z-.1],turn:Math.PI/2,point:W(OTHER.table.x-.74,TABLE.top,OTHER.table.z)},{kind:'sweep',at:[8.55,37.4],turn:.4},{kind:'turn',at:[OTHER.grill.x,OTHER.grill.z-.66],turn:0,point:W(OTHER.grill.x,GRILL.top+.05,OTHER.grill.z-.05)},{kind:'greet',at:[9.4,33.6],turn:.2}]}];
 let heat=0,puff=0;const hot={mine:0};
 function update(s,dt,time){
  const night=1-sunPhase(s.minute,s.day).daylight,wet=lawnWet(s),open=lawnOpen(s),lamps=night*(open?1:.12);heat=T.MathUtils.damp(heat,hot.mine,1.6,dt);
  bulbMat.color.setRGB(.60+.40*lamps,.54+.34*lamps,.42+.22*lamps);haloMat.opacity=.85*lamps;const flick=.85+.15*Math.sin(time*7)*Math.sin(time*4.3),low=open&&!wet?.55:.0;
  mine.bed.material.emissiveIntensity=(.12*low+1.25*heat)*flick;theirs.bed.material.emissiveIntensity=(.75*low)*flick;pools[0].material.opacity=(.06*low+.50*heat)*(.25+.75*night)*flick;pools[1].material.opacity=.30*low*night*flick;pools[2].material.opacity=pools[3].material.opacity=.26*lamps;for(const k of other)k.g.visible=open&&!wet;
  if(dt>0&&(puff-=dt)<0){puff=.14;if(heat>.3)smoke.one(V(GRILL.x+(Math.random()-.5)*1.0,GRILL.top+.06,GRILL.z+(Math.random()-.5)*.4),V(.10+.08*Math.random(),.42,-.12),{life:2.6,from:.07,to:.52,color:'#efeae2',thick:.16*heat*(1-.45*night)});if(low&&Math.random()<.4)smoke.one(V(OTHER.grill.x+(Math.random()-.5)*.5,GRILL.top+.05,OTHER.grill.z),V(.10,.40,-.12),{life:2.4,from:.06,to:.42,color:'#efeae2',thick:.12});}
  smoke.update(dt);flames.update(dt);sparks.update(dt);}
 // Fat falls on the coals: a small flame, and it hisses.
 function flare(x,k=1){for(let i=0;i<4;i++)flames.one(V(x+(Math.random()-.5)*.08,GRILL.top-.06,GRILL.z+(Math.random()-.5)*.2),V((Math.random()-.5)*.1,.45*k,0),{life:.42,from:.13,to:.03,color:'#ffd27a',then:'#ff5a1c',thick:.8,tall:1.5});}
 const spark=n=>{for(let i=0;i<n;i++)sparks.one(V(GRILL.x+(Math.random()-.5)*.9,GRILL.top,GRILL.z+(Math.random()-.5)*.4),V((Math.random()-.5)*.5,.9+Math.random()*.7,(Math.random()-.5)*.3),{last:1.1,tint:'#ffb454'});};
 return {all,shops,keeper,rawTray,plate,platter,plateHome:plate.position.clone(),hot,flare,spark,update,smoke};
}
