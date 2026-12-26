import {OUTFITS,SLOTS} from './outfits.js?v=look42';
// What the three shops in town have on their rails and shelves. Nothing costs anything: it is chosen, carried home, and
// from then on it is hers. What is not listed here has been hers all along. A thing is named by where it is worn: 'hat:tiara'.
const each=(slot,ids)=>ids.map(id=>slot+':'+id);
export const GOODS={
 dresses:each('clothes',['princess','jacket','leather','blazer','boho','idol','lemon','rosegown','tweed','lavender','cherry','mermaid','yukata','qipao','pinafore']),
 cosy:each('clothes',['starpj','nightgown','berrypj','robe','knitset','bigtee','satinpj','bearset','waffle']),
 shoes:[...each('feet',['sneakers','hightops','boots','rainboots','maryjane','bunny','sandals','flats']),...each('hat',['bucket','cowboy','sunhat','tiara']),...each('face',['aviator','cateye','star','amber'])],
 // at the ski resort, far from town
 ski:[...each('clothes',['skisuit','puffer','nordic','duffle']),...each('hat',['pompom','earflap','snowbear']),...each('hands',['redmitts','furmitts','mintmitts']),...each('feet',['snowboots']),...each('face',['goggles'])]
};
const ALL=new Set(Object.values(GOODS).flat());
export const isGood=key=>ALL.has(key);
export const owns=(s,key)=>!ALL.has(key)||s.owned.includes(key);
export const ownsIt=(s,slot,id)=>owns(s,slot+':'+id);
// Taking the same thing twice does nothing.
export function takeHome(s,key){if(owns(s,key))return false;s.owned.push(key);return true;}
export function nameOf(key){const [slot,id]=key.split(':'),list=slot==='clothes'?OUTFITS:SLOTS[slot]?.items??[];return list.find(([i])=>i===id)?.[1]??'';}
export const shopOf=key=>Object.keys(GOODS).find(id=>GOODS[id].includes(key));
// ---- wearing: one place to read and to put on, wherever it is kept
export const wornAt=(s,slot)=>slot==='clothes'?s.clothes:slot==='hat'?s.hat:s.wear[slot];
export function putOn(s,slot,id){if(slot==='clothes'){s.clothes=id;s.wearing='';}else if(slot==='hat')s.hat=id;else s.wear[slot]=id;}
export const HOURS=[9*60,21*60];
export const shopOpen=s=>s.minute>=HOURS[0]&&s.minute<HOURS[1];
// Every few days, on an afternoon, she goes to look for something herself, while there is still something she has not got.
export function wantsNew(s,random=Math.random){
 if(s.minute<13*60||s.minute>17.5*60||s.day-(s.lastShopped??0)<5||s.energy<45||s.food<40||s.joy<30)return null;
 const left=[...ALL].filter(key=>!s.owned.includes(key)&&!GOODS.ski.includes(key));return left.length?left[Math.floor(random()*left.length)]:null;}
