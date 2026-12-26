import * as T from 'three';
import {slab,contactShade} from './bedroom.js?v=look43';
import {add,cushion,lathe,leg,pipe,steel,brass} from './furniture.js?v=look43';
import {draw,surface} from './surfaces.js?v=look43';
import {bakeColours} from './rooms.js?v=look43';
// The instruments, each a little smaller than for grown people. A guitar and a violin lie along +x, strings towards +z.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.6,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),turned=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);return o;};
const paint=(g,color,{rough=.22,wood='#7a4a2c'}={})=>[mat(color,rough),mat(wood,.45)];
// ---- the drums, seen from the stool: where every drum and cymbal is struck
export const HITS={snare:[.10,.525,.50],hat:[.50,.68,.56],tom1:[.17,.70,.80],tom2:[-.15,.70,.80],floor:[-.44,.53,.52],crash:[-.46,.98,.86]};
export function drumKit(parent){
 const g=new T.Group(),still=new T.Group();parent.add(g);g.add(still);const shell=mat('#c33f45',.25,{metalness:.15}),band=steel(),skin=mat('#f7f3e8',.75),gold=mat('#d8a93f',.28,{metalness:.85}),black=mat('#2a2629',.7);
 const drum=(p,r,h,[x,y,z],tilt=0)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.x=tilt;p.add(o);add(o,new T.CylinderGeometry(r,r,h,40,1,true),shell,0,-h/2,0);add(o,new T.CylinderGeometry(r*.985,r*.985,.012,40),skin,0,-.004,0);add(o,new T.CylinderGeometry(r*.97,r*.97,.01,40),skin,0,-h,0);for(const y2 of [-.004,-h+.004])turned(add(o,new T.TorusGeometry(r+.003,.008,8,44),band,0,y2,0),Math.PI/2);for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;add(o,slab(.014,h*.5,.014,.004),band,Math.cos(a)*(r+.006),-h/2,Math.sin(a)*(r+.006)).rotation.y=-a;}return o;};
 // the big drum lies on its side, its face to us
 {const o=drum(still,.27,.36,[0,.285,1.12],Math.PI/2);o.position.z=1.12;const face=add(still,new T.CircleGeometry(.255,44),mat('#fbf6ea',.7,{map:draw('drum-face',256,256,(c,w)=>{c.fillStyle='#fffaf0';c.fillRect(0,0,w,w);c.strokeStyle='#c33f45';c.lineWidth=7;c.beginPath();c.arc(w/2,w/2,w*.42,0,7);c.stroke();c.fillStyle='#c33f45';for(const [x,y,s]of [[.40,.62,.075],[.62,.56,.075]]){c.beginPath();c.ellipse(w*x,w*y,w*s,w*s*.75,-.35,0,7);c.fill();c.fillRect(w*(x+s*.72),w*(y-.31),w*.026,w*.31);}c.beginPath();c.moveTo(w*.454,w*.31);c.lineTo(w*.70,w*.25);c.lineTo(w*.70,w*.33);c.lineTo(w*.454,w*.39);c.fill();})}),0,.285,1.129);face.castShadow=false;for(const s of [-1,1])add(still,leg(.30,.011,.009),band,s*.25,.14,1.0).rotation.z=s*.35;}
 drum(still,.15,.13,HITS.snare,.06);drum(still,.13,.15,HITS.tom1,-.22);drum(still,.14,.16,HITS.tom2,-.22);drum(still,.19,.32,HITS.floor);
 for(const [x,,z]of [HITS.snare]){add(still,leg(.36,.014,.014),band,x,.21,z);for(let i=0;i<3;i++){const a=i*2.09;turned(add(still,leg(.24,.009,.009),band,x+Math.cos(a)*.09,.07,z+Math.sin(a)*.09),Math.sin(a)*.95,0,-Math.cos(a)*.95);}}
 for(let i=0;i<3;i++){const a=i*2.09+.5,[x,,z]=HITS.floor;add(still,leg(.40,.010,.010),band,x+Math.cos(a)*.2,.20,z+Math.sin(a)*.2);}
 for(const s of [-1,1])add(still,leg(.18,.012,.012),band,s*.10,.60,.95);
 const disc=(r)=>lathe([[0,.018],[.03,.016],[.045,.004],[r,-.012],[r,-.015],[.04,0],[0,.012]],44),plates={};
 for(const [id,r]of [['hat',.15],['crash',.215]]){const [x,y,z]=HITS[id];add(still,leg(y,.010,.013),band,x,y/2,z);for(let i=0;i<3;i++){const a=i*2.09+.4;turned(add(still,leg(.26,.009,.009),band,x+Math.cos(a)*.10,.08,z+Math.sin(a)*.10),Math.sin(a)*.95,0,-Math.cos(a)*.95);}const p=new T.Group();p.position.set(x,y,z);g.add(p);add(p,disc(r),gold);if(id==='hat')add(p,disc(r),gold,0,-.022,0).rotation.x=Math.PI;plates[id]=p;add(still,new T.SphereGeometry(.012,10,8),band,x,y+.03,z);}
 // what the drummer sits on
 add(still,lathe([[0,0],[.15,0],[.165,.02],[.16,.055],[0,.065]],36),black,0,.315,0);add(still,leg(.30,.018,.018),band,0,.16,0);for(let i=0;i<3;i++){const a=i*2.09;turned(add(still,leg(.24,.010,.010),band,Math.cos(a)*.09,.08,Math.sin(a)*.09),Math.sin(a)*.95,0,-Math.cos(a)*.95);}
 contactShade(still,1.5,1.5,0,.6,.45);bakeColours(still);
 let hats=0,crash=0;return {g,hit(id){if(id==='hat')hats=1;if(id==='crash')crash=1;},at:id=>g.localToWorld(V(...HITS[id])),update(dt,time){hats*=Math.exp(-dt*7);crash*=Math.exp(-dt*1.6);plates.hat.rotation.set(.05*hats*Math.sin(time*40),0,.05*hats*Math.cos(time*37));plates.crash.rotation.set(-.18+.20*crash*Math.sin(time*13),0,.12+.14*crash*Math.cos(time*13));}};}
