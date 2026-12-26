import * as T from 'three';
import {slab,contactShade} from './bedroom.js?v=look39';
import {add,lathe,pipe,leg,glaze,enamel,steel,brass} from './furniture.js?v=look39';
import {surface,draw,roll} from './surfaces.js?v=look39';
import {bakeColours} from './rooms.js?v=look39';
import {middled} from './picture.js?v=look39';
// What a dog has of its own: something to lie on, something to eat out of, something to chew, something round its neck.
// Everything stands on y=0 with its front towards +z, the same in the shop, at home and in the pictures on the page.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.7,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),TAU=Math.PI*2;
const kept=new Map(),once=(key,make)=>{if(!kept.has(key))kept.set(key,make());return kept.get(key);};
const cloth=(c,scale=5)=>once('cloth'+c+scale,()=>surface('cloth',c,{scale,bump:1.1})),wood=c=>once('wood'+c,()=>surface('wood',c,{scale:2,bump:.7}));
const turned=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);return o;};
export const BED_R=.40;   // how wide a bed is inside, before it is made to fit the one who lies there
const KIBBLE='#9a6238';
const soft=(g,m,x,z,y)=>{const o=add(g,new T.SphereGeometry(1,34,16),m,0,y,0);o.scale.set(x,.055,z);return o;};
// ---- beds
const BEDS={
 oat(g){const c=cloth('#d9c19a'),in_=cloth('#f6ecd8',8);const ring=add(g,new T.TorusGeometry(BED_R+.02,.095,18,52),c,0,.095,0);ring.rotation.x=Math.PI/2;ring.scale.set(1,.86,1);const p=ring.geometry.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),d=Math.exp(-(((a-Math.PI/2)/.55)**2));p.setZ(i,p.getZ(i)*(1-.0*d)+.035*d);}ring.geometry.computeVertexNormals();
  soft(g,in_,.40,.36,.07);for(let i=0;i<14;i++){const a=i/14*TAU+.1;add(g,new T.SphereGeometry(.008,8,6),cloth('#b98f5e'),Math.cos(a)*(BED_R+.10),.10,Math.sin(a)*(BED_R+.10)*.88);}},
 berry(g){const c=once('plush',()=>surface('cloth','#e79bad',{scale:9,bump:3}));for(let i=0;i<15;i++){const a=i/15*TAU,o=add(g,new T.SphereGeometry(.115,18,14),c,Math.cos(a)*(BED_R+.02),.095,Math.sin(a)*(BED_R+.02)*.9);o.scale.set(1,.92,1);}soft(g,once('plush2',()=>surface('cloth','#fbe3e6',{scale:9,bump:3})),.41,.37,.07);},
 sage(g){const c=cloth('#8fa883'),l=cloth('#dfe8d2',8);const s=new T.Shape(),r=BED_R+.10;s.moveTo(0,r*1.05);s.bezierCurveTo(r*1.15,r*.9,r*1.2,-r*.6,0,-r);s.bezierCurveTo(-r*1.2,-r*.6,-r*1.15,r*.9,0,r*1.05);const e=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.05,bevelThickness:.045,bevelSegments:6,curveSegments:26});const o=add(g,e,c,0,.045,0);o.rotation.x=-Math.PI/2;
  soft(g,l,.37,.40,.125).position.z=-.03;add(g,pipe([[0,.165,.44],[0,.20,.1],[0,.20,-.1],[0,.17,-.42]],.008),c);for(const z of [-.2,0,.2])for(const x of [-1,1])add(g,pipe([[0,.198,z+.05],[x*.13,.195,z-.02],[x*.25,.17,z-.09]],.006),c);const stem=add(g,pipe([[0,.08,-.44],[.02,.10,-.55],[.06,.14,-.60]],.022),c);stem.castShadow=true;}
};
// ---- its own house in the garden: one looks in at the front
const KENNELS={cedar:['#b07a4c','#a63f36','#f4e6cc'],mint:['#a9cdbd','#f6ead2','#5b7f78']};
function kennel(g,[side,roof,trim]){
 const w=wood(side),t=mat(trim,.6),r=mat(roof,.75),dark=mat('#4b372a',.95),W=.86,D=.86,H=.50;add(g,slab(W+.10,.07,D+.10,.02),t,0,.035,0);add(g,slab(W-.06,.012,D-.06,.004),cloth('#e7d3b0'),0,.078,0);
 for(const s of [-1,1]){for(let i=0;i<5;i++)add(g,slab(.035,H/5-.006,D-.02,.007),w,s*(W/2-.02),.075+(i+.5)*H/5,0);}for(let i=0;i<5;i++)add(g,slab(W-.05,H/5-.006,.035,.007),w,0,.075+(i+.5)*H/5,-D/2+.03);
 // the gable in front, with a round-headed way in
 const face=new T.Shape();face.moveTo(-W/2,0);face.lineTo(W/2,0);face.lineTo(W/2,H);face.lineTo(0,H+.27);face.lineTo(-W/2,H);const hole=new T.Path();hole.moveTo(-.235,0);hole.lineTo(.235,0);hole.lineTo(.235,.26);hole.absarc(0,.26,.235,0,Math.PI,false);hole.lineTo(-.235,0);face.holes.push(hole);
 const front=add(g,new T.ExtrudeGeometry(face,{depth:.035,bevelEnabled:false,curveSegments:24}),w,0,.075,D/2-.035);front.castShadow=true;const back=new T.Shape([[-W/2,0],[W/2,0],[0,.27]].map(p=>new T.Vector2(...p)));add(g,new T.ExtrudeGeometry(back,{depth:.035,bevelEnabled:false}),w,0,.075+H,-D/2+.012);
 {const p=[];p.push([-.25,.075,D/2+.006]);p.push([-.25,.33,D/2+.006]);for(let i=1;i<12;i++){const a=Math.PI-i/12*Math.PI;p.push([Math.cos(a)*.25,.335+Math.sin(a)*.25,D/2+.006]);}p.push([.25,.33,D/2+.006],[.25,.075,D/2+.006]);add(g,pipe(p,.017,60),t);}
 const slope=Math.atan2(.27,W/2),L=Math.hypot(.27,W/2)+.14;for(const s of [-1,1]){const o=new T.Group();o.position.set(s*(W/4+.045),.075+H+.135+.012,.01);o.rotation.z=-s*slope;g.add(o);add(o,slab(L,.03,D+.18,.008),r,0,0,0);for(let i=0;i<4;i++)add(o,slab(L*.255,.014,D+.19,.005),r,s*(-L/2+(i+.5)*L/4),.022+.002*(i%2),0);}
 add(g,slab(.07,.045,D+.20,.018),r,0,.075+H+.295,.01);
 {const o=add(g,new T.PlaneGeometry(.30,.095),mat('#fff',.6,{map:draw('kennel-sign',256,80,(c,W2,H2)=>{c.fillStyle='#fff6e2';c.fillRect(0,0,W2,H2);c.strokeStyle='#8a5a3a';c.lineWidth=6;c.strokeRect(5,5,W2-10,H2-10);c.fillStyle='#8a5a3a';c.font='600 44px Thonburi, "Noto Sans Thai", sans-serif';c.textBaseline='middle';middled(c,'บ้านหนู',W2/2,H2/2+3);})}),0,.655,D/2+.007);o.castShadow=false;}
 void dark;}
