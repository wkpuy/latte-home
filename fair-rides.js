import * as T from 'three';
import {weld} from './slim.js?v=look43';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {WHEEL,ROUNDABOUT,ARENA} from './fair-data.js?v=look43';
import {cabinAt,seatAt,CAR} from './fair-state.js?v=look43';
import {add,cushion,leg,lathe,pipe} from './furniture.js?v=look43';
import {slab,contactShade} from './bedroom.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
import {signBoard} from './eatery-scene.js?v=look43';
// The three big rides of the night market. Each is built round its own middle and only does as it is told: how far round, how
// high, who sits where is worked out in fair-state.js.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.6,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),TAU=Math.PI*2;
// Several pieces as one, each with its own colour in the vertices.
export function painted(parts){const c=new T.Color();return weld(mergeGeometries(parts.map(([g,colour,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1])=>{g=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);const k=Array.isArray(s)?V(...s):V(s,s,s);g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),k));c.set(colour);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));return g;})));}
const many=(parent,g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.raycast=()=>{};parent.add(o);return o;},M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),ONE=V(1,1,1),P=V();
const place=(o,i,x,y,z,rx=0,ry=0,rz=0)=>o.setMatrixAt(i,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),ONE));
const spoke=(a,b,r)=>{const l=a.distanceTo(b),g=new T.CylinderGeometry(r,r,l,8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()));const m=a.clone().lerp(b,.5);return g.translate(m.x,m.y,m.z);};
export const CABIN={floor:.30,seat:.30,back:-.12};
// ---- the big wheel
export function createWheel(parent,bulbs){
 const g=new T.Group(),turning=new T.Group(),{r,hub,cabins:n,hang}=WHEEL;g.position.set(WHEEL.x,0,WHEEL.z);parent.add(g);turning.position.y=hub;g.add(turning);
 const rim='#fdf3df',arms='#e8647c',steel='#f7c659',parts=[];
 for(const s of [-1,1]){const z=s*.66;parts.push([new T.TorusGeometry(r,.055,8,72),rim,0,0,z],[new T.TorusGeometry(r*.60,.035,8,56),'#7cc4c9',0,0,z]);for(let i=0;i<n;i++){const a=i*TAU/n,o=V(r*Math.sin(a),-r*Math.cos(a),z),b=(i+.5)*TAU/n,m=V(r*.6*Math.sin(b),-r*.6*Math.cos(b),z);parts.push([spoke(V(0,0,z),o,.034),i%2?arms:rim],[spoke(o,m,.022),steel]);parts.push([spoke(m,V(r*Math.sin(a+TAU/n),-r*Math.cos(a+TAU/n),z),.022),steel]);}}
 for(let i=0;i<n;i++){const a=i*TAU/n;parts.push([spoke(V(r*Math.sin(a),-r*Math.cos(a),-.70),V(r*Math.sin(a),-r*Math.cos(a),.70),.034),steel]);}
 parts.push([new T.CylinderGeometry(.24,.24,1.7,24),arms,0,0,0,Math.PI/2],[new T.CylinderGeometry(.46,.46,.05,40),steel,0,0,.80,Math.PI/2],[new T.CylinderGeometry(.34,.34,.06,40),rim,0,0,.83,Math.PI/2]);
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.42});add(turning,painted(parts),paint);
 // a star on the hub, seen from the road
 const star=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?.11:.26;star[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}add(turning,new T.ExtrudeGeometry(star,{depth:.04,bevelEnabled:false}),mat('#ffd766',.4,{emissive:'#ffb63c',emissiveIntensity:.35}),0,0,.86);
 bulbs(turning,Array.from({length:60},(_,i)=>{const a=i*TAU/60;return [r*Math.sin(a),-r*Math.cos(a),.73,['#ffd36a','#ff8fae','#8fe3e8'][i%3]];}).concat(Array.from({length:n*4},(_,k)=>{const i=k%n,q=(1+(k/n|0))*r/5.2,a=i*TAU/n;return [q*Math.sin(a),-q*Math.cos(a),.72,i%2?'#fff0c0':'#ffb0c4'];})),{size:.045});
 // what holds it up, and the step one gets on from
 const still=new T.Group();g.add(still);const legs=[];for(const s of [-1,1])for(const e of [-1,1])legs.push([spoke(V(e*2.25,-.05,s*1.15),V(e*.08,hub+.05,s*.98),.085),'#4f7fa6']);for(const s of [-1,1])legs.push([spoke(V(-1.32,2.35,s*1.08),V(1.32,2.35,s*1.08),.045),steel]);add(still,painted(legs),paint);
 add(still,slab(1.9,.18,.95,.03),mat('#c9985f',.75),0,.09,1.02);add(still,slab(1.5,.09,.34,.02),mat('#b07f4c',.75),0,.045,1.66);for(const x of [-1.02,1.02])add(still,pipe([[x,.0,1.45],[x,.85,1.42],[x,.85,.70],[x,0,.66]],.026,24),mat('#f7c659',.4));contactShade(g,5.4,2.9,0,0,.4,.004);bakeColours(still);
 // the cabins: round tubs with a bench and a little roof
 const tub=painted([[lathe([[0,0],[.34,.01],[.43,.09],[.475,.43],[.45,.44],[.41,.11],[0,.05]],30),'#ffffff']]),trim=painted([[new T.TorusGeometry(.465,.026,8,34),'#fff6e2',0,.44,0,Math.PI/2],[slab(.74,.05,.28,.02),'#c9985f',0,.275,-.20],...[0,1,2,3].map(i=>{const a=Math.PI/4+i*Math.PI/2;return [leg(1.08,.014,.014),'#fff6e2',.43*Math.sin(a),.96,.43*Math.cos(a)];}),[new T.TorusGeometry(.50,.020,8,34),'#fff6e2',0,1.49,0,Math.PI/2],[spoke(V(0,1.60,0),V(0,hang,0),.022),'#f7c659']]),roof=painted([[new T.ConeGeometry(.54,.20,30,1,true),'#ffffff',0,1.585,0]]);
 const body=many(g,tub,new T.MeshStandardMaterial({vertexColors:true,roughness:.4,side:T.DoubleSide}),n),top=many(g,roof,body.material,n),rail=many(g,trim,paint,n),colours=['#e8647c','#f7b84a','#6fbf9a','#5fa8d3','#b48ad0'];for(let i=0;i<n;i++){body.setColorAt(i,new T.Color(colours[i%5]));top.setColorAt(i,new T.Color(colours[(i+2)%5]));}
 const at=(i,turn,sway=0)=>{const p=cabinAt(i,turn);return {x:p.x+Math.sin(sway)*hang,y:p.y-Math.cos(sway)*hang,sway};};
 return {g,at,update(turn,sway){turning.rotation.z=turn;for(let i=0;i<n;i++){const p=at(i,turn,sway(i));for(const o of [body,top,rail])place(o,i,p.x,p.y,0,0,0,p.sway);}for(const o of [body,top,rail])o.instanceMatrix.needsUpdate=true;}};}
