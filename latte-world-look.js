// Latte as she looks in Latte's World, worn by the skeleton this game already moves. Clips, reaching
// and sitting stay as they were; only what is drawn on the bones is new.
import * as T from 'three';
import {createFurCoat} from './fur-coat.js?v=look43';
import {figure,loadImage,canvasOf,texture,inkShell,inkLight,grown,clothInk} from './latte-world-shape.js?v=look43';

const M=.0019;                          // drawn pixel -> metre: as tall as the model she replaces
const INK_LINE=5*M,HEAD_BACK=.05;
const DYES={sage:'#8fae86',rose:'#cf8fa3',denim:'#6f8fb8',cream:'#d9bd84'};
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
const SLEEP_CHIN=431.82;                  // where her chin is on the pyjama drawing

async function images(folder,outfit,parts){return Object.fromEntries(await Promise.all(Object.keys(parts).map(async n=>[n,await loadImage(`${folder}/${outfit}_${n}.png`)])));}

// Which bones carry a point of each part, in metres at rest.
function carriers(rest){
 const chain=(names,p,soft)=>{             // names from the body outwards; each joint shares its bend
  const w={[names[0]]:1};for(let i=1;i<names.length;i++){const a=rest[names[i-1]],b=rest[names[i]],dir=b.clone().sub(a).normalize(),t=smooth(-soft,soft,p.clone().sub(b).dot(dir));for(const k in w)w[k]*=1-t;w[names[i]]=t;}return w;};
 const trunk=(p,legs)=>{const up=smooth(.40,.58,p.y),leg=legs*(1-smooth(.22,.42,p.y)),left=smooth(-.07,.07,p.x);return {Spine:up*(1-leg),Pelvis:(1-up)*(1-leg),Leg_L:leg*left,Leg_R:leg*(1-left)};};
 return name=>{
  const side=/left|_l$/.test(name)?'R':'L';         // her drawn left is the viewer's left
  if(name==='head')return ()=>({Head:1});
  if(name.startsWith('ear'))return (p,i,g)=>{   // sewn on: its root stays with her head and it bends from there
   const w=chain(['Ear_'+side,'EarMid_'+side,'EarTip_'+side],p,.13),free=smooth(.03,.24,g.attributes.along.getX(i));for(const k in w)w[k]*=free;w.Head=1-free;return w;};
  if(/^arm|sleeve/.test(name))return p=>chain(['Arm_'+side,'Forearm_'+side,'Hand_'+side],p,.055);
  if(name.startsWith('leg'))return p=>chain(['Leg_'+side,'Shin_'+side,'Foot_'+side],p,.05);
  return p=>trunk(p,name==='torso'?.35:name==='xm_dress'?.7:.9);
 };
}
function skin(g,weigh,index){
 const p=g.attributes.position,si=[],sw=[],v=new T.Vector3();
 for(let i=0;i<p.count;i++){const w=Object.entries(weigh(v.fromBufferAttribute(p,i),i,g)).sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([null,0]);const all=w.reduce((s,e)=>s+e[1],0);for(const [n,q]of w){si.push(n?index[n]:0);sw.push(q/all);}}
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));return g;
}

// Her arms hang from other places than the old model's. Move those joints under them, and take their
// (constant) positions out of the clips so nothing puts them back.
function moveJoints(bones,clips,to){
 for(const [name,at]of Object.entries(to)){const b=bones[name];b.parent.updateWorldMatrix(true,false);b.position.copy(b.parent.worldToLocal(at.clone()));b.updateWorldMatrix(false,true);}
 for(const c of clips)c.tracks=c.tracks.filter(t=>{const [bone,what]=t.name.split('.');return !(what==='position'&&bone in to);});
}

