import * as T from 'three';
import {WIDE,FOOT,TALL,TAU,cloth,print,measure,hang,hoop,worn,carried,sheet,mix,ease,mat,gold,pearl,part,cord,box,bow,button,daisy,starry,heart,roll} from './tailor.js?v=look43';
import {boutique} from './boutique-clothes.js?v=look43';
import {worldClothes} from './world-clothes.js?v=look43';
import {atelierClothes} from './atelier-clothes.js?v=look43';
// Clothes made to her measure: a cut piece for her trunk and sleeves, skirts that hang and flare from
// her waist, and what is sewn on. Her chin covers all above y .53 from the front, so that is where the
// pretty things are kept below.
const P=print,WAIST=.445;
const round=her=>poly=>{const u=poly.map(p=>Math.atan2(p.x,p.z-her.middle)/TAU+.5);if(Math.max(...u)-Math.min(...u)>.5)for(let i=0;i<u.length;i++)if(u[i]<.5)u[i]+=1;return poly.map((p,i)=>[u[i],(p.y-FOOT)/TALL]);};
const ON=(her,body,bones)=>{ // puts a thing on her, `off` out from her at an angle from her front, facing away from her
 const place=(o,at,normal,bone='Spine',spin=0)=>{const z=normal.clone().normalize(),x=new T.Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x),i=body.skeleton.bones.findIndex(b=>b.name===bone);const m=new T.Matrix4().makeBasis(x,y,z).setPosition(at).multiply(new T.Matrix4().makeRotationZ(spin));const local=body.skeleton.boneInverses[i].clone().multiply(m);const g=new T.Group();g.name='ClothingLayer_trim';local.decompose(g.position,g.quaternion,g.scale);g.add(o);bones[bone].add(g);return g;};
 return {place,front:(o,x,y,off=.03,{bone='Spine',spin=0}={})=>{const a=Math.asin(T.MathUtils.clamp(x/her.girth(0,y),-1,1)),p=her.point(a,y,off),q=her.point(a,y+.02,off),r=her.point(a,y-.02,off),up=q.sub(r).normalize(),n=new T.Vector3(Math.sin(a),0,Math.cos(a));n.addScaledVector(up,-n.dot(up)).normalize();return place(o,p,n,bone,spin);}};};
