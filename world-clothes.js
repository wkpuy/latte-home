import {WIDE,TAU,cloth,print as P,hoop,mat,gold,part,box,bow,button,starry,roll} from './tailor.js?v=look43';
import {scatter,star5} from './boutique-clothes.js?v=look43';
import * as T from 'three';
// The clothes she wears in the other world she lives in, the one on the little screen, cut again to her measure here.
// They have been hers all along. Their names: at home, cool, for the cold, a sun dress, for a concert, for New Year, for
// sport, pink for the rain, and coral for the water.
const WAIST=.445;
// 'Always Wonder' as it is written on her shirts: outlines a thousand wide, y up.
const LETTERS='838,94 846,92 851,87 854,79 854,65 865,7 867,7 872,14 882,23 895,31 903,33 916,34 925,31 929,26 932,16 933,15 939,26 947,35 958,40 968,42 982,43 993,41 999,36 1000,28 996,24 983,23 972,20 960,12 953,3 947,-7 943,-19 943,-29 945,-35 946,-44 945,-48 939,-52 890,-53 874,-51 861,-47 838,-47 821,-41 805,-29 799,-31 775,-29 768,-26 762,-20 758,0 756,3 752,2 748,-10 744,-19 738,-24 731,-25 727,-24 722,-19 720,-9 720,7 719,12 712,17 709,16 709,11 711,5 711,-16 706,-32 697,-45 691,-48 683,-49 678,-47 675,-41 675,-31 678,-25 688,-14 689,-5 686,1 680,2 676,-1 665,-21 656,-30 647,-33 636,-32 624,-26 613,-11 602,16 598,41 596,41 595,40 593,32 578,0 570,-14 561,-24 546,-30 529,-30 518,-25 509,-15 500,-15 492,-12 486,-5 486,9 495,26 495,47 493,53 487,57 480,57 462,50 458,55 458,62 467,72 476,76 486,79 498,79 512,72 521,61 524,52 525,19 529,4 534,-6 539,-10 542,-10 547,-3 552,8 561,41 574,77 577,83 584,88 594,88 599,83 603,73 603,53 614,53 621,47 626,36 637,3 641,-4 644,-6 649,-5 653,0 666,28 672,36 681,41 690,41 695,39 702,32 708,35 716,36 726,34 734,27 744,31 757,31 763,29 773,23 779,17 784,8 786,-6 789,-8 788,9 794,20 803,28 813,34 834,38 829,58 828,81 832,90|58,86 64,85 71,76 85,26 91,19 96,8 101,-10 101,-24 96,-30 92,-31 88,-29 81,-21 77,-11 71,-6 66,-6 61,-9 50,-14 43,-14 41,-13 38,-12 36,-9 33,-9 23,-28 13,-37 5,-37 1,-32 0,-26 4,-18 11,-8 26,17 39,47 51,81|130,83 137,83 142,79 144,74 145,65 137,38 131,-2 129,-53 126,-60 122,-63 117,-63 115,-61 110,-53 107,-38 107,-16 113,33 119,67 124,79|435,45 447,45 451,44 455,39 455,35 451,28 439,23 436,21 433,16 435,9 442,5 448,-3 451,-9 453,-21 451,-31 447,-37 441,-42 432,-45 417,-45 404,-39 397,-30 395,-19 401,-10 406,-7 409,-7 411,-5 409,4 409,19 414,31 422,40|292,44 308,44 314,41 318,37 319,28 314,-20 315,-23 319,-27 324,-29 338,-31 343,-34 347,-33 346,-20 336,3 332,18 333,25 339,33 347,34 354,28 363,6 366,6 374,18 382,24 386,24 391,22 394,16 392,4 389,-4 374,-35 365,-59 363,-69 363,-80 366,-89 366,-97 361,-104 356,-106 344,-106 336,-102 331,-97 327,-86 329,-61 325,-53 316,-44 304,-41 296,-35 275,-31 268,-26 264,-19 256,-19 248,-14 245,-14 241,-22 231,-29 225,-31 215,-29 209,-33 197,-38 178,-37 168,-32 160,-25 153,-13 149,6 149,22 151,32 155,38 162,40 169,37 174,31 178,19 181,0 185,-10 190,-15 193,-15 193,-13 188,-10 184,-6 183,-1 183,17 187,31 192,35 197,37 204,36 212,29 216,21 219,5 221,5 223,12 226,15 233,16 241,13 248,4 263,4 267,9 269,19 276,34 284,41|59,31 52,24 49,18 49,15 55,14 61,15 64,17 63,25|898,14 891,10 885,3 883,-4 887,-4 888,-3 895,0 905,8 905,11 903,13|833,12 824,5 818,-6 818,-14 819,-17 826,-22 830,-24 838,-24 840,-22 838,6 837,9|294,9 291,7 288,0 288,-5 290,-6 292,-4 295,3 296,8|925,-5 909,-15 885,-22 884,-26 889,-30 895,-33 907,-33 921,-27 926,-18 927,-5|421,-14 418,-16 418,-22 420,-26 426,-28 429,-25 429,-21 425,-16'.split('|').map(l=>l.split(' ').map(p=>p.split(',').map(Number)));
export const lettering=(x,cx,cy,w,color)=>{const k=w/1000;x.fillStyle=color;x.beginPath();for(const l of LETTERS){l.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](cx+(a-500)*k,cy+b*k));x.closePath();}x.fill('evenodd');};
// A top on two straps: above `top` nothing is left of the cloth but those, before and behind.
export const straps=(x,color,top,{at=.13,wide=.022,edge}={})=>{x.clearRect(-WIDE,top,WIDE*2,2);for(const s of [-1,1])for(const a of [s*at,s*(WIDE/2-at)]){x.fillStyle=color;x.fillRect(a-wide/2,top-.004,wide,1);if(edge)for(const e of [-1,1])P.line(x,[[a+e*wide/2,top-.004],[a+e*wide/2,1]],edge,.004);}if(edge)P.line(x,[[-WIDE,top],[WIDE,top]],edge,.006);};
// a hem cut in rounds
export const scallops=(n,deep=.013)=>(a,h)=>h+deep*(1-Math.abs(Math.sin(a*n/2)));
const blob=(x,r,k,color)=>{x.fillStyle=color;x.beginPath();const n=9,pts=Array.from({length:n},(_,i)=>{const a=i/n*TAU,q=k*(.62+.6*r());return [Math.cos(a)*q*1.5,Math.sin(a)*q];});for(let i=0;i<=n;i++){const [a,b]=pts[i%n],[c,d]=pts[(i+1)%n];x[i?'quadraticCurveTo':'moveTo'](...(i?[a,b,(a+c)/2,(b+d)/2]:[(a+c)/2,(b+d)/2]));}x.fill();};
const DOTS=(x,color,gap,size)=>P.dots(x,{gap,size,color});
export const worldClothes=({collar,hem,placket,pocket})=>({
 cozy({trunk,arm,roll:rib,on}){
  const cream='#fbf1dc',brown='#6b3f2c',sage='#9aa27c',dark='#6f7657',tan='#d9ad80';
  const tee=cloth(x=>{P.all(x,cream);P.band(x,.615,.9,tan);P.line(x,[[-.6,.612],[.6,.612]],'#b98a5e',.006);lettering(x,0,.4700,.225,brown);
   x.save();x.translate(-.004,.4975);x.scale(1.5,1.5);x.lineJoin=x.lineCap='round';x.strokeStyle=brown;x.lineWidth=.0026;
   x.fillStyle='#efb65c';x.beginPath();x.arc(-.017,.015,.0145,0,TAU);x.fill();x.stroke();
   for(let i=0;i<5;i++){const a=.35+i*.6;x.beginPath();x.moveTo(-.017+Math.cos(a)*.0185,.015+Math.sin(a)*.0185);x.lineTo(-.017+Math.cos(a)*.0225,.015+Math.sin(a)*.0225);x.stroke();}
   x.fillStyle=sage;x.beginPath();x.moveTo(-.045,0);x.bezierCurveTo(-.034,.009,-.028,.016,-.020,.015);x.bezierCurveTo(-.014,.0145,-.012,.011,-.008,.010);x.bezierCurveTo(.002,.018,.006,.023,.012,.0225);x.bezierCurveTo(.020,.021,.022,.010,.027,.011);x.bezierCurveTo(.032,.0145,.036,.012,.045,0);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(-.008,.010);x.quadraticCurveTo(-.002,.006,.004,.0065);x.stroke();
   x.fillStyle='#efb65c';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?.0022:.0072;x[i?'lineTo':'moveTo'](.031+Math.sin(a)*q,.0265+Math.cos(a)*q);}x.closePath();x.fill();x.stroke();x.restore();},{bump:'plain'});
  trunk(tee,.40,.83,.020);arm(cloth(x=>{P.all(x,cream);P.band(x,.05,.618,tan);P.line(x,[[-.6,.62],[.6,.62]],'#b98a5e',.004);},{bump:'plain'}),.598,.79,.040);
  const line='rgba(84,90,60,.85)',thread='rgba(98,92,62,.75)',short=cloth(x=>{P.all(x,sage);const r=roll(5);for(let i=0;i<700;i++){x.fillStyle=`rgba(240,240,215,${r()*.10})`;x.fillRect(-WIDE/2+r()*WIDE,r()*.5,.0014,.015+r()*.03);}
   P.line(x,[[0,.05],[0,.425]],line,.004);P.line(x,[[.012,.40],[.012,.36],[0,.345]],thread,.0025,[.008,.005]);hem(x,.158,thread,.010);P.line(x,[[-.6,.158],[.6,.158]],line,.003);
   for(const s of [-1,1]){pocket(x,s*.155,.285,.100,.105,line);P.line(x,[[s*.075,.42],[s*.095,.372],[s*.19,.358]],line,.0035);P.line(x,[[s*.083,.42],[s*.101,.379],[s*.19,.366]],thread,.0022,[.007,.005]);}
   x.save();x.translate(.150,.195);x.strokeStyle=brown;x.lineWidth=.0022;x.beginPath();x.arc(0,0,.0115,0,TAU);x.stroke();x.fillStyle=brown;x.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?.0032:i%4?.009:.0165;x[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q);}x.closePath();x.fill();x.restore();},{bump:'twill',rough:1});
  trunk(short,.155,.432,.030);rib(mat('#8c946f',{roughness:1}),{y:.427,thick:.008,tall:.014,off:.032});on.front(button(.0095,'#7a5236'),0,.427,.046,{bone:'Pelvis'});
  for(const a of [-.085,.085]){const g=new T.Group();part(g,box(.012,.034,.006,.003),mat(sage,{roughness:1}));on.front(g,a,.427,.042,{bone:'Pelvis'});}void collar;void placket;void dark;},
 chic({trunk,roll:rib,on}){
  const black='#2f2d31',ink='#141316',camo=cloth(x=>{P.all(x,'#8f8d63');const r=roll(23);for(const [color,n,k]of [['#6c6a45',46,.030],['#4a4832',38,.026],['#a7a47a',30,.018]])for(let i=0;i<n;i++){x.save();x.translate(-WIDE/2+r()*WIDE,.08+r()*.42);x.rotate((r()-.5)*.8);blob(x,r,k,color);x.restore();}P.line(x,[[0,.05],[0,.45]],ink,.010);P.band(x,.05,.232,ink);P.band(x,.243,.256,'#5c5a3d');P.line(x,[[-.6,.262],[.6,.262]],ink,.006);for(const s of [-1,1])P.line(x,[[s*.26,.2],[s*.21,.44]],ink,.016);},{bump:'twill'});
  trunk(camo,.215,.455,.018);
  const top=cloth(x=>{P.all(x,black);P.shade(x,.42,.50,'rgba(255,255,255,.07)');straps(x,black,.60,{at:.135,wide:.05,edge:ink});P.band(x,.05,.418,ink);
   x.save();x.translate(.105,.484);x.scale(.00021,-.00021);x.translate(-997,-508);x.fillStyle='#a5a06f';for(const w of [[[920,450],[948,455],[985,530],[962,528]],[[1075,452],[1044,455],[1010,530],[1034,530]],[[963,565],[985,515],[998,500],[1010,515],[1043,565],[1020,568],[1004,535],[990,536],[976,568]]]){x.beginPath();w.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](a,b));x.closePath();x.fill();}x.restore();},{bump:'plain',cut:true,rough:.8});
  trunk(top,.408,.83,.022);void rib;void on;},
 winter({trunk,arm,roll:rib,on,her,add,body}){
  const blue='#6d97c2',dark='#4a749f',cable=x=>{for(let i=0;i<16;i++){const a=-.6+(i+.5)*.075;for(const s of [-1,1]){const p=Array.from({length:70},(_,j)=>[a+s*.0145*Math.sin(j*.42),.34+j*.0085]);P.line(x,p.map(([u,v])=>[u+.002,v-.003]),'rgba(35,70,110,.42)',.0085);P.line(x,p,s>0?'#8fb4d8':'#80a8cf',.0062);}for(const s of [-1,1])P.line(x,[[a+s*.0375,.3],[a+s*.0375,.95]],'rgba(38,74,114,.40)',.0035);}};
  const pant=cloth(x=>{P.all(x,'#2d3c63');P.line(x,[[0,.05],[0,.45]],'rgba(10,15,35,.6)',.005);P.band(x,.05,.216,'#25325a');},{bump:'twill'});trunk(pant,.200,.45,.018);
  trunk(cloth(x=>{P.all(x,blue);cable(x);},{bump:'knit',rough:1}),.375,.83,.038);arm(cloth(x=>{P.all(x,blue);cable(x);P.band(x,.05,.578,dark);},{bump:'knit',rough:1}),.555,.79,.054);
  rib(mat('#5b86b2',{roughness:1}),{y:.380,thick:.015,tall:.022,off:.038});add(hoop(her,body,mat('#5b86b2',{roughness:1}),{y:.585,thick:.024,tall:.030,off:.034,slope:.035,flat:1}));void on;},
 sundress({trunk,skirt,on}){
  const pink='#f7a3b6',edge='#dc7f98',dots=x=>{P.all(x,pink);DOTS(x,'#fffafa',.052,.0072);},s=cloth(x=>{dots(x);P.shade(x,WAIST,WAIST-.08,'rgba(150,40,75,.22)');},{bump:'plain'});
  skirt(cloth(x=>P.all(x,'#fff3f5'),{bump:'plain'}),{top:.33,hem:.205,off:.016,flare:.075,folds:20,deep:.007});skirt(s,{hem:.215,off:.026,flare:.115,folds:12,deep:.013,cols:180,edge:scallops(24)});
  trunk(cloth(x=>{dots(x);P.line(x,[[-.6,WAIST],[.6,WAIST]],edge,.007);straps(x,'#ee90a7',.575,{edge});},{bump:'plain',cut:true}),.43,.83,.019);
  on.front(bow(.105,mat('#fffaf8',{roughness:.6})),0,WAIST+.002,.045,{bone:'Pelvis'});},
 concert({trunk,skirt,on}){
  const black='#322e35',ink='#17151a',red='#cf3a44',s=cloth(x=>{P.all(x,red);P.check(x,.064,[['rgba(70,45,45,.42)',.40],['rgba(255,250,245,.88)',.055,.0],['rgba(30,20,25,.55)',.05,.5]]);P.shade(x,WAIST,WAIST-.07,'rgba(40,0,10,.40)');P.band(x,.05,.231,ink);},{bump:'twill'});
  skirt(s,{hem:.215,off:.026,flare:.120,folds:16,deep:.013,sharp:.7});
  const bolt=[[.014,.552],[-.030,.496],[-.003,.496],[-.016,.459],[.033,.514],[.007,.514]];
  trunk(cloth(x=>{P.all(x,black);straps(x,black,.575,{edge:ink});P.shape(x,bolt,'#f7d13c');P.line(x,[...bolt,bolt[0]],'#c99b1c',.0018);},{cut:true,rough:.7}),.43,.83,.019);
  trunk(cloth(x=>{P.all(x,ink);for(let i=0;i<40;i++){x.fillStyle='#e9edf2';x.beginPath();x.arc(-WIDE/2+(i+.5)*WIDE/40,.442,.0052,0,TAU);x.fill();x.fillStyle='#8f979f';x.beginPath();x.arc(-WIDE/2+(i+.5)*WIDE/40+.001,.4405,.0030,0,TAU);x.fill();}},{rough:.35}),.430,.455,.034);void on;},
 newyear({trunk,skirt,roll:rib,on}){
  const navy='#2b3772',sky=(x,seed,gap)=>{P.all(x,navy);scatter(x,{gap,seed,wild:1},(c,r)=>{c.rotate(r()*2);star5(c,.0045+.0065*r()*r(),'#f7cd55');});},s=cloth(x=>{sky(x,8,.042);P.shade(x,WAIST,WAIST-.08,'rgba(5,8,35,.45)');P.line(x,[[-.6,.232],[.6,.232]],'#f0c24a',.003);},{rough:.6});
  skirt(cloth(x=>P.all(x,'#3d4a8c'),{rough:.6}),{top:.33,hem:.20,off:.016,flare:.08,folds:20,deep:.008});skirt(s,{hem:.212,off:.026,flare:.120,folds:12,deep:.013,cols:180,edge:scallops(24)});
  trunk(cloth(x=>{sky(x,3,.055);straps(x,'#e2b23e',.575,{wide:.012});P.line(x,[[-.6,.572],[.6,.572]],'#e2b23e',.006);},{cut:true,rough:.6}),.43,.83,.019);
  rib(gold(),{y:WAIST+.004,thick:.0085,tall:.013,off:.036});on.front(starry(.024,gold()),0,WAIST+.006,.060,{bone:'Pelvis'});},
 sport({trunk,on}){
  const yellow='#f9dc55',mint='#86cda2',white='#fffdf6',edge='#d6a92f';
  trunk(cloth(x=>{P.all(x,mint);P.line(x,[[0,.05],[0,.45]],'rgba(45,110,75,.55)',.004);P.band(x,.05,.232,white);P.line(x,[[-.6,.234],[.6,.234]],'#5fae80',.003);for(const s of [-1,1]){P.line(x,[[s*.27,.2],[s*.27,.46]],white,.020);P.line(x,[[s*.257,.2],[s*.257,.46]],'#5fae80',.0025);P.line(x,[[s*.283,.2],[s*.283,.46]],'#5fae80',.0025);}},{bump:'twill',rough:.8}),.215,.455,.022);
  trunk(cloth(x=>{P.all(x,yellow);P.shade(x,.41,.47,'rgba(190,130,20,.18)');for(const s of [-1,1]){P.line(x,[[s*.175,.38],[s*.155,.62]],white,.018);P.line(x,[[s*.187,.38],[s*.167,.62]],edge,.0025);}P.band(x,.05,.419,edge);straps(x,yellow,.60,{at:.135,wide:.05,edge:white});},{bump:'plain',cut:true,rough:.8}),.408,.83,.024);void on;},
 pinkrain({trunk,arm,skirt,on,her,add,body}){
  const pink='#f4b1bd',edge='#d98fa0',wet={rough:.36};
  skirt(cloth(x=>{P.all(x,pink);P.line(x,[[0,.1],[0,.5]],edge,.004);P.band(x,.05,.213,'#ee9fae');P.line(x,[[-.6,.216],[.6,.216]],edge,.003);for(const s of [-1,1]){P.shape(x,[[s*.11,.355],[s*.21,.355],[s*.21,.325],[s*.11,.325]],'#f8c4cd');P.line(x,[[s*.11,.325],[s*.11,.355],[s*.21,.355],[s*.21,.325],[s*.11,.325]],edge,.003);}},wet),{top:.50,hem:.195,off:.034,flare:.060,folds:7,deep:.006,legs:.5});
  trunk(cloth(x=>{P.all(x,pink);P.line(x,[[0,.4],[0,.7]],edge,.004);},wet),.47,.83,.030);arm(cloth(x=>{P.all(x,pink);P.band(x,.05,.508,'#ee9fae');P.line(x,[[-.6,.511],[.6,.511]],edge,.003);},wet),.485,.79,.050);
  for(const y of [.500,.430,.360])on.front(button(.0115,'#fffaf4'),0,y,y>.45?.036:y>.4?.046:.058,{bone:y>.45?'Spine':'Pelvis'});add(hoop(her,body,mat(pink,{roughness:.36}),{y:.590,thick:.022,tall:.030,off:.034,slope:.03,flat:1}));},
 coral({trunk,skirt,on}){
  const coral='#fb8f7c',edge='#dc6a58';
  // cut high at her hips and down to a point between
  trunk(cloth(x=>{P.all(x,coral);straps(x,coral,.575,{wide:.026,edge});x.globalCompositeOperation='destination-out';for(const c of [0,-WIDE/2,WIDE/2])for(const s of [-1,1]){x.beginPath();const d=c?.045:0;x.moveTo(c+s*(.035+d),0);x.lineTo(c+s*(.035+d),.222);x.quadraticCurveTo(c+s*(.12+d),.245-d*.2,c+s*(.18+d*.6),.315-d*.6);x.quadraticCurveTo(c+s*.245,.355-d*.2,c+s*.31,.355);x.lineTo(c+s*.31,0);x.closePath();x.fill();}x.globalCompositeOperation='source-over';},{cut:true,rough:.55}),.225,.83,.014);
  skirt(cloth(x=>{P.all(x,'#fff6f3');P.line(x,[[-.6,.482],[.6,.482]],'#f6b7ab',.004);},{bump:'plain'}),{top:.545,hem:.470,off:.018,flare:.020,folds:26,deep:.008,rows:8,legs:0,flat:1});void on;}
});
