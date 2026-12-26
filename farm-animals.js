import * as T from 'three';
import {add,lathe,pipe} from './furniture.js?v=look43';
import {noiseAt} from './surfaces.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
// Those who live on the farm: a cow, a pig, a hen and a chick, as round and soft as everybody else here. Each looks along +z,
// and stands on the ground with its feet at 0. What moves is a joint of its own.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mats=new Map(),mat=(color,roughness=.85)=>{const k=color+roughness;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,roughness}));return mats.get(k);};
// A ball pulled a little towards a box: the higher `n`, the squarer it is.
export function blob(rx,ry,rz,n=2.4,seg=30){const g=new T.SphereGeometry(1,seg,Math.round(seg*.7)),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.pow(Math.abs(x)**n+Math.abs(y)**n+Math.abs(z)**n,-1/n);p.setXYZ(i,x*k*rx,y*k*ry,z*k*rz);}g.computeVertexNormals();return g;}
const joint=(g,x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);o.userData.moves=true;g.add(o);return o;},ink=mat('#2c211c',.16),shine=new T.MeshBasicMaterial({color:'#ffffff'});
function eyes(head,x,y,z,r,turn){return [-1,1].map(s=>{const e=joint(head,s*x,y,z);e.rotation.y=s*turn;add(e,new T.SphereGeometry(1,16,12),ink).scale.set(r*.82,r,r*.5);const l=add(e,new T.SphereGeometry(r*.30,8,6),shine,r*.26,r*.36,r*.42);l.castShadow=false;return e;});}
const patched=(g,seed,at=0)=>{const p=g.attributes.position,c=[],w=new T.Color('#fffaf0'),b=new T.Color('#4a3a33'),k=new T.Color();for(let i=0;i<p.count;i++){const n=noiseAt((p.getX(i)*.9+seed)*.34,(p.getZ(i)*.8+p.getY(i)*.9+seed*2.3)*.30+at);k.copy(w).lerp(b,T.MathUtils.smoothstep(n,.555,.585));c.push(k.r,k.g,k.b);}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g;},hide=new T.MeshStandardMaterial({vertexColors:true,roughness:.92});
export function cowModel(seed=1){
 const g=new T.Group(),white=mat('#fffaf0'),pink=mat('#f0b6a8',.7),dark=mat('#4a3a33'),hoof=mat('#5d5148',.6),horn=mat('#efe0bd',.5);g.name='Cow';
 const body=joint(g,0,.74,0);add(body,patched(blob(.345,.33,.60,2.7,64),seed),hide);add(body,blob(.15,.13,.15,2.2,22),pink,0,-.27,-.25);for(const x of [-.06,.06])for(const z of [-.31,-.19])add(body,new T.CapsuleGeometry(.021,.05,5,10),pink,x,-.40,z);
 const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>{const l=joint(g,a*.21,.52,b*.40);add(l,new T.CylinderGeometry(.088,.070,.42,18),white,0,-.21,0);add(l,new T.CylinderGeometry(.074,.082,.10,18),hoof,0,-.46,0);return l;});
 const neck=joint(g,0,.90,.50),head=joint(neck,0,.17,.22);add(neck,blob(.17,.20,.24,2.3,24),white,0,.02,.02).rotation.x=-.5;
 add(head,patched(blob(.205,.195,.21,2.4,40),seed+3.4,.2),hide,0,.03,.02);const snout=joint(head,0,-.075,.19);add(snout,blob(.165,.105,.11,2.4,28),pink);const jaw=joint(snout,0,-.055,-.01);add(jaw,blob(.125,.055,.09,2.4,22),pink,0,-.018,0);for(const s of [-1,1])add(snout,new T.SphereGeometry(.020,10,8),mat('#a9675c'),s*.062,.022,.098).scale.set(1,.8,.5);
 const lids=eyes(head,.125,.060,.178,.040,.42);for(const s of [-1,1])add(head,new T.SphereGeometry(.036,12,8),mat('#f6c3b6'),s*.165,-.018,.150).scale.set(1,.7,.4);
 for(const s of [-1,1]){const h=add(head,new T.ConeGeometry(.035,.13,14),horn,s*.115,.235,-.02);h.rotation.z=-s*.42;}
 const ears=[-1,1].map(s=>{const e=joint(head,s*.185,.12,-.02);e.rotation.z=-s*.22;add(e,blob(.10,.052,.030,2.1,20),dark,s*.09,0,0);add(e,blob(.070,.032,.018,2.1,16),pink,s*.09,-.004,.018).castShadow=false;return e;});
 add(head,blob(.085,.060,.070,2.1,18),dark,0,.215,.055);
 add(neck,new T.TorusGeometry(.185,.018,10,34),mat('#c9503f',.6),0,-.015,.075).rotation.x=.85;add(neck,lathe([[0,.05],[.022,.045],[.034,.0],[.048,-.045],[.040,-.045],[0,-.03]],20),mat('#e2b04a',.35),0,-.185,.205);
 const tail=joint(g,0,.96,-.57);add(tail,pipe([[0,0,0],[0,-.08,-.06],[0,-.30,-.09],[0,-.48,-.08]],.015,16),white);add(tail,blob(.040,.075,.040,2.1,14),dark,0,-.53,-.08);
 for(const j of [body,neck,head,snout,jaw,tail,...legs,...ears])bakeColours(j);
 return {g,body,neck,head,jaw,ears,legs,tail,blink(shut){for(const e of lids)e.scale.y=shut?.12:1;}};}
