import {SEA,SEA_STOP,COAST,atSea,seaWalkable,seaPath,seaLine} from './sea-data.js?v=look42';
import {CAMP,CAMP_STOP,atCamp,campWalkable,campPath,campLine} from './camp-data.js?v=look42';
import {SKI,SKI_STOP,atSki,skiWalkable,skiPath,skiLine} from './ski-data.js?v=look42';
import {ORCHARD,ORCHARD_STOP,atOrchard,orchardWalkable,orchardPath,orchardLine} from './orchard-data.js?v=look42';
import {FAIR,FAIR_STOP,atFair,fairWalkable,fairPath,fairLine} from './fair-data.js?v=look42';
// The places too far off to walk to. Each is a map of its own, with a road of its own along its near side, and only a taxi goes there.
export const FAR={
 sea:{id:'sea',middle:SEA,stop:SEA_STOP,name:SEA.name,walkable:seaWalkable,path:seaPath,line:seaLine,sight:'เห็นทะเลแล้ว! น้ำสีฟ้าเลย',words:{off:'ไปทะเลกัน!',going:'นั่งรถไปทะเล',near:'เห็นทะเลแล้ว!',back:'นั่งรถกลับจากทะเล',came:'นั่งแท็กซี่ไปเที่ยวทะเล',home:'นั่งแท็กซี่กลับจากทะเล',there:'ถึงทะเลแล้ว! ได้ยินเสียงคลื่นด้วย ♡'}},
 fair:{id:'fair',middle:FAIR,stop:FAIR_STOP,name:FAIR.name,walkable:fairWalkable,path:fairPath,line:fairLine,sight:'เห็นชิงช้าสวรรค์แล้ว! ไฟเต็มไปหมดเลย',words:{off:'ไปเที่ยวตลาดนัดกัน!',going:'นั่งรถไปตลาดนัดกลางคืน',near:'เห็นชิงช้าสวรรค์แล้ว!',back:'นั่งรถกลับจากตลาดนัด',came:'นั่งแท็กซี่ไปเที่ยวตลาดนัดกลางคืน',home:'นั่งแท็กซี่กลับจากตลาดนัด',there:'ถึงตลาดนัดแล้ว! หอมของกินจังเลย ♡'}},
 camp:{id:'camp',middle:CAMP,stop:CAMP_STOP,name:CAMP.name,walkable:campWalkable,path:campPath,line:campLine,sight:'ขึ้นดอยแล้ว! อากาศเย็นขึ้นเลย',words:{off:'ไปกางเต็นท์บนดอยกัน!',going:'นั่งรถขึ้นดอย',near:'ใกล้ถึงลานกางเต็นท์แล้ว!',back:'นั่งรถลงจากดอย',came:'นั่งแท็กซี่ขึ้นดอยไปกางเต็นท์',home:'นั่งแท็กซี่กลับจากดอย',there:'ถึงดอยหมอกนุ่มแล้ว! หอมกลิ่นต้นสนจัง ♡'}},
 orchard:{id:'orchard',middle:ORCHARD,stop:ORCHARD_STOP,name:ORCHARD.name,walkable:orchardWalkable,path:orchardPath,line:orchardLine,sight:'เห็นสวนส้มแล้ว! ส้มเต็มต้นเลย',words:{off:'ไปบ้านสวนกัน!',going:'นั่งรถไปบ้านสวน',near:'เห็นสวนส้มแล้ว!',back:'นั่งรถกลับจากบ้านสวน',came:'นั่งรถไปเที่ยวบ้านสวน',home:'นั่งรถกลับจากบ้านสวน',there:'ถึงบ้านสวนอิ่มใจแล้ว! ได้ยินเสียงวัวด้วย ♡'}},
 ski:{id:'ski',middle:SKI,stop:SKI_STOP,name:SKI.name,walkable:skiWalkable,path:skiPath,line:skiLine,sight:'หิมะเต็มภูเขาเลย! ขาวไปหมด',words:{off:'ไปเล่นหิมะกัน!',going:'นั่งรถไปสกีรีสอร์ท',near:'เห็นภูหิมะแล้ว!',back:'นั่งรถกลับจากภูหิมะ',came:'นั่งแท็กซี่ไปสกีรีสอร์ท',home:'นั่งแท็กซี่กลับจากสกีรีสอร์ท',there:'ถึงภูหิมะขนปุยแล้ว! หิมะนุ่มมากเลย ♡'}}};
// Which of them somebody is in, or '' for the village.
export const farAt=p=>atSea(p)?'sea':atFair(p)?'fair':atCamp(p)?'camp':atSki(p)?'ski':atOrchard(p)?'orchard':'';
export const isFar=id=>Object.hasOwn(FAR,id);
// The roads are alike: straight, from left to right, with the place on the left hand.
export const farRoadAt=(id,u,left=0)=>({x:FAR[id].middle.x+u,z:FAR[id].middle.z+COAST.z-left,yaw:Math.PI/2});
