import * as T from 'three';
import {offRoad} from './road-data.js?v=look42';
import {CARE,BISTRO,FOOD,WEAR,CINEMA,MUSIC,KARAOKE,PET_ROW} from './house-layout.js?v=look42';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {surface,air,noise,noiseAt,draw,roll} from './surfaces.js?v=look42';
import {HOUSE,GYM_WING,POOL} from './house-layout.js?v=look42';
import {HOOD,HOMES} from './hood-data.js?v=look42';
import {CAMP_ROOFS} from './camp-data.js?v=look42';
import {ORCHARD_ROOFS} from './orchard-data.js?v=look42';
import {SKI_ROOFS} from './ski-data.js?v=look42';
// Everything that grows, and everything that comes down from the sky.
const mix=T.MathUtils.lerp,ease=T.MathUtils.smoothstep,quiet=o=>{o.raycast=()=>{};return o;};
/* the shops in town keep the rain out too */
const inHouse=(x,z,pad=0)=>Math.abs(x)<HOUSE.x+.1+pad&&z>HOUSE.z0-.1-pad&&z<HOUSE.z1+.05+pad||x>8&&x<GYM_WING.x1+.1+pad&&z>GYM_WING.z0-.1-pad&&z<GYM_WING.z1+.05+pad;
// The four seasons as they look outdoors; the paler ones in weather-state belong to the badge and the calendar.
const YEAR=[
 {ground:'#9fb56a',blade:'#a9c06e',leaf:'#9dbb5e',warm:'#ccd986',fill:1,bloom:1},
 {ground:'#93a566',blade:'#9cb066',leaf:'#86a854',warm:'#b5c56c',fill:1,bloom:0},
 {ground:'#a39a58',blade:'#b3a45c',leaf:'#c9822f',warm:'#e2b04a',fill:.86,bloom:0},
 {ground:'#b9bfae',blade:'#b9b596',leaf:'#e4e9ee',warm:'#ffffff',fill:.20,bloom:0}];

