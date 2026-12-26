import * as T from 'three';
import {BREEDS,buildOf,kindOf} from './dog-breeds.js?v=look40';
import {roll,noiseAt} from './surfaces.js?v=look40';
// A dog on four legs: one skin over its bones, grown out of soft rounded shapes that run into each other, with the coat of its
// breed laid over it lock by lock. It looks along +z, stands on y=0, and its left is +x.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=c=>new T.Color(c),clamp=T.MathUtils.clamp,ease=T.MathUtils.smoothstep;
// ---- the shapes. Each belongs to a bone, or runs from one bone to the next.
const cone=(a,b,ra,rb,A,B=A,k=.03,tag='')=>({a,b,ra,rb,A,B,k,tag,ab:b.clone().sub(a),l2:Math.max(1e-9,a.distanceToSquared(b))});
const ball=(c,r,A,k=.03,tag='')=>({c,r:Array.isArray(r)?V(...r):V(r,r,r),A,B:A,k,tag});
const at={h:0};
function reach(s,x,y,z){
 if(s.c){const px=(x-s.c.x)/s.r.x,py=(y-s.c.y)/s.r.y,pz=(z-s.c.z)/s.r.z,k0=Math.sqrt(px*px+py*py+pz*pz),qx=px/s.r.x,qy=py/s.r.y,qz=pz/s.r.z,k1=Math.sqrt(qx*qx+qy*qy+qz*qz);at.h=0;return k1<1e-6?-Math.min(s.r.x,s.r.y,s.r.z):k0*(k0-1)/k1;}
 const dx=x-s.a.x,dy=y-s.a.y,dz=z-s.a.z,h=clamp((dx*s.ab.x+dy*s.ab.y+dz*s.ab.z)/s.l2,0,1);at.h=h;const ex=dx-s.ab.x*h,ey=(dy-s.ab.y*h)/(s.flat??1),ez=dz-s.ab.z*h;return Math.sqrt(ex*ex+ey*ey+ez*ez)-(s.ra+(s.rb-s.ra)*h);}
function field(list,x,y,z){let d=9;for(const s of list){const e=reach(s,x,y,z),k=s.k;if(d>8)d=e;else{const h=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-h*h*k*.25;}}return d;}
// One point for each cell the surface goes through, drawn to where it goes: smooth, and even all over.
function skinOver(list,step){
 const lo=V(9,9,9),hi=V(-9,-9,-9);for(const s of list){const r=s.c?Math.max(s.r.x,s.r.y,s.r.z):Math.max(s.ra,s.rb);for(const p of s.c?[s.c]:[s.a,s.b]){lo.min(p.clone().addScalar(-r));hi.max(p.clone().addScalar(r));}}
 lo.addScalar(-step*2.5);hi.addScalar(step*2.5);const nx=Math.ceil((hi.x-lo.x)/step)+1,ny=Math.ceil((hi.y-lo.y)/step)+1,nz=Math.ceil((hi.z-lo.z)/step)+1,D=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)D[id(i,j,k)]=field(list,lo.x+i*step,lo.y+j*step,lo.z+k*step);
 const cell=new Int32Array(nx*ny*nz).fill(-1),pos=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],c=new Float32Array(8);let n=0;
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let q=0;q<8;q++){c[q]=D[id(i+(q&1),j+(q>>1&1),k+(q>>2&1))];if(c[q]<0)m++;}if(!m||m===8)continue;
  let x=0,y=0,z=0,w=0;for(const [a,b]of E){if(c[a]<0===c[b]<0)continue;const t=c[a]/(c[a]-c[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2&1)+((b>>2&1)-(a>>2&1))*t;w++;}
  cell[id(i,j,k)]=n++;pos.push(lo.x+(i+x/w)*step,lo.y+(j+y/w)*step,lo.z+(k+z/w)*step);}
 const ix=[],quad=(a,b,c2,d,flip)=>{if(a<0||b<0||c2<0||d<0)return;flip?ix.push(a,c2,b,b,c2,d):ix.push(a,b,c2,b,d,c2);};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=D[id(i,j,k)]<0;
  if(o!==D[id(i+1,j,k)]<0)quad(cell[id(i,j-1,k-1)],cell[id(i,j,k-1)],cell[id(i,j-1,k)],cell[id(i,j,k)],!o);
  if(o!==D[id(i,j+1,k)]<0)quad(cell[id(i-1,j,k-1)],cell[id(i,j,k-1)],cell[id(i-1,j,k)],cell[id(i,j,k)],o);
  if(o!==D[id(i,j,k+1)]<0)quad(cell[id(i-1,j-1,k)],cell[id(i,j-1,k)],cell[id(i-1,j,k)],cell[id(i,j,k)],!o);}
 return {pos,ix};}
