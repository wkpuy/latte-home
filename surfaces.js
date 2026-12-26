import * as T from 'three';
import {pictureOnce} from './picture.js?v=look43';
import {CARE,BISTRO,FOOD,WEAR,WEAR_ROOFS,CINEMA,MUSIC,KARAOKE,PET_ROW} from './house-layout.js?v=look43';
import {HOOD,HOMES} from './hood-data.js?v=look43';
// What things outside and in are made of. Each material carries its own small drawn texture and lays it by where a
// surface stands in the world, so a merged street needs no unwrapping, and all of them get wet in the same rain.
export const roll=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
export const air={uTime:{value:0},uWet:{value:0},uSnow:{value:0},uCloud:{value:0},uWind:{value:.5},uSkyLow:{value:new T.Color('#c3cacd')}};

// One tile of noise serves the clouds, their shadows, the puddles and the patches in the grass.
const N=256;let noiseData=null,noiseTexture=null;
function fbm(seed,base){const out=new Float32Array(N*N);let amp=1;
 for(let o=0,cells=base;o<5;o++,cells*=2,amp*=.52){const r=roll(seed+o*77),g=Float32Array.from({length:cells*cells},r),s=t=>t*t*(3-2*t);
  for(let y=0;y<N;y++){const fy=y/N*cells,iy=Math.floor(fy),ty=s(fy-iy);for(let x=0;x<N;x++){const fx=x/N*cells,ix=Math.floor(fx),tx=s(fx-ix),at=(i,j)=>g[(j%cells)*cells+i%cells];
   out[y*N+x]+=amp*((at(ix,iy)*(1-tx)+at(ix+1,iy)*tx)*(1-ty)+(at(ix,iy+1)*(1-tx)+at(ix+1,iy+1)*tx)*ty);}}}
 let lo=Infinity,hi=-Infinity;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v);}return out.map(v=>(v-lo)/(hi-lo));}
function prepareNoise(){if(noiseData)return;const a=fbm(11,4),b=fbm(29,6);noiseData=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){noiseData[i*4]=a[i]*255;noiseData[i*4+1]=b[i]*255;noiseData[i*4+3]=255;}}
export function noise(){if(noiseTexture)return noiseTexture;prepareNoise();noiseTexture=new T.DataTexture(noiseData,N,N);noiseTexture.wrapS=noiseTexture.wrapT=T.RepeatWrapping;noiseTexture.magFilter=T.LinearFilter;noiseTexture.minFilter=T.LinearMipmapLinearFilter;noiseTexture.generateMipmaps=true;noiseTexture.needsUpdate=true;return noiseTexture;}
export function noiseAt(u,v,channel=0){prepareNoise();const x=((Math.floor(u*N)%N)+N)%N,y=((Math.floor(v*N)%N)+N)%N;return noiseData[(y*N+x)*4+channel]/255;}

