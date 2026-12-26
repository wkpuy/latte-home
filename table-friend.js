import {FRIEND_PREFS} from './living-state.js?v=look42';
import {findPath} from './house-layout.js?v=look42';
import {TABLE_TALK} from './eatery-state.js?v=look42';
// Going out to eat with somebody. The friend sets out when she does, sits down beside her, and gets up again when she does.
// A task says so with `company`: {id, spot: where they walk to, at: where they sit, talk: which place it is}.
const PATIENCE=45,SPEED=1.7;
export function setupTableFriend(town,{say,free}){
 let now=null;
 function end(){if(!now)return;for(const a of now.v?[now.v.arm,now.v.otherArm]:[])a.scale.set(1,1,1);town.guest(now.id,null);town.dismiss(now.id);now=null;}
 function update(task,dt,time,actor){
  const c=task?.company;if(now&&(now.task!==task||!c))end();if(!c)return null;const name=FRIEND_PREFS[c.id].name;
  if(!now){const path=findPath({x:actor.position.x,z:actor.position.z},task.anchor)??[];let far=0,from=actor.position;for(const p of path){far+=Math.hypot(p.x-from.x,p.z-from.z);from=p;}free?.(c.id);
   now={task,id:c.id,k:0,wait:0,act:null,lost:!town.invite(c.id,c.spot,600,Math.max(4,far/SPEED))};}
  if(now.lost)return null;if(task.phase!=='doing'){if(task.phase==='exiting'){now.k=Math.max(0,now.k-dt*1.6);seat(c);}return null;}
  const here=town.settled(c.id),t=task.duration-task.remaining;
  // she holds the menu until they are there; after a while she orders without them
  if(!here&&now.k===0&&t>1.3){now.wait+=dt;if(now.wait>PATIENCE){say(`${name}คงติดธุระ เรากินก่อนนะ`);end();now={task,id:c.id,lost:true};return null;}task.remaining=task.duration-1.3;}
  if(here)now.k=Math.min(1,now.k+dt*1.1)*(task.remaining<1.3?Math.max(0,task.remaining/1.3):1);
  if(now.k===1&&!now.said&&t>12){now.said=t;say(`${name}: ${TABLE_TALK[c.id]?.[c.talk]??'อร่อยจังเลย'}`);}
  now.act=null;seat(c,t);
  return {id:c.id,name,here:now.k>.6,waiting:!here&&now.k===0,eat:f=>{now.act=f;}};
 }
 function seat(c,t=0){const mine=now;town.guest(c.id,{k:mine.k,at:c.at,sit:c.at.stands?0:mine.k,talk:mine.said&&t-mine.said<4&&mine.k>.5,wave:0,turn:mine.said&&t-mine.said<4?c.turn??-.5:0,
  then(v,here){mine.v=v;if(!here){v.arm.scale.set(1,1,1);v.otherArm.scale.set(1,1,1);}else mine.act?.(v);}});}
 return {update,reset:end};
}