// ---------------------------------------------------------------- sky
const SKY_VERTEX=`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const SKY_FRAGMENT=`varying vec3 vDir;uniform sampler2D uNoise;uniform vec3 uTop,uLow,uSun,uSunTone,uMoon,uLit,uShade;uniform float uCover,uTime,uNight,uDull;
float field(vec2 p){return texture2D(uNoise,p).r*.62+texture2D(uNoise,p*2.7+.31).g*.26+texture2D(uNoise,p*7.3+.77).r*.12;}
float heap(vec2 p){return textureLod(uNoise,p,0.).r*.56+textureLod(uNoise,p*3.,0.).g*.27+textureLod(uNoise,p*8.,0.).r*.17;}
vec3 pile(vec3 c,float az,float el,float n,float base,float top,float s,float day){vec2 q=vec2(az*n+uTime*.00003*n,el*n*.215);float h=heap(q),up=clamp((el-base)/(top-base),0.,1.),need=mix(.74,.545,min(1.,uCover*2.))+.30*up*up;
 float a=smoothstep(need,need+.045,h)*smoothstep(base*.75,base*1.35,el)*(1.-uDull),side=heap(q+vec2(.010,.020)),light=clamp(.50+(h-side)*3.4+up*.55-smoothstep(need+.05,need+.3,h)*.14,0.,1.);
 vec3 puff=mix(mix(uShade,uLow,.30),uLit,light);puff+=uSunTone*pow(s,8.)*.18*day;return mix(c,puff,a*mix(.97,.45,uNight)*smoothstep(0.,.05,el+base));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 d=normalize(vDir);float up=max(d.y,0.);vec3 c=mix(uLow,uTop,pow(up,.52));
 float s=max(dot(d,uSun),0.),day=1.-uNight;c+=uSunTone*(pow(s,7.)*.22+pow(s,90.)*.42)*day*(1.-uDull*.85);
 c=mix(c,vec3(1.,.985,.93)*1.15,smoothstep(.9990,.9996,s)*day*(1.-uDull));
 float m=dot(d,uMoon);c+=vec3(.75,.82,.95)*(smoothstep(.99885,.9993,m)*.95+pow(max(m,0.),60.)*.16)*uNight*(1.-uDull);
 if(uNight>.02&&d.y>.02){vec2 g=d.xz/(d.y+.35)*46.,cell=floor(g);float h=hash(cell);vec2 o=fract(g)-.5-(vec2(hash(cell+3.),hash(cell+7.))-.5)*.7;c+=vec3(.9,.94,1.)*step(.93,h)*smoothstep(.11,.0,length(o))*(.35+.65*fract(h*91.))*uNight*(1.-uDull)*smoothstep(.02,.25,d.y);}
 if(d.y>.005){vec2 p=d.xz/(d.y+.16)*.17+vec2(uTime*.0011,uTime*.0004);float n=field(p),edge=mix(.80,.24,uCover),a=smoothstep(edge,edge+mix(.17,.34,uDull),n);
  float toSun=field(p+normalize(uSun.xz+1e-4)*.022),thick=smoothstep(edge,edge+.42,n),light=clamp(.62+(n-toSun)*4.2-thick*.42,0.,1.);
  vec3 cloud=mix(uShade,uLit,light);cloud+=uSunTone*pow(s,10.)*(1.-thick)*.35*day*(1.-uDull);
  c=mix(c,cloud,a*smoothstep(.0,.16,d.y)*mix(.5,.98,uDull));}
 // Fair-weather cloud seen from the side: flat underneath, heaped on top, bright where the sun is.
 if(d.y>.004){float az=atan(d.z,d.x)/6.28318530718;c=pile(c,az,d.y,7.,.012,.10,s,day);c=pile(c,az+.37,d.y,3.,.060,.36,s,day);}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const tone=(...stops)=>stops.map(c=>new T.Color(c));
const [DAY_TOP,DAY_LOW,GOLD_TOP,GOLD_LOW,NIGHT_TOP,NIGHT_LOW,GREY_TOP,GREY_LOW,RAIN_TOP,RAIN_LOW,WHITE,LILAC,GOLDEN,SLATE,GLOOM,INK,DEEP]=tone('#3f7dc4','#cfe2ee','#6a86b4','#f6c592','#0b1424','#2a3a52','#94a0a9','#c6ced2','#69747d','#a3adb2','#ffffff','#a9b7c9','#ffc58c','#878f98','#5f6870','#1d2839','#141c2a');
function createSky(scene){
 const u={uNoise:{value:noise()},uTop:{value:new T.Color()},uLow:{value:new T.Color()},uSun:{value:new T.Vector3(0,1,0)},uSunTone:{value:new T.Color()},uMoon:{value:new T.Vector3(0,1,0)},uLit:{value:new T.Color()},uShade:{value:new T.Color()},uCover:{value:.3},uTime:{value:0},uNight:{value:0},uDull:{value:0}};
 const dome=quiet(new T.Mesh(new T.SphereGeometry(170,48,24),new T.ShaderMaterial({uniforms:u,vertexShader:SKY_VERTEX,fragmentShader:SKY_FRAGMENT,side:T.BackSide,depthWrite:false,fog:false})));dome.renderOrder=-10;dome.frustumCulled=false;dome.name='Sky';scene.add(dome);
 scene.fog=new T.Fog('#cfe0ea',34,120);
 return {dome,update({camera,time,night,low,mood,sun,moon}){
  const dull=ease(mood.cover,.5,.95),rain=mood.rain;dome.position.copy(camera.position);
  u.uTop.value.copy(DAY_TOP).lerp(GOLD_TOP,low*.8).lerp(GREY_TOP,dull*.92).lerp(RAIN_TOP,rain*.85).lerp(NIGHT_TOP,night);
  u.uLow.value.copy(DAY_LOW).lerp(GOLD_LOW,low*.85).lerp(GREY_LOW,dull*.88).lerp(RAIN_LOW,rain*.85).lerp(NIGHT_LOW,night);if(night)u.uTop.value.lerp(DEEP,night*dull*.6);
  u.uLit.value.copy(WHITE).lerp(GOLDEN,low*.65).lerp(GREY_LOW,dull*.75).lerp(RAIN_LOW,rain*.6).lerp(NIGHT_LOW,night*.93);
  u.uShade.value.copy(LILAC).lerp(SLATE,dull*.8).lerp(GLOOM,rain*.8).lerp(INK,night*.95);
  u.uSunTone.value.copy(WHITE).lerp(GOLDEN,.35+low*.65);u.uSun.value.copy(sun).normalize();u.uMoon.value.copy(moon).normalize();
  u.uCover.value=mood.cover;u.uDull.value=dull;u.uNight.value=night;u.uTime.value=time;
  scene.fog.color.copy(u.uLow.value);{const thick=Math.max(rain,(mood.snow??0)*.55);scene.fog.near=mix(46,16,thick);scene.fog.far=mix(165,80,thick);}air.uSkyLow.value.copy(u.uLow.value).lerp(u.uTop.value,.35);
  air.uTime.value=time;air.uWet.value=mood.wet;air.uSnow.value=mood.lie??0;air.uCloud.value=.36*(1-dull)*(1-night)*ease(mood.cover,.1,.35);air.uWind.value=.4+.35*dull+.5*rain;
  return dull;}};
}

// ---------------------------------------------------------------- rain
// Drops live in a box that follows where one is looking, but each keeps its own place in the world, so walking through it is walking through it.
const roofed=(r,z1)=>`+step(${(r.x0-.1).toFixed(2)},p.x)*step(p.x,${(r.x1+.1).toFixed(2)})*step(${(r.z0-.1).toFixed(2)},p.y)*step(p.y,${z1.toFixed(2)})`;
const HOUSE_GLSL=`float indoors(vec2 p){return step(abs(p.x),${HOUSE.x+.1})*step(${HOUSE.z0-.1},p.y)*step(p.y,${HOUSE.z1+.05})${roofed(GYM_WING,GYM_WING.z1)}${roofed(CARE,CARE.z1)}${roofed(BISTRO,BISTRO.z1)}${roofed(FOOD,FOOD.z1)}${[CINEMA,MUSIC,KARAOKE,...PET_ROW].map(r=>roofed(r,r.z1)).join('')}${WEAR.rooms.map(r=>roofed(r,r.z1)).join('')}${[...CAMP_ROOFS,...SKI_ROOFS,...ORCHARD_ROOFS].map(r=>roofed(r,r.z1)).join('')}+step(${(HOOD.z-HOOD.deep-.1).toFixed(2)},p.y)*step(p.y,${(HOOD.z+HOOD.deep).toFixed(2)})*step(${(HOMES[0].x-HOOD.half).toFixed(2)},p.x)*step(p.x,${(HOMES[4].x+HOOD.half).toFixed(2)})*step(mod(p.x-(${(HOMES[0].x-HOOD.half).toFixed(2)}),${HOOD.gap.toFixed(2)}),${(HOOD.half*2).toFixed(2)});}`;
function createRain(scene){
 const u={uFocus:{value:new T.Vector3()},uTime:{value:0},uRain:{value:0},uSnow:{value:0},uTone:{value:new T.Color()},uSize:{value:24}};
 const seeds=(count,s)=>{const r=roll(s),a=new Float32Array(count*4);for(let i=0;i<a.length;i++)a[i]=r();return new T.InstancedBufferAttribute(a,4);};
 const quad=(count,s)=>{const g=new T.InstancedBufferGeometry(),p=new T.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);g.setAttribute('seed',seeds(count,s));g.instanceCount=count;return g;};
 const streaks=new T.Mesh(quad(2600,51),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute vec4 seed;uniform vec3 uFocus;uniform float uTime,uRain,uSize;varying vec2 vUv;varying float vA;${HOUSE_GLSL}
  void main(){vUv=uv;vec3 wind=normalize(vec3(.13,-1.,.05));float speed=8.5+seed.w*3.;vec2 at=uFocus.xz+(fract(seed.xz-uFocus.xz/uSize+wind.xz*uTime*.35)-.5)*uSize;float y=8.*fract(seed.y-uTime*speed/8.);
   vec3 p=vec3(at.x,y,at.y);vec3 eye=cameraPosition-p;float far=length(eye);vec3 side=normalize(cross(wind,eye));float len=.30+.28*seed.w;
   p+=side*position.x*max(.0065,far*.00075)+wind*position.y*len;vA=step(seed.z*.999,uRain*1.05)*(1.-indoors(at))*smoothstep(.8,2.2,far)*(.5+.5*seed.w);
   gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform vec3 uTone;varying vec2 vUv;varying float vA;void main(){float a=smoothstep(0.,.5,vUv.y)*smoothstep(1.,.75,vUv.y)*(1.-abs(vUv.x-.5)*1.7);gl_FragColor=vec4(uTone,a*vA*.5);
  #include <colorspace_fragment>
  }`}));
 const splashes=new T.Mesh(quad(620,77),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute vec4 seed;uniform vec3 uFocus;uniform float uTime,uRain,uSize;varying vec2 vUv;varying float vA,vT;${HOUSE_GLSL}
  float h(float n){return fract(sin(n)*43758.5453);}
  void main(){vUv=uv*2.-1.;float beat=uTime*(1.4+seed.w)+seed.y*17.,n=floor(beat);vT=fract(beat);vec2 spot=vec2(h(n*1.7+seed.x*91.),h(n*2.3+seed.z*57.));vec2 at=uFocus.xz+(fract(spot-uFocus.xz/uSize)-.5)*uSize;
   float r=.02+.13*vT*(.6+seed.w*.6);vA=step(seed.x,uRain*1.1)*(1.-indoors(at))*(1.-vT);
   gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(at.x+position.x*2.*r,.004,at.y-position.y*2.*r,1.);}`,
  fragmentShader:`uniform vec3 uTone;varying vec2 vUv;varying float vA,vT;void main(){float r=length(vUv),ring=smoothstep(.72,.86,r)*smoothstep(1.,.9,r),dot=smoothstep(.3,.0,r)*step(vT,.22);float a=(ring*.55+dot)*vA;if(a<.01)discard;gl_FragColor=vec4(uTone,a*.6);
  #include <colorspace_fragment>
  }`,side:T.DoubleSide}));
 // snow: the same box, but it takes its time, and sways on the way down
 const flakes=new T.Mesh(quad(2200,93),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute vec4 seed;uniform vec3 uFocus;uniform float uTime,uSnow,uSize;varying vec2 vUv;varying float vA;${HOUSE_GLSL}
  void main(){vUv=uv*2.-1.;float speed=.55+seed.w*.5;vec2 at=uFocus.xz+(fract(seed.xz-uFocus.xz/uSize+vec2(.10,.04)*uTime/uSize*2.)-.5)*uSize;float base=uFocus.y-1.2,y=base+8.*fract(seed.y-(uTime*speed+base)/8.);
   vec3 p=vec3(at.x+.22*sin(uTime*(.7+seed.w)+seed.x*40.),y,at.y+.18*cos(uTime*(.6+seed.z)+seed.y*40.));float far=length(cameraPosition-p);vA=step(seed.z*.999,uSnow*1.02)*(1.-min(1.,indoors(at)))*smoothstep(.7,2.2,far)*smoothstep(26.,14.,far)*(.55+.45*seed.w);
   vec4 v=viewMatrix*vec4(p,1.);v.xy+=position.xy*max(.026+.026*seed.x,far*.0042);gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*v;}`,
  fragmentShader:`uniform vec3 uTone;varying vec2 vUv;varying float vA;void main(){float a=smoothstep(1.,.25,length(vUv))*vA;if(a<.02)discard;gl_FragColor=vec4(uTone,a*.95);
  #include <colorspace_fragment>
  }`}));flakes.name='Snow';
 for(const o of [streaks,splashes,flakes]){quiet(o);o.frustumCulled=false;o.renderOrder=5;scene.add(o);}streaks.name='Rain';splashes.name='RainSplashes';
 return ({focus,time,night,rain,snow=0})=>{const on=rain>.03,white=snow>.03;streaks.visible=splashes.visible=on;flakes.visible=white;if(!on&&!white)return;u.uSnow.value=snow;u.uFocus.value.copy(focus);u.uTime.value=time%600;u.uRain.value=rain;u.uTone.value.set('#e6eef2').lerp(INK,night*.55);};
}

// ---------------------------------------------------------------- what grows
const LEAF=()=>draw('leaf-spray',256,256,(c,w,h)=>{const r=roll(61);c.clearRect(0,0,w,h);c.lineCap='round';
 const leaf=(x,y,a,l,v)=>{c.save();c.translate(x,y);c.rotate(a);const g=c.createLinearGradient(0,-l*.25,0,l*.25);g.addColorStop(0,`rgb(${v},${v},${v*.94|0})`);g.addColorStop(.5,`rgb(${v*.86|0},${v*.88|0},${v*.8|0})`);g.addColorStop(1,`rgb(${v*.7|0},${v*.74|0},${v*.66|0})`);c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(l*.25,-l*.36,l*.72,-l*.28,l,0);c.bezierCurveTo(l*.72,l*.28,l*.25,l*.36,0,0);c.fill();c.strokeStyle=`rgba(${v*.55|0},${v*.6|0},${v*.5|0},.6)`;c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.lineTo(l*.92,0);c.stroke();c.restore();};
 for(let k=0;k<5;k++){const a=-Math.PI/2+(k-2)*.62,l=88+r()*18,ex=128+Math.cos(a)*l,ey=138+Math.sin(a)*l;c.strokeStyle='rgb(120,104,84)';c.lineWidth=3;c.beginPath();c.moveTo(128,150);c.lineTo(ex,ey);c.stroke();for(let i=0;i<7;i++){const q=.22+i*.13,x=mix(128,ex,q),y=mix(150,ey,q);leaf(x,y,a+(i%2?1:-1)*(.75+r()*.35),32+r()*15,178+r()*77|0);}leaf(ex,ey,a,38,225);}
 for(let i=0;i<9;i++)leaf(128+(r()-.5)*70,160+(r()-.5)*50,r()*6.3,32+r()*14,165+r()*80|0);});
const PETALS=()=>draw('blossom-spray',256,256,(c,w,h)=>{const r=roll(67);c.clearRect(0,0,w,h);for(let i=0;i<34;i++){const a=r()*6.3,d=Math.sqrt(r())*100,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,s=13+r()*8,v=226+r()*29|0;c.save();c.translate(x,y);c.rotate(r()*6);for(let p=0;p<5;p++){c.rotate(Math.PI*2/5);c.fillStyle=`rgb(${v},${v*.95|0},${v*.97|0})`;c.beginPath();c.ellipse(0,-s*.62,s*.42,s*.62,0,0,7);c.fill();}c.fillStyle='rgb(225,160,120)';c.beginPath();c.arc(0,0,s*.22,0,7);c.fill();c.restore();}});
// A card of leaves is lit as the crown it belongs to, not as the flat thing it is, and it moves a little in the wind.
function foliage(map,color){const m=new T.MeshStandardMaterial({color,map,alphaTest:.42,side:T.DoubleSide,roughness:.86});m.alphaToCoverage=true;
 // The coverage value must not reach the canvas, or the page's own colour shines through every leaf edge.
 Object.assign(m,{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTime:air.uTime,uWind:air.uWind,uWet:air.uWet});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aOut;uniform float uTime,uWind;varying vec3 vOut;').replace('#include <project_vertex>',`vOut=normalize(mat3(viewMatrix)*aOut);
   vec4 mvPosition=instanceMatrix*vec4(transformed,1.);{float w=uTime*1.3+mvPosition.x*.8+mvPosition.z*.6;float amp=uWind*.035*clamp(mvPosition.y,0.,2.5);mvPosition.x+=amp*(sin(w)+.45*sin(w*2.7+position.x*5.));mvPosition.z+=amp*.6*cos(w*1.2+position.y*4.);}
   mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOut;uniform float uWet;').replace('#include <normal_fragment_maps>','normal=normalize(vOut);').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.06+.10*uWet;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,uWet);diffuseColor.rgb*=1.-.18*uWet;');};
 m.customProgramCacheKey=()=>'foliage';return m;}
