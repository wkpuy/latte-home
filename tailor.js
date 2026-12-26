import * as T from 'three';
import {pictureOnce} from './picture.js?v=look43';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// What a dressmaker needs: her measure, cloth to cut, skirts that flare, and ribbon to tie.
// Everything is in metres, at rest, on her own body; x is her left, z is in front of her.
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
export const roll=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
// ---------------------------------------------------------------- cloth
// One picture goes once round her: WIDE metres of cloth, her front in the middle, from FOOT up.
export const WIDE=1.2,FOOT=.05,TALL=.8;const DOTS=1600;
export function cloth(paint,{bump,rough=.92,shine=0,cut=false,side=T.DoubleSide,name}={}){
 const c=document.createElement('canvas');c.width=WIDE*DOTS;c.height=TALL*DOTS;const x=c.getContext('2d',{willReadFrequently:true});x.scale(DOTS,-DOTS);x.translate(WIDE/2,-FOOT-TALL);paint(x);
 const map=pictureOnce(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8;
 const m=new T.MeshStandardMaterial({map,roughness:rough,metalness:shine,side,...(cut?{alphaTest:.5}:{})});if(bump){m.bumpMap=weave(bump);m.bumpScale=bump==='twill'||bump==='plain'?.5:1.6;}return m;}
const weaves={};
// The way it is woven, felt rather than seen.
function weave(kind){if(weaves[kind])return weaves[kind];const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),d=x.createImageData(n,n);
 const high={plain:(u,v)=>.5+.25*Math.sin(u*TAU*16)*Math.sin(v*TAU*16),twill:(u,v)=>.5+.3*Math.sin((u+v)*TAU*16),rib:(u,v)=>.5+.5*Math.cos(u*TAU*8)*(.85+.15*Math.cos(v*TAU*16)),
  knit:(u,v)=>{const a=(u*8)%1,s=a<.5?1:-1,w=Math.abs((a*2)%1-.5)*2,t=(v*10+s*(a*2%1)*.7+10)%1;return (1-w*w)*(.55+.45*Math.sin(t*Math.PI));}}[kind];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const h=255*high(i/n,j/n);d.data.set([h,h,h,255],(j*n+i)*4);}x.putImageData(d,0,0);
 const t=pictureOnce(c);t.wrapS=t.wrapT=T.RepeatWrapping;const size={plain:.05,twill:.04,rib:.09,knit:.1}[kind];t.repeat.set(WIDE/size,TALL/size);return weaves[kind]=t;}
