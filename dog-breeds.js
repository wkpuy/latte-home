// The five breeds, their colours and their coats, and how a dog's build changes from puppy to old age. Numbers only.
// `coat` paints: base, under (belly, chest, inside of the legs), mark (muzzle, brows, paws), ear, tail. What is left out is the base.
// `white` lays the white of a corgi over it: a blaze, the muzzle, a collar, chest, belly and feet.
export const BREEDS={
 dachshund:{name:'ดัชชุน',about:'ตัวยาวขาสั้น ใจกล้า ชอบมุดผ้าห่ม',colours:{
  red:{name:'น้ำตาลแดง',base:'#a9602f',under:'#c98a52',ear:'#7f4320'},
  blacktan:{name:'ดำแต้มน้ำตาล',base:'#2b2422',under:'#2b2422',mark:'#b8702f',ear:'#241d1b'},
  choco:{name:'ช็อกโกแลต',base:'#5b3423',under:'#5b3423',mark:'#c08a55',ear:'#4a281a',nose:'#6b3f30'},
  cream:{name:'ครีม',base:'#dcbc8b',under:'#eeddbb',ear:'#c39a63'},
  dapple:{name:'ลายหินอ่อน',base:'#8d8a8e',under:'#a8a4a5',mark:'#c08a55',ear:'#5a5559',spots:'#38343a'}},
  styles:{smooth:{name:'ขนสั้น'},long:{name:'ขนยาว'}}},
 corgi:{name:'คอร์กี้',about:'ก้นกลมขาสั้น ฉลาด ชอบวิ่งไล่',colours:{
  red:{name:'น้ำตาลขาว',base:'#c57d3c',under:'#f8f1e4',ear:'#b06a2e',white:'#fbf6ec'},
  sable:{name:'น้ำตาลเข้มขาว',base:'#8a5a34',under:'#f8f1e4',ear:'#5b3a24',white:'#fbf6ec'},
  tri:{name:'สามสี',base:'#2f2825',under:'#f8f1e4',ear:'#2a2321',mark:'#b8743a',white:'#fbf6ec'}},
  styles:{plain:{name:'ขนปกติ'},fluffy:{name:'ขนฟู'}}},
 golden:{name:'โกลเด้น',about:'ใจดี ยิ้มเก่ง ชอบคาบของมาให้',colours:{
  gold:{name:'สีทอง',base:'#d49b52',under:'#ecc98e',ear:'#bd7f3a'},
  cream:{name:'ครีมอ่อน',base:'#eedcb8',under:'#faf1dc',ear:'#dfc290'},
  red:{name:'ทองแดง',base:'#b0682f',under:'#d2985a',ear:'#935224'}},styles:{long:{name:'ขนยาว'}}},
 pom:{name:'ปอมเมอเรเนียน',about:'ก้อนขนฟูตัวจิ๋ว ร่าเริง เห่าเก่ง',colours:{
  orange:{name:'สีส้ม',base:'#dd9349',under:'#f7dcb2',mark:'#f3cd98',ear:'#c97c36',tail:'#f3cf9c'},
  white:{name:'สีขาว',base:'#f7f2ea',under:'#fffdf8',ear:'#efe3d3'},
  black:{name:'สีดำ',base:'#2a2628',under:'#3a3436',ear:'#211d1f'},
  sable:{name:'ครีมปลายเทา',base:'#cdb08a',under:'#f4e6cd',mark:'#efdcbd',ear:'#8e7257',tail:'#eadabd'}},
  styles:{fluffy:{name:'ฟูกลม'},teddy:{name:'ตัดทรงเท็ดดี้'}}},
 maltese:{name:'มอลทีส',about:'ตัวเล็กขนนุ่ม ขี้อ้อน ชอบนั่งตัก',colours:{
  white:{name:'สีขาว',base:'#fbf8f3',under:'#ffffff',ear:'#f6efe4'},
  lemon:{name:'ขาวหูครีม',base:'#fbf6ec',under:'#ffffff',ear:'#ecd3a4'}},
  styles:{long:{name:'ขนยาวผูกจุก'},puppycut:{name:'ตัดสั้นหน้าตุ๊กตา'}}}};