class Cards{constructor(){this.at=[];}
 put(position,out,size,shade,random,tilt=.9){const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),out.clone().normalize());q.multiply(new T.Quaternion().setFromEuler(new T.Euler((random()-.5)*tilt*2,(random()-.5)*tilt*2,random()*6.3)));this.at.push({m:new T.Matrix4().compose(position,q,new T.Vector3(size,size,size)),out:out.clone().normalize(),shade,mixed:random()});}
 mesh(map,shadow=true){const g=new T.PlaneGeometry(1,1,1,1),n=this.at.length,o=new T.InstancedMesh(g,foliage(map,'#ffffff'),n),out=new Float32Array(n*3);this.at.forEach((a,i)=>{o.setMatrixAt(i,a.m);out.set([a.out.x,a.out.y,a.out.z],i*3);});g.setAttribute('aOut',new T.InstancedBufferAttribute(out,3));o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false;return quiet(o);}
 tint(o,leaf,warm){const a=new T.Color(leaf),b=new T.Color(warm),c=new T.Color();this.at.forEach((v,i)=>o.setColorAt(i,c.copy(a).lerp(b,v.mixed*v.mixed*.75).multiplyScalar(v.shade)));o.instanceColor.needsUpdate=true;}
}
function limb(points,r0,r1,sides=7){const curve=new T.CatmullRomCurve3(points),g=new T.TubeGeometry(curve,Math.max(3,points.length*2),1,sides,false),p=g.attributes.position,n=g.attributes.normal,rings=g.parameters.tubularSegments+1;for(let i=0;i<p.count;i++){const k=Math.floor(i/(sides+1))/(rings-1),r=mix(r0,r1,k),c=curve.getPointAt(k);p.setXYZ(i,c.x+n.getX(i)*r,c.y+n.getY(i)*r,c.z+n.getZ(i)*r);}return g;}
// One tree: a trunk that leans, limbs that leave it at their own angles, and leaves gathered where the twigs end.
function growTree({x,z,size=1,seed=1,cards=300,leafSize=.42},wood,leaves,blossom){
 const r=roll(seed*7919+13),base=new T.Vector3(x,-.08,z),lean=new T.Vector3((r()-.5)*.22,0,(r()-.5)*.22),crown=new T.Vector3(x+lean.x*size,1.5*size,z+lean.z*size),ends=[];
 const trunkTop=crown.clone().setY(1.12*size),trunk=[base,base.clone().lerp(trunkTop,.4).add(new T.Vector3((r()-.5)*.08*size,0,(r()-.5)*.08*size)),trunkTop];wood.push(limb(trunk,.105*size,.055*size,9));
 for(let i=0;i<4;i++)wood.push(limb([base.clone().setY(.1*size),base.clone().add(new T.Vector3(Math.cos(i*1.6+seed)*.12*size,.02,Math.sin(i*1.6+seed)*.12*size)),base.clone().add(new T.Vector3(Math.cos(i*1.6+seed)*.22*size,-.05,Math.sin(i*1.6+seed)*.22*size))],.06*size,.015*size,6));
 const limbs=cards<200?5:7;for(let i=0;i<limbs;i++){const a=i*2.4+r()*.7,from=trunk[1].clone().lerp(trunkTop,.45+.55*i/limbs),reach=(.40+r()*.24)*size,rise=(.18+.62*(i/limbs)+r()*.12)*size,to=from.clone().add(new T.Vector3(Math.cos(a)*reach,rise,Math.sin(a)*reach));
  wood.push(limb([from,from.clone().lerp(to,.5).add(new T.Vector3(0,-.05*size,0)),to],.036*size,.014*size,6));ends.push(to);if(cards>=200)for(let k=0;k<3;k++){const b=a+(k-1)*.9+r()*.4,tip=to.clone().add(new T.Vector3(Math.cos(b)*.2*size,(.06+r()*.18)*size,Math.sin(b)*.2*size));wood.push(limb([to.clone().lerp(from,.2),tip],.014*size,.004*size,4));}}
 ends.push(trunkTop.clone().add(new T.Vector3((r()-.5)*.2*size,.62*size,(r()-.5)*.2*size)));
 // No crown is a ball: a few boughs reach further than their neighbours, and there is sky between them.
 for(let i=0,n=ends.length;i<(cards<200?6:4);i++){const e=ends[Math.floor(r()*n)],a=r()*6.283,k=(.2+r()*.26)*size;ends.push(e.clone().add(new T.Vector3(Math.cos(a)*k,(r()-.35)*.34*size,Math.sin(a)*k)));}const puff=ends.map(()=>.62+r()*.62);const middle=ends.reduce((v,e)=>v.add(e),new T.Vector3()).divideScalar(ends.length);
 for(let i=0;i<cards;i++){const lobe=ends[i%ends.length],u=r()*2-1,t=r()*6.283,q=Math.sqrt(1-u*u),dir=new T.Vector3(q*Math.cos(t),u*.8+.12,q*Math.sin(t)),far=(.10+.20*Math.sqrt(r()))*size*puff[i%ends.length],p=lobe.clone().addScaledVector(dir,far);const out=p.clone().sub(middle).normalize().multiplyScalar(1.1).addScaledVector(dir,.55).add(new T.Vector3(0,.35,0));
  const depth=p.distanceTo(middle)/(.86*size),under=ease(p.y-middle.y,-.7*size,.6*size);leaves.put(p,out,leafSize*size*(.75+r()*.5),mix(.42,1.12,Math.min(1,depth))*mix(.62,1.12,under)*(.88+r()*.24),r);if(blossom&&i%3===0)blossom.put(p.clone().addScaledVector(dir,.05*size),out,leafSize*.78*size,mix(.8,1.1,under),r);}
 return {x:middle.x,y:middle.y,z:middle.z,radius:.62*size};
}
function bush({x,y=0,z,r:w,h=w*.8,seed=1,dense=1,leaf=1},leaves,core){const r=roll(seed*733+5),n=Math.round((26+w*70)*dense);const g=new T.IcosahedronGeometry(1,2);g.scale(w*.72,h*.72,w*.72);g.translate(x,y+h*.55,z);core.push(g);
 for(let i=0;i<n;i++){const u=r()*1.5-.5,t=r()*6.283,q=Math.sqrt(Math.max(0,1-u*u)),dir=new T.Vector3(q*Math.cos(t),u,q*Math.sin(t)),p=new T.Vector3(x+dir.x*w*.86,y+h*.55+dir.y*h*.86,z+dir.z*w*.86);leaves.put(p,dir.clone().add(new T.Vector3(0,.4,0)),.24*leaf*(.8+r()*.5)*Math.min(1.25,.75+w),mix(.6,1.1,ease(u,-.5,.8))*(.88+r()*.24),r,.6);}}
