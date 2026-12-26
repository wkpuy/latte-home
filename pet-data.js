// The fourth row of the town, for those with four legs: where puppies wait for a home, where their things are to be had,
// and where they are looked after. Numbers only, in metres.
const Z0=43.3,Z1=47.7,FRONT=50.1,at=x0=>(x,z)=>({x:+(x0+x).toFixed(3),z:+(Z0+z).toFixed(3)}),P=-27.45,G=-20.45,C=-10.8,p=at(P),g=at(G),c=at(C),row=(id,name,x,half,more)=>({id,name,x0:x-half,x1:x+half,z0:Z0,z1:Z1,front:FRONT,x,z:(Z0+Z1)/2,...more});
export const PUPPIES=row('puppies','บ้านลูกหมาหางกระดิก',P,3.55,{anchor:p(0,2.45),look:p(0,0),half:3.55});
export const PETSHOP=row('petshop','ตูบช็อป ของใช้สี่ขา',G,3.05,{anchor:g(-.35,2.35),look:g(-.35,0),half:3.05});
export const VET=row('vet','คลินิกสี่ขาหมอใบเฟิร์น',C,4,{anchor:c(-2.95,1.95),look:c(-2.3,1.5),half:4});
export const PET_ROW=[PUPPIES,PETSHOP,VET];
// The pens, one for each breed: in the numbers of the shop, the middle of each and half its width and depth.
export const PENS=[-2.78,-1.39,0,1.39,2.78].map(x=>({x,z:.86,w:.64,d:.66}));
// In the clinic: where the dog stands, how high, where whoever works on it stands, and where she waits beside it.
export const TABLES={
 check:{dog:[-2.2,1.35],y:.52,staff:[-2.15,.62],her:c(-3.05,1.62),look:c(-2.2,1.35)},
 nails:{dog:[-2.2,1.35],y:.52,staff:[-2.15,.62],her:c(-3.05,1.62),look:c(-2.2,1.35)},
 bath:{dog:[.45,1.35],y:.40,staff:[.45,.55],her:c(-.55,1.62),look:c(.45,1.35)},
 trim:{dog:[2.45,1.35],y:.56,staff:[2.5,.62],her:c(1.6,1.62),look:c(2.45,1.35)}};
export const PET_GROUND=[...PET_ROW.map(r=>[r.x0,r.x1,r.z0+.23,FRONT]),[PUPPIES.x0,VET.x1,Z1-.4,FRONT]];
export const PET_THINGS=[
 ...PET_ROW.flatMap(r=>[[r.x0-.05,r.x1+.05,Z0-.1,Z0],[r.x0-.05,r.x0+.05,Z0,Z0+3.9],[r.x1-.05,r.x1+.05,Z0,Z0+3.9]]),
 ...[[-3.5,3.5,.1,1.56],[2.35,3.4,2.75,3.25]].map(([a,b,e,f])=>[a+P,b+P,e+Z0,f+Z0]),
 ...[[-3,3,.1,.62],[-2.95,-1.55,.62,1.75],[1.5,2.55,2.35,2.85],[-.75,.75,1.05,1.75]].map(([a,b,e,f])=>[a+G,b+G,e+Z0,f+Z0]),
 ...[[-3.9,3.9,.05,.35],[-2.75,-1.65,1.05,1.65],[-.05,.95,1.0,1.7],[1.95,2.95,1.05,1.65],[-3.85,-3.3,2.6,3.7]].map(([a,b,e,f])=>[a+C,b+C,e+Z0,f+Z0])];
