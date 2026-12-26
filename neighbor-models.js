import * as T from 'three';
import {lathe} from './furniture.js?v=look42';
import {surface} from './surfaces.js?v=look42';
import {bow} from './tailor.js?v=look42';
// The two who live nearby, soft enough to be looked at from across a sofa. Every joint sits where a joint would:
// arms turn at the shoulder, legs at the hip, the head at the neck.
const LOOKS={
 milo:{fur:'#b88e66',pale:'#f0dcc0',inner:'#d9a98c',cloth:'#8fae90',trim:'#6f8f75'},
 // the doctor, the dentist and the groomer in town
 mali:{kind:'cat',fur:'#b3aeb0',pale:'#fffdf8',inner:'#eba9a4',cloth:'#9cc4bd',trim:'#7fa9a2',coat:'#fbfaf6'},
 khaopan:{kind:'bear',fur:'#f7f4ee',pale:'#fffdf8',inner:'#5a504c',limb:'#4a4341',cloth:'#a6cbd9',trim:'#f4fafb',mask:'#cfe6ec'},
 mousse:{kind:'bear',fur:'#9a6b4c',pale:'#f0d9bd',inner:'#c98f72',cloth:'#a8495a',trim:'#a8495a',coat:'#fbfaf6',toque:true},
 fufu:{kind:'poodle',fur:'#c99a78',pale:'#f3dcc6',inner:'#8a5a4a',cloth:'#f4e3d3',trim:'#d9a0a0',apron:'#b49cc6'},
 // and those who cook across the lane
 pui:{kind:'bunny',fur:'#fbf3ee',pale:'#ffffff',inner:'#f3b3b8',cloth:'#a9d5c9',trim:'#fdf6ee',apron:'#f2a9b6'},
 tub:{kind:'corgi',fur:'#d9954f',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#c8412f',trim:'#f6c244',apron:'#f6c244',cap:'#c8412f'},
 lungmee:{kind:'bear',fur:'#6b4a37',pale:'#e2c4a0',inner:'#a87c60',cloth:'#2f3b46',trim:'#c9553a',apron:'#c9553a',band:'#fdf6ea'},
 som:{kind:'cat',fur:'#e8a860',pale:'#fff6e8',inner:'#eda695',cloth:'#f3e9d6',trim:'#3f5577',apron:'#3f5577',band:'#3f5577'},
 // those who sell what she wears
 coco:{kind:'poodle',fur:'#8d7f86',pale:'#efe3e2',inner:'#6d5560',cloth:'#2f2a33',trim:'#d9b36c'},
 momo:{kind:'bunny',fur:'#ead9c6',pale:'#fffaf2',inner:'#f0b9b4',cloth:'#c9b8dc',trim:'#fff3e4'},
 dodo:{kind:'corgi',fur:'#c98348',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#7f9db0',trim:'#f6e3b4',apron:'#5d4a3d'},
 // at the picture house: tickets, and popcorn
 film:{kind:'poodle',fur:'#d9b48c',pale:'#fff3e2',inner:'#b98563',cloth:'#a2303f',trim:'#f0c878'},
 corn:{kind:'corgi',fur:'#c9803f',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#fff6e4',trim:'#d2453a',apron:'#d2453a',cap:'#d2453a'},
 // the one who teaches music, and the one who keeps the karaoke
 notnoi:{kind:'poodle',fur:'#b9a58f',pale:'#f6ead9',inner:'#8f7560',cloth:'#4a6b79',trim:'#f2c65f'},
 pleng:{kind:'cat',fur:'#6b5f6c',pale:'#f6ecf1',inner:'#e3a0b8',cloth:'#e0568a',trim:'#ffe07a'},
 // by the sea: she cooks, and he takes the boat out
 kluen:{kind:'cat',fur:'#f1ddc0',pale:'#fffdf8',inner:'#eda695',cloth:'#4fa3a8',trim:'#fff3dc',apron:'#f6c25a',band:'#e2675a'},
 // the fourth row: she who finds puppies a home, he who sells what they need, the vet, and the one with the tub and the scissors
 pie:{kind:'bunny',fur:'#f3e2cb',pale:'#fffdf6',inner:'#f1b3a4',cloth:'#fbeede',trim:'#e9886c',apron:'#e9886c'},
 taohu:{kind:'cat',fur:'#8f8176',pale:'#fbf3e8',inner:'#e6a99b',cloth:'#f3c95e',trim:'#3f7f7a',apron:'#3f7f7a',cap:'#3f7f7a'},
 fern:{kind:'bunny',fur:'#d3c3ae',pale:'#fffdf8',inner:'#edb7ac',cloth:'#8fbf9a',trim:'#5f9a74',coat:'#fbfaf6'},
 foam:{kind:'poodle',fur:'#efe2d6',pale:'#fffdf8',inner:'#d9a79a',cloth:'#b9d3e4',trim:'#7fa3c0',apron:'#7fa3c0'},
 // the night market: those who cook and sell in the lane, those who keep the games, and those who start the rides
 chin:{kind:'bear',fur:'#a06d48',pale:'#f0d5b2',inner:'#cc936d',cloth:'#fff1d6',trim:'#d8513f',apron:'#d8513f',band:'#fff4e2'},
 fu:{kind:'poodle',fur:'#f3cfd6',pale:'#fff7f6',inner:'#d99aa8',cloth:'#fff6f8',trim:'#d9789a',apron:'#ee9cba'},
 pang:{kind:'bunny',fur:'#e8e0d6',pale:'#ffffff',inner:'#f0b9b4',cloth:'#9cc48c',trim:'#fbf8e6',apron:'#fbf3d9',band:'#6f9f61'},
 nuat:{kind:'cat',fur:'#77695f',pale:'#f3e8da',inner:'#dd9f90',cloth:'#ef9a4c',trim:'#fff3e0',apron:'#3d4650',cap:'#ef9a4c'},
 yen:{kind:'cat',fur:'#f0e6da',pale:'#fffdf8',inner:'#eda695',cloth:'#59b3bd',trim:'#f4fdfb',apron:'#f4fdfb',band:'#f08a8a'},
 sen:{kind:'bear',fur:'#c99a68',pale:'#f8e6c8',inner:'#b9805a',cloth:'#fdf8ec',trim:'#a63f31',apron:'#a63f31',cap:'#fdf8ec'},
 pao:{kind:'corgi',fur:'#c77d3d',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#d6486a',trim:'#ffd766',cap:'#3a3f58'},
 maen:{kind:'corgi',fur:'#8d6a4f',pale:'#f8ead4',inner:'#dba28c',cloth:'#4d62b5',trim:'#ffd766',apron:'#ffd766'},
 ped:{kind:'bunny',fur:'#fbe3a8',pale:'#fffdf4',inner:'#f3b98a',cloth:'#5fb0d0',trim:'#fff6d8',apron:'#fff6d8'},
 mun:{kind:'bear',fur:'#8b6b9a',pale:'#eadff0',inner:'#b48cc4',cloth:'#f2c14e',trim:'#fff6df',cap:'#d8513f'},
 tong:{kind:'bunny',fur:'#c9ab8c',pale:'#fdf3e2',inner:'#eab59a',cloth:'#6da556',trim:'#fdf8e2',apron:'#fdf8e2',band:'#e86a9a'},
 yok:{kind:'poodle',fur:'#e6c6a0',pale:'#fff6ea',inner:'#b98a66',cloth:'#7fc3b4',trim:'#fff6df'},
 bam:{kind:'cat',fur:'#e0a35c',pale:'#fff3df',inner:'#eda695',cloth:'#3f5577',trim:'#ffd766',cap:'#ffd766'},
 // and three who have come for the evening
 nim:{kind:'bunny',fur:'#f1d9d0',pale:'#fffdfb',inner:'#f3aeb4',cloth:'#f2b84a',trim:'#fff6df'},
 ton:{kind:'corgi',fur:'#b9793f',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#6fae8d',trim:'#fdf3d8'},
 // on the mountain: the one who keeps the camping ground, and two who have come up with a guitar
 doi:{kind:'bear',fur:'#8a6a52',pale:'#ead3b4',inner:'#b98a68',cloth:'#4f6d58',trim:'#e7b04c',apron:'#c9743f',cap:'#4f6d58'},
 son:{kind:'corgi',fur:'#c98a4a',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#b5533f',trim:'#f3dfb4'},
 // those of the farm: he of the fruit, she of the kitchen, she of the dairy, and he who minds the animals
 chuen:{kind:'bear',fur:'#9a7353',pale:'#efdcc0',inner:'#c29a78',cloth:'#5b7fa6',trim:'#f3dfb4'},
 lamai:{kind:'cat',fur:'#e3b98a',pale:'#fff8ec',inner:'#eba99c',cloth:'#c96a8a',trim:'#fff1d8',apron:'#fff3e2',band:'#f2b84a'},
 nomsod:{kind:'bunny',fur:'#fbf1e4',pale:'#ffffff',inner:'#f3b3b8',cloth:'#7fb3c8',trim:'#fffaf0',apron:'#fffaf0',cap:'#7fb3c8'},
 thung:{kind:'corgi',fur:'#cf8c48',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#c9503f',trim:'#ffe3a8'},
 // and those at the ski resort
 nuan:{kind:'bunny',fur:'#f3e6dc',pale:'#ffffff',inner:'#f3b3b8',cloth:'#c8504a',trim:'#fff4e0',band:'#fff4e0'},
 popo:{kind:'bear',fur:'#f4f1ea',pale:'#ffffff',inner:'#c9bfb6',cloth:'#6b4331',trim:'#ffd166',apron:'#c8504a',cap:'#6b4331'},
 kitto:{kind:'corgi',fur:'#d58f4c',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#4aa3c9',trim:'#ffd166',cap:'#e2473f'},
 praew:{kind:'cat',fur:'#a7a3ab',pale:'#ffffff',inner:'#eba9a4',cloth:'#f3b04a',trim:'#fff4e0',band:'#e2596b'},
 fa:{kind:'bunny',fur:'#dfe0e6',pale:'#ffffff',inner:'#f0b6bf',cloth:'#5f8fb5',trim:'#fdf3dc'},
 // the new quarter over the road: he who keeps the coals; by day and by night in the shop that never closes; and in the house of wellness
 than:{kind:'bear',fur:'#5f5350',pale:'#d9ccc0',inner:'#94827a',cloth:'#d98a4a',trim:'#fff3dc',apron:'#4a5a50',band:'#d98a4a'},
 waew:{kind:'cat',fur:'#e7b377',pale:'#fff8ec',inner:'#eda695',cloth:'#2f8f7a',trim:'#ffd166',apron:'#f39a3a'},
 muen:{kind:'bunny',fur:'#a99fae',pale:'#fbf7fb',inner:'#eab4c0',cloth:'#2f8f7a',trim:'#ffd166',cap:'#f39a3a'},
 lom:{kind:'poodle',fur:'#e9dccb',pale:'#fffaf2',inner:'#c9a088',cloth:'#8fb8a6',trim:'#f7efe0'},
 im:{kind:'bear',fur:'#b58a66',pale:'#f3dfc6',inner:'#cf9f80',cloth:'#c98a5a',trim:'#f6ead2',band:'#8fae90'},
 nao:{kind:'corgi',fur:'#c7cdd6',pale:'#ffffff',inner:'#e9b3b3',cloth:'#4a90b8',trim:'#f2fafc'},
 // and those who drive
 busdriver:{kind:'bear',fur:'#a87a54',pale:'#f1dcbd',inner:'#cf9a78',cloth:'#4f7f8f',trim:'#fbf2df',cap:'#2f5563'},
 taxipink:{kind:'bunny',fur:'#e9ddd0',pale:'#ffffff',inner:'#f0b6bf',cloth:'#7a86b8',trim:'#fff3e0'},
 taxigreen:{kind:'cat',fur:'#8f8781',pale:'#f6f0e8',inner:'#e0a9a4',cloth:'#e2b04a',trim:'#fff6df',cap:'#4d7f58'},
 // the one who comes to mend things
 boon:{kind:'bear',fur:'#b98a5e',pale:'#f3dfc2',inner:'#d6a582',cloth:'#e9b44c',trim:'#f6ead0',apron:'#3f6288',cap:'#3f6288'},
 // the one who keeps gardens
 kla:{kind:'bunny',fur:'#cfa67c',pale:'#fbeedb',inner:'#eab59a',cloth:'#f1dfb4',trim:'#8fb27a',apron:'#6f9a5a'},
 // those who live behind her, across the lane
 yaifai:{kind:'cat',fur:'#d9d2cb',pale:'#fffdf8',inner:'#eab4ae',cloth:'#a98bb0',trim:'#f3e6d6'},
 phukan:{kind:'poodle',fur:'#e9c9a4',pale:'#fff6ea',inner:'#c98f72',cloth:'#4f7f8f',trim:'#f2c45a',apron:'#f5efe2'},
 keng:{kind:'corgi',fur:'#d98a45',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#e2584a',trim:'#fff3d8',cap:'#3f6fa8'},
 rin:{kind:'bunny',fur:'#c9c3cf',pale:'#fffdfb',inner:'#f0b6bf',cloth:'#6a73a8',trim:'#f6e9c8'},
 don:{kind:'bear',fur:'#7d5a41',pale:'#e9cfae',inner:'#b08562',cloth:'#7f9a5a',trim:'#f1e4c4',apron:'#9a6b48'},
 // and the customers, who come and go
 mimi:{kind:'cat',fur:'#f3eee6',pale:'#ffffff',inner:'#f2b7bb',cloth:'#e6a24f',trim:'#fff3e4'},
 bobo:{kind:'bear',fur:'#d8a45c',pale:'#f8e6c4',inner:'#b98249',cloth:'#5f86a5',trim:'#f4e6c8'},
 lulu:{kind:'bunny',fur:'#a88468',pale:'#f3e2d0',inner:'#e0a59c',cloth:'#d97f92',trim:'#fdeef0'},
 kiki:{kind:'corgi',fur:'#e0a262',pale:'#fffaf0',inner:'#f0b9a4',cloth:'#6fa58c',trim:'#f8efd8'},
 nana:{kind:'poodle',fur:'#f6e9df',pale:'#fffdf9',inner:'#e8b4a8',cloth:'#a68cc4',trim:'#f3e8fa'},
 toto:{kind:'bear',fur:'#8f8a88',pale:'#ece8e2',inner:'#6d6765',cloth:'#c9564a',trim:'#f6dfb0'},
 poppy:{fur:'#ecdccb',pale:'#fffaf2',inner:'#f0b9b4',cloth:'#dc9c9f',trim:'#fff3e4'}
};
// Whoever stays the night brings something soft to sleep in.
const PYJAMAS=[['#a9c3df','#fdf6ea'],['#e7b3bd','#fff6ee'],['#b9d3b4','#fdf8e8'],['#cdbbe2','#fdf6ee'],['#f0cf9a','#fff8ea']];
export const nightThings=id=>{const [cloth,trim]=PYJAMAS[[...id].reduce((n,c)=>n+c.charCodeAt(0),0)%PYJAMAS.length];return {cloth,trim};};
export function createNeighbor(n){
 const c=n.night?{...LOOKS[n.id],...nightThings(n.id),coat:undefined,apron:undefined,cap:undefined,band:undefined,toque:undefined}:LOOKS[n.id],g=new T.Group(),plush=k=>new T.MeshPhysicalMaterial({color:k,roughness:.95,sheen:.55,sheenRoughness:.55,sheenColor:new T.Color(k).lerp(new T.Color('#fff'),.45)}),fur=plush(c.fur),pale=plush(c.pale),inner=plush(c.inner),knit=surface('cloth',c.cloth,{scale:9,bump:.6}),trim=surface('cloth',c.trim,{scale:9,bump:.6}),bear=n.id==='milo'||c.kind==='bear',limb=c.limb?plush(c.limb):fur,sleeve=c.coat?surface('cloth',c.coat,{scale:9,bump:.35}):knit,ink=new T.MeshStandardMaterial({color:'#33231c',roughness:.16}),shine=new T.MeshBasicMaterial({color:'#ffffff'});
 const put=(parent,geometry,material,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geometry,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;parent.add(o);return o;},round=(parent,m,x,y,z,sx,sy,sz)=>{const l=Math.max(sx,sy,sz),[a,b]=l<.022?[10,7]:l<.06?[18,13]:[26,18];return put(parent,new T.SphereGeometry(1,a,b),m,x,y,z,sx,sy,sz);},joint=(parent,x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;};
 // ---- legs, short, with soft feet that point forward
 const legs=[-1,1].map(s=>{const hip=joint(g,s*.125,.24,0);round(hip,limb,0,-.07,0,.098,.15,.1);round(hip,limb,0,-.165,.05,.092,.07,.135);const sole=round(hip,pale,0,-.165,.165,.055,.045,.025);sole.castShadow=false;return hip;});
 // ---- body, and what is worn over it
 const torso=joint(g,0,.2,0);put(torso,lathe([[0,-.06],[.13,-.05],[.225,.04],[.25,.15],[.235,.28],[.19,.40],[.13,.48],[0,.52]],40),fur,0,0,0,1,1,.88);
 if(n.id==='poppy'){const skirt=new T.LatheGeometry([[.205,.30],[.235,.22],[.29,.1],[.335,-.005],[.345,-.02],[.33,-.016]].map(([x,y])=>new T.Vector2(x,y)),84),p=skirt.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+.045*Math.cos(a*13)*Math.max(0,(.27-y)/.27);p.setX(i,x*k);p.setZ(i,z*k);}skirt.computeVertexNormals();knit.side=T.DoubleSide;put(torso,skirt,knit,0,0,0,1,1,.9);put(torso,lathe([[.246,.13],[.257,.2],[.245,.30],[.205,.395],[.15,.46],[.135,.47]],44),knit,0,0,0,1,1,.9);const collar=put(torso,new T.TorusGeometry(.14,.036,12,40),trim,0,.468,0);collar.rotation.x=Math.PI/2;collar.scale.set(1.12,1,.8);const tie=bow(.13,trim);tie.position.set(0,.44,.165);tie.rotation.x=-.25;torso.add(tie);}
 else{put(torso,lathe([[.238,.05],[.256,.08],[.263,.15],[.25,.28],[.206,.395],[.15,.47],[.14,.48]],44),knit,0,0,0,1,1,.9);for(const [r,y,w]of [[.243,.062,.022],[.15,.478,.026]]){const o=put(torso,new T.TorusGeometry(r,w,12,44),trim,0,y,0);o.rotation.x=Math.PI/2;o.scale.y=.9;}for(let i=0;i<3;i++)round(torso,pale,0,.36-i*.095,[.208,.232,.24][i],.016,.016,.01);round(torso,trim,.12,.19,.205,.055,.05,.012).rotation.y=.45;}
 if(c.coat){put(torso,lathe([[.300,-.045],[.303,-.03],[.292,.06],[.283,.15],[.262,.28],[.217,.395],[.165,.462],[.155,.47]],48),sleeve,0,0,0,1,1,.92);const seam=new T.MeshStandardMaterial({color:'#d5d2ca',roughness:.9});put(torso,new T.BoxGeometry(.006,.40,.012),seam,0,.17,.262).rotation.x=-.12;for(const y of [.1,.2,.3])round(torso,seam,.028,y,[.268,.254,.232][(y*10-1)|0],.012,.012,.007);for(const s of [-1,1]){const lapel=round(torso,sleeve,s*.062,.39,.172,.045,.09,.018);lapel.rotation.set(-.35,s*.3,-s*.5);}}
 if(c.apron){const m=surface('cloth',c.apron,{scale:9,bump:.5}),cut=new T.LatheGeometry([[.325,-.02],[.318,.05],[.292,.14],[.272,.24],[.245,.32],[.212,.385]].map(([x,y])=>new T.Vector2(x,y)),30,-1.15,2.3);m.side=T.DoubleSide;put(torso,cut,m,0,0,0,1,1,.9);for(const s of [-1,1])round(torso,trim,s*.09,.13,.262,.05,.045,.012).rotation.y=s*.3;}
 const tailO=round(torso,n.id==='poppy'?pale:fur,0,.07,-.235,.075,.07,.06);tailO.castShadow=true;
 // ---- arms: from the shoulder, hanging a little away from the side
 const arms=[-1,1].map(s=>{const shoulder=joint(torso,s*.2,.375,.01);round(shoulder,sleeve,s*.02,-.045,0,.082,.1,.084);round(shoulder,c.coat?sleeve:limb,s*.038,-.16,.004,.066,.14,.07);const hand=joint(shoulder,s*.046,-.27,.012);round(hand,limb,0,0,0,.07,.066,.07);return Object.assign(shoulder,{hand});});
 // ---- the head: broad, with full cheeks
 const head=joint(torso,0,.44,0),skull=new T.SphereGeometry(1,52,38),P=skull.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const low=Math.exp(-Math.pow((y+.28)/.42,2)),k=1+.09*low;x*=k*.375;z*=(1+.05*low)*.325;y*=y<0?.29:.325;P.setXYZ(i,x,y+.27,z);}skull.computeVertexNormals();put(head,skull,fur);
 const at=(x,y)=>{const v=(y-.27)/(y<.27?.29:.325),low=Math.exp(-Math.pow((v+.28)/.42,2)),u=x/(.375*(1+.09*low));return Math.sqrt(Math.max(0,1-v*v-u*u))*.325*(1+.05*low);};
 for(const s of [-1,1]){const eye=joint(head,s*.135,.29,at(.135,.29)-.006);eye.rotation.y=s*.36;round(eye,ink,0,0,0,.034,.046,.018);round(eye,shine,.011,.017,.015,.011,.013,.006).castShadow=false;round(eye,shine,-.01,-.016,.0155,.005,.006,.004).castShadow=false;eye.name='Eye';
  const cheek=new T.MeshStandardMaterial({color:n.id==='poppy'?'#f2a6a4':'#dd9079',transparent:true,opacity:.55,roughness:1,depthWrite:false}),b=round(head,cheek,s*.215,.195,at(.215,.195)-.004,.05,.032,.012);b.rotation.y=s*.72;b.castShadow=false;
  if(n.id==='poppy'||c.kind==='bunny'){const ear=joint(head,s*.13,.53,-.03);ear.rotation.set(-.1,0,-s*.2);round(ear,fur,0,.21,0,.078,.27,.05);round(ear,inner,0,.215,.034,.045,.205,.022).castShadow=false;ear.name='Ear';}
  else if(c.kind==='cat'||c.kind==='corgi'){const ear=joint(head,s*.225,.47,-.02);ear.rotation.z=-s*.32;const cone=lathe([[0,.235],[.02,.225],[.062,.13],[.098,.02],[.105,-.04]],26);put(ear,cone,fur,0,0,0,1,1,.5);const c2=put(ear,cone,inner,0,.0,.026,.66,.72,.34);c2.castShadow=false;ear.name='Ear';if(c.kind==='cat')for(const k of [-1,0,1]){const w=round(head,shine,s*.27,.185+k*.022,at(.215,.185)-.03,.075,.0022,.0022);w.rotation.set(0,-s*.5,s*k*.16);w.castShadow=false;}}
  else if(c.kind==='poodle'){const ear=joint(head,s*.30,.43,-.02);for(const [x,y,z,r]of [[.03,.0,0,.085],[.06,-.09,.01,.10],[.075,-.19,.015,.112],[.05,-.27,.02,.085],[.10,-.13,-.04,.08],[.02,-.17,-.05,.08]])round(ear,fur,s*x,y,z,r,r,r*.85);ear.name='Ear';if(s>0)for(const [x,y,z,r]of [[0,.62,-.02,.14],[-.12,.58,.0,.11],[.12,.58,.0,.11],[0,.58,.10,.10],[-.06,.69,-.02,.09],[.07,.68,-.03,.09],[0,.58,-.13,.11]])round(head,fur,x,y,z,r,r,r);}
  else{const ear=joint(head,s*.265,.49,-.01);if(c.limb)round(head,limb,s*.14,.285,at(.14,.285)-.022,.072,.088,.03).rotation.set(0,s*.36,s*.35);ear.rotation.z=-s*.45;round(ear,limb,0,.05,0,.105,.1,.055);round(ear,inner,0,.052,.034,.064,.06,.028).castShadow=false;ear.name='Ear';}}
 const muzzle=bear?.045:.022,face=round(head,pale,0,.175,at(0,.175)-.03,bear?.115:.088,bear?.083:.062,.03+muzzle);face.castShadow=false;const front=at(0,.175)+muzzle;
 round(head,bear?ink:inner,0,bear?.222:.205,front-.012,bear?.034:.022,bear?.024:.016,.02).castShadow=false;
 const line=new T.MeshStandardMaterial({color:'#6d4536',roughness:.8});for(const s of [-1,1]){const smile=put(head,new T.TorusGeometry(.024,.0042,8,16,Math.PI),line,s*.024,.168,front-.0005);smile.rotation.set(.18,s*.28,Math.PI);smile.castShadow=false;}
 const mouth=round(head,new T.MeshStandardMaterial({color:'#a8484a',roughness:.7}),0,.145,front-.012,.027,.0001,.012);mouth.castShadow=false;
 if(c.toque){const m=surface('cloth','#fdfcf8',{scale:7,bump:.4}),h=joint(head,0,.50,-.03);h.rotation.x=-.12;put(h,lathe([[.17,0],[.175,.01],[.17,.15],[.165,.155]],36),m);for(let i=0;i<8;i++){const a=i*Math.PI/4;round(h,m,Math.cos(a)*.13,.20,Math.sin(a)*.13,.095,.085,.095);}round(h,m,0,.25,0,.15,.075,.15);for(const s of [-1,1])for(let i=0;i<4;i++){const o=round(head,ink,s*(.03+i*.026),.135+[0,-.006,-.002,.012][i],at(.03+i*.026,.14)+.045-i*.010,.022-.003*i,.013-.002*i,.012);o.castShadow=false;}}
 if(c.mask){const m=surface('cloth',c.mask,{scale:10,bump:.3}),o=round(head,m,0,.145,at(0,.15)-.055,.155,.095,.115);o.castShadow=false;for(const s of [-1,1]){const l=round(head,m,s*.235,.20,at(.22,.2)-.05,.12,.006,.02);l.rotation.set(0,s*.95,s*.32);l.castShadow=false;}for(const y of [.12,.165])round(head,new T.MeshStandardMaterial({color:'#a9cdd6',roughness:1}),0,y,at(0,.15)+.057-Math.abs(y-.145)*.12,.09,.0022,.004).castShadow=false;}
 // a paper cap, or a band round the head
 if(c.cap){const m=surface('cloth',c.cap,{scale:8,bump:.3}),h=joint(head,0,.555,.02);h.rotation.x=.12;const o=round(h,m,0,0,0,.2,.075,.2);const p=round(h,m,0,-.02,.18,.13,.014,.1);o.castShadow=p.castShadow=true;round(h,pale,0,.03,.165,.05,.035,.02).rotation.x=-.5;}
 if(c.band){const o=put(head,new T.TorusGeometry(.338,.026,10,60),surface('cloth',c.band,{scale:8,bump:.4}),0,.425,-.005);o.rotation.x=Math.PI/2-.16;o.scale.set(.98,.86,1);for(const s of [-1,1])round(head,o.material,s*.045,.44,-.31,.05,.024,.018).rotation.z=s*.7;}
 // what a hand can hold while visiting
 const cup=new T.Group();cup.visible=false;g.add(cup);
 return {g,torso,head,arm:arms[0],otherArm:arms[1],legs,cup,
  speak(open){mouth.scale.y=Math.max(.0001,open*.026);mouth.visible=open>.05;},
  blink(shut){head.children.forEach(o=>{if(o.name==='Eye')o.scale.y=shut?.1:1;});},
  ears(time,phase){head.children.filter(o=>o.name==='Ear').forEach((o,i)=>{o.rotation.x=(n.id==='poppy'?-.1:0)+.05*Math.sin(time*1.3+phase+i)+(Math.sin(time*.37+phase)>.96?.16*Math.sin(time*22):0);});},
  sit(k){legs.forEach((l,i)=>{l.rotation.x=-1.35*k;l.rotation.y=(i?1:-1)*.12*k;});}};
}