// Folds, seams and a hem are drawn in as well as sewn.
const stitch='rgba(90,60,40,.42)';
const hem=(x,y,color=stitch,gap=.012)=>P.line(x,[[-WIDE/2,y+gap],[WIDE/2,y+gap]],color,.0026,[.009,.006]);
const placket=(x,y0,y1,w=.022,shade='rgba(70,45,30,.28)')=>{for(const s of [-1,1])P.line(x,[[s*w,y0],[s*w,y1]],shade,.0028);};
const pocket=(x,cx,cy,w,h,line)=>{P.line(x,[[cx-w/2,cy+h/2],[cx-w/2,cy-h*.32],[cx-w*.3,cy-h/2],[cx+w*.3,cy-h/2],[cx+w/2,cy-h*.32],[cx+w/2,cy+h/2],[cx-w/2,cy+h/2]],line,.0035);P.line(x,[[cx-w/2+.006,cy+h/2-.016],[cx+w/2-.006,cy+h/2-.016]],line,.0025,[.007,.005]);};
// A flat collar with two points or two rounds in front, lying on her chest.
const collar=(x,color,edge,{drop=.075,wide=.15,round=false,y=.545}={})=>{for(const s of [-1,1]){x.beginPath();x.moveTo(0,y);if(round){x.bezierCurveTo(s*.005,y-drop*1.25,s*wide*.75,y-drop*1.35,s*wide,y+.02);}else{x.lineTo(s*wide*.42,y-drop);x.lineTo(s*wide,y+.015);}x.lineTo(s*.62,y+.03);x.lineTo(s*.62,y+.3);x.lineTo(0,y+.3);x.closePath();x.fillStyle=color;x.fill();x.strokeStyle=edge;x.lineWidth=.0045;x.stroke();}};
const DESIGNS={
 picnic({trunk,arm,skirt,roll:rib,on}){
  const c=cloth(x=>{P.all(x,'#f3cf73');P.daisies(x,{gap:.066,size:.0135,seed:8});collar(x,'#fffaf0','#d8c6a4',{round:true,drop:.05,wide:.13});},{bump:'plain'});
  const s=cloth(x=>{P.all(x,'#f3cf73');P.daisies(x,{gap:.066,size:.0135,seed:3});P.shade(x,WAIST,WAIST-.07);P.band(x,.05,.232,'#fffaf0');hem(x,.232,'rgba(160,120,50,.6)',.01);},{bump:'plain'});
  trunk(c,.43,.83,.016);arm(c,.64,.79,.03);skirt(cloth(x=>P.all(x,'#fffdf6'),{bump:'plain'}),{top:.33,hem:.185,off:.018,flare:.07,folds:20,deep:.007});skirt(s,{hem:.215,off:.03,flare:.105,folds:15,deep:.013});
  rib(mat('#e3b34f'),{y:WAIST,thick:.009,tall:.016,off:.026});on.front(bow(.1,mat('#fffaf0')),0,WAIST+.002,.045,{bone:'Pelvis'});on.front(daisy(.019),0,.503,.024);},
 apron({trunk,arm,skirt,roll:rib,on}){
  const check=x=>{P.all(x,'#fdf4ea');P.check(x,.05,[['rgba(205,72,66,.5)',.5]]);},c=cloth(x=>{check(x);collar(x,'#fffaf2','#d9bdb0',{round:true,drop:.045,wide:.12});},{bump:'plain'}),s=cloth(x=>{check(x);P.shade(x,WAIST,WAIST-.06);hem(x,.215,'rgba(150,50,46,.7)');},{bump:'plain'});
  trunk(c,.43,.83,.016);arm(c,.62,.79,.03);skirt(s,{hem:.205,off:.03,flare:.1,folds:14,deep:.013});
  const white=cloth(x=>{P.all(x,'#fffdf8');P.shade(x,WAIST,WAIST-.05,'rgba(90,70,60,.13)');pocket(x,0,.335,.12,.07,'rgba(200,90,84,.8)');P.line(x,[[-.3,.262],[.3,.262]],'rgba(205,72,66,.85)',.004,[.01,.006]);x.fillStyle='#d6655c';for(const a of [-.02,.02]){x.beginPath();x.arc(a,.334,.011,0,TAU);x.fill();}P.line(x,[[-.02,.343],[0,.362],[.02,.343]],'#6d9160',.004);},{bump:'plain'});
  skirt(white,{hem:.235,off:.047,flare:.098,folds:14,deep:.013,from:-1.02,to:1.02,edge:(a,h)=>h+.02*Math.pow(Math.abs(a)/1.02,4)});
  const bib=cloth(x=>{P.all(x,'#fffdf8');P.line(x,[[-.088,.43],[-.078,.525],[.078,.525],[.088,.43]],'rgba(205,72,66,.75)',.0035,[.009,.006]);},{bump:'plain'});skirt(bib,{top:.54,hem:WAIST-.005,off:.031,flare:.004,from:-.52,to:.52,rows:8,legs:0});
  rib(mat('#fffaf4'),{y:WAIST,thick:.007,tall:.017,off:.045});on.place(bow(.17,mat('#fffaf4')),...on.behind(WAIST+.01,.07),'Pelvis');},
 sailor({trunk,arm,skirt,roll:rib,on}){
  const navy='#33486b',c=cloth(x=>{P.all(x,'#fdfaf2');collar(x,navy,'#f7f2e6',{drop:.09,wide:.17,y:.55});for(const s of [-1,1]){P.line(x,[[s*.012,.52],[s*.071,.478],[s*.155,.557]],'#fdfaf2',.0035);}P.line(x,[[-.6,.545],[-.35,.545]],'#fdfaf2',.004);P.line(x,[[.6,.545],[.35,.545]],'#fdfaf2',.004);P.band(x,.42,.455,navy);},{bump:'twill'});
  const s=cloth(x=>{P.all(x,navy);P.shade(x,WAIST,WAIST-.06,'rgba(10,15,30,.35)');P.band(x,.236,.243,'#fdfaf2');P.band(x,.25,.254,'#fdfaf2');},{bump:'twill'}),cuff=cloth(x=>{P.all(x,'#fdfaf2');P.band(x,.05,.645,navy);P.band(x,.652,.658,navy);},{bump:'twill'});
  trunk(c,.425,.83,.018);arm(cuff,.61,.79,.028);skirt(s,{hem:.21,off:.026,flare:.095,folds:24,deep:.012,sharp:.45});on.front(bow(.15,mat('#d0514c',{roughness:.6}),{fall:1.05}),0,.495,.034);},
 cardigan({trunk,arm,skirt,roll:rib,on}){
  const wool='#e9dcc3',c=cloth(x=>{P.all(x,wool);P.shape(x,[[0,.462],[-.1,.6],[.1,.6]],'#fffaf0');P.line(x,[[-.105,.61],[0,.46],[.105,.61]],'#cdb992',.012);P.line(x,[[0,.46],[0,.4]],'rgba(120,90,60,.5)',.004);P.band(x,.39,.432,'#dccaa9');},{bump:'knit'}),sleeve=cloth(x=>{P.all(x,wool);P.band(x,.3,.425,'#dccaa9');},{bump:'knit'});
  const plaid=cloth(x=>{P.all(x,'#8c4a44');P.check(x,.085,[['rgba(60,28,30,.4)',.42],['rgba(240,214,160,.75)',.045,.5],['rgba(40,60,50,.55)',.1,.32]]);P.shade(x,WAIST,WAIST-.07,'rgba(30,10,10,.35)');},{bump:'twill'});
  skirt(plaid,{top:.418,hem:.215,off:.02,flare:.085,folds:20,deep:.012,sharp:.5});trunk(c,.405,.83,.034);arm(sleeve,.385,.79,.026);rib(mat('#dccaa9'),{y:.408,thick:.011,tall:.018,off:.036});for(const y of [.425,.452])on.front(button(.0105,'#8a5d43'),.013,y,.04);pin2(on,mat('#c0564e'));},
 hoodie({trunk,arm,roll:rib,on,her,add,body}){
  const top='#c9d3bd',c=cloth(x=>{P.all(x,top);P.shape(x,[[-.105,.375],[-.125,.42],[-.078,.468],[.078,.468],[.125,.42],[.105,.375]],'#bcc8ae');P.line(x,[[-.105,.375],[-.125,.42],[-.078,.468],[.078,.468],[.125,.42],[.105,.375]],'rgba(80,95,70,.7)',.0035);x.fillStyle='#fffaf0';},{bump:'twill',rough:1}),sleeve=cloth(x=>{P.all(x,top);P.band(x,.3,.42,'#b4c0a5');},{bump:'twill',rough:1});
  const pants=cloth(x=>{P.all(x,'#8d8b86');P.line(x,[[0,.1],[0,.45]],'rgba(50,45,40,.4)',.004);P.band(x,.05,.125,'#7b7974');},{bump:'twill',rough:1});
  trunk(pants,.095,.45,.014);trunk(c,.385,.83,.03);arm(sleeve,.385,.79,.026);rib(mat('#b4c0a5',{roughness:1}),{y:.392,thick:.012,tall:.02,off:.03});
  // the hood lies on her shoulders behind
  add(hoop(her,body,mat(top,{roughness:1}),{y:.575,thick:.034,tall:.05,off:.028,slope:.035,flat:1,wobble:.05}));for(const s of [-1,1]){on.front(new T.Mesh(cord([[0,.0,0],[s*.004,-.025,.006],[s*.002,-.05,.004]],.0042),mat('#fffaf0')),s*.05,.528,.05);}},
 sporty({trunk,arm,roll:rib,on}){
  const mint='#7fb7ad',side=(x,y0,y1)=>{for(const s of [-.3,.3])for(const d of [-.013,.013])P.line(x,[[s+d,y0],[s+d,y1]],'#fffdf6',.008);},c=cloth(x=>{P.all(x,mint);P.band(x,.52,.9,'#fffdf6');P.band(x,.512,.52,'#ef8a72');P.line(x,[[0,.38],[0,.56]],'#5a7f78',.005);x.fillStyle='#fffdf6';},{bump:'twill',rough:.7}),sleeve=cloth(x=>{P.all(x,mint);for(const d of [-.022,.022])P.line(x,[[d-.1,.35],[d-.1,.8]],'#fffdf6',.014);P.band(x,.3,.415,'#fffdf6');},{bump:'twill',rough:.7});
  const pants=cloth(x=>{P.all(x,mint);side(x,.05,.5);P.line(x,[[0,.1],[0,.42]],'rgba(40,80,75,.45)',.004);P.band(x,.05,.118,'#fffdf6');},{bump:'twill',rough:.7});
  trunk(pants,.09,.45,.014);trunk(c,.39,.83,.028);arm(sleeve,.385,.79,.026);rib(mat('#fffdf6'),{y:.395,thick:.011,tall:.017,off:.028});on.front(starry(.019,mat('#ef8a72',{roughness:.5})),-.08,.455,.045);const zip=new T.Group();part(zip,box(.007,.02,.004,.002),mat('#d8dcd9',{metalness:.8,roughness:.3}));on.front(zip,0,.497,.034);},
 plaid({trunk,arm,roll:rib,on}){
  const check=x=>{P.all(x,'#cfe0d6');P.check(x,.07,[['rgba(74,120,108,.55)',.4],['rgba(255,252,240,.85)',.06,.5],['rgba(190,90,70,.55)',.05,.3]]);},c=cloth(x=>{check(x);placket(x,.37,.7);collar(x,'#dfeae2','#5d8577',{drop:.055,wide:.12,y:.55});},{bump:'plain'});
  const jeans=cloth(x=>{P.all(x,'#5f7fa3');const r=roll(4);for(let i=0;i<900;i++){x.fillStyle=`rgba(225,235,245,${r()*.13})`;x.fillRect(-WIDE/2+r()*WIDE,r()*.5,.0016,.02+r()*.04);}P.band(x,.05,.125,'#9db5cd');hem(x,.108,'rgba(225,170,90,.9)',.01);P.line(x,[[0,.1],[0,.45]],'rgba(30,45,70,.5)',.004);for(const s of [-1,1])P.line(x,[[s*.09,.44],[s*.115,.395],[s*.2,.385]],'rgba(225,170,90,.95)',.0032);},{bump:'twill'});
  trunk(jeans,.095,.455,.014);trunk(c,.385,.83,.03);arm(cloth(x=>{check(x);P.band(x,.05,.535,'#dfeae2');P.line(x,[[-.6,.536],[.6,.536]],'#5d8577',.004);},{bump:'plain'}),.5,.79,.03);for(const y of [.408,.443,.478])on.front(button(.0085,'#fffaf0'),0,y,.034);},
 thai({trunk,skirt,roll:rib,on,her,add,body}){
  // a sabai from her right side up over her left shoulder, and a long pha nung with its pleat in front
  const silk='#c25f70',shine='#e9c36b',lotus=(x,y,k,color)=>{for(let i=-18;i<=18;i++){const a=i*k*2;x.fillStyle=color;x.beginPath();x.moveTo(a-k*.8,y);x.quadraticCurveTo(a-k*.75,y+k*.9,a,y+k*1.7);x.quadraticCurveTo(a+k*.75,y+k*.9,a+k*.8,y);x.fill();x.fillStyle=silk;x.beginPath();x.ellipse(a,y+k*.55,k*.22,k*.42,0,0,TAU);x.fill();}};
  const inner=cloth(x=>{P.all(x,'#e8c98a');P.dots(x,{gap:.03,size:.0045,color:'#c99b46'});},{bump:'twill',rough:.55});
  const wrap=cloth(x=>{P.all(x,silk);for(let j=0;j<9;j++)for(let i=0;i<24;i++){const a=-WIDE/2+(i+(j%2)/2)*.05,b=.2+j*.03;P.shape(x,[[a,b+.008],[a+.006,b],[a,b-.008],[a-.006,b]],shine);}P.band(x,.05,.168,'#8d3b4c');lotus(x,.112,.019,shine);P.band(x,.1,.106,shine);P.band(x,.156,.162,shine);P.band(x,.168,.174,shine);for(let i=-3;i<=3;i++)P.line(x,[[i*.011,.05],[i*.011,.45]],i%2?'rgba(255,225,160,.5)':'rgba(80,20,35,.5)',.004);},{bump:'twill',rough:.5});
  trunk(inner,.43,.63,.016);skirt(wrap,{top:.45,hem:.1,off:.03,flare:.012,folds:0,close:true,rows:22});
  const drape=cloth(x=>{P.all(x,'#f0cf8e');for(let i=-60;i<60;i++)P.line(x,[[-WIDE,i*.012-.15],[WIDE,i*.012-.15]],i%2?'rgba(165,110,40,.42)':'rgba(255,248,220,.7)',.0045);},{bump:'plain',rough:.5});
  add(sash(her,body,drape));rib(gold(),{y:.448,thick:.009,tall:.017,off:.03,legs:0});const buckle=new T.Group();part(buckle,box(.05,.042,.012,.012),gold());part(buckle,new T.SphereGeometry(.011,16,12),mat('#b8333f',{roughness:.15}),0,0,.007);on.front(buckle,0,.448,.044,{bone:'Pelvis'});
  const p=new T.Group();part(p,new T.SphereGeometry(.012,14,10),gold());on.front(p,.075,.535,.05);},
 ballet({trunk,skirt,roll:rib,on}){
  const c=cloth(x=>{P.all(x,'#f4c3cb');P.line(x,[[-.05,.45],[-.02,.6]],'rgba(200,120,135,.45)',.003);P.line(x,[[.05,.45],[.02,.6]],'rgba(200,120,135,.45)',.003);},{rough:.45}),net=(o,tint)=>mat(tint,{roughness:1,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false});
  trunk(c,.3,.62,.014);for(const [hem,flare,o,folds,tint]of [[.325,.14,.95,17,'#eeaab8'],[.35,.18,.72,19,'#f8ccd4'],[.38,.215,.5,23,'#fff1f3']]){const s=skirt(net(o,tint),{top:.445,hem,off:.02,flare,folds,deep:.026,legs:.25},true);s.castShadow=o>.8;}
  rib(mat('#eaa5b2',{roughness:.5}),{y:.448,thick:.008,tall:.014,off:.02});on.front(bow(.075,mat('#eaa5b2',{roughness:.5}),{tails:0}),0,.5,.024);const g=new T.Group();for(let i=-3;i<=3;i++)part(g,new T.SphereGeometry(.0055,10,8),pearl(),i*.017,-.006*(9-i*i)/9,0);on.front(g,0,.462,.032,{bone:'Pelvis'});},
 overcoat({trunk,arm,skirt,roll:rib,on}){
  const camel='#c79a63',edge='rgba(90,55,25,.65)',c=cloth(x=>{P.all(x,camel);collar(x,'#a97843','#74491f',{drop:.085,wide:.15,y:.555});P.shape(x,[[0,.474],[-.066,.62],[.066,.62]],'#fbf1df');P.line(x,[[-.066,.62],[0,.474],[.066,.62]],'#74491f',.0045);P.line(x,[[.0,.474],[0,.38]],edge,.004);},{bump:'twill',rough:1}),s=cloth(x=>{P.all(x,camel);hem(x,.17,edge,.012);P.line(x,[[.0,.05],[0,.46]],edge,.0045);for(const a of [-1,1]){P.shape(x,[[a*.13,.36],[a*.235,.372],[a*.235,.345],[a*.13,.333]],'#b98a53');P.line(x,[[a*.13,.36],[a*.235,.372],[a*.235,.345],[a*.13,.333],[a*.13,.36]],edge,.003);}},{bump:'twill',rough:1});
  trunk(cloth(x=>P.all(x,'#6b5a50'),{bump:'twill'}),.1,.45,.012);trunk(c,.43,.83,.028);arm(cloth(x=>{P.all(x,camel);P.band(x,.05,.425,'#b98a53');P.line(x,[[-.6,.426],[.6,.426]],edge,.0035);},{bump:'twill',rough:1}),.385,.79,.028);skirt(s,{top:.455,hem:.165,off:.032,flare:.045,legs:.6});
  rib(mat('#a97b45',{roughness:1}),{y:.45,thick:.009,tall:.018,off:.037});for(const a of [-1,1])for(const y of [.482,.41])on.front(button(.012,'#5f4330'),a*.048,y,y<.45?.043:.035,{bone:y<.45?'Pelvis':'Spine'});const b=new T.Group();part(b,box(.036,.034,.009,.008),mat('#5f4330',{roughness:.35}));on.front(b,0,.45,.05,{bone:'Pelvis'});},
 ...boutique({collar,hem,placket,pocket}),...worldClothes({collar,hem,placket,pocket}),...atelierClothes({collar,hem,placket,pocket})
};
const pin2=(on,m)=>on.front(bow(.085,m,{tails:0}),0,.497,.034);
// The sabai: a pleated strip lying across her, up over one shoulder, its end hanging down her back.
function sash(her,body,m){const wide=.088,g=sheet(70,10,(u,v)=>{const a=mix(-1.75,1.75,v)+0,side=(u-.5)*wide,y=.445+.18*ease(-1.5,1.25,a)+side*.95+.012;const p=her.point(a-side*1.3,Math.min(.66,y),.031+.004*Math.cos(u*TAU*4));return [p.x,Math.min(.66,y),p.z];},(u,v)=>[v*1.4,.3+u*.12]);
 const back=sheet(26,10,(u,v)=>{const a=mix(1.75,2.55,Math.min(1,v*2.2)),y=mix(.637,.2,v)+(u-.5)*wide*(1-Math.min(1,v*2.2)),at=a+(u-.5)*mix(.12,.42,Math.min(1,v*2.2)),r=Math.max(...[0,.03,.07,.11,.16].map(h=>her.girth(at,Math.min(.64,y+h*Math.min(1,v*3)))))+.044+.012*v+.004*Math.cos(u*TAU*4);return [Math.sin(at)*r,y,her.middle+Math.cos(at)*r];},(u,v)=>[.4+v*.5,.3+u*.12]);
 const o=worn(carried(g,body,.2),m,body),b=worn(carried(back,body,.3),m,body);b.userData.also=true;o.userData.with=b;return o;}
