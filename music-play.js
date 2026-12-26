import * as T from 'three';
import {MUSIC,KARAOKE,PLACES_TO_PLAY,PIANO,STAGE,MIC} from './music-data.js?v=look43';
import {NEIGHBORS} from './town-data.js?v=look43';
import {INSTRUMENTS,HOURS,LEAD,INTRO,SONGS,pieceOf,lessonTime,playedAt,strokes,slip,songTime,sungAt,points,cheer,openAt,practisedNow,sangNow,wantsMusic,wantsKaraoke} from './music-state.js?v=look43';
import {createMusic} from './music-scene.js?v=look43';
import {KEYS,GUITAR,VIOLIN,HITS} from './instruments.js?v=look43';
import {meets} from './touch-spot.js?v=look43';
import {company,someone} from './eatery-play.js?v=look43';
import {clock} from './eatery-state.js?v=look43';
import {practised,stageFor} from './growth-state.js?v=look43';
import {before,reachHand} from './character-contact.js?v=look43';
import {stretch,handOf} from './staff.js?v=look43';
// Practising in the music room, and singing at the karaoke. Everyone who plays here, she herself, a friend or a
// customer, plays the same way: a `player` says where things are in front of its body and moves its two hands.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=T.MathUtils.smoothstep,mix=T.MathUtils.lerp,UP=V(0,1,0),FORE=V(0,0,1),SIDE=V(1,0,0),C4=261.63,hz=n=>C4*2**(n/12),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const q4=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
export function setupMusic(s,d,house,actor,{start,say,menu,followTrip,view=()=>{},note:play=()=>{}}){
 const scene=createMusic(house),{kit,piano,at,kat,rest}=scene;let active=null,now=null,start0=V(),yaw=0,stand=[],sit=[],last=-1,lastNote='',oops=-9,told='',friendAct=null,score=0,near=false,walk=[],moved=0,now0=0,jam=null;
 const note=(...a)=>{if(near)play(...a);};
 const put=(o,p,q)=>{o.position.copy(p).sub(o.parent.getWorldPosition(V()));o.quaternion.copy(q);o.updateMatrixWorld(true);};
 // ---- who plays
 const she={big:true,yaw:()=>actor.rotation.y,at:(x,y,z,gap=.04)=>before(d,actor,x,y,z,gap),hand:(side,p,k=1)=>reachHand(d,actor,side,d.bones['Hand_'+side].getWorldPosition(V()).lerp(p,k)),paw:()=>d.bones.Hand_R.getWorldPosition(V())};
 const them=v=>({big:false,v,yaw:()=>v.g.rotation.y,at:(x,y,z)=>v.g.localToWorld(V(x,y,z*.88)),hand:(side,p,k=1)=>stretch(v,side==='L'?1:0,p,k),paw:()=>handOf(v,0)});
 // ---- how each thing is played; `b` is where in the piece they are, `k` how far their hands have come to it
 const PLAY={
  drums(w,b,time,k=1){if(b.free)return freeDrums(w,b,k);const f=b.beat-Math.floor(b.beat),a=strokes(b.beat),n=strokes(b.beat+1);for(const [i,side]of ['R','L'].entries()){const home=side==='L'?'hat':'snare',p=b.on?kit.at(a[side]??home).lerp(kit.at(n[side]??home),ease(f,.15,.85)):kit.at(home);const up=b.on?(a[side]?0:.07*(1-f))+(n[side]?0:.07*f)+.15*Math.sin(Math.PI*f):.10+.01*Math.sin(time*2+i);p.y+=up;const h=p.clone().add(V((side==='L'?-.04:.04),.085,-.215).applyAxisAngle(UP,w.yaw()));w.hand(side,h,k);put(scene.sticks[i],h,new T.Quaternion().setFromUnitVectors(FORE,p.clone().sub(h).normalize()));}},
  piano(w,b,time,k=1){const o=b.note,play=b.on&&o?.n!=null,down=play&&b.since<o.len*.78,x=KEYS.x(play?o.n:4),low=.40-b.chord*.014,beat=b.beat*.5%1,left=b.on&&beat<.72;const r=piano.key(x,down),l=piano.key(low,left);if(!down)r.y+=.035;if(!left)l.y+=.03;if(!b.on){r.y+=.02;l.y+=.02;}for(const [side,p]of [['R',r],['L',l]])w.hand(side,p.add(V(0,.02,-.05)),k);piano.show(0,x,down);piano.show(1,low,left);},
  guitar(w,b,time,k=1){const o=scene.guitar,y=w.yaw(),q=q4(UP,y).multiply(q4(V(0,0,1),.30)).multiply(q4(SIDE,-.10)),p=w.at(-.04,w.big?.35:.40,w.big?.33:.30,.03);put(o,p,q);const swing=b.on?Math.cos(b.beat*Math.PI):.4;w.hand('R',o.localToWorld(V(GUITAR.strum,.055*swing,.085)),k);w.hand('L',o.localToWorld(V(GUITAR.neck-.012*(b.note?.n??3),-.02,.055)),k);},
  violin(w,b,time,k=1){const o=scene.violin,y=w.yaw(),q=q4(UP,y-1.16).multiply(q4(SIDE,-Math.PI/2+.20)),p=w.at(.07,w.big?.53:.62,w.big?.50:.44,.05);put(o,p,q);const at=o.localToWorld(V(VIOLIN.bridge+.022,0,.048)),dir=V(1,.10,0).applyQuaternion(q4(UP,y+.41)).normalize(),i=b.i??0,u=b.on&&b.note?ease(b.since/b.note.len,0,1):.5,go=(i%2?1-u:u);
   const frog=at.clone().addScaledVector(dir,-(.10+(b.on?.20*go:.08)));put(scene.bow,frog,new T.Quaternion().setFromUnitVectors(SIDE,dir));w.hand('R',frog.clone().add(V(0,.015,0)),k);w.hand('L',o.localToWorld(V(VIOLIN.neck-.006*(b.note?.n??3),.0,-.012)),k);},
  sing(w,b,time,k=1){const o=scene.mic.getWorldPosition(V());w.hand('R',o.clone().add(V(-.015,-.06,-.03)),k);const up=b.on?.5+.5*Math.sin(b.beat*Math.PI/4):.0;w.hand('L',w.at(.30+.05*up,.32+.30*up,.26+.06*up),k);}};
 // The drum somebody has touched, struck at once; the other stick waits over its own.
 const stick=(w,i,side,p,k)=>{const h=p.clone().add(V((side==='L'?-.04:.04),.085,-.215).applyAxisAngle(UP,w.yaw()));w.hand(side,h,k);put(scene.sticks[i],h,new T.Quaternion().setFromUnitVectors(FORE,p.clone().sub(h).normalize()));};
 function freeDrums(w,b,k){const left=HITS[b.drum][0]>.13,u=b.secs,lift=u<.07?.12*(1-u/.07):.13*ease(u,.09,.4);for(const [i,side]of ['R','L'].entries()){const mine=(side==='L')===left,p=kit.at(mine?b.drum:side==='L'?'hat':'snare');p.y+=mine?lift:.12;stick(w,i,side,p,k);}}
 // ---- a touch on what she plays is a note of one's own: she stops her piece, plays along, and goes on with it afterwards
 const SCALE=[0,2,4,5,7,9,11],FIVE=[0,2,4,7,9,12],nearest=n=>{let best=0,far=99;for(let o=-1;o<2;o++)for(const k of SCALE){const v=k+12*o;if(Math.abs(v-n)<far){far=Math.abs(v-n);best=v;}}return best;};
 function under(id,ray){
  if(id==='drums'){let best=null,far=.21;for(const k of Object.keys(HITS)){const l=ray.distanceToPoint(kit.at(k));if(l<far){far=l;best=k;}}return best&&{key:best,drum:best};}
  if(id==='piano'){const a=piano.key(0,false),along=piano.key(1,false).sub(a),p=meets(ray,a.y-.045);if(!p)return null;p.sub(a).setY(0);const x=p.dot(along);if(Math.abs(x)>.62||p.addScaledVector(along,-x).length()>.17)return null;const n=nearest(Math.max(-8,Math.min(14,5-(x+.02)/.034)));return {key:n,n};}
  if(id==='sing'){const h=d.bones.Head.getWorldPosition(V());return ray.distanceToPoint(h)<.42?{key:'sing',n:FIVE[(jam?.count??0)%5]}:null;}
  const o=scene[id],a=o.localToWorld(V(id==='guitar'?-.16:-.10,0,0)),c=o.localToWorld(V(id==='guitar'?GUITAR.neck+.08:VIOLIN.neck,0,0)),p=V();if(ray.distanceSqToSegment(a,c,null,p)>.035)return null;const u=p.distanceTo(a)/a.distanceTo(c),n=FIVE[Math.min(5,Math.floor(u*6))]+(id==='violin'?12:0);return {key:n,n};}
 function hand(kind,ray){
  if(!active)return false;if(kind==='up'){if(jam)jam.key=null;return true;}
  if(active.id==='karaoke-sing'){const h=d.bones.Head.getWorldPosition(V());h.y-=.2;if(kind!=='tap'||ray.distanceToPoint(h)>.5)return false;if(now0-(active.whoop??-9)>.6){active.whoop=now0;if((active.cheers=(active.cheers??0)+1)<=8)active.score=Math.min(100,active.score+1);note('snare',0,0,.5);}return true;}
  if(kind==='tap'||!active.play||active.remaining<1.8||active.duration-active.remaining<1.6)return false;
  const hit=under(active.play,ray);if(!hit)return false;if(kind==='move'&&jam?.key===hit.key)return true;
  jam={...hit,at:now0,until:now0+2.6,count:(jam?.count??0)+1};if(hit.drum){kit.hit(hit.drum);note(hit.drum,0,0,1);}else note(active.play==='sing'?'voice':active.play,hz(hit.n),active.play==='piano'?.7:.8,1);return true;}
 const TIP={drums:'แตะกลองใบไหนก็ได้ หนูจะตีให้ฟัง!',piano:'แตะหรือลากนิ้วบนคีย์ได้เลย หนูเล่นตามให้!',guitar:'แตะสายกีตาร์ได้เลย หนูจะดีดให้!',violin:'แตะไวโอลินได้เลย หนูจะสีให้ฟัง!',sing:'แตะหนูสิ เดี๋ยวหนูร้องให้ฟัง!',stage:'แตะหนูได้เลย หนูจะกระโดดให้คะแนนพุ่ง!'};
 // A microphone held in the hand, its head towards the mouth.
 function hold(w,i,k=1){const h=w.at(-.13,w.big?.55:.57,w.big?.50:.42,.06),m=w.at(-.02,w.big?.68:.72,w.big?.42:.36,.02),fore=V(0,0,1).applyAxisAngle(UP,w.yaw());w.hand('R',h,k);
  // it goes where the paw really got to, and stands proud of it
  const p=w.paw().addScaledVector(fore,w.big?.075:.05),dir=m.sub(p).normalize();put(scene.mics[i],p.addScaledVector(dir,.045),new T.Quaternion().setFromUnitVectors(UP,dir));}
 // ---- going there
 const names=id=>NEIGHBORS.find(n=>n.id===id)?.name;
 function practise(id,{friend='',manual=true,reason=''}={}){
  const o=INSTRUMENTS[id],P=PLACES_TO_PLAY[id],who=names(friend),piece=pieceOf(s.day);if(!openAt(s,'music')){if(manual)say(`${MUSIC.name}ยังไม่เปิด เปิด ${clock(HOURS.music[0])} ถึง ${clock(HOURS.music[1])} นะ`);return false;}
  const F=PLACES_TO_PLAY[o.with],seat=F.seat??F.anchor;
  return start({id:'music-'+id,byHand:manual,play:id,with:friend?o.with:'',piece:piece.id,name:MUSIC.name,action:`${o.action}${who?'กับ'+who:''}`,anchor:{...P.anchor},look:{x:P.anchor.x+Math.sin(P.yaw??0),z:P.anchor.z+3},mode:'Idle',emotion:'',duration:lessonTime(piece),reason,validate:()=>openAt(s,'music'),
   company:company(friend,{...F.anchor},F.seat?{x:seat.x,z:seat.z,y:seat.y-.10,yaw:0}:{...F.anchor,y:.02,yaw:F.yaw,stands:true},'music'),effects:{joy:o.joy,energy:o.energy,food:-2,social:friend?9:3},complete:()=>practisedNow(s,id,piece,who??''),message:`เล่นเพลง${piece.name}จบแล้ว ♡`},manual);
 }
 function sing(id,{friend='',manual=true,reason=''}={}){
  const song=SONGS.find(o=>o.id===id)??SONGS[0],who=names(friend);if(!openAt(s,'karaoke')){if(manual)say(`${KARAOKE.name}ยังไม่เปิด เปิด ${clock(HOURS.karaoke[0])} ถึง ${clock(HOURS.karaoke[1])} นะ`);return false;}
  const n=points(s);return start({id:'karaoke-sing',byHand:manual,song:song.id,score:n,name:KARAOKE.name,action:`ร้องเพลง${song.name}${who?'กับ'+who:''}`,anchor:{...KARAOKE.anchor},look:{...KARAOKE.look},mode:'Idle',emotion:'',duration:songTime(song),reason,validate:()=>openAt(s,'karaoke'),
   company:company(friend,{...STAGE.friend},{...STAGE.theirs,y:STAGE.y,yaw:-.12,stands:true},'karaoke'),effects:{joy:16,energy:-5,food:-2,social:friend?12:3},complete:()=>sangNow(s,song,n,who??''),message:`ได้ ${n} คะแนน ${cheer(n)}`},manual);
 }
 const withWhom=(name,alone,go)=>menu(name,[{label:alone,run:()=>go('')},...NEIGHBORS.map(n=>({label:'ชวน'+n.name,run:()=>go(n.id)}))]),off=f=>friend=>{if(f(friend)!==false)followTrip();};
 const askPlay=id=>{if(!openAt(s,'music'))return practise(id);withWhom(INSTRUMENTS[id].name,'เล่นคนเดียว',off(friend=>practise(id,{friend})));};
 const askMusic=()=>{if(!openAt(s,'music'))return practise('piano');menu(MUSIC.name,Object.entries(INSTRUMENTS).map(([id,o])=>({label:`${o.icon} ${o.action.replace('ซ้อม','')}`,run:()=>askPlay(id)})));};
 const askKaraoke=()=>{if(!openAt(s,'karaoke'))return sing('');menu('ร้องเพลงอะไรดี',SONGS.map(o=>({label:`${o.emoji} ${o.name}`,run:()=>withWhom(o.name,'ร้องคนเดียว',off(friend=>sing(o.id,{friend})))})));};
 function tapped(a){if(a==='music'){askMusic();return true;}if(a==='karaoke'){askKaraoke();return true;}if(a.startsWith('music-')){askPlay(a.slice(6));return true;}return false;}
 // ---- while it lasts
 function reset(){for(const f of Object.values(rest))f();if(active)scene.teacher.home=[scene.teacher.g.position.x,scene.teacher.g.position.z,scene.teacher.g.rotation.y];scene.baton.visible=false;active=null;jam=null;friendAct=null;walk=[];}
 const wide=()=>innerWidth<innerHeight;
 function begin(task){active=task;jam=null;if(task.byHand)say(TIP[task.play??'stage']);start0.copy(actor.position);yaw=actor.rotation.y;last=-1;lastNote=task.play?{}:'';oops=-9;told='';d.samplePose('Idle',.2);stand=Object.values(d.bones).map(b=>[b,b.position.clone(),b.quaternion.clone()]);d.samplePose('Sit_Test',.65);sit=stand.map(([b])=>[b.position.clone(),b.quaternion.clone()]);d.samplePose('Idle',.2);
  const narrow=wide();if(task.play){const P=PLACES_TO_PLAY[task.play],me=P.seat??P.anchor,F=task.with&&PLACES_TO_PLAY[task.with],o=F?(F.seat??F.anchor):me,x=mix(me.x,o.x,.36),z=mix(me.z,o.z,.25),side=F&&task.play!=='sing'?(x<MUSIC.x?1.7:-1.7):task.play==='piano'?.30:me.x>MUSIC.x+.3?-.35:me.x<MUSIC.x-.3?.45:.25,far=(P.seat?3.8:3.9)+(F?.9:0);   // nearer than this and the clock would stop, as it does for a close look
   view(V(x,P.seat?.88:.66,z+.2),V(x+side*(narrow?F&&P.seat?2.3:1.1:1.6),(narrow?2.9:2.05)+(task.play==='piano'||F?.55:0),z+far*(narrow?1.7:1.1)));walk=[[-.02,1.62],[P.teacher.x-MUSIC.x,P.teacher.z-MUSIC.z0]];}
  else view(V(KARAOKE.x+(task.company?.25:.02),1.22,KARAOKE.z0+.8),V(KARAOKE.x+(narrow?.35:.75),narrow?2.5:2.0,KARAOKE.z0+(narrow?7.6:5.3)));}
 // Down on the stool, and up again when it is over
 function settle(a,to,seated,hop=.12){d.samplePose('Idle',.2);if(seated)stand.forEach(([b,p,q],i)=>{b.position.lerpVectors(p,sit[i][0],a);b.quaternion.slerpQuaternions(q,sit[i][1],a);});actor.position.lerpVectors(start0,to,a);actor.position.y+=hop*Math.sin(Math.PI*a);}
 function teach(task,t,dt,time,b){
  const v=scene.teacher,g=v.g,me=PLACES_TO_PLAY[task.play],who=me.seat??me.anchor;v.legs.forEach(l=>l.rotation.x=0);v.torso.rotation.set(0,0,0);v.blink((time+1)%3.7<.12);v.ears(time,2);
  if(walk.length){const [x,z]=walk[0],dx=x-g.position.x,dz=z-g.position.z,l=Math.hypot(dx,dz);if(l<.03){walk.shift();}else{const u=Math.min(1,dt*.9/l);g.position.x+=dx*u;g.position.z+=dz*u;g.position.y=.02+.016*Math.abs(Math.sin(time*7));g.rotation.y=Math.atan2(dx,dz);v.legs.forEach((o,i)=>o.rotation.x=.5*Math.sin(time*7+i*Math.PI));stretch(v,0,V(),0);stretch(v,1,V(),0);return;}}
  g.position.y=.02;const face=Math.atan2(who.x-MUSIC.x-g.position.x,who.z-MUSIC.z0-g.position.z),side=mix(face,0,.30);g.rotation.y+=wrap(side-g.rotation.y)*Math.min(1,dt*5);g.updateMatrixWorld(true);
  // one hand keeps time, and both clap when it is over
  if(b.on){const u=b.beat%4,p=g.localToWorld(V(-.24+[0,-.10,.10,0][Math.floor(u)]*(1-u%1),.62+.13*Math.abs(Math.cos(u*Math.PI)),.34));stretch(v,0,p);stretch(v,1,g.localToWorld(V(.16,.50,.30)));scene.baton.visible=true;put(scene.baton,p,q4(UP,g.rotation.y).multiply(q4(SIDE,-.7)));v.head.rotation.set(.08*Math.sin(b.beat*Math.PI),.10*Math.sin(time*.6),0);v.speak(told&&t%9<2.2?.5*Math.abs(Math.sin(time*9)):0);}
  else{scene.baton.visible=false;const clap=t>6?.02+.09*Math.abs(Math.sin(time*8)):.12;for(const i of [0,1])stretch(v,i,g.localToWorld(V((i?1:-1)*clap,.56,.34)));v.head.rotation.set(.05,0,.06*Math.sin(time*2));v.speak(t>6?.5*Math.abs(Math.sin(time*7)):0);}
 }
 const LESSON=[['ค่อย ๆ เล่นก่อนนะ ไม่ต้องรีบ','ผิดไม่เป็นไรเลย เล่นต่อได้เลย'],['จังหวะดีขึ้นเยอะเลย','ฟังเสียงตัวเองไปด้วยนะ'],['เพราะมากเลย ลาเต้','เล่นแบบนี้ขึ้นเวทีได้แล้วนะ']];
 // What is heard when a beat or a note begins
 function sounds(b,piece,kind,loud,mine,stage){if(!b.on)return;const beat=Math.floor(b.beat),key=b.round*100+b.i;
  if(kind==='drums'){if(beat!==last){const a=strokes(beat);for(const side of ['L','R'])if(a[side]){kit.hit(a[side]);note(a[side],0,0,loud);}if(a.kick)note('kick',0,0,loud);}return;}
  if(kind==='piano'&&beat!==last&&beat%2===0)note('piano',hz(b.chord-12+(beat%4?7:0)),.5,loud*.55);
  if(key+kind===lastNote[kind]||b.note?.n==null)return;lastNote[kind]=key+kind;let n=b.note.n;
  if(mine&&slip(stage,s.day*31+Math.floor(active.seed??=Math.random()*97),b.round,b.i)){n+=b.i%2?1:-1;oops=b.beat;if(!active.slipped){active.slipped=true;say(INSTRUMENTS[kind].oops);}}
  note(kind==='sing'?'voice':kind,hz(n+(kind==='violin'?12:0)),b.note.len*piece.beat,loud);}
 function lesson(task,friend,dt,time){
  const id=task.play,P=PLACES_TO_PLAY[id],piece=pieceOf(s.day),t=task.duration-task.remaining,left=task.remaining,free=!!jam&&time<jam.until,b=free?{on:true,free:true,beat:jam.count-1+Math.min(1,(time-jam.at)/.16),note:{n:jam.n??null,len:1.6},since:(time-jam.at)/.4,secs:time-jam.at,drum:jam.drum,i:jam.count,bar:0,round:0,chord:0}:playedAt(piece,t),stage=stageFor(practised(s,id)),down=ease(left,0,1.3),a=ease(t,.15,1.2)*down,k=ease(t,.9,1.6)*ease(left,.9,1.5);
  if(P.seat){settle(a,V(P.seat.x,P.seat.y,P.seat.z),true);actor.rotation.set(0,yaw+wrap(P.seat.yaw-yaw)*ease(t,.1,.9),0);}else{settle(0,start0,false);actor.rotation.set(0,yaw+wrap(P.yaw-yaw)*ease(t,.1,.9),0);}
  const beat=b.on?b.beat:0,bob=b.on?Math.abs(Math.sin(beat*Math.PI/2)):0,H=d.bones.Head;if(b.on){actor.position.y+=.012*bob;H.rotation.x+=(id==='drums'?.09:.05)*Math.sin(beat*Math.PI);H.rotation.z+=(id==='violin'?-.10:0)+.07*Math.sin(beat*Math.PI/4);if(!P.seat)actor.rotation.z=.030*Math.sin(beat*Math.PI/2);if(id==='piano'||id==='drums')H.rotation.x+=.05;}
  d.model.updateWorldMatrix(true,true);if(k>0)PLAY[id](she,b,time,k);else rest[id]();
  const wrong=b.on&&b.beat-oops<1.6&&b.beat>=oops;if(free)task.remaining=Math.min(task.duration,task.remaining+dt);else jam=null;
  d.setExpression(free?(id==='sing'&&b.since<1.2?'Sing':'Laugh'):!b.on?(t<LEAD?'Perk':'Cheer'):wrong?(b.beat-oops<.8?'Wide':'Shy'):id==='sing'?(b.note?.n!=null&&b.since<b.note.len*.85?'Sing':'Happy'):b.bar===3?'Cheer':b.bar%2?'Love':'Happy');
  if(!free){sounds(b,piece,id,1,true,stage);if(friend?.here&&task.with)sounds(b,piece,task.with,.5,false,5);last=b.on?Math.floor(b.beat):-1;}teach(task,t,dt,time,free?{...b,on:false}:b);
  if(friend&&task.with)friend.eat(v=>{if(active!==task)return;v.rests??=[v.arm,v.otherArm].map(o=>o.rotation.clone());v.g.updateMatrixWorld(true);PLAY[task.with](them(v),free?playedAt(piece,t):b,time);v.head.rotation.z=.07*Math.sin(b.beat*Math.PI/4);v.speak(task.with==='sing'&&b.on?.6*Math.abs(Math.sin(time*7)):0);friendAct=time;});
  const lines=LESSON[Math.min(2,stage>>1)],line=lines[b.round]??'';if(!free&&b.on&&b.bar===1&&line&&told!==line){told=line;say(`ครูโน้ต: ${line}`);}
  task.detail=friend?.waiting?`รอ${friend.name}อยู่`:free?'เล่นด้วยกันสนุกจัง!':!b.on?(t<LEAD?'เตรียมตัวก่อนนะ':'จบเพลงแล้ว!'):`เพลง${piece.name}${b.round?' รอบสอง':''}`;}
 // On the stage: she sways to the slow ones and jumps to the quick ones
 function onStage(w,at,song,time,who){const b=Math.max(0,at.beat),quick=song.move==='dance'&&at.part!=='intro',part=Math.floor(b/8)%4,hop=quick?.05*Math.abs(Math.sin(b*Math.PI/2)):0,sway=(quick?.055:.05)*Math.sin(b*Math.PI/(quick?1:2)+who),up=quick?(part===1?.92+.05*Math.sin(b*Math.PI):part===3?.62:.40+.16*Math.sin(b*Math.PI/2)):.38+.22*Math.max(0,Math.sin(b*Math.PI/8));return {hop,sway,up,spin:quick&&part===2&&b%8>=4?ease(b%8,4,7.4)*Math.PI*2:0,reach:.34+(quick&&part===3?.10*Math.sin(b*Math.PI/2):0)};}
 function concert(task,friend,dt,time){
  const song=SONGS.find(o=>o.id===task.song),t=task.duration-task.remaining,left=task.remaining,b=sungAt(song,t),a=ease(t,.15,1.0)*ease(left,0,.9),k=ease(t,.7,1.3)*ease(left,.8,1.3),hers=V(STAGE.hers.x,STAGE.y,STAGE.hers.z);
  settle(a,hers,false,.16);const m=onStage(she,b,song,time,0),turn=b.part==='end'?0:m.spin;const whoop=time-(task.whoop??-9),leap=whoop<.7?Math.sin(Math.PI*whoop/.7):0;actor.position.y+=(m.hop+.20*leap)*a;actor.rotation.set(0,yaw+wrap(.10-yaw)*ease(t,.1,.8)+turn,m.sway*a);const H=d.bones.Head;H.rotation.z+=.09*Math.sin(Math.max(0,b.beat)*Math.PI/4)*a;if(b.part==='song'&&song.move==='sway')H.rotation.x-=.05;d.model.updateWorldMatrix(true,true);
  if(k>0){hold(she,0,k);const end=b.part==='end'||leap>.1;she.hand('L',end?she.at(.34,.86+.05*Math.sin(time*8),.20):she.at(m.reach,m.up,.22+.06*Math.sin(b.beat*Math.PI/4)),k);}else rest.mic0();
  const duet=friend?.here,mine=!duet||b.line%2===0||b.line>=song.lines.length-2,voiced=b.part==='song'&&b.note?.n!=null&&b.since<b.note.len*.86;
  d.setExpression(leap>.05?'Cheer':b.part==='intro'?(b.left>1.4?'Perk':'Happy'):b.part==='end'?(task.score>=90?'Cheer':'Laugh'):mine&&voiced?'Sing':song.move==='sway'?'Love':'Happy');
  if(friend)friend.eat(v=>{if(active!==task)return;v.rests??=[v.arm,v.otherArm].map(o=>o.rotation.clone());const w=them(v),n=onStage(w,b,song,time,1.2);v.g.position.y+=n.hop;v.g.rotation.z=n.sway;v.g.updateMatrixWorld(true);hold(w,1);w.hand('L',w.at(.36,b.part==='end'?.95:n.up+.05,.22));const on=b.part==='song'&&(b.line%2===1||b.line>=song.lines.length-2);v.speak(on&&voiced?.75:0);v.head.rotation.z=.08*Math.sin(b.beat*Math.PI/4);friendAct=time;});
  // the machine plays along
  const beat=Math.floor(b.beat);if(b.part==='song'&&beat!==last){const u=beat%8,root=song.notes[b.line%4][0].n??0;if(u===0||u===4||song.move==='dance'&&u===6)note('kick',0,0,.45);if(u===2||u===6)note(song.move==='dance'?'snare':'shake',0,0,.35);note('hat',0,0,.3);if(u%4===0)note('bass',hz(root-12),song.beat*3,.6);if(u%2===1)note('piano',hz(root+(u%4===1?4:7)),.3,.22);}last=beat;
  const key=b.line+':'+b.i;if(b.part==='song'&&key!==lastNote){lastNote=key;if(b.note.n!=null)note('voice',hz(b.note.n+(mine?0:-12)),b.note.len*song.beat,.85);}
  if(b.part==='end'&&!task.shown){task.shown=true;for(const [i,n]of [0,4,7,12].entries())setTimeout(()=>note('piano',hz(n+12),.4,.6),i*120);}
  scene.playing={song,t,score:task.score};host(b,time);
  task.detail=friend?.waiting?`รอ${friend.name}ขึ้นเวทีก่อน`:b.part==='intro'?`เพลง${song.name}`:b.part==='end'?`${task.score} คะแนน ${cheer(task.score)}`:song.lines[b.line];}
 function host(b,time){const v=scene.keeper;v.g.position.set(...[v.home[0],.02,v.home[1]]);v.g.rotation.y=mix(-Math.PI/2,-Math.PI,.38);v.legs.forEach(l=>l.rotation.x=0);v.g.position.y+=.02*Math.abs(Math.sin(b.beat*Math.PI/2));v.torso.rotation.set(0,0,.05*Math.sin(b.beat*Math.PI/2));v.g.updateMatrixWorld(true);const clap=b.part==='intro'?.12:.02+.10*Math.abs(Math.cos(b.beat*Math.PI/2));for(const i of [0,1])stretch(v,i,v.g.localToWorld(V((i?1:-1)*clap,b.part==='end'?.80:.60,.34)));v.head.rotation.set(0,0,.10*Math.sin(b.beat*Math.PI/2));v.blink(time%3.3<.1);v.speak(b.part==='end'?.6*Math.abs(Math.sin(time*8)):.12);}
 const using=()=>now?.play?[now.play,now.with]:now?.id==='karaoke-sing'?['mic0','mic1']:[];
 function update(task,dt,time,friend=null){now0=time;
  const c=d.controls.target;near=Math.hypot(c.x+10.8,c.z-35.6)<13&&d.camera.position.distanceTo(c)<34;now=task&&(task.play||task.id==='karaoke-sing')?task:null;scene.playing=null;
  const held=active&&friend?.here;for(const [id,f]of Object.entries(rest))if(!(held&&(id===active.with||id==='mic1')))f();
  if(!now){if(active)reset();}else if(now.phase==='doing'){if(active!==now)begin(now);if(now.play)lesson(now,friend,dt,time);else concert(now,friend,dt,time);}
  scene.update(s,dt,time,near,scene.playing);}
 // ---- those who come here when she does not
 const steady=t=>{const b=t/.42-4;return b<0||t>38?{on:false,beat:b,i:0,note:null,since:0,bar:0,chord:0}:playedAt({beat:.42,notes:pieceOf(s.day+1).notes,chords:pieceOf(s.day+1).chords},LEAD+(b%64)*.42);};
 const plays=id=>(v,t,day,time)=>{if(t<1.4||using().includes(id))return false;v.g.updateMatrixWorld(true);PLAY[id](them(v),steady(t),time);v.head.rotation.z=.08*Math.sin(t*2);v.torso.rotation.x=.03*Math.sin(t*5);return false;};
 const open=id=>()=>openAt(s,id),seatOf=id=>{const p=PLACES_TO_PLAY[id];return p.seat?{x:p.seat.x,z:p.seat.z,y:p.seat.y-.10,yaw:0}:{...p.anchor,y:.02,yaw:p.yaw};};
 const shops=[
  {id:'music-room',v:scene.teacher,parent:scene.music,open:open('music'),busy:()=>using().includes('drums'),tends:()=>!!active?.play,way:{...PLACES_TO_PLAY.drums.anchor},at:seatOf('drums'),sit:true,seconds:38,hub:[-.02,1.62],guest:plays('drums'),
   jobs:[{kind:'write',at:[-.05,1.62],turn:0},{kind:'wipe',at:[-.02,.62],turn:Math.PI,point:at(-.10,.57,.22)},{kind:'greet',at:[.35,3.30],turn:0},{kind:'write',at:[.55,2.35],turn:.5}]},
  {id:'music-keys',open:open('music'),busy:()=>using().includes('piano'),way:{...PLACES_TO_PLAY.piano.anchor},at:seatOf('piano'),sit:true,seconds:36,guest:plays('piano')},
  {id:'karaoke-stage',v:scene.keeper,parent:scene.karaoke,open:open('karaoke'),busy:()=>now?.id==='karaoke-sing',tends:()=>active?.id==='karaoke-sing',way:{...KARAOKE.anchor},at:{...STAGE.hers,y:STAGE.y,yaw:.1},seconds:34,hub:[1.60,2.80],
   guest(v,t,day,time){if(t<1.3)return false;const w=them(v);v.g.updateMatrixWorld(true);hold(w,0);const b=t*2;v.g.position.y+=.03*Math.abs(Math.sin(b*1.6));w.hand('L',w.at(.36,.55+.28*Math.sin(b*.8),.22));v.speak(t%4<3.2?.4+.4*Math.abs(Math.sin(time*6)):0);v.head.rotation.z=.10*Math.sin(b);return false;},
   jobs:[{kind:'wipe',at:[1.60,2.55],turn:-Math.PI/2,point:kat(1.16,.80,2.42)},{kind:'write',at:[1.60,3.00],turn:-Math.PI/2},{kind:'greet',at:[1.60,2.80],turn:-Math.PI/2}]},
  {id:'karaoke-sofa',open:open('karaoke'),busy:()=>false,way:{...STAGE.sofa.way},at:{...STAGE.sofa.at,y:.31},sit:true,seconds:46,guest(v,t,day,time){if(t<1.3)return false;v.g.updateMatrixWorld(true);const w=them(v),beat=active?.id==='karaoke-sing'?6:4,k=Math.abs(Math.sin(time*beat)),p=w.at(-.14+.05*k,.62,.38);v.g.rotation.y=Math.PI/2+.45;w.hand('R',p);put(scene.shaker,p,q4(UP,v.g.rotation.y).multiply(q4(V(0,0,1),.4*k)));w.hand('L',w.at(.12-.07*k,.60,.38));v.head.rotation.z=.10*Math.sin(time*beat/2);v.speak(active?.id==='karaoke-sing'&&t%5<2?.3:0);return false;}}];
 let checked=-1;
 return {...scene,scene,hand,shops,practise,sing,ask:askMusic,askKaraoke,tapped,update,reset,get active(){return active;},
  auto(){if(!s.autoLife)return false;const n=Math.floor((s.day*1440+s.minute)/45);if(n===checked)return false;checked=n;const song=wantsKaraoke(s);if(song){const friend=someone(s),who=names(friend);return sing(song.id,{friend,manual:false,reason:who?`ชวน${who}ไปร้องคาราโอเกะดีกว่า`:'อยากร้องเพลงดัง ๆ สักเพลง'});}
   const id=wantsMusic(s);if(!id)return false;const friend=someone(s),who=names(friend);return practise(id,{friend,manual:false,reason:who?`ชวน${who}ไปซ้อมดนตรีด้วยกัน`:`อยาก${INSTRUMENTS[id].action}จัง`});},
  leave(a){if(active&&a>.35){for(const f of Object.values(rest))f();scene.baton.visible=false;}}};
}