export function pigModel(scale=1,tone='#f4b9ae'){
 const g=new T.Group(),q=new T.Group(),skin=mat(tone,.8),deep=mat('#e8998f',.75),hoof=mat('#a9746a',.7);g.name='Pig';g.add(q);q.scale.setScalar(scale);q.userData.moves=true;
 const body=joint(q,0,.33,0);add(body,blob(.255,.235,.375,2.4,40),skin);add(body,blob(.19,.12,.27,2.3,26),mat('#fad2c8',.85),0,-.135,.0);
 const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>{const l=joint(q,a*.135,.19,b*.22);add(l,new T.CylinderGeometry(.064,.054,.15,16),skin,0,-.07,0);add(l,new T.CylinderGeometry(.055,.060,.045,16),hoof,0,-.165,0);return l;});
 const head=joint(q,0,.41,.33);add(head,blob(.205,.190,.185,2.3,34),skin);const nose=add(head,new T.CylinderGeometry(.082,.090,.085,26).rotateX(Math.PI/2),deep,0,-.035,.19);nose.castShadow=true;for(const s of [-1,1])add(head,new T.SphereGeometry(.016,10,8),mat('#a85c57'),s*.030,-.030,.233).scale.set(.8,1.2,.4);
 const lids=eyes(head,.105,.050,.150,.028,.42);for(const s of [-1,1])add(head,new T.SphereGeometry(.034,12,8),mat('#f1948c'),s*.140,-.035,.128).scale.set(1,.7,.4);
 const ears=[-1,1].map(s=>{const e=joint(head,s*.115,.155,.02);e.rotation.set(.55,s*.25,-s*.45);add(e,blob(.062,.085,.020,2.0,18),skin,0,.05,0);add(e,blob(.040,.058,.012,2.0,14),deep,0,.048,.014).castShadow=false;return e;});
 const tail=joint(q,0,.40,-.36);add(tail,pipe(Array.from({length:15},(_,i)=>[Math.cos(i*.8)*.032,Math.sin(i*.8)*.032+.01,-.006*i-.01]),.012,40),deep);
 for(const j of [body,head,tail,...legs,...ears])bakeColours(j);
 return {g,q,body,head,ears,legs,tail,scale,blink(shut){for(const e of lids)e.scale.y=shut?.12:1;}};}