export const SEWN=Object.keys(DESIGNS);
let her;
export function sew(id,{body,arms,bones,trim,shell}){her??=measure(body);const made=[],keep=o=>{made.push(o);return o;},put=(o,line=true)=>{body.parent.add(o);if(line)trim?.(o);keep(o);if(o.userData.with)put(o.userData.with,line);return o;},on=ON(her,body,bones),wrap=round(her);
 // a sleeve's cloth goes round her arm, not round her
 const about=a=>{const p=a.geometry.attributes.position,sums=new Map();for(let i=0;i<p.count;i++){const k=Math.round(p.getY(i)*25),s=sums.get(k)??[0,0,0];s[0]+=p.getX(i);s[1]+=p.getZ(i);s[2]++;sums.set(k,s);}return poly=>{const u=poly.map(q=>{const s=sums.get(Math.round(q.y*25))??[q.x,q.z-1,1];return Math.atan2(q.x-s[0]/s[2],q.z-s[1]/s[2]);});if(Math.max(...u)-Math.min(...u)>Math.PI)for(let i=0;i<u.length;i++)if(u[i]<0)u[i]+=TAU;return poly.map((q,i)=>[.5+u[i]*.075/WIDE,(q.y-FOOT)/TALL]);};};
 DESIGNS[id]({her,body,add:put,trunk:(m,low,high,off=.016)=>put(shell(body,low,high,m,off,false,wrap)),arm:(m,low,high,off=.024)=>{for(const a of arms)put(shell(a,low,high,m,off,false,about(a)));},skirt:(m,o,soft)=>{const k=hang(her,body,m,o),lap=k.userData.lap;put(k,!soft);k.userData.skirt=true;if(soft)delete k.userData.lap;else if(lap){body.parent.add(lap);trim?.(lap);lap.visible=false;}return k;},roll:(m,o)=>put(hoop(her,body,m,o),false),
  on:{front:(...a)=>keep(on.front(...a)),place:(...a)=>keep(on.place(...a)),behind:(y,off)=>[her.point(Math.PI,y,off),new T.Vector3(0,.12,-1)]}});
 return made;}
