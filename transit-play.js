import * as T from 'three';
import {STOPS,ROAD,stopOf as ringStop,nearestStop as nearestOnRing,ROUND} from './road-data.js?v=look43';
import {COAST} from './sea-data.js?v=look43';
import {FAR,farAt,isFar} from './far-places.js?v=look43';
import {createTraffic,ridesFrom,ROUNDTRIP,rideRefusal,inTheDark,wantsRide,besideCar,FARBAY} from './transit-state.js?v=look43';
import {createTransit} from './transit-scene.js?v=look43';
import {COLOURS} from './my-car.js?v=look43';
import {before,reachHand} from './character-contact.js?v=look43';
import {remember} from './living-state.js?v=look43';
import {skyMood} from './weather-state.js?v=look43';
// Out by bus or by taxi. She waits at the stop, waves for the taxi, gets in, looks out of the window, and gets off where she
// wanted to go. Nothing is paid. Whoever calls her away on the road lets her off at the next stop first.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,turned=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),KIND={taxi:'แท็กซี่',bus:'รถเมล์',car:'รถของหนู'};
// What is said of a taxi, said of her own car.
const driven=text=>text.replace(/นั่ง(แท็กซี่|รถ(?!เมล์))/,'ขับรถ');
export const STEP=1.7;
const stopOf=id=>FAR[id]?.stop??ringStop(id),nearestStop=p=>FAR[farAt(p)]?.stop??nearestOnRing(p);
// To the sea or the fair is far: a little way along the road the picture goes dark, and she is nearly there. Seconds, and metres.
const VEIL=.55,BEFORE=17,AWAY=20,SHORT=26;
const ON_ROAD=['ลมเย็นดีจัง','บ้านเพื่อนบ้านอยู่ตรงนั้นไง','ต้นไม้ข้างทางสวยจัง','นั่งรถแบบนี้เพลินดีจัง'];
export function setupTransit(s,d,house,actor,{start,say,menu,view=()=>{},pan=()=>{},followTrip,sound=()=>{},veil=()=>{},carry=()=>{},arrived=()=>{},crossing=()=>false,before:ready=()=>false,after=()=>null}){
 const traffic=createTraffic(),scene=createTransit(house),b=d.bones,mine=traffic.mine,own=()=>s.home.car;let ride=null,checked=-1,stood=[],sat=[];
 // ---- where to, and with what
 // A journey is made in her own car when that stands ready, two days of three; and whoever drove there drives home.
 const best=to=>{const off=farAt(actor.position);return off?own().at===off:own().at==='home'&&s.day%3!==0&&s.energy>30;};
 function go(kind,to,{from='',car='',manual=true,reason='',then=null,packed=false}={}){
  const off=farAt(actor.position);if(off&&own().at===off)kind='car';if(kind==='car')from=own().at;if(off){from=off;if(kind!=='car')kind='taxi';if(to===ROUNDTRIP||to===off)to='home';}else if(isFar(from))from='';if(isFar(to)&&kind!=='car')kind='taxi';const far=FAR[to]?.words;
  const refused=rideRefusal(s,from);if(refused){if(manual)say(refused);return false;}
  // A journey begins with the suitcase: she packs it, or fetches it, and only then goes to the stop.
  if(!packed&&kind!=='bus'&&ready(to,{manual,reason},()=>go(kind,to,{car,manual,reason:'',then,packed:true})))return true;
  const drive=kind==='car',verb=drive?'ขับรถ':`นั่ง${KIND[kind]}`,here=drive?{...stopOf(from),at:besideCar(from)}:stopOf(from)??nearestStop(actor.position),back=to===ROUNDTRIP||to===here.id,there=back?here:stopOf(to);
  const ok=start({id:'ride',ride:kind,car,again:()=>go(kind,to,{car,manual,reason,then,packed:true}),from:here.id,to:there.id,round:back,name:back?'รอบหมู่บ้าน':there.name,action:back?drive?'ขับรถเล่น':`${verb}ชมวิว`:`${verb}${there.go}`,anchor:{...here.at},look:{x:here.at.x,z:here.at.z+.01},mode:'Idle',emotion:'',duration:60,reason,effects:{joy:back?8:4,energy:2},validate:()=>!rideRefusal(s,here.id),next:then?()=>start(then,true):after(to,manual),
   hold(callback){return leaveAt(this,callback);},complete(){if(far){remember(s,'trip',drive?driven(far.came):far.came,'trip-'+to);arrived(to);return true;}remember(s,'trip',off?drive?driven(FAR[off].words.home):FAR[off].words.home:back?drive?'ขับรถเล่นรอบหมู่บ้าน':`${verb}ชมวิวรอบหมู่บ้าน`:`${verb}ไป${there.name}`,drive?'drive':'ride');return true;},message:back?drive?'จอดรถเรียบร้อย ขับเพลินมากเลย ♡':'ชมวิวรอบหมู่บ้านครบแล้ว เพลินมาก ♡':far?far.there:drive?`ถึง${there.name}แล้ว จอดรถเรียบร้อย`:`ถึง${there.name}แล้ว ขอบคุณนะคนขับ`},manual);
  if(ok&&manual)followTrip();return ok;}
 const where=(kind,from,car='')=>{const refused=rideRefusal(s,from);if(refused){say(refused);return;}menu(kind==='car'?'ขับรถไปไหนดี':`นั่ง${KIND[kind]}ไปไหนดี`,ridesFrom(kind,from).map(p=>({label:p.label,run:()=>go(kind,p.id,{from,car})})).concat(kind==='car'?[{label:'🎨 เปลี่ยนสีรถ',run:()=>menu('รถสีอะไรดี',COLOURS.map(([id,name,,icon])=>({label:`${icon} ${name}`,run:()=>{own().colour=id;scene.fleet.mine.colour(id);say(`รถ${name} น่ารักจัง ♡`);}})))}]:[]));};
 const beep=()=>{sound('horn');mine.beep=.5;};
 function tapped(a){if(a.startsWith('stop-')){const p=stopOf(a.slice(5));if(isFar(p.id)||farAt(actor.position)){where('taxi',nearestStop(actor.position).id);return true;}menu('ป้าย'+p.name,[{label:'🚕 โบกแท็กซี่',run:()=>where('taxi',p.id)},{label:'🚌 รอรถเมล์',run:()=>where('bus',p.id)}]);return true;}
  if(a==='ride-mine'){if(ride?.car===mine){if(ride.phase==='on'){beep();parkMenu();}return true;}if(ride){say('กำลังนั่งรถอยู่เลย');return true;}where('car',own().at);return true;}
  if(a.startsWith('ride-')){if(ride){if(ride.phase==='on')say('กำลังนั่งเพลินเลย');return true;}const id=a.slice(5),from=nearestStop(actor.position).id;where(id==='bus'?'bus':'taxi',from,id==='bus'?'':id);return true;}return false;}
 // While she drives: somewhere else to stop, if one likes.
 function parkMenu(){if(ride.car.coast||ride.task.after)return;menu('จอดตรงไหนดี',STOPS.map(p=>({label:`${p.icon} ${p.name}`,run:()=>{if(ride?.car!==mine||ride.phase!=='on')return;Object.assign(ride.task,{to:p.id,round:false,name:p.name,message:`ถึง${p.name}แล้ว จอดรถเรียบร้อย`});ride.to=mine.to=p.id;}})).concat(ride.task.round?[{label:'🌿 ขับเล่นต่อ',run:()=>{ride.far=mine.went-ride.gone+ROUND*.6;}}]:[]));}
 function auto(){if(!s.autoLife)return false;const now=Math.floor((s.day*1440+s.minute)/50);if(now===checked)return false;checked=now;let kind=wantsRide(s);if(!kind)return false;if(kind==='taxi'&&best(ROUNDTRIP))kind='car';const wet=skyMood(s.minute,s.day).rain>.2;return go(kind,ROUNDTRIP,{manual:false,reason:kind==='car'?'อากาศดี ขับรถเล่นดีกว่า':wet?'ฝนตกแบบนี้ นั่งรถดูฝนดีกว่า':kind==='bus'?'อยากนั่งรถเมล์ดูวิวจัง':'นั่งแท็กซี่เล่นรอบหมู่บ้านดีกว่า'});}
 // Called to something else in the middle of the road.
 function leaveAt(task,callback){if(!ride||ride.task!==task||['wait','done'].includes(ride.phase))return false;if(!task.after)say(task.ride==='car'?'เดี๋ยวจอดข้างหน้านะ':'เดี๋ยวลงป้ายหน้านะ');task.after=callback;if(ride.phase==='on'&&!ride.car.coast&&!ride.veil)ride.to=ride.car.to=ride.car.kind==='bus'?ride.car.next:traffic.soonest(ride.car);return true;}
 function letGo(){facing=null;if(!ride)return;if(ride.veil)veil(false);const {car}=ride,o=scene.fleet[car.id];if(car===mine){traffic.park(mine,own().at);ride=null;return;}o.open=0;o.waves=false;o.look=0;if(car.aboard||car.held||car.hail)traffic.leave(car);ride=null;}
 const poseOf=clip=>{d.samplePose(clip,clip==='Idle'?.2:.65);return Object.values(b).map(o=>[o,o.position.clone(),o.quaternion.clone()]);};
 const blend=k=>{d.samplePose('Idle',.2);stood.forEach(([o,p,q],i)=>{o.position.lerpVectors(p,sat[i][1],k);o.quaternion.slerpQuaternions(q,sat[i][2],k);});};
 // The camera rides along on her side of the car, a little ahead, and turns when the road turns.
 const watch=id=>{if(id==='mine'&&ride?.handy){const w=innerWidth<innerHeight?1.25:1;view(scene.at(id,[0,.55,2.6]),scene.at(id,[1.0*w,.6+2.7*w,-4.6*w]));return;}if(ride?.car.coast){const p=scene.at(id,[0,.8,0]),wide=innerWidth<innerHeight?1.35:1;view(p,p.clone().add(V(5.6*wide,2.6*wide,.7*wide)));return;}const wide=innerWidth<innerHeight?1.45:1;view(scene.at(id,[.2,.95,.1]),scene.at(id,[2.6*wide,.9+2.1*wide,5.0*wide]));};let facing=null;
 const lap=(k=1)=>{for(const [side,e]of [['L',1],['R',-1]])reachHand(d,actor,side,b['Hand_'+side].getWorldPosition(V()).lerp(before(d,actor,e*.12,.31,.32),k));};
 const face=(yaw,dt,quick=6)=>actor.rotation.set(0,actor.rotation.y+turned(actor.rotation.y,yaw)*(1-Math.exp(-dt*quick)),0);
 // With a finger on the road ahead one drives oneself: the farther ahead the faster, and to the side to steer. On the car: the horn.
 const plane=new T.Plane(V(0,1,0),0),hit=V();
 function hand(kind,ray){if(ride?.car!==mine||ride.phase!=='on'||ride.veil)return false;const o=scene.fleet.mine;if(kind==='up'){if(mine.hand)mine.hand.left=1.1;return true;}
  if(kind==='tap')return false;if(!ray.intersectPlane(plane,hit))return false;const p=o.g.worldToLocal(hit.clone());if(kind==='down'&&(Math.abs(p.x)>4.5||p.z<-3||p.z>15||Math.abs(p.x)<.8&&Math.abs(p.z)<1.35))return false;
  mine.hand={go:p.z<.4?0:T.MathUtils.clamp(.55+(p.z-1.2)*.12,.35,1.7),side:mine.coast?null:T.MathUtils.clamp(mine.side+p.x*.8,-ROAD.near,ROAD.near),left:9};ride.handled=ride.t;if(!ride.handy){ride.handy=true;watch('mine');say('จับพวงมาลัยด้วยกันนะ แตะถนนข้างหน้าไกล ๆ ยิ่งไปเร็ว');}return true;}
 function update(task,dt,time){
  if(!ride&&!isFar(own().at)&&s.sleeping&&own().at!=='home')own().at='home';   // it is brought home while she sleeps
  if(isFar(own().at)&&!farAt(actor.position)&&!ride)own().at='home';
  if(!ride&&(mine.where!==own().at||!mine.parked)){mine.where=own().at;traffic.park(mine,own().at);}scene.fleet.mine.colour(own().colour);
  if(mine.hand&&(mine.hand.left-=dt)<0)mine.hand=null;
  const night=inTheDark(s);traffic.step(Math.min(dt,.25),{rain:skyMood(s.minute,s.day).rain,crossing:crossing()});scene.update(traffic.cars,dt,time,night);
  const at=task?.id==='ride'?task:null;if(ride&&(ride.task!==at||at.phase==='exiting'))letGo();if(!at||at.phase!=='doing'||at.there)return;
  if(!ride){const car=at.ride==='car'?mine:at.ride==='bus'?traffic.bus():traffic.hail(at.from,at.car);if(!car){at.remaining=.01;at.message='วันนี้ไม่มีรถว่างเลย';return;}stood=poseOf('Idle');sat=poseOf('Sit_Test');ride={task:at,car,phase:'wait',t:0,to:at.to,said:0,far:0};if(car===mine){Object.assign(ride,{phase:'in',from:actor.position.clone(),yaw:actor.rotation.y});sound('door');watch('mine');say(at.round?'ออกไปขับรถเล่นกัน!':'สตาร์ทรถแล้ว ไปกันเลย!');}}
  const {car}=ride,driving=car===mine,o=scene.fleet[car.id],stop=stopOf(at.from);ride.t+=dt;at.remaining=at.duration*(ride.phase==='wait'?.97:.9);
  if(ride.phase==='wait'){
   const to=o.g.position,dx=to.x-actor.position.x,dz=to.z-actor.position.z,far=Math.hypot(dx,dz),near=1-ease(far,6,20),road=nearRoad(stop);d.samplePose('Idle',.2);face(far<22?Math.atan2(dx,dz):road,dt,4);d.model.updateWorldMatrix(true,true);
   if(at.ride==='taxi'&&far<30&&car.v>.2){const w=Math.sin(time*7);reachHand(d,actor,'R',b.Hand_R.getWorldPosition(V()).lerp(actor.localToWorld(V(-.40-.06*w,.98,.20)),.25+.75*near));}
   d.setExpression(far<14?'Happy':time%7<4?'Perk':'Happy');at.detail=at.ride==='bus'?'ยืนรอรถเมล์อยู่':far<30?'โบกแท็กซี่!':'รอแท็กซี่อยู่';
   if(traffic.at(car,at.from)){traffic.hold(car,true);ride.phase='in';ride.t=0;ride.from=actor.position.clone();ride.yaw=actor.rotation.y;sound('door');watch(car.id);say(at.ride==='bus'?'คนขับ: เชิญจ้า ค่อย ๆ ก้าวนะ':'คนขับ: ไปไหนดีจ๊ะ เชิญเลย');}
   return;}
  const seat=scene.at(car.id,o.cabin.seat),step=scene.at(car.id,o.cabin.door),heading=o.g.rotation.y;pan(facing===null?0:turned(facing,heading));facing=heading;
  if(ride.phase==='in'){const k=ease(ride.t,.35,STEP),a=ease(k,0,.5),c=ease(k,.45,1);o.open=ease(ride.t,0,.4)*(1-ease(ride.t,STEP,STEP+.45));o.waves=ride.t<1;blend(c);actor.position.lerpVectors(ride.from,step,a).lerp(seat,c);actor.position.y+=(driving?.34:.14)*Math.sin(Math.PI*k);actor.rotation.set(0,ride.yaw+turned(ride.yaw,k<.45?heading-Math.PI/2:heading)*ease(k,0,.9),0);d.model.updateWorldMatrix(true,true);if(driving)steering(o,c*ease(ride.t,STEP*.8,STEP+.3));else lap(c);d.setExpression('Happy');at.detail=driving?'กระโดดขึ้นรถ':'ขึ้นรถแล้ว';
   if(ride.t>STEP+.5){o.open=0;ride.phase='on';ride.t=0;ride.gone=car.went;ride.far=at.round?ROUND*.6:0;const first=at.round?far(car):at.to;traffic.board(car,isFar(first)||driving&&at.round?'':first);if(car.coast)car.coast.stop=null;if(at.round&&!at.after)ride.to=at.to;if(at.after)ride.to=car.to=car.kind==='bus'?car.next:traffic.soonest(car);sound('horn');}
   return;}
  if(ride.phase==='on'){
   blend(1);actor.position.copy(seat);actor.position.y+=.008*Math.sin(time*9)*Math.min(1,car.v);actor.rotation.set(0,heading,0);const went=car.went-ride.gone,look=Math.sin(time*.42);
   if(driving)drive(at,car,o,went,time,dt);else{
   // looks out on her own side most of the time, and now and then at whoever drives
   b.Head.rotation.y+=look>-.35?.62*ease(look,-.35,.2):-.35*ease(-look,.35,.7);b.Head.rotation.x+=.05*Math.sin(time*.8);d.model.updateWorldMatrix(true,true);lap();
   if(look>.75&&went>14){const w=Math.sin(time*8);reachHand(d,actor,'L',b.Hand_L.getWorldPosition(V()).lerp(actor.localToWorld(V(.36+.05*w,.78,.24)),ease(look,.75,.92)));}
   d.setExpression(look>.75?'Laugh':time%11<4?'Fascinated':'Happy');}
   if(at.round&&went>ride.far&&car.kind!=='bus'&&car.to!==ride.to)car.to=ride.to;
   if(at.after&&!car.coast&&!ride.veil&&isFar(ride.to))ride.to=car.to=traffic.soonest(car);
   const to=FAR[ride.to],off=car.coast?.place,between=to?off!==ride.to:!!off;if(between&&far_(ride,car))away(time);
   const left=between||car.coast?99:(stopOf(ride.to).u-car.u+ROUND)%ROUND;at.detail=to?(between?to.words.going:to.words.near):between?FAR[off].words.back:at.after?driving?'หาที่จอดก่อนนะ':'ลงป้ายหน้านะ':at.round?driving?mine.hand?'ขับด้วยกันกับพี่':'ขับรถเล่นรอบหมู่บ้าน':'นั่งชมวิวรอบหมู่บ้าน':left<16?`ใกล้ถึง${stopOf(ride.to).name}แล้ว`:`${driving?'ขับรถ':'นั่ง'+KIND[at.ride]}ไป${stopOf(ride.to).name}`;if(driving)at.detail=driven(at.detail);
   if(to&&!between&&ride.said<2){ride.said=2;say(to.sight);}
   if(went>22&&!car.coast&&!to&&ride.t>9&&ride.said<1&&!at.after){ride.said=1;say(night>.6?'ไฟตามทางสวยจังเลย':ON_ROAD[(s.day+Math.floor(s.minute))%ON_ROAD.length]);}
   if(traffic.at(car,ride.to)&&went>(at.round&&!at.after?ride.far:2)){if(driving){own().at=ride.to;mine.where=ride.to;mine.hand=null;ride.handy=false;watch('mine');}traffic.hold(car,true);ride.phase='off';ride.t=0;sound('door');}
   return;}
  if(ride.phase==='off'){const there=driving?besideCar(ride.to):stopOf(ride.to).at,to=V(there.x,0,there.z),k=ease(ride.t,.35,STEP),a=ease(k,0,.55),c=ease(k,.5,1);o.open=ease(ride.t,0,.4)*(1-ease(ride.t,STEP,STEP+.45));blend(1-a);actor.position.lerpVectors(seat,step,a).lerp(to,c);actor.position.y+=(driving?.32:.12)*Math.sin(Math.PI*k);const out=heading+Math.PI/2;actor.rotation.set(0,heading+turned(heading,out)*ease(k,.1,.7),0);d.model.updateWorldMatrix(true,true);if(!driving)lap(1-a);at.detail=driving?'จอดรถแล้ว':'ถึงแล้ว';d.setExpression('Happy');
   if(ride.t>STEP+.2)o.waves=true;if(k===1){const w=Math.sin(time*8);face(Math.atan2(o.g.position.x-to.x,o.g.position.z-to.z),dt,7);d.model.updateWorldMatrix(true,true);reachHand(d,actor,'R',actor.localToWorld(V(-.38-.05*w,.92,.22)));}
   if(ride.t>STEP+1.5){at.anchor={...there};at.path=[];s.position={...there};const after=at.after;at.there=true;letGo();if(after){at.after=null;at.hold=null;after();}else at.remaining=.001;}
  }
 }
 // Her hands on the wheel, `k` how firmly; and all she does while she drives.
 const steering=(o,k)=>{for(const [side,e]of [['L',1],['R',-1]])reachHand(d,actor,side,b['Hand_'+side].getWorldPosition(V()).lerp(o.grip(e),k));};let quiet=0;
 function drive(at,car,o,went,time,dt){const turn=o.bend??0,fast=Math.min(1,car.v/6),hands=!!car.hand;actor.rotation.y+=0;
  // into the bend with her head, a look to the side now and then, and her ears in the wind
  const glance=!hands&&Math.abs(turn)<.1&&time%13>10.6?Math.sin((time%13-10.6)/2.4*Math.PI):0;b.Head.rotation.y+=turn*.45+.55*glance;b.Head.rotation.z+=-.06*turn;b.Head.rotation.x+=-.03*fast+.015*Math.sin(time*2.1);for(const e of ['Ear_L','Ear_R'])if(b[e])b[e].rotation.x+=.52*fast*(1+.16*Math.sin(time*9+(e==='Ear_L'?0:1)));
  d.model.updateWorldMatrix(true,true);steering(o,1);mine.beep=Math.max(0,(mine.beep??0)-dt);
  d.setExpression(mine.beep>0||hands&&car.v>7.5?'Laugh':time%29<2.4?'Cheer':glance>.4?'Fascinated':time%17<4?'Laugh':'Happy');
  if(car.v<.2&&went>3)quiet+=dt;else quiet=0;if(quiet>4&&hands){say('จอดดูวิวกันก่อนก็ได้นะ');quiet=-14;}
  if(hands&&at.round)ride.far=Math.max(ride.far,went+ROUND*.35);if(ride.handy&&ride.t-(ride.handled??0)>8&&!hands){ride.handy=false;watch('mine');}}
 // How far along she has to be before the picture goes dark, which is also where the two roads would meet.
 const far_=(ride,car)=>car.coast?car.coast.far>COAST.stop+AWAY:car.went-ride.gone>BEFORE;
 function away(time){
  if(!ride.veil){ride.veil=time;veil(true);return;}if(time-ride.veil<VEIL)return;const {car}=ride,o=scene.fleet[car.id],was=o.g.position.clone();
  if(isFar(ride.to))traffic.out(car,ride.to,COAST.stop-SHORT,COAST.stop+(car===mine?FARBAY:0));else{traffic.back(car,(stopOf(ride.to).u-SHORT+ROUND)%ROUND);car.to=ride.to;}
  car.v=car.pace*.9;scene.update(traffic.cars,0,time,inTheDark(s));actor.position.copy(scene.at(car.id,o.cabin.seat));actor.rotation.y=o.g.rotation.y;facing=null;carry(o.g.position.clone().sub(was));watch(car.id);ride.gone=car.went-3;ride.veil=0;veil(false);
 }
 // The stop farthest round, so that a taxi has somewhere to head for before it turns for home.
 const far=car=>STOPS.filter(p=>p.id!==ride.task.from).reduce((a,p)=>((p.u-car.u+ROUND)%ROUND)>((a.u-car.u+ROUND)%ROUND)?p:a).id;
 const nearRoad=stop=>stop.id==='home'||isFar(stop.id)?0:stop.id==='park'?-Math.PI/2:stop.id==='cinema'?0:Math.PI/2;
 return {scene,traffic,go,where,best,hand,tapped,auto,update,reset:letGo,watch(){if(ride)watch(ride.car.id);},get riding(){return ride?.phase==='on';},get trip(){return ride&&{phase:ride.phase,t:ride.t,car:scene.fleet[ride.car.id].g};}};
}