// ---------------------------------------------------------------- ways to print it
export const print={
 all:(x,color)=>{x.fillStyle=color;x.fillRect(-WIDE,-1,WIDE*2,3);},
 band:(x,y0,y1,color)=>{x.fillStyle=color;x.fillRect(-WIDE,y0,WIDE*2,y1-y0);},
 line:(x,pts,color,w=.004,dash)=>{x.save();x.strokeStyle=color;x.lineWidth=w;x.lineCap=x.lineJoin='round';if(dash)x.setLineDash(dash);x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();x.restore();},
 shape:(x,pts,color)=>{x.fillStyle=color;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();},
 // checks: [colour, width, at] threads laid both ways, so they are darker where they cross
 check:(x,size,threads)=>{for(const [color,w,at=0]of threads){x.fillStyle=color;for(let i=-Math.ceil(WIDE/size);i*size<WIDE;i++)x.fillRect((i+at)*size-w*size/2,-1,w*size,3);for(let j=-1;j*size<1.2;j++)x.fillRect(-WIDE,(j+at)*size-w*size/2,WIDE*2,w*size);}},
 daisies:(x,{gap=.062,size=.013,petals='#fffdf4',eye='#e9b23f',seed=5}={})=>{const r=roll(seed);for(let j=0;j*gap<TALL+.1;j++)for(let i=0;i<Math.round(WIDE/gap);i++){const a=-WIDE/2+(i+(j%2)/2+.3*(r()-.5))*WIDE/Math.round(WIDE/gap),b=FOOT+(j+.3*(r()-.5))*gap,k=size*(.75+r()*.5),turn=r()*6;x.fillStyle=petals;for(let p=0;p<8;p++){x.save();x.translate(a,b);x.rotate(turn+p*TAU/8);x.beginPath();x.ellipse(0,k*.68,k*.25,k*.46,0,0,TAU);x.fill();x.restore();}x.fillStyle=eye;x.beginPath();x.arc(a,b,k*.3,0,TAU);x.fill();}},
 dots:(x,{gap=.04,size=.007,color='#fff'}={})=>{x.fillStyle=color;const n=Math.round(WIDE/gap);for(let j=0;j*gap<TALL+.1;j++)for(let i=0;i<n;i++){x.beginPath();x.arc(-WIDE/2+(i+(j%2)/2)*WIDE/n,FOOT+j*gap*.8,size,0,TAU);x.fill();}},
 // softly darker in folds and along seams
 shade:(x,y0,y1,color='rgba(60,35,20,.16)')=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,color);g.addColorStop(1,color.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(-WIDE,Math.min(y0,y1),WIDE*2,Math.abs(y1-y0));}
};
// ---------------------------------------------------------------- her measure
export function measure(body){
 const p=body.geometry.attributes.position,index=body.geometry.index,bins=96,kept=new Map();
 const middle=(()=>{let lo=9,hi=-9;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-.5)<.03){lo=Math.min(lo,p.getZ(i));hi=Math.max(hi,p.getZ(i));}return (lo+hi)/2;})();
 // How far out she reaches at height y, by the angle from her front.
 function ring(y){const key=Math.round(y*200);if(kept.has(key))return kept.get(key);const r=new Float32Array(bins),at=key/200;
  for(let i=0;i<index.count;i+=3)for(let k=0;k<3;k++){const a=index.getX(i+k),b=index.getX(i+(k+1)%3),ya=p.getY(a),yb=p.getY(b);if((ya<at)===(yb<at))continue;const t=(at-ya)/(yb-ya),X=mix(p.getX(a),p.getX(b),t),Z=mix(p.getZ(a),p.getZ(b),t)-middle,j=Math.round((Math.atan2(X,Z)/TAU+1)*bins)%bins;r[j]=Math.max(r[j],Math.hypot(X,Z));}
  for(let pass=0;pass<bins&&r.some(v=>!v);pass++){const o=r.slice();for(let j=0;j<bins;j++)if(!o[j]){const a=o[(j+bins-1)%bins],b=o[(j+1)%bins];r[j]=a&&b?(a+b)/2:a||b;}}
  for(let pass=0;pass<3;pass++){const o=r.slice();for(let j=0;j<bins;j++)r[j]=Math.max(o[j]*.98,(o[(j+bins-1)%bins]+2*o[j]+o[(j+1)%bins])/4);}
  kept.set(key,r);return r;}
 const girth=(angle,y)=>{const u=((angle/TAU)%1+1)%1*bins,j=Math.floor(u),k=u-j,f=Math.floor(y*200)/200,g=y*200-Math.floor(y*200),one=r=>mix(r[j%bins],r[(j+1)%bins],k);return mix(one(ring(f)),one(ring(f+.005)),g);};
 const point=(angle,y,off=0)=>{const r=girth(angle,y)+off;return new T.Vector3(Math.sin(angle)*r,y,middle+Math.cos(angle)*r);};
 return {girth,point,middle};}
