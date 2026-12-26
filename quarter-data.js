import {nearestU} from './road-data.js?v=look43';
// Across the road from the shops: a lane with a shop that never closes and a house to feel well in, and before it a green where
// anybody may light a fire and ask friends to supper. Numbers only, in metres.
export const QUARTER={x0:-3,x1:17.8,z0:24,z1:41,name:'ย่านสบายใจ',centre:{x:7.2,z:31.4}};
export const inQuarter=p=>p.x>QUARTER.x0-.1&&p.x<QUARTER.x1+.6&&p.z>QUARTER.z0-.2&&p.z<QUARTER.z1+.5;
// Where one crosses over, and how far round the road that is: whoever drives gives way there.
export const CROSS={x0:-7.45,x1:-2.85,z0:25.9,z1:27.1,u:nearestU({x:-4.6,z:26.5})};
export const nearCross=p=>p.x>CROSS.x0-.9&&p.x<CROSS.x1+.7&&p.z>CROSS.z0-.3&&p.z<CROSS.z1+.3;
export const LANE={x0:-3,x1:17.8,z0:28.6,z1:30.6};
export const MART={id:'mart',name:'แวะแป๊บ 24 ชม.',x0:-1,x1:5.2,z0:24,z1:28.3,front:30.6,x:2.1,z:26.1};
export const SPA={id:'spa',name:'สบายตัว เวลเนส',x0:6,x1:17.6,z0:24,z1:28.3,front:30.6,x:11.8,z:26.1,rooms:[
 {id:'move',name:'ห้องโยคะกับพิลาทิส',x0:6,x1:9.7},{id:'massage',name:'นวดแผนไทย',x0:9.7,x1:12.1},{id:'sauna',name:'ซาวน่าไม้สน',x0:12.1,x1:14.5},{id:'ice',name:'ไอซ์บาธ',x0:14.5,x1:17.6}]};
