// Latte's own 2D parts blown up into 3D. Everything here works in drawn pixels (x right, y up from
// her feet, z towards you) and knows nothing about bones; latte-world-look.js puts it on her skeleton.
import * as T from 'three';
import {pictureOf} from './picture.js?v=look34';

const STOUT=1.13,ARMS_IN=.96,HEAD=1.07,HEAD_DOWN=7,MIDDLE=389;
const FUR=0xf1c688;
// depth, how far forward, and how square each part is when seen from the side
const BULK={head:[196,62,.76],torso:[118,0,.85],leg_left:[88,4,.88],leg_right:[88,4,.88],arm_left:[60,16,.92],arm_right:[60,16,.92],overalls:[132,4,.8],
 sk_shirt:[134,4,.8],sk_shorts:[126,4,.78],sk_sleeve_l:[72,16,.85],sk_sleeve_r:[72,16,.85],sl_sleeve_l:[72,16,.85],sl_sleeve_r:[72,16,.85],xm_dress:[140,4,.8]};
const FACE=['blush_left','blush_right','eye_left','eye_right','mouth'];
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);

export const loadImage=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('missing '+src));i.src=src;});
export function canvasOf(img){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);return c;}
export function texture(c){const t=pictureOf(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;}
function repaint(source,change){const c=canvasOf(source),g=c.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,c.width,c.height);change(d.data);g.putImageData(d,0,0);return c;}

// Ink has no light of its own: in a dark room the line round her goes dark with the rest of her.
export const inkLight={value:1};
// The outline of a part as a radius per direction, and the ink it is drawn in.
function outline(img,soft,N=112){
 const c=canvasOf(img),{data}=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height),w=c.width,h=c.height;let sx=0,sy=0,n=0,R=[];
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(data[(y*w+x)*4+3]>128){sx+=x;sy+=y;n++;}
 const cx=sx/n,cy=sy/n;
 for(let i=0;i<N;i++){const a=i/N*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);let last=4;for(let r=0;r<w+h;r+=.5){const x=Math.round(cx+dx*r),y=Math.round(cy+dy*r);if(x<0||y<0||x>=w||y>=h)break;if(data[(y*w+x)*4+3]>128)last=r;}R.push(last);}
 for(let k=0;k<soft;k++)R=R.map((v,i)=>(R[(i+N-1)%N]+2*v+R[(i+1)%N])/4);
 const sum=[0,0,0];R.forEach((r,i)=>{const a=i/N*Math.PI*2,x=T.MathUtils.clamp(Math.round(cx+Math.cos(a)*(r-3)),0,w-1),y=T.MathUtils.clamp(Math.round(cy+Math.sin(a)*(r-3)),0,h-1);for(let k=0;k<3;k++)sum[k]+=data[(y*w+x)*4+k];});
 return {c,w,h,cx,cy,R,N,ink:new T.Color().setRGB(...sum.map(v=>v/N/255),T.SRGBColorSpace)};
}
const radius=(s,a)=>{const f=((a/(Math.PI*2))%1+1)%1*s.N,i=Math.floor(f);return s.R[i%s.N]*(1-f+i)+s.R[(i+1)%s.N]*(f-i);};

function grid(rows,N,point,uvOf){
 const pos=[],uv=[],idx=[];for(let j=0;j<=rows;j++)for(let i=0;i<N;i++){pos.push(...point(j/rows,i/N*Math.PI*2,i,j));if(uvOf)uv.push(...uvOf(j/rows,i/N*Math.PI*2,i));}
 for(let j=0;j<rows;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N,c=a+N,d=b+N;idx.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvOf?uv:new Array(pos.length/3*2).fill(0),2));g.setIndex(idx);g.computeVertexNormals();
 return g;
}
// every vertex of the first and last ring is one point, so give each ring one normal
const ringNormal=(g,from,N)=>{const n=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3();for(let i=0;i<N;i++)v.add(w.fromBufferAttribute(n,from+i));return v.normalize().toArray();};
function poles(g,N,first,last){const n=g.attributes.normal,end=n.count-N;for(let i=0;i<N;i++){n.setXYZ(i,...first);n.setXYZ(end+i,...last);}return g;}

// `lies(x,y)`: how deep the body under a cloth is, so cloth rests on her. `thin(y)`: narrower under her chin.
function balloon(s,[depth,,e],lies,thin,rows=30,rim=7){
 const g=grid(rows,s.N,(v,a,i,j)=>{const phi=v*Math.PI,q=s.R[i]*Math.pow(Math.sin(phi),e),x=Math.cos(a)*q,y=Math.sin(a)*q;let z=Math.sign(Math.cos(phi))*Math.pow(Math.abs(Math.cos(phi)),e)*depth;
  if(lies&&j!==rows/2){const under=lies(x,y);if(under>Math.abs(z))z=j<rows/2?under:-under;}return [x,-y,z*(thin?thin(y):1)];},
  (v,a,i)=>{const R=s.R[i],q=R*Math.pow(Math.sin(v*Math.PI),e)*Math.max(.5,(R-rim)/R);return [(s.cx+Math.cos(a)*q)/s.w,1-(s.cy+Math.sin(a)*q)/s.h];});
 const half=g.index.count/2;g.addGroup(0,half,0);g.addGroup(half,half,1);return poles(g,s.N,ringNormal(g,s.N,s.N),ringNormal(g,(rows-1)*s.N,s.N));
}

