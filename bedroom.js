import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// The bedroom as a doll's house would have it: wood with grain, cloth with a weave, no edge sharp enough to cut.
// Every texture is drawn here, nearly white, so the colours chosen for the house still tint them.
const roll=seed=>()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const cache=new Map();
function drawn(key,w,h,paint,{colour=true,repeat=[1,1]}={}){
 if(cache.has(key))return cache.get(key);
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'),w,h);
 const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=8;if(colour)t.colorSpace=T.SRGBColorSpace;cache.set(key,t);return t;
}
// Grain runs down the canvas: long wandering strokes, and now and then a knot.
function grain(c,x,y,w,h,random,strength=1){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let i=0;i<w/2.6;i++){const at=x+random()*w,sway=(random()-.5)*14,wave=random()*6;c.strokeStyle=`rgba(96,62,30,${(.03+random()*.085)*strength})`;c.lineWidth=.5+random()*1.7;c.beginPath();c.moveTo(at,y);for(let k=1;k<=8;k++)c.lineTo(at+sway*Math.sin(k/8*Math.PI)+Math.sin(k*1.3+wave)*1.6,y+h*k/8);c.stroke();}
 if(random()<.35){const kx=x+w*(.25+random()*.5),ky=y+h*(.15+random()*.7);for(let r=5;r>0;r--){c.strokeStyle=`rgba(88,52,24,${.09*strength})`;c.lineWidth=1.1;c.beginPath();c.ellipse(kx,ky,r*1.5,r*3.1,.1,0,7);c.stroke();}}
 c.restore();
}
const wood=()=>drawn('wood',256,512,(c,w,h)=>{c.fillStyle='#fffaf3';c.fillRect(0,0,w,h);grain(c,0,0,w,h,roll(41),.62);});
const BOARDS=21;
function boards(relief){return drawn(relief?'boards-relief':'boards',1500,1050,(c,w,h)=>{const random=roll(7),bw=w/BOARDS;
 for(let i=0;i<BOARDS;i++){let y=-random()*h*.6;while(y<h){const length=h*(.55+random()*.4),tone=231+random()*24;
  if(relief){c.fillStyle='#fff';c.fillRect(i*bw,y,bw,length);c.strokeStyle='#000';c.lineWidth=3.4;c.strokeRect(i*bw,y,bw,length);}
  else{c.fillStyle=`rgb(${tone},${tone-3-random()*5},${tone-9-random()*9})`;c.fillRect(i*bw,y,bw,length);grain(c,i*bw,y,bw,length,random,.75);c.strokeStyle='rgba(84,55,30,.36)';c.lineWidth=2;c.strokeRect(i*bw,y,bw,length);}
  y+=length;}}},{colour:!relief});}
export {slab,woodMat};
export const weave=(repeat=[14,14])=>drawn('weave'+repeat,64,64,(c,w,h)=>{const random=roll(19);c.fillStyle='#777';c.fillRect(0,0,w,h);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const up=(x+y)%2,v=130+random()*40+(up?55:0);c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(x*4+(up?0:.6),y*4+(up?.6:0),up?4:2.8,up?2.8:4);}},{colour:false,repeat});
const plaster=()=>drawn('plaster',256,256,(c,w,h)=>{const random=roll(3);c.fillStyle='#808080';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=random()<.5?0:255;c.fillStyle=`rgba(${v},${v},${v},${random()*.06})`;c.beginPath();c.ellipse(random()*w,random()*h,1+random()*7,1+random()*4,random()*3,0,7);c.fill();}},{colour:false,repeat:[6,1.4]});
// Where a thing meets the floor the light does not get in. Without this everything looks set down on top of a picture.
const contact=()=>drawn('contact',128,128,(c,w,h)=>{const d=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=n=>Math.min(1,Math.min(n,127-n)/30),s=t=>t*t*(3-2*t),i=(y*w+x)*4;d.data[i]=62;d.data[i+1]=42;d.data[i+2]=26;d.data[i+3]=255*s(e(x))*s(e(y));}c.putImageData(d,0,0);});