// inside the shop: where one pays, where one sits by the window, the cold cupboards and the box of ices
export const COUNTER={x:3.95,z:25.45,w:2.0,d:.56,top:.66},FRIDGE={x0:-.95,x1:2.30,z:24.34},SHELF={x:.70,z:25.88,w:2.2,d:.40,top:.70},BAR={x:.30,z:27.50,w:2.0,d:.34,top:.68,seats:[-.12,.76],stool:.40,sit:-.44},CHEST={x:4.55,z:27.15,w:.92,d:.54,top:.56};
export const MART_SPOTS={till:{anchor:{x:3.95,z:26.06},look:{x:3.95,z:24}},bar:{anchor:{x:BAR.seats[0],z:26.52},look:{x:BAR.seats[0],z:30}},fridge:{anchor:{x:1.35,z:24.98},look:{x:1.35,z:23}},shelf:{anchor:{x:1.20,z:25.26},look:{x:1.20,z:29}},chest:{anchor:{x:4.55,z:26.55},look:{x:4.55,z:29}}};
// and in the house of wellness
export const MATS=[[6.75,26.10],[7.95,26.10]],REFORMER={x:9.08,z:25.75,w:.62,l:2.3,y:.30},MATTRESS={x:10.90,z:25.70,w:1.16,l:1.9,y:.15},HOT={bench:{x:12.86,z:24.52,w:1.16,d:.62,y:.36},stove:{x:13.86,z:24.60}},TUB={x:15.55,z:25.45,r:.64,h:.50},CUBICLE={x:17.02,z:24.52,w:.96,d:.90};
export const SPA_SPOTS={yoga:{anchor:{x:MATS[0][0],z:MATS[0][1]},look:{x:MATS[0][0],z:30}},pilates:{anchor:{x:8.42,z:26.35},look:{x:9.1,z:26.35}},massage:{anchor:{x:10.90,z:27.05},look:{x:10.90,z:24}},sauna:{anchor:{x:12.95,z:25.45},look:{x:12.95,z:24}},ice:{anchor:{x:15.55,z:26.55},look:{x:15.55,z:24}},change:{anchor:{x:17.02,z:25.42},look:{x:17.02,z:24}}};
// ---- the green with the grills. Hers is on the left; her table, long enough for four side by side, stands next to it.
export const LAWN={x0:-.4,x1:14.2,z0:30.5,z1:40.6,pad:[.9,13.5,32.0,38.6],name:'ลานปิ้งย่างส่วนกลาง'};
export const GRILL={x:2.95,z:34.10,w:1.9,d:.66,top:.52};
export const TABLE={x:6.95,z:34.75,w:3.5,d:.74,top:.65,seats:[-.42,.42,-1.26,1.26],bench:.36,sit:-.58};
export const OTHER={grill:{x:11.6,z:33.75,w:1.2,d:.66},table:{x:10.9,z:36.9,w:1.7,d:.70}};
export const COOLER={x:4.62,z:33.55};
export const LAWN_SPOTS={grill:{anchor:{x:GRILL.x,z:GRILL.z-.70},look:{x:GRILL.x,z:GRILL.z+2}},table:{anchor:{x:TABLE.x+TABLE.seats[0],z:TABLE.z+TABLE.sit-.62},look:{x:TABLE.x,z:TABLE.z+3}},cooler:{anchor:{x:COOLER.x-.05,z:COOLER.z-.55},look:{x:COOLER.x,z:COOLER.z+2}}};
// Where friends stand while it cooks: round the end of the grill, never between it and whoever is looking.
export const ROUND_FIRE=[{x:4.40,z:34.62},{x:1.62,z:34.35},{x:4.75,z:35.45}];
export const STEPS=TABLE.seats.map(x=>({x:TABLE.x+x,z:TABLE.z+TABLE.sit-.62}));
// ---- what one can walk on, and what stands in the way
export const QUARTER_GROUND=[[CROSS.x0-.75,CROSS.x1+.65,CROSS.z0,CROSS.z1],[-3,-1.35,25.9,30.6],[LANE.x0,LANE.x1,LANE.z0-.5,LANE.z1],[MART.x0,MART.x1,MART.z0+.23,LANE.z1],[SPA.x0,SPA.x1,SPA.z0+.23,LANE.z1],[LAWN.x0,LAWN.x1,LANE.z1-.2,LAWN.z1]];
const box=(o,w=o.w,d=o.d)=>[o.x-w/2,o.x+w/2,o.z-d/2,o.z+d/2];
const wall=(x,z1=.6)=>[x-.05,x+.05,24,28.3-z1];
export const QUARTER_THINGS=[
 [FRIDGE.x0-.1,FRIDGE.x1+.05,24,24.62],[COUNTER.x-1.02,5.2,24,COUNTER.z+.30],box(SHELF),box(BAR),...BAR.seats.map(x=>[x-.15,x+.15,BAR.z+BAR.sit-.14,BAR.z]),box(CHEST),
 [6.0,9.7,24,24.16],box({x:7.35,z:24.75,w:.3,d:.3}),box({x:REFORMER.x,z:REFORMER.z,w:REFORMER.w,d:REFORMER.l}),box({x:MATTRESS.x,z:MATTRESS.z,w:MATTRESS.w,d:MATTRESS.l}),[12.1,14.5,24,24.86],box({x:HOT.stove.x,z:HOT.stove.z,w:.6,d:.7}),box({x:TUB.x,z:TUB.z,w:1.36,d:1.36}),[14.55,15.05,24,24.4],[CUBICLE.x-.53,CUBICLE.x-.43,24,25.0],[CUBICLE.x-.4,CUBICLE.x+.4,24,24.15],box({x:16.72,z:26.0,w:.3,d:.3}),
 [MART.x0,MART.x1,23.9,24],wall(MART.x0,.3),wall(MART.x1,.3),[SPA.x0,SPA.x1,23.9,24],wall(SPA.x0,.3),wall(SPA.x1,.3),...SPA.rooms.slice(1).map(r=>wall(r.x0,1.1)),
 box(GRILL),box({x:TABLE.x,z:TABLE.z-.20,w:TABLE.w,d:1.10}),box(OTHER.grill),box({x:OTHER.table.x,z:OTHER.table.z-.2,w:OTHER.table.w,d:1.15}),box({...COOLER,w:.56,d:.4}),
 ...[[.9,32.0],[4.95,32.0],[9.0,32.0],[13.3,32.0],[.9,38.4],[13.3,38.4]].map(([x,z])=>[x-.07,x+.07,z-.07,z+.07])];
export const QUARTER_PAVING=[[CROSS.x0,CROSS.x1,CROSS.z0,CROSS.z1],[-3,-1.35,25.9,30.6],[LANE.x0,LANE.x1,LANE.z0,LANE.z1]];
export const quarterRoom=p=>{if(!inQuarter(p))return '';if(p.x>MART.x0&&p.x<MART.x1&&p.z<MART.z1+.2)return MART.name;if(p.x>SPA.x0&&p.x<SPA.x1&&p.z<SPA.z1+.2)return SPA.rooms.find(r=>p.x<r.x1)?.name??SPA.name;return p.z>LANE.z1+.4?LAWN.name:QUARTER.name;};