// ---- bowls, the machine, the pad
export function bowls(){const g=new T.Group(),tray=add(g,slab(.66,.018,.32,.03),mat('#c9d6c2',.85),0,.012,0);tray.castShadow=false;
 for(const [x,c]of [[-.155,'#e3987f'],[.155,'#8fb4c4']]){add(g,lathe([[0,.0],[.105,0],[.122,.012],[.108,.066],[.100,.070],[.093,.064],[.086,.022],[0,.018]],36),enamel(c),x,.02,0);}
 const water=add(g,new T.CircleGeometry(.090,30),mat('#bfe0ea',.05,{transparent:true,opacity:.8}),.155,.072,0);water.rotation.x=-Math.PI/2;water.castShadow=false;bakeColours(g);
 const food=kibble(38,.075);food.position.set(-.155,.045,0);g.add(food);return {g,food};}
function kibble(n,wide){const o=new T.InstancedMesh(new T.IcosahedronGeometry(.0125,0),mat(KIBBLE,.9),n),r=roll(61),m=new T.Matrix4(),e=new T.Euler(),c=new T.Color();for(let i=0;i<n;i++){const a=r()*TAU,d=Math.sqrt(r())*wide;m.makeRotationFromEuler(e.set(r()*6,r()*6,0));m.setPosition(Math.cos(a)*d,.012+.018*(1-d/wide)+.008*r(),Math.sin(a)*d);o.setMatrixAt(i,m);o.setColorAt(i,c.set(['#a86c3f','#8c5630','#b9824d'][i%3]).multiplyScalar(1.2));}o.castShadow=true;o.raycast=()=>{};return o;}
export function feeder(){const g=new T.Group(),white=mat('#f6f2ea',.35),sage=mat('#8fae9a',.4);add(g,slab(.26,.10,.27,.03),white,0,.05,0);add(g,slab(.24,.16,.18,.03),white,0,.17,-.035);const glass=add(g,slab(.21,.24,.17,.03),mat('#dbe9ea',.08,{transparent:true,opacity:.36,depthWrite:false}),0,.36,-.035);glass.castShadow=false;const food=add(g,slab(.19,.20,.15,.02),surface('stone','#a5703f',{scale:9,bump:4}),0,.35,-.035);add(g,slab(.23,.035,.19,.014),sage,0,.495,-.035);add(g,slab(.06,.018,.05,.008),white,0,.52,-.035);
 add(g,slab(.12,.05,.05,.014),sage,0,.115,.085);const face=add(g,new T.PlaneGeometry(.13,.05),mat('#fff',.3,{map:draw('feeder-face',128,48,(c,w,h)=>{c.fillStyle='#2f3d3a';c.fillRect(0,0,w,h);c.fillStyle='#bff0d4';c.font='600 30px Thonburi, sans-serif';c.textBaseline='middle';middled(c,'07:00',w/2,h/2+2);})}),0,.20,.0562);face.castShadow=false;
 add(g,lathe([[0,0],[.085,0],[.098,.010],[.090,.040],[.080,.042],[.074,.016],[0,.012]],32),sage,0,.0,.21);const spare=kibble(20,.055);spare.position.set(0,.018,.21);g.add(spare);food.geometry.translate(0,.10,0);food.position.y=.25;return {g,fill:k=>{food.scale.y=Math.max(.04,k);food.visible=k>.02;}};}
