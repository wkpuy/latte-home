import * as T from 'three';
import {WEAR} from './house-layout.js?v=look42';
import {slab,contactShade} from './bedroom.js?v=look42';
import {add,cushion,lathe,pipe,leg,steel,brass,pottedPlant} from './furniture.js?v=look42';
import {surface,draw} from './surfaces.js?v=look42';
import {bakeColours} from './rooms.js?v=look42';
import {signBoard} from './eatery-scene.js?v=look42';
import {sunPhase} from './weather-state.js?v=look42';
import {shopOpen} from './shop-goods.js?v=look42';
import {hire} from './staff.js?v=look42';
// Two dress shops beside the bistro, and across the lane the one with shoes, hats and glasses. All that stands on the
// floor stands along the back wall, so there is room before it for her, for whoever keeps the shop, and one more.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=(color,roughness=.7,more={})=>new T.MeshStandardMaterial({color,roughness,...more}),both=o=>Object.assign(o,{side:T.DoubleSide});
const STYLE={
 dresses:{wall:['#f3e3e6','#efd8dd'],skirt:'#c9a6ad',floor:['#efe4d8','#e3d3c4'],wood:'#e8d8c4',ink:'#8c4a5c',paper:'#fff4f1',who:'coco',emoji:'👗'},
 cosy:{wall:['#e9e4f3','#e0d9ee'],skirt:'#b8abd2',floor:['#e6d3b6','#dcc6a5'],wood:'#d9bd95',ink:'#6d5a94',paper:'#fbf7ff',who:'momo',emoji:'🌙'},
 shoes:{wall:['#dfeae6','#d3e2dc'],skirt:'#7f9f96',floor:['#d6c2a4','#c9b392'],wood:'#b98b62',ink:'#3d5b54',paper:'#fdf6e2',who:'dodo',emoji:'👟'}};
