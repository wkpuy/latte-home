import * as T from 'three';
import {makeCurtain,curtainRod,slab,woodMat,weave} from './bedroom.js?v=look43';
import {cushion,lathe} from './furniture.js?v=look43';
import {createSpray} from './spray.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
import {water as waterSurface} from './surfaces.js?v=look43';
import {SPOTS} from './house-layout.js?v=look43';
import {reachHand,propExit,before} from './character-contact.js?v=look43';
function throwOver(){const g=new T.PlaneGeometry(1,1,44,40),p=g.attributes.position,line=new T.CatmullRomCurve3([[.33,.93],[.42,.90],[.54,.835],[.655,.745],[.70,.62],[.708,.52],[.715,.435]].map(([z,y])=>new T.Vector3(0,y,z)));
 for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=.5-p.getY(i),q=line.getPoint(v),half=.43+.05*v,x=u*half,side=Math.max(0,Math.abs(x)-.20),round=T.MathUtils.smoothstep(v,0,.35),fold=.010*Math.sin(x*34+v*3)*(.3+v),drop=Math.min(q.y-.505,2.3*side*side/.23+.12*side),down=drop*(1-T.MathUtils.smoothstep(v,.42,1.02));
  p.setXYZ(i,x*(1-.10*T.MathUtils.smoothstep(side,.08,.24)),q.y-down-.02*round*Math.cos(x*13)*(1-T.MathUtils.smoothstep(v,.5,.7))+fold*.5*(1-T.MathUtils.smoothstep(v,.5,.7)),q.z-.9*side*side*(1-round*.4)+fold*1.3*T.MathUtils.smoothstep(v,.45,.7));}
 g.computeVertexNormals();return g;}