// Which bones carry a hanging cloth: her hips at the waist, her legs more and more towards the hem.
export function carried(g,body,legs=.7,flat){
 const names=body.skeleton.bones.map(b=>b.name),p=g.attributes.position,si=[],sw=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),up=flat??ease(.40,.58,y),leg=legs*(1-ease(.22,.42,y)),left=ease(-.07,.07,x);for(const [n,w]of [['Spine',up*(1-leg)],['Pelvis',(1-up)*(1-leg)],['Leg_L',leg*left],['Leg_R',leg*(1-left)]]){si.push(names.indexOf(n));sw.push(w);}}
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));return g;}
function worn(g,m,body){const o=new T.SkinnedMesh(g,m);o.name='ClothingLayer';o.frustumCulled=false;o.castShadow=true;o.bind(body.skeleton,body.bindMatrix);return o;}
// Rows and columns of points into a surface.
function sheet(rows,cols,at,uv){const pos=[],tex=[],idx=[];for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){pos.push(...at(i/cols,j/rows));tex.push(...(uv?.(i/cols,j/rows)??[i/cols,j/rows]));if(i<cols&&j<rows){const a=j*(cols+1)+i,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(idx);g.computeVertexNormals();return g;}
const sewShut=(g,rows,cols)=>{const n=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3();for(let j=0;j<=rows;j++){const s=j*(cols+1),e=s+cols;a.fromBufferAttribute(n,s).add(b.fromBufferAttribute(n,e)).normalize();n.setXYZ(s,...a);n.setXYZ(e,...a);}return g;};
// A cloth hanging round her from `top` to `hem`: it leaves her by `flare` at the hem, in `folds` of `deep`.
// `from`,`to`: angles from her front, when it does not go all the way round (an apron, a coat that is open).
export function hang(her,body,m,{top=.46,hem=.24,off=.03,flare=.06,folds=0,deep=.012,sharp=1,from=-Math.PI,to=Math.PI,legs=.7,rows=16,cols,wave=0,flat,edge,close=false}={}){
 const whole=to-from>TAU-.01,n=cols??Math.max(64,Math.round(folds*8*(to-from)/TAU));
 // `sat`: how it lies when she sits. A wide skirt does not stand out from her lap like a plate; it comes down on to it.
 const cut=sat=>sheet(rows,n,(u,v)=>{const a=mix(from,to,u),low=edge?edge(a,hem):hem,y=mix(top,low,v),fold=folds?Math.cos(a*folds):0,ruck=folds?Math.sign(fold)*Math.pow(Math.abs(fold),sharp):0;let r=0;for(const h of [y,Math.min(top,y+.03),Math.min(top,y+.07)])r=Math.max(r,her.girth(a,h));
  const front=(1+Math.cos(a))/2;r+=sat?off+(.012+.03*front)*v+Math.min(flare,.05)*.35*v+ruck*deep*(.2+.35*v):off+flare*Math.pow(v,1.15)+ruck*deep*(.25+.75*v)+wave*Math.sin(a*3+.6)*v;return [Math.sin(a)*r,y,her.middle+Math.cos(a)*r];},(u,v)=>[mix(from,to,u)/TAU+.5,(mix(top,hem,v)-FOOT)/TALL]);
 const g=cut(false);if(whole)sewShut(g,rows,n);const o=worn(close?asHerSkin(g,body):carried(g,body,legs,flat),m,body);
 if(flare>.03){const s=cut(true);if(whole)sewShut(s,rows,n);o.userData.lap=worn(asHerSkin(s,body),m,body);}
 return o;}
// Cloth that lies on her goes wherever the part of her under it goes, as trousers do.
function asHerSkin(g,body){const p=g.attributes.position,q=body.geometry.attributes.position,I=body.geometry.attributes.skinIndex,W=body.geometry.attributes.skinWeight,si=[],sw=[],rows=new Map(),deep=.03;
 for(let i=0;i<q.count;i++){const k=Math.floor(q.getY(i)/deep);if(!rows.has(k))rows.set(k,[]);rows.get(k).push(i);}
 // From all of her that is near, the nearest most, so that a hem stays one line.
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.floor(y/deep),near=[];let best=9;for(let r=k-2;r<=k+2;r++)for(const j of rows.get(r)??[]){const a=q.getX(j)-x,b=q.getY(j)-y,c=q.getZ(j)-z,d=a*a+b*b+c*c;near.push([d,j]);if(d<best)best=d;}
  const sum=new Map();for(const [d,j]of near){const w=Math.exp((best-d)/.0011);if(w<.01)continue;for(let n=0;n<4;n++){const b=I.getComponent(j,n);sum.set(b,(sum.get(b)??0)+w*W.getComponent(j,n));}}
  const top=[...sum].sort((a,b)=>b[1]-a[1]).slice(0,4);while(top.length<4)top.push([0,0]);const all=top.reduce((s,e)=>s+e[1],0)||1;for(const [b,w]of top){si.push(b);sw.push(w/all);}}
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));return g;}
// A soft roll round her: a rib, a belt, a scarf. `slope` lowers it in front.
export function hoop(her,body,m,{y=.5,thick=.012,tall,off=0,from=-Math.PI,to=Math.PI,slope=0,flat,legs=0,wobble=0,uv=1}={}){const n=96,h=tall??thick,whole=to-from>TAU-.01;
 const g=sheet(n,14,(u,v)=>{const a=mix(from,to,v),b=u*TAU,Y=y-slope*(Math.cos(a)+1)/2,r=her.girth(a,Math.max(.2,Y))+off+(Math.cos(b)*thick)*(1+wobble*Math.sin(a*5)),end=whole?1:Math.min(1,Math.sqrt(Math.max(0,1-Math.pow(Math.abs(v*2-1),24))));return [Math.sin(a)*mix(r-Math.cos(b)*thick,r,end),Y+Math.sin(b)*h*end*(1+wobble*Math.cos(a*7)),her.middle+Math.cos(a)*mix(r-Math.cos(b)*thick,r,end)];},(u,v)=>[v*uv,u]);
 return worn(carried(g,body,legs,flat),m,body);}
