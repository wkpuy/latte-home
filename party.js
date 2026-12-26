import {nameOf} from './barbecue-state.js?v=look43';
import {findPath} from './house-layout.js?v=look43';
// Several friends at once, each of them walking over on their own feet: the two from town and those who live behind her.
// Whoever holds the party says where each is to stand, where to sit, and what their hands do.
export function createParty(town,hood,{free}={}){
 let folk=[];const of=id=>hood.has(id)?hood:town,where=id=>hood.has(id)?hood.position(id):town.neighborPosition(id);
 function call(ids,spots,from){end();folk=ids.map((id,i)=>{free?.(id);let far=0,p=where(id);const way=p?findPath(p,spots[i])??[]:[];for(const q of way){far+=Math.hypot(q.x-p.x,q.z-p.z);p=q;}const ok=of(id).invite(id,spots[i],900,Math.max(6,Math.min(far/1.9,from??40)));return {id,name:nameOf(id),spot:spots[i],k:0,here:false,ok,v:null,pose:null,how:null};}).filter(f=>f.ok);return folk;}
 // Somewhere else, a few steps on.
 function send(i,spot){const f=folk[i];if(!f||f.spot===spot)return;let p=where(f.id);of(f.id).guest(f.id,null);f.spot=spot;f.k=0;f.here=false;of(f.id).invite(f.id,spot,900,p?Math.max(1.6,Math.hypot(p.x-spot.x,p.z-spot.z)/1.6):2);}
 // `how(f,i)`: {at,sit,turn,talk,wave,face,pose(v)}; `down` whether they are to be in their places or on their feet.
 function update(dt,how,down=true){folk.forEach((f,i)=>{const o=of(f.id);f.here=o.settled(f.id);f.k=Math.max(0,Math.min(1,f.k+(f.here&&down?dt*1.1:-dt*1.4)));const h=how(f,i)??{};o.guest(f.id,{k:h.at||h.face?f.k:0,at:h.at,face:h.face,sit:h.sit?f.k:0,talk:h.talk,wave:h.wave??0,turn:h.turn??0,then(v,here){f.v=v;v.rests??=[v.arm,v.otherArm].map(a=>a.rotation.clone());v.arm.scale.set(1,1,1);v.otherArm.scale.set(1,1,1);if(here)h.pose?.(v,f.k);}});});}
 function end(){for(const f of folk){const o=of(f.id);if(f.v)for(const a of [f.v.arm,f.v.otherArm])a.scale.set(1,1,1);o.guest(f.id,null);o.dismiss(f.id);}folk=[];}
 return {call,send,update,end,get folk(){return folk;},get size(){return folk.length;}};
}
