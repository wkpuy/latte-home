// Her picture book: which moments are worth a picture, and how many are kept.
export const ALBUM_KEY='latte-little-album-v1',KEEP=36,A_DAY=4,REST=3;
const HEAD='data:image/jpeg;base64,',LARGEST=140000,DATE=/^\d{4}-\d\d-\d\d$/;
// [what she is doing, seconds into it, what is written under it, where from (x is to her left, z is before her), where to, fixed directions?]
// `world` pictures are taken from the same side of the house whichever way she happens to face.
export const MOMENTS=[
 {id:'pet-home',after:8,text:'รับน้องหมามาอยู่ด้วยกัน',from:[1.5,.95,2.3],to:[0,.38,.35]},
 {id:'pet-love',after:9.5,text:'เกาพุงน้องหมา',from:[1.7,1.0,2.1],to:[0,.36,.4]},
 {id:'pet-ball',after:4,text:'โยนบอลให้น้องหมา',from:[1.2,1.2,3.4],to:[.1,.45,.6]},
 {id:'pet-walk',after:12,text:'พาน้องหมาเดินเล่น',from:[-1.6,1.1,3.0],to:[.1,.42,.4]},
 {id:'company-sofa',after:20,text:'นั่งดื่มโกโก้กับ{friend}',from:[.75,1.45,3.7],to:[.43,.76,0],world:true},
 {id:'company-corner',after:7,text:'{friend}มาดูบ้านเรา',from:[2.5,1.6,2.9],to:[.15,.66,.2],world:true},
 {id:'festive-tree',after:5,text:'ต้นคริสต์มาสของเรา',from:[2.3,1.5,3.1],to:[.35,.72,-.1],world:true},
 {id:'festive-gift',after:8,text:'ได้ของขวัญคริสต์มาส',from:[.6,1.15,2.8],to:[0,.5,0]},
 {id:'festive-sparkler',after:7,text:'คืนปีใหม่ เล่นไฟเย็น',from:[.7,1.1,3],to:[0,.62,0]},
 {id:'festive-birthday',after:22.5,text:'วันเกิดของลาเต้ อธิษฐานก่อนเป่าเทียน',from:[.35,1.15,3.7],to:[0,.62,.5],world:true},
 {id:'stay-film',after:20,text:'{friend}มานอนค้าง ดูหนังด้วยกัน',from:[-.6,1.5,3.2],to:[.45,.55,-.4],world:true},
 {id:'festive-splash',after:8.6,text:'สงกรานต์ปีนี้เปียกทั้งตัว',from:[.1,1.5,2.75],to:[0,.6,.15]},
 {id:'swim',after:33,text:'ลอยน้ำในห่วงยาง',from:[2.1,1.7,2.4],to:[0,.12,0],world:true},
 {id:'sunbathe',after:14,text:'นอนอาบแดดริมสระ',from:[1.5,1.5,2.7],to:[.1,.45,0],world:true},
 {id:'mishap-drop',after:1.5,text:'จานหล่นแตก ตกใจหมดเลย',from:[1.2,1.25,2.9],to:[0,.5,.2]},
 {id:'fire-spray',after:3.2,text:'ไฟลุกในกระทะ แต่ดับได้เองเลย',from:[1.5,1.5,2.7],to:[.2,.55,.6]},
 {id:'music-drums',after:14,text:'มือกลองประจำวง',from:[1.5,1.5,3.6],to:[.1,.45,.4],world:true},
 {id:'music-guitar',after:12,text:'เล่นกีตาร์ที่ห้องซ้อม',from:[.7,1.1,3.0],to:[0,.5,0]},
 {id:'music-violin',after:12,text:'สีไวโอลินครั้งนี้เพราะนะ',from:[1.2,1.1,2.8],to:[0,.5,.1]},
 {id:'music-piano',after:14,text:'เล่นเปียโนให้ครูโน้ตฟัง',from:[-1.7,1.5,3.5],to:[0,.4,.4],world:true},
 {id:'karaoke-sing',after:14,text:'ร้องคาราโอเกะ',from:[.7,1.0,3.7],to:[.1,.75,0],world:true},
 {id:'cinema-film',after:24,text:'ดูหนังที่ลาเต้รามา',from:[1.6,1.5,3.2],to:[-.5,.5,0],world:true},
 {id:'ski-snowman',after:39,text:'ปั้นตุ๊กตาหิมะตัวใหญ่',from:[1.2,1.2,4.0],to:[-.45,.65,0],world:true},
 {id:'ski-photo',after:10.8,text:'ถ่ายกับป้ายภูหิมะขนปุย',from:[.1,1.0,3.2],to:[-.5,.62,0],world:true},
 {id:'ski-angel',after:21.5,text:'นางฟ้าหิมะของหนู',from:[.8,2.0,3.2],to:[0,.35,-.6],world:true},
 {id:'ski-eat',after:14,text:'โกโก้ร้อน ๆ กลางหิมะ',from:[-1.0,1.2,2.9],to:[.15,.45,.2],world:true},
 {id:'camp-pitch',after:31.2,text:'กางเต็นท์เองสำเร็จ',from:[1.9,1.3,3.9],to:[0,.7,-.7],world:true},
 {id:'camp-fire',after:9,text:'ย่างมาร์ชเมลโลว์ที่กองไฟ',from:[1.5,.85,2.7],to:[0,.45,.4],world:true},
 {id:'camp-stars',after:27,text:'นอนดูดาวบนดอย',from:[1.3,1.3,3.3],to:[0,1.0,-1.6],world:true},
 {id:'camp-mist',after:26,text:'ทะเลหมอกยามเช้าที่ดอยหมอกนุ่ม',from:[1.0,1.1,3.1],to:[-.1,.6,-1.2],world:true},
 {id:'camp-photo',after:10.8,text:'ถ่ายกับป้ายดอยหมอกนุ่ม',from:[.1,1.0,3.2],to:[-.5,.62,0],world:true},
 {id:'camp-hammock',after:15,text:'แกว่งเปลใต้ต้นสน',from:[1.1,1.0,3.2],to:[0,.5,0],world:true},
 {id:'camp-eat',after:12,text:'ของกินร้อน ๆ ฝีมือลุงดอย',from:[-1.0,1.2,2.9],to:[.15,.45,.2],world:true},
 {id:'camp-flowers',after:11.6,text:'ในทุ่งดอกคอสมอส',from:[1.0,.9,2.7],to:[-.3,.5,.2],world:true},
 {id:'bbq-cook',after:30,text:'ปิ้งบาร์บีคิวเองที่ลานส่วนกลาง',from:[.7,1.6,4.3],to:[.4,.55,.4],world:true},
 {id:'bbq-eat',after:39,text:'ชนแก้วกับเพื่อน ๆ ที่ลานปิ้งย่าง',from:[.0,1.5,4.7],to:[.4,.35,.2],world:true},
 {id:'mart-eat',after:12,text:'นั่งกินของร้อนริมหน้าต่างร้านสะดวกซื้อ',from:[.7,.9,3.1],to:[.1,.38,.1],world:true},
 {id:'spa-massage',after:9,text:'นวดแผนไทยครั้งแรก สบายจนหลับ',from:[-.7,1.3,3.4],to:[.1,.35,0],world:true},
 {id:'spa-sauna',after:28,text:'ราดน้ำบนหินร้อน แก้มแดงแจ๋',from:[-.3,.9,3.5],to:[.2,.36,0],world:true},
 {id:'spa-ice',after:20,text:'แช่น้ำแข็งจนครบสิบ',from:[-.5,1.6,3.6],to:[.2,.5,0],world:true},
 {id:'orchard-orange',after:3.6,text:'เก็บส้มจากต้นที่บ้านสวน',from:[.7,1.0,3.2],to:[.3,.62,.2],world:true},
 {id:'orchard-durian',after:39,text:'กินทุเรียนใต้ต้นที่บ้านสวน',from:[1.2,.95,2.9],to:[.1,.6,0],world:true},
 {id:'orchard-fall',after:18,text:'แช่เท้าเล่นน้ำตก',from:[.6,1.0,3.3],to:[-.7,.6,-.3],world:true},
 {id:'orchard-milk',after:20,text:'รีดนมวัวเองครั้งแรก',from:[-.9,.9,3.0],to:[.4,.5,.1],world:true},
 {id:'orchard-pigs',after:25,text:'เกาพุงให้แม่หมู',from:[-1.0,1.0,2.9],to:[.5,.4,-.1],world:true},
 {id:'orchard-treat',after:14,text:'ไอศกรีมนมสดจากแม่วัวที่บ้านสวน',from:[-.7,.95,3.0],to:[0,.6,0],world:true},
 {id:'fair-snack',after:14,text:'เดินกินของอร่อยที่ตลาดนัด',from:[1.0,1.2,2.9],to:[0,.6,0]},
 {id:'fair-noodle',after:19,text:'นั่งกินริมถนนที่ตลาดนัด',from:[1.5,1.2,3.0],to:[0,.5,.2],world:true},
 {id:'fair-wheel',after:28,text:'บนชิงช้าสวรรค์',from:[1.0,.9,3.4],to:[0,.5,0],world:true},
 {id:'fair-carousel',after:20,text:'ขี่ม้าหมุน',from:[1.6,1.1,2.6],to:[0,.45,0]},
 {id:'fair-bumper',after:18,text:'ขับรถบัมป์',from:[1.1,1.6,2.9],to:[0,.4,0]},
 {id:'fair-shoot',after:29.5,text:'ได้ตุ๊กตาจากซุ้มยิงปืน',from:[.7,1.1,2.7],to:[0,.6,0]},
 {id:'fair-krathong',after:20,text:'ลอยกระทง ขอพรใต้พระจันทร์เต็มดวง',from:[1.5,1.0,3.3],to:[0,.55,.1],world:true},
 {id:'fair-pond',after:14,text:'ให้อาหารปลาที่สระบัว',from:[1.8,1.2,3.2],to:[0,.45,.3],world:true},
 {id:'fair-moon',after:8.4,text:'ถ่ายรูปบนพระจันทร์',from:[.2,1.3,3.9],to:[0,.7,0],world:true},
 {id:'sea-swim',after:19,text:'เล่นน้ำทะเลในห่วงยาง',from:[1.9,1.5,2.9],to:[0,.5,0]},
 {id:'sea-castle',after:33.6,text:'ปราสาททรายของลาเต้',from:[1.2,1.3,3.1],to:[0,.4,.4],world:true},
 {id:'sea-shell',after:31.5,text:'เปลือกหอยที่เก็บได้',from:[.4,1.05,2.4],to:[0,.6,.1]},
 {id:'sea-kite',after:15,text:'เล่นว่าวริมทะเล',from:[-2.4,1.0,2.7],to:[.7,1.3,-.8],world:true},
 {id:'sea-sit',after:14,text:'นั่งดูทะเล',from:[-1.7,1.15,2.6],to:[.2,.6,-1.2],world:true},
 {id:'sea-eat',after:9,text:'ของอร่อยร้านป้าคลื่น',from:[-1.2,1.4,2.9],to:[.45,.6,0],world:true},
 {id:'ride',after:5,text:'นั่งรถชมวิว',from:[2.6,2.2,3.6],to:[0,.5,0]},
 {id:'park-tennis',after:20,text:'ตีเทนนิสที่สวน',from:[1.9,1.5,2.9],to:[.4,.5,0]},
 {id:'park-badminton',after:20,text:'ตีแบดที่สวน',from:[1.9,1.5,2.9],to:[.4,.6,0]},
 {id:'park-football',after:30,text:'เตะบอลกับเพื่อนบ้าน',from:[2.2,2.1,4.2],to:[0,.4,0],world:true},
 {id:'park-running',after:14,text:'วิ่งรอบสนาม',from:[1.4,1.0,3.0],to:[0,.5,0]},
 {id:'catch-celebrate',after:1.6,text:'ตกปลาได้แล้ว!',from:[.6,1.05,2.9],to:[0,.66,0]},
 {id:'hobby-stargaze',after:12,text:'นั่งดูดาวด้วยกัน',from:[1.1,.9,2.7],to:[0,.62,0]},
 {id:'hobby-sunbathe',after:12,text:'นั่งรับแดดเช้า',from:[1,1,2.8],to:[0,.5,0]},
 {id:'eat-out',after:14,text:'ไปกินข้าวที่เลอ ลาเต้ บิสโทร',from:[.7,1.55,3.2],to:[.1,.45,.3]},
 {id:'eat-icecream',after:15,text:'กินไอศกรีมปุยเมฆ',from:[1.3,1.5,3.1],to:[.45,.5,.2]},
 {id:'eat-burger',after:15,text:'กินเบอร์เกอร์ที่ตูบเบอร์เกอร์',from:[1.3,1.5,3.1],to:[.45,.5,.2]},
 {id:'eat-grill',after:17,text:'ปิ้งย่างร้านลุงหมี',from:[1.3,1.55,3.2],to:[.45,.5,.2]},
 {id:'eat-shabu',after:17,text:'กินชาบูหม้ออุ่น',from:[1.3,1.55,3.2],to:[.45,.5,.2]},
 {id:'put-away',after:3.4,text:'ได้ของใหม่จากร้านในเมือง',from:[1.0,1.3,2.8],to:[0,.6,0]},
 {id:'care-doctor',after:4,text:'ไปหาหมอมะลิ',from:[1.6,1.3,3.1],to:[.2,.45,0]},
 {id:'care-dentist',after:10,text:'ไปหาหมอฟันข้าวปั้น',from:[1.5,1.5,2.9],to:[.2,.45,0]},
 {id:'care-salon',after:8,text:'ตัดขนที่ร้านฟูฟู',from:[1.2,1.2,3.1],to:[.15,.5,0]},
 {id:'move-hula',after:5,text:'หมุนฮูลาฮูปได้ตั้งนาน',from:[.6,1.1,3],to:[0,.6,0]},
 {id:'bike',after:9,text:'ปั่นจักรยานรับลม',from:[2.0,1.1,2.2],to:[0,.45,.1]},
 {id:'move-ball',after:5.02,text:'เล่นบอลในสวน',from:[.6,1.1,3],to:[0,.6,0]}
];
export const localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
// The rare ones always; an everyday one only when there has not been one like it lately.
export function wanted(album,id,day){
 const m=MOMENTS.find(m=>m.id===id);if(!m)return null;const today=album.filter(p=>p.day===day);const rare=/^(company|festive|stay)-|^fair-krathong$/.test(id);if(!rare&&today.length>=A_DAY||today.some(p=>p.ref===id))return null;
 return rare||!album.some(p=>p.ref===id&&day-p.day>=0&&day-p.day<REST)?m:null;
}
export const caption=(m,friend='')=>m.text.replace('{friend}',friend||'เพื่อน');
export function addPicture(album,p){album.push(p);while(album.length>KEEP)album.shift();return album;}
export function restoreAlbum(text){
 let v;try{v=JSON.parse(text);}catch{return [];}if(!Array.isArray(v))return [];
 return v.filter(p=>p&&typeof p.image==='string'&&p.image.startsWith(HEAD)&&p.image.length<LARGEST&&/^[A-Za-z0-9+/=]+$/.test(p.image.slice(HEAD.length))&&typeof p.text==='string'&&MOMENTS.some(m=>m.id===p.ref)&&Number.isFinite(p.day)&&DATE.test(p.date)).map(({image,text,ref,day,date})=>({image,text:text.slice(0,80),ref,day,date})).slice(-KEEP);
}
// Room in the browser is shared with the game itself, so the oldest go first until it fits.
export function saveAlbum(album,store){while(true){try{store.setItem(ALBUM_KEY,JSON.stringify(album));return true;}catch{if(!album.length)return false;album.splice(0,Math.max(1,Math.ceil(album.length/6)));}}}