export const BREED_IDS=Object.keys(BREEDS);
// Every puppy there is to choose from: breed, colour and coat together make one.
export const KINDS=BREED_IDS.flatMap(b=>Object.keys(BREEDS[b].styles).flatMap(st=>Object.keys(BREEDS[b].colours).map(c=>`${b}-${c}-${st}`)));
export const kindOf=id=>{const [breed,colour,style]=String(id).split('-'),b=BREEDS[breed];return b?.colours[colour]&&b.styles[style]?{breed,colour,style}:null;};
export const kindName=id=>{const k=kindOf(id),b=k&&BREEDS[k.breed];return b?`${b.name} ${b.colours[k.colour].name}${Object.keys(b.styles).length>1?' '+b.styles[k.style].name:''}`:'';};
// The build of a grown dog, in metres: `L` from hip to shoulder, `H` how high the spine is carried; radii of chest, waist and hips
// as [wide, high]; upper and lower leg; neck; skull and muzzle; ears and tail.
export const BUILD={
 dachshund:{L:.34,H:.205,chest:[.077,.092],waist:[.062,.068],hip:[.070,.076],fore:[.066,.070],hind:[.062,.052,.030],limb:[.030,.021],paw:.027,apart:.050,neck:[.118,1.0,.052],skull:[.058,.056,.066],muzzle:[.088,.037,.022],drop:.016,ear:{kind:'drop',l:.112,w:.074,at:[.047,.026,-.020]},tail:{l:.22,r:.016,up:.35,curl:.10},eye:[.035,.014,.046,.0112]},
 corgi:{L:.255,H:.235,chest:[.090,.104],waist:[.080,.086],hip:[.086,.094],fore:[.072,.080],hind:[.072,.060,.036],limb:[.033,.024],paw:.029,apart:.056,neck:[.100,1.0,.066],skull:[.074,.064,.070],muzzle:[.066,.036,.022],drop:.018,ear:{kind:'prick',l:.080,w:.074,at:[.047,.043,-.006]},tail:{l:.06,r:.020,up:.5,curl:.1},eye:[.036,.010,.052,.0122]},
 golden:{L:.37,H:.405,chest:[.112,.138],waist:[.092,.104],hip:[.102,.112],fore:[.150,.160],hind:[.140,.120,.080],limb:[.045,.032],paw:.041,apart:.078,neck:[.165,1.0,.084],skull:[.088,.080,.090],muzzle:[.094,.052,.040],drop:.026,ear:{kind:'drop',l:.112,w:.090,at:[.070,.030,-.014]},tail:{l:.33,r:.024,up:.15,curl:.25},eye:[.044,.012,.066,.0150]},
 pom:{L:.150,H:.200,chest:[.080,.086],waist:[.072,.076],hip:[.076,.080],fore:[.062,.070],hind:[.062,.050,.036],limb:[.022,.016],paw:.021,apart:.044,neck:[.070,1.15,.052],skull:[.060,.055,.056],muzzle:[.044,.027,.017],drop:.012,ear:{kind:'prick',l:.046,w:.042,at:[.032,.044,.0]},tail:{l:.17,r:.015,up:2.2,curl:.55},eye:[.026,.006,.044,.0115]},
 maltese:{L:.185,H:.190,chest:[.070,.078],waist:[.060,.066],hip:[.066,.072],fore:[.058,.066],hind:[.060,.048,.032],limb:[.024,.018],paw:.023,apart:.044,neck:[.080,1.10,.046],skull:[.058,.055,.056],muzzle:[.046,.028,.022],drop:.012,ear:{kind:'drop',l:.082,w:.052,at:[.046,.028,-.006]},tail:{l:.18,r:.013,up:2.0,curl:.55},eye:[.026,.004,.044,.0118]}};
// `grown` 0 (eight weeks) to 1: a puppy is small, short and round, with a big head on it.
const mix=(a,b,k)=>a+(b-a)*k;
export function buildOf(breed,grown=1){const b=BUILD[breed],k=Math.max(0,Math.min(1,grown)),small=breed==='golden'?.40:.52,s=mix(small,1,k),head=mix(breed==='golden'?1.42:1.30,1,k),n=(v,f=1)=>Array.isArray(v)?v.map(x=>x*s*f):v*s*f;
 const legs=mix(.92,1,k),low=b.H*s*(legs-1);
 return {s,grown:k,L:n(b.L,mix(.84,1,k)),H:b.H*s+low,chest:n(b.chest,mix(1.10,1,k)),waist:n(b.waist,mix(1.22,1,k)),hip:n(b.hip,mix(1.08,1,k)),fore:n(b.fore,legs),hind:n(b.hind,legs),limb:n(b.limb,mix(1.22,1,k)),paw:n(b.paw,mix(1.22,1,k)),apart:n(b.apart),
  neck:[n(b.neck[0],mix(.82,1,k)),b.neck[1],n(b.neck[2],mix(1.12,1,k))],skull:n(b.skull,head),muzzle:[n(b.muzzle[0],head*mix(.66,1,k)),n(b.muzzle[1],head),n(b.muzzle[2],head*mix(1.12,1,k))],drop:n(b.drop,head),
  ear:{...b.ear,l:n(b.ear.l,head*mix(.86,1,k)),w:n(b.ear.w,head*mix(.9,1,k)),at:n(b.ear.at,head)},tail:{...b.tail,l:n(b.tail.l,mix(.74,1,k)),r:n(b.tail.r)},eye:[...n(b.eye.slice(0,3),head),n(b.eye[3],head*mix(1.16,1,k))],head};}
