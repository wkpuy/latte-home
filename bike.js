import * as T from 'three';
import {slab,woodMat,contactShade} from './bedroom.js?v=look42';
import {add,pipe,lathe,enamel,steel,leg} from './furniture.js?v=look42';
import {surface} from './surfaces.js?v=look42';
import {plantFoot,reachHand} from './character-contact.js?v=look42';
import {remember} from './living-state.js?v=look42';
import {practised} from './growth-state.js?v=look42';
import {BIKE_STAND} from './grounds.js?v=look42';
import {TRIPS,MOUNT,OFF,planRide,rideAt,beside,atHome,rideBlock,wantsRide} from './bike-state.js?v=look42';
// Her bicycle: made to her size, with a basket in front. It stands by the bench, and where she gets off it, there it stays.
const V=(x,y,z)=>new T.Vector3(x,y,z),R=.19,WHEELS=[-.40,.40],SEAT=.445,CRANK=V(0,.235,.015),GRIP=V(.27,.665,.20),REACH=.058;
export function makeBike(house){const {world}=house;
 const g=new T.Group(),lean=new T.Group();g.name='Bike';g.userData.homeAction='bike';world.add(g);g.add(lean);
 const mint=enamel('#8fc1b5'),cream=enamel('#f4ead3'),chrome=steel(),tyre=new T.MeshStandardMaterial({color:'#efe3cb',roughness:.8}),dark=new T.MeshStandardMaterial({color:'#4a3a2e',roughness:.6}),leather=surface('cloth','#a9683f',{scale:7,bump:.5}),wicker=surface('cloth','#c99a62',{scale:4,bump:2.4});
 const wheel=parent=>{const w=new T.Group();parent.add(w);const t=add(w,new T.TorusGeometry(R-.024,.026,12,40),tyre);t.rotation.y=Math.PI/2;const rim=add(w,new T.TorusGeometry(R-.052,.008,8,40),chrome);rim.rotation.y=Math.PI/2;const hub=add(w,new T.CylinderGeometry(.018,.018,.07,14),chrome);hub.rotation.z=Math.PI/2;for(let i=0;i<12;i++){const s=add(w,new T.CylinderGeometry(.0022,.0022,R-.05,5),chrome,(i%2?.012:-.012),Math.cos(i*Math.PI/6)*(R-.05)/2,Math.sin(i*Math.PI/6)*(R-.05)/2);s.rotation.x=i*Math.PI/6;s.castShadow=false;}return w;};
 const back=wheel(lean);back.position.set(0,R,WHEELS[0]);
 // a low step-through frame, a mudguard over each wheel, a chain case
 const tube=(pts,r=.017)=>add(lean,pipe(pts,r),mint);tube([[0,.235,.015],[0,.26,.12],[0,.38,.25],[0,.50,.295]],.022);tube([[0,.235,.015],[0,.32,-.065],[0,.415,-.115]],.02);for(const s of [-1,1]){tube([[s*.02,.235,.0],[s*.048,.215,-.2],[s*.046,R,WHEELS[0]]],.011);tube([[s*.014,.36,-.09],[s*.046,.29,-.26],[s*.046,R,WHEELS[0]]],.010);}
 const guard=(parent,a0,a1)=>{const p=[];for(let i=0;i<=14;i++){const a=a0+(a1-a0)*i/14;p.push([0,Math.sin(a)*(R+.026),Math.cos(a)*(R+.026)]);}const m=add(parent,pipe(p,.026,28),cream);m.scale.x=1.25;return m;};guard(lean,.75,3.25).position.set(0,R,WHEELS[0]);
 const casing=add(lean,slab(.018,.085,.36,.009),cream,.055,.212,-.19);casing.rotation.x=-.12;casing.castShadow=false;
 const saddle=add(lean,new T.SphereGeometry(1,26,16),leather,0,SEAT-.02,-.13);{const p=saddle.geometry.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i);p.setXYZ(i,p.getX(i)*(.105-.055*Math.max(0,z)),y*(y>0?.026:.038),z*.125);}saddle.geometry.computeVertexNormals();}
 // luggage carrier, back light, stand
 add(lean,slab(.15,.014,.26,.006),chrome,0,.425,-.42);for(const s of [-1,1])add(lean,pipe([[s*.06,.42,-.5],[s*.055,.3,-.45],[s*.048,R,WHEELS[0]]],.006),chrome);add(lean,new T.SphereGeometry(.021,14,10),new T.MeshStandardMaterial({color:'#d8483c',roughness:.25}),0,.355,-.548);
 const stand=add(lean,pipe([[0,0,0],[.0,-.09,.0],[.075,-.175,.02]],.008),chrome,.02,.18,-.10);
 // what turns with the handlebar
 const fork=new T.Group();fork.position.set(0,0,.33);lean.add(fork);const front=wheel(fork);front.position.set(0,R,WHEELS[1]-.33);const f=(pts,r=.011,m=mint)=>add(fork,pipe(pts,r),m);for(const s of [-1,1])f([[s*.02,.46,-.03],[s*.044,.37,.02],[s*.046,R,WHEELS[1]-.33]]);f([[0,.36,.012],[0,.50,-.035],[0,.64,-.06]],.016,chrome);guard(fork,.1,2.2).position.set(0,R,WHEELS[1]-.33);
 f([[-GRIP.x-.03,GRIP.y,GRIP.z-.36],[-.20,GRIP.y,GRIP.z-.33],[-.08,GRIP.y-.01,-.05],[.08,GRIP.y-.01,-.05],[.20,GRIP.y,GRIP.z-.33],[GRIP.x+.03,GRIP.y,GRIP.z-.36]],.011,chrome);const grips=[-1,1].map(s=>{const o=add(fork,new T.CapsuleGeometry(.019,.075,6,14),leather,s*GRIP.x,GRIP.y,GRIP.z-.345);o.rotation.set(Math.PI/2-.12,0,s*1.2);return o;});
 const bell=add(fork,new T.SphereGeometry(.024,18,10,0,Math.PI*2,0,Math.PI/2),chrome,.11,GRIP.y+.012,-.055);
 // the basket, with a posy and a loaf in it
 const basket=new T.Group();basket.position.set(0,.45,.145);fork.add(basket);add(basket,lathe([[0,0],[.10,0],[.105,.01],[.135,.155],[.142,.165],[.130,.168],[.098,.016],[0,.012]],30),wicker).scale.set(1.15,1,.82);add(basket,new T.TorusGeometry(.137,.009,8,34),wicker,0,.165,0).rotation.x=Math.PI/2;basket.children[1].scale.set(1.15,.82,1);
 const leafy=new T.MeshStandardMaterial({color:'#7fa35a',roughness:.8});for(let i=0;i<9;i++){const a=i*2.4,d=.028+.006*i%.05,o=add(basket,new T.SphereGeometry(.026,12,9),new T.MeshStandardMaterial({color:['#f4a6b4','#fff6ea','#f6cf66'][i%3],roughness:.7}),-.045+Math.cos(a)*d,.195+.012*(i%3),Math.sin(a)*d);o.scale.y=.75;if(i%2)add(basket,new T.SphereGeometry(.022,8,6),leafy,-.045+Math.cos(a)*(d+.03),.168,Math.sin(a)*(d+.02)).scale.y=.5;}
 const loaf=add(basket,new T.CapsuleGeometry(.024,.17,8,16),surface('cloth','#c98b4a',{scale:7,bump:1}),.075,.18,.0);loaf.rotation.set(.35,0,-.35);
 const crank=new T.Group();crank.position.copy(CRANK);lean.add(crank);{const tap=house.unseen(new T.Mesh(new T.BoxGeometry(.46,.78,1.35)));tap.position.set(0,.39,0);g.add(tap);}add(crank,new T.TorusGeometry(.042,.007,8,26),chrome,.045,0,0).rotation.y=Math.PI/2;const pedals=[1,-1].map(s=>{const arm=add(crank,slab(.012,REACH,.018,.004),chrome,s*.062,s*REACH/2,0),p=add(crank,slab(.10,.016,.06,.005),dark,s*.125,s*REACH,0);return {arm,p,s};});
 contactShade(g,.42,1.25,0,0,.42,.012);
 return {g,lean,fork,back,front,crank,pedals,stand,grips,bell};
}
export function setupBike(s,d,house,actor,{start,say,ring=()=>{}}){
 const bike=makeBike(house),{g,lean,fork,crank,stand}=bike,b=d.bones,at={...BIKE_STAND};let task=null,stood=[],sat=[],from=V(0,0,0),yaw0=0,byke0=0,rung=0,trailer=null;house.targets.push(g);
 const park=()=>{g.position.set(at.x,-.045,at.z);g.rotation.set(0,at.yaw,0);lean.rotation.z=-.10;fork.rotation.y=.32;stand.rotation.x=0;};park();
 function ride(kind,manual=true,reason=''){const blocked=rideBlock(s);if(blocked){if(manual)say(blocked);return false;}
  if(kind!=='home'&&!atHome(at)&&!manual)kind='home';const by=beside(at),plan=by&&planRide(at,kind);if(!plan){if(manual)say('ตรงนี้ปั่นออกไปไม่ได้ ลองใหม่อีกทีนะ');return false;}const {x,z}=at,first=practised(s,'bike')<1;
  return start({id:'bike',byHand:manual,trip:kind,plan,name:'จักรยาน',action:TRIPS[kind].name,anchor:by,look:{x:at.x,z:at.z},mode:'Idle',emotion:'Happy',duration:plan.seconds+MOUNT+OFF,reason,validate:()=>Math.hypot(at.x-x,at.z-z)<.1,effects:{joy:kind==='home'?4:14,energy:-7,food:-3},
   message:first?'ปั่นได้แล้ว! ตอนแรกส่ายไปส่ายมาเลย':kind==='town'?'ปั่นรอบเมืองมาแล้ว ลมเย็นดีจัง ♡':kind==='around'?'ปั่นรอบบ้านครบรอบแล้ว ♡':'เอาจักรยานกลับมาจอดแล้ว',complete(){remember(s,'bike',kind==='town'?'ปั่นจักรยานเข้าเมือง':kind==='around'?'ปั่นจักรยานรอบบ้าน':'ปั่นจักรยานกลับบ้าน','bike');return true;}},manual);}
 function reset(){if(task)park();task=null;}
 // A touch on her while she rides: she rings the bell and treads harder for a while.
 function hand(kind,ray){if(kind!=='tap'||!task)return false;const p=actor.position.clone();p.y+=.55;if(ray.distanceToPoint(p)>.75)return false;const t=task.duration-task.remaining;if(t<MOUNT+.5||task.remaining<OFF+2)return true;ring();task.bellAt=t;task.sprint=2.6;return true;}
 function pose(now,dt){
  if(now?.id!=='bike'||now.phase!=='doing'){if(task&&now?.phase!=='exiting')reset();else if(task&&now.phase==='exiting')park();return;}
  const t=now.duration-now.remaining,left=now.remaining,E=(a,c)=>T.MathUtils.smoothstep(t,a,c);
  if(now.byHand&&!now.told&&t>MOUNT+1){now.told=true;say('แตะหนูได้นะ เดี๋ยวกดกริ่งแล้วเร่งให้!');}
  if(now.sprint>0){now.sprint-=dt;if(left>OFF+1)now.remaining-=dt*.75*T.MathUtils.smoothstep(now.sprint,0,.8);}
  if(task!==now){task=now;rung=0;from.copy(actor.position);yaw0=actor.rotation.y;byke0=at.yaw;d.samplePose('Idle',.2);stood=Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);d.samplePose('Sit_Test',.65);sat=stood.map(([o])=>[o,o.position.clone(),o.quaternion.clone()]);}
  const p=rideAt(now.plan,t-MOUNT),on=E(.15,1.0),go=E(MOUNT-.2,MOUNT+.6)*T.MathUtils.smoothstep(left,0,.5),new_=Math.exp(-practised(s,'bike')/2.5),shaky=new_*go*Math.min(1,p.v),wob=shaky*(.12*Math.sin(t*4.3)+.07*Math.sin(t*7.1));
  // the bicycle: turned the way it is to go while she gets on, then along the lane, leaning into every bend
  at.x=p.x;at.z=p.z;at.yaw=t<MOUNT?byke0+Math.atan2(Math.sin(p.yaw-byke0),Math.cos(p.yaw-byke0))*E(.7,MOUNT):p.yaw;
  const tilt=T.MathUtils.clamp(-p.bend*p.v*p.v*.075,-.24,.24)*go+wob*.5;g.position.set(p.x,-.045,p.z);g.rotation.set(0,at.yaw,0);lean.rotation.z=T.MathUtils.lerp(-.10,tilt,on);fork.rotation.y=T.MathUtils.clamp(p.bend*.62,-.6,.6)*go+wob*1.3+.32*(1-on);stand.rotation.x=1.35*E(.9,1.4)*T.MathUtils.smoothstep(left,.1,.6);
  bike.back.rotation.x=bike.front.rotation.x=p.went/R;const spin=p.went/R*.42+.6;crank.rotation.x=spin;for(const q of bike.pedals)q.p.rotation.x=-spin;
  // she: up on the saddle, feet on the pedals, hands on the grips
  d.samplePose('Idle',.2);stood.forEach(([o,a,q],i)=>{o.position.lerpVectors(a,sat[i][1],on);o.quaternion.slerpQuaternions(q,sat[i][2],on);});
  const seat=V(Math.sin(at.yaw)*-.15,SEAT-.145,Math.cos(at.yaw)*-.15).add(V(p.x,0,p.z)),bob=.006*Math.sin(spin*2)*go;actor.position.lerpVectors(from,seat,on);actor.position.y+=.16*Math.sin(Math.PI*on)+bob;actor.rotation.set(0,yaw0+Math.atan2(Math.sin(at.yaw-yaw0),Math.cos(at.yaw-yaw0))*on,0);
  d.root.rotation.set(.06*on,0,lean.rotation.z*on);d.root.position.set(-Math.sin(lean.rotation.z)*actor.position.y*on,0,0);b.Head.rotation.z-=lean.rotation.z*.7*on;b.Head.rotation.y+=T.MathUtils.clamp(p.bend*.35,-.35,.35)*go+.10*Math.sin(t*.5)*go;d.model.updateWorldMatrix(true,true);g.updateWorldMatrix(true,true);
  if(on>.4){const k=T.MathUtils.smoothstep(on,.4,1),straight=new T.Quaternion();for(const [i,side]of [[0,'L'],[1,'R']]){const q=bike.pedals[i].p.getWorldPosition(V(0,0,0));q.y+=.055;q.addScaledVector(V(Math.sin(at.yaw),0,Math.cos(at.yaw)),-.02);plantFoot(d,actor,side,b['Foot_'+side].getWorldPosition(V(0,0,0)).lerp(q,k),straight);}
   const bells=now.plan.bells,due=bells.find((w,i)=>i===rung&&t-MOUNT>w);if(due!==undefined){rung++;ring();now.bellAt=t;}
   const greet=now.bellAt!==undefined?T.MathUtils.smoothstep(t-now.bellAt,.2,.7)*(1-T.MathUtils.smoothstep(t-now.bellAt,2.4,3)):0;
   for(const [i,side]of [[1,'L'],[0,'R']]){const to=bike.grips[i].getWorldPosition(V(0,0,0));to.y+=.03;if(side==='L'&&greet)to.lerp(actor.localToWorld(V(.56+.07*Math.sin(t*9),.82,.16)),greet);reachHand(d,actor,side,b['Hand_'+side].getWorldPosition(V(0,0,0)).lerp(to,k));}
   d.setExpression(shaky>.35&&t%5<3?'Wide':greet>.4?'Laugh':p.v>2.3&&t%9<5?'Laugh':'Happy');}
  now.detail=t<MOUNT?'ขึ้นจักรยาน':new_>.4?'ทรงตัวให้ดี ค่อย ๆ ปั่น':now.trip==='town'?'ปั่นชมเมือง กริ๊ง ๆ':'ปั่นรับลม';
  s.position={x:p.x,z:p.z};if(!(trailer=beside(at)))trailer={x:p.x,z:p.z};now.anchor=trailer;
 }
 return {ride,hand,pose,reset,at,auto(){if(!atHome(at)&&!rideBlock(s)&&s.energy>30)return ride('home',false,'ลืมจักรยานไว้ ไปเอากลับบ้านดีกว่า');const kind=wantsRide(s);return !!kind&&ride(kind,false,kind==='town'?'อากาศดี ปั่นจักรยานเข้าเมืองดีกว่า':'อากาศดี ปั่นจักรยานเล่นรอบบ้านดีกว่า');}};
}