const woodMat=color=>new T.MeshStandardMaterial({color,map:wood(),roughness:.62});
const clothMat=(color,repeat,bump=1.1)=>new T.MeshStandardMaterial({color,roughness:1,bumpMap:weave(repeat),bumpScale:bump});
function add(parent,geometry,material,x=0,y=0,z=0){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
const slab=(w,h,d,r=.03,steps=3)=>new RoundedBoxGeometry(w,h,d,steps,Math.min(r,w/2.01,h/2.01,d/2.01));
// Fringe is many threads but one thing to draw.
const fringe=(parent,thread,material,places)=>add(parent,mergeGeometries(places.map(([x,y,z,lean=0])=>{const g=thread.clone();if(lean)g.rotateX(lean);return g.translate(x,y,z);})),material);
const keyed=(o,key)=>{o.userData.decorKey=key;return o;};

// Cushions: full in the middle, pinched along the seam, drawn out a little at the corners.
function cushion(w,h,d){const g=new T.BoxGeometry(2,2,2,26,8,18),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),fall=Math.pow(Math.max(0,(1-x*x*x*x)*(1-z*z*z*z)),.42),corner=1-.05*(1-Math.abs(x*z))*(Math.abs(x)>.9||Math.abs(z)>.9?1:0);
  p.setXYZ(i,x*w/2*corner,y*h/2*(.10+.90*fall)+.006*Math.sin(x*9+z*5)*fall,z*d/2*corner);}
 g.computeVertexNormals();return g;}
// The quilt: puffed between its stitches on top, hanging over the sides and the foot in loose folds.
const QUILT={w:1.62,z0:-.36,z1:1.0,top:.60,drop:.27};
function quiltGeometry(){const nx=84,nz=60,g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,{w,z0,z1,top,drop}=QUILT,span=w+drop*2,long=z1-z0+drop;
 for(let i=0;i<p.count;i++){const across=p.getX(i)*span,along=(.5-p.getY(i))*long,over=Math.max(0,Math.abs(across)-w/2),end=Math.max(0,along-(z1-z0)),side=Math.sign(across);
  const bend=t=>.055*(1-Math.exp(-t/.05)),fold=.018*Math.min(1,(over+end)/.12);
  const puff=over||end?0:.021*Math.pow(Math.abs(Math.sin(across/w*Math.PI*5)*Math.sin(along/(z1-z0)*Math.PI*4)),.45);
  const x=side*Math.min(Math.abs(across),w/2)+side*(bend(over)+(over?fold*Math.sin(along*15):0)),z=z0+Math.min(along,z1-z0)+bend(end)*1.9+(end?fold*.8*Math.sin(across*13):0);
  const y=top+puff-Math.max(over,end)*.98-(along<.05?.012*(1-along/.05):0)+.004*Math.sin(across*7+along*4);
  p.setXYZ(i,x,y,z);}
 g.computeVertexNormals();return g;}