export function drumstick(){const g=new T.Group();turned(add(g,new T.CylinderGeometry(.0055,.009,.26,10),mat('#e2bd85',.6),0,0,.10),Math.PI/2);add(g,new T.SphereGeometry(.0095,10,8),mat('#e2bd85',.6),0,0,.235);return g;}
// ---- a small grand piano; the keys towards -z, where the player sits
const CASE=[[-.62,0],[.62,0],[.62,1.12]];
function caseShape(grow=0){const s=new T.Shape();s.moveTo(-.62-grow,-grow);s.lineTo(.62+grow,-grow);s.lineTo(.62+grow,.92);s.bezierCurveTo(.62+grow,1.16+grow,.30,1.18+grow,.12,1.10+grow);s.bezierCurveTo(-.16,.96+grow,-.10-grow,.66,-.36-grow,.58+grow);s.bezierCurveTo(-.55-grow,.52+grow,-.62-grow,.46,-.62-grow,.30);s.closePath();return s;}
export const KEYS={y:.625,z:-.10,x:i=>-.02-(i-5)*.034};   // where the key of a half-tone is, for her right hand
export function babyGrand(parent){
 const g=new T.Group(),still=new T.Group();parent.add(g);g.add(still);const [gloss,wood]=paint(g,'#7c3a34',{rough:.14}),gold=brass(),ivory=mat('#fffdf5',.3);
 const body=new T.ExtrudeGeometry(caseShape(),{depth:.20,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:24});body.rotateX(Math.PI/2);add(still,body,gloss,0,.74,0);
 const lid=new T.ExtrudeGeometry(caseShape(.022),{depth:.016,bevelEnabled:true,bevelSize:.007,bevelThickness:.007,bevelSegments:2,curveSegments:24});lid.rotateX(Math.PI/2);add(still,lid,gloss,0,.782,.02);
 add(still,slab(1.24,.075,.25,.012),gloss,0,.560,-.125);for(const s of [-1,1])add(still,slab(.075,.10,.25,.014),gloss,s*.583,.635,-.125);add(still,slab(1.09,.10,.02,.006),gloss,0,.665,-.012);
 const keys=add(g,new T.BoxGeometry(1.085,.022,.19),[ivory,ivory,mat('#ffffff',.28,{map:draw('piano-keys',1024,180,(c,w,h)=>{c.fillStyle='#fffdf6';c.fillRect(0,0,w,h);const n=28,k=w/n;for(let i=0;i<=n;i++){c.fillStyle='rgba(90,75,65,.55)';c.fillRect(i*k-1.5,0,3,h);}for(let i=0;i<n;i++)if(![2,6].includes(i%7)){c.fillStyle='#211d20';c.beginPath();c.roundRect((i+1)*k-k*.29,0,k*.58,h*.60,[0,0,5,5]);c.fill();c.fillStyle='rgba(255,255,255,.18)';c.fillRect((i+1)*k-k*.18,4,k*.12,h*.48);}})}),ivory,ivory,ivory],0,.608,-.122);keys.castShadow=false;keys.rotation.y=Math.PI;
 const press=[0,1].map(()=>{const o=add(g,slab(.036,.010,.17,.003),mat('#ffe9b8',.4),0,.618,-.125);o.castShadow=false;return o;});
 for(const [x,z]of [[-.52,.06],[.52,.06],[.30,.92]]){add(still,lathe([[0,0],[.022,0],[.03,.05],[.026,.12],[.045,.42],[.055,.54],[0,.54]],20),gloss,x,.02,z);add(still,new T.SphereGeometry(.022,12,8),gold,x,.02,z);}
 add(still,slab(.16,.30,.03,.01),gloss,0,.38,.06);for(const x of [-.05,0,.05])add(still,slab(.024,.010,.09,.004),gold,x,.045,-.01);
 // what she plays from
 const desk=new T.Group();desk.position.set(0,.80,.14);desk.rotation.x=.34;still.add(desk);add(desk,slab(.56,.125,.014,.006),gloss,0,.066,0);add(desk,slab(.56,.016,.04,.005),gloss,0,.008,-.02);for(const x of [-.11,.11])turned(add(desk,new T.PlaneGeometry(.17,.115),mat('#fffdf4',.9,{map:sheet(),side:T.DoubleSide}),x,.072,-.012),0,Math.PI,0);
 // and sits on
 add(still,cushion(.56,.09,.30,{puff:.4,seed:71}),mat('#2f2a33',.8),0,.335,-.44);add(still,slab(.56,.05,.30,.012),gloss,0,.275,-.44);for(const x of [-.23,.23])for(const z of [-.54,-.34])add(still,leg(.25,.02,.014),gloss,x,.13,z);
 contactShade(still,1.6,1.7,0,.38,.45);bakeColours(still);
 return {g,key:(x,down)=>g.localToWorld(V(x,KEYS.y+.045-(down?.018:0),KEYS.z)),show(i,x,down){press[i].visible=down;press[i].position.x=x;}};}