// ---------------------------------------------------------------- small things
export const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.75,...o});
export const gold=()=>mat('#dcb058',{metalness:.75,roughness:.32});
export const pearl=()=>mat('#fbf3e6',{roughness:.22,metalness:.12});
export function part(parent,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
export const cord=(pts,r,closed=false,n=48)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new T.Vector3(...p)),closed),n,r,8,closed);
export const box=(w,h,d,r=.01)=>new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2,h/2,d/2));
// A bow of stuffed ribbon, `w` across: two loops with a crease, a knot, and two tails unless they are not wanted.
export function bow(w,m,{tails=1,knot=m,puff=1,fall=.9}={}){const g=new T.Group(),loop=s=>{const o=sheet(18,28,(u,v)=>{const a=u*TAU,round=v>.72?Math.sqrt(Math.max(0,1-Math.pow((v-.72)/.28,2))):1,H=w*(.075+.215*Math.pow(Math.min(v/.72,1),.8))*round,D=w*(.055+.075*Math.sin(Math.min(1,v*1.15)*Math.PI*.62))*round*puff,c=Math.cos(a),crease=1-.16*Math.exp(-Math.pow(c/.16,2))*(1-v)*1.6;return [s*w*.5*v,H*c+w*.03*v,D*Math.sin(a)*crease];});if(s>0)o.index.array.reverse();o.computeVertexNormals();return o;};
 for(const s of [-1,1])part(g,loop(s),m);
 if(tails)for(const s of [-1,1]){const l=w*fall*.62,o=sheet(10,6,(u,v)=>{const x=(u-.5)*w*(.12+.13*v),notch=v>.9?-Math.abs(u-.5)*w*.13:0;return [s*(w*.05+v*w*.2)+x,-v*l+notch*(v-.9)*10+(v>.9?0:0),w*.02+.02*w*Math.sin(v*5+s)];});const t=part(g,o,Object.assign(m.clone(),{side:T.DoubleSide}));t.position.z=-w*.01;}
 const k=part(g,new T.SphereGeometry(w*.085,20,14),knot,0,0,w*.025);k.scale.set(.85,1.1,.9);return g;}
export function button(r,color){const g=new T.Group(),m=mat(color,{roughness:.4});part(g,new T.CylinderGeometry(r,r*1.04,r*.45,24),m).rotation.x=Math.PI/2;const rim=part(g,new T.TorusGeometry(r*.82,r*.16,8,24),m,0,0,r*.2);rim.castShadow=false;for(const [a,b]of [[-1,0],[1,0]])part(g,new T.CylinderGeometry(r*.13,r*.13,.001,8),mat('#5d4434'),a*r*.28,b,r*.24).rotation.x=Math.PI/2;return g;}
export function daisy(r,petals='#fffdf5',eye='#e8b13c'){const g=new T.Group(),one=new T.SphereGeometry(1,12,8);one.scale(r*.25,r*.42,r*.09);one.translate(0,r*.62,0);const all=[];for(let i=0;i<9;i++){const p=one.clone();p.rotateX(.22);p.rotateZ(i*TAU/9);all.push(p);}part(g,mergeGeometries(all),mat(petals,{roughness:.6}));const c=part(g,new T.SphereGeometry(r*.3,16,10),mat(eye,{roughness:.8}),0,0,r*.06);c.scale.z=.6;return g;}
export function starry(r,m){const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.52:r;s[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q);}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:r*.12,bevelEnabled:true,bevelThickness:r*.14,bevelSize:r*.12,bevelSegments:4});g.center();return new T.Mesh(g,m);}
export function heart(r,m){const s=new T.Shape();s.moveTo(0,-r*.95);s.bezierCurveTo(-r*1.35,-r*.1,-r*.95,r*.95,0,r*.42);s.bezierCurveTo(r*.95,r*.95,r*1.35,-r*.1,0,-r*.95);const g=new T.ExtrudeGeometry(s,{depth:r*.18,bevelEnabled:true,bevelThickness:r*.2,bevelSize:r*.16,bevelSegments:5,curveSegments:16});g.center();return new T.Mesh(g,m);}
export {sheet,worn,asHerSkin,mix,ease,TAU};