export function makeBed(g){
 // The first three children are the frame, the mattress and the quilt; sleeping hides the third by its place.
 add(g,slab(1.68,.2,2.02,.05),woodMat('#d0aa84'),0,.27,0);
 add(g,slab(1.6,.24,1.94,.09,5),clothMat('#fff6e4',[22,26],.7),0,.44,.01);
 const quilt=keyed(add(g,quiltGeometry(),clothMat('#bca5ac',[20,18])),'bed');quilt.material.side=T.DoubleSide;
 // A turned-down hem and a knitted throw belong to the quilt, and go wherever it goes.
 const hem=add(quilt,slab(1.66,.035,.17,.017),clothMat('#fff3df',[24,3]),0,.622,-.33);hem.rotation.x=.05;
 const throwG=new T.PlaneGeometry(1,1,70,10),tp=throwG.attributes.position,reachX=QUILT.w/2+.075;
 for(let i=0;i<tp.count;i++){const a=tp.getX(i)*2.12,over=Math.max(0,Math.abs(a)-reachX),z=.63+tp.getY(i)*-.40;tp.setXYZ(i,Math.sign(a)*Math.min(Math.abs(a),reachX)+Math.sign(a)*.012*Math.min(1,over*20),.648-over*.95+.006*Math.sin(a*16+z*9)*(over?0:1),z+(over?.012*Math.sin(a*30):0));}
 throwG.computeVertexNormals();const knit=add(quilt,throwG,clothMat('#eeddbd',[26,6],2.6));knit.material.side=T.DoubleSide;
 fringe(quilt,new T.CylinderGeometry(.007,.01,.06,5),knit.material,[-1,1].flatMap(side=>Array.from({length:13},(_,i)=>[side*(reachX+.014),.39,.45+i*.03])));
 const pillow=add(g,cushion(1.24,.25,.5),clothMat('#fffaf0',[16,8],.8),0,.645,-.64);pillow.rotation.x=.10;
 // Headboard: a soft arch with a panel let into it, and posts to stand on.
 const arch=(w,h,r)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,h-r);s.bezierCurveTo(-w/2,h-r*.25,-w*.28,h,0,h);s.bezierCurveTo(w*.28,h,w/2,h-r*.25,w/2,h-r);s.lineTo(w/2,0);s.closePath();return s;};
 const plate=(w,h,r,depth,bevel)=>{const geo=new T.ExtrudeGeometry(arch(w-bevel*2,h-bevel,r),{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:24}),p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getY(i)*.9+.5,p.getX(i)*.6+.5);return geo;};
 add(g,plate(1.76,1.0,.42,.06,.025),woodMat('#cba27b'),0,.12,-1.05);add(g,plate(1.44,.62,.3,.012,.014),woodMat('#dcb893'),0,.40,-.975);
 add(g,slab(1.70,.26,.07,.03),woodMat('#cba27b'),0,.27,.985);
 for(const x of [-.76,.76])for(const z of [-.93,.95])add(g,new T.CylinderGeometry(.05,.036,.2,14),woodMat('#a87b55'),x,.1,z);
}
export function makeWardrobe(g){
 const body=woodMat('#cfa883'),door=woodMat('#ead3b0'),inset=woodMat('#f3e2c6'),brass=new T.MeshStandardMaterial({color:'#c9a45c',roughness:.32,metalness:.75});
 add(g,slab(1.1,1.34,.45,.035),body,0,.79,0);add(g,slab(1.2,.075,.53,.035),body,0,1.49,.01);add(g,slab(1.16,.075,.49,.03),body,0,.115,.01);
 for(const x of [-.47,.47])for(const z of [-.16,.18])add(g,new T.SphereGeometry(.045,14,10),body,x,.04,z);
 for(const x of [-.265,.265]){add(g,slab(.505,1.24,.035,.017),door,x,.8,.232);add(g,slab(.36,.62,.018,.009),inset,x,1.0,.252);add(g,slab(.36,.34,.018,.009),inset,x,.41,.252);
  const knob=add(g,new T.SphereGeometry(.024,16,12),brass,x*.2,.76,.274);knob.scale.z=.85;}
}
// A cloth shade that glows from inside; the light itself is hung in it by the house.
export function makeLamp(g){
 const wooden=woodMat('#b98b62'),shade=new T.MeshStandardMaterial({color:'#fbe9c6',roughness:1,bumpMap:weave([26,7]),bumpScale:1,side:T.DoubleSide,emissive:'#ffb95e',emissiveIntensity:0});
 add(g,new T.LatheGeometry([[0,0],[.17,0],[.175,.02],[.15,.045],[.05,.06],[.026,.1],[.022,.55],[.034,.6],[.022,.65],[.018,1.12],[0,1.12]].map(([x,y])=>new T.Vector2(x,y)),28),wooden);
 const cloth=add(g,new T.CylinderGeometry(.15,.25,.33,36,1,true),shade,0,1.27,0);
 for(const [r,y]of [[.151,1.435],[.251,1.105]]){const rim=add(g,new T.TorusGeometry(r,.008,8,40),clothMat('#e9cf9f',[8,1]),0,y,0);rim.rotation.x=Math.PI/2;}
 const bulb=new T.Mesh(new T.SphereGeometry(.055,14,10),new T.MeshBasicMaterial({color:'#ffe9bd'}));bulb.position.y=1.24;g.add(bulb);
 return on=>{shade.emissiveIntensity=on*.95;bulb.visible=on>.02;};
}
const contactMat=new Map();
export function contactShade(parent,w,d,x,z,opacity=.5,y=.0235){const key=opacity.toFixed(2);if(!contactMat.has(key))contactMat.set(key,new T.MeshBasicMaterial({map:contact(),transparent:true,opacity,depthWrite:false,toneMapped:false}));const m=new T.Mesh(new T.PlaneGeometry(w,d),contactMat.get(key));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=1;parent.add(m);return m;}
// A deep frame, a sill to put things on, and panes that hold a little of the sky.
export function makeWindow(world,x,y=1.1){const white=new T.MeshStandardMaterial({color:'#fff5e2',roughness:.55}),glass=new T.MeshStandardMaterial({color:'#cfe4e6',roughness:.06,metalness:.1,emissive:'#bfdcec',emissiveIntensity:.2});
 add(world,new T.BoxGeometry(1.4,.66,.03),glass,x,y,-3.83).castShadow=false;
 for(const side of [-1,1])add(world,slab(.085,.84,.13,.025),white,x+side*.74,y,-3.81);for(const side of [-1,1])add(world,slab(1.56,.085,.13,.025),white,x,y+side*.38,-3.81);
 add(world,slab(.04,.7,.07,.015),white,x,y,-3.80);add(world,slab(1.42,.035,.07,.015),white,x,y+.04,-3.80);add(world,slab(1.74,.05,.24,.022),white,x,y-.44,-3.77);return glass;}