export const sheet=()=>draw('music-sheet',200,150,(c,w,h)=>{c.fillStyle='#fffdf4';c.fillRect(0,0,w,h);for(let r=0;r<4;r++){for(let i=0;i<5;i++){c.fillStyle='rgba(60,50,60,.55)';c.fillRect(12,18+r*32+i*4,w-24,1);}for(let i=0;i<9;i++){const x=24+i*18,y=18+r*32+((i*5+r*3)%5)*4;c.fillStyle='#2b2530';c.beginPath();c.ellipse(x,y,3.6,2.7,-.4,0,7);c.fill();c.fillRect(x+2.7,y-13,1.3,13);}}});
// ---- guitar and violin: a waisted body from its outline, a neck, strings
function waisted(points,depth,bevel){const top=new T.SplineCurve(points.map(p=>new T.Vector2(...p))).getPoints(40),s=new T.Shape(),all=[...top,...top.slice(1,-1).reverse().map(p=>new T.Vector2(p.x,-p.y))];s.setFromPoints(all);const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:8});g.translate(0,0,-depth/2);return g;}
const face=(points,k)=>{const top=new T.SplineCurve(points.map(p=>new T.Vector2(p[0]*k,p[1]*k))).getPoints(40),s=new T.Shape();s.setFromPoints([...top,...top.slice(1,-1).reverse().map(p=>new T.Vector2(p.x,-p.y))]);return new T.ShapeGeometry(s);};
export const GUITAR={strum:-.035,neck:.33};
export function guitar(){
 const g=new T.Group(),o=[[-.23,0],[-.222,.07],[-.16,.145],[-.07,.135],[.005,.092],[.07,.095],[.13,.112],[.185,.07],[.195,0]],side=mat('#8a4a26',.35),top=mat('#e2a556',.35),dark=mat('#3a2520',.5),ivory=mat('#fff6e2',.5);
 add(g,waisted(o,.062,.008),side);add(g,face(o,.965),top,-.0005,0,.0405).castShadow=false;add(g,new T.CircleGeometry(.040,28),mat('#241612',.9),.045,0,.0415).castShadow=false;add(g,new T.RingGeometry(.041,.049,30),ivory,.045,0,.0418).castShadow=false;add(g,slab(.025,.10,.012,.004),dark,-.125,0,.046);
 add(g,slab(.36,.040,.022,.008),dark,.30,0,.034);for(let i=0;i<8;i++)add(g,slab(.003,.040,.003,.001),steel(),.17+i*.038,0,.046);add(g,slab(.095,.058,.018,.008),side,.522,0,.030);for(const s of [-1,1])for(let i=0;i<3;i++)add(g,new T.SphereGeometry(.008,8,6),steel(),.495+i*.026,s*.037,.030);
 for(let i=0;i<6;i++){const l=add(g,new T.BoxGeometry(.605,.0016,.0016),steel(),.178,-.0135+i*.0054,.0505);l.castShadow=false;}return bakeColours(g)??g;}
