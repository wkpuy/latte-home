// The five who live behind her, on the far side of the lane, in houses open towards us like her own. Numbers only, in metres.
// Every house is laid out alike and furnished differently, so a place in one is the same place in all: `x` from the
// middle of the house, `z` from the middle of its floor, front door and garden gate one behind the other on the left.
export const HOOD={z:-16.4,deep:2,half:2.35,gap:5.25,door:-1.4,fence:3.98};
export const HOMES=[
 {id:'yaifai',name:'ยายฝ้าย',icon:'🐱',x:-5.5,own:'หัดถักไหมพรม',emoji:'🧶'},
 {id:'phukan',name:'พี่พู่กัน',icon:'🐩',x:-.25,own:'ระบายสีด้วยกัน',emoji:'🎨'},
 {id:'keng',name:'น้องเก่ง',icon:'🐶',x:5,own:'เล่นรถไฟด้วยกัน',emoji:'🚂'},
 {id:'rin',name:'พี่ริน',icon:'🐰',x:10.25,own:'ร้องเพลงกับเปียโน',emoji:'🎹'},
 {id:'don',name:'ลุงดอน',icon:'🐻',x:15.5,own:'ปลูกกระบองเพชร',emoji:'🌵'}];
export const homeOf=id=>HOMES.find(h=>h.id===id);
// Where one stands or sits, within a house: hers first, then whoever lives there.
export const PLACES={
 step:{her:[-1.4,2.62],them:[-1.4,1.28]},hello:{her:[-.80,.72],them:[.14,.46]},look:{her:[-.35,.42],them:[.55,.42]},
 sit:{her:[-.18,-.62],them:[.76,-.62]},own:{her:[.62,.26],them:[1.66,.26]},bye:{her:[-.80,.72],them:[.14,.46]}};
// What they do when nobody is there, and where
export const HAUNTS={sleep:[-1.04,-.75],sit:[.28,-.62],own:[1.16,.26],kitchen:[1.55,-.86],stand:[-.35,.42],garden:[.55,2.86],door:[-1.4,1.28]};
export const SEATS={her:-.16,them:.72,alone:.28,z:-1.24};
export const inHome=(h,[x,z])=>({x:h.x+x,z:HOOD.z+z});
const at=(h,a,b,c,d)=>[h.x+a,h.x+b,HOOD.z+c,HOOD.z+d];
// [x0,x1,z0,z1] of what cannot be walked through
export const HOOD_BLOCKS=[...HOMES.flatMap(h=>{const w=HOOD.half,d=HOOD.deep,l=HOOD.door-.47,r=HOOD.door+.47,f=HOOD.fence;return [
 at(h,-w,w,-d-.1,-d),at(h,-w-.05,-w+.05,-d,d),at(h,w-.05,w+.05,-d,d),at(h,-w,l,d-.05,d+.05),at(h,r,w,d-.05,d+.05),
 at(h,-2.62,l,f-.05,f+.05),at(h,r,2.62,f-.05,f+.05),at(h,2.58,2.67,d,f),
 at(h,-2.3,-1.34,-1.95,-.16),at(h,-.74,1.3,-1.8,-.92),at(h,1.42,2.3,-1.98,-1.28),at(h,.42,1.86,.66,1.52),at(h,1.45,2.2,2.6,3.5)];}),
 at(HOMES[0],-2.67,-2.58,HOOD.deep,HOOD.fence)];
export const HOOD_GROUND=[[HOMES[0].x-2.7,HOMES[4].x+2.7,HOOD.z+HOOD.deep-.1,-12.2],...HOMES.map(h=>[h.x-HOOD.half,h.x+HOOD.half,HOOD.z-HOOD.deep+.23,HOOD.z+HOOD.deep+.3])];
export const homeAt=p=>HOMES.find(h=>Math.abs(p.x-h.x)<HOOD.half&&Math.abs(p.z-HOOD.z)<HOOD.deep);
// House and garden together
export const plotAt=p=>HOMES.find(h=>Math.abs(p.x-h.x)<HOOD.gap/2&&p.z>HOOD.z-HOOD.deep-.1&&p.z<HOOD.z+HOOD.fence+.1);