// ---- horses that go round
export const SADDLE=.56;
function horse(){const w='#ffffff',b=new T.SphereGeometry(1,20,14),parts=[[b,w,0,.44,0,0,0,0,[.15,.155,.29]],[b,w,0,.47,.20,0,0,0,[.12,.15,.13]],[b,w,0,.62,.33,-.62,0,0,[.075,.20,.095]],[b,w,0,.80,.45,.55,0,0,[.075,.085,.15]],[b,w,0,.755,.545,.3,0,0,[.052,.055,.07]]];
 for(const s of [-1,1]){parts.push([new T.ConeGeometry(.026,.09,8),w,s*.045,.90,.40,0,0,-s*.2]);for(const [z,a,k]of [[.22,-.75,.9],[-.20,.55,-.7]]){const x=s*.085;parts.push([spoke(V(x,.38,z),V(x,.22,z-Math.sin(a)*.17),.042),w],[spoke(V(x,.22,z-Math.sin(a)*.17),V(x,.08,z-Math.sin(a)*.17-k*.10),.030),w]);}}
 return painted(parts);}
function tack(){const gold='#f3c24c',m='#ffffff',b=new T.SphereGeometry(1,16,10),parts=[[b,m,0,.545,-.01,0,0,0,[.165,.06,.17]],[b,gold,0,.585,.10,0,0,0,[.05,.05,.03]],[b,gold,0,.60,-.15,0,0,0,[.10,.06,.03]],[new T.TorusGeometry(.155,.016,8,28),gold,0,.44,.0,0,0,0,[1,1.04,1]],[new T.TorusGeometry(.066,.010,8,22),gold,0,.79,.49,.35,0,0]];
 for(let i=0;i<6;i++)parts.push([b,m,0,.90-i*.055,.36-i*.040,0,0,0,[.030,.055,.045]]);for(let i=0;i<4;i++)parts.push([b,m,0,.47-i*.075,-.31-.035*Math.sin(i),0,0,0,[.045-.005*i,.06,.045]]);for(const s of [-1,1])for(const [z,a,k]of [[.22,-.75,.9],[-.20,.55,-.7]])parts.push([b,'#5b463c',s*.085,.07,z-Math.sin(a)*.17-k*.105,0,0,0,[.036,.030,.042]],[b,'#33231c',s*.066,.82,.475,0,0,0,[.012,.018,.018]]);
 return painted(parts);}