// Her ears hang down over her shoulders, so an arm lifted sideways would vanish behind them: swing it
// round in front instead. (Reaching for things is worked out by the game itself and is left alone.)
function armsInFront(clips){
 const q=new T.Quaternion(),d=new T.Vector3(),turn=new T.Quaternion(),up=new T.Vector3(0,1,0);
 for(const c of clips)for(const t of c.tracks){const m=/^Arm_([LR])\.quaternion$/.exec(t.name);if(!m||!/Wave|Dance|Exercise|Sing/.test(c.name))continue;const side=m[1]==='L'?1:-1;
  for(let i=0;i<t.values.length;i+=4){q.fromArray(t.values,i);d.copy(up).applyQuaternion(q);q.premultiply(turn.setFromAxisAngle(up,-side*.8*smooth(.2,.6,side*d.x))).toArray(t.values,i);}}
}

function stroke(w,h,draw,line=11,color='#5f3a2b'){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.lineCap=x.lineJoin='round';x.lineWidth=line;x.strokeStyle=color;x.beginPath();draw(x);x.stroke();return texture(c);}
// Her drawn eye at three times its size, with room for a lid or a light to be painted on it.
function eyeArt(img,paint){const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=img.width*3;c.height=img.height*3;paint(x,c.width,c.height,()=>x.drawImage(img,0,0,c.width,c.height));return texture(c);}
// A lid from (left height) to (right height), as parts of the eye's own height; the eye is only drawn below it.
const lidded=(img,left,right,light)=>eyeArt(img,(x,w,h,eye)=>{const lid=()=>{x.moveTo(w*.03,h*left);x.quadraticCurveTo(w*.5,h*((left+right)/2-.09),w*.97,h*right);};x.save();x.beginPath();lid();x.lineTo(w,h);x.lineTo(0,h);x.clip();eye();x.restore();x.beginPath();lid();x.lineCap='round';x.lineWidth=w*.075;x.strokeStyle='#5f3a2b';x.stroke();if(light){x.fillStyle='#fff';x.beginPath();x.ellipse(w*.6,h*.62,w*.09,h*.075,0,0,7);x.fill();}});
function star(x,cx,cy,r){x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.34:r;x.lineTo(cx+Math.sin(a)*q,cy-Math.cos(a)*q);}x.closePath();x.fill();}
const starry=img=>eyeArt(img,(x,w,h,eye)=>{eye();x.fillStyle='#fff';star(x,w*.42,h*.52,w*.25);star(x,w*.66,h*.72,w*.11);});
// What each feeling does to her face. brow: + is worried, - is cross. droop: how far her ears move, + is out.
const FEELINGS={
 Sad:{brow:.45,mouth:'frown'},
 Regret:{eye:'low',brow:.55,mouth:'frown',blush:.85,droop:-.05},
 Cry:{eye:'shut',brow:.6,mouth:'wobble',blush:1.2,droop:-.05},
 Angry:{eye:'cross',brow:-.38,mouth:'pout',puff:true,blush:1.15,droop:.1},
 Furious:{eye:'glare',brow:-.6,near:6,mouth:'grit',flush:true,blush:1.3,droop:.12},
 Laugh:{eye:'glad',blush:1.25},
 Cheer:{eye:'glad',blush:1.25,ears:1},
 Wide:{ears:1},
 Perk:{ears:1,blush:1.1},
 Sulk:{eye:'shut',brow:-.2,mouth:'humph',puff:true,blush:1.4,droop:-.05},
 Peek:{eye:'side',brow:-.2,mouth:'humph',puff:true,blush:1.4,droop:-.05},
 Love:{eye:'glad',blush:1.35},
 Fascinated:{eye:'star',size:1.06,blush:1.15},
 Sleepy:{eye:'low',droop:-.04},
 Asleep:{eye:'shut',droop:-.05},
 Bored:{eye:'side',mouth:'humph',droop:-.03},
 Greed:{eye:'star',size:1.16,blush:1.15,ears:.9},
 Ill:{eye:'low',brow:.35,mouth:'frown',blush:1.2,droop:-.05},
 Fever:{eye:'low',brow:.45,mouth:'wobble',flush:true,blush:1.35,droop:-.05},
 Ache:{eye:'shut',brow:.6,mouth:'wobble',blush:1.1,droop:-.05}
};