export function createWearShops(d,house,actor){
 const all=new T.Group();all.name='WearShops';house.world.add(all);const chrome=steel(),gold=brass(),white=mat('#fbf7ee',.5),bulb=mat('#fff3cf',.5,{emissive:'#ffce7a',emissiveIntensity:0}),rooms={};
 const glass=mat('#dcebee',.06,{metalness:.35});
 // ---- a thing on a hanger: `kind` dress, top or trousers, seen from its side on the rail or from its front
 const hung=(g,x,y,z,kind,color,trim,turn=1.25)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.y=turn;g.add(o);add(o,pipe([[0,.10,0],[.018,.085,0],[.012,.06,0],[0,.045,0]],.0035,8),chrome);add(o,pipe([[-.12,.0,0],[0,.045,0],[.12,.0,0]],.006,8),chrome);const m=mat(color,.85),t=mat(trim,.85);
  if(kind==='trousers'){for(const s of [-1,1])add(o,slab(.095,.42,.04,.018),m,s*.05,-.22,0).rotation.z=s*.03;add(o,slab(.20,.045,.045,.018),t,0,-.012,0);return o;}
  const long=kind==='dress'?.52:kind==='robe'?.48:.30,w=kind==='dress'?.20:.135,body=add(o,lathe([[0,.02],[.07,.02],[.105,-.03],[.092,-.17],[mixn(.092,w,.45),-.17-(long-.17)*.45],[w,-long],[w-.008,-long],[0,-long+.05]],26),m);body.scale.z=.34;
  for(const s of [-1,1]){const l=kind==='dress'?.07:.17,a=add(o,new T.CapsuleGeometry(.036,l,5,12),m,s*(.118+l*.18),-.055-l*.42,0);a.rotation.z=s*.34;a.scale.z=.7;}
  if(kind==='dress'){const b=add(o,lathe([[.094,-.155],[.099,-.165],[.099,-.185],[.094,-.19]],26),t);b.scale.z=.36;const h=add(o,lathe([[w,-long+.02],[w+.004,-long+.015],[w+.004,-long-.004],[w-.004,-long-.006]],26),t);h.scale.z=.35;}else{add(o,slab(.012,long-.04,.012,.004),t,0,-long/2,.036);if(kind==='robe'){const b=add(o,lathe([[.112,-.2],[.12,-.21],[.12,-.24],[.112,-.25]],26),t);b.scale.z=.38;}}
  return o;};
 const mixn=(a,b,t)=>a+(b-a)*t;
 const rail=(g,x,z,w,y=1.42)=>{add(g,leg(w,.013,.013),gold,x,y,z).rotation.z=Math.PI/2;for(const s of [-1,1]){add(g,leg(y,.013,.013),gold,x+s*w/2,y/2,z);add(g,slab(.06,.02,.36,.008),gold,x+s*w/2,.012,z);add(g,new T.SphereGeometry(.022,14,10),gold,x+s*w/2,y+.008,z);}};
 // ---- a dressmaker's figure, with something finished on it
 const figure=(g,x,z,make)=>{const o=new T.Group();o.position.set(x,0,z);g.add(o);contactShade(g,.6,.5,x,z,.4);add(o,lathe([[0,0],[.15,0],[.155,.02],[.04,.045],[0,.045]],30),gold);add(o,leg(.62,.014,.014),gold,0,.34,0);const b=add(o,lathe([[0,.62],[.115,.63],[.13,.70],[.10,.84],[.125,.97],[.12,1.05],[.05,1.11],[.045,1.17],[0,1.18]],30),mat('#efe2cf',.9));b.scale.z=.78;add(o,new T.SphereGeometry(.03,16,12),gold,0,1.20,0);make(o);return o;};
 const tiers=(o,list)=>{for(const [y,r0,r1,h,color,fold=14]of list){const g=new T.CylinderGeometry(r0,r1,h,84,1,true),p=g.attributes.position;for(let i=0;i<p.count;i++){if(p.getY(i)>0)continue;const a=Math.atan2(p.getX(i),p.getZ(i)),k=1+.055*Math.cos(a*fold);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}g.scale(1,1,.82);g.computeVertexNormals();add(o,g,both(mat(color,.75)),0,y-h/2,0);}};
 const bodice=(o,color,trim)=>{const b=add(o,lathe([[.115,.82],[.108,.84],[.134,.97],[.128,1.03],[.10,1.06]],32),both(mat(color,.7)));b.scale.z=.80;for(const s of [-1,1]){const a=add(o,new T.SphereGeometry(.056,16,12),mat(color,.7),s*.135,1.015,0);a.scale.set(1,.85,.9);}const w=add(o,lathe([[.118,.815],[.124,.825],[.124,.85],[.114,.86]],32),mat(trim,.5));w.scale.z=.8;};
 // ---- a pair of shoes, small enough for a shelf
 const pair=(g,x,y,z,upper,sole,{high=.05,toe=upper,k=1,turn=.35}={})=>{const u=mat(upper,.6),s=mat(sole,.7),t=mat(toe,.6);for(const e of [-1,1]){const o=new T.Group();o.position.set(x+e*.062*k,y,z);o.rotation.y=turn;o.scale.setScalar(k);g.add(o);const b=add(o,slab(.088,.022,.17,.011),s,0,.011,0);b.castShadow=false;add(o,lathe([[0,0],[.042,0],[.043,high],[.036,high+.006],[.032,high],[0,high-.01]],20),u,0,.02,-.036);const f=add(o,new T.SphereGeometry(.043,18,12),t,0,.026,.036);f.scale.set(1,.78,1.12);}};
 const crownOf=(g,x,y,z,color,band,{r=.09,brim=.075,tall=.075,curl=0}={})=>{const o=new T.Group();o.position.set(x,y,z);g.add(o);const b=lathe([[0,tall],[r*.8,tall*.98],[r*.94,tall*.7],[r,0],[r+brim*.6,-.006],[r+brim,-.018],[r+brim-.004,-.024],[r,-.008]],40);if(curl){const p=b.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),l=Math.hypot(X,p.getZ(i));if(l>r)p.setY(i,p.getY(i)+curl*(l-r)*Math.pow(Math.abs(X)/l,2));}b.computeVertexNormals();}add(o,b,both(mat(color,.9)));add(o,lathe([[r*.985,.004],[r*1.03,.006],[r*1.015,.024],[r*.975,.026]],40),mat(band,.6));return o;};
 const folded=(g,x,y,z,colors,seed=1)=>colors.forEach((c,i)=>add(g,cushion(.24,.055,.19,{puff:.5,seed:seed+i}),mat(c,1),x+.004*Math.sin(i*2.1),y+.028+i*.048,z).castShadow=i===0);
 const shelf=(g,x,y,z,w,deep,m)=>{add(g,slab(w,.028,deep,.008),m,x,y,z);for(const s of [-1,1])add(g,slab(.02,.07,deep*.7,.006),gold,x+s*(w/2-.10),y-.045,z-.02);};
 for(const r of WEAR.rooms){
  const k=STYLE[r.id],W=r.x1-r.x0,D=r.z1-r.z0,h=W/2,back=r.z0-r.z,front=r.z1-r.z,g=new T.Group(),still=new T.Group();g.position.set(r.x,0,r.z);all.add(g);g.add(still);const wood=mat(k.wood,.6),skirt=mat(k.skirt,.75),ink=mat(k.ink,.55);
  house.garden.bare.push((x,z)=>x>r.x0-.2&&x<r.x1+.2&&z>r.z0-.25&&z<r.z1+.3);
  add(still,slab(W+.16,.2,D+.16,.03),surface('stone','#a99d8c'),0,-.088,(back+front)/2);
  const F=add(all,new T.PlaneGeometry(W-.06,D),mat('#ffffff',.55,{map:draw('wear-floor-'+r.id,512,512,(c,w,H)=>{if(r.id==='dresses'){for(let i=0;i<6;i++)for(let j=0;j<6;j++){c.fillStyle=k.floor[(i+j)%2];c.fillRect(i*w/6,j*H/6,w/6,H/6);}c.strokeStyle='rgba(140,100,80,.18)';for(let i=0;i<7;i++){c.beginPath();c.moveTo(i*w/6,0);c.lineTo(i*w/6,H);c.moveTo(0,i*H/6);c.lineTo(w,i*H/6);c.stroke();}return;}for(let j=0;j<12;j++){const b=H/12;c.fillStyle=k.floor[j%2];c.fillRect(0,j*b,w,b);c.strokeStyle='rgba(60,40,20,.16)';c.strokeRect(0,j*b,w,b);const cut=(j*173)%w;c.beginPath();c.moveTo(cut,j*b);c.lineTo(cut,j*b+b);c.stroke();}})}),r.x,.021,(r.z0+r.z1)/2);F.rotation.x=-Math.PI/2;F.castShadow=false;house.floors.push(F);
  // a round rug to stand on
  const rug=add(g,new T.CircleGeometry(.72,48),mat('#ffffff',1,{map:draw('wear-rug-'+r.id,256,256,(c,w)=>{for(const [q,col]of [[128,k.skirt],[118,k.paper],[104,k.skirt],[98,k.paper],[54,k.wall[1]],[48,k.paper]]){c.fillStyle=col;c.beginPath();c.arc(w/2,w/2,q,0,7);c.fill();}})}),r.anchor.x-r.x,.026,r.anchor.z-r.z);rug.rotation.x=-Math.PI/2;rug.castShadow=false;
  // walls and the name over them
  const wall=mat('#ffffff',.9,{map:draw('wear-wall-'+r.id,256,64,(c,w,H)=>{for(let i=0;i<8;i++){c.fillStyle=k.wall[i%2];c.fillRect(i*w/8,0,w/8,H);}})});add(g,new T.BoxGeometry(W+.04,2.0,.1),wall,0,1.0,back-.05);add(still,slab(W,.34,.03,.01),skirt,0,.17,back+.015);add(still,slab(W+.08,.06,.15,.02),wood,0,2.02,back-.05);
  for(const s of [-1,1]){add(still,new T.BoxGeometry(.08,.46,D-.5),mat(k.wall[1],.9),s*h,.23,(back+front)/2-.25);add(still,slab(.13,.045,D-.46,.02),wood,s*h,.48,(back+front)/2-.25);}
  {const w=Math.min(3.1,W-.4);add(g,new T.BoxGeometry(w,.58,.06),[wood,wood,wood,wood,signBoard(r.name,k.emoji,k.ink,k.paper),wood],0,2.38,back-.03);for(const s of [-1,1])add(still,leg(.12,.02,.02),wood,s*w*.36,2.08,back-.05);}
  // small lamps over the goods
  for(let i=0,n=Math.round(W/.7);i<n;i++){const x=-h+.4+i*(W-.8)/(n-1);add(still,leg(.10,.004,.004),gold,x,1.93,back+.16);add(still,lathe([[.012,.05],[.02,.045],[.062,0],[.058,0],[.012,.04]],22),gold,x,1.84,back+.16);const b=add(g,new T.SphereGeometry(.026,14,10),bulb,x,1.838,back+.16);b.castShadow=false;}
  if(r.id==='dresses'){
   rail(still,-.12,back+.34,1.95);[['dress','#a9c8ea','#fdf6e6'],['top','#6f93b8','#e8b262'],['dress','#fffdf4','#a9cbd9'],['top','#37343a','#cfd2d6'],['dress','#d98a63','#8c3f3c'],['top','#f0e4cc','#a8783e'],['dress','#cbb8ea','#fffdfb'],['dress','#e59fac','#fffaf0'],['dress','#8fdcd4','#c9b3ec'],['dress','#c8323f','#eebf5e']].forEach(([kind,c,t],i)=>hung(still,-.96+i*.185,1.33,back+.34,kind,c,t,1.12+.12*Math.sin(i*1.8)));contactShade(still,2.1,.5,-.12,back+.34,.35);
   figure(still,1.30,back+.36,o=>{bodice(o,'#a9c8ea','#fdf6e6');tiers(o,[[.84,.115,.29,.60,'#b8d4f1',13],[.845,.12,.235,.30,'#e2eefb',13]]);});figure(still,-1.42,back+.36,o=>{bodice(o,'#e8a3b0','#c9708a');tiers(o,[[.84,.115,.30,.62,'#efb6bf',14],[.845,.12,.27,.44,'#f6c6ce',18],[.85,.125,.22,.24,'#fbe3e4',16]]);});
   const m=add(still,lathe([[0,0],[.30,0],[.315,.012],[.30,.03],[0,.03]],50),gold,-.12,1.70,back+.012);m.rotation.x=Math.PI/2;m.scale.set(1,1,.42);const mm=add(still,new T.CircleGeometry(.285,48),glass,-.12,1.70,back+.045);mm.scale.y=.42;mm.castShadow=false;
  }
  if(r.id==='cosy'){
   rail(still,-.42,back+.34,1.30);[['top','#51608f','#fbe7ae'],['trousers','#51608f','#dfe4f4'],['dress','#fbf6f8','#eab4c3'],['top','#fff3ee','#e0605c'],['trousers','#fff3ee','#f0a7a6'],['robe','#f3c0c8','#e59fac'],['top','#f0d9c4','#c98f86']].forEach(([kind,c,t],i)=>hung(still,-.94+i*.175,1.33,back+.34,kind,c,t,1.15+.1*Math.sin(i*2.1)));contactShade(still,1.45,.5,-.42,back+.34,.35);
   // a cupboard of folded things, and a moon that is lit in the evening
   add(still,slab(1.0,1.25,.42,.02),wood,1.12,.64,back+.24);contactShade(still,1.15,.6,1.12,back+.26,.45);for(let j=0;j<3;j++){const y=.12+j*.385;add(still,slab(.92,.33,.02,.006),mat('#fbf4e8',.8),1.12,y+.17,back+.452).castShadow=false;for(let i=0;i<3;i++)folded(still,.84+i*.28,y+.01,back+.50,[['#d9c4a5','#f3c0c8','#bcd3cf'],['#51608f','#fbe7ae','#dfe4f4'],['#fff3ee','#f0a7a6','#eab4c3']][(i+j)%3],i*5+j);add(still,slab(.96,.022,.20,.006),wood,1.12,y,back+.52);}
   const moon=add(g,new T.SphereGeometry(.17,30,22),mat('#fff4d2',.8,{emissive:'#ffd98a',emissiveIntensity:.15}),.92,1.44,back+.24);rooms.moon=moon.material;pair(still,1.36,1.272,back+.26,'#fffaf4','#f0b4bf',{high:.04,k:1.35,turn:.2});for(const e of [-1,1])for(const s of [-1,1]){const c=add(still,new T.CapsuleGeometry(.011,.04,5,10),mat('#fffaf4',1),1.36+e*.084+s*.022+.015,1.345,back+.32);c.rotation.z=-s*.25;}
   for(const [x,y,z,c,sd]of [[-1.42,.12,.30,'#b8abd2',4],[-1.40,.27,.30,'#f3c0c8',5],[-1.43,.41,.30,'#fbf4e8',6]])add(still,cushion(.46,.18,.40,{puff:.8,seed:sd}),mat(c,1),x,y,back+z);contactShade(still,.6,.55,-1.42,back+.3,.4);
   for(let i=0;i<9;i++){const s=add(g,new T.SphereGeometry(.018+.006*(i%2),10,8),bulb,-1.5+i*.36,1.60+.10*Math.sin(i*1.7),back+.02);s.scale.z=.4;s.castShadow=false;}
  }
  if(r.id==='shoes'){
   // three shelves of shoes, hats on stands, and a rack that turns with glasses on it
   add(still,slab(2.6,.40,.40,.02),wood,-1.2,.20,back+.24);contactShade(still,2.75,.6,-1.2,back+.26,.45);shelf(still,-1.2,.80,back+.17,2.6,.30,wood);shelf(still,-1.2,1.16,back+.17,2.6,.30,wood);shelf(still,-1.2,1.50,back+.17,2.6,.30,wood);
   const S=[['#fbf8f1','#eda3a8',{}],['#cf4f49','#fffaf0',{high:.09,toe:'#fffaf0'}],['#a4703f','#5b3d29',{high:.11}],['#f1c33e','#d99f22',{high:.12}],['#2f2a30','#1f1b20',{high:.035}],['#e7a9b9','#c98a9b',{high:.035}],['#b9824f','#d9b27c',{high:.02}],['#7f9fc0','#fffaf0',{}],['#fffaf4','#f0b4bf',{high:.05}],['#7c9a86','#fffaf0',{high:.08}]];
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){const [a,b,o]=S[(i*3+j*7)%S.length];pair(still,-2.27+i*.43,[.40,.815,1.175,1.515][j],back+(j?.18:.26),a,b,{...o,k:j?1.05:1.25});}
   const hats=[['#7f9fc0','#e8c477',{brim:.05}],['#b27c49','#5b3825',{tall:.10,curl:.8}],['#f2e2bd','#d86f6a',{brim:.13}],['#8fa88a','#fffaf0',{}]];
   add(still,slab(1.35,.62,.40,.02),skirt,.92,.31,back+.24);add(still,slab(1.40,.035,.44,.012),wood,.92,.635,back+.24);contactShade(still,1.5,.6,.92,back+.26,.45);hats.forEach(([a,b,o],i)=>{const x=.43+i*.33,y=i%2?.98:.80;add(still,leg(y-.65,.010,.010),gold,x,(y+.65)/2,back+.24);add(still,lathe([[0,0],[.06,0],[.05,.015],[0,.015]],24),gold,x,.652,back+.24);add(still,new T.SphereGeometry(.07,20,14),mat('#efe2cf',.9),x,y,back+.24);crownOf(still,x,y+.025,back+.24,a,b,o);});
   {const t=new T.Group();t.position.set(1.25,1.52,back+.10);still.add(t);shelf(still,1.02,1.42,back+.14,1.3,.24,wood);const pts=Array.from({length:9},(_,i)=>{const a=-1.1+i*.275;return [Math.sin(a)*.11,0,Math.cos(a)*.11+.02];});add(t,pipe(pts,.006,30),gold);for(let i=0;i<7;i++){const a=-.95+i*.317,q=.075*Math.cos((i-3)*.42);add(t,pipe([[Math.sin(a-.14)*.11,0,Math.cos(a-.14)*.11+.02],[Math.sin(a)*.108,q,Math.cos(a)*.108+.02],[Math.sin(a+.14)*.11,0,Math.cos(a+.14)*.11+.02]],.0045,10),gold);add(t,new T.SphereGeometry(.009,10,8),mat(i%2?'#8db8e4':'#e2768d',.1),Math.sin(a)*.108,q+.006,Math.cos(a)*.108+.02);}
    crownOf(still,.62,1.445,back+.15,'#d6a56a','#5b3825',{brim:.07});}
   const rack=new T.Group();rack.position.set(2.30,0,back+.32);g.add(rack);contactShade(still,.65,.6,2.30,back+.32,.45);add(rack,lathe([[0,0],[.20,0],[.205,.02],[.04,.05],[0,.05]],32),gold);add(rack,leg(1.45,.016,.016),gold,0,.76,0);add(rack,new T.SphereGeometry(.03,16,12),gold,0,1.50,0);
   const frames=['#dcb058','#c33d45','#f0b93a','#b87333','#3a2f2c','#e0697c','#7a4c33'];for(let j=0;j<4;j++)for(let i=0;i<4;i++){const p=new T.Group();p.position.y=.52+j*.25;p.rotation.y=i*Math.PI/2+j*.4;rack.add(p);const m=mat(frames[(i*2+j*3)%7],.35);add(p,slab(.25,.012,.03,.004),white,0,-.045,.13);for(const s of [-1,1]){const l=add(p,(i+j)%3===0?slab(.085,.062,.008,.02):new T.TorusGeometry(.037,.0062,8,28),m,s*.053,0,.145);l.castShadow=false;const q=add(p,new T.CircleGeometry(.034,20),mat(['#4c6350','#f6d9a8','#ffe28a','#3d2f33'][(i+j)%4],.12,{transparent:true,opacity:.55,depthWrite:false}),s*.053,0,.147);q.castShadow=false;}add(p,slab(.03,.007,.007,.002),m,0,.012,.145);}
   rooms.rack=rack;bakeColours(rack);
  }
  pottedPlant(all,r.x0+.22,r.z1-.12,{seed:91+Math.round(r.x),tall:.42,clay:k.skirt});
  bakeColours(still);g.userData.homeAction='shop-'+r.id;house.targets.push(g);
  rooms[r.id]={r,g,keeper:hire(k.who,g,[-.62,-.35,1.15])};
 }
 // ---- the paper bag she carries home, over her arm all the way
 const bag=new T.Group();bag.name='ShoppingBag';bag.visible=false;house.world.add(bag);{const b=mat('#fbe9dc',.85),s=mat('#d3647c',.7);add(bag,slab(.24,.27,.12,.012),b,0,-.27,0);add(bag,slab(.245,.06,.125,.012),s,0,-.36,0);for(const z of [-.045,.045])add(bag,pipe([[-.06,-.135,z],[-.055,-.04,z*.6],[0,-.005,0],[.055,-.04,z*.6],[.06,-.135,z]],.005,16),s);for(const [x,c]of [[-.05,'#fffdf6'],[.03,'#f6cdd3'],[.07,'#fffdf6']])add(bag,cushion(.10,.08,.07,{puff:.6,seed:3}),mat(c,1),x,-.125,0);add(bag,new T.SphereGeometry(.035,16,12),s,0,-.25,.062).scale.z=.2;bakeColours(bag);}
 const p=V();let active=null;
 const jobs=(r,back)=>r.id==='shoes'?[['wipe',[-1.5,back+.78],Math.PI,[-1.5,.83,back+.30]],['sort',[-.6,back+.82],Math.PI,[-.6,1.22,back+.26]],['write',[.2,.2],.3],['wipe',[1.0,back+.80],Math.PI,[1.0,.67,back+.42]],['sweep',[1.6,.35],-.4],['greet',[-.4,.75],0]]
  :[['sort',[-.3,back+.90],Math.PI,[-.3,1.20,back+.40]],['fold',[.95,back+.98],Math.PI,[.95,.62,back+.62]],['write',[-.9,.1],.5],['sort',[.4,back+.90],Math.PI,[.4,1.18,back+.40]],['sweep',[.8,.55],-.3],['greet',[-.5,.75],0]];
 const shops=WEAR.rooms.map(r=>{const o=rooms[r.id],back=r.z0-r.z,x=r.anchor.x-r.x;return {id:'shop-'+r.id,v:o.keeper,parent:o.g,open:shopOpen,busy:()=>active===r.id,serve:[x-1.12,r.anchor.z-r.z-.50,1.0],tend:'wear',sit:false,seconds:26,hub:[-.62,-.10],
  way:{x:r.x+.95,z:r.z1-.1},at:{x:r.x+.42,y:0,z:r.z+.05,yaw:.25},thing:r.id==='shoes'?'shoe':'hanger',jobs:jobs(r,back).map(([kind,at,turn,q])=>({kind,at,turn,point:q&&V(q[0]+r.x,q[1],q[2]+r.z)}))};});
 return {rooms,shops,
  update(s,task,dt,time){const night=1-sunPhase(s.minute,s.day).daylight;active=task?.shop&&task.phase!=='walking'?task.shop:null;bulb.emissiveIntensity=night*1.5;if(rooms.moon)rooms.moon.emissiveIntensity=.12+.75*night;if(dt>0)rooms.rack.rotation.y=.5*Math.sin(time*.23);
   const carry=task?.id==='put-away';bag.visible=carry;if(!carry)return;
   if(task.phase==='walking'){d.bones.Hand_R.getWorldPosition(p);bag.position.set(p.x,Math.max(.42,p.y-.02),p.z);bag.rotation.set(.10*Math.sin(time*7),actor.rotation.y+Math.PI/2,.07*Math.sin(time*3.5));}
   else{const y=actor.rotation.y;bag.position.set(actor.position.x+.55*Math.cos(y)+.25*Math.sin(y),.42,actor.position.z-.55*Math.sin(y)+.25*Math.cos(y));bag.rotation.set(0,y+.3,0);}}};
}