const textures=new Map();
export function draw(key,w,h,paint){if(textures.has(key))return textures.get(key);const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d',{willReadFrequently:true}),w,h);const t=pictureOnce(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;textures.set(key,t);return t;}
const grey=(v,warm=0)=>`rgb(${Math.min(255,v+warm)|0},${v|0},${Math.max(0,v-warm*1.4)|0})`;
// Anything drawn over an edge is drawn again on the far side, so no seam shows where a tile meets itself.
function wrapped(c,w,h,x,y,r,f){for(const dx of [-w,0,w])for(const dy of [-h,0,h]){if(x+dx<-r||x+dx>w+r||y+dy<-r||y+dy>h+r)continue;c.save();c.translate(x+dx,y+dy);f();c.restore();}}
function speckle(c,w,h,r,count,size,strength){for(let i=0;i<count;i++){const v=r()<.5?0:255;c.fillStyle=`rgba(${v},${v},${v},${r()*strength})`;const s=size*(.4+r());c.fillRect(r()*w,r()*h,s,s);}}
function blotches(c,w,h,r,count,size,strength,tone='60,45,30'){for(let i=0;i<count;i++){const s=size*(.4+r()),a=r()*strength;wrapped(c,w,h,r()*w,r()*h,s,()=>{const g=c.createRadialGradient(0,0,0,0,0,s);g.addColorStop(0,`rgba(${tone},${a})`);g.addColorStop(1,`rgba(${tone},0)`);c.fillStyle=g;c.fillRect(-s,-s,s*2,s*2);});}}
const PAINT={
 // trodden and wind-blown: soft hollows in blue, and a grain so fine that it only glitters
 snow:[512,512,(c,w,h)=>{const r=roll(11);c.fillStyle='#fbfcff';c.fillRect(0,0,w,h);for(let i=0;i<90;i++){const x=r()*w,y=r()*h,q=18+r()*46,b=i%2;for(const dx of [-w,0,w])for(const dy of [-h,0,h]){const g=c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,q);g.addColorStop(0,b?'rgba(196,212,238,.20)':'rgba(255,255,255,.5)');g.addColorStop(1,b?'rgba(196,212,238,0)':'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x+dx-q,y+dy-q,q*2,q*2);}}for(let i=0;i<5200;i++){c.fillStyle=i%3?'rgba(178,198,230,.22)':'rgba(255,255,255,.9)';c.fillRect(r()*w,r()*h,1+r()*1.4,1+r()*1.4);}}],
 plaster:[512,512,(c,w,h)=>{const r=roll(3);c.fillStyle='#f3efe8';c.fillRect(0,0,w,h);blotches(c,w,h,r,60,70,.10);speckle(c,w,h,r,9000,2.2,.07);for(let i=0;i<120;i++){c.strokeStyle=`rgba(70,55,40,${r()*.06})`;c.lineWidth=1+r()*2;c.beginPath();const x=r()*w,y=r()*h;c.arc(x,y,12+r()*50,r()*6,r()*6+.9);c.stroke();}}],
 wood:[256,512,(c,w,h)=>{const r=roll(41);c.fillStyle='#f3e9dc';c.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=r()*w,k=1+Math.floor(r()*2),sway=3+r()*7;c.strokeStyle=`rgba(80,48,20,${.05+r()*.16})`;c.lineWidth=.6+r()*2;wrapped(c,w,h,x,h/2,20,()=>{c.beginPath();for(let y=0;y<=h;y+=16)c.lineTo(Math.sin(y/h*Math.PI*2*k+i)*sway,y-h/2);c.stroke();});}for(let i=0;i<4;i++)wrapped(c,w,h,r()*w,r()*h,24,()=>{for(let q=6;q>0;q--){c.strokeStyle='rgba(70,38,14,.16)';c.lineWidth=1.3;c.beginPath();c.ellipse(0,0,q*1.7,q*3.6,.1,0,7);c.stroke();}});speckle(c,w,h,r,1500,1.6,.06);}],
 bark:[256,512,(c,w,h)=>{const r=roll(17);c.fillStyle='#cfc4b6';c.fillRect(0,0,w,h);for(let i=0;i<420;i++){const x=r()*w,y=r()*h,l=30+r()*90;c.lineWidth=1.5+r()*5;c.strokeStyle=r()<.6?`rgba(40,28,18,${.18+r()*.4})`:`rgba(255,245,230,${r()*.25})`;wrapped(c,w,h,x,y,l,()=>{c.beginPath();c.moveTo(0,-l/2);c.quadraticCurveTo((r()-.5)*16,0,(r()-.5)*6,l/2);c.stroke();});}}],
 // Courses run down the slope; the shadow under each lip is what the eye reads as a roof.
 roof:[512,512,(c,w,h)=>{const r=roll(5),rows=8,cols=8,rh=h/rows,cw=w/cols;c.fillStyle='#55483f';c.fillRect(0,0,w,h);for(let y=0;y<rows;y++)for(let x=-1;x<=cols;x++){const seed=roll(100+y*31+((x+cols)%cols)*7),v=180+seed()*70,x0=x*cw+(y%2)*cw/2+1.5,y0=y*rh;const g=c.createLinearGradient(0,y0,0,y0+rh);g.addColorStop(0,grey(v*.55));g.addColorStop(.18,grey(v*.86,4));g.addColorStop(.8,grey(v,6));g.addColorStop(1,grey(Math.min(255,v*1.1),6));c.fillStyle=g;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+cw-3,y0);c.lineTo(x0+cw-3,y0+rh-9);c.quadraticCurveTo(x0+cw/2,y0+rh+3,x0,y0+rh-9);c.fill();}speckle(c,w,h,r,5000,2,.10);blotches(c,w,h,r,14,60,.14,'40,60,30');}],
 cobble:[512,512,(c,w,h)=>{const r=roll(9),rows=8,rh=h/rows;c.fillStyle='#8d8171';c.fillRect(0,0,w,h);speckle(c,w,h,r,6000,2,.2);for(let y=0;y<rows;y++){const n=7,cw=w/n;for(let i=0;i<n;i++){const x=(i+.5+(y%2)*.5)*cw,q=roll(300+y*17+i*5),v=196+q()*52,a=cw*.46,b=rh*.45;wrapped(c,w,h,x+(q()-.5)*4,(y+.5)*rh,cw,()=>{const g=c.createRadialGradient(-a*.25,-b*.3,2,0,0,a*1.15);g.addColorStop(0,grey(v+14,4));g.addColorStop(.7,grey(v,5));g.addColorStop(1,grey(v*.62,5));c.fillStyle=g;c.beginPath();c.roundRect(-a+q()*2,-b+q()*2,a*2-3,b*2-3,b*.62);c.fill();});}}speckle(c,w,h,r,4000,1.8,.09);}],
 stone:[512,512,(c,w,h)=>{const r=roll(13);c.fillStyle='#e6e0d6';c.fillRect(0,0,w,h);blotches(c,w,h,r,70,60,.06,'70,64,56');blotches(c,w,h,r,40,40,.10,'255,250,240');speckle(c,w,h,r,12000,2.4,.13);for(let i=0;i<9;i++){c.strokeStyle=`rgba(60,52,44,${.1+r()*.14})`;c.lineWidth=.8+r();let x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);for(let k=0;k<7;k++){x+=(r()-.5)*50;y+=(r()-.5)*50;c.lineTo(x,y);}c.stroke();}}],
 brick:[512,512,(c,w,h)=>{const r=roll(15),rows=12,rh=h/rows,cw=w/6;c.fillStyle='#d8cfc2';c.fillRect(0,0,w,h);for(let y=0;y<rows;y++)for(let x=-1;x<=6;x++){const q=roll(500+y*13+((x+6)%6)*3),v=178+q()*60;c.fillStyle=grey(v,8);c.fillRect(x*cw+(y%2)*cw/2+2.5,y*rh+2.5,cw-5,rh-5);}speckle(c,w,h,r,9000,2.2,.14);}],
 soil:[512,512,(c,w,h)=>{const r=roll(19);c.fillStyle='#9d8f80';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const s=2+r()*9,v=90+r()*150;wrapped(c,w,h,r()*w,r()*h,s,()=>{const g=c.createRadialGradient(-s*.3,-s*.3,0,0,0,s);g.addColorStop(0,grey(v+25,6));g.addColorStop(1,grey(v*.5,6));c.fillStyle=g;c.beginPath();c.ellipse(0,0,s,s*(.6+r()*.4),r()*3,0,7);c.fill();});}}],
 grass:[512,512,(c,w,h)=>{const r=roll(23);c.fillStyle='#a9b090';c.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const l=6+r()*15,a=-Math.PI/2+(r()-.5)*1.9,v=120+r()*135,x=r()*w,y=r()*h,t=r();c.strokeStyle=t<.12?`rgba(${v+20},${v*.95},${v*.6},.6)`:`rgba(${v*.88},${v},${v*.66},.55)`;c.lineWidth=.8+r()*1.3;wrapped(c,w,h,x,y,l,()=>{c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a)*l*.6,Math.sin(a)*l*.5,Math.cos(a)*l,Math.sin(a)*l*.9);c.stroke();});}}],
 // Sand: grains of three colours, and the low ridges the wind leaves.
 sand:[512,512,(c,w,h)=>{const r=roll(29);c.fillStyle='#ece6da';c.fillRect(0,0,w,h);for(let i=0;i<26;i++){const y=i*h/26,a=.05+r()*.05;wrapped(c,w,h,w/2,y,w,()=>{for(const [k,tone]of [[0,`rgba(90,70,45,${a})`],[7,`rgba(255,252,240,${a*1.6})`]]){c.strokeStyle=tone;c.lineWidth=5;c.beginPath();for(let x=-w/2;x<=w/2;x+=16)c.lineTo(x,k+Math.sin(x/w*Math.PI*4+i)*6+Math.sin(x/w*Math.PI*10+i*2)*2);c.stroke();}});}blotches(c,w,h,r,40,50,.05,'120,90,55');speckle(c,w,h,r,26000,1.8,.20);}],
 tile:[512,512,(c,w,h)=>{const r=roll(27),n=4,s=w/n;c.fillStyle='#b9b4aa';c.fillRect(0,0,w,h);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=238+r()*14;const g=c.createLinearGradient(x*s,y*s,x*s+s,y*s+s);g.addColorStop(0,grey(v,1));g.addColorStop(1,grey(v-9,1));c.fillStyle=g;c.beginPath();c.roundRect(x*s+3,y*s+3,s-6,s-6,7);c.fill();}for(let i=0;i<26;i++){c.strokeStyle=`rgba(120,125,125,${r()*.09})`;c.lineWidth=1+r()*3;let x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);for(let k=0;k<5;k++)c.lineTo(x+=(r()-.3)*60,y+=(r()-.3)*60);c.stroke();}}],
 cloth:[128,128,(c,w,h)=>{const r=roll(31);c.fillStyle='#ece7df';c.fillRect(0,0,w,h);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const over=(x+y)%2,v=216+r()*34;c.fillStyle=grey(over?v:v-34,2);c.fillRect(x*4+.4,y*4+.4,3.4,3.4);}}],
 metal:[128,128,(c,w,h)=>{const r=roll(37);c.fillStyle='#eeeeee';c.fillRect(0,0,w,h);for(let i=0;i<300;i++){c.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.05})`;c.fillRect(0,r()*h,w,1);}}],
 paint:[256,256,(c,w,h)=>{const r=roll(43);c.fillStyle='#f7f4ee';c.fillRect(0,0,w,h);for(let i=0;i<160;i++){c.strokeStyle=`rgba(90,75,55,${r()*.055})`;c.lineWidth=1+r()*2;const x=r()*w;c.beginPath();c.moveTo(x,0);c.lineTo(x+(r()-.5)*3,h);c.stroke();}}],
};
// tiles per metre across and along, depth of the relief, roughness, metalness
const KIND={snow:[.5,.5,.5,.9],plaster:[.5,.5,.5,.95],wood:[1.5,.7,.35,.68],bark:[2.2,1.2,1.6,.95],roof:[.55,.55,1.5,.82],cobble:[.62,.62,1.4,.82],stone:[.7,.7,.7,.86],brick:[1.1,1.1,.9,.92],soil:[1.1,1.1,2.2,1],grass:[.62,.62,1.3,1],tile:[.72,.72,.35,.3],sand:[.55,.55,1.1,1],cloth:[7,7,.35,1],metal:[2,2,.05,.38,.75],paint:[1.2,1.2,.12,.6]};

// how readily snow stays on it; what is walked on is swept now and then
const SNOW={roof:1,grass:1,soil:1,brick:.9,bark:.8,cobble:.66,stone:.72,wood:.6};
const HEAD=`uniform sampler2D sTex,sNoise;uniform vec2 sScale;uniform float sBump,sGround,sSnow,uSnow,uWet,uTime,uCloud;uniform vec3 sAxis,uSkyLow;varying vec3 vWp,vWn;
vec2 sUv;float sPud,sWet,sLie;
float sHeight(vec2 uv){return dot(texture2D(sTex,uv).rgb,vec3(.333));}
// The house has no roof to look at, but it has one: nothing inside its walls gets wet.
// Dry under a roof: her own house, and the shops in town.
float sIn(vec4 r){return step(r.x,vWp.x)*step(vWp.x,r.y)*step(r.z,vWp.z)*step(vWp.z,r.w)*step(vWp.y,1.6);}
float sOpen(){if(vWp.x<-6.5&&vWp.z>18.&&${[CARE,BISTRO,FOOD,CINEMA,MUSIC,KARAOKE,...PET_ROW,...WEAR_ROOFS].map(r=>`sIn(vec4(${[r.x0,r.x1,r.z0,r.z1].map(v=>v.toFixed(3)).join(',')}))`).join('+')}>.5)return 0.;if(vWp.z<${(HOOD.z+HOOD.deep).toFixed(2)}&&vWp.z>${(HOOD.z-HOOD.deep).toFixed(2)}&&vWp.y<1.6&&vWp.x>${(HOMES[0].x-HOOD.half).toFixed(2)}&&vWp.x<${(HOMES[4].x+HOOD.half).toFixed(2)}&&mod(vWp.x-(${(HOMES[0].x-HOOD.half).toFixed(2)}),${HOOD.gap.toFixed(2)})<${(HOOD.half*2).toFixed(2)})return 0.;vec2 a=smoothstep(vec2(8.62,3.06),vec2(8.9,3.3),vec2(abs(vWp.x),vWp.z));return max(max(max(a.x,a.y),smoothstep(4.12,4.35,-vWp.z)),step(2.24,vWp.y));}
`;
const COLOUR=`{vec3 sn=normalize(vWn),sv=sAxis,st;
 if(dot(sv,sv)<.5){st=abs(sn.y)>.985?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),sn));sv=cross(sn,st);}else{st=cross(sv,sn);st=length(st)<.15?vec3(.7,.1,.7):normalize(st);}
 sUv=vec2(dot(vWp,st),dot(vWp,sv))*sScale;vec3 tone=texture2D(sTex,sUv).rgb;
 if(sGround>.5){vec3 far=texture2D(sTex,sUv*.23+.37).rgb;tone=mix(tone,far,.4)*1.25;float a=texture2D(sNoise,vWp.xz*.031).r,b=texture2D(sNoise,vWp.xz*.093+.3).g;tone*=mix(.74,1.22,a);tone=mix(tone,tone*vec3(1.28,1.05,.66),smoothstep(.5,.78,b)*.7);}
 diffuseColor.rgb*=tone;
 float open=sOpen(),up=smoothstep(.45,.95,sn.y);
 diffuseColor.rgb*=1.-uCloud*open*smoothstep(.46,.66,texture2D(sNoise,vWp.xz*.016+uTime*vec2(.0035,.0012)).r);
 sWet=uWet*open*(.35+.65*up);sPud=step(vWp.y,.09)*step(.97,sn.y)*open*smoothstep(.672,.71,texture2D(sNoise,vWp.xz*.17+.11).g*.8+texture2D(sNoise,vWp.xz*.6).r*.2)*smoothstep(.35,.9,uWet)*smoothstep(38.,16.,distance(vWp,cameraPosition));
 diffuseColor.rgb*=1.-.40*sWet;diffuseColor.rgb*=1.-.35*sPud;
 sLie=0.;if(uSnow*sSnow>.01&&abs(vWp.x)<150.){float a=texture2D(sNoise,vWp.xz*.11+.2).g,b=texture2D(sNoise,vWp.xz*.021).r;sLie=open*smoothstep(.22,.55,sn.y)*smoothstep(.0,.34,uSnow*sSnow*1.55-.55-.42*a*(1.6-sSnow));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.73,.85)*(.80+.16*a+.26*b),sLie*.97);}}
