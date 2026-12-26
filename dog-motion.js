import * as T from 'three';
// How a dog holds itself. Every way of standing, sitting or lying is a handful of numbers for the body and four places for the
// feet; from one to the next everything glides, and the legs are bent so that the paws are where they should be.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{clamp,lerp,smoothstep:ease}=T.MathUtils,X=V(1,0,0),TAU=Math.PI*2;
const dir=V(),up=V(),side=V(),fwd=V(),m=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),a0=V(),a1=V(),t0=V(),pole=V();
// Turns a bone so that what hangs down from it points along `d`; `h` is the turning of its parent in the dog's own frame.
function point(bone,d,h,out){up.copy(d).negate();side.copy(X).addScaledVector(up,-up.x);if(side.lengthSq()<1e-4)side.set(0,0,-Math.sign(up.x));side.normalize();fwd.crossVectors(side,up);m.makeBasis(side,up,fwd);out.setFromRotationMatrix(m);bone.quaternion.copy(q2.copy(h).invert().multiply(out));}
const KEYS=['y','z','pitch','roll','bend','curl','neck','neckYaw','head','headYaw','headRoll','tail','tailCurl','tailYaw','ears','shut','mouth','tongue','hock','toes'];
export function createMotion(dog){
 const {bone,rest,build:b,breed}=dog,{L,H}=b,now={},feet=[0,1,2,3].map(()=>V()),aim=[0,1,2,3].map(()=>V()),quat={},over=breed==='pom'||breed==='maltese',carry={golden:.05,dachshund:.35,corgi:.5}[breed]??2.35;for(const k of KEYS)now[k]=0;now.tail=carry;now.hock=.3;
 const zf=L/2+b.chest[1]*.10,zh=-L/2-b.hind[2]*.15,home=[V(b.apart,0,zf),V(-b.apart,0,zf),V(b.apart*1.08,0,zh),V(-b.apart*1.08,0,zh)];feet.forEach((f,i)=>f.copy(home[i]));let name='',since=0,phase=0,first=true;
 const want={},set=o=>Object.assign(want,o),foot=(i,x,y,z)=>aim[i].set((i%2?-1:1)*b.apart*x,y,z);
 const low=k=>-(H-k*H);   // so much of its height is left
 const POSES={
  stand(t){set({y:-.045*H});},
  walk(t,o){const v=o.speed??.6,A=clamp(v*.16,.02,.42*b.fore[0]*2+.02);phase+=o.dt*v/(4*A);const bob=Math.sin(phase*TAU*2);set({y:-.06*H+.012*H*bob,roll:.03*Math.sin(phase*TAU),pitch:.012*bob,neck:.06*bob,tongue:v>1?1:0,mouth:v>1?.7:0,ears:.25*bob});
   for(let i=0;i<4;i++){const p=((phase+[0,.5,.5,0][i])%1+1)%1,h=home[i];if(p<.5)aim[i].set(h.x,0,h.z+A*(1-4*p));else{const u=(p-.5)*2;aim[i].set(h.x,Math.sin(u*Math.PI)*.16*H*clamp(v,.5,1.4),h.z-A+2*A*ease(u,0,1));}}},
  sit(t){const y=breed==='dachshund'?.45:.36,a=Math.asin(clamp(H*(1.03-y)/L,0,.80)),z=L/2-L*Math.cos(a)*.96;set({y:low(y),z,pitch:-a,bend:a*.30,neck:a*.35,head:a*.30,hock:1.45,tail:over?carry:.55});const p=-L/2+z;foot(2,1.75,0,p+b.hind[0]*.95);foot(3,1.75,0,p+b.hind[0]*.95);foot(0,.95,0,zf-L*.05);foot(1,.95,0,zf-L*.05);},
  down(t){set({y:low(breed==='golden'?.31:.43),pitch:.02,bend:-.10,neck:.05,hock:1.45});const r=b.fore[0]+b.fore[1];foot(0,1.1,b.limb[1]*.4,zf+r*.72);foot(1,1.1,b.limb[1]*.4,zf+r*.72);foot(2,2.0,0,zh+b.hind[0]*.95);foot(3,2.0,0,zh+b.hind[0]*.95);},
  rest(t){POSES.down(t);set({neck:.62,head:-.35,shut:.55+.45*Math.sin(t*.7),bend:.02});},
  sleep(t){const br=.5+.5*Math.sin(t*1.5);set({y:low(breed==='golden'?.27:.38)+.012*H*br,pitch:.0,roll:.10,bend:.06,curl:breed==='golden'?.62:.72,neck:.72,neckYaw:.55,head:-.40,headYaw:.30,headRoll:.12,hock:1.45,tail:-.15,tailYaw:.75,tailCurl:.3,shut:1,ears:-.1});const r=b.fore[0]+b.fore[1];foot(0,1.6,.01,zf+r*.30);foot(1,.6,.01,zf+r*.42);foot(2,2.2,0,zh+b.hind[0]*1.2);foot(3,1.4,0,zh+b.hind[0]*1.2);},
  eat(t){const n=Math.sin(t*9);set({y:-.09*H,pitch:breed==='golden'?.20:.12,bend:.18,neck:(breed==='golden'?1.28:breed==='dachshund'?.74:1.0)+.05*Math.sin(t*2.1),head:.10+.07*n,mouth:.35+.35*n});},
  sniff(t){set({y:-.08*H,pitch:.12,bend:.14,neck:breed==='golden'?1.25:.95,head:-.10+.04*Math.sin(t*7),headYaw:.25*Math.sin(t*1.6)});},
  bow(t){set({y:-.05*H,pitch:.42,bend:.18,neck:-.55,head:-.10,mouth:.6,tongue:1,ears:.3});const r=b.fore[0]+b.fore[1];foot(0,1.35,.004,zf+r*.62);foot(1,1.35,.004,zf+r*.62);},
  beg(t){POSES.sit(t);const w=Math.sin(t*5);set({neck:.1,head:-.15,ears:.25});foot(0,.9,b.fore[1]*1.05+.02*H*w,zf+b.fore[1]*.75);},
  paw(t){POSES.sit(t);foot(0,1.0,b.fore[1]*1.25,zf+b.fore[1]*1.05);set({headRoll:.10});},
  up(t){const a=1.12;set({y:low(.86),z:L*.16,pitch:-a,bend:-.05,neck:.55,head:.25,hock:.35,mouth:.6,tongue:1});const p=-L/2+L*.16;foot(2,1.3,0,p);foot(3,1.3,0,p);const w=.02*H*Math.sin(t*8);foot(0,1.0,H*.70+L*.75+w,p+L*.62);foot(1,1.0,H*.70+L*.75-w,p+L*.62);},
  belly(t){const w=.03*H*Math.sin(t*6);set({y:low(.30),roll:2.75,neck:-.15,head:-.25,mouth:.7,tongue:1,hock:.9,tail:.1});for(let i=0;i<4;i++){const s=i%2?-1:1;aim[i].set(-s*b.apart*1.5,b.chest[1]*1.2+H*.52+(i%2?w:-w),home[i].z*(i<2?1.05:.8)+(i<2?.02:-.0));}},
  pee(t){set({y:low(.66),pitch:-.16,bend:.10,hock:.95,tail:over?1.5:.7,neck:.05,ears:-.1});foot(2,1.6,0,zh+b.hind[0]*.42);foot(3,1.6,0,zh+b.hind[0]*.42);},
  shake(t){const w=Math.sin(t*34);set({y:-.07*H,roll:.16*w,neckYaw:.10*w,headRoll:.42*w,shut:.9,ears:.9*Math.sin(t*34+.6)});},
  // held in her arms, or under the vet's hands
  held(t){set({y:0,pitch:-.62,bend:.25,neck:.35,head:.20,hock:.5,tail:over?carry:.4});for(let i=0;i<4;i++){const s=i%2?-1:1;aim[i].set(s*b.apart*1.05,H*.42+(i<2?L*.40:0),(i<2?L*.44:-L*.30)+.006*Math.sin(t*2+i));}},
  bath(t){set({y:-.10*H,neck:.1,ears:-.25,tail:over?1.2:-.2,shut:.35+.65*(Math.sin(t*1.1)>.55?1:0)});}
 };
 // `happy` wags the tail, `look` turns the head: [sideways, upwards]; `talk` opens the mouth, as when it barks
 function update(pose,dt,time,{speed,happy=0,look=null,shut=0,talk=0,tired=0,snap=false}={}){
  if(pose!==name){name=pose;since=0;}since+=dt;
  set({y:0,z:0,pitch:0,roll:0,bend:0,curl:0,neck:0,neckYaw:0,head:0,headYaw:0,headRoll:0,tail:carry,tailCurl:over?.42:.08,tailYaw:0,ears:0,shut:0,mouth:0,tongue:0,hock:.3,toes:0});home.forEach((h,i)=>aim[i].copy(h));
  (POSES[pose]??POSES.stand)(time,{speed,dt});
  const asleep=pose==='sleep'||pose==='rest';if(tired&&!asleep){want.neck+=.28*tired;want.tail-=over?.5*tired:.35*tired;want.ears-=.15*tired;}
  if(happy>0&&!asleep){want.tailYaw+=(over?.35:.62)*happy*Math.sin(time*(9+4*happy));want.roll+=.03*happy*Math.sin(time*(9+4*happy)+.5);if(!want.mouth&&happy>.6){want.mouth=.45;want.tongue=.8+.2*Math.sin(time*7);}if(!over)want.tail+=.25*happy;}
  if(look&&!asleep){want.neckYaw+=clamp(look[0],-1.2,1.2)*.45;want.headYaw+=clamp(look[0],-1.2,1.2)*.5;want.neck-=clamp(look[1],-.6,.9)*.35;want.head-=clamp(look[1],-.6,.9)*.4;}
  if(talk)want.mouth=Math.max(want.mouth,talk);if((time*.27+L*9)%1<.035)want.shut=1;if(shut)want.shut=Math.max(want.shut,shut);
  if(first||snap){for(const k of KEYS)now[k]=want[k];feet.forEach((f,i)=>f.copy(aim[i]));first=false;}
  const quick=['walk','shake'].includes(pose),k=1-Math.exp(-dt*7),fast=1-Math.exp(-dt*26);for(const c of KEYS){const live=c==='shut'||c==='mouth'||c==='tailYaw'||c==='tongue'||quick&&since>.25;now[c]+=(want[c]-now[c])*(live?fast:k);}feet.forEach((f,i)=>f.lerp(aim[i],quick&&since>.12?fast:k));
  // ---- the body first
  const P=bone.pelvis;P.position.set(0,H+now.y,-L/2+now.z);P.rotation.set(now.pitch,0,now.roll);bone.spine.rotation.set(now.bend*.5,now.curl*.6,0);bone.chest.rotation.set(now.bend*.5,now.curl*.6,0);
  bone.neck.rotation.set(now.neck,now.neckYaw,0,'YXZ');bone.head.rotation.set(now.head,now.headYaw,now.headRoll,'YXZ');bone.tail0.rotation.set(now.tail,now.tailYaw*.6,0,'YXZ');for(let i=1;i<4;i++)bone['tail'+i].rotation.set(now.tailCurl,now.tailYaw*.45,0,'YXZ');
  {const e=now.ears;for(const [S,x]of [['L',1],['R',-1]]){const drop=b.ear.kind==='drop';bone['ear'+S].rotation.set(drop?-.10*e-now.head*.5-now.neck*.35:-.25*Math.min(0,e)*-3,0,x*(drop?.12+.55*Math.max(0,e):-.16));bone[`ear${S}2`].rotation.set(drop?-now.head*.2-.1*e:0,0,x*(drop?.05+.45*Math.max(0,e):-.05));}}
  dog.look(clamp(now.shut,0,1),clamp(now.mouth,0,1),clamp(now.tongue,0,1));
  // ---- then the legs, in the dog's own frame
  const frame=n=>{const o=[];for(let x=bone[n];x!==dog.g;x=x.parent)o.unshift(x);const p=V(),r=new T.Quaternion();for(const x of o){p.add(x.position.clone().applyQuaternion(r));r.multiply(x.quaternion);}return {p,r};},chest=frame('chest'),hips=frame('pelvis');
  const on=now.roll>1.5;
  feet.forEach((f,i)=>{const S=i%2?'R':'L',front=i<2,F=front?chest:hips,top=bone[(front?'arm':'thigh')+S],p0=a0.copy(top.position).applyQuaternion(F.r).add(F.p),end=t0.copy(f);end.y+=b.paw*.55;const l1=front?b.fore[0]:b.hind[0],l2=front?b.fore[1]:b.hind[1];
   if(!front)end.add(a1.set(0,Math.cos(now.hock)*b.hind[2]*(on?-.6:1),-Math.sin(now.hock)*b.hind[2]));
   dir.subVectors(end,p0);const d=clamp(dir.length(),Math.abs(l1-l2)+.001,l1+l2-.0005);dir.normalize();pole.set(0,on?-.2:.05,front?-1:1).addScaledVector(dir,-dir.dot(pole)).normalize();const along=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-along*along)),knee=p0.clone().addScaledVector(dir,along).addScaledVector(pole,h),tip=p0.clone().addScaledVector(dir,d),r1=quat[i]??=[new T.Quaternion(),new T.Quaternion(),new T.Quaternion()];
   point(top,knee.clone().sub(p0).normalize(),F.r,r1[0]);const second=bone[(front?'fore':'shank')+S];point(second,tip.clone().sub(knee).normalize(),r1[0],r1[1]);let last=r1[1];
   if(!front){const hock=bone['hock'+S];point(hock,a1.copy(f).setY(f.y+b.paw*.55).sub(tip).normalize(),r1[1],r1[2]);last=r1[2];}
   const pad=bone[(front?'hand':'foot')+S],lift=clamp(f.y/(H*.5),0,1);q.setFromAxisAngle(X,on?-2.2:lift*(front?.9:.5));if(f.y>H*.35&&!on)q.copy(last);pad.quaternion.copy(q2.copy(last).invert().multiply(q));});
 }
 return {update,POSES:Object.keys(POSES),now,feet};
}