const NAMES=['pelvis','spine','chest','neck','head','earL','earL2','earR','earR2','tail0','tail1','tail2','tail3','armL','foreL','handL','armR','foreR','handR','thighL','shankL','hockL','footL','thighR','shankR','hockR','footR'];
// ---- fur. Close to the skin it is drawn as so many thin skins, one above the other, with holes between the hairs; where it is long,
// locks are laid over that, each a strip with the hairs cut out of it. Further away fewer skins are enough.
const HAIR=`varying vec3 vRoot;varying float vUp,vFur;
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}`;
const skins=new Map();
function skinMat(){if(!skins.has('skin')){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 fur;varying float vFur;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFur=fur.w;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFur;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(1.,.60,smoothstep(.0,.012,vFur));');};m.customProgramCacheKey=()=>'dog-skin';skins.set('skin',m);}return skins.get('skin');}
function furMat(){if(!skins.has('fur')){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.FrontSide});m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 fur;attribute float shell;varying vec3 vRoot;varying float vUp,vFur;').replace('#include <begin_vertex>',`#include <begin_vertex>
   vRoot=position;vUp=shell;vFur=fur.w;{float lay=shell*shell*.82;transformed+=(normalize(normal)*shell*(1.-.42*shell)+fur.xyz*lay)*fur.w;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+HAIR).replace('#include <color_fragment>',`#include <color_fragment>
   {if(vFur<.0006)discard;float dens=mix(560.,330.,smoothstep(.004,.03,vFur));vec3 p=vRoot*dens;float w=max(max(length(dFdx(p)),length(dFdy(p))),.001);p*=exp2(-max(0.,ceil(log2(w*.9))));
   vec3 c=floor(p),q=fract(p)-.5;float r=h31(c),d=length(q-(vec3(h31(c+7.),h31(c+13.),h31(c+29.))-.5)*.35);if(vUp>.32+.68*r||d>mix(.74,.20,vUp))discard;
   float lump=h31(floor(vRoot*dens*.16));diffuseColor.rgb*=mix(.62,1.10,vUp)*(.86+.24*r)*(.95+.10*lump);}`);};m.customProgramCacheKey=()=>'dog-fur';skins.set('fur',m);}return skins.get('fur');}