// A blade is a bent strip, dark where it leaves the ground.
function blades(count,height,width,seed,{lean=.5,spread=.05,dark=.45}={}){const r=roll(seed),pos=[],col=[],idx=[];
 for(let b=0;b<count;b++){const a=r()*6.283,h=height*(.6+r()*.6),l=lean*h*(.3+r()),x=(r()-.5)*spread*2,z=(r()-.5)*spread*2,dx=Math.cos(a),dz=Math.sin(a),at=pos.length/3;for(const [k,w]of [[0,1],[.5,.8],[1,0]]){const bend=l*k*k,y=h*k*(1-.12*k),s=mix(dark,1.12,k);for(const side of w?[-1,1]:[0]){pos.push(x+dx*bend-dz*side*width*w*.5,y,z+dz*bend+dx*side*width*w*.5);col.push(s,s,s*mix(.8,1,k));}}idx.push(at,at+1,at+2,at+1,at+3,at+2,at+2,at+3,at+4);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g;}
function swaying(color='#ffffff',tall=.12){const m=new T.MeshStandardMaterial({color,vertexColors:true,side:T.DoubleSide,roughness:.9});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTime:air.uTime,uWind:air.uWind,uWet:air.uWet,uTall:{value:tall}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime,uWind,uTall;varying vec3 vUp;').replace('#include <project_vertex>',`vUp=normalize(mat3(viewMatrix)*vec3(0.,1.,.15));vec4 mvPosition=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   mvPosition=instanceMatrix*mvPosition;
   #endif
   {float k=position.y/uTall,w=uTime*1.6+mvPosition.x*1.1+mvPosition.z*.7;mvPosition.x+=uWind*uTall*.34*k*k*(sin(w)+.4*sin(w*2.3));mvPosition.z+=uWind*uTall*.16*k*k*cos(w*1.3);}
   mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vUp;uniform float uWet;').replace('#include <normal_fragment_maps>','normal=normalize(vUp);').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.12+.12*uWet;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.45,uWet);diffuseColor.rgb*=1.-.22*uWet;');};m.customProgramCacheKey=()=>'swaying';return m;}
function flowerGeometry(){const parts=[],paint=(g,c)=>{const k=new T.Color(c),n=g.attributes.position.count;g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:n},()=>[k.r,k.g,k.b]).flat(),3));g.deleteAttribute('uv');return g;};
 for(let ring=0;ring<2;ring++)for(let i=0;i<7;i++){const g=new T.PlaneGeometry(.052,.075,2,2),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)/.075+.5,x=p.getX(k);p.setXYZ(k,x*(y<.1?.3:y>.9?.55:1),.075*y,.018*y*y*(ring?2.2:1));}g.rotateX(-Math.PI/2+.25+ring*.35);g.rotateY(i/7*6.283+ring*.45);g.translate(0,.2+ring*.004,0);g.computeVertexNormals();parts.push(paint(g,ring?'#ffffff':'#e9e2e2'));}
 const eye=new T.SphereGeometry(.018,8,6);eye.scale(1,.6,1);eye.translate(0,.212,0);parts.push(paint(eye.toNonIndexed(),'#e2a52e'));const stem=limb([new T.Vector3(.02,-.06,0),new T.Vector3(.005,.1,.01),new T.Vector3(0,.2,0)],.005,.004,5).toNonIndexed();parts.push(paint(stem,'#6d8a45'));
 for(const s of [-1,1]){const g=new T.PlaneGeometry(.03,.11,1,2);g.translate(0,.05,0);g.rotateX(-.8);g.rotateY(s*1.4);g.translate(0,-.01,0);parts.push(paint(g,'#7b9a4e'));}
 return mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g));}