export function createRoundabout(parent,bulbs){
 const g=new T.Group(),turning=new T.Group(),{r,seats:n,high}=ROUNDABOUT;g.position.set(ROUNDABOUT.x,0,ROUNDABOUT.z);parent.add(g);g.add(turning);
 const base=new T.Group();g.add(base);add(base,lathe([[r,0],[r,.10],[r-.06,.12],[0,.12]],64),mat('#d7a86a',.7));bakeColours(base);contactShade(g,6.4,6.4,0,0,.4,.004);
 const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.45,side:T.DoubleSide}),parts=[],wedge=(r0,r1,y0,y1,i,m,c)=>parts.push([new T.CylinderGeometry(r0,r1,y1-y0,4,1,true,i*TAU/m,TAU/m),c,0,(y0+y1)/2,0]);
 parts.push([lathe([[r-.10,.12],[r-.10,.20],[r-.14,high],[0,high]],64),'#e9c48c'],[new T.TorusGeometry(r-.12,.03,8,64),'#fff6e2',0,high,0,Math.PI/2]);
 for(let i=0;i<16;i++){wedge(.56,.62,high,2.55,i,16,i%2?'#fff3d8':'#e8879c');wedge(.16,r+.10,2.62,3.60,i,16,i%2?'#fff6e2':'#e8647c');wedge(r+.10,r+.06,2.36,2.62,i,16,i%2?'#e8647c':'#fff6e2');parts.push([new T.CircleGeometry((r+.08)*Math.PI/16,16,Math.PI,Math.PI),i%2?'#e8647c':'#fff6e2',(r+.07)*Math.sin((i+.5)*TAU/16),2.37,(r+.07)*Math.cos((i+.5)*TAU/16),0,(i+.5)*TAU/16,0,[1,.62,1]]);}
 for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;parts.push([new T.CircleGeometry(.17,28),'#bfe3ea',.60*Math.sin(a),1.65,.60*Math.cos(a),0,a,0],[new T.TorusGeometry(.18,.022,8,30),'#f3c24c',.60*Math.sin(a),1.65,.60*Math.cos(a),0,a,0]);}
 parts.push([lathe([[0,.34],[.05,.30],[.09,.20],[.05,.10],[.16,.0],[.18,-.05]],20),'#f3c24c',0,3.62,0],[new T.CylinderGeometry(2.62,2.62,.03,48),'#f7dba6',0,2.60,0]);
 for(let i=0;i<n;i++){const p=seatAt(i,0);parts.push([leg(2.40,.022,.022),'#f3c24c',p.x,high+1.18,p.z]);}add(turning,painted(parts),paint);
 bulbs(turning,Array.from({length:32},(_,i)=>{const a=i*TAU/32;return [(r+.15)*Math.sin(a),2.62,(r+.15)*Math.cos(a),i%2?'#ffd36a':'#ffb0c4'];}).concat(Array.from({length:40},(_,k)=>{const i=k%8,t=(1+(k/8|0))/6,a=i*TAU/8;return [((r+.1)*(1-t)+.16*t)*Math.sin(a),2.66+.98*t,((r+.1)*(1-t)+.16*t)*Math.cos(a),'#fff0c0'];})),{size:.042});
 const coats=['#fffaf2','#f7dcd8','#e9e0f3','#fdf0cf','#dcefe9','#fffaf2','#d9e6f5','#f3dcc6'],cloth=['#e8647c','#5fa8d3','#b48ad0','#6fbf9a','#f08a4b','#7a6bc0','#e8647c','#4f9a8f'],bodies=many(turning,horse(),mat('#ffffff',.38,{vertexColors:true}),n),gear=many(turning,tack(),mat('#ffffff',.5,{vertexColors:true}),n);for(let i=0;i<n;i++){bodies.setColorAt(i,new T.Color(coats[i]));gear.setColorAt(i,new T.Color(cloth[i]));}
 const lift=(i,turn,going)=>.02+.11*going*(1-Math.cos(turn*3.5+i*2.4))/2;
 return {g,lift,at(i,turn,going=1){const p=seatAt(i,turn);return {x:p.x,y:high+lift(i,turn,going),z:p.z,yaw:p.a+Math.PI/2};},
  update(turn,going){turning.rotation.y=turn;for(let i=0;i<n;i++){const p=seatAt(i,0);for(const o of [bodies,gear])place(o,i,p.x,high+lift(i,turn,going),p.z,0,p.a+Math.PI/2,0);}bodies.instanceMatrix.needsUpdate=gear.instanceMatrix.needsUpdate=true;}};}
