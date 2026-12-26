import {SEA,SEA_STOP,COAST,atSea,seaWalkable,seaPath,seaLine} from './sea-data.js?v=look39';
import {FAIR,FAIR_STOP,atFair,fairWalkable,fairPath,fairLine} from './fair-data.js?v=look39';
// The places too far off to walk to. Each is a map of its own, with a road of its own along its near side, and only a taxi goes there.
export const FAR={
 sea:{id:'sea',middle:SEA,stop:SEA_STOP,name:SEA.name,walkable:seaWalkable,path:seaPath,line:seaLine,sight:'เห็นทะเลแล้ว! น้ำสีฟ้าเลย',words:{off:'ไปทะเลกัน!',going:'นั่งรถไปทะเล',near:'เห็นทะเลแล้ว!',back:'นั่งรถกลับจากทะเล',came:'นั่งแท็กซี่ไปเที่ยวทะเล',home:'นั่งแท็กซี่กลับจากทะเล',there:'ถึงทะเลแล้ว! ได้ยินเสียงคลื่นด้วย ♡'}},
 fair:{id:'fair',middle:FAIR,stop:FAIR_STOP,name:FAIR.name,walkable:fairWalkable,path:fairPath,line:fairLine,sight:'เห็นชิงช้าสวรรค์แล้ว! ไฟเต็มไปหมดเลย',words:{off:'ไปเที่ยวตลาดนัดกัน!',going:'นั่งรถไปตลาดนัดกลางคืน',near:'เห็นชิงช้าสวรรค์แล้ว!',back:'นั่งรถกลับจากตลาดนัด',came:'นั่งแท็กซี่ไปเที่ยวตลาดนัดกลางคืน',home:'นั่งแท็กซี่กลับจากตลาดนัด',there:'ถึงตลาดนัดแล้ว! หอมของกินจังเลย ♡'}}};
// Which of them somebody is in, or '' for the village.
export const farAt=p=>atSea(p)?'sea':atFair(p)?'fair':'';
export const isFar=id=>Object.hasOwn(FAR,id);
// The roads are alike: straight, from left to right, with the place on the left hand.
export const farRoadAt=(id,u,left=0)=>({x:FAR[id].middle.x+u,z:FAR[id].middle.z+COAST.z-left,yaw:Math.PI/2});
