import * as T from 'three';
import {draw} from './surfaces.js?v=look39';
import {add,cushion} from './furniture.js?v=look39';
import {slab,woodMat,contactShade} from './bedroom.js?v=look39';
import {reachHand} from './character-contact.js?v=look39';
// A chair to lie on, by the pool or by the sea, and her on it. It stands along z; `foot` says to which side her feet point.
const stripes=(a,b)=>new T.MeshStandardMaterial({roughness:.9,map:draw('stripes'+a+b,128,8,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(i*w/8,0,w/8,h);}})});
// How far the backs of the chairs are let down, and how far she lies back in one.
const LEAN=.50,RECLINE=1.04;
export function deckChair(g,i){const oak=woodMat('#b98b62');contactShade(g,1.0,1.95,0,0,.5,.004);for(const s of [-1,1]){add(g,slab(.05,.06,1.5,.015),oak,s*.31,.25,.12);for(const z of [-.5,.78])add(g,slab(.05,.24,.05,.012),oak,s*.31,.12,z);}
  const cloth=stripes('#f6efe0',i?'#e9a59a':'#7fb2b8'),back=new T.Group();add(g,cushion(.64,.09,1.06,{puff:.3,seed:91+i}),cloth,0,.32,.34);back.position.set(0,.29,-.16);back.rotation.x=LEAN;g.add(back);add(back,cushion(.64,.09,.74,{puff:.3,seed:93+i}),cloth,0,.05,-.36);add(back,slab(.66,.03,.76,.012),oak,0,-.01,-.36);add(back,cushion(.42,.08,.2,{puff:.45,seed:95+i}),new T.MeshStandardMaterial({color:i?'#7fb2b8':'#e79a86',roughness:.9}),0,.12,-.62);
  for(const s of [-1,1])add(g,slab(.035,.4,.035,.01),oak,s*.27,.30,-.62).rotation.x=-.35;
  if(i){const towel=add(g,slab(.34,.05,.24,.02),stripes('#fff7ec','#f0b9a4'),0,.39,.66);towel.rotation.y=.12;}
}
export function createLying(d,actor,parent,beds,{drink,at:at0,words}){
 const at=new T.Vector3(),near0=l=>(l.x<PLACE.x)===(l.foot>0);parent.add(drink);
 // ---- lying in the sun, or under the stars: she sits down at the foot of the chair, swings up her legs and leans back
 const PLACE=new T.Vector3(...at0);drink.position.copy(PLACE);
 // the towel she draws over her lap
 const wrap=(()=>{const g=new T.PlaneGeometry(1,1,34,22),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=.5-p.getY(i),e=Math.pow(Math.abs(u),3.2);p.setXYZ(i,u*.40,.385+.235*(1-e)*(1-.30*v)+.008*Math.sin(v*19+u*4)+.006*Math.sin(u*13),-.02+v*.62+.02*Math.sin(u*5));}g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.95,side:T.DoubleSide,map:draw('beach-towel',256,256,(c,w,h)=>{c.fillStyle='#fff6e6';c.fillRect(0,0,w,h);[['#7fb2b8',0,26],['#f0b9a4',44,14],['#7fb2b8',74,8],['#7fb2b8',174,8],['#f0b9a4',198,14],['#7fb2b8',230,26]].forEach(([k,y,t])=>{c.fillStyle=k;c.fillRect(0,y,w,t);});c.fillStyle='#e9b84e';for(let i=0;i<5;i++){const x=28+i*50;c.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5,q=k%2?7:16;c.lineTo(x+Math.sin(a)*q,128-Math.cos(a)*q);}c.fill();}})}));o.castShadow=o.receiveShadow=true;o.visible=false;parent.add(o);return o;})();
 let resting=null,stand=[],sit=[],yaw0=0;const from0=new T.Vector3(),seatAt=new T.Vector3();
 function rest(task,dt){
  const b=d.bones,l=beds[task.chair],f=l.foot,t=task.duration-task.remaining,D=task.duration,ease=(a,c)=>T.MathUtils.smoothstep(t,a,c);
  if(resting!==task){resting=task;from0.copy(actor.position);yaw0=actor.rotation.y;d.samplePose('Idle',.2);stand=Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);d.samplePose('Sit_Test',.65);sit=stand.map(([o])=>[o,o.position.clone(),o.quaternion.clone()]);}
  d.samplePose('Idle',.2);const a=ease(.2,1.3)*(1-ease(D-1.2,D-.2)),back=ease(1.8,3.6)*(1-ease(D-3,D-1.6));
  stand.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,sit[i][1],a);o.quaternion.slerpQuaternions(q,sit[i][2],a);});
  seatAt.set(l.x,.40-.03*back,l.z+f*T.MathUtils.lerp(.62,.22,back));actor.position.lerpVectors(from0,seatAt,a);actor.position.y+=.12*Math.sin(Math.PI*a);{const to=(f>0?0:Math.PI)-yaw0;actor.rotation.set(0,yaw0+Math.atan2(Math.sin(to),Math.cos(to))*a,0);};
  d.root.rotation.set(-RECLINE*back,0,0);d.root.position.set(0,0,0);
  for(const [s,k]of [['L',1],['R',-1]]){b['Leg_'+s].rotation.x+=(RECLINE*.95+.03*Math.sin(t*1.1+k))*back;b['Shin_'+s].rotation.x-=.05*back;}
  b.Head.rotation.x+=.20*back;b.Head.rotation.z+=.05*Math.sin(t*.5)*back;b.Head.rotation.y+=(near0(l)?-.10:.10)*back+.1*Math.sin(t*.35)*back;d.model.updateWorldMatrix(true,true);
  // a drink from the table between the chairs, with the hand that is nearest to it
  const near=near0(l)?'L':'R',other=near==='L'?'R':'L',side=near==='L'?1:-1,sip=[8,21].reduce((n,q)=>Math.max(n,ease(q+.9,q+1.8)*(1-ease(q+4,q+4.9))),0),hold=[8,21].reduce((n,q)=>Math.max(n,ease(q,q+.8)*(1-ease(q+5.1,q+5.9))),0);
  const lap=s=>d.bones['Hand_'+s].getWorldPosition(new T.Vector3()).lerp(actor.localToWorld(at.set((s==='L'?.13:-.13),.36,.30)).clone(),back);
  reachHand(d,actor,other,lap(other));
  if(hold>.01){const mouth=b.Head.getWorldPosition(new T.Vector3()).add(new T.Vector3(f*side*.06,.04,f*.42)),p=PLACE.clone().lerp(mouth,sip);p.y+=.12*Math.sin(Math.PI*sip);reachHand(d,actor,near,b['Hand_'+near].getWorldPosition(new T.Vector3()).lerp(p.clone().add(at.set(-f*side*.02,.05,f*.03)),hold));drink.position.copy(hold>.85?p:PLACE);drink.rotation.set(-f*.3*sip,0,-f*side*.2*sip);}
  else{reachHand(d,actor,near,lap(near));drink.position.copy(PLACE);drink.rotation.set(0,0,0);}
  d.setExpression(sip>.6?'Shy':task.stars?(t%12<7?'Fascinated':'Happy'):t>27&&t<34?'Sleepy':t%10<6?'Happy':'Shy');
  wrap.visible=back>.35;wrap.position.set(l.x,0,l.z+f*(.06+.3*(1-ease(2.4,4))));wrap.rotation.y=f>0?0:Math.PI;wrap.scale.set(1,Math.max(.2,back),1);
  task.detail=back<.3?'เอนตัวลงบนเก้าอี้ผ้าใบ':sip>.3?words[0]:task.stars?words[2]:words[1];
 }
 function reset(){resting=null;wrap.visible=false;drink.position.copy(PLACE);drink.rotation.set(0,0,0);}
 return {pose:rest,reset,get busy(){return !!resting;}};
}
