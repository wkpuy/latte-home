// Two places for music, in the third row beside the picture house: a room to practise in, and a stage to sing on.
// Numbers only, in metres.
const M={x:-8.75,z0:33.4},K={x:-13.075,z0:33.4},at=o=>(x,z)=>({x:+(o.x+x).toFixed(3),z:+(o.z0+z).toFixed(3)}),m=at(M),k=at(K);
export const MUSIC={id:'music',name:'ห้องซ้อมโน้ตน้อย',x0:-10.9,x1:-6.6,z0:M.z0,z1:37.8,front:40.4,x:M.x,z:35.6,anchor:m(.1,3.45),look:m(0,0)};
export const KARAOKE={id:'karaoke',name:'คาราโอเกะร้องเพลิน',x0:-14.95,x1:-11.2,z0:K.z0,z1:37.8,front:40.4,x:K.x,z:35.6,anchor:k(-.15,1.74),look:k(-.15,4)};
// Where she stands to begin, where she plays (`y` is how high she sits), and which way she looks: always out to us.
export const PLACES_TO_PLAY={
 drums:{anchor:m(.02,.62),seat:{...m(-1.2,.42),y:.38,yaw:0},teacher:m(.10,1.36)},
 piano:{anchor:m(.02,.62),seat:{...m(1.12,.42),y:.38,yaw:0},teacher:m(-.12,1.36)},
 guitar:{anchor:m(-.95,2.62),yaw:.22,teacher:m(.42,1.85)},
 violin:{anchor:m(1.0,2.78),yaw:-.25,teacher:m(-.45,2.15)},
 sing:{anchor:m(0,2.12),yaw:0,teacher:m(1.05,2.35)}};
export const PIANO={x:1.12,z:.86},KIT={x:-1.2,z:.42},MIC=[0,2.60];
export const STAGE={y:.16,hers:{...k(-.30,.80)},theirs:{...k(.70,.84)},friend:k(.66,1.74),sofa:{way:k(-.72,2.12),at:{...k(-1.42,2.55),yaw:Math.PI/2}}};
export const MUSIC_GROUND=[[MUSIC.x0,MUSIC.x1,MUSIC.z0+.23,MUSIC.front],[KARAOKE.x0,KARAOKE.x1,KARAOKE.z0+.23,KARAOKE.front],[-16.7,MUSIC.x1,37.4,MUSIC.front]];
export const MUSIC_THINGS=[
 ...[[-2.2,2.2,-.1,0],[-2.2,-2.1,0,3.9],[2.1,2.2,0,3.9],[-1.95,-.46,.15,1.5],[.48,1.78,.15,2.05],[-2.1,-1.5,2.2,3.4],[1.62,2.1,2.5,3.1],[-.07,.07,2.53,2.67]].map(([a,b,c,d])=>[a+M.x,b+M.x,c+M.z0,d+M.z0]),
 ...[[-1.92,1.92,-.1,0],[-1.92,-1.82,0,3.9],[1.82,1.92,0,3.9],[-1.3,1.35,0,1.42],[-1.85,-1.1,1.95,3.55],[-1.0,-.46,2.45,3.05],[.95,1.85,2.1,3.5]].map(([a,b,c,d])=>[a+K.x,b+K.x,c+K.z0,d+K.z0])];
