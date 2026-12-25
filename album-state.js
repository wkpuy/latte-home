// Her picture book: which moments are worth a picture, and how many are kept.
export const ALBUM_KEY='latte-little-album-v1',KEEP=36,A_DAY=4,REST=3;
const HEAD='data:image/jpeg;base64,',LARGEST=140000,DATE=/^\d{4}-\d\d-\d\d$/;
// [what she is doing, seconds into it, what is written under it, where from (x is to her left, z is before her), where to, fixed directions?]
// `world` pictures are taken from the same side of the house whichever way she happens to face.
export const MOMENTS=[
 {id:'company-sofa',after:20,text:'นั่งดื่มโกโก้กับ{friend}',from:[.75,1.45,3.7],to:[.43,.76,0],world:true},
 {id:'company-corner',after:7,text:'{friend}มาดูบ้านเรา',from:[2.5,1.6,2.9],to:[.15,.66,.2],world:true},
 {id:'festive-tree',after:5,text:'ต้นคริสต์มาสของเรา',from:[2.3,1.5,3.1],to:[.35,.72,-.1],world:true},
 {id:'festive-gift',after:8,text:'ได้ของขวัญคริสต์มาส',from:[.6,1.15,2.8],to:[0,.5,0]},
 {id:'festive-sparkler',after:7,text:'คืนปีใหม่ เล่นไฟเย็น',from:[.7,1.1,3],to:[0,.62,0]},
 {id:'festive-splash',after:8.6,text:'สงกรานต์ปีนี้เปียกทั้งตัว',from:[.1,1.5,2.75],to:[0,.6,.15]},
 {id:'swim',after:33,text:'ลอยน้ำในห่วงยาง',from:[2.1,1.7,2.4],to:[0,.12,0],world:true},
 {id:'sunbathe',after:14,text:'นอนอาบแดดริมสระ',from:[1.5,1.5,2.7],to:[.1,.45,0],world:true},
 {id:'mishap-drop',after:1.5,text:'จานหล่นแตก ตกใจหมดเลย',from:[1.2,1.25,2.9],to:[0,.5,.2]},
 {id:'fire-spray',after:3.2,text:'ไฟลุกในกระทะ แต่ดับได้เองเลย',from:[1.5,1.5,2.7],to:[.2,.55,.6]},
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
 const m=MOMENTS.find(m=>m.id===id);if(!m)return null;const today=album.filter(p=>p.day===day);const rare=/^(company|festive)-/.test(id);if(!rare&&today.length>=A_DAY||today.some(p=>p.ref===id))return null;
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