// The back of a cloth is made for her back, not mirrored from the front: one smooth sheet over her body,
// with neck and arm holes cut along a soft curve. `cut`: drawn px left to the edge of that hole.
const median=R=>R.map((_,i)=>[-2,-1,0,1,2].map(k=>R[(i+k+R.length)%R.length]).sort((a,b)=>a-b)[2]);
const soften=(R,n)=>{const N=R.length;for(let k=0;k<n;k++)R=R.map((v,i)=>(R[(i+N-1)%N]+2*v+R[(i+1)%N])/4);return R;};
function toEdge(R,x,y){let best=1e9;const N=R.length,at=i=>{const a=i/N*Math.PI*2;return [Math.cos(a)*R[i%N],Math.sin(a)*R[i%N]];};for(let i=0,p=at(0);i<N;i++){const q=at(i+1),dx=q[0]-p[0],dy=q[1]-p[1],t=T.MathUtils.clamp(((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy),0,1);best=Math.min(best,Math.hypot(x-p[0]-dx*t,y-p[1]-dy*t));p=q;}return best;}
// (`open`: her neck shows above the front too, so its edge is cut and inked like the one behind)
function clothing(s,bulk,lies,thin,bodyReach,{rim=15,over=0,open=false}={}){
 const N=s.N,ROWS=30,[depth,,e]=bulk,calm=soften(median(s.R),10),calmer=soften(calm,34),angle=i=>i/N*Math.PI*2,side=i=>smooth(.5,.8,Math.abs(Math.cos(angle(i)))),up=i=>smooth(-.1,.62,-Math.sin(angle(i)));
 const front={...s,R:s.R.map((r,i)=>r+(calm[i]-r)*side(i))},meets=i=>smooth(.72,.93,Math.abs(Math.cos(angle(i)))),hem=front.R.map((r,i)=>r+(calmer[i]-r)*(1-meets(i)));   // only at her sides does it follow the front, where the two meet
 const uvAt=(a,q)=>[(s.cx+Math.cos(a)*q)/s.w,1-(s.cy+Math.sin(a)*q)/s.h];
 // half of the cloth, lying on her, wide enough to be cut to `edge`. facing: 1 the front, -1 the back
 const sheet=(facing,low,edge,shrink,lift)=>{
  const wide=soften(edge.map((r,i)=>Math.max(r,bodyReach(angle(i))+8)),4),R=low.map((r,i)=>r+(wide[i]-r)*up(i)),cut=[],turn=v=>facing>0?v*Math.PI/2:(1+v)*Math.PI/2,far=(v,i)=>R[i]*Math.pow(Math.sin(turn(v)),e);
  const g=grid(ROWS,N,(v,a,i)=>{const q=far(v,i),x=Math.cos(a)*q,y=Math.sin(a)*q,own=depth*Math.pow(Math.abs(Math.cos(turn(v))),e),seam=v===(facing>0?1:0);
    cut.push(Math.sign(edge[i]-q)*toEdge(edge,x,y)+40*(1-up(i)));return [x,-y,seam?0:facing*(Math.max(own,lies(x,y))+lift*Math.min(1,v*4))*(thin?thin(y):1)];},
   (v,a,i)=>uvAt(a,far(v,i)*shrink(i)));
  return {g,cut};};
 const back=sheet(-1,hem,calmer,()=>1,over);let faces;
 if(open)faces=sheet(1,front.R,soften(median(s.R),6),i=>Math.max(.5,(front.R[i]-rim)/front.R[i]),0);
 else{const whole=balloon(front,bulk,lies,thin,ROWS,rim),count=(ROWS/2+1)*N,g=new T.BufferGeometry();for(const [k,n]of [['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T.Float32BufferAttribute(whole.attributes[k].array.slice(0,count*n),n));g.setIndex([...whole.index.array.slice(0,whole.index.count/2)]);faces={g,cut:new Array(count).fill(100)};}
 const f=faces.g,b=back.g,count=f.attributes.position.count,g=new T.BufferGeometry();
 for(const [k,n]of [['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T.Float32BufferAttribute([...f.attributes[k].array,...b.attributes[k].array],n));
 g.setAttribute('cut',new T.Float32BufferAttribute([...faces.cut,...back.cut],1));g.setIndex([...f.index.array,...Array.from(b.index.array,i=>i+count)]);g.addGroup(0,f.index.count,0);g.addGroup(f.index.count,b.index.count,1);
 const m=g.attributes.normal,v=new T.Vector3(),middle=open?ringNormal(g,N,N):[0,0,1],last=ringNormal(g,count+(ROWS-1)*N,N);
 for(let i=0;i<N;i++){for(const k of [count-N+i,count+i]){v.fromBufferAttribute(m,k).setZ(0).normalize();m.setXYZ(k,v.x,v.y,0);}if(open)m.setXYZ(i,...middle);m.setXYZ(count+ROWS*N+i,...last);}
 return g;
}

// Her head: a crown, a soft dip at each temple, and big puffed cheeks under it. Across her forehead the
// two run into one another, or she looks as if she wore a hat. (y down the drawn head; w,z half sizes.)
const CROWN={y:138,w:189,z:132,up:0,down:165,p:2},CHEEKS={y:268,w:241,z:147,up:172,down:0,p:2.2};
function headRadius(s){
 const top=s.cy-radius(s,-Math.PI/2),low=s.cy+radius(s,Math.PI/2);
 const reach=(b,x,y,z)=>{const up=b.up||b.y-top,down=b.down||low-b.y;let lo=0,hi=420;for(let k=0;k<24;k++){const r=(lo+hi)/2,Y=y*r+s.cy-b.y;Math.pow(Math.abs(x*r)/b.w,b.p)+Math.pow(Math.abs(Y)/(Y<0?up:down),b.p)+Math.pow(Math.abs(z*r)/b.z,b.p)>1?hi=r:lo=r;}return lo;};
 return (x,y,z)=>{const a=reach(CROWN,x,y,z),b=reach(CHEEKS,x,y,z),side=Math.pow(Math.min(1,Math.hypot(x,y*.4)),4),k=170*(1-side)+58*side,h=Math.max(0,k-Math.abs(a-b))/k;return Math.max(a,b)+h*h*k*.25*(1-side*.35);};
}
function headShape(rho,rows=56,N=128){return poles(grid(rows,N,(v,a)=>{const p=v*Math.PI,x=Math.sin(p)*Math.cos(a),y=Math.sin(p)*Math.sin(a),z=Math.cos(p),r=rho(x,y,z);return [x*r,-y*r,z*r];}),N,[0,0,1],[0,0,-1]);}

// Her ear: sewn into the top corner of her head, folds over and hangs close by her cheek to well under
// her chin, curling round her like a cup. One cubic B-spline, so its edge has no waves in it.
const EAR={spine:[[-92,-122,0],[-150,-174,-10],[-218,-140,-22],[-246,-58,-24],[-257,46,-24],[-264,164,-26],[-267,286,-32]],wide:[20,44,80,102,120,130,124],fat:[34,40,40,36,33,31,30],turn:[0,0,.12,.26,.4,.5,.54],cup:[0,0,.14,.26,.3,.26,.2]};
function sweep(list,u){const n=list.length-1,f=T.MathUtils.clamp(u,0,1)*n,i=Math.min(n-1,Math.floor(f)),q=f-i,v=k=>k<0?2*list[0]-list[-k]:k>n?2*list[n]-list[2*n-k]:list[k];return (Math.pow(1-q,3)*v(i-1)+(3*q*q*q-6*q*q+4)*v(i)+(-3*q*q*q+3*q*q+3*q+1)*v(i+1)+q*q*q*v(i+2))/6;}
class Sweep extends T.Curve{constructor(points){super();this.axes=[0,1,2].map(k=>points.map(p=>p[k]));}getPoint(u,to=new T.Vector3()){return to.set(...this.axes.map(a=>sweep(a,u)));}}
// Past its root the ear stays outside her outline, front and back. If it dips into her head and comes out
// again, the line between them kinks at her temple. (Its back edge may lie closer, or one sees between them.)
const CLEAR=1;
function besideHead(rho,x,y,z,k){const r=Math.hypot(x,y),l=Math.hypot(r,z),full=rho(x/r,y/r,0),there=Math.min(full,rho(x/l,y/l,z/l)*r/l),edge=full+(there-full)*.55+CLEAR,h=Math.max(0,24-Math.abs(r-edge))/24,out=Math.max(r,edge)+h*h*6;return 1+(out/r-1)*smooth(.0,.08,k)*(1-smooth(30,170,y));}
// The same ear standing up, leaning out like the rim of a cup: every stretch of its middle keeps its length
// and turns towards `UP.lean` (degrees out from straight up), and it shows its inside to the front.
const UP={lean:[36,44,48,50,52,55],wide:[16,34,62,82,90,88,74],turn:[.5,1.1,1.35,1.4,1.4,1.4,1.4],cup:[0,.04,.14,.2,.22,.2,.14],back:[0,-4,-8,-10,-10,-8,-4]};
export const EAR_STEPS=[.25,.5,.75,1];      // drawn in between too, so a rising ear swings instead of shrinking
function earAt(up){
 const mix=(a,b)=>a.map((v,i)=>v+(b[i]-v)*up),spine=[[EAR.spine[0][0]+16*up,EAR.spine[0][1]+42*up,EAR.spine[0][2]]];   // standing, its root is well inside her head
 for(let i=1;i<EAR.spine.length;i++){const a=EAR.spine[i-1],b=EAR.spine[i],out=a[0]-b[0],high=a[1]-b[1],l=Math.hypot(out,high),hang=Math.atan2(out,high),lean=hang+(UP.lean[i-1]*Math.PI/180-hang)*up,q=spine[i-1];spine.push([q[0]-Math.sin(lean)*l,q[1]-Math.cos(lean)*l,EAR.spine[i][2]+(UP.back[i]-EAR.spine[i][2])*up]);}
 return {spine,wide:mix(EAR.wide,UP.wide),fat:EAR.fat,turn:mix(EAR.turn,UP.turn),cup:mix(EAR.cup,UP.cup)};
}
function earShape(side,rho,up=0,rows=96,N=72){
 const EAR=earAt(up),c=new Sweep(EAR.spine.map(([x,y,z])=>[-side*x,y,z])),along=[];let ring;
 const g=grid(rows,N,(v,a,i)=>{
  if(i===0){const k=.5-.5*Math.cos(v*Math.PI),u=c.getUtoTmapping(k),tan=c.getTangent(u),turn=sweep(EAR.turn,u),wide=new T.Vector3(-Math.sin(turn),0,-side*Math.cos(turn)),out=new T.Vector3();wide.addScaledVector(tan,-wide.dot(tan)).normalize();out.crossVectors(wide,tan).normalize();
   const end=k>.7?Math.pow(Math.max(0,1-Math.pow((k-.7)/.3,2.8)),.5):k<.05?Math.sqrt(1-Math.pow(1-k/.05,2)):1;ring={k,q:c.getPoint(u),wide,out,w:sweep(EAR.wide,u)*end,f:sweep(EAR.fat,u)*end,cup:sweep(EAR.cup,u)};}
  const C=Math.cos(a),r=ring.q.clone().addScaledVector(ring.wide,C*ring.w).addScaledVector(ring.out,Math.sin(a)*ring.f-ring.cup*ring.w*(C*C-.4));
  along.push(ring.k);const f=1+(besideHead(rho,r.x,r.y,r.z,ring.k)-1)*(1-up);return [r.x*f,-r.y*f,r.z];});
 g.setAttribute('along',new T.Float32BufferAttribute(along,1));
 const a=c.getTangentAt(0),b=c.getTangentAt(1);return poles(g,N,[-a.x,a.y,-a.z],[b.x,-b.y,b.z]);
}

// ---- how she is drawn ----
const patch=(m,change,kind='')=>{m.onBeforeCompile=change;m.customProgramCacheKey=()=>String(change)+kind;return m;};
// her ink line on the skin itself, for an edge with more of her behind it (her chin over her chest)
const inked=(m,ink)=>patch(m,s=>{s.uniforms.ink={value:ink};s.uniforms.inkLight=inkLight;s.fragmentShader='uniform vec3 ink;uniform float inkLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(ink*inkLight,outgoingLight,smoothstep(.2,.29,abs(dot(normalize(vNormal),normalize(vViewPosition)))+smoothstep(-.62,-.3,normalize(vNormal).y)));\n#include <opaque_fragment>');});
// Her ears are shaded into her head at the root. The line between an ear and her head is found on the
// screen: `ids` is a small picture of just those parts (red her head, green her ears), and an ear is ink
// wherever that picture shows her head within a line's width. One line, however she turns or they move.
// Lower down, where an ear hangs in front of her, it moves over to the ear's outer side (`OUTER`), to meet the
// outline the ear has below her head.
const OUTER='smoothstep(.34,.62,vAlong)';
const LINE_WIDTH=.0095;                   // metres, as the outline shell
const RHO_W=256,RHO_H=128;
function radiusMap(rho){
 const data=new Uint16Array(RHO_W*RHO_H);for(let j=0;j<RHO_H;j++)for(let i=0;i<RHO_W;i++){const a=((i+.5)/RHO_W-.5)*Math.PI*2,p=(j+.5)/RHO_H*Math.PI;data[j*RHO_W+i]=T.DataUtils.toHalfFloat((rho(Math.sin(p)*Math.cos(a),-Math.sin(p)*Math.sin(a),Math.cos(p))-190)/64);}   // round zero, where half floats are fine enough
 const t=new T.DataTexture(data,RHO_W,RHO_H,T.RedFormat,T.HalfFloatType);t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
const seamed=(m,ink,near)=>patch(m,s=>{
 s.uniforms.ink={value:ink};s.uniforms.inkLight=inkLight;Object.assign(s.uniforms,near);
 s.vertexShader='attribute float along;varying float vAlong;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAlong=along;');
 s.fragmentShader=`uniform vec3 ink;uniform float inkLight;uniform sampler2D headRho;uniform mat4 toHead;uniform sampler2D ids;uniform vec2 idDot;uniform float dotsPerMetre;varying float vAlong;
float headGap(vec3 q){float l=length(q)+1e-4;vec3 e=q/l;return l-texture2D(headRho,vec2(atan(e.y,e.x)/6.2831853+.5,acos(clamp(e.z,-1.,1.))/3.1415927)).r*64.-190.;}
vec3 headNormal(vec3 q){vec2 e=vec2(3.,0.);return normalize(vec3(headGap(q+e.xyy)-headGap(q-e.xyy),headGap(q+e.yxy)-headGap(q-e.yxy),headGap(q+e.yyx)-headGap(q-e.yyx)));}
`+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 qHead=(toHead*vec4(-vViewPosition,1.)).xyz,nh=normalize(transpose(mat3(toHead))*headNormal(qHead)),own=normal;float gapHere=headGap(qHead);
 normal=normalize(mix(nh,normal,max(smoothstep(0.,26.,gapHere),smoothstep(.08,.2,vAlong))));`)
 .replace('#include <opaque_fragment>',`{
 float w=${LINE_WIDTH.toFixed(5)}*dotsPerMetre/vViewPosition.z,near=0.,inside=1.-${OUTER};
 for(int i=0;i<24;i++){float a=float(i)*.2617994;vec2 e=vec2(cos(a),sin(a));for(int k=1;k<4;k++){float f=float(k)/3.;vec4 q=texture2D(ids,(gl_FragCoord.xy+e*w*f)*idDot),p=texture2D(ids,(gl_FragCoord.xy+e*w*f*inside)*idDot);near=max(near,max(q.r*step(q.b/max(q.r+q.g,.01),vViewPosition.z-.004),p.r));}}
 outgoingLight=mix(outgoingLight,ink*inkLight,smoothstep(.15,.85,near));
}
#include <opaque_fragment>`);});
// the outline shell sits a little deeper than it is, so it never pokes through what it touches
// (`over`: which of `ids` it leaves alone, because the line there is drawn on the ear)
export const inkShell=(color,deeper=.019,near=null,over='')=>patch(new T.MeshBasicMaterial({color,side:T.BackSide}),s=>{s.uniforms.inkLight=inkLight;s.fragmentShader='uniform float inkLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=inkLight;\n#include <opaque_fragment>');if(near){Object.assign(s.uniforms,{ids:near.ids,idDot:near.idDot});s.uniforms.dotsPerMetre=near.dotsPerMetre;const ear=over==='r';if(ear)s.vertexShader='attribute float along;varying float vAlong;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAlong=along;');
 s.fragmentShader='uniform sampler2D ids;uniform vec2 idDot;uniform float dotsPerMetre;'+(ear?'varying float vAlong;':'')+'\n'+s.fragmentShader.replace('#include <map_fragment>',(ear?`if(texture2D(ids,gl_FragCoord.xy*idDot).r>.5){float w=${LINE_WIDTH.toFixed(5)}*dotsPerMetre*gl_FragCoord.w*${OUTER},by=0.;for(int i=0;i<24;i++){float a=float(i)*.2617994;by=max(by,texture2D(ids,(gl_FragCoord.xy+w*vec2(cos(a),sin(a)))*idDot).g);}if(by<.5)discard;}`:'if(texture2D(ids,gl_FragCoord.xy*idDot).g>.5)discard;')+'\n#include <map_fragment>');}s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 deep=projectionMatrix*(mvPosition-vec4(0.,0.,'+deeper.toFixed(4)+',0.));gl_Position.z=deep.z/deep.w*gl_Position.w;');},deeper+over);
// the outline of a cloth stops where the cloth is cut away
export const clothInk=color=>{const m=inkShell(color),shape=m.onBeforeCompile;return patch(m,s=>{shape(s);s.vertexShader='attribute float cut;varying float vCut;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCut=cut;');s.fragmentShader='varying float vCut;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vCut<8.)discard;\n#include <map_fragment>');},'cloth');};
export function grown(g,by){const h=g.clone(),{position,normal}=h.morphAttributes;h.clearGroups();for(const [p,n]of [[h.attributes.position,h.attributes.normal],...(position??[]).map((p,i)=>[p,normal[i]])])for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*by,p.getY(i)+n.getY(i)*by,p.getZ(i)+n.getZ(i)*by);return h;}
export const clothMaterial=c=>new T.MeshStandardMaterial({map:texture(c),roughness:.92,alphaTest:.5});
// a cloth cut to shape: filled to its edges and inked along the cut
const backMaterial=(c,ink)=>patch(new T.MeshStandardMaterial({map:texture(c),roughness:.92}),s=>{s.uniforms.ink={value:ink};s.uniforms.inkLight=inkLight;s.vertexShader='attribute float cut;varying float vCut;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCut=cut;');
 s.fragmentShader='uniform vec3 ink;uniform float inkLight;varying float vCut;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vCut<0.)discard;\n#include <map_fragment>').replace('#include <opaque_fragment>','outgoingLight=mix(ink*inkLight,outgoingLight,smoothstep(4.5,6.,vCut));\n#include <opaque_fragment>');});
// fill what is dropped (openings, collars, buckles, lettering, the empty edge) from the cloth around it
function filled(img,drop,wider=2){
 let c=canvasOf(img),w=c.width,h=c.height;const d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;let level={w,h,v:new Float32Array(w*h*4)};
 const gone=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]<251||drop(d[i],d[i+1],d[i+2],x,y))for(let Y=Math.max(0,y-wider);Y<=Math.min(h-1,y+wider);Y++)for(let X=Math.max(0,x-wider);X<=Math.min(w-1,x+wider);X++)gone[Y*w+X]=1;}
 for(let i=0;i<w*h;i++){const p=[d[i*4],d[i*4+1],d[i*4+2]],k=gone[i]?0:1;for(let j=0;j<3;j++)level.v[i*4+j]=p[j]*k;level.v[i*4+3]=k;}
 const levels=[level];while(level.w>1||level.h>1){const W=Math.ceil(level.w/2),H=Math.ceil(level.h/2),v=new Float32Array(W*H*4);for(let y=0;y<level.h;y++)for(let x=0;x<level.w;x++)for(let j=0;j<4;j++)v[((y>>1)*W+(x>>1))*4+j]+=level.v[(y*level.w+x)*4+j];levels.push(level={w:W,h:H,v});}
 let out=null;for(const l of levels.reverse()){const v=new Float32Array(l.w*l.h*3);for(let y=0;y<l.h;y++)for(let x=0;x<l.w;x++){const i=y*l.w+x,k=l.v[i*4+3],t=Math.min(1,k);for(let j=0;j<3;j++){let far=0;if(out){const fx=Math.max(0,Math.min(out.w-1,(x-.5)/2)),fy=Math.max(0,Math.min(out.h-1,(y-.5)/2)),x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(out.w-1,x0+1),y1=Math.min(out.h-1,y0+1),a=fx-x0,b=fy-y0,q=(X,Y)=>out.v[(Y*out.w+X)*3+j];far=(q(x0,y0)*(1-a)+q(x1,y0)*a)*(1-b)+(q(x0,y1)*(1-a)+q(x1,y1)*a)*b;}v[i*3+j]=(k?l.v[i*4+j]/k:0)*t+far*(1-t);}}out={w:l.w,h:l.h,v};}
 return repaint(img,p=>{for(let i=0;i<w*h;i++){for(let j=0;j<3;j++)p[i*4+j]=out.v[i*3+j];p[i*4+3]=255;}});
}
function usualColour(c){const d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data;return [0,1,2].map(k=>{const all=[];for(let i=0;i<d.length;i+=28)if(d[i+3]>250&&d[i]<215)all.push(d[i+k]);return all.sort((a,b)=>a-b)[all.length>>1];});}
// plain cloth: brushwork only where it meets the front, one even colour across her back
const evened=(c,s,usual)=>repaint(c,p=>{for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const i=(y*s.w+x)*4,dx=x-s.cx,dy=y-s.cy,k=1-smooth(.62,.98,Math.hypot(dx,dy)/radius(s,Math.atan2(dy,dx)));for(let j=0;j<3;j++)p[i+j]+=(usual[j]-p[i+j])*k;}});
// a printed cloth has no opening behind: lay another piece of the same print over it, joined where the two agree best
function closed(c,cx,half=24,look=26){
 const w=c.width,h=c.height,src=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,x0=Math.round(cx);let best=null;
 const err=(x,y,d)=>{const a=(y*w+x)*4,b=(y*w+x+d)*4;if(x<0||x>=w||x+d<0||x+d>=w||src[a+3]<250||src[b+3]<250)return 90;let e=0;for(let k=0;k<3;k++)e+=Math.abs(src[a+k]-src[b+k]);return e;};
 const seam=(from,to,d)=>{const W=to-from;let row=new Float32Array(W);const back=[];for(let y=0;y<h;y++){const next=new Float32Array(W),b=new Int16Array(W);for(let i=0;i<W;i++){let k=i;for(const j of [i-1,i+1])if(j>=0&&j<W&&row[j]<row[k])k=j;b[i]=k;next[i]=row[k]+err(from+i,y,d);}back.push(b);row=next;}
  let i=row.indexOf(Math.min(...row));const cost=row[i],path=[];for(let y=h-1;y>=0;y--){path[y]=from+i;i=back[y][i];}return {cost,path};};
 for(let d=half*2+look*2;d<w*.42;d+=6)for(const D of [d,-d]){const a=seam(x0-half-look,x0-half,D),b=seam(x0+half,x0+half+look,D);if(!best||a.cost+b.cost<best.cost)best={cost:a.cost+b.cost,a:a.path,b:b.path,D};}
 if(!best)return c;
 return repaint(c,p=>{for(let y=0;y<h;y++)for(let x=best.a[y]-1;x<=best.b[y]+1;x++){const i=(y*w+x)*4,o=(y*w+x+best.D)*4;if(src[o+3]<250)continue;const k=Math.min(1,(Math.min(x-best.a[y],best.b[y]-x)+1.5)/3);for(let j=0;j<3;j++)p[i+j]=src[i+j]*(1-k)+src[o+j]*k;}});
}
// every cloud and moon that the opening cuts through, whole: better none there than half of one
function halved(s,light,reach){
 const {w,h}=s,d=s.c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data,out=new Uint8Array(w*h),todo=[],is=i=>d[i*4+3]>200&&light(d[i*4],d[i*4+1],d[i*4+2]);
 const add=i=>{if(!out[i]&&is(i)){out[i]=1;todo.push(i);}};for(let y=0;y<h;y++)for(let x=Math.max(0,Math.round(s.cx-reach));x<s.cx+reach;x++)add(y*w+x);
 while(todo.length){const i=todo.pop(),x=i%w;if(x>0)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}return out;
}
function backOf(name,s){
 const usual=usualColour(s.c),lum=(r,g,b)=>r*.3+g*.59+b*.11;
 if(name==='overalls')return evened(filled(s.c,(r,g,b)=>Math.hypot(r-usual[0],g-usual[1],b-usual[2])>20),s,usual);
 if(name==='sk_shirt')return filled(closed(s.c,s.cx),(r,g,b)=>lum(r,g,b)<70);
 if(name.startsWith('leg'))return filled(s.c,(r,g,b,x,y)=>y<s.h*.42&&lum(r,g,b)<lum(...usual)-16);
 const dark=name==='sk_shirt'?100:lum(...usual)-14,line=(r,g,b)=>lum(r,g,b)<dark;
 if(name==='xm_dress'){                    // the belt goes round; its buckle does not
  const c=canvasOf(s.c),g=c.getContext('2d',{willReadFrequently:true}),d=g.getImageData(0,0,s.w,s.h).data,box=[1e4,1e4,0,0];for(let i=0;i<s.w*s.h;i++)if(d[i*4]>200&&d[i*4+1]>150&&d[i*4+2]<110&&d[i*4+3]>250){const x=i%s.w,y=Math.floor(i/s.w);box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y);}
  const x0=box[0]-4,y0=box[1]-3;g.drawImage(s.c,x0-14,y0,1,box[3]-y0+4,x0,y0,box[2]-x0+5,box[3]-y0+4);
  // band, belt and skirt run straight out to the sides; above the band there is only band
  return repaint(c,p=>{const W=s.w;for(let y=0;y<s.h;y++){let a=0,b=W-1;while(a<W&&p[(y*W+a)*4+3]<251)a++;while(b>a&&p[(y*W+b)*4+3]<251)b--;if(b-a<40)continue;a+=12;b-=12;for(let x=0;x<W;x++)if(x<a||x>b||p[(y*W+x)*4+3]<251)for(let k=0;k<4;k++)p[(y*W+x)*4+k]=k===3?255:p[(y*W+(x<a?a:x>b?b:a))*4+k];}
   const band=Math.round(s.h*.25);for(let y=0;y<band;y++)p.copyWithin(y*W*4,band*W*4,(band+1)*W*4);});}
 const skin=name==='torso'?(r,g,b)=>r>b-22&&lum(r,g,b)<214:()=>false;
 const half=name==='torso'?halved(s,(r,g,b)=>lum(r,g,b)>lum(...usual)+12,34):null;
 return filled(s.c,(r,g,b,x,y)=>skin(r,g,b)||line(r,g,b)||!!half&&half[y*s.w+x]===1);
}
const plainFeet=img=>repaint(img,p=>{for(let i=0;i<p.length;i+=4)if(p[i]>p[i+2]+25){p[i]=0xf1;p[i+1]=0xc6;p[i+2]=0x88;}});
function clothTone(p){let r=0,g=0,b=0,n=0;for(let i=0;i<p.length;i+=4)if(p[i+3]>200&&p[i]<150){r+=p[i];g+=p[i+1];b+=p[i+2];n++;}return [r/n,g/n,b/n];}
// the same overalls in another colour: stitches stay, lettering and buttons keep their own colour
export function dyed(img,hex){const to=new T.Color(hex).convertLinearToSRGB(),rgb=[to.r*255,to.g*255,to.b*255];return repaint(img,p=>{const tone=clothTone(p),mean=(tone[0]+tone[1]+tone[2])/3;for(let i=0;i<p.length;i+=4){const v=(p[i]+p[i+1]+p[i+2])/3,cloth=1-smooth(150,185,p[i]);for(let k=0;k<3;k++)p[i+k]=p[i+k]*(1-cloth)+Math.min(255,rgb[k]*Math.pow(v/mean,.8))*cloth;}});}