`;
const RELIEF=`{float k=sBump*(1.-sPud)*(1.-.72*sLie)*.02;vec2 dx=dFdx(sUv),dy=dFdy(sUv);float h=sHeight(sUv);vec2 dH=vec2(sHeight(sUv+dx)-h,sHeight(sUv+dy)-h)*k;
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;
 normal=normalize(abs(det)*normal-sign(det)*(dH.x*r1+dH.y*r2));}
`;
const SHINE=`{float f=.04+.96*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);outgoingLight=mix(outgoingLight,uSkyLow,clamp(sPud*(.22+f)*.85,0.,1.));outgoingLight+=uSkyLow*sWet*f*.22;}
`;
const made=new Map();
export function surface(kind,color='#ffffff',{axis=null,scale=1,bump=1,roughness,metalness,ground=false,share=true,...more}={}){
 const key=share&&[kind,color,axis,scale,bump,roughness,metalness,ground].join('|');if(key&&made.has(key))return made.get(key);
 const [u,v,b,rough,metal=0]=KIND[kind],[w,h,paint]=PAINT[kind];
 const m=new T.MeshStandardMaterial({color,roughness:roughness??rough,metalness:metalness??metal,...more});
 const own={sTex:{value:draw('surface-'+kind,w,h,paint)},sNoise:{value:noise()},sScale:{value:new T.Vector2(u*scale,v*scale)},sBump:{value:b*bump},sGround:{value:ground?1:0},sSnow:{value:SNOW[kind]??0},sAxis:{value:new T.Vector3(axis==='x'?1:0,axis==='y'?1:0,axis==='z'?1:0)}};
 m.onBeforeCompile=shader=>{Object.assign(shader.uniforms,own,air);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp,vWn;').replace('#include <project_vertex>',`#include <project_vertex>
   {vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
   #ifdef USE_INSTANCING
   wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
   #endif
   vWp=(modelMatrix*wp).xyz;vWn=normalize(mat3(modelMatrix)*wn);}`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+HEAD).replace('#include <map_fragment>',COLOUR)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.3,sWet*.75),.05,sPud);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+RELIEF).replace('#include <opaque_fragment>',SHINE+'#include <opaque_fragment>');};
 m.customProgramCacheKey=()=>'surface';if(key)made.set(key,m);return m;}
// Water seen from above: the colour of what is under it straight down, the colour of the sky at a slant, and never quite still.
export function water(color='#4f7468',{opacity=.93,scale=1,calm=1}={}){const m=new T.MeshStandardMaterial({color,roughness:.06,metalness:.02,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,air,{sNoise:{value:noise()},sWave:{value:new T.Vector2(scale,calm)}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vWp;uniform sampler2D sNoise;uniform vec2 sWave;uniform float uTime,uWind,uWet;uniform vec3 uSkyLow;
   float swell(vec2 p){return texture2D(sNoise,p*.23+uTime*vec2(.011,.006)).r+texture2D(sNoise,p*.41-uTime*vec2(.008,.013)).g*.7;}`)
   .replace('#include <normal_fragment_maps>',`{vec2 p=vWp.xz*sWave.x;float e=.05,h=swell(p);vec3 n=normalize(vec3((h-swell(p+vec2(e,0.)))*(.5+uWind)*sWave.y*.9,1.,(h-swell(p+vec2(0.,e)))*(.5+uWind)*sWave.y*.9));normal=normalize(mat3(viewMatrix)*n);}`)
   .replace('#include <opaque_fragment>',`{float f=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);outgoingLight=mix(outgoingLight,uSkyLow,clamp(.10+f*.95,0.,.92));diffuseColor.a=mix(diffuseColor.a,1.,f);}
   #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'water';return m;}