export function pad(){const g=new T.Group();add(g,slab(.72,.022,.54,.02),mat('#a9c4d8',.8),0,.011,0);const sheet=add(g,slab(.63,.012,.45,.008),surface('cloth','#f7f9fb',{scale:12,bump:.8}),0,.024,0);sheet.castShadow=false;const stains=[[-.12,.05,.10],[.13,-.06,.085],[.02,.12,.07],[-.17,-.11,.06],[.19,.10,.075]].map(([x,z,r],i)=>{const o=add(g,new T.CircleGeometry(r,26),once('stain',()=>mat('#ecd77d',.6,{transparent:true,opacity:.62,depthWrite:false})),x,.0312+i*.0002,z);o.rotation.x=-Math.PI/2;o.scale.y=.8;o.castShadow=false;return o;});return {g,sheet,show(k){stains.forEach((o,i)=>o.visible=k>i*.2+.05);}};}
// ---- to play with
export function ball(){const g=new T.Group();add(g,new T.SphereGeometry(.038,22,16),once('ball',()=>surface('cloth','#d9e05a',{scale:7,bump:1.6})),0,.038,0);const seam=[];for(let i=0;i<=40;i++){const a=i/40*TAU,y=.42*Math.sin(2*a),r=Math.sqrt(1-y*y);seam.push([.0385*r*Math.cos(a+.35*Math.sin(2*a)),.038+.0385*y,.0385*r*Math.sin(a+.35*Math.sin(2*a))]);}const o=add(g,pipe(seam,.0022,64),mat('#fffdf0',.8));o.castShadow=false;return g;}
const TOYS={
 rope(g){for(const [k,c]of [[0,'#e0685c'],[2.1,'#f4ead6'],[4.2,'#6f9fb8']])add(g,pipe(Array.from({length:15},(_,i)=>{const u=i/14-.5,a=u*13+k;return [u*.27,.026+.011*Math.cos(a),.011*Math.sin(a)];}),.0125,50),mat(c,1));for(const s of [-1,1]){add(g,new T.SphereGeometry(.031,16,12),mat('#f4ead6',1),s*.13,.028,0);for(let i=0;i<7;i++){const a=i*.9;add(g,pipe([[s*.15,.028,0],[s*.18,.026+.012*Math.cos(a),.014*Math.sin(a)],[s*.21,.014+.012*Math.max(0,Math.cos(a)),.028*Math.sin(a)]],.0055,8),mat(['#e0685c','#f4ead6','#6f9fb8'][i%3],1));}}},
 duck(g){const y=mat('#f6cf4d',.9),o=mat('#e88b3c',.7),k=mat('#2b2420',.3);const b=add(g,new T.SphereGeometry(.06,24,18),y,0,.052,0);b.scale.set(1,.86,1.25);const t=add(g,new T.ConeGeometry(.03,.05,16),y,0,.075,-.078);t.rotation.x=-1.0;add(g,new T.SphereGeometry(.041,22,16),y,0,.118,.040);const n=add(g,new T.SphereGeometry(.017,16,10),o,0,.112,.082);n.scale.set(1.2,.55,1.2);for(const s of [-1,1]){add(g,new T.SphereGeometry(.0055,10,8),k,s*.020,.128,.074);const w=add(g,new T.SphereGeometry(.034,16,12),mat('#eebb38',.9),s*.053,.058,-.004);w.scale.set(.35,.75,1.2);}}
};
// ---- round its neck: made on a ring of radius 1 that is laid on the neck and drawn to fit
export const COLLARS={red:'#c8413a',blue:'#3f6ea5',bell:'#e6b23c',flower:'#7fa97c'};
export function collar(id){const g=new T.Group(),c=COLLARS[id]??COLLARS.red;const o=add(g,new T.TorusGeometry(1,.105,10,44),mat(c,.65));o.rotation.x=Math.PI/2;o.scale.z=1.55;
 if(id==='bell'){const b=add(g,new T.SphereGeometry(.21,18,14),brass(),0,-.12,1.16);add(b,new T.TorusGeometry(.205,.02,8,24),brass()).rotation.x=Math.PI/2;add(b,slab(.05,.13,.05,.01),mat('#5b4218'),0,-.17,.08);}
 else if(id==='flower'){for(let i=0;i<9;i++){const a=i/9*TAU,f=new T.Group();f.position.set(Math.sin(a)*1.10,0,Math.cos(a)*1.10);f.rotation.y=a;g.add(f);for(let k=0;k<5;k++){const q=k/5*TAU;add(f,new T.SphereGeometry(.085,10,8),mat(['#f7b9c4','#fff4df','#f3d06a'][i%3],.9),Math.cos(q)*.09,Math.sin(q)*.09,.03).scale.z=.5;}add(f,new T.SphereGeometry(.055,10,8),mat('#e7a53a',.8),0,0,.09);}}
 else{const tag=add(g,new T.CylinderGeometry(.19,.19,.04,24),id==='blue'?steel():brass(),0,-.22,1.14);tag.rotation.x=Math.PI/2-.25;add(g,new T.TorusGeometry(.055,.018,8,16),steel(),0,-.04,1.12);}
 bakeColours(g);return g;}