export const VIOLIN={bridge:-.030,neck:.185};
export function violin(){
 const g=new T.Group(),o=[[-.135,0],[-.130,.045],[-.09,.072],[-.045,.055],[-.012,.040],[.022,.046],[.055,.058],[.085,.038],[.090,0]],body=mat('#9b4a22',.22),dark=mat('#241a1b',.4);
 add(g,waisted(o,.030,.006),body);for(const s of [-1,1])add(g,slab(.05,.005,.002,.0006),dark,-.025,s*.030,.0225).rotation.z=s*.25;add(g,slab(.20,.020,.010,.003),dark,.115,0,.026);add(g,slab(.075,.026,.006,.002),dark,-.10,0,.026);add(g,slab(.008,.036,.016,.002),mat('#d9a866',.6),VIOLIN.bridge,0,.028);
 add(g,slab(.12,.018,.016,.006),body,.155,0,.012);turned(add(g,new T.TorusGeometry(.014,.007,8,20),body,.232,0,.012),Math.PI/2);for(const [x,s]of [[.19,1],[.205,-1],[.215,1],[.20,-1]])add(g,slab(.006,.030,.006,.002),dark,x,s*.018,.012);add(g,cushion(.05,.022,.05,{puff:.5,seed:4,fine:.4}),dark,-.112,.045,.024);
 for(let i=0;i<4;i++){const l=add(g,new T.BoxGeometry(.27,.0013,.0013),steel(),.06,-.008+i*.0053,.0355);l.castShadow=false;}return bakeColours(g)??g;}
// The bow lies along +x, the frog, where it is held, at 0
export function bow(){const g=new T.Group();turned(add(g,new T.CylinderGeometry(.0035,.005,.42,8),mat('#7c4a2a',.4),.21,.018,0),0,0,Math.PI/2);add(g,slab(.40,.004,.007,.001),mat('#fbf8ee',.8),.205,0,0);add(g,slab(.03,.020,.010,.003),mat('#241a1b',.4),.012,.008,0);add(g,slab(.012,.020,.008,.002),mat('#7c4a2a',.4),.415,.009,0);return bakeColours(g)??g;}
export function microphone(color='#c39c55'){const g=new T.Group();add(g,lathe([[0,-.10],[.012,-.10],[.015,.02],[.022,.035],[0,.04]],18),mat('#2a272c',.4));add(g,lathe([[.0225,.030],[.026,.036],[.0225,.044]],22),mat(color,.3,{metalness:.7}));add(g,new T.SphereGeometry(.030,18,14),mat('#9a9ca2',.45,{metalness:.6}),0,.058,0);return bakeColours(g)??g;}
export function micStand(h=.66){const g=new T.Group(),m=steel();add(g,lathe([[0,0],[.11,0],[.105,.018],[.02,.03],[0,.03]],28),mat('#2a272c',.5));add(g,leg(h-.05,.009,.012),m,0,h/2,0);turned(add(g,leg(.10,.007,.007),m,0,h-.02,-.03),-1.0);return g;}
export function tambourine(){const g=new T.Group();turned(add(g,new T.TorusGeometry(.085,.014,10,34),mat('#e2574f',.5)),0);for(let i=0;i<8;i++){const a=i*Math.PI/4;add(g,new T.CylinderGeometry(.017,.017,.005,14),mat('#e6c25a',.3,{metalness:.8}),Math.cos(a)*.085,Math.sin(a)*.085,.0).rotation.x=Math.PI/2;}return bakeColours(g)??g;}
export function amp(color='#3a4a58'){const g=new T.Group();add(g,slab(.42,.40,.26,.03),mat(color,.85),0,.215,0);const m=add(g,new T.PlaneGeometry(.35,.25),mat('#cfc3a6',.95,{map:draw('amp-cloth',96,96,(c,w)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,w);for(let i=0;i<w;i+=4){c.fillStyle='rgba(80,60,40,.28)';c.fillRect(i,0,1.5,w);c.fillRect(0,i,w,1.5);}})}),0,.18,.1315);m.castShadow=false;for(let i=0;i<5;i++)add(g,new T.CylinderGeometry(.012,.012,.016,12),brass(),-.13+i*.065,.355,.135).rotation.x=Math.PI/2;add(g,pipe([[-.08,.41,0],[-.05,.445,0],[.05,.445,0],[.08,.41,0]],.009),mat('#241f22',.6));return g;}