// ---- bumper cars
export const DRIVER={seat:.27,back:-.13};
export function createArena(parent,bulbs,n){
 const g=new T.Group(),still=new T.Group(),{w,d,floor}=ARENA;g.position.set(ARENA.x,0,ARENA.z);parent.add(g);g.add(still);
 const deck=add(still,slab(w,floor,d,.02),mat('#4d5563',.32,{metalness:.25}),0,floor/2-.005,0);deck.castShadow=false;
 for(let i=0;i<22;i++)for(const s of [-1,1])add(still,slab(w/22-.004,.17,.10,.03),mat(i%2?'#fff6e2':'#e2574c',.45),-w/2+(i+.5)*w/22,floor+.085,s*(d/2-.03));for(let i=0;i<13;i++)for(const s of [-1,1])add(still,slab(.10,.17,d/13-.004,.03),mat(i%2?'#fff6e2':'#e2574c',.45),s*(w/2-.03),floor+.085,-d/2+(i+.5)*d/13);
 const post=mat('#4f7fa6',.4),bar=mat('#f7c659',.4);for(const x of [-1,1])for(const z of [-1,1]){add(still,leg(3.0,.055,.055),post,x*(w/2-.02),1.5,z*(d/2-.02));add(still,new T.SphereGeometry(.09,16,12),bar,x*(w/2-.02),3.04,z*(d/2-.02));}for(const z of [-1,1])add(still,slab(w,.07,.07,.02),post,0,2.95,z*(d/2-.02));for(const x of [-1,1])add(still,slab(.07,.07,d,.02),post,x*(w/2-.02),2.95,0);
 // coloured pennants under the beams instead of a roof, so that one can look in from above
 for(let i=0;i<20;i++){const o=add(still,new T.ConeGeometry(.12,.24,3,1).scale(1,1,.08),mat(['#e8647c','#f7b84a','#6fbf9a','#5fa8d3'][i%4],.8),-w/2+(i+.5)*w/20,2.80,d/2-.02);o.rotation.x=Math.PI;o.castShadow=false;}bakeColours(still);
 const wood=mat('#3a4a8c',.6),sign=signBoard('รถบัมป์','🚗','#3a4a8c','#ffe9a8'),board=add(g,new T.BoxGeometry(2.5,.54,.06),[wood,wood,wood,wood,sign,wood],0,3.28,d/2);board.castShadow=false;contactShade(g,w+.6,d+.6,0,0,.35,.004);
 bulbs(g,Array.from({length:34},(_,i)=>[-w/2+i*w/33,3.02,d/2,['#ffd36a','#8fe3e8','#ff8fae'][i%3]]).concat(Array.from({length:22},(_,i)=>[(i%2?1:-1)*w/2,3.02,-d/2+(i>>1)*d/10,'#ffd36a'])),{size:.042});
 const colours=['#e8647c','#5fa8d3','#6fbf9a','#f7b84a'],cars=Array.from({length:n},(_,i)=>{const q=new T.Group(),b=new T.Group();q.add(b);g.add(q);const c=mat(colours[i%4],.28),dark=mat('#2f333b',.8),cream=mat('#fff6e2',.5);
  const ring=add(b,new T.TorusGeometry(CAR.r-.10,.095,14,46),dark,0,.15,0);ring.rotation.x=Math.PI/2;ring.scale.set(.94,1.06,1);
  const shell=add(b,lathe([[.0,.05],[.40,.06],[.50,.13],[.50,.24],[.44,.37],[.40,.385],[.37,.34],[.36,.20],[0,.19]],44),c);shell.scale.set(.94,1,1.06);
  const nose=add(b,new T.SphereGeometry(.30,28,16),c,0,.22,.27);nose.scale.set(1.05,.60,.72);add(b,slab(.09,.012,.44,.005),cream,0,.40,.33).rotation.x=.42;for(const s of [-1,1]){add(b,new T.SphereGeometry(.058,16,12),cream,s*.18,.30,.47);add(b,new T.SphereGeometry(.03,12,10),dark,s*.18,.30,.515);}
  add(b,cushion(.52,.10,.40,{puff:.4,seed:i+2}),cream,0,.22,-.12);add(b,cushion(.56,.36,.11,{puff:.35,seed:i+5}),c,0,.44,-.38).rotation.x=-.14;
  add(b,leg(1.60,.014,.010),bar,-.24,1.02,-.45);add(b,new T.ConeGeometry(.09,.20,3,1).scale(1,1,.1),mat(colours[(i+2)%4],.8,{side:T.DoubleSide}),-.14,1.72,-.45).rotation.z=-Math.PI/2;
  bakeColours(b);const wheel=new T.Group();wheel.position.set(0,.46,.16);wheel.rotation.x=-.85;q.add(wheel);add(wheel,new T.TorusGeometry(.10,.018,10,26),dark);add(wheel,slab(.18,.025,.018,.005),dark);bakeColours(wheel);
  contactShade(q,1.4,1.5,0,0,.55,.004);return {q,b,wheel};});
 return {g,cars,update(list,time){list.forEach((c,i)=>{const {q,b,wheel}=cars[i];q.position.set(c.x,floor,c.z);q.rotation.y=c.yaw;const k=c.shook*Math.exp(-(1-c.shook)*1.2);b.rotation.set(.07*k*Math.sin(time*26),0,.06*k*Math.cos(time*23));wheel.rotation.z=.5*Math.sin(time*1.7+i*2);});}};}