const TARTAN=['#c9433c','#f4e6cc'];
const print=id=>mat('#fff',.95,{side:T.DoubleSide,map:draw('scarf-'+id,256,256,(c,w)=>{if(id==='red'){c.fillStyle=TARTAN[0];c.fillRect(0,0,w,w);for(let i=0;i<4;i++){const p=i*64;c.fillStyle='rgba(60,20,20,.35)';c.fillRect(p,0,22,w);c.fillRect(0,p,w,22);c.fillStyle='rgba(250,235,205,.75)';c.fillRect(p+38,0,5,w);c.fillRect(0,p+38,w,5);}}
 else if(id==='star'){c.fillStyle='#3e4f7c';c.fillRect(0,0,w,w);c.fillStyle='#f8dc7c';for(let i=0;i<4;i++)for(let k=0;k<4;k++){const x=32+i*64+(k%2)*32,y=32+k*64;c.beginPath();for(let q=0;q<10;q++){const a=q*Math.PI/5-Math.PI/2,r=q%2?7:17;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.fill();}}
 else{c.fillStyle='#eef0dc';c.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let k=0;k<4;k++){c.save();c.translate(32+i*64+(k%2)*30,32+k*64);c.rotate(i+k*1.7);c.fillStyle=(i+k)%2?'#7fa069':'#a9bf8a';c.beginPath();c.ellipse(0,0,9,22,0,0,TAU);c.fill();c.restore();}}})});
