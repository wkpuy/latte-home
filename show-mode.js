import * as T from 'three';
// Left running on a tablet: the whole screen is hers, and the camera wanders round her by itself.
// Each shot is how far away, how high (the angle from straight above) and for how long. Her face is what one wants to see,
// so it comes round twice, and the shots of her come in close (the owner, 2026-12-24).
export const SHOTS=[
 {id:'near',distance:4.4,polar:1.18,seconds:24,front:true},
 {id:'face',distance:2.75,polar:1.3,seconds:20,face:true,front:true},
 {id:'room',distance:8,polar:.95,seconds:20},
 {id:'sky',distance:13,polar:1.46,seconds:18,lift:2.1,open:true},
 {id:'smile',distance:2.95,polar:1.22,seconds:18,face:true,front:true},
 {id:'side',distance:5,polar:1.1,seconds:22,front:true},
 {id:'wide',distance:23,polar:.8,seconds:15,wide:true}
];
// A screen held upright shows less from side to side, so the camera stands further off; for a shot of her, only a little.
export const stepBack=(shot,aspect)=>Math.min(shot.front?1.35:1.7,Math.max(1,1.25/aspect));
export function shotAt(time,shots=SHOTS){const all=shots.reduce((n,s)=>n+s.seconds,0);let t=((time%all)+all)%all;for(const s of shots){if(t<s.seconds)return s;t-=s.seconds;}return shots[0];}
export const turn=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
// What she is doing on the floor is looked at from a little higher, with the floor in the picture.
// Up close it swings from one side of her face to the other; a full circle there is half a minute of the back of her head.
export const swing=(time,shot)=>shot.face?0:Math.sin(time*.21)*.95;
// The house has its walls at the back, so the sky is looked at from the garden, over the open side of it.
export const garden=time=>Math.sin(time*.05)*.6;
const TURN=.09,HANDS_OFF=20;   // radians a second, for the shots that do go all the way round; seconds after a touch before the camera is its own again

export function setupShowMode(d,actor,view,{started=()=>{},center=()=>({x:0,z:1.15}),floor=()=>false,riding=()=>false,dreaming=()=>false}={}){
 const stage=document.getElementById('stage'),bubble=document.getElementById('bubble'),canvas=d.renderer.domElement;
 const button=document.getElementById('start-show');
 let on=false,time=0,touched=0,held=false,checkIn=0,polar=1.1,side=0,sway=0,follow=1.6,lock=null,wantFull=false,solid=[],solidIn=0;
 const at=new T.Vector3(),way=new T.Vector3(),ball=new T.Spherical(),ray=new T.Raycaster();
 async function stayAwake(){if(!on||lock||document.hidden||!navigator.wakeLock)return;try{const got=await navigator.wakeLock.request('screen');if(!on){got.release();return;}lock=got;got.addEventListener('release',()=>{if(lock===got)lock=null;});}catch{/* low battery, or a page not served over https: the tablet's own setting decides */}}
 function start(full=true){if(on)return;on=true;time=0;touched=-HANDS_OFF;held=false;checkIn=0;solidIn=0;wantFull=!full;document.body.classList.add('showing');bubble.classList.add('in-show');view.enter(full);started();stayAwake();}
 view.onLeave(()=>{if(!on)return;on=false;document.body.classList.remove('showing');bubble.classList.remove('in-show');lock?.release();lock=null;});
 button.onclick=()=>start();document.addEventListener('visibilitychange',stayAwake);
 canvas.addEventListener('pointerdown',()=>{held=true;});for(const e of ['pointerup','pointercancel'])window.addEventListener(e,()=>{if(held)touched=time;held=false;});
 canvas.addEventListener('wheel',()=>touched=time,{passive:true});
 // Opened by its link, a page may not fill the screen until somebody touches it.
 canvas.addEventListener('click',()=>{if(on&&wantFull){wantFull=false;view.fill();}});
 function gather(){solid=[];const size=new T.Vector3();d.scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.material?.transparent)return;for(let q=o;q;q=q.parent)if(q===actor)return;o.geometry.boundingSphere??o.geometry.computeBoundingSphere();o.getWorldScale(size);if(o.geometry.boundingSphere.radius*Math.max(size.x,size.y,size.z)>.3)solid.push(o);});}
 const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
 function clear(theta,phi,distance){way.setFromSphericalCoords(1,phi,theta);ray.set(at,way);ray.near=.3;ray.far=distance;return !ray.intersectObjects(solid,false).some(h=>shown(h.object));}
 function update(dt){
  if(!on||dt<=0)return;time+=dt;if(held||time-touched<HANDS_OFF)return;
  const now=shotAt(time),aboard=riding(),level=aboard==='level',dream=!now.wide&&!now.open&&dreaming(),down=!now.wide&&!now.open&&floor(),shot=dream?{...now,face:false,front:true,distance:Math.max(4.4,Math.min(now.distance,6)),polar:1.14,lift:.82}:aboard?{...now,face:false,wide:false,open:false,front:true,distance:Math.max(4.6,Math.min(now.distance,6.4)),polar:level?1.27:1.0,lift:level?.5:.35}:down?{...now,face:false,front:true,distance:Math.max(4.7,Math.min(now.distance,6)),polar:1.02,lift:.42}:now,middle=center(),target=d.controls.target,aspect=stage.clientWidth/stage.clientHeight,distance=shot.distance*(shot.wide?1.1:1)*stepBack(shot,aspect),far=Math.min(27,distance);
  at.set(shot.wide?middle.x:actor.position.x,shot.wide?.2:actor.position.y+(shot.lift??(shot.face?.92:.75)),shot.wide?middle.z:actor.position.z);
  // She has gone a long way in a moment: the camera with her, and not across the land between.
  if(target.distanceTo(at)>60){const by=at.clone().sub(target);target.add(by);d.camera.position.add(by);solidIn=checkIn=0;}
  ball.setFromVector3(d.camera.position.clone().sub(target));
  if((solidIn-=dt)<=0){gather();solidIn=8;}
  if((checkIn-=dt)<=0){checkIn=.4;const facing=actor.rotation.y;
   sway=aboard?.7+.25*Math.sin(time*.21):swing(time,shot);side=aboard?0:shot.front?[0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9].find(a=>clear(facing+a+sway,shot.polar,far))??0:0;
   polar=shot.polar;const theta=shot.open?garden(time):shot.front?facing+side+sway:ball.theta+.12;while(polar>(level?1.05:.4)&&!clear(theta,polar,far))polar-=.12;}
  const ease=k=>1-Math.exp(-dt*k);
  // Up close she would walk out of the picture before a slow camera had noticed.
  follow+=((riding()?16:shot.face?4.5:1.6)-follow)*ease(riding()?4:.8);target.lerp(at,ease(follow));ball.radius+=(far-ball.radius)*ease(.55);ball.phi+=(polar-ball.phi)*ease(.9);
  ball.theta+=aboard?turn(ball.theta,actor.rotation.y+sway)*ease(3):shot.open?turn(ball.theta,garden(time))*ease(.55):shot.front?turn(ball.theta,actor.rotation.y+side+swing(time,shot))*ease(.55):TURN*dt;
  d.camera.position.setFromSpherical(ball).add(target);
 }
 return {start,update,get on(){return on;},get wide(){return on&&!!shotAt(time).wide;}};
}