function lockMat(){if(!skins.has('lock')){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.70,side:T.DoubleSide});m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 lock;varying vec3 vLock;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLock=lock;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLock;float h21(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}').replace('#include <color_fragment>',`#include <color_fragment>
   {float n=7.,x=(vLock.x*.5+.5)*n,k=floor(x),r=h21(vec2(k,floor(vLock.z*997.))),u=abs(fract(x)-.5)*2.,edge=1.-abs(vLock.x)*.38;if(vLock.y>(.50+.50*r)*edge||u>mix(1.05,.25,vLock.y*vLock.y))discard;diffuseColor.rgb*=.84+.30*r;}`)
   // light falls on hair the same from either side
   .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal*=faceDirection;\n#endif');};m.customProgramCacheKey=()=>'dog-lock';skins.set('lock',m);}return skins.get('lock');}
const plainMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});
const wet=new T.MeshStandardMaterial({vertexColors:true,roughness:.13}),tongueMat=new T.MeshStandardMaterial({color:'#e58a8f',roughness:.45});
function gather(list){const pos=[],nor=[],col=[],ix=[];for(const [g,m,c]of list){const p=g.attributes.position,n=g.attributes.normal,o=pos.length/3,v=V(),q=new T.Matrix3().getNormalMatrix(m);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(q).normalize();nor.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b);}for(let i=0;i<g.index.count;i++)ix.push(g.index.getX(i)+o);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);return g;}
const placed=(x,y,z,sx=1,sy=sx,sz=sx,e)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(e??new T.Euler()),V(sx,sy,sz));
// ---- `grown` 0–1, `old` 0–1 (grey about the muzzle), `length` 0–1.4 how long since the coat was cut, `fine` how many locks
export function createDog(id,{grown=1,old=0,length=1,fine=1,seed=7}={}){
 const kind=kindOf(id),{breed,colour,style}=kind,paint=BREEDS[breed].colours[colour],b=buildOf(breed,grown),{L,H,s}=b,r=roll(seed*37+11),long=style==='long'||style==='fluffy';
 // ---- the bones, as it stands with its legs straight under it
 const bone={},g=new T.Group(),joint=(name,parent,p)=>{const o=bone[name]=new T.Bone();o.name=name;o.position.copy(p);parent.add(o);return o;},where={};
 const legTop=b.hind[0]+b.hind[1]+b.hind[2]+b.paw*.55,armTop=b.fore[0]+b.fore[1]+b.paw*.55;
 joint('pelvis',g,V(0,H,-L/2));joint('spine',bone.pelvis,V(0,0,L/2));joint('chest',bone.spine,V(0,0,L/2));
 const [nl,na,nr]=b.neck,neckAt=V(0,b.chest[1]*.30,b.chest[1]*.55);joint('neck',bone.chest,neckAt);joint('head',bone.neck,V(0,Math.sin(na)*nl,Math.cos(na)*nl));
 for(const [S,x]of [['L',1],['R',-1]]){const e=b.ear;joint('ear'+S,bone.head,V(x*e.at[0],e.at[1],e.at[2]));joint(`ear${S}2`,bone['ear'+S],V(0,e.kind==='prick'?e.l*.5:-e.l*.42,0));
  joint('arm'+S,bone.chest,V(x*b.apart,armTop-H,b.chest[1]*.10));joint('fore'+S,bone['arm'+S],V(0,-b.fore[0],0));joint('hand'+S,bone['fore'+S],V(0,-b.fore[1],0));
  joint('thigh'+S,bone.pelvis,V(x*b.apart*1.02,legTop-H,0));joint('shank'+S,bone['thigh'+S],V(0,-b.hind[0],0));joint('hock'+S,bone['shank'+S],V(0,-b.hind[1],0));joint('foot'+S,bone['hock'+S],V(0,-b.hind[2],0));}
 const tl=b.tail.l/4,tailAt=V(0,b.hip[1]*.42,-b.hip[1]*.72);joint('tail0',bone.pelvis,tailAt);for(let i=1;i<4;i++)joint('tail'+i,bone['tail'+(i-1)],V(0,0,-tl));
 g.updateMatrixWorld(true);for(const n of NAMES)where[n]=bone[n].getWorldPosition(V());
 // ---- what lies round them
 const w=where,P=(o,x=0,y=0,z=0)=>o.clone().add(V(x,y,z)),shapes=[],[cw,ch]=b.chest,[ww,wh]=b.waist,[hw,hh]=b.hip,soft=.05*s;
 const tube=(a,c,ra,rb,A,B,k,tag,flat=1)=>{const o=cone(a,c,ra,rb,A,B,k,tag);o.flat=flat;shapes.push(o);return o;};
 shapes.push(ball(P(w.chest,0,-ch*.12,0),[cw,ch,ch*1.12],'chest',soft,'body'),ball(P(w.chest,0,-ch*.22,ch*.52),[cw*.74,ch*.74,ch*.66],'chest',soft,'bib'));
 tube(P(w.spine,0,-wh*.06,-L*.10),P(w.chest,0,-ch*.10,-L*.06),ww*1.03,cw*.97,'spine','chest',soft*1.5,'body',wh/ww);tube(P(w.pelvis,0,-hh*.02,0),P(w.spine,0,-wh*.02,L*.10),hw*.97,ww*1.03,'pelvis','spine',soft*1.5,'body',wh/ww);
 shapes.push(ball(P(w.pelvis,0,-hh*.04,-hh*.12),[hw,hh,hh*1.02],'pelvis',soft,'body'));
 tube(P(w.neck,0,-nr*.35,-nr*.25),P(w.head,0,-b.skull[1]*.28,-b.skull[2]*.30),nr*1.12,nr*.94,'neck','head',soft*.9,'neck');
 for(const [S,x]of [['L',1],['R',-1]]){const [l0,l1]=b.limb,a=w['arm'+S],f=w['fore'+S],t=w['thigh'+S],k=w['shank'+S],h=w['hock'+S],end=V(a.x,b.paw*.55,a.z),toe=V(t.x,b.paw*.55,t.z);
  shapes.push(ball(P(a,-x*l0*.15,l0*.15,0),[l0*1.15,l0*1.75,l0*1.55],'arm'+S,.022*s,'arm'));tube(P(a),P(f),l0*1.05,l0*.86,'arm'+S,'arm'+S,.018*s,'arm');tube(P(f),end,l0*.86,l1*1.02,'fore'+S,'fore'+S,.012*s,'foot');shapes.push(ball(P(end,0,-b.paw*.02,b.paw*.36),[b.paw*.96,b.paw*.62,b.paw*1.26],'hand'+S,.012*s,'paw'));
  shapes.push(ball(P(t,-x*l0*.10,-l0*.15,l0*.1),[l0*1.25,l0*2.0,l0*2.0],'thigh'+S,.026*s,'arm'));tube(P(t),P(k),l0*1.35,l0*.94,'thigh'+S,'thigh'+S,.02*s,'arm');tube(P(k),P(h),l0*.92,l1*.90,'shank'+S,'shank'+S,.012*s,'foot');tube(P(h),toe,l1*.92,l1*.96,'hock'+S,'hock'+S,.010*s,'foot');shapes.push(ball(P(toe,0,-b.paw*.02,b.paw*.36),[b.paw*.94,b.paw*.60,b.paw*1.24],'foot'+S,.012*s,'paw'));}
 for(let i=0;i<4;i++){const a=w['tail'+i],k0=1-i*.17,k1=1-(i+1)*.17;tube(a.clone(),P(a,0,0,-tl),b.tail.r*k0,b.tail.r*k1,'tail'+i,'tail'+i,.014*s,'tail');}
 // the head: skull, brows, cheeks, the bridge of the nose and the lips
 const [sw,sh,sl]=b.skull,[ml,mw,mt]=b.muzzle,hd=w.head,m0=P(hd,0,-b.drop-mw*.02,sl*.52),m1=P(hd,0,-b.drop-mw*.30,sl*.52+ml),soft2=.026*b.head*s,kh=s*b.head;
 shapes.push(ball(P(hd,0,0,-sl*.04),[sw,sh,sl],'head',soft2,'head'));
 for(const x of [-1,1])shapes.push(ball(P(hd,x*sw*.50,-sh*.36,sl*.30),[sw*.50,sh*.50,sl*.52],'head',soft2,'cheek'),ball(P(hd,x*b.eye[0]*.86,b.eye[1]+b.eye[3]*1.35,b.eye[2]*.80),[b.eye[3]*1.35,b.eye[3]*.85,b.eye[3]*1.1],'head',.012*kh,'brow'),
  // the lips hang a little at the sides of the muzzle
  ball(P(m0,x*mw*.42,-mw*.28,ml*.42),[mw*.52,mw*.62,ml*.52],'head',.014*kh,'muzzle'),ball(P(m1,x*mt*.40,-mt*.16,-mt*.50),[mt*.66,mt*.74,mt*.95],'head',.010*kh,'muzzle'));
 tube(m0,P(m1,0,mt*.22,-mt*.34),mw*.98,mt*.90,'head','head',soft2*.85,'muzzle',.92);
 const step=.0125*Math.pow(s,.75)*({golden:1.20,dachshund:.92,corgi:1.0}[breed]??.84)/Math.sqrt(Math.max(.5,fine)),{pos,ix}=skinOver(shapes,step);
 // ---- its colours
 const base=C(paint.base),under=C(paint.under??paint.base),mark=paint.mark&&C(paint.mark),ear=C(paint.ear??paint.base),tail=C(paint.tail??paint.base),grey=C('#e9e4dc'),spots=paint.spots&&C(paint.spots),white=paint.white&&C(paint.white),here=new T.Color(),e1=b.eye;
 function colourAt(x,y,z,near,ny){
  const tag=near.tag;here.copy(base);if(tag==='body'||tag==='neck')here.multiplyScalar(1-.16*ease(ny,.35,1)*noiseAt(x*3,z*3));
  if(['body','bib','neck','arm'].includes(tag)){const low=ease(-ny,-.15,.75);here.lerp(under,low*.9);if(tag==='bib'&&!mark)here.lerp(under,.55);}
  if(tag==='foot')here.lerp(under,.35);if(tag==='tail')here.lerp(tail,.75);if(tag==='paw'&&!mark)here.lerp(under,.45);
  if(spots){const q=noiseAt(x*2.9+.31,z*2.9+y*2.2)*.6+noiseAt(x*7+.6,z*7+y*5)*.4;here.lerp(spots,ease(q,.54,.60)*(tag==='muzzle'?.3:.85));}
  const hx=Math.abs(x-hd.x),hy=y-hd.y,hz=z-hd.z;
  if(mark){let k=0;if(tag==='paw')k=1;if(tag==='foot')k=ease(y,H*.42,H*.24);
   if(tag==='muzzle'||tag==='cheek')k=Math.max(k,ease(-hy+hx*.55,sh*.10,sh*.34)*ease(hz,sl*.25,sl*.55));
   if(['head','brow','muzzle'].includes(tag))k=Math.max(k,1-ease(Math.hypot(hx-e1[0]*.86,(hy-e1[1]-e1[3]*2.0)*1.2),e1[3]*.55,e1[3]*.95));
   if(tag==='bib')k=Math.max(k,ease(Math.abs(hx-cw*.36)*-1+cw*.24,0,cw*.14)*ease(z-w.chest.z,ch*.55,ch*.8)*ease(Math.abs(y-(w.chest.y-ch*.35))*-1+ch*.3,0,ch*.16));
   here.lerp(mark,clamp(k,0,1));}
  else if(tag==='muzzle')here.lerp(under,white?0:.40);
  if(white){let k=0;if(tag==='paw'||tag==='foot')k=1;else if(tag==='bib')k=1;else if(tag==='muzzle')k=1;else if(tag==='body'||tag==='arm')k=ease(-ny,.05,.45)*(tag==='arm'?.8:1);else if(tag==='neck')k=Math.max(ease(z-w.neck.z,-b.neck[2]*.2,b.neck[2]*.45),1-ease(Math.abs(y-w.neck.y-b.neck[0]*.25),b.neck[2]*.22,b.neck[2]*.5));
   if(['head','brow','cheek','muzzle'].includes(tag)){k=Math.max(k,(1-ease(hx,sw*(.07+.10*ease(hy,sh*.9,-sh*.1)),sw*(.15+.16*ease(hy,sh*.9,-sh*.1))))*ease(hz,-sl*.1,sl*.35),ease(-hy+hx*.2,sh*.42,sh*.62)*ease(hz,0,sl*.4));}
   here.lerp(white,clamp(k,0,1));}
  if(old>0&&hz>-sl*.2&&['muzzle','cheek','brow','head'].includes(tag)){const k=ease(hz-hy*.5,sl*.70,sl*1.35)*.90+(1-ease(Math.hypot(hx-e1[0]*.9,hy-e1[1]-e1[3]*1.2),e1[3]*1.1,e1[3]*2.3))*.55;here.lerp(grey,clamp(k,0,1)*old*.80);}
  return here;}
 const count=pos.length/3,nor=new Float32Array(count*3),col=[],si=[],sw4=[],tags=[],ids=Object.fromEntries(NAMES.map((n,i)=>[n,i])),part=new Float32Array(NAMES.length);
 for(let i=0;i<count;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],h=.0025*s,gx=field(shapes,x+h,y,z)-field(shapes,x-h,y,z),gy=field(shapes,x,y+h,z)-field(shapes,x,y-h,z),gz=field(shapes,x,y,z+h)-field(shapes,x,y,z-h),l=Math.hypot(gx,gy,gz)||1;nor[i*3]=gx/l;nor[i*3+1]=gy/l;nor[i*3+2]=gz/l;
  part.fill(0);let near=shapes[0],best=9;for(const o of shapes){const e=reach(o,x,y,z),h2=at.h;if(e<best){best=e;near=o;}const v=1/Math.pow(Math.max(0,e)+.006*s,3.2),k=o.A===o.B?0:h2;part[ids[o.A]]+=v*(1-k);if(k)part[ids[o.B]]+=v*k;}
  const top=[...part.keys()].sort((a,c)=>part[c]-part[a]).slice(0,4),sum=top.reduce((q,t)=>q+part[t],0);for(const t of top){si.push(t);sw4.push(part[t]/sum);}
  tags.push(near.tag);const c=colourAt(x,y,z,near,gy/l),v=.94+.12*noiseAt(x*5+.2,z*5+y*4,1);col.push(c.r*v,c.g*v,c.b*v);}
 const out={position:pos,normal:[...nor],color:col,skinIndex:si,skinWeight:sw4,index:ix};
 // ---- toes, and the tips of the claws
 {const ball0=new T.SphereGeometry(1,9,7),P0=ball0.attributes.position,I0=ball0.index;const lump=(c,sx,sy,sz,colour,bone1,tag)=>{const from=out.position.length/3,cc=colour.clone();for(let i=0;i<P0.count;i++){const a=P0.getX(i),b2=P0.getY(i),c2=P0.getZ(i);out.position.push(c.x+a*sx,Math.max(.0008,c.y+b2*sy),c.z+c2*sz);const n=V(a/sx,b2/sy,c2/sz).normalize();out.normal.push(n.x,n.y,n.z);out.color.push(cc.r,cc.g,cc.b);out.skinIndex.push(ids[bone1],0,0,0);out.skinWeight.push(1,0,0,0);tags.push(tag);}for(let i=0;i<I0.count;i++)out.index.push(I0.getX(i)+from);};
  for(const S of ['L','R'])for(const n of ['hand','foot']){const o=w[n+S],p=b.paw,cc=colourAt(o.x,p*.4,o.z+p,{tag:'paw'},.2).clone(),claw=C(paint.base).getHSL({}).l>.55?C('#6b5a50'):C('#2b2320');for(let i=0;i<4;i++){const u=(i-1.5)/1.5,x=o.x+u*p*.66,z=o.z+p*(1.34-.30*u*u);lump(V(x,p*.36,z),p*.27,p*.34,p*.42,cc,n+S,'toe');lump(V(x+u*p*.05,p*.20,z+p*.42),p*.075,p*.085,p*.17,claw,n+S,'claw');}}}
 // ---- ears: a leaf of skin with an inside, on two joints
 for(const [S,x]of [['L',1],['R',-1]]){const E=b.ear,o=w['ear'+S],o2=ids[`ear${S}2`],o1=ids['ear'+S],prick=E.kind==='prick',N=9,M=7,from=out.position.length/3,inner=C('#d9a08e').lerp(base,.35);
  for(const side of [1,-1])for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const t=i/N,u=j/M*2-1,wide=E.w*.5*(prick?Math.pow(Math.max(0,1-Math.pow(t,1.55)),.62)*(1+.10*Math.sin(Math.PI*t)):Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.pow(t*.93+.05,.62))))),thick=.0042*s*(prick?1.1:1.5)*(1-t*.5)*Math.sqrt(Math.max(0,1-u*u*.98));
    let X,Y,Zz;if(prick){Y=E.l*(t*1.16-.16);X=x*(u*wide+E.l*.16*t);Zz=-.34*E.w*(1-u*u)*(1-t*.72)+.10*E.w+side*thick-.06*E.w*t;}
    else{Y=-E.l*t+E.l*.10*(1-u*u*1.3);X=x*(E.w*.17*Math.sin(Math.PI*Math.min(1,t*1.25))-.012*s*(1-ease(t,0,.16)))+x*side*thick;Zz=u*wide+E.w*.10*t;}
    out.position.push(o.x+X,o.y+Y,o.z+Zz);const n=prick?V(-x*u*.75*side*(side>0?1:-1)*-1*(side>0?-1:1),.12,side):V(x*side,.15-.1*t,u*.45);n.normalize();out.normal.push(n.x,n.y,n.z);const cc=(prick?side>0:side<0)?inner:ear,v=.95+.1*r();out.color.push(cc.r*v,cc.g*v,cc.b*v);const k=ease(t,.25,.7);out.skinIndex.push(o1,o2,0,0);out.skinWeight.push(1-k,k,0,0);tags.push(((prick?side<0:side>0))?'ear':'inner');}
  const W=M+1;for(let q=0;q<2;q++)for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=from+q*(N+1)*W+i*W+j;(x<0)!==(q===1)?out.index.push(a,a+W,a+1,a+1,a+W,a+W+1):out.index.push(a,a+1,a+W,a+1,a+W+1,a+W);}}
 // ---- the coat. For every point of the skin: which way the hair lies there and how long it is close to the body; and locks over that
 const lies=[],locks={position:[],normal:[],color:[],skinIndex:[],skinWeight:[],lock:[],index:[]};
 {const n0=out.position.length/3,comb=V(),n=V(),p=V(),sideways=V(),tip=V(),puppyCut=style==='puppycut',teddy=style==='teddy',shag=(.55+.45*grown)*(.72+.28*Math.min(1.5,length));
  // [near the skin, the locks above it], in metres of a grown dog
  const NEAR={dachshund:{'':long?.011:.0042,ear:long?.010:.0036,inner:.001,muzzle:.0026,head:.0036,cheek:.0036,brow:.003,foot:.0036,paw:.003,toe:.002,tail:long?.012:.004},corgi:{'':long?.024:.017,bib:long?.034:.026,neck:long?.030:.024,ear:.006,inner:.003,muzzle:.004,head:.007,cheek:.012,brow:.005,foot:.006,paw:.004,toe:.0025,tail:.030},golden:{'':.024,bib:.034,neck:.032,ear:.016,inner:.002,muzzle:.005,head:.010,cheek:.013,brow:.006,foot:.009,paw:.006,toe:.003,tail:.026},
   pom:{'':teddy?.030:.040,bib:teddy?.030:.044,neck:teddy?.028:.042,ear:.006,inner:.003,muzzle:.004,head:.013,cheek:teddy?.020:.026,brow:.006,foot:.009,paw:.005,toe:.003,tail:.034},maltese:{'':puppyCut?.026:.018,bib:puppyCut?.026:.018,neck:puppyCut?.024:.018,ear:puppyCut?.020:.012,inner:.003,muzzle:.010,head:puppyCut?.024:.014,cheek:puppyCut?.026:.014,brow:.010,foot:puppyCut?.016:.014,paw:.009,toe:.004,tail:.020}}[breed];
  const LONG={dachshund:long?{ear:.042,tail:.050,bib:.036,arm:.030,foot:.010,body:.020,neck:.024}:{},corgi:{bib:long?.052:.030,neck:long?.046:.026,arm:long?.036:.018,body:long?.034:.014,tail:.036,cheek:.016},golden:{ear:.030,tail:.090,bib:.066,arm:.050,foot:.018,body:.036,neck:.052,cheek:.016},pom:teddy?{tail:.052,bib:.030,neck:.026,body:.022}:{tail:.105,bib:.074,arm:.044,body:.058,neck:.068,cheek:.030,head:.014},maltese:puppyCut?{ear:.040,tail:.050,cheek:.018,head:.014}:{ear:.095,tail:.062,bib:.090,arm:.085,foot:.040,body:.090,neck:.072,cheek:.040,head:.040,muzzle:.022,brow:.008}}[breed];
  const lay=(t,i)=>{n.set(out.normal[i*3],out.normal[i*3+1],out.normal[i*3+2]);const curled=breed==='pom'||breed==='maltese';
   if(t==='tail')comb.set((r()-.5)*(breed==='maltese'?3.4:curled?1.5:.7),curled?-.25:-.9,-1.0);else if(t==='ear'||t==='inner')comb.set(0,b.ear.kind==='prick'?1:-1,.03);else if(['head','cheek','brow'].includes(t))comb.set(n.x*.5,-.45,-1);else if(t==='muzzle')comb.set(n.x*.4,-.35,-1);else if(t==='foot'||t==='paw')comb.set(0,-1,-.30);else if(t==='toe')comb.set(0,-.4,1);else if(t==='bib'||t==='neck')comb.set(0,-1,-.35);else comb.set(0,-.60,-.85);
   if(breed==='maltese'&&long&&!['tail','ear','inner'].includes(t))comb.set(n.x*(t==='head'?.9:.15),-1,t==='head'?-.25:-.10);
   return comb.addScaledVector(n,-comb.dot(n)).normalize();};
  const eyes=b.eye,clear=i=>{if(!['head','brow','cheek','muzzle'].includes(tags[i]))return 1;const x=Math.abs(out.position[i*3]-hd.x)-eyes[0],y=out.position[i*3+1]-hd.y-eyes[1],z=out.position[i*3+2]-hd.z-eyes[2],l=Math.hypot(x,y,z)/eyes[3];return ease(l,1.12,grown<.5?1.7:2.0);};
  for(let i=0;i<n0;i++){const t=tags[i];let size=t==='claw'?0:(NEAR[t]??NEAR[''])*s*(t==='muzzle'||t==='toe'?1:shag);{const q=clear(i);if(q<1)size*=q;}lay(t,i);lies.push(comb.x||0,comb.y||0,comb.z||0,size);}
  const many=Math.round(({dachshund:long?1500:0,corgi:long?2600:1500,golden:3000,pom:teddy?1300:3200,maltese:puppyCut?900:3400}[breed])*fine),sum=[];let all=0;
  for(let i=0;i<n0;i++){const l=LONG[tags[i]]??0;all+=l>0?({tail:4,ear:1.5}[tags[i]]??1):0;sum.push(all);}
  for(let q=0;q<many&&all;q++){const want=r()*all;let lo=0,hi=n0-1;while(lo<hi){const m=lo+hi>>1;sum[m]<want?lo=m+1:hi=m;}const i=lo,t=tags[i];const open=clear(i);if(open<.98)continue;lay(t,i);const size=LONG[t]*s*shag*(.65+.6*r())*open;p.set(out.position[i*3]+(r()-.5)*step,out.position[i*3+1]+(r()-.5)*step,out.position[i*3+2]+(r()-.5)*step);
   const stand=breed==='pom'&&!teddy?(t==='tail'?.8:.85):breed==='maltese'&&long?.10:t==='tail'?.35:.30;comb.addScaledVector(n,stand).add(tip.set(r()-.5,r()-.5,r()-.5).multiplyScalar(.30)).normalize();sideways.copy(comb).cross(n);if(sideways.lengthSq()<1e-6)sideways.set(1,0,0);sideways.normalize();
   const sag=(breed==='maltese'&&long?.62:breed==='golden'||long?.26:.06)*size,fat=size*(breed==='maltese'?.13:.17)+.004*s,shade=breed==='maltese'?.94+.12*r():.84+.28*r(),v0=locks.position.length/3,sd=r();
   for(let k=0;k<4;k++)for(const u of [-1,1]){const h=k/3,y=Math.max(.003,p.y+comb.y*size*h-sag*h*h),wide=fat*(1-.35*h);locks.position.push(p.x+comb.x*size*h+sideways.x*wide*u,y+sideways.y*wide*u,p.z+comb.z*size*h+sideways.z*wide*u);locks.normal.push(n.x+comb.x*.2*h,n.y+comb.y*.2*h+.15*h,n.z+comb.z*.2*h);const l=shade*(breed==='maltese'?.84+.22*h:.66+.44*h);for(let c=0;c<3;c++)locks.color.push(Math.min(1,out.color[i*3+c]*l));locks.lock.push(u,h,sd);for(let c=0;c<4;c++){locks.skinIndex.push(out.skinIndex[i*4+c]);locks.skinWeight.push(out.skinWeight[i*4+c]);}}
   for(let k=0;k<3;k++){const o=v0+k*2;locks.index.push(o,o+1,o+2,o+1,o+3,o+2);}}}
 const made=(src,extra)=>{const q=new T.BufferGeometry();for(const [k,n]of [['position',3],['normal',3],['color',3],['skinWeight',4],...extra])q.setAttribute(k,new T.Float32BufferAttribute(src[k],n));q.setAttribute('skinIndex',new T.Uint16BufferAttribute(src.skinIndex,4));q.setIndex(src.index);return q;};
 out.fur=lies;const geometry=made(out,[['fur',4]]),skeleton=new T.Skeleton(NAMES.map(n=>bone[n])),clad=(geo,m)=>{const o=new T.SkinnedMesh(geo,m);o.receiveShadow=true;o.castShadow=false;o.frustumCulled=false;o.raycast=()=>{};g.add(o);o.bind(skeleton);return o;},mesh=clad(geometry,skinMat());mesh.castShadow=true;
 const layers=new T.InstancedBufferGeometry(),MOST=breed==='dachshund'&&!long?8:16;for(const k of Object.keys(geometry.attributes))layers.setAttribute(k,geometry.attributes[k]);layers.setIndex(geometry.index);layers.setAttribute('shell',new T.InstancedBufferAttribute(new Float32Array(MOST),1));
 const coat=clad(layers,furMat()),eyeAt=V(),dogAt=V();let shown=0;const thin=n=>{if(n===shown)return;shown=n;layers.instanceCount=n;const a=layers.attributes.shell;for(let i=0;i<n;i++)a.setX(i,(i+1)/n);a.needsUpdate=true;};thin(MOST);
 const strands=locks.index.length?clad(made(locks,[['lock',3]]),lockMat()):null;if(strands)strands.castShadow=true;
 // how many skins, from how large it is on the screen
 const near=camera=>{const l=eyeAt.setFromMatrixPosition(camera.matrixWorld).distanceTo(dogAt.setFromMatrixPosition(g.matrixWorld))*Math.tan(camera.fov*Math.PI/360);thin(Math.max(2,Math.round(MOST*(l<.8?1:l<1.6?.7:l<3.5?.4:.2))));};
 // ---- eyes and nose, what shuts the eyes, and the jaw with its tongue
 const sphere=new T.SphereGeometry(1,20,14),[ex,ey,ez,er]=b.eye,dark=C('#1b120e'),brown=C(paint.nose?'#6d4226':'#3a2114'),nose=C(paint.nose??'#1d1614'),shine=C('#ffffff'),bits=[],tipZ=m1.z-hd.z,tipY=m1.y-hd.y;
 const ez1=surfaceZ(ex,ey);function surfaceZ(x,y){let z=sl+ml*1.6;while(z>0&&field(shapes,hd.x+x,hd.y+y,hd.z+z)>0)z-=.0015*s;return z;}
 const cz=ez1-er*.62,out3=.55;for(const x of [-1,1]){const cx=x*ex,turn=out3*x,q=new T.Euler(0,turn,0);bits.push([sphere,placed(cx-Math.sin(turn)*er*.10,ey,cz-Math.cos(turn)*er*.02,er*1.16,er*1.06,er*.90,q),C('#17100d')],[sphere,placed(cx,ey,cz,er,er*.98,er),C('#1a100b')]);const o=(a,c,d2,k,col2)=>bits.push([sphere,placed(cx+Math.sin(turn)*d2+a*Math.cos(turn),ey+c,cz+Math.cos(turn)*d2-a*Math.sin(turn),k),col2]);o(0,0,er*.22,er*.84,brown);o(0,0,er*.42,er*.64,dark);o(-er*.26,er*.34,er*.84,er*.17,shine);}
 const nz=surfaceZ(0,tipY+mt*.30);bits.push([sphere,placed(0,tipY+mt*.42,nz-mt*.02,mt*.52,mt*.38,mt*.36),nose]);for(const x of [-1,1])bits.push([sphere,placed(x*mt*.22,tipY+mt*.32,nz+mt*.20,mt*.15,mt*.10,mt*.10),C('#0a0706')]);bits.push([sphere,placed(-mt*.12,tipY+mt*.62,nz+mt*.16,mt*.17,mt*.07,mt*.08),shine.clone().lerp(nose,.45)]);
 const gloss=new T.Mesh(gather(bits),wet);gloss.castShadow=false;bone.head.add(gloss);
 // an eyelid for each eye, of the colour round it, folded away at the back until it is wanted
 const lidColour=colourAt(hd.x+ex,hd.y+ey+er*1.3,hd.z+ez1,{tag:'head'},.2).clone().multiplyScalar(.93),cap=new T.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI/2),lids=new T.Group();lids.position.set(0,ey,cz);bone.head.add(lids);
 const lid=new T.Mesh(gather([-1,1].map(x=>[cap,placed(x*ex,0,0,er*1.13,er*1.17,er*1.13),lidColour])),plainMat);lid.castShadow=false;lids.add(lid);
 // lips: a dark line under the nose, and the lower jaw beneath
 const jaw=new T.Group();jaw.position.set(0,m0.y-hd.y-mw*.42,m0.z-hd.z-ml*.05);bone.head.add(jaw);const jc=colourAt(hd.x,hd.y-sh*.9,hd.z+sl*.7,{tag:'muzzle'},-1).clone(),jl=ml*.92;
 const lip=new T.Mesh(gather([[sphere,placed(0,mt*.05,jl*.52,mt*.62,mt*.30,jl*.52),jc],[sphere,placed(0,mt*.17,jl*.50,mt*.54,mt*.21,jl*.50),C('#5a2a2c')]]),plainMat);lip.castShadow=false;jaw.add(lip);
 const tongue=new T.Mesh(sphere,tongueMat);tongue.scale.set(mt*.40,mt*.10,jl*.42);tongue.position.set(0,mt*.36,jl*.62);tongue.castShadow=false;jaw.add(tongue);
 {const k=mt,at2=(x,y)=>V(x,y,surfaceZ(x,y)+.0004*s),curve=(pts,r2)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,r2,5),line=[],one=placed(0,0,0),ink=C('#2a1a16');for(const x of [-1,1])line.push([curve([0,.25,.5,.75,1].map(u=>at2(x*k*.60*u,tipY-k*(.22+.24*Math.sin(u*2.5)))),k*.042),one,ink]);line.push([curve([.18,.05,-.08,-.22].map(u=>at2(0,tipY+k*u)),k*.036),one,ink]);const m=new T.Mesh(gather(line),wet);m.castShadow=false;bone.head.add(m);for(const l of line)l[0].dispose();}
 const rest=Object.fromEntries(NAMES.map(n=>[n,bone[n].position.clone()]));
 return {g,bone,rest,build:b,breed,style,id,mesh,lids,jaw,tongue,armTop,legTop,neckR:nr,tris:out.index.length/3,locks:locks.index.length/3,
  look(shut,open,out2=0){lids.rotation.x=T.MathUtils.lerp(-.95,.74,shut);jaw.rotation.x=.04+open*.42;tongue.visible=open>.08;tongue.position.z=jl*(.62+.34*out2);tongue.rotation.x=out2*.5;tongue.position.y=mt*(.36-.12*out2);},
  near,dispose(){geometry.dispose();layers.dispose();strands?.geometry.dispose();gloss.geometry.dispose();lid.geometry.dispose();lip.geometry.dispose();skeleton.dispose();}};
}