const PLUME=[['#fff6e6','#f0dcc0'],['#c9793f','#8f4f2b'],['#e6b06c','#b97b40'],['#6d5247','#3f302b']];
export function henModel(kind=0){
 const g=new T.Group(),[tone,edge]=PLUME[kind%PLUME.length],coat=mat(tone),trim=mat(edge),red=mat('#d8402f',.55),gold=mat('#f0a93a',.5);g.name='Hen';
 const body=joint(g,0,.20,0);add(body,blob(.118,.115,.150,2.1,30),coat).rotation.x=-.18;add(body,blob(.085,.085,.080,2.1,20),coat,0,.035,.085);for(const [i,a]of [-.42,-.14,.14,.42].entries()){const f=add(body,blob(.022,.085,.030,2.1,14),i%2?trim:coat,Math.sin(a)*.075,.105,-.140);f.rotation.set(-.62,0,-a);}
 const wings=[-1,1].map(s=>{const w=joint(body,s*.105,.035,.0);add(w,blob(.022,.068,.098,2.2,20),trim,s*.008,-.035,-.010);return w;});
 const neck=joint(body,0,.10,.105),head=joint(neck,0,.085,.015);add(neck,new T.CapsuleGeometry(.042,.07,8,16),coat,0,.03,0);add(head,new T.SphereGeometry(.056,22,16),coat,0,.015,.0);const beak=add(head,new T.ConeGeometry(.021,.048,12),gold,0,.008,.068);beak.rotation.x=Math.PI/2;for(const [y,z,r]of [[.078,.022,.018],[.086,-.004,.021],[.076,-.030,.017]])add(head,new T.SphereGeometry(r,12,9),red,0,y,z).scale.set(.55,1.1,1);add(head,new T.SphereGeometry(.015,10,8),red,0,-.030,.052).scale.set(.7,1.3,.7);
 const lids=eyes(head,.036,.026,.040,.0115,.62);const legs=[-1,1].map(s=>{const l=joint(g,s*.045,.105,.0);add(l,new T.CylinderGeometry(.0085,.0085,.10,8),gold,0,-.05,0);for(const a of [-.5,0,.5]){const t=add(l,new T.CapsuleGeometry(.0065,.035,4,6).rotateX(Math.PI/2),gold,Math.sin(a)*.022,-.098,Math.cos(a)*.022+.004);t.rotation.y=a;}return l;});
 for(const j of [body,neck,head,...wings,...legs])bakeColours(j);return {g,body,neck,head,wings,legs,blink(shut){for(const e of lids)e.scale.y=shut?.12:1;}};}
export function chickModel(){const g=new T.Group(),down=mat('#ffdf6b',.95),gold=mat('#f0963a',.5);g.name='Chick';const body=joint(g,0,.062,0);add(body,blob(.046,.044,.052,2.1,20),down);const neck=joint(body,0,.040,.020),head=joint(neck,0,.012,.006);add(head,new T.SphereGeometry(.036,18,14),down);const beak=add(head,new T.ConeGeometry(.009,.018,8),gold,0,-.002,.040);beak.rotation.x=Math.PI/2;const lids=eyes(head,.020,.008,.029,.0065,.55),wings=[-1,1].map(s=>{const w=joint(body,s*.043,.006,0);add(w,blob(.010,.022,.030,2.1,12),mat('#f6cb49',.95));return w;}),legs=[-1,1].map(s=>{const l=joint(g,s*.018,.030,0);add(l,new T.CylinderGeometry(.004,.004,.030,6),gold,0,-.014,0);add(l,blob(.010,.003,.014,2,8),gold,0,-.028,.006);return l;});for(const j of [body,head,...wings,...legs])bakeColours(j);return {g,body,neck,head,wings,legs,blink(shut){for(const e of lids)e.scale.y=shut?.12:1;}};}
// Four feet, or two, along the way they go; `k`: how much of a walk it is.
export function step(a,phase,k){a.legs.forEach((l,i)=>l.rotation.x=.42*k*Math.sin(phase+(a.legs.length===4?[0,Math.PI,Math.PI,0][i]:i*Math.PI)));}