export async function wearHerOwnLook({model,bones,clips,folder='./assets/latte-world'}){
 const all=await (await fetch(folder+'/parts.json')).json(),aw=all.always_wonder;
 const [awI,skI,xmI,slI]=await Promise.all([['always_wonder',aw],['songkran',all.songkran],['christmas',all.christmas],['sleep',all.sleep]].map(([o,p])=>images(folder,o,p)));
 const her=figure(aw,awI),figures={hawaii:figure(all.songkran,skI,{on:her.on,bare:aw}),christmas:figure(all.christmas,xmI,{on:her.on,bare:aw}),moon:figure(all.sleep,slI,{chin:SLEEP_CHIN})};
 model.updateMatrixWorld(true);
 // shapes to metres; her pyjamas are drawn on longer legs, so they are brought down to the same neck
 const shoulder=her.joints.arm_left[1],low=shoulder/figures.moon.joints.arm_left[1];
 for(const [set,f]of [['her',her],...Object.entries(figures)])for(const [name,part]of Object.entries(f)){if(!part?.g)continue;
  if(set==='moon'){if(/^arm|sleeve/.test(name))part.g.translate(0,shoulder-f.joints.arm_left[1],0);else{part.g.scale(name.startsWith('leg')?.92:1,low,1);part.g.computeVertexNormals();}}
  part.g.scale(M,M,M);if(name==='head'||name.startsWith('ear'))part.g.translate(0,0,-HEAD_BACK);
  if(part.ups){for(const g of part.ups){g.scale(M,M,M);g.translate(0,0,-HEAD_BACK);}for(const k of ['position','normal'])part.g.morphAttributes[k]=part.ups.map(g=>g.attributes[k]);}}
 // where her own shoulders, elbows and paws are
 const to={};for(const [n,s]of [['arm_left','R'],['arm_right','L']]){
  const p=her[n].g.attributes.position,a=new T.Vector3(her.joints[n][0]*M,her.joints[n][1]*M,.02),paw=new T.Vector3();let k=0,min=Infinity;for(let i=0;i<p.count;i++)min=Math.min(min,p.getY(i));
  for(let i=0;i<p.count;i++)if(p.getY(i)<min+.15){paw.x+=p.getX(i);paw.y+=p.getY(i);paw.z+=p.getZ(i);k++;}paw.divideScalar(k);
  to['Arm_'+s]=a;to['Forearm_'+s]=a.clone().lerp(paw,.52);paw.z+=.05;to['Hand_'+s]=paw;}                       // things are held on her paw, not inside it
 moveJoints(bones,clips,to);armsInFront(clips);model.updateMatrixWorld(true);
 const list=Object.values(bones),index=Object.fromEntries(list.map((b,i)=>[b.name,i])),rest=Object.fromEntries(list.map(b=>[b.name,b.getWorldPosition(new T.Vector3())])),skeleton=new T.Skeleton(list),carry=carriers(rest);

 // the old model stays for its bones and its face morphs, which still say what her eyes and mouth do
 const oldEyes={},old=[];let oldMouth;
 model.traverse(o=>{if(!o.isMesh)return;old.push(o);if(o.morphTargetDictionary&&o.name.startsWith('Eye_'))oldEyes[o.name[4]]??=o;else if(o.name==='Face_Mouth')oldMouth=o;});
 for(const o of old){o.castShadow=false;o.layers.set(31);if(/^(Outfit_|Overall|Body$|RoundedArm_)/.test(o.name))o.name='Old_'+o.name;}
 model.traverse(o=>{if(o.name.startsWith('Outfit_'))o.name='Old_'+o.name;});

 const dress=(g,material,ink,name)=>{const m=new T.SkinnedMesh(g,material);m.name=name;m.castShadow=true;m.frustumCulled=false;model.add(m);m.bind(skeleton,new T.Matrix4());const line=new T.SkinnedMesh(grown(g,INK_LINE),g.attributes.cut?clothInk(ink):name.includes('_ear_')?inkShell(ink,undefined,her.near,'r'):name==='Latte_head'?inkShell(ink,undefined,her.near,'g'):inkShell(ink));line.name=name+'_ink';line.frustumCulled=false;m.add(line);line.bind(skeleton,new T.Matrix4());if(m.morphTargetInfluences)line.morphTargetInfluences=m.morphTargetInfluences;return m;};
 const build=f=>{const out={};for(const [name,part]of Object.entries(f))if(part?.g){skin(part.g,carry(name),index);out[name]=dress(part.g,part.material,part.ink,'Latte_'+name);}return out;};
 const body=build(her),sets={};for(const [k,f]of Object.entries(figures))sets[k]=build(f);
 body.arm_left.name='RoundedArm_R';body.arm_right.name='RoundedArm_L';
 // the game cuts its own clothes out of one skin: her chest and legs together
 const joined=new T.BufferGeometry(),pieces=['torso','leg_left','leg_right'].map(n=>her[n].g);let shift=0;const idx=[];
 for(const g of pieces){for(let i=0;i<g.index.count;i++)idx.push(g.index.getX(i)+shift);shift+=g.attributes.position.count;}
 for(const k of ['position','normal','skinIndex','skinWeight']){const n=her.torso.g.attributes[k].itemSize,A=k==='skinIndex'?Uint16Array:Float32Array,a=new A(shift*n);let o=0;for(const g of pieces){a.set(g.attributes[k].array,o);o+=g.attributes[k].array.length;}joined.setAttribute(k,new T.BufferAttribute(a,n));}
 joined.setIndex(idx);const whole=new T.SkinnedMesh(joined,body.torso.material);whole.name='Body';whole.visible=false;model.add(whole);whole.bind(skeleton,new T.Matrix4());

 // ---- her face: rigid on her head ----
 const head=bones.Head,face={};
 const stick=(name,x,y,w,h,map,{lift=2.6,order=2,lit=false}={})=>{const {g,at}=her.onFace(x,y,w,h,lift);g.scale(M,M,M);const o={map,transparent:true,depthWrite:false},m=new T.Mesh(g,lit?new T.MeshStandardMaterial({...o,roughness:1}):new T.MeshBasicMaterial({...o,toneMapped:false}));m.name='Latte_'+name;m.renderOrder=order;m.position.set(at[0]*M,at[1]*M,at[2]*M-HEAD_BACK);model.add(m);m.updateWorldMatrix(true,false);head.attach(m);return face[name]=m;};
 const middle=p=>[p.x+p.w/2,p.y+p.h/2,p.w,p.h];
 for(const n of ['blush_left','blush_right'])stick(n,...middle(aw[n]),texture(canvasOf(awI[n])),{lift:1.5,order:1,lit:true});
 const shut=stroke(96,64,x=>{x.moveTo(12,20);x.quadraticCurveTo(48,56,84,20);}),glad=stroke(96,64,x=>{x.moveTo(12,46);x.quadraticCurveTo(48,4,84,46);}),brow=stroke(96,40,x=>{x.moveTo(16,20);x.quadraticCurveTo(48,12,80,20);}),scowl=stroke(96,40,x=>{x.moveTo(14,18);x.quadraticCurveTo(48,16,82,22);},15);
 for(const n of ['eye_left','eye_right']){const [x,y,w,h]=middle(aw[n]);stick(n,x,y,w,h,texture(canvasOf(awI[n])));stick(n+'_shut',x,y+8,w,w*.67,shut);stick(n+'_glad',x,y,w,w*.67,glad);stick(n+'_brow',x+(n==='eye_left'?6:-6),y-h*.72,w*.62,w*.26,brow,{lift:4,order:4});stick(n+'_scowl',x+(n==='eye_left'?6:-6),y-h*.62,w*.86,w*.34,scowl,{lift:7,order:4});
  const left=n==='eye_left';stick(n+'_low',x,y,w,h,lidded(awI[n],left?.52:.3,left?.3:.52,true));stick(n+'_cross',x,y,w,h,lidded(awI[n],left?.04:.3,left?.3:.04));stick(n+'_glare',x,y,w,h,lidded(awI[n],left?.18:.48,left?.48:.18));stick(n+'_star',x,y,w,h,starry(awI[n]));stick(n+'_side',x,y,w,h,lidded(awI[n],.36,.36,true));}
 const eyesAt=['eye_left','eye_right'].map(n=>middle(aw[n]));
 // her nose and the line under it stay; the smile below them gives way to an open mouth
 const [mx,my,mw,mh]=middle(aw.mouth),cut=.56,mouthImage=canvasOf(awI.mouth),slice=(a,b)=>{const c=document.createElement('canvas');c.width=mouthImage.width;c.height=mouthImage.height;const y0=Math.round(a*c.height),y1=Math.round(b*c.height);c.getContext('2d',{willReadFrequently:true}).drawImage(mouthImage,0,y0,c.width,y1-y0,0,y0,c.width,y1-y0);return texture(c);};
 stick('nose',mx,my,mw,mh,slice(0,cut));stick('smile',mx,my,mw,mh,slice(cut,1));
 stick('frown',mx,my+12,mw*.62,mw*.4,stroke(96,64,x=>{x.moveTo(20,44);x.quadraticCurveTo(48,16,76,44);}));
 stick('pout',mx,my+13,mw*.66,mw*.44,stroke(96,64,x=>{x.moveTo(16,46);x.quadraticCurveTo(30,14,48,30);x.quadraticCurveTo(66,14,80,46);}));
 stick('humph',mx+7,my+15,mw*.5,mw*.36,stroke(96,68,x=>{x.moveTo(14,50);x.quadraticCurveTo(34,10,58,24);x.quadraticCurveTo(74,32,82,46);},13));
 stick('grit',mx,my+15,mw*.9,mw*.45,stroke(128,64,x=>{x.moveTo(12,40);for(let i=0;i<4;i++)x.quadraticCurveTo(25+i*26,i%2?62:14,38+i*26,38);}));
 stick('wobble',mx,my+16,mw*.8,mw*.48,stroke(128,76,x=>{x.moveTo(12,56);x.quadraticCurveTo(28,14,46,28);x.quadraticCurveTo(64,42,82,28);x.quadraticCurveTo(100,14,116,56);}));
 // cheeks held full of air: a short fold at the outer side of each
 for(const [n,at,s]of [['puff_left',eyesAt[0],-1],['puff_right',eyesAt[1],1]])stick(n,at[0]+s*6,at[1]+84,44,26,stroke(96,56,x=>{x.moveTo(12,s<0?16:34);x.quadraticCurveTo(s<0?36:60,52,84,s<0?34:16);},9,'#a8744f'));
 const red=document.createElement('canvas');red.width=256;red.height=160;{const x=red.getContext('2d',{willReadFrequently:true});x.scale(1,160/256);for(const [cx,r,o]of [[128,128,.24],[62,60,.34],[194,60,.34]]){const g=x.createRadialGradient(cx,cx===128?128:158,0,cx,cx===128?128:158,r);g.addColorStop(0,`rgba(226,70,58,${o})`);g.addColorStop(.6,`rgba(226,70,58,${o*.8})`);g.addColorStop(1,'rgba(226,70,58,0)');x.fillStyle=g;x.fillRect(0,0,256,256);}}
 stick('flush',(eyesAt[0][0]+eyesAt[1][0])/2,eyesAt[0][1]+18,390,280,texture(red),{lift:6,order:0,lit:true});Object.assign(face.flush.material,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-40});
 stick('vein',eyesAt[1][0]+22,eyesAt[1][1]-92,44,44,stroke(96,96,x=>{for(const [a,b]of [[1,1],[-1,1],[1,-1],[-1,-1]]){x.moveTo(48+a*10,48+b*34);x.quadraticCurveTo(48+a*12,48+b*12,48+a*34,48+b*10);}},11,'#d2453c'));
 for(const n of ['pout','humph','grit','wobble','puff_left','puff_right','flush','vein'])face[n].visible=false;
 for(const m of Object.values(face))m.userData.rest=m.position.clone();
 head.updateWorldMatrix(true,true);const mouthAt=face.nose.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,-(cut-.5)*mh*M,.004));

 const value=(o,k)=>o?.morphTargetInfluences[o.morphTargetDictionary[k]]??0;
 let drooped=0;const earRest=new Map(),sway=new T.Quaternion(),ahead=new T.Vector3(0,0,1);
 let upNow=0,upFor=0,nextPerk=8,since=0,brim=1;
 // Both ears stand up at once and shiver; `level` 0 hangs, 1 stands.
 function raise(level){for(const n of ['ear_left','ear_right']){const to=body[n].morphTargetInfluences,at=T.MathUtils.clamp(level,0,1)*to.length;for(let i=0;i<to.length;i++)to[i]=Math.max(0,1-Math.abs(at-i-1));}}
 function look(kind='',dt=0,awake=true){
  const f=FEELINGS[kind]??{},open=oldMouth&&!oldMouth.visible,down=!open&&!f.mouth&&value(oldMouth,'Sad')>.3;
  for(const [n,side]of [['eye_left','R'],['eye_right','L']]){
   const o=oldEyes[side],blink=Math.max(value(o,'Blink'),Math.min(1,value(o,'Sleepy')*1.6)),happy=f.eye?0:value(o,'Happy'),inner=n==='eye_left'?1:-1;
   const shown=f.eye==='glad'||f.eye==='shut'?f.eye:blink>.75?'shut':f.eye??(happy>.5?'glad':'');
   for(const e of ['','shut','glad','low','cross','glare','star','side'])face[n+(e&&'_'+e)].visible=e===shown;
   const size=f.size??1+.1*value(o,'Wide');face[n+'_star'].scale.setScalar(size);
   face[n].scale.set(size,(1-.75*blink)*(1-.3*happy)*(1+.12*value(o,'Wide')),1);
   const cross=f.brow<0,b=face[n+(cross?'_scowl':'_brow')];face[n+'_brow'].visible=face[n+'_scowl'].visible=false;
   b.visible=!!f.brow&&(cross||shown!=='shut'||f.eye==='shut');b.rotation.z=inner*(f.brow??0);b.position.copy(b.userData.rest);b.position.y-=(f.near??0)*M;
  }
  for(const n of ['blush_left','blush_right'])face[n].scale.setScalar(f.blush??1);
  face.flush.visible=!!f.flush;face.vein.visible=!!f.flush&&f.mouth==='grit';face.puff_left.visible=face.puff_right.visible=!!f.puff;
  for(const n of ['pout','humph','grit','wobble'])face[n].visible=!open&&f.mouth===n;
  face.frown.visible=!open&&f.mouth==='frown'||down;face.smile.visible=!open&&!f.mouth&&!down;
  // Now and then something catches her ear when nothing is wrong. Never under a hood, nor asleep.
  nextPerk-=dt;if(nextPerk<0){nextPerk=16+Math.random()*18;upFor=1.8;}upFor=Math.max(0,upFor-dt);
  const want=!awake||hooded?0:Math.min(brim,f.ears??(['','Happy','Love','Fascinated'].includes(kind)&&upFor>0?1:0));
  since=want&&upNow<.2?0:since+dt;upNow=T.MathUtils.damp(upNow,want,want?11:6,dt);raise(upNow-(want?.09*Math.abs(Math.sin(since*13))*Math.exp(-Math.pow(since%4,2)*.8):0));
  // Her ears say it too. Put back by relax(), so it is never added twice.
  drooped=T.MathUtils.damp(drooped,f.droop??0,5,dt);
  if(Math.abs(drooped)>1e-3)for(const [side,out]of [['L',1],['R',-1]]){const b=bones['Ear_'+side];if(!b)continue;if(!earRest.has(b))earRest.set(b,b.quaternion.clone());b.quaternion.multiply(sway.setFromAxisAngle(ahead,out*drooped));}
 }
 // where a thing sits on her face, by eye (0 on the left, 1 on the right) and drawn pixels below its middle
 const byEye=(eye,down,lift=8)=>{const [x,y]=middle(aw[eye?'eye_right':'eye_left']),{at}=her.onFace(x,y+down,1,1,lift);return [at[0]*M,at[1]*M,at[2]*M-HEAD_BACK];};
 // ---- keeping her hands and what is in them out of her head ----
 const [hx,hy,hz]=her.onFace(her.headAt[0],her.headAt[1],1,1,0).at,middleOfHead=new T.Vector3(hx*M,hy*M,her.headDepth*M-HEAD_BACK),toRest=skeleton.boneInverses[index.Head].clone().invert(),fromRest=skeleton.boneInverses[index.Head],v=new T.Vector3();
 function clear(p,gap){
  bones.Head.updateWorldMatrix(true,false);const q=bones.Head.worldToLocal(p.clone()).applyMatrix4(toRest);
  const depth=()=>{v.copy(q).sub(middleOfHead);const l=v.length()||1e-6;return l-her.rho(v.x/l,-v.y/l,v.z/l)*her.headScale*M-gap;};
  if(q.z<-.05)return p;let moved=false;for(let i=0;i<45&&depth()<0;i++){q.z+=.01;moved=true;}
  return moved?p.copy(bones.Head.localToWorld(q.applyMatrix4(fromRest))):p;}
 // Her arms are short and her cheeks are big: an arm grows a little, only while it reaches for something.
 const LONGER=1.5,arms={};for(const s of ['L','R'])arms[s]=['Forearm_'+s,'Hand_'+s].map(n=>[bones[n],bones[n].position.clone()]);
 function relax(){for(const [b,q]of earRest)b.quaternion.copy(q);earRest.clear();for(const list of Object.values(arms))for(const [b,p]of list)b.position.copy(p);}
 function stretch(side,target){const k=T.MathUtils.clamp(bones['Arm_'+side].getWorldPosition(new T.Vector3()).distanceTo(target)/(arms[side][0][1].length()+arms[side][1][1].length())+.02,1,LONGER);for(const [b,p]of arms[side])b.position.copy(p).multiplyScalar(k);}
 // Before her head or an ear is drawn: where her head is, in its own drawn pixels, and the small picture
 // of just those three (and how far off they are) that the line between them is found on.
 const px=1/(M*her.headScale),toPixels=new T.Matrix4().makeScale(px,px,px).multiply(new T.Matrix4().makeTranslation(-middleOfHead.x,-middleOfHead.y,-middleOfHead.z)).multiply(toRest),size=new T.Vector2(),near=her.near;
 const flat=new T.Scene(),picture=new T.WebGLRenderTarget(1,1,{samples:4,type:T.HalfFloatType}),was=new T.Color();let drawn=-1;near.ids.value=picture.texture;
 for(const n of ['head','ear_left','ear_right']){const paint=new T.MeshBasicMaterial({toneMapped:false,fog:false}),m=new T.SkinnedMesh(her[n].g,paint);paint.onBeforeCompile=s=>{s.fragmentShader='void main(){gl_FragColor=vec4('+(n==='head'?'1.,0.':'0.,1.')+',1./gl_FragCoord.w,1.);}';};paint.customProgramCacheKey=()=>'ids'+(n==='head');m.frustumCulled=false;flat.add(m);m.bind(skeleton,new T.Matrix4());if(m.morphTargetInfluences)m.morphTargetInfluences=body[n].morphTargetInfluences;}
 function prepare(renderer,scene,camera){
  if(renderer.info.render.frame===drawn)return;
  const target=renderer.getRenderTarget();if(target)size.set(target.width,target.height);else renderer.getDrawingBufferSize(size);
  if(picture.width!==size.x||picture.height!==size.y)picture.setSize(size.x,size.y);
  near.idDot.value.set(1/size.x,1/size.y);near.dotsPerMetre.value=camera.projectionMatrix.elements[5]*size.y/2;
  near.toHead.value.copy(bones.Head.matrixWorld).invert().premultiply(toPixels).multiply(camera.matrixWorld);
  const alpha=renderer.getClearAlpha(),shadows=renderer.shadowMap.autoUpdate,count=renderer.info.autoReset;renderer.getClearColor(was);
  renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=false;renderer.setClearColor(0,0);renderer.setRenderTarget(picture);renderer.clear();renderer.render(flat,camera);
  renderer.setRenderTarget(target);renderer.setClearColor(was,alpha);renderer.shadowMap.autoUpdate=shadows;renderer.info.autoReset=count;drawn=renderer.info.render.frame;
 }
 for(const n of ['head','ear_left','ear_right'])for(const m of [body[n],...body[n].children])m.onBeforeRender=prepare;
 // ---- what she wears ----
 const dyedCloth={},overalls=body.overalls,brown=overalls.material;
 function dye(id){if(!DYES[id])return brown;return dyedCloth[id]??=her.overalls.dye(DYES[id]);}
 let hooded=false;   // her ears stay down under a hood; her coat shows round it as it is, brushed or not
 function wear(id){
  hooded=['raincoat','pinkrain'].includes(id);
  const painted=id==='moon';for(const [k,s]of Object.entries(sets))for(const m of Object.values(s))m.visible=k===id;
  for(const n of ['torso','leg_left','leg_right','arm_left','arm_right'])body[n].visible=!painted;
  overalls.visible=id==='wonder'||id in DYES;if(overalls.visible){overalls.material=dye(id);overalls.children[0].material.color.copy(DYES[id]?her.overalls.dye.ink(DYES[id]):her.overalls.ink);}
 }
 // an ink line round the clothes the game cuts from her skin, so they are drawn like the rest
 const trim=cloth=>{const line=new T.SkinnedMesh(grown(cloth.geometry,INK_LINE*.8),inkShell(cloth.material.color.clone().set('#7d5a45')));line.name='ClothingLayer_ink';line.frustumCulled=false;cloth.add(line);line.bind(skeleton,new T.Matrix4());};
 // How dark it is where she stands, 0 to 1: her ink and her blush go down with the light.
 const dim=night=>{inkLight.value=1-.58*night;for(const n of ['blush_left','blush_right'])face[n].material.opacity=1-.6*night;};
 // For what is made to fit her: a point on her skull in a direction from its middle, her eyes, her ears.
 const skull=(x,y,z,off=0)=>{const l=Math.hypot(x,y,z);x/=l;y/=l;z/=l;return new T.Vector3(x,y,z).multiplyScalar(her.rho(x,-y,z)*her.headScale*M+off).add(middleOfHead);};
 const fit={skull,eye:byEye,middle:middleOfHead,ears:{L:body.ear_right,R:body.ear_left}};
 const coat=createFurCoat({model,skeleton,parts:{head:body.head,ear_left:body.ear_left,ear_right:body.ear_right},fur:her.ear_left.material.color,ink:her.head.ink,middle:middleOfHead});
 // Under a wide brim they lift only as far as it lets them.
 const under=wide=>{brim=wide?.1:1;};
 const api={dim,trim,under,wear,look,clear,relax,stretch,byEye,mouthAt,old,fit,coat:o=>coat.set(o)};
 wear('wonder');look();
 return api;
}
