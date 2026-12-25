// Things wear out by being used. One of them at a time, never two days running, and always something she can do without
// until the repairer has been: with the stove gone there is the fridge, and the other way round.
export const BREAKS={
 fridge:{name:'ตู้เย็น',says:'แย่แล้ว ตู้เย็นไม่เย็น น้ำหยดเต็มเลย',odds:.05,uses:['fridge'],fixture:true},
 counter:{name:'เตา',says:'อ้าว เตามีควันแล้วก็ดับไปเลย',odds:.05,uses:['counter'],fixture:true},
 toilet:{name:'ชักโครก',says:'ว้าย! ชักโครกน้ำล้น',odds:.08,uses:['toilet'],fixture:true},
 sink:{name:'ก๊อกอ่างล้างหน้า',says:'ก๊อกพัง! น้ำพุ่งใหญ่เลย',odds:.05,uses:['sink'],fixture:true},
 shower:{name:'ฝักบัว',says:'ฝักบัวรั่ว น้ำไหลไม่หยุดเลย',odds:.05,uses:['shower'],fixture:true},
 washer:{name:'เครื่องซักผ้า',says:'เครื่องซักผ้าสั่น ฟองล้นออกมาหมดเลย',odds:.10,uses:['home-laundry'],spot:'washer'},
 treadmill:{name:'ลู่วิ่ง',says:'ลู่วิ่งช็อต! มีประกายไฟด้วย',odds:.08,uses:['move-run'],spot:'treadmill'}};
// The repairer comes between seven in the morning and ten at night. She rings by herself when nobody has for an hour.
export const OPEN=[420,1320],RINGS_AFTER=60,REMINDS_EVERY=22;
const whole=n=>Number.isFinite(n)?Math.max(0,Math.min(1e9,n)):0;
export const initialRepair=()=>({broken:'',since:0,called:false,mended:0,fire:0});
export function restoreRepair(v){const r=initialRepair();if(!v||typeof v!=='object')return r;r.mended=Math.floor(whole(v.mended));r.fire=Math.floor(whole(v.fire));if(typeof v.broken==='string'&&Object.hasOwn(BREAKS,v.broken)){r.broken=v.broken;r.since=whole(v.since);r.called=v.called===true;}return r;}
const now=s=>s.day*1440+s.minute;
// What a task needs in working order, if anything. Fetching a dish that is ready needs no stove.
export function needs(task){if(!task||task.pickupOnly)return '';return Object.keys(BREAKS).find(k=>BREAKS[k].uses.includes(task.id))??'';}
export const isBroken=(s,id)=>!!id&&s.home.repair.broken===id;
export function breakDown(s,id){const r=s.home.repair;if(!BREAKS[id]||r.broken)return false;r.broken=id;r.since=now(s);r.called=false;return true;}
// Did it give up the ghost just now, after what was done with it?
export function wearsOut(s,task,random=Math.random){const id=needs(task),r=s.home.repair;if(!id||r.broken||r.mended>=s.day-1&&r.mended>0)return '';return random()<BREAKS[id].odds?id:'';}
export function ring(s){const r=s.home.repair;if(!r.broken||r.called)return false;r.called=true;return true;}
export const comes=s=>s.home.repair.called&&s.minute>=OPEN[0]&&s.minute<OPEN[1];
export const waited=s=>Math.max(0,now(s)-s.home.repair.since);
export function mend(s){const r=s.home.repair;if(!r.broken)return '';const was=r.broken;r.broken='';r.called=false;r.mended=s.day;return was;}
// A pan catches fire: rarely, less so the better she cooks, at most every third day, and never when she is hungry to the bone.
export function catchesFire(s,random=Math.random){const r=s.home.repair;if(s.food<25||r.broken||r.fire&&s.day-r.fire<3)return false;return random()<.09*(.45+.55*Math.exp(-(s.daily.cookingXP/3)/14));}
export function burnt(s){s.home.repair.fire=s.day;if(s.home.provisions>0)s.home.provisions--;return true;}