export const boardFloor=floor=>{Object.assign(floor.material,{map:boards(false),bumpMap:boards(true),bumpScale:1.4,roughness:.5});floor.material.needsUpdate=true;};
export function dressBedroom(world,{floor,walls}){
 boardFloor(floor);
 for(const w of walls){w.material.bumpMap=plaster();w.material.bumpScale=1.6;w.material.roughness=.96;w.material.needsUpdate=true;}
 const white=new T.MeshStandardMaterial({color:'#fff5e2',roughness:.55});
 // Skirting along the back and the outer wall.
 add(world,slab(4.9,.13,.05,.02),white,-2.5,.08,-3.875);add(world,slab(.05,.13,3.35,.02),white,-4.875,.08,-2.25);
 const glass=makeWindow(world,-2.1);
 add(world,slab(.58,.5,.04,.018),woodMat('#cba27b'),-3.75,1.4,-3.885);
 // A woven rug to step out of bed onto.
 const rug=keyed(add(world,slab(1.0,.022,1.5,.011),clothMat('#c5cfb0',[10,15],3),-2.32,.034,-1.95),'rug');rug.castShadow=false;
 const band=clothMat('#fbf0da',[10,2],2);for(const z of [-.62,.62]){const b=add(rug,slab(.92,.008,.07,.003),band,0,.013,z);b.castShadow=false;}
 fringe(rug,new T.CylinderGeometry(.006,.009,.07,5),band,[-1,1].flatMap(z=>Array.from({length:21},(_,i)=>[-.47+i*.047,-.003,z*.782,Math.PI/2+(i%3-1)*.05]))).castShadow=false;
 const shade=(w,d,px,pz,opacity)=>contactShade(world,w,d,px,pz,opacity);
 shade(1.65,.85,-.8,-3.62,.55);shade(.62,.62,-4.7,-.95,.5);shade(1.3,.95,-.8,-2.62,.5);
 shade(5.3,.62,-2.5,-3.84,.34);shade(.55,3.9,-4.86,-2.25,.3);
 return {glass,underBed:shade(2.25,2.65,-3.75,-2.6,.62)};
}
export function makeCurtain(){const g=new T.PlaneGeometry(.42,.98,40,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),low=.5-y/.98,gather=.62+.38*low;p.setXYZ(i,x*gather,y,.035*Math.sin(x*46)*(.45+.55*low)+.01*Math.sin(x*17+y*5));}g.computeVertexNormals();
 const m=keyed(new T.Mesh(g,clothMat('#c5a897',[7,16],1)),'curtain');m.material.side=T.DoubleSide;m.castShadow=m.receiveShadow=true;return m;}
