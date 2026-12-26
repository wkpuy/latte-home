// Her birthday party: where it stands, who comes, and when each thing happens. Numbers only.
export const PARTY={x:-2.6,z:11.2},HER_PLACE={x:PARTY.x,z:PARTY.z-.80};
// `at` and `eye` from the middle of the table: where each stands and what they look towards; `from` where they come into sight
const guest=(id,x,z,side)=>({id,at:[x,z],eye:[x*.12,.55],from:[PARTY.x+side*6.4,PARTY.z-2.3+(z+1)*.8]});
export const GUESTS_AT=[guest('milo',-.92,-.86,-1),guest('poppy',.92,-.86,1),guest('yaifai',-1.72,-.98,-1),guest('don',1.72,-.98,1),guest('phukan',-2.05,-.08,-1),guest('rin',2.05,-.08,1),guest('keng',2.55,-1.0,1)];
export const TIMES={sing:7.5,wish:21,blow:24.6,eat:31},LASTS=49;
// She came to live here on this day, and there is a candle for every year since.
export const BORN=2026;
export const candlesFor=(date=new Date())=>Math.min(9,Math.max(1,date.getFullYear()-BORN));
// A tune of our own, in eight bars of four: steps above middle C and how long each is held, the first of every bar with its bass.
const LINE=[[4,1],[7,1],[9,2],0,[7,1],[4,1],[5,2],0,[2,1],[5,1],[7,2],0,[5,1],[2,1],[4,2],0,[4,1],[7,1],[12,2],0,[11,1],[9,1],[7,2],0,[9,1],[7,1],[5,1],[2,1],[0,3]],BASS=[-12,-7,-5,-12,-12,-3,-5,-12];
const hz=n=>261.63*2**(n/12);
export const TUNE={pace:2.4,length:32,at(n){const i=((n%32)+32)%32,note=LINE[i]||null;return [note?hz(note[0]):0,note?.[1]??0,i%4===0?hz(BASS[i/4]):0];}};
