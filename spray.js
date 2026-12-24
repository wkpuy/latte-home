import * as T from 'three';
// Small things thrown through the air: each knows where it left, how fast and when, and is gone when it has fallen or burnt out.
export function createSpray(parent,{count=60,size=.013,color='#bfe3f0',gravity=9.2,life=2,glow=false,drag=0,tail=1}={}){
 // `tail`: how many times each is drawn, one behind the other along its way, as a spark draws a line
 const material=glow?new T.MeshBasicMaterial({color:'#ffffff',transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}):new T.MeshStandardMaterial({color,roughness:.04,transparent:true,opacity:.5,depthWrite:false,emissive:'#cfeef0',emissiveIntensity:.2});
 const o=new T.InstancedMesh(new T.SphereGeometry(size,tail>1?5:7,tail>1?4:6),material,count*tail);o.frustumCulled=false;o.castShadow=false;o.raycast=()=>{};parent.add(o);
 const list=Array.from({length:count},()=>({age:99,life,p:new T.Vector3(),v:new T.Vector3(),low:-9})),M=new T.Matrix4(),Q=new T.Quaternion(),S=new T.Vector3(),P=new T.Vector3(),UP=new T.Vector3(0,1,0),W=new T.Vector3(),C=new T.Color(color);let next=0,busy=true;
 if(glow)for(let i=0;i<count*tail;i++)o.setColorAt(i,C);
 function one(p,v,{low=-9,last=life,tint}={}){const e=list[next=(next+1)%count];e.age=0;e.low=low;e.life=last;e.p.copy(p);e.v.copy(v);if(glow&&tint){for(let k=0;k<tail;k++)o.setColorAt(next*tail+k,C.set(tint).multiplyScalar(1-k/tail*.8));o.instanceColor.needsUpdate=true;}busy=true;}
 const way=new T.Vector3();
 // `n` of them from one place: how far out they go, and how high
 function toss(p,n,out,up,low){for(let i=0;i<n;i++){const a=Math.random()*6.283,k=.4+Math.random()*.8;one(p,way.set(Math.cos(a)*out*k,up*(.5+Math.random()*.7),Math.sin(a)*out*k),{low});}}
 function update(dt){o.visible=busy;if(!busy)return;busy=false;list.forEach((e,n)=>{e.age+=dt;for(let k=0;k<tail;k++){const i=n*tail+k,t=e.age-k*.055,far=drag?(1-Math.exp(-drag*t))/drag:t,y=e.p.y+e.v.y*far-gravity/2*t*t,on=t>=0&&e.age<e.life&&y>e.low;if(on)busy=true;// water is drawn out along its way, and no two drops are of a size
   if(!glow&&on){W.set(e.v.x,e.v.y-gravity*t,e.v.z);const fast=W.length(),w=(.5+(n*37%10)*.075)*(1.15-.25*t);Q.setFromUnitVectors(UP,W.divideScalar(fast||1));S.set(w,w*(1+Math.min(1.9,fast*.42)),w);}else S.setScalar(on?Math.min(1,(1-e.age/e.life)*(tail>1?1.8:1))*(1-k/tail*.6):0);
   o.setMatrixAt(i,M.compose(P.set(e.p.x+e.v.x*far,y,e.p.z+e.v.z*far),Q,S));}});o.instanceMatrix.needsUpdate=true;}
 return {one,toss,update};
}
