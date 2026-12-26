import * as T from 'three';
import {roll} from './surfaces.js?v=look42';
// Fur that has not been cut or brushed for a while: locks laid over her own coat, on the same bones. Newly clipped there are none,
// and she is exactly as she was. `long` lets them grow, `tangle` makes them stand every which way.
const DOWN=new T.Vector3(0,-1,0);
function locks(g,{count,seed,skip,comb,size}){
 const r=roll(seed),P=g.attributes.position,N=g.attributes.normal,I=g.index,ups=g.morphAttributes.position??[],v=[0,1,2].map(()=>new T.Vector3()),areas=[];let all=0;
 const tri=k=>[I.getX(k*3),I.getX(k*3+1),I.getX(k*3+2)];
 for(let k=0;k<I.count/3;k++){const t=tri(k);t.forEach((i,j)=>v[j].fromBufferAttribute(P,i));all+=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).length();areas.push(all);}
 const out={position:[],normal:[],skinIndex:[],skinWeight:[],lock:[],comb:[],wild:[],across:[]},morphs=ups.map(()=>[]),idx=[];let n=0;
 const p=new T.Vector3(),q=new T.Vector3(),nn=new T.Vector3(),mixed=(A,t,b,into)=>{into.set(0,0,0);t.forEach((i,j)=>into.addScaledVector(q.fromBufferAttribute(A,i),b[j]));return into;};
 for(let made=0,tries=0;made<count&&tries<count*6;tries++){
  const want=r()*all;let lo=0,hi=areas.length-1;while(lo<hi){const m=lo+hi>>1;areas[m]<want?lo=m+1:hi=m;}
  const t=tri(lo);let a=r(),b=r();if(a+b>1){a=1-a;b=1-b;}const w=[1-a-b,a,b];mixed(P,t,w,p);mixed(N,t,w,nn).normalize();
  const along=g.attributes.along?t.reduce((k,i,j)=>k+g.attributes.along.getX(i)*w[j],0):0,big=size(p,nn,along);if(skip(p,nn,along)||big<=0)continue;made++;
  const lie=comb(p,nn).addScaledVector(nn,-comb(p,nn).dot(nn));if(lie.lengthSq()<1e-4)lie.set(r()-.5,0,r()-.5);lie.normalize().addScaledVector(nn,.34+.2*r()).normalize();
  const wild=new T.Vector3(r()-.5,r()-.35,r()-.5).normalize().multiplyScalar(.75).addScaledVector(nn,.8).normalize(),side=lie.clone().cross(nn).normalize(),len=big*(.6+.7*r()),fat=big*(.75+.5*r()),shade=.86+.20*r(),bend=r()*2-1;
  for(const [y,x]of [[0,-1],[0,1],[.5,-1],[.5,1],[1,0]]){out.position.push(p.x-nn.x*.004,p.y-nn.y*.004,p.z-nn.z*.004);out.normal.push(nn.x,nn.y,nn.z);out.lock.push(y,x,len,fat);out.comb.push(lie.x,lie.y,lie.z,shade);out.wild.push(wild.x,wild.y,wild.z,bend);out.across.push(side.x,side.y,side.z);
   for(const k of ['skinIndex','skinWeight'])for(let c=0;c<4;c++)out[k].push(g.attributes[k].getComponent(t[0],c));
   ups.forEach((A,m)=>{mixed(A,t,w,q.clone());const u=new T.Vector3();t.forEach((i,j)=>u.addScaledVector(new T.Vector3().fromBufferAttribute(A,i),w[j]));morphs[m].push(u.x,u.y,u.z);});}
  idx.push(n,n+1,n+2,n+1,n+3,n+2,n+2,n+3,n+4);n+=5;}
 const h=new T.BufferGeometry(),four=['skinWeight','lock','comb','wild'];h.setAttribute('skinIndex',new T.Uint16BufferAttribute(out.skinIndex,4));for(const k of ['position','normal','across'])h.setAttribute(k,new T.Float32BufferAttribute(out[k],3));for(const k of four)h.setAttribute(k,new T.Float32BufferAttribute(out[k],4));
 if(morphs.length)h.morphAttributes.position=morphs.map(m=>new T.Float32BufferAttribute(m,3));h.setIndex(idx);return h;
}
export function createFurCoat({model,skeleton,parts,fur,ink,middle}){
 const u={uLong:{value:0},uTangle:{value:0},uBare:{value:9},uInk:{value:ink}},material=new T.MeshStandardMaterial({color:fur,roughness:.95,side:T.DoubleSide});
 material.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader='attribute vec4 lock,comb,wild;attribute vec3 across;uniform float uLong,uTangle,uBare;varying float vSide,vAlongLock,vShade;\n'+s.vertexShader.replace('#include <skinning_vertex>',`{
   float t=lock.x,mess=uTangle*(1.-.55*uLong),len=lock.z*(.012+.075*uLong+.105*mess),wide=lock.w*(.008+.019*uLong+.030*mess)*(1.-pow(t,2.2));
   vec3 way=normalize(mix(comb.xyz,wild.xyz,uTangle*(.62-.22*uLong)));
   transformed+=way*len*t+vec3(0.,-1.,0.)*len*t*t*.45*(1.-.6*uTangle)+across*(lock.y*wide+wild.w*len*t*t*(.18+.75*uTangle));
   if(position.y>uBare||uLong+uTangle<.02)transformed=position;
   vSide=lock.y;vAlongLock=t;vShade=comb.w;}
  #include <skinning_vertex>`);
  s.fragmentShader='uniform vec3 uInk;varying float vSide,vAlongLock,vShade;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vShade*(.95+.09*vAlongLock);')
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);if(dot(normal,vViewPosition)<0.)normal=-normal;vec3 nonPerturbedNormal=normal;')
   .replace('#include <opaque_fragment>','{float turned=abs(dot(normalize(vNormal),normalize(vViewPosition))),line=smoothstep(.55,.95,abs(vSide)+.35*vAlongLock*vAlongLock)*smoothstep(.12,.4,vAlongLock);outgoingLight=mix(outgoingLight,outgoingLight*uInk/vec3(.62,.62,.62),line*mix(.75,.22,smoothstep(.15,.6,turned)));}\n#include <opaque_fragment>');};
 material.customProgramCacheKey=()=>'fur-coat-3';
 const front=p=>p.z-middle.z>.14&&p.y-middle.y<.175,worn=[];
 const add=(name,part,options)=>{const m=new T.SkinnedMesh(locks(part.geometry,options),material);m.name='Fur_'+name;m.frustumCulled=false;m.visible=false;m.raycast=()=>{};m.receiveShadow=true;model.add(m);m.bind(skeleton,new T.Matrix4());if(part.morphTargetInfluences)m.morphTargetInfluences=part.morphTargetInfluences;worn.push(m);};
 // on her head it falls from the crown, forward over the brow, and leaves her face alone
 add('head',parts.head,{count:560,seed:71,skip:(p,nn)=>front(p)||nn.y<-.45,comb:p=>new T.Vector3((p.x-middle.x)*1.2,-.55,(p.z-middle.z)*1.4),size:p=>p.y-middle.y>.27?1.45:p.y-middle.y>.1?1:.85});
 for(const [n,seed]of [['ear_left',5],['ear_right',9]])add(n,parts[n],{count:420,seed,skip:(p,nn,k)=>k<.16,comb:()=>DOWN.clone(),size:(p,nn,k)=>.6+.75*k});
 return {set({long=0,tangle=0,bare=false}){u.uLong.value=long;u.uTangle.value=tangle;u.uBare.value=bare?middle.y+.10:9;const on=long+tangle>.02;for(const m of worn)m.visible=on;},meshes:worn};
}
