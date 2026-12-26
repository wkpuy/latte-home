import * as T from 'three';
import {slab,contactShade} from './bedroom.js?v=look42';
import {add,cushion,pipe,steel} from './furniture.js?v=look42';
import {bake,bakeColours} from './rooms.js?v=look42';
import {BAYS} from './road-data.js?v=look42';
import {picture,FONT} from './eatery-scene.js?v=look42';
import {middled} from './picture.js?v=look42';
import {surface} from './surfaces.js?v=look42';
// Her own little car: round, open to the sky, with two seats and room for a suitcase behind. It is made like the taxis,
// so it can drive where they drive, but nobody else sits at the wheel. `paint` is what it is called in `COLOURS`.
export const COLOURS=[['mint','เขียวมินต์','#8fcdc2','🟢'],['butter','เหลืองเนย','#f3d480','🟡'],['rose','ชมพูกุหลาบ','#eca3b4','🌸'],['sky','ฟ้าใส','#92bfe4','🔵'],['cherry','แดงเชอร์รี','#d2574f','🔴'],['cream','ครีมนม','#f3e6cb','🤍']];
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.6,more={})=>new T.MeshStandardMaterial({color,roughness,...more});
// In it z is ahead and x to the left, where the pavement is; one drives on the left, so she sits on the right of it.
export const OWN={seat:[-.15,.40,-.22],door:[.70,.10,-.16],high:1.12};
const W=1.20,L=2.46,F=.20,WAIST=.70,R=.215,WHEEL=V(-.15,.735,.235);
// One end of the body: square where it meets the doors, and round everywhere else. It reaches from z 0 to `d`.
function snout(w,h,d,n=3.1){const g=new T.BoxGeometry(2,2,2,34,20,26),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),t=(p.getZ(i)+1)/2,q=Math.max(0,(t-.12)/.88),s=Math.min(1,Math.pow(Math.abs(x)**n+Math.abs(y)**(y>0?n:7)+q**n,-1/n)),low=1-.10*q*q*(y>0?y:0);p.setXYZ(i,x*w/2*s*(1-.05*q),y*h/2*s*low,(t>.12?.12+.88*q*s:t)*d);}g.computeVertexNormals();return g;}
export function createMyCar(house,road,{light,red,beam,lit}){
 const g=new T.Group(),paintwork=new T.Group(),b=new T.Group(),x=W/2;g.name='Vehicle-mine';g.userData.homeAction='ride-mine';g.add(paintwork,b);road.add(g);
 const paint=mat('#ffffff',.30),cream=mat('#fff3dc',.45),tan=mat('#b97a4e',.75),pipe_=mat('#fff3dc',.8),dark=mat('#3a3a40',.8),floor=mat('#7a5a44',.95),chrome=steel(),glass=new T.MeshStandardMaterial({color:'#e4f3f4',transparent:true,opacity:.20,roughness:.05,metalness:.1,depthWrite:false,side:T.DoubleSide});
 // ---- the body: a round nose, a round tail, doors that come up to her elbows, and a hollow between them
 add(b,slab(W-.10,.06,L-.30,.02),dark,0,F-.03,0);add(b,slab(W-.16,.03,1.30,.01),floor,0,F+.02,-.18);
 add(paintwork,snout(W+.02,.56,.83),paint,0,F+.245,.42);add(paintwork,snout(W+.02,.56,.54),paint,0,F+.245,-.72).rotation.y=Math.PI;
 for(const e of [1,-1]){add(paintwork,slab(.105,WAIST-F-.02,1.34,.05),paint,e*(x-.055),F+(WAIST-F)/2,-.17);add(b,slab(.120,.030,1.24,.014),cream,e*(x-.058),WAIST-.012,-.17);add(b,slab(.012,.012,.94,.005),chrome,e*(x+.002),F+.22,-.14);add(b,slab(.024,.022,.11,.010),chrome,e*(x+.010),WAIST-.115,-.36);
  add(b,slab(.02,WAIST-F-.12,1.02,.01),tan,e*(x-.118),F+(WAIST-F)/2+.02,-.17);}
 add(paintwork,slab(W-.10,.20,.10,.045),paint,0,WAIST-.09,.47);add(paintwork,slab(W-.10,.22,.10,.045),paint,0,WAIST-.09,-.76);
 // the dashboard, two seats, and a cloth roof folded down behind them
 add(b,slab(W-.22,.15,.12,.05),cream,0,WAIST-.06,.385);for(const e of [-.15,.18]){const o=add(b,new T.CylinderGeometry(.043,.043,.012,24).rotateX(Math.PI/2-.25),dark,e,WAIST-.035,.322);o.castShadow=false;add(b,new T.TorusGeometry(.043,.006,8,24),chrome,e,WAIST-.035,.318).rotation.x=-.25;}
 for(const e of [-.255,.255]){add(b,cushion(.44,.12,.44,{puff:.42,seed:8}),tan,e,OWN.seat[1]-.055,-.20);const c=add(b,cushion(.44,.42,.12,{puff:.42,seed:9}),tan,e,OWN.seat[1]+.135,-.47);c.rotation.x=-.14;for(const k of [-.10,0,.10])add(b,slab(.007,.26,.012,.003),pipe_,e+k,OWN.seat[1]+.16,-.402).rotation.x=-.14;}
 for(const [y,z,k]of [[.735,-.80,1],[.785,-.86,.96],[.74,-.93,.90]]){const r=add(b,new T.CapsuleGeometry(.052,(W-.24)*k,6,14).rotateZ(Math.PI/2),mat('#e6d6b8',.95),0,y,z);r.castShadow=y>.78;}for(const e of [-1,1])add(b,slab(.035,.13,.20,.01),tan,e*.32,.785,-.865);
 // the windscreen, in a frame that leans back
 const screen=new T.Group();screen.position.set(0,WAIST+.005,.475);screen.rotation.x=-.42;b.add(screen);add(screen,pipe([[-.50,0,0],[-.47,.20,0],[-.40,.265,0],[0,.285,0],[.40,.265,0],[.47,.20,0],[.50,0,0]],.014,44),chrome);add(screen,pipe([[-.50,0,0],[.50,0,0]],.013,8),chrome);{const s=new T.Shape();s.moveTo(-.49,0);s.lineTo(-.46,.20);s.quadraticCurveTo(-.44,.262,-.38,.268);s.quadraticCurveTo(0,.292,.38,.268);s.quadraticCurveTo(.44,.262,.46,.20);s.lineTo(.49,0);s.closePath();const p=new T.Mesh(new T.ShapeGeometry(s,10),glass);p.position.copy(screen.position);p.rotation.copy(screen.rotation);p.castShadow=p.receiveShadow=false;g.add(p);}
 for(const e of [1,-1]){add(b,pipe([[e*(x-.05),WAIST,.40],[e*(x+.05),WAIST+.09,.39]],.010,8),chrome);const m=add(b,new T.SphereGeometry(.052,18,12),chrome,e*(x+.075),WAIST+.115,.385);m.scale.set(1.15,.85,.45);}
 // round eyes, a smile of a bumper, a number plate with a heart
 const lamp=(m,px,y,z,r)=>{const o=add(g,new T.SphereGeometry(r,20,14),m,px,y,z);o.scale.z=.45;o.castShadow=false;return o;};
 for(const e of [1,-1]){const pod=add(paintwork,new T.SphereGeometry(.128,26,18),paint,e*.372,.535,1.10);pod.scale.z=1.05;lamp(light,e*.372,.535,1.215,.098);add(b,new T.TorusGeometry(.102,.017,10,34),chrome,e*.372,.535,1.208);const end=add(paintwork,new T.SphereGeometry(.080,20,14),paint,e*.415,.50,-1.150);end.scale.z=1.05;lamp(red,e*.415,.50,-1.222,.058);add(b,new T.TorusGeometry(.061,.011,8,26),chrome,e*.415,.50,-1.217);}
 const smile=z=>{const e=Math.sign(z);add(b,pipe([[-.56,.285,z-e*.14],[-.48,.262,z-e*.02],[-.25,.250,z+e*.035],[0,.246,z+e*.05],[.25,.250,z+e*.035],[.48,.262,z-e*.02],[.56,.285,z-e*.14]],.030,44),chrome);};smile(1.20);smile(-1.22);add(b,pipe([[-.17,.415,1.235],[-.09,.385,1.250],[0,.376,1.254],[.09,.385,1.250],[.17,.415,1.235]],.010,24),chrome);
 const plate=picture(256,96,(c,w,h)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,h);c.strokeStyle='#c98a5a';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#7a4a32';c.font='800 54px '+FONT;middled(c,'ลาเต้ ♡',w/2,h/2+2);});for(const e of [1,-1]){const o=add(g,new T.BoxGeometry(.30,.112,.02),[cream,cream,cream,cream,e>0?plate:cream,e>0?cream:plate],0,.30,e*1.262);o.castShadow=false;}
 // ---- what moves: the wheels, and the one she steers by
 const wheels=[-.76,.80].flatMap(z=>[1,-1].map(e=>{const w=new T.Group();w.position.set(e*(x-.045),R,z);w.userData.moves=true;add(w,new T.CylinderGeometry(R,R,.14,30).rotateZ(Math.PI/2),dark);add(w,new T.CylinderGeometry(R*.72,R*.72,.146,26).rotateZ(Math.PI/2),cream);add(w,new T.CylinderGeometry(R*.44,R*.44,.156,22).rotateZ(Math.PI/2),chrome);for(let i=0;i<4;i++)add(w,new T.SphereGeometry(.013,8,6),dark,e*.078,Math.cos(i*1.571)*R*.26,Math.sin(i*1.571)*R*.26);bakeColours(w);g.add(w);
  const arch=add(paintwork,new T.TorusGeometry(R+.030,.042,12,30,Math.PI),paint,e*(x-.030),R+.005,z);arch.rotation.y=Math.PI/2;arch.scale.z=1.4;return w;}));
 const wheel=new T.Group(),turns=new T.Group();wheel.position.copy(WHEEL);wheel.rotation.x=-.42;wheel.userData.moves=turns.userData.moves=true;wheel.add(turns);g.add(wheel);add(turns,new T.TorusGeometry(.118,.0145,12,36),cream);for(const a of [.5,Math.PI-.5,-Math.PI/2]){const o=add(turns,slab(.018,.108,.012,.004),chrome,Math.cos(a)*.056,Math.sin(a)*.056,0);o.rotation.z=a-Math.PI/2;}add(turns,new T.SphereGeometry(.028,16,12),tan,0,0,0).scale.z=.5;bakeColours(turns);add(b,pipe([[WHEEL.x,WHEEL.y,WHEEL.z],[WHEEL.x,WAIST-.09,.40]],.013,8),chrome);
 bake(paintwork);bakeColours(b);const pool=add(g,new T.PlaneGeometry(2.4,3.6).rotateX(-Math.PI/2),beam,0,.02,L/2+1.7);pool.castShadow=pool.receiveShadow=false;contactShade(g,W+.45,L+.45,0,0,.55,.012);lit(g);
 {const tap=house.unseen(new T.Mesh(new T.BoxGeometry(W+.2,.95,L+.1)));tap.position.y=.48;g.add(tap);}house.targets.push(g);
 // ---- where it may stand
 for(const p of Object.values(BAYS)){const o=new T.Group();o.position.set(p.x,-.045,p.z);o.rotation.y=p.yaw;road.parent.getObjectByName('Transit').add(o);const s=add(o,slab(1.42,.05,2.80,.03),surface('stone','#c9c0b2',{scale:1.6,bump:.3}),0,0,0);s.castShadow=false;const white=mat('#fffaf0',.8);for(const e of [1,-1])add(o,slab(.05,.008,2.62,.002),white,e*.62,.028,0).castShadow=false;add(o,slab(1.28,.008,.05,.002),white,0,.028,-1.29).castShadow=false;
  const heart=new T.Shape();heart.moveTo(0,-.17);heart.bezierCurveTo(-.27,.02,-.17,.21,0,.09);heart.bezierCurveTo(.17,.21,.27,.02,0,-.17);const h=add(o,new T.ShapeGeometry(heart,10).rotateX(-Math.PI/2),mat('#e88a9a',.85),0,.031,.0);h.rotation.y=Math.PI/2;h.castShadow=false;house.garden.bare.push((q,z)=>(q-p.x)**2+(z-p.z)**2<9&&Math.abs((q-p.x)*Math.cos(p.yaw)-(z-p.z)*Math.sin(p.yaw))<.78&&Math.abs((q-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw))<1.46);}
 const skins=new Set();paintwork.traverse(o=>{if(o.isMesh)skins.add(o.material);});let shown='';   // after `lit`, which gives it a paint that glows a little at night
 return {id:'mine',bus:false,g,v:null,wheels,R,open:0,cabin:OWN,vacant:null,swing(){},
  // how far the wheel is turned, and where her two hands hold it
  steer(k){turns.rotation.z=k*1.9;},grip(e){turns.updateWorldMatrix(true,false);const a=(e>0?.28:Math.PI-.28);return turns.localToWorld(V(Math.cos(a)*.118,Math.sin(a)*.118,-.012));},
  colour(id){if(id===shown)return;shown=id;const c=(COLOURS.find(c=>c[0]===id)??COLOURS[0])[2];for(const m of skins){m.color.set(c);m.emissive.set(c);}}};
}