// ---------------------------------------------------------------- all of it, planted
// `trees`, `bushes` and `flowers` are places; `bare` says where nothing should be growing underfoot.
export function createScenery(scene,world,{trees=[],bushes=[],flowers=[],bare=()=>false,floors=[]}){
 const sky=createSky(scene),rain=createRain(scene),root=new T.Group();root.name='Scenery';world.add(root);
 // The ground is open where the pool is: one looks down into it.
 const land=new T.Shape().absarc(0,0,420,0,Math.PI*2),dug=new T.Path();[[POOL.x0,-POOL.z0],[POOL.x1,-POOL.z0],[POOL.x1,-POOL.z1],[POOL.x0,-POOL.z1]].forEach(([x,y],i)=>dug[i?'lineTo':'moveTo'](x,y));dug.closePath();land.holes.push(dug);
 const ground=new T.Mesh(new T.ShapeGeometry(land,24),surface('grass','#7c9d48',{ground:true,share:false}));ground.name='Ground';ground.rotation.x=-Math.PI/2;ground.position.y=-.056;ground.receiveShadow=true;root.add(ground);floors.push(ground);
 // Real trees far enough out that no way of looking at the house puts one in front of it.
 const far=[],r=roll(97);for(let i=0;far.length<34&&i<400;i++){const a=r()*6.283,d=1+r()*.55,x=-8+Math.cos(a)*50*d,z=6+Math.sin(a)*42*d;if(offRoad(x,z)<4.2||x>-6&&x<24&&z>20&&z<50||x>-37&&x<1&&z>40&&z<68||far.some(t=>Math.hypot(t.x-x,t.z-z)<6))continue;far.push({x,z,size:3.3+r()*2.2,seed:200+i,cards:199,leafSize:.44});}
 const wood=[],core=[],leaves=new Cards(),blossom=new Cards();
 for(const t of trees){const c=growTree({cards:430,leafSize:.36,...t},wood,leaves,blossom);const proxy=new T.Mesh(new T.SphereGeometry(c.radius,10,8),new T.MeshBasicMaterial({visible:false}));proxy.position.set(c.x,c.y,c.z);proxy.name='Crown';root.add(proxy);}
 for(const t of far)growTree(t,wood,leaves,null);bushes.forEach((b,i)=>bush({seed:i+1,...b},leaves,core));
 const trunks=quiet(new T.Mesh(mergeGeometries(wood),surface('bark','#7d6a58',{axis:'y'})));trunks.name='Trunks';trunks.castShadow=trunks.receiveShadow=true;root.add(trunks);
 let hearts=null;if(core.length){const o=hearts=quiet(new T.Mesh(mergeGeometries(core),new T.MeshStandardMaterial({color:'#34482a',roughness:1})));o.castShadow=true;root.add(o);}
 const crown=leaves.mesh(LEAF());crown.name='Leaves';root.add(crown);const bloom=blossom.mesh(PETALS());bloom.name='Blossom';root.add(bloom);blossom.tint(bloom,'#f6c6d4','#fff0f2');
 // The wood on the horizon: a painted band, near enough to the haze that one never looks at it twice.
 const band=draw('treeline',2048,160,(c,w,h)=>{const q=roll(83);c.clearRect(0,0,w,h);for(let layer=0;layer<3;layer++)for(let i=0;i<190;i++){const x=q()*w,s=11+q()*13,tall=1+q()*.9,y=h-26-(2-layer)*13-q()*9,base=[196,158,118][layer]+q()*26;
   for(let k=0;k<70;k++){const a=q()*6.283,d=Math.sqrt(q()),px=Math.cos(a)*d*s,py=Math.sin(a)*d*s*tall,v=base+(-py/s/tall)*26+(q()-.5)*22|0,r=1.6+q()*2.6;for(const dx of x<40?[0,w]:x>w-40?[-w,0]:[0]){c.fillStyle=`rgb(${v},${v},${v})`;c.beginPath();c.ellipse(x+dx+px,y+py,r*1.3,r,0,0,7);c.fill();}}
   c.fillStyle=`rgb(${base-14|0},${base-14|0},${base-14|0})`;c.fillRect(x-s*.8,y+s*.3,s*1.6,h);}
  // mist lies where the trees meet the grass
  const g=c.createLinearGradient(0,h,0,h-46);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.25,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');c.globalCompositeOperation='destination-out';c.fillStyle=g;c.fillRect(0,h-46,w,46);c.globalCompositeOperation='source-over';});band.repeat.set(3,1);band.wrapT=T.ClampToEdgeWrapping;
 const line=quiet(new T.Mesh(new T.CylinderGeometry(128,128,15,64,1,true),new T.MeshBasicMaterial({map:band,transparent:true,side:T.BackSide,depthWrite:false,fog:false})));line.position.set(-8,5.2,6);line.renderOrder=-5;line.name='Treeline';root.add(line);
 // Grass thick by the house and the green, thinner out where nobody walks.
 const tufts=[],g=roll(131),areas=[[-9.6,9.6,-6.5,7.4,2900],[-8.4,8.4,7.4,18.2,2600],[-32,-8.6,1.8,17.2,1500],[8.4,16,11.6,18.4,900],[-22,22,-19.5,-5,2100],[6,20,-5,12,900],[16,24,-5,12,500],[-34,-7,17,33.5,2300],[-7,16,18,26,800],[-33.6,-9.2,-19.8,1.8,2600],[-33.6,-4,32.6,42,1100],[-33.6,-5.8,41.4,51,900]];
 for(const [x0,x1,z0,z1,n]of areas)for(let i=0;i<n;i++){const x=mix(x0,x1,g()),z=mix(z0,z1,g());if(inHouse(x,z,.12)||bare(x,z))continue;tufts.push([x,z,.65+g()*.75,g()]);}
 const lawn=new T.InstancedMesh(blades(6,.095,.013,7),swaying('#ffffff',.1),tufts.length);{const m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);tufts.forEach(([x,z,s,a],i)=>lawn.setMatrixAt(i,m.compose(new T.Vector3(x,-.06,z),q.setFromAxisAngle(Y,a*6.283),new T.Vector3(1.15*s,s,1.15*s))));}lawn.receiveShadow=true;lawn.frustumCulled=false;lawn.name='Grass';root.add(quiet(lawn));
 const paintLawn=y=>{const c=new T.Color(),a=new T.Color(y.blade);tufts.forEach(([x,z,,k],i)=>{const n=noiseAt(x*.031,z*.031),dry=ease(noiseAt(x*.093+.3,z*.093+.3,1),.5,.78);c.copy(a).multiplyScalar(mix(.50,.86,n)*(.86+k*.28));c.r*=1+.22*dry;c.b*=1-.25*dry;lawn.setColorAt(i,c);});lawn.instanceColor.needsUpdate=true;};
 const wild=new T.InstancedMesh(flowerGeometry(),swaying('#ffffff',.2),Math.max(1,flowers.length));{const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),f=roll(151),c=new T.Color();flowers.forEach(({x,y=-.06,z,color,size=1},i)=>{const s=size*(.8+f()*.45);wild.setMatrixAt(i,m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set((f()-.5)*.5,f()*6.283,(f()-.5)*.5)),new T.Vector3(s,s,s)));wild.setColorAt(i,c.set(color));});}wild.receiveShadow=true;wild.frustumCulled=false;wild.name='Flowers';root.add(quiet(wild));
 let shown=-1;const lineTone=new T.Color();
 function season(index){if(index===shown)return;shown=index;const y=YEAR[index];ground.material.color.set(y.ground);leaves.tint(crown,y.leaf,y.warm);paintLawn(y);crown.count=Math.max(1,Math.round(leaves.at.length*y.fill));bloom.visible=!!y.bloom;wild.visible=index!==3;lineTone.set(index===3?'#aebccb':y.leaf);lawn.count=index===3?Math.round(tufts.length*.10):tufts.length;if(hearts)hearts.material.color.set(index===3?'#c9d5e0':'#34482a');}
 // Leaves fall from every tree alike, so thinning them must not strip one crown bare and leave the next one whole.
 {const s=roll(171),a=leaves.at;for(let i=a.length-1;i>0;i--){const j=Math.floor(s()*(i+1));[a[i],a[j]]=[a[j],a[i]];}const o=crown.geometry.attributes.aOut;a.forEach((v,i)=>{crown.setMatrixAt(i,v.m);o.setXYZ(i,v.out.x,v.out.y,v.out.z);});}
 return {ground,season,update(v){const dull=sky.update(v);rain({focus:v.focus,time:v.time,night:v.night,rain:v.mood.rain,snow:v.mood.snow});line.material.color.copy(lineTone).multiplyScalar(.62*(1-.86*v.night)).lerp(scene.fog.color,.50+.25*v.mood.rain);return dull;}};
}
export {blades,swaying,limb,growTree,Cards,LEAF};
// One thing she planted herself, as big as it has grown: low and round before the house, a tree behind it.
const KIND={rose:{leaf:'#4f7a3c',warm:'#7ea04c',bloom:['#e2566a','#f58fa6'],low:true},jasmine:{leaf:'#5f8f4a',warm:'#8fb45e',bloom:['#ffffff','#fdf6e4'],low:true},mango:{leaf:'#3f6f34',warm:'#7f9c3e',fruit:'#e9b23c'},trumpet:{leaf:'#6f9a50',warm:'#9ab765',bloom:['#f29bbf','#fbd0df']}};
export function lonePlant(kind,{x,z,grown=1,index=0,seed=1}){
 const k=KIND[kind],g=new T.Group(),wood=[],core=[],leaves=new Cards(),blossom=new Cards(),r=roll(seed*91+7);g.name='Plant';
 if(k.low){const w=.14+.22*grown;bush({x,y:-.05,z,r:w,h:w*1.45,seed,dense:3.2,leaf:.8},leaves,core);for(let i=0;i<4+grown*26;i++){const a=i*2.4+seed,u=.1+.85*r(),q=Math.sqrt(1-u*u*.8),p=new T.Vector3(x+Math.cos(a)*q*w*1.02,-.05+w*1.45*(.55+.52*u),z+Math.sin(a)*q*w*1.02);blossom.put(p,new T.Vector3(Math.cos(a)*q,u+.2,Math.sin(a)*q),(kind==='rose'?.115:.085)*(.8+.4*r()),1,r,.3);}}
 else{const size=.30+.88*grown;growTree({x,z,size,seed:seed+40,cards:Math.round(210+240*grown),leafSize:.36},wood,leaves,k.bloom?blossom:null);
  if(k.fruit&&grown>.8){const c=leaves.at.filter((_,i)=>i%46===3),skin=new T.MeshStandardMaterial({color:k.fruit,roughness:.45});for(const a of c){const p=new T.Vector3().setFromMatrixPosition(a.m),o=new T.Mesh(new T.SphereGeometry(.055,14,10),skin);o.scale.set(.8,1.25,.8);o.position.set(p.x,p.y-.09,p.z);o.castShadow=true;g.add(o);}}}
 if(wood.length){const o=quiet(new T.Mesh(mergeGeometries(wood),surface('bark','#7d6a58',{axis:'y'})));o.castShadow=o.receiveShadow=true;g.add(o);}
 if(core.length){const o=quiet(new T.Mesh(mergeGeometries(core),new T.MeshStandardMaterial({color:'#34482a',roughness:1})));o.castShadow=true;g.add(o);}
 const crown=leaves.mesh(LEAF());leaves.tint(crown,k.leaf,k.warm);g.add(crown);if(k.bloom&&(k.low||index!==1)&&blossom.at.length){const o=blossom.mesh(PETALS());blossom.tint(o,...k.bloom);g.add(o);}
 return g;}