// Every part of one drawn figure as a shape standing at rest. `on` is the torso the clothes lie on.
export function figure(parts,images,{on,bare,chin:ownChin}={}){
 const feet=Math.max(...Object.entries(bare??parts).filter(([n])=>n.startsWith('leg')).map(([,p])=>p.y+p.h)),at=(x,y)=>[x-MIDDLE,feet-y];
 const base=bare??parts,chin=ownChin??(base.head?base.head.y+base.head.h:null),out={},joints={};
 for(const [n,side]of [['arm_left',-1],['arm_right',1]]){const p=base[n];if(p)joints[n]=at(p.px,p.py);}
 const headAt=base.head?at(base.head.px,base.head.py):null;
 const toHead=g=>{g.translate(-headAt[0],-headAt[1],0);g.scale(HEAD,HEAD,HEAD);g.translate(headAt[0],headAt[1]-HEAD_DOWN,0);return g;};
 const torso=on??(parts.torso&&{s:outline(images.torso,16),p:parts.torso});
 const lies=(x,y)=>{const [depth,,e]=BULK.torso,dx=x-torso.p.x-torso.s.cx,dy=y-torso.p.y-torso.s.cy,r=Math.hypot(dx,dy)/radius(torso.s,Math.atan2(dy,dx));if(r>=1.05)return 0;const q=Math.pow(Math.min(1,r*.97),1/e);return (depth*Math.pow(Math.sqrt(1-q*q),e)+9)*(1-smooth(1,1.05,r));};
 for(const [name,p]of Object.entries(parts)){
  if(FACE.includes(name)||name.startsWith('ear'))continue;
  const limb=/^(arm|leg|s._sleeve)/.test(name),painted=!parts.head&&/^(leg|torso)/.test(name),fur=!painted&&/^(arm|leg|torso|head)/.test(name),img=painted?plainFeet(images[name]):images[name],s=outline(img,fur?(name==='head'?2:16):3);if(name==='torso'&&fur){const flat=soften(s.R,70);s.R=s.R.map((r,i)=>r+(flat[i]-r)*smooth(.3,.75,-Math.sin(i/s.N*Math.PI*2)));}
  const bulk=BULK[name],middle=!limb&&name!=='head';
  const cloth=!fur&&!painted,thin=middle&&chin?y=>.3+.7*smooth(0,1,(p.y+s.cy+y-chin+95)/150):null;
  let g;if(name==='head'){out.rho=headRadius(s);out.headAt=[p.x+s.cx,p.y+s.cy,bulk[1]];out.headScale=HEAD;out.headDepth=bulk[1]*HEAD;g=headShape(out.rho);}else if(cloth&&middle){
   const ox=p.x+s.cx,oy=p.y+s.cy,reach=a=>{let far=0;for(let r=4;r<260;r+=2){const x=ox+Math.cos(a)*r-torso.p.x-torso.s.cx,y=oy+Math.sin(a)*r-torso.p.y-torso.s.cy;if(Math.hypot(x,y)<radius(torso.s,Math.atan2(y,x)))far=r;}return far;};
   g=clothing(s,bulk,(x,y)=>lies(ox+x,oy+y),thin,reach,{rim:name==='sk_shorts'?28:15,over:name==='sk_shirt'?7:0,open:name==='overalls'});}else g=balloon(s,bulk,null,thin,30,painted?14:7);
  if(fur&&name.startsWith('leg')){const q=g.attributes.position;let top=0;for(let i=0;i<q.count;i++)top=Math.max(top,q.getY(i));for(let i=0;i<q.count;i++){const f=1-.5*smooth(0,1,q.getY(i)/top+.1);q.setXYZ(i,q.getX(i)*f,q.getY(i),q.getZ(i)*f);}g.computeVertexNormals();}   // the hidden top of a bare leg, or it comes out through her clothes
  const [x,y]=at(p.x+s.cx,p.y+s.cy);g.translate(x,y,bulk[1]);
  if(name==='head')toHead(g);else if(/^arm|sleeve/.test(name)){const side=/left|_l$/.test(name)?'arm_left':'arm_right';g.translate(joints[side][0]*(ARMS_IN-1),0,0);}else g.scale(STOUT,1,1);
  const frontOf=(c,ink)=>name==='overalls'?backMaterial(filled(c,()=>false),ink):clothMaterial(c),material=fur?inked(new T.MeshStandardMaterial({color:FUR,roughness:.92}),s.ink):frontOf(s.c,s.ink);
  out[name]={g,material:!middle&&!painted?material:cloth?[material,backMaterial(backOf(name,s),s.ink)]:painted?[material,clothMaterial(backOf(name,s))]:[material,material],ink:s.ink,image:s.c};if(!middle&&!painted)g.clearGroups();
  if(name==='overalls')out[name].dye=hex=>[frontOf(dyed(s.c,hex),out[name].dye.ink(hex)),backMaterial(backOf('overalls',{...s,c:dyed(s.c,hex)}),out[name].dye.ink(hex))];
  if(name==='overalls')out[name].dye.ink=hex=>new T.Color(hex).multiplyScalar(.35);
  if(name==='torso')out.on={s,p};
 }
 if(parts.head){
  const [hx,hy,hz]=out.headAt,place=(g,x,y,z)=>{const [a,b]=at(x,y);g.translate(a,b,z);return toHead(g);};
  const near=out.near={headRho:{value:radiusMap(out.rho)},toHead:{value:new T.Matrix4()},ids:{value:null},idDot:{value:new T.Vector2()},dotsPerMetre:{value:1}};
  for(const [n,side]of [['ear_left',-1],['ear_right',1]]){const ink=out.head.ink;out[n]={g:place(earShape(side,out.rho),hx,hy,hz),ups:EAR_STEPS.map(u=>place(earShape(side,out.rho,u),hx,hy,hz)),material:seamed(new T.MeshStandardMaterial({color:FUR,roughness:.92}),ink,near),ink};}
  const surface=(x,y)=>{let lo=0,hi=260;const dx=x-hx,dy=y-hy;for(let k=0;k<22;k++){const m=(lo+hi)/2,l=Math.hypot(dx,dy,m);if(l<out.rho(dx/l,dy/l,m/l))lo=m;else hi=m;}return hz+lo;};
  // a piece of her face lying on the curve of her head, around its own middle
  out.onFace=(x,y,w,h,lift)=>{const g=new T.PlaneGeometry(w,h,14,14),p=g.attributes.position,z=surface(x,y);for(let i=0;i<p.count;i++)p.setZ(i,(surface(x+p.getX(i),y-p.getY(i))-z+lift));g.computeVertexNormals();g.scale(HEAD,HEAD,HEAD);const [a,b]=at(x,y);return {g,at:[(a-headAt[0])*HEAD+headAt[0],(b-headAt[1])*HEAD+headAt[1]-HEAD_DOWN,z*HEAD]};};
 }
 out.joints={arm_left:joints.arm_left&&[joints.arm_left[0]*ARMS_IN,joints.arm_left[1]],arm_right:joints.arm_right&&[joints.arm_right[0]*ARMS_IN,joints.arm_right[1]]};
 return out;
}
