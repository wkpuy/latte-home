import * as T from 'three';
// Where a finger has pointed: a small ring on the ground that breathes until she has got there. And where a touch meets the ground.
export function createSpot(parent){
 const o=new T.Mesh(new T.RingGeometry(.15,.22,36).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.78,depthWrite:false}));o.visible=false;o.raycast=()=>{};o.renderOrder=3;parent.add(o);
 return {show(x,y,z){o.visible=true;o.position.set(x,y,z);},hide(){o.visible=false;},update(time){if(o.visible)o.scale.setScalar(1+.12*Math.sin(time*7));}};}
export function meets(ray,y=0){const k=(y-ray.origin.y)/ray.direction.y;return k>0&&k<400?ray.origin.clone().addScaledVector(ray.direction,k):null;}