export function curtainRod(){const g=new T.Group(),m=woodMat('#b98b62');const rod=add(g,new T.CylinderGeometry(.017,.017,1.98,12),m);rod.rotation.z=Math.PI/2;for(const s of [-1,1])add(g,new T.SphereGeometry(.036,14,10),m,s*1.0,0,0);return g;}
// The tank she keeps the first of every fish in: a cabinet, a sandy floor, water one can see the top of.
export function makeAquarium(g){
 const body=woodMat('#cfa883'),front=woodMat('#ead3b0'),rim=woodMat('#b98b62');
 add(g,slab(.84,.48,.52,.03),body,0,.3,0);for(const x of [-.34,.34])for(const z of [-.18,.18])add(g,new T.CylinderGeometry(.03,.02,.08,10),rim,x,.04,z);
 for(const x of [-.2,.2]){add(g,slab(.37,.4,.02,.01),front,x,.3,.262);const knob=add(g,new T.SphereGeometry(.018,12,10),new T.MeshStandardMaterial({color:'#c9a45c',roughness:.32,metalness:.75}),x*.22,.3,.282);knob.castShadow=false;}
 const sand=new T.PlaneGeometry(.76,.46,24,14),p=sand.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*Math.sin(p.getX(i)*13)+.01*Math.cos(p.getY(i)*17));sand.computeVertexNormals();
 const bed=add(g,sand,clothMat('#e6d3a8',[9,6],2),0,.595,0);bed.rotation.x=-Math.PI/2;add(g,slab(.78,.05,.48,.01),clothMat('#e0cb9c',[9,1],2),0,.565,0);
 const random=roll(23);for(let i=0;i<9;i++){const s=add(g,new T.SphereGeometry(.018+random()*.018,10,8),new T.MeshStandardMaterial({color:['#b9b3a4','#d8c9b4','#9aa39b'][i%3],roughness:.7}),(random()-.5)*.68,.605,(random()-.5)*.38);s.scale.y=.6;}
 const leaf=new T.MeshStandardMaterial({color:'#7fa36c',roughness:.8,side:T.DoubleSide});
 for(const x of [-.27,.24])for(let i=0;i<6;i++){const tall=.17+random()*.13,geo=new T.PlaneGeometry(.026,tall,1,8),q=geo.attributes.position,lean=(random()-.5)*.1;for(let k=0;k<q.count;k++){const up=q.getY(k)/tall+.5;q.setXYZ(k,q.getX(k)*(1-up*.75)+lean*up*up+.012*Math.sin(up*7+i),up*tall,.02*Math.sin(up*5+i));}geo.computeVertexNormals();const o=add(g,geo,leaf,x+(random()-.5)*.09,.6,(random()-.5)*.18);o.rotation.y=random()*3;}
 const water=new T.Mesh(new T.BoxGeometry(.765,.37,.465),new T.MeshStandardMaterial({color:'#a9d8dd',transparent:true,opacity:.2,roughness:.05,depthWrite:false}));water.position.y=.785;g.add(water);
 const top=new T.Mesh(new T.PlaneGeometry(.765,.465),new T.MeshStandardMaterial({color:'#dff5f5',transparent:true,opacity:.34,roughness:.04,metalness:.1,depthWrite:false}));top.rotation.x=-Math.PI/2;top.position.y=.97;g.add(top);
 const glass=new T.Mesh(new T.BoxGeometry(.79,.45,.49),new T.MeshStandardMaterial({color:'#eefafa',transparent:true,opacity:.13,roughness:.04,metalness:.15,depthWrite:false}));glass.position.y=.81;g.add(glass);
 for(const z of [-.24,.24])add(g,slab(.82,.028,.028,.011),rim,0,1.04,z);for(const x of [-.395,.395])add(g,slab(.028,.028,.5,.011),rim,x,1.04,0);
}