export function createHomeLifeScene(d,house,actor){
 const world=house.world,props=new T.Group();props.name='EverydayProps';world.add(props);
 const WOODEN=['#a68d70','#b5947b','#b79971','#c4b28b'],mat=c=>WOODEN.includes(c)?woodMat(c):new T.MeshStandardMaterial({color:c,roughness:.85});
 const fabric=c=>new T.MeshStandardMaterial({color:c,roughness:1,side:T.DoubleSide,bumpMap:weave([8,8]),bumpScale:1.4});
 function mesh(g,c,p,x=0,y=0,z=0){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;}
 const box=(w,h,l,c,p,x=0,y=0,z=0)=>mesh(slab(w,h,l,Math.min(.02,Math.min(w,h,l)*.3),2),c,p,x,y,z);
 const ball=(w,h,l,c,p,x=0,y=0,z=0)=>{const o=mesh(new T.SphereGeometry(1,20,12),c,p,x,y,z);o.scale.set(w,h,l);return o;};
 const paint=(o,key)=>{o.userData.decorKey=key;return o;};
 const curtains=[],windows=[];for(const x of [-2.1,2.1,7.5]){
  for(const side of [-1,1]){const g=new T.Group();world.add(g);g.position.set(x+side*.73,1.12,-3.72);curtains.push(g);const cloth=makeCurtain();cloth.position.x=side*-.06;cloth.position.y=-.03;if(x>0){cloth.scale.y=.48;cloth.position.y=.225;} /* short ones over the basin */ g.position.z=-3.60;g.add(cloth);}
  const rod=curtainRod();rod.position.set(x,1.6,-3.60);world.add(rod);
  const g=new T.Group();g.name='WindowSash';g.userData.homeAction='window';house.targets.push(g);g.position.set(x-.7,1.1,-3.73);world.add(g);windows.push(g);box(1.4,.045,.045,'#f5efdd',g,.7,.32);box(1.4,.045,.045,'#f5efdd',g,.7,-.32);for(const dx of [0,.7,1.4])box(.04,.64,.04,'#f5efdd',g,dx);const glass=box(1.36,.61,.014,'#bdd9d7',g,.7);glass.material.transparent=true;glass.material.opacity=.22;glass.material.depthWrite=false;
 }
 const art=box(.62,.52,.045,'#fff1d3',world,-3.75,1.4,-3.875);art.scale.setScalar(.8);const pictures={};for(const kind of ['flower','sun','mountains']){const g=new T.Group();g.name='WallArt-'+kind;art.add(g);pictures[kind]=g;if(kind==='sun')paint(ball(.16,.16,.018,'#d29f73',g,0,0,.03),'art');if(kind==='flower'){for(let i=0;i<6;i++)paint(ball(.075,.075,.018,'#d29f73',g,Math.sin(i*Math.PI/3)*.1,Math.cos(i*Math.PI/3)*.1,.03),'art');ball(.048,.048,.019,'#e9c67a',g,0,0,.055);}if(kind==='mountains')for(const x of [-.12,.1]){const o=paint(mesh(new T.ConeGeometry(.13,.28,3),'#d29f73',g,x,-.02,.03),'art');o.scale.z=.12;}}
 const wrinkles=new T.Group();wrinkles.name='UnmadeBed';house.fixtureGroups.bed.add(wrinkles);{const g=new T.PlaneGeometry(1.5,1.12,60,44),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),edge=Math.min(1,Math.min(.75-Math.abs(x),.56-Math.abs(y))/.16),fold=Math.pow(1-Math.abs(Math.sin(x*4.1+y*5.7+Math.sin(y*3.1)*1.1)),2.2)*.085+Math.pow(1-Math.abs(Math.sin(x*6.3-y*4.4+1.3)),3)*.05;p.setZ(i,(fold+.035)*edge-.02*(1-edge));}g.computeVertexNormals();const rumple=paint(mesh(g,'#bca5ac',wrinkles,.04,.635,.34),'bed');rumple.material=fabric('#bca5ac');rumple.rotation.set(-Math.PI/2,0,.07);rumple.receiveShadow=true;}
 const laundry=new T.Group();laundry.name='LaundryPile';laundry.userData.homeAction='laundry';house.targets.push(laundry);world.add(laundry);laundry.position.set(6.55,.05,.12);for(let i=0;i<6;i++){const o=mesh(cushion(.34,.10,.25,{puff:.75,dent:-.012,seed:50+i}),'#fff',laundry,Math.sin(i)*.13,i*.05,Math.cos(i)*.10);o.material=fabric(['#a9bba2','#d39a9c','#8faab8'][i%3]);o.rotation.set(Math.sin(i*2)*.2,i*1.3,Math.cos(i*3)*.16);}
 const wet=mesh((()=>{const s=new T.Shape();for(let i=0;i<64;i++){const a=i/64*Math.PI*2,r=.5+.07*Math.sin(a*3+.6)+.05*Math.sin(a*5+2);s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}return new T.ShapeGeometry(s);})(),'#9cbcbc',house.fixtureGroups.shower,0,.101,.2);wet.name='WetFloor';wet.userData.homeAction='mess-water';house.targets.push(wet);wet.rotation.x=-Math.PI/2;wet.material=waterSurface('#b9cdcd',{opacity:.42,scale:3,calm:.5});wet.castShadow=false;wet.material.opacity=.42;wet.material.depthWrite=false;
 const {washer,line}=house.wings;const hanging=new T.Group();line.add(hanging);{const s=new T.Shape();s.moveTo(-.17,0);s.lineTo(.17,0);s.lineTo(.165,.30);s.lineTo(.27,.23);s.lineTo(.31,.32);s.lineTo(.12,.46);s.quadraticCurveTo(0,.40,-.12,.46);s.lineTo(-.31,.32);s.lineTo(-.27,.23);s.lineTo(-.165,.30);s.closePath();for(const [x,c]of [[-.62,'#a9c0b0'],[.62,'#dcb6a4']]){const g=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:10,steps:1}),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+.02*Math.sin(p.getX(i)*17+x*9)*(1-p.getY(i)/.5));g.computeVertexNormals();const o=mesh(g,c,hanging,x,.83,0);o.material=new T.MeshStandardMaterial({color:c,roughness:1,side:T.DoubleSide,bumpMap:weave([30,30]),bumpScale:.5});for(const k of [-.1,.1])box(.014,.06,.02,'#b5947b',hanging,x+k,1.29,.0);}}
 const supplies=new T.Group();supplies.name='FridgeProvisions';house.fixtureGroups.fridge.add(supplies);for(let i=0;i<6;i++)box(.13,.14,.14,i%2?'#e1bd85':'#b7c89c',supplies,-.25+(i%3)*.24,.5+Math.floor(i/3)*.37,.22);
 const brush=new T.Group();props.add(brush);{const oak=new T.MeshStandardMaterial({color:'#a87b55',roughness:.5}),grip=mesh(lathe([[0,-.24],[.014,-.24],[.02,-.2],[.015,-.12],[.018,-.05],[0,-.04]],18),'#fff',brush);grip.material=oak;const pad=ball(.052,.085,.018,'#d9a59b',brush,0,.03,0);pad.material=oak;ball(.042,.072,.014,'#f0d9cf',brush,0,.03,.010);for(let i=0;i<34;i++){const q=i*2.4,r=Math.sqrt(i/34),o=mesh(new T.CylinderGeometry(.0022,.0022,.03,5),'#6a5348',brush,Math.cos(q)*r*.034,.03+Math.sin(q)*r*.06,.032);o.rotation.x=Math.PI/2;}bakeColours(brush);}
 const cloth=box(.17,.15,.04,'#ffedd6',props),letter=box(.30,.23,.01,'#fff6df',props);letter.name='LetterInHand';box(.2,.008,.012,'#af9e8b',letter,0,.045,.012);box(.16,.008,.012,'#af9e8b',letter,0,0,.012);box(.18,.008,.012,'#af9e8b',letter,0,-.045,.012);
 const folded=box(.35,.08,.26,'#bdd0c2',props),basket=new T.Group();props.add(basket);box(.38,.025,.29,'#c4b28b',basket,0,-.1);for(const z of [-.14,.14])box(.38,.2,.025,'#c4b28b',basket,0,0,z);for(const x of [-.18,.18])box(.025,.2,.29,'#c4b28b',basket,x);
 // A throw for a nap: from her chest over her lap, down past her feet, and falling at both sides on to the seat.
 const dryer=new T.Group();props.add(dryer);{const pink=new T.MeshStandardMaterial({color:'#e3a7a1',roughness:.35}),dark=new T.MeshStandardMaterial({color:'#5d5450',roughness:.5}),barrel=mesh(lathe([[0,-.10],[.04,-.10],[.058,-.07],[.06,0],[.047,.07],[.04,.12],[.034,.12],[.034,.05],[0,.05]],26),'#fff',dryer);barrel.material=pink;barrel.rotation.x=Math.PI/2;const grip=mesh(new T.CylinderGeometry(.022,.026,.15,16),'#fff',dryer,0,-.10,-.03);grip.material=pink;grip.rotation.x=.18;const nose=mesh(new T.CylinderGeometry(.044,.044,.02,24),'#fff',dryer,0,0,.115);nose.material=dark;nose.rotation.x=Math.PI/2;mesh(new T.BoxGeometry(.012,.03,.012),'#fff',dryer,0,-.07,-.005).material=dark;bakeColours(dryer);dryer.children.forEach(o=>o.scale.setScalar(1.3));}
 const blown=createSpray(props,{count:40,size:.009,gravity:2.2,life:.9});
 const quilt=paint(new T.Mesh(throwOver(),fabric('#bca5ac')),'bed');quilt.material.side=T.DoubleSide;quilt.castShadow=quilt.receiveShadow=true;quilt.name='NapQuilt';house.fixtureGroups.sofa.add(quilt);
 const movable=[dryer,brush,cloth,letter,folded,basket];let active=null,start=new T.Vector3(),startYaw=0,stand=[],sit=[];
 const exit=propExit(movable,actor);
 function reset(){exit.reset();active=null;movable.forEach(o=>o.visible=false);quilt.visible=false;}
 reset();const local=(x,y,z)=>before(d,actor,x,y,z);
 function place(o,p){o.visible=true;o.position.copy(p);o.quaternion.copy(actor.quaternion);}
 function hold(o,side,p){reachHand(d,actor,side,p);d.model.updateWorldMatrix(true,true);place(o,d.bones['Hand_'+side].getWorldPosition(new T.Vector3()));}
 function applyDecor(s){for(const [kind,g]of Object.entries(pictures))g.visible=kind===(s.home.decor.artStyle??'flower');world.traverse(o=>{if(o.userData.decorKey)o.material.color.set(s.home.decor[o.userData.decorKey]);});}
 function update(s,task,dt,time){const washing=step(s,task,dt,time)??{},run=task?.phase==='doing'&&task.id==='move-run'?T.MathUtils.smoothstep(task.duration-task.remaining,1.2,2.4)*T.MathUtils.smoothstep(task.remaining,1.2,2.2):0;house.wings.update(dt,{...washing,belt:run*1.7,using:task?.phase==='doing'&&task.id.startsWith('move-')?task.id.slice(5):''});}
 function step(s,task,dt,time){
  blown.update(dt);
  applyDecor(s);let washing={};hanging.children.forEach(o=>o.visible=true);
  wrinkles.visible=!!s.home.bedMess&&task?.id!=='bed';laundry.visible=s.home.laundry>0;laundry.children.forEach((o,i)=>o.visible=i<s.home.laundry);wet.visible=s.home.wet>0;wet.material.opacity=.42*s.home.wet;hanging.visible=s.home.drying>0||s.home.dryClothes>0;hanging.rotation.z=Math.sin(time*1.3)*.035;supplies.children.forEach((o,i)=>o.visible=i<Math.min(6,s.home.provisions));windows.forEach(o=>o.rotation.y=s.home.windowOpen?-.85:0);curtains.forEach((o,i)=>o.rotation.z=s.home.windowOpen?Math.sin(time*1.8+i)*.07:0);
  if(task?.phase!=='doing'||!task.id.startsWith('home-')){if(active)reset();return;}
  if(active!==task){reset();active=task;start.copy(actor.position);startYaw=actor.rotation.y;d.samplePose('Idle',.2);stand=Object.values(d.bones).map(b=>[b,b.position.clone(),b.quaternion.clone()]);d.samplePose('Sit_Test',.65);sit=stand.map(([b])=>[b,b.position.clone(),b.quaternion.clone()]);}
  const id=task.id.slice(5),t=task.duration-task.remaining,a=T.MathUtils.smoothstep(t,0,.9)*(1-T.MathUtils.smoothstep(t,task.duration-.9,task.duration)),table=['brush','blowdry'].includes(id),seated=table||['ears','mail','nap'].includes(id);
  d.samplePose('Idle',.2);if(seated)stand.forEach(([b,p,q],i)=>{b.position.lerpVectors(p,sit[i][1],a);b.quaternion.slerpQuaternions(q,sit[i][2],a);});
  if(seated){const sofa=table?{rotation:{y:-.55}}:house.fixtureGroups.sofa,dest=table?new T.Vector3(-7.66,.40,-2.47):sofa.localToWorld(new T.Vector3(0,.49,.12));actor.position.lerpVectors(start,dest,a);actor.rotation.y=startYaw+Math.atan2(Math.sin(sofa.rotation.y-startYaw),Math.cos(sofa.rotation.y-startYaw))*a;}
  movable.forEach(o=>{o.visible=false;o.scale.setScalar(Math.max(.05,a));});
  if(id==='brush'){const half=task.duration/2,s=t<half?'L':'R',q=s==='L'?1:-1,swap=1-Math.exp(-Math.pow((t-half)/.35,2)),u=(t*.55)%1,down=T.MathUtils.smoothstep(u,.12,.72),off=u>.76||u<.08?.10:0,y=.98-.44*down;
   const grip=local(q*(.45+.03*down)*swap,y-.17,.34+off);reachHand(d,actor,s,grip);brush.visible=true;brush.position.copy(actor.localToWorld(new T.Vector3(q*(.45+.03*down)*swap,y,.31+off)));brush.quaternion.copy(actor.quaternion);brush.rotateY(Math.PI);reachHand(d,actor,s==='L'?'R':'L',local(-q*.22,.44,.32));
   d.bones.Head.rotation.z-=q*.08*a*swap;d.bones['Ear_'+s].rotation.z+=q*.05*a*(1-down);task.detail=t<half?'แปรงขนให้เรียบ':'แปรงหูอีกข้างให้นุ่ม';}
  if(id==='blowdry'){const D=task.duration,on=T.MathUtils.smoothstep(t,1.2,1.7)*(1-T.MathUtils.smoothstep(t,D-1.8,D-1.2)),half=D*.5,s=t<half?'L':'R',q=s==='L'?1:-1,swap=1-Math.exp(-Math.pow((t-half)/.35,2)),sweep=Math.sin(t*1.9);
   const at=[q*(.27+.05*sweep)*swap,.50+.05*Math.sin(t*1.3),.50],aim=actor.localToWorld(new T.Vector3(q*(.46+.08*sweep),.86,.10));reachHand(d,actor,s,local(at[0],at[1]-.10,at[2]));dryer.visible=true;dryer.position.copy(actor.localToWorld(new T.Vector3(...at)));dryer.lookAt(aim);reachHand(d,actor,s==='L'?'R':'L',local(-q*.22,.44,.32));
   for(const e of ['L','R']){const z=e==='L'?1:-1,k=e===s?swap:.12,w=n=>(.5+.5*Math.sin(t*n))*.10+.05*Math.sin(t*n*2.3);d.bones['Ear_'+e].rotation.z+=z*on*k*(.42+w(13));d.bones['EarMid_'+e].rotation.z+=z*on*k*(.25+w(17));d.bones['EarTip_'+e].rotation.z+=z*on*k*(.28+w(21));}
   d.bones.Head.rotation.z-=q*.07*a*swap;d.root.rotation.x=.010*Math.sin(t*22)*on;
   if(on>.5&&t<D*.75&&Math.random()<dt*24)blown.one(d.bones['EarMid_'+s].getWorldPosition(new T.Vector3()),new T.Vector3((Math.random()-.3)*q*1.3,.5+Math.random()*.8,(Math.random()-.6)*.8),{low:.03,last:.7});
   task.detail=t<half?'เป่าขนให้แห้ง ฟู่ ๆ':t<D-1.5?'เป่าอีกข้าง หูปลิวเลย':'ปิดไดร์ ขนฟูนุ่มแล้ว';d.setExpression(on<.5?'':t%6<3.4?'Happy':'Shy');}
  if(id==='ears'){hold(cloth,'R',local(-.46,.83+Math.sin(t*3)*.07,.34));reachHand(d,actor,'L',local(.35,.79,.16));d.bones.Head.rotation.z-=.13*a;}
  if(id==='mail'){place(letter,local(0,.56,.38));reachHand(d,actor,'R',local(-.13,.55,.38));reachHand(d,actor,'L',local(.13,.55,.38));d.bones.Head.rotation.x+=.12*a;}
  if(id==='nap'){d.root.rotation.z=.16*a;d.bones.Head.rotation.x+=.14*a;quilt.visible=a>.6;d.model.traverse(o=>{if(o.name.startsWith('Eye')&&o.morphTargetDictionary?.Blink!==undefined)o.morphTargetInfluences[o.morphTargetDictionary.Blink]=a;});}
  if(id==='window'){reachHand(d,actor,'R',local(-.12,1.0,.4));windows.forEach(o=>o.rotation.y=(s.home.windowOpen?-.85:0)+(s.home.windowOpen?.85:-.85)*T.MathUtils.smoothstep(t,1,3));}
  if(id==='laundry'){
   // The machine first, then across to the line with the basket: two places, so she walks from the one to the other.
   const fill=t<4.6,wash=t>=4.6&&t<8.4,carry=t>=8.4&&t<10.2,p=SPOTS.line.anchor,k=T.MathUtils.smoothstep(t,8.4,10.2),in_=(x0,x1)=>T.MathUtils.smoothstep(t,x0,x1);
   washing={open:in_(.4,1.1)*(1-in_(4.0,4.6))+in_(7.6,8.2),drum:wash?6.5*in_(4.6,5.4)*(1-in_(7.2,8.2)):0};
   if(fill){d.root.rotation.x=.10*a;d.bones.Head.rotation.x+=.14*a;const reach=.5-.5*Math.cos(t*2.6);hold(folded,'R',local(-.10,.44+.06*reach,.30+.18*reach));reachHand(d,actor,'L',local(.13,.46,.34));task.detail='ใส่ผ้าลงเครื่องซักผ้า';}
   if(wash){d.root.rotation.z=.04*Math.sin(t*3);d.bones.Head.rotation.x+=.10;task.detail='รอเครื่องปั่นผ้า ครืด ๆ ๆ';}
   if(carry||t>=10.2){const from=new T.Vector3(start.x,0,start.z),to=new T.Vector3(p.x,0,p.z),way=Math.atan2(to.x-from.x,to.z-from.z),around=(x,y,m)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*m;
    if(carry)d.samplePose('Walk_Test',(t-8.4)%d.clips.Walk_Test.getClip().duration);
    actor.position.lerpVectors(from,to,k);actor.rotation.y=carry?around(startYaw,way,in_(8.4,8.8)):around(way,0,in_(10.2,10.7));task.anchor={...p};d.model.updateWorldMatrix(true,true);
    if(carry){place(basket,local(0,.52,.40));for(const s of ['R','L'])reachHand(d,actor,s,local(s==='R'?-.2:.2,.52,.38));task.detail='ยกตะกร้าผ้าไปที่ราว';}
    else{const up=T.MathUtils.smoothstep(Math.sin((t-10.2)*2.2),-.4,.5);place(basket,local(.0,.12,.40));basket.position.x-=.42;hold(folded,'R',local(-.24,.45+.55*up,.34));reachHand(d,actor,'L',local(.24,.45+.55*up,.34));d.bones.Head.rotation.x-=.10*up*a;hanging.visible=true;hanging.children.forEach((o,i)=>o.visible=t>(i<3?12.4:15));folded.scale.set(.6,.6,.6);task.detail='ตากผ้าบนราว ให้แดดช่วย';}}
  }
  if(id==='collect'){const height=.68+Math.sin(t*1.2)*.34;place(basket,local(.40,.17,.42));hold(folded,'R',local(-.14,height,.4));reachHand(d,actor,'L',local(.13,height,.38));task.detail='พับผ้าแห้งใส่ตะกร้า';}
  if(id==='makebed'){const bed=house.fixtureGroups.bed;actor.position.lerpVectors(start,bed.localToWorld(new T.Vector3(.98,0,.25)),a);reachHand(d,actor,'R',bed.localToWorld(new T.Vector3(.62,.68,Math.sin(t*2)*.35)));reachHand(d,actor,'L',bed.localToWorld(new T.Vector3(.60,.69,.32)));wrinkles.scale.y=1-T.MathUtils.smoothstep(t,0,task.duration)*.8;}
  if(id==='store'||id==='restock'){hold(basket,'R',local(-.12,.59,.35));reachHand(d,actor,'L',local(.13,.6,.35));}
  if(task.remaining<.9)task.detail='เก็บของและกลับมายืน';return washing;
 }
 return {update,reset,applyDecor,leave:exit.leave};
}