export function scarf(id){const g=new T.Group();
 if(id==='pink'){const m=mat('#ee9db3',.85);for(const s of [-1,1]){const o=add(g,new T.SphereGeometry(.42,20,14),m,s*.40,.34,1.02);o.scale.set(1,.72,.42);o.rotation.z=s*.3;const t=add(g,new T.ConeGeometry(.20,.62,14),m,s*.20,-.22,1.10);t.scale.z=.35;t.rotation.z=s*.35;}add(g,new T.SphereGeometry(.17,16,12),mat('#d97a95',.85),0,.24,1.14);const o=add(g,new T.TorusGeometry(1,.07,8,40),m);o.rotation.x=Math.PI/2;bakeColours(g);return g;}
 // folded round, tied behind, its point down the chest
 const m=print(id),o=add(g,new T.TorusGeometry(1.0,.17,10,44),m);o.rotation.x=Math.PI/2;o.scale.z=1.2;o.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=i%2?v*.4:v*3);
 const n=14,q=new T.PlaneGeometry(1,1,n,n),p=q.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=.5-p.getY(i),w=(1-v),a=u*1.25*w;p.setXYZ(i,Math.sin(a)*(1.10+.05*v),-.05-v*1.45,Math.cos(a)*(1.10+.10*v)+.25*v+.04*Math.sin(u*7)*v);}q.computeVertexNormals();add(g,q,m);return g;}
