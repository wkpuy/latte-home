import {MART,SPA,CARE,BISTRO,FOOD,WEAR,CINEMA,MUSIC,KARAOKE,PET_ROW} from './house-layout.js?v=look42';
// The shops stand in two rows with their backs to the plaza. When the camera follows somebody from behind one of those
// back walls and is not yet above it, the shop in between steps aside until the view is free again.
const TOP=2.75;
export const ROWS=[{name:'CareRooms',...pick(CARE)},{name:'Bistro',...pick(BISTRO)},{name:'Cinema',...pick(CINEMA)},{name:'Music',...pick(MUSIC)},{name:'Karaoke',...pick(KARAOKE)},{name:'Mart',...pick(MART)},{name:'Spa',...pick(SPA)},...PET_ROW.map(r=>({name:'pets-'+r.id,...pick(r)})),...FOOD.rooms.map(r=>({room:r.id,x0:r.x-1.92,x1:r.x+1.92,z0:FOOD.z0})),...WEAR.rooms.map(r=>({room:r.id,...pick(r)}))];
function pick({x0,x1,z0}){return {x0,x1,z0};}
export function inTheWay({x0,x1,z0},target,eye){if(target.z>=z0-.05||eye.z<=z0)return false;const k=(z0-target.z)/(eye.z-target.z),x=target.x+(eye.x-target.x)*k,y=target.y+(eye.y-target.y)*k,side=.9+1.2*k;return y<TOP+.35&&x>x0-side&&x<x1+side;}
export function setupClearView(world,rooms){const rows=ROWS.map(r=>({...r,g:r.name?world.getObjectByName(r.name):rooms[r.room].g})).filter(r=>r.g);return (target,eye)=>{const afar=eye.distanceTo(target)>16;for(const r of rows)r.g.visible=afar||!inTheWay(r,target,eye);};}
