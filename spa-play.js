import * as T from 'three';
import {SPA,MATS,REFORMER,MATTRESS,HOT,TUB,CUBICLE,SPA_SPOTS,inQuarter} from './quarter-data.js?v=look42';
import {SERVICES,service,spaBlock,wantsSpa,COUNT} from './quarter-state.js?v=look42';
import {createSpa} from './spa-scene.js?v=look42';
import {V,ease,mix,turned,bodyKit,between} from './body-kit.js?v=look42';
import {add,cushion,lathe} from './furniture.js?v=look42';
import {draw} from './surfaces.js?v=look42';
import {atEase,stretch} from './staff.js?v=look42';
import {asanaAt} from './moves-state.js?v=look42';
import {SPORT,SWIM,swimwear,wearing} from './dress-sense.js?v=look42';
import {remember} from './living-state.js?v=look42';
import {sunPhase} from './weather-state.js?v=look42';
// Being looked after: she changes behind the curtain, and is stretched, kneaded, warmed through or made very cold indeed.
const CHANGE=5.2,ID={pilates:'spa-yoga',massage:'spa-massage',sauna:'spa-sauna',ice:'spa-ice'};
export function setupSpa(s,d,house,actor,{start,say,menu,play,equip,view=()=>{},sound=()=>{},followTrip=()=>{}}){
 const scene=createSpa(house),k=bodyKit(d,actor),{b,pair,at,own,reach,fresh,blink}=k;let active=null,beat=-1,checked=-1,lead=null;
 const cloth=(a,c,key)=>new T.MeshStandardMaterial({roughness:.98,side:T.DoubleSide,map:draw('towel-'+key,64,64,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.fillStyle=c;x.fillRect(0,46,w,5);x.fillRect(0,54,w,3);})}),hold=o=>{o.visible=false;house.world.add(o);return o;};
 // a towel folded on her head for the heat, and a big one to be wrapped in after the cold
 const folded=hold((()=>{const g=new T.Group(),m=cloth('#fffaf0','#e79a86','head');add(g,cushion(.30,.055,.20,{puff:.4,seed:91}),m);add(g,cushion(.29,.05,.19,{puff:.4,seed:92}),m,0,.045,0);return g;})());
 const wrap=hold((()=>{const g=new T.Group(),m=cloth('#a9c8ea','#fffaf0','wrap');const o=add(g,lathe([[.18,.44],[.235,.40],[.285,.28],[.31,.14],[.325,.02],[.318,.02],[.30,.14],[.272,.28],[.22,.385]],44),m);o.scale.z=.92;return g;})());
 const clear=()=>{folded.visible=wrap.visible=false;scene.lay();scene.slide=0;scene.curtain(0);scene.ice=1;};
 const free=()=>{for(const [id,v]of [['spa-yoga',scene.teacher],['spa-massage',scene.masseuse],['spa-ice',scene.coach]])if(scene.hold[id]){atEase(v);v.speak(0);v.head.rotation.set(0,0,0);v.torso.rotation.set(0,0,0);v.g.position.y=.02;}for(const id of Object.keys(scene.hold))delete scene.hold[id];};
 function reset(){if(active||lead){free();clear();}active=lead=null;}
 // ---- asking
 const gym=()=>SPORT.includes(s.clothes)?s.clothes:s.day%2?'sport':'sporty';
 function change(to,manual,next){return start({id:'spa-change',to,name:SPA.name,action:to?SWIM.includes(to)?'เปลี่ยนเป็นชุดว่ายน้ำ':'เปลี่ยนเป็นชุดออกกำลังกาย':'เปลี่ยนกลับเป็นชุดของวันนี้',anchor:{...SPA_SPOTS.change.anchor},look:{...SPA_SPOTS.change.look},mode:'Idle',emotion:'',duration:CHANGE,changed:true,dressed(){s.wearing=to===s.clothes?'':to;equip();},complete(){s.wearing=to===s.clothes?'':to;return true;},next},manual);}
 // Before the water and the heat her swimming things; before she goes off again, what she came in.
 function changeFirst(spec,manual){if(spec.id==='spa-change')return false;const on=wearing(s),here=inQuarter(s.position),want=spec.id==='spa-sauna'||spec.id==='spa-ice'?swimwear(s):spec.id==='spa-pilates'?gym():'';
  if(want)return s.clothes==='none'||on===want?false:change(want,manual,()=>start({...spec,reason:''},manual));if(spec.id==='move-yoga'&&spec.changed)return false;
  if(here&&s.wearing&&on!==s.clothes&&[...SWIM,...SPORT].includes(on))return change('',manual,()=>spec.again?spec.again():start({...spec,reason:''},manual));return spec.id.startsWith('spa-')&&here?false:null;}
 function go(id,manual=true,reason=''){const f=service(id);if(!f)return false;const no=spaBlock(s,id);if(no){if(manual)say(no);return false;}
  if(id==='yoga'){const mat={x:MATS[0][0],z:MATS[0][1]},begin=()=>play('yoga',manual,'',mat),ok=wearing(s)===gym()||s.clothes==='none'?play('yoga',manual,reason,mat):change(gym(),manual,begin);if(ok&&manual)followTrip();return ok;}
  const p=SPA_SPOTS[id],ok=start({id:'spa-'+id,name:SPA.name,action:f.name,anchor:{...p.anchor},look:{...p.look},mode:'Idle',emotion:'',duration:f.seconds,reason,effects:f.effects,complete(){if(id==='ice')s.home.wetFur=Math.max(s.home.wetFur??0,.35);remember(s,'spa',{pilates:'ยืดตัวบนเครื่องพิลาทิส',massage:'ไปนวดแผนไทย ตัวเบาหวิว',sauna:'อบซาวน่าจนแก้มแดง',ice:'แช่ไอซ์บาธครบสิบวินาที'}[id],'spa');return true;},message:{pilates:'หลังตรงขึ้นตั้งเยอะเลย!',massage:'ตัวเบาเหมือนปุยนุ่นเลย ♡',sauna:'เหงื่อออกจนสบายตัวไปหมด',ice:'สดชื่นสุด ๆ หนูทำได้แล้ว!'}[id]},manual);if(ok&&manual)followTrip();return ok;}
 const ask=()=>menu(SPA.name,SERVICES.map(f=>({label:`${f.icon} ${f.name}`,run:()=>go(f.id)})));
 function tapped(a){if(a!=='spa'&&!a.startsWith('spa-'))return false;const id=a.slice(4);if(service(id))go(id);else ask();return true;}
 function auto(){if(!s.autoLife)return false;const now=Math.floor((s.day*1440+s.minute)/45);if(now===checked)return false;checked=now;const id=wantsSpa(s);return id?go(id,false,{massage:'ปวดหลังนิด ๆ ไปนวดดีกว่า',yoga:'ไปยืดเส้นยืดสายกับครูลมดีกว่า',pilates:'วันนี้ลองพิลาทิสดูบ้าง',sauna:'อยากอบให้ตัวอุ่น ๆ',ice:'วันนี้ใจกล้า ไปแช่น้ำแข็งกัน!'}[id]):false;}
 // ---- those who look after her
 const put=(v,x,z,yaw,y=.02,step=0)=>{v.g.position.set(x,y+(step?.015*Math.abs(Math.sin(step*7)):0),z);v.g.rotation.y=yaw;v.legs.forEach((l,i)=>l.rotation.x=step?.45*Math.sin(step*7+i*Math.PI):0);v.head.rotation.set(0,0,0);v.torso.rotation.set(0,0,0);v.speak(0);v.g.updateMatrixWorld(true);return v;};
 const POSE={
  change(task,t){const D=task.duration,inn=ease(t,.4,1.2)*(1-ease(t,D-1.0,D-.2)),shut=ease(t,1.2,1.7)*(1-ease(t,D-1.6,D-1.1));if(inn>0&&inn<1)k.strides(t);else d.samplePose('Idle',.2);actor.position.set(CUBICLE.x,0,mix(k.start.z,24.62,inn));actor.rotation.set(0,k.yaw+turned(k.yaw,Math.PI)*ease(t,0,.4)*(1-ease(t,2.4,3.1)),0);scene.curtain(shut);if(t>2.6&&beat!==1){beat=1;task.dressed();sound('kibble');}d.setExpression(t>D-1.4?'Cheer':'Perk');task.detail=shut>.5?'แอบดูไม่ได้นะ!':t<2?'เข้าไปเปลี่ยนชุดก่อน':'เสร็จแล้ว!';},
  pilates(task,t,dt,time){
   const D=task.duration,u=ease(t,.4,1.6)*(1-ease(t,D-1.6,D-.4)),work=ease(t,2.6,3.4)*(1-ease(t,D-3,D-2.2)),open=t>D*.52,c=.5-.5*Math.cos((t-3)*1.75),press=c*work;scene.slide=mix(-.30,.30,press)*u;k.down(u,REFORMER.x,REFORMER.y+.045,REFORMER.z+scene.slide+.06,0);b.Head.rotation.x+=.05-.10*press*(open?1:0);if(b.Spine)b.Spine.rotation.x+=(open?-.10:.12)*press;fresh();
   pair.forEach(([side,e])=>{const rest=at(e*.24,.42,.20),far=open?at(e*.56,.66,.10):at(e*.17,.52,.50),p=rest.lerp(far,press),q=scene.straps[side==='L'?1:0];reach(side,p,u);const h=k.hand(side),on=work>.02;q.o.visible=on;if(on){const lp=scene.local(h);q.h.position.copy(lp);q.h.rotation.set(.3,0,0);between(q.o,scene.local(scene.posts[side==='L'?1:0]),lp);}});
   const v=put(scene.teacher,8.36,25.55,1.05);stretch(v,0,v.g.localToWorld(V(-.24-.18*press,.58+.12*press,.28)));stretch(v,1,v.g.localToWorld(V(.24+.18*press,.58+.12*press,.28)));v.speak(t%5<1.6?.5*Math.abs(Math.sin(time*9)):0);v.head.rotation.x=.06*Math.sin(t*1.75);
   if(work>.5&&Math.floor((t-3)*1.75/(Math.PI*2))!==beat){beat=Math.floor((t-3)*1.75/(Math.PI*2));sound('bump');}if(t>2&&!task.said){task.said=1;say('ครูลม: หายใจเข้า... ดันออกไปช้า ๆ ค่ะ');}if(open&&task.said===1){task.said=2;say('ครูลม: เก่งมากค่ะ ทีนี้กางแขนออก เปิดอกกว้าง ๆ');}
   d.setExpression(t>D-3?'Cheer':press>.7?(open?'Happy':'Perk'):blink(t)?'Sleepy':'Happy');task.detail=t<3?'ขึ้นไปนั่งบนเครื่องก่อน':open?'กางแขน เปิดอก หายใจลึก ๆ':'ดันสายไปข้างหน้า แล้วค่อย ๆ กลับ';},
  massage(task,t,dt,time){
   const D=task.duration,u=ease(t,.5,1.8)*(1-ease(t,D-1.8,D-.5)),lean=ease(t,29,31)*(1-ease(t,D-5,D-3.4)),up=ease(t,17.5,19)*(1-ease(t,27,28.4)),pull=up*(.5+.5*Math.sin(t*1.5)),knead=ease(t,3.4,4)*(1-ease(t,16.4,17.2)),press=Math.sin(t*5.4);
   k.down(u,MATTRESS.x,MATTRESS.y+.045+.03*lean,mix(MATTRESS.z+.18,MATTRESS.z+.02,lean),0);actor.position.y+=.004*press*knead;d.root.rotation.set(-.92*lean*u,0,0);for(const side of ['L','R']){b['Leg_'+side].rotation.x+=(.86*lean-.10*(1-lean))*u;}b.Head.rotation.x+=(.16+.05*press)*knead+.18*lean-.10*up;b.Head.rotation.z+=.05*Math.sin(t*1.1)*u;fresh();
   scene.wedge.position.set(0,.15,-.62+.10*lean);const v=scene.masseuse;
   const behind=[11.30,25.42,-.75,.15],feet=[11.55,26.52,-1.95,.02],home=scene.masseuse.home,go1=ease(t,1.4,3.0),go2=ease(t,28.6,31.0),go3=ease(t,D-4.6,D-3.0),lerp4=(a,c,q)=>a.map((n,i)=>i===2?n+turned(n,c[2])*q:mix(n,c[i],q)),base=[home[0],home[1],home[2],.02],p=t<20?lerp4(base,behind,go1):t<D-6?lerp4(behind,feet,go2):lerp4(feet,[11.72,26.6,-1.3,.02],go3),moving=[go1,go2].some(q=>q>.02&&q<.98);put(v,p[0],p[1],p[2],p[3],moving?time:0);
   const back=q=>at(q[0],q[1],q[2]);if(knead>.05){for(const [j,x]of [[0,-.15],[1,.15]])stretch(v,j,back([x,.47+.022*Math.sin(t*5.4+j*Math.PI),-.10]),knead);v.head.rotation.x=.14;}
   if(up>.02){for(const [side,e]of pair)reach(side,at(e*(.40+.14*pull),.56+.12*pull,.06-.06*pull),up);fresh();stretch(v,0,k.hand('R').add(V(0,.02,-.02)),up);stretch(v,1,k.hand('L').add(V(0,.02,-.02)),up);v.head.rotation.x=-.06;}
   else if(lean>.05){for(const [side,e]of pair)reach(side,at(e*.13,.36,.24),lean);const toe=side=>b['Foot_'+side]?b['Foot_'+side].getWorldPosition(V()):at(side==='L'?.12:-.12,.10,.42),q=t%5<2.5?'L':'R',f=toe(q);if(go2>.9&&go3<.1)for(const j of [0,1])stretch(v,j,f.clone().add(V(.03,.03+.02*Math.sin(t*5+j*2),(j?.05:-.03))));v.head.rotation.x=.18;}
   else{const wai=Math.max(ease(t,1.8,2.3)*(1-ease(t,3.0,3.4)),ease(t,D-3.2,D-2.7)*(1-ease(t,D-1.9,D-1.5)));for(const [side,e]of pair)reach(side,at(e*.15,.30,.28).lerp(own(e*.022,.50,.34,.02),wai),u);if(t>D-3.4)for(const j of [0,1])stretch(v,j,v.g.localToWorld(V((j?1:-1)*.03,.62,.30)),wai);}
   if(t>3.6&&!task.said){task.said=1;say('ป้าอิ่ม: หนักไปบอกนะลูก บ่าตึงเชียว');}if(t>32&&task.said===1){task.said=2;say('ป้าอิ่ม: เดินเที่ยวทั้งวันละสิ ฝ่าเท้าแข็งเลย');}if(knead>.5&&beat!==Math.floor(t*1.72)&&Math.floor(t*1.72)%4===0){beat=Math.floor(t*1.72);sound('bump');}v.speak((t>3.6&&t<6.4||t>32&&t<35)?.5*Math.abs(Math.sin(time*9)):0);
   d.setExpression(up>.4?(pull>.7?'Wide':'Perk'):lean>.5?(t%8<5.4?'Sleepy':'Love'):knead>.4?(t%6<3.6?'Sleepy':'Shy'):t>D-3?'Love':'Happy');task.detail=t<3.4?'ไหว้ป้าอิ่มก่อน':knead>.4?'ตรงนั้นแหละ... สบายจัง':up>.3?'ยืดแขน อึ๊บ!':lean>.4?'กดฝ่าเท้า ง่วงแล้วสิ':'ขอบคุณค่ะ ตัวเบาเลย';},
  sauna(task,t,dt,time){
   const D=task.duration,B=HOT.bench,u=ease(t,.4,1.6)*(1-ease(t,D-1.6,D-.4)),x=12.98,z=B.z+.18;k.down(u,x,B.y+.005,z,0);const pours=task.pours??=[7,25];if(task.more){task.more=false;if(!pours.some(p=>t-p>-1&&t-p<5)&&t<D-7)pours.push(t);}const p0=pours.filter(p=>t>=p&&t<p+5)[0],q=p0===undefined?-1:t-p0,hot=ease(t,4,18);
   b.Head.rotation.x+=.08*hot;b.Head.rotation.z+=.05*Math.sin(t*.9)*u;if(q>=0)b.Head.rotation.y+=.45*ease(q,.2,.7)*(1-ease(q,3.8,4.6));fresh();const bucket=scene.bucketAt(),stones=V(HOT.stove.x-.10,.72,HOT.stove.z+.05);
   if(q>=0){const grab=ease(q,.2,.9),lift=ease(q,1.2,2.0),tip=ease(q,2.1,2.5)*(1-ease(q,2.9,3.3)),back=ease(q,3.3,4.3),head=bucket.clone().lerp(stones,lift*(1-back)),grip=head.clone().add(V(-.22,.16+.05*lift,.08));scene.ladle.position.copy(scene.local(head));scene.ladle.quaternion.setFromUnitVectors(V(0,1,0),grip.clone().sub(head).normalize());scene.ladle.rotateZ(-1.1*tip);reach('L',grip,grab*(1-ease(q,4.3,4.9)));if(q>2.35&&beat!==p0){beat=p0;scene.whoosh(16);sound('sizzle');sound('splash');}}else reach('L',at(.15,.32,.30),u);
   const wipe=ease(t%11,6.4,7.0)*(1-ease(t%11,8.8,9.4))*(q<0?1:0);reach('R',at(-.15,.32,.30).lerp(own(-.13+.05*Math.sin(t*5),.74,.30,.03),wipe),u);folded.visible=t>1.4;{const h=b.Head.getWorldPosition(V());folded.position.copy(h).add(V(0,.70,.0));folded.rotation.set(b.Head.rotation.x*.5,0,.05+b.Head.rotation.z);}
   if(hot>.5&&Math.random()<dt*1.6)scene.drops.one(scene.local(at((Math.random()-.5)*.40,.66,.30)),V((Math.random()-.5)*.06,-.05,.05),{low:.05});if(t>2&&!task.said){task.said=1;if(task.byHand!==false)say('แตะที่เตา แล้วหนูจะราดน้ำเพิ่มให้');}
   d.setExpression(q>2.3&&q<4?'Wide':t>D-3?'Cheer':wipe>.4?'Shy':hot>.6?(t%8<4.6?'Sleepy':'Shy'):blink(t)?'Sleepy':'Happy');task.detail=q>=0?(q>2.3?'ซู่! ไอน้ำร้อน ๆ มาแล้ว':'ตักน้ำราดหินร้อน'):hot<.4?'ม้านั่งไม้หอมจัง':t>D-3?'พอแล้ว แก้มแดงหมดแล้ว':'เหงื่อเริ่มออกแล้ว สบายจัง';},
  ice(task,t,dt,time){
   const D=task.duration,inn=ease(t,5.0,6.0),out=ease(t,D-13.0,D-12.0),deep=inn*(1-out),soak=t>6.2&&t<D-13,brr=(soak?1:t>D-12?.55*(1-ease(t,D-5,D-3)):t>1.5&&t<5?.5:0)*.010,q=t<D/2?inn:1-out,air=Math.sin(Math.PI*q),tz=mix(k.start.z,TUB.z,q);
   k.seated(q>.5?ease(q,.5,1):0);actor.position.set(TUB.x+brr*Math.sin(time*52),q*.10+.62*air,tz);actor.rotation.set(0,mix(k.yaw+turned(k.yaw,-1.0)*ease(t,.3,1.2),0,ease(t,5.0,6.2)),0);b.Head.rotation.z+=brr*4*Math.sin(time*40);if(t>1.4&&t<4.6){b.Head.rotation.x+=.12;b.Head.rotation.y-=.25;}fresh();
   if(t>1.2&&t<5){const dip=ease(t,1.6,2.4)*(1-ease(t,3.0,3.4));reach('R',V(TUB.x-.02,TUB.h+.02,TUB.z+TUB.r-.10),dip);reach('L',at(.14,.44,.26),.8);if(t>2.4&&beat<1){beat=1;sound('splash');say('หนาววว! เย็นเจี๊ยบเลย');}}
   else if(deep>.9)for(const [side,e]of pair)reach(side,own(e*-.10,.40+.01*Math.sin(time*30+e),.30,.03),1);else if(t>D-11.4)for(const [side,e]of pair)reach(side,at(e*.07,.42,.32),1);
   if(t>5.9&&beat<2){beat=2;scene.splash(34);sound('splash');}if(t>D-12.9&&beat<3){beat=3;scene.splash(20);sound('splash');}if(soak&&Math.random()<dt*3)scene.splash(1);
   const n=Math.floor((t-9)/2.1),v=put(scene.coach,16.72,26.0,-1.1);stretch(v,0,v.g.localToWorld(V(-.24,.92+.06*Math.sin(time*7),.24)),soak?1:.001);stretch(v,1,v.g.localToWorld(V(.26,.44,.22)));v.speak(soak&&(t-9)%2.1<.8?.7*Math.abs(Math.sin(time*10)):0);if(n>=0&&n<10&&soak&&task.n!==n){task.n=n;sound('pop');if(n===0||n===4||n===9)say(`โค้ชหนาว: ${['หนึ่ง! หายใจลึก ๆ ไว้','','','','ห้า! ครึ่งทางแล้ว','','','','','สิบ! ครบแล้ว เก่งมาก!'][n]}`);}
   if(task.more>0){task.more-=dt;const w=ease(task.more,1.0,1.5);stretch(v,1,V(TUB.x+.35,TUB.h+.35,TUB.z+.25),1-w*.6);if(task.more<=.9&&!task.dropped){task.dropped=true;scene.splash(16);sound('splash');}}else task.dropped=false;
   const w=ease(t,D-11.4,D-10.4);wrap.visible=t>D-11.4;wrap.position.set(actor.position.x,actor.position.y+mix(.40,.13,w),actor.position.z);wrap.rotation.y=actor.rotation.y;wrap.scale.set(mix(1.6,1.16,w),1,mix(1.6,1.16,w));
   d.setExpression(t<1.4?'Perk':t<5?'Wide':soak?(n<3?'Wide':n>8?'Cheer':t%4<2?'Perk':'Shy'):t>D-9?'Laugh':'Cheer');task.detail=t<5?'ลองแตะดูก่อน... บรื๋อ!':soak?(n>=0&&n<10?`นับ ${COUNT[n]}`:'หายใจลึก ๆ'):t<D-11?'ครบสิบแล้ว กระโดดออก!':'ห่มผ้าอุ่น ๆ สดชื่นสุด ๆ';}
 };
 // The teacher does on the front mat whatever is being done.
 function yoga(task,time){const v=scene.teacher,[x,z]=scene.teacher.home,t=task.duration-task.remaining,{id,k:q}=asanaAt(t,task.duration),u=ease(q,0,.24)*(1-ease(q,.8,1));put(v,x,z,0);const p=(j,a,c,e)=>stretch(v,j,v.g.localToWorld(V((j?1:-1)*a,c,e)),u);for(const j of [0,1]){if(id==='breathe'||id==='tree')p(j,.03,.62+(id==='tree'?.30:0),id==='tree'?.10:.30);else if(id==='warrior')p(j,.52,.66,.05);else p(j,.16,.24,.36);}if(id==='fold')v.torso.rotation.x=.3*u;if(id==='tree'){v.g.position.x+=.03*u;v.legs[1].rotation.z=.4*u;}else v.legs[1].rotation.z=0;v.head.rotation.y=id==='warrior'?.5*u:0;v.speak(q<.16?.5*Math.abs(Math.sin(time*9)):0);}
 // ---- a hand of one's own: a ladleful more, a scoop of ice
 function touched(kind,ray){const task=active;if(kind!=='tap'||!task)return false;const near=(p,l)=>ray.distanceToPoint(p)<l;if(task.id==='spa-sauna'&&(near(V(HOT.stove.x,.45,HOT.stove.z),.40)||near(scene.bucketAt(),.22))){task.more=true;sound('pop');return true;}
  if(task.id==='spa-ice'&&near(V(TUB.x,TUB.h,TUB.z),.75)&&!(task.more>0)){task.more=1.6;return true;}return false;}
 const EYE={change:[[CUBICLE.x,.78,24.8],[CUBICLE.x+.45,1.35,28.5]],pilates:[[REFORMER.x-.18,.66,REFORMER.z+.1],[REFORMER.x-1.35,1.35,REFORMER.z+3.4]],massage:[[MATTRESS.x+.15,.55,MATTRESS.z+.15],[MATTRESS.x-.75,1.55,MATTRESS.z+3.55]],sauna:[[13.16,.74,24.8],[12.75,1.25,28.35]],ice:[[TUB.x+.25,.66,TUB.z+.2],[TUB.x-.55,1.75,TUB.z+3.7]]};
 function update(task,dt,time){
  const mine=task?.id?.startsWith('spa-')?task:null,mat=task?.id==='move-yoga'&&task.phase==='doing'&&Math.hypot(actor.position.x-MATS[0][0],actor.position.z-MATS[0][1])<1?task:null;
  if(mat){if(lead!==mat){reset();lead=mat;scene.hold['spa-yoga']=true;remember(s,'spa','เล่นโยคะกับครูลม','spa');say('ครูลม: หายใจเข้าลึก ๆ แล้วทำตามนะคะ');view(...k.wide([7.05,.68,25.7],[6.55,1.45,29.6]));}yoga(mat,time);}
  else if(mine?.phase==='doing'){const kind=mine.id.slice(4);if(active!==mine){reset();active=mine;if(ID[kind])scene.hold[ID[kind]]=true;beat=-1;k.begin();view(...k.wide(...EYE[kind]));}POSE[kind](mine,mine.duration-mine.remaining,dt,time);}
  else if(active&&mine?.phase!=='exiting'||lead)reset();
  const dark=1-sunPhase(s.minute,s.day).daylight;if((active||lead)&&dark>.15&&inQuarter(actor.position)){const h=house.hearth;h.on=true;h.at.set(actor.position.x+.35,1.7,actor.position.z+1.15);h.power=3.6*dark;}
  scene.update(s,dt,time);}
 return {scene,go,ask,tapped,auto,changeFirst,hand:touched,update,reset,shops:scene.shops,leave(a){if(active&&a>.4){folded.visible=wrap.visible=false;}},get active(){return active;}};
}