// ---- what she takes into her hands
export function lead(){return mat('#c8413a',.7);}
export const HELD={
 bag(g){add(g,slab(.20,.29,.10,.03),mat('#e9b660',.8),0,0,0);const o=add(g,new T.PlaneGeometry(.17,.20),mat('#fff',.7,{map:draw('kibble-bag',170,200,(c,w,h)=>{c.fillStyle='#fff3d8';c.fillRect(0,0,w,h);c.fillStyle='#8a5a3a';c.beginPath();c.ellipse(w/2,h*.56,34,28,0,0,TAU);c.fill();for(const [x,y]of [[-40,-34],[-14,-52],[14,-52],[40,-34]]){c.beginPath();c.ellipse(w/2+x,h*.56+y,13,17,x*.008,0,TAU);c.fill();}})}),0,-.01,.0515);o.castShadow=false;add(g,slab(.19,.03,.06,.01),mat('#c98a3f',.8),0,.15,0);},
 brush(g){add(g,slab(.095,.018,.055,.009),mat('#c98a62',.5),0,.012,0);for(let i=0;i<8;i++)for(let k=0;k<4;k++)add(g,leg(.022,.0016,.0016),mat('#efe6d6',.6),-.038+i*.011,-.007,-.018+k*.012);add(g,leg(.11,.012,.009),mat('#c98a62',.5),-.10,.012,0).rotation.z=Math.PI/2;},
 roll(g){const o=add(g,new T.CylinderGeometry(.045,.045,.42,20),surface('cloth','#f7f9fb',{scale:12,bump:.8}));o.rotation.z=Math.PI/2;},
 sack(g){const m=mat('#7fa58b',.75);const o=add(g,new T.SphereGeometry(.10,20,16),m,0,-.10,0);o.scale.set(1,1.05,.9);for(const s of [-1,1]){const e=add(g,new T.SphereGeometry(.04,12,10),m,s*.04,.02,0);e.scale.set(.5,1,.3);e.rotation.z=-s*.5;}},
 clipper(g){add(g,slab(.035,.10,.03,.012),mat('#8fb4c4',.4),0,0,0);add(g,slab(.034,.02,.014,.004),steel(),0,.058,.004);for(let i=0;i<7;i++)add(g,slab(.002,.012,.004,.001),steel(),-.013+i*.0043,.07,.006);},
 nail(g){for(const s of [-1,1]){const o=add(g,slab(.014,.11,.012,.005),mat('#e0685c',.5),s*.014,-.03,0);o.rotation.z=s*.16;add(g,slab(.008,.03,.006,.002),steel(),s*.006,.04,0).rotation.z=-s*.25;}},
 scope(g){add(g,new T.CylinderGeometry(.028,.028,.014,22),steel()).rotation.x=Math.PI/2;},
 shower(g){const c=steel();add(g,leg(.14,.011,.011),c,0,.07,0);const o=add(g,new T.CylinderGeometry(.045,.030,.03,24),c,0,-.012,.0);void o;}
};
export function held(id){const g=new T.Group();HELD[id](g);bakeColours(g);g.visible=false;return g;}
// ---- in the garden, for those who are gone: a stone with a paw on it, flowers, a small light at night
export function memorial(names){const g=new T.Group();contactShade(g,1.3,.9,0,0,.35,.004);const stone=surface('stone','#d9d4c8',{scale:2,bump:.6});const r=roll(17);
 for(let i=0;i<13;i++){const a=i/13*TAU,o=add(g,new T.SphereGeometry(.07+.02*r(),12,9),stone,Math.cos(a)*.62,.02,Math.sin(a)*.42);o.scale.y=.55;}
 names.slice(-4).forEach((n,i,all)=>{const x=(i-(all.length-1)/2)*.30,s=new T.Shape(),w=.115;s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,.20);s.absarc(0,.20,w,0,Math.PI,false);s.lineTo(-w,0);const o=add(g,new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3,curveSegments:20}),stone,x,0,-.08);o.rotation.x=-.10;
  const f=add(g,new T.PlaneGeometry(.19,.26),mat('#fff',.85,{transparent:true,map:draw('stone-'+n.name+n.day,190,260,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#7a6a58';c.beginPath();c.ellipse(W/2,H*.40,24,20,0,0,TAU);c.fill();for(const [a,b]of [[-29,-22],[-10,-36],[10,-36],[29,-22]]){c.beginPath();c.ellipse(W/2+a,H*.40+b,9,12,0,0,TAU);c.fill();}c.font='600 40px Thonburi, "Noto Sans Thai", sans-serif';const t=c.measureText(n.name).width,k=Math.min(1,160/t);c.save();c.translate(W/2-t*k/2,H*.66);c.scale(k,1);c.textAlign='left';c.fillText(n.name,0,0);c.restore();})}),x,.160,-.0345);f.rotation.x=-.10;f.castShadow=false;f.userData.moves=true;});
 const green=mat('#7fa35a',.85);for(let i=0;i<22;i++){const a=r()*TAU,d=.44+.12*r(),x=Math.cos(a)*d,z=Math.sin(a)*d*.62+(Math.sin(a)<0?0:.05),h=.07+.07*r();add(g,leg(h,.004,.004),green,x,h/2,z);const c=['#fff7e6','#f7c3cf','#f6d977','#cdbbe8'][i%4];for(let k=0;k<5;k++){const q=k/5*TAU;add(g,new T.SphereGeometry(.013,8,6),mat(c,.9),x+Math.cos(q)*.015,h,z+Math.sin(q)*.015).scale.y=.5;}add(g,new T.SphereGeometry(.009,8,6),mat('#e7a53a',.8),x,h+.005,z);}
 const lamp=mat('#fff3cf',.5,{emissive:'#ffce7a',emissiveIntensity:0}),star=new T.Shape();for(let q=0;q<10;q++){const a=q*Math.PI/5+Math.PI/2,l=q%2?.022:.05;star.lineTo(Math.cos(a)*l,Math.sin(a)*l);}add(g,leg(.34,.007,.007),mat('#8a6242',.8),.60,.17,.02);const o=add(g,new T.ExtrudeGeometry(star,{depth:.012,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),lamp,.60,.37,.015);o.userData.moves=true;bakeColours(g);return {g,lamp};}
// ---- one of the goods by its name, as it lies on a shelf or stands at home
export function good(id){const [kind,look]=id.split('-'),g=new T.Group();
 if(kind==='bed')BEDS[look](g);else if(kind==='kennel')kennel(g,KENNELS[look]);else if(kind==='feeder'){const f=feeder();f.fill(.8);g.add(f.g);}else if(kind==='toy')TOYS[look](g);
 else{const o=kind==='collar'?collar(look):scarf(look);o.scale.setScalar(.095);o.position.y=kind==='scarf'&&look!=='pink'?.16:kind==='collar'?.03:.07;o.rotation.x=kind==='collar'?0:.0;g.add(o);}
 bakeColours(g);return g;}
export {V as at};
