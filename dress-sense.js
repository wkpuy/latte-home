import {OUTFITS} from './outfits.js?v=look39';
import {ownsIt} from './shop-goods.js?v=look39';
import {farAt} from './far-places.js?v=look39';
import {roomOf} from './house-layout.js?v=look39';
import {weatherFor} from './weather-state.js?v=look39';
// She keeps on what was chosen for her all day, and changes only for what cannot be done in it: the night, the pool,
// exercise, and the rain. Then she puts it back on. Where nothing was chosen on purpose, nothing is what she wears.
export const NIGHT=['pajamas','moon','starpj','nightgown','berrypj'],SPORT=['sporty','hoodie','tee','tank'];
const EVENING=19*60,MORNING=9*60;
// Of her night things those she has: another one each evening.
export const tonight=s=>{const list=NIGHT.filter(id=>ownsIt(s,'clothes',id));return list[s.day%list.length];};
export const wearing=s=>s.wearing||s.clothes;
// things so small, or so bare, that nobody changes for them
const AS_IS=/^(walk|change|dress|emotion|pet|hello|toilet|sink|shower|fridge|dining|counter|home-yawn|hobby-yawn|perk|stretch|lookaround|hum|cheer|company-\w+|move-(clap|handsup|spin))$/;
export const outside=p=>!roomOf(p);
// What she should have on for this, or nothing when it makes no difference.
export function outfitFor(s,task,night=false){
 const chosen=s.clothes,on=wearing(s);if(chosen==='none')return undefined;
 if(task.id==='swim'||task.id==='sunbathe'&&!task.stars)return 'swim';
 if(task.id==='bed'||task.id==='home-nap')return night?NIGHT.includes(chosen)?chosen:NIGHT.includes(on)?on:tonight(s):undefined;
 if(farAt(task.anchor))return undefined;   // by the sea she changes in the hut, and only for the water (sea-play.js); at the market she stays as she came
 if(AS_IS.test(task.id))return undefined;
 if(NIGHT.includes(on)&&on!==chosen&&!outside(task.anchor)&&(s.minute>=EVENING||s.minute<MORNING&&night))return undefined;   // already in her night things: she stays in them
 if(/^(move-(exercise|run|yoga|lift|bounce|rings|legs|waist|arms)|park-(tennis|badminton|football|running))$/.test(task.id))return SPORT.includes(chosen)?chosen:'sporty';
 if(outside(task.anchor)&&weatherFor(s.day).rain)return 'raincoat';
 return chosen;
}
// What she steps out of the shower in.
export const freshOutfit=s=>s.clothes==='none'||NIGHT.includes(s.clothes)?'':s.minute>=EVENING?tonight(s):'';
// Of what else she has on, what goes with it.
export function extrasFor(s,{bathing=false,asleep=false,seated=false,busy=false,sunny=false}={}){
 if(sunny)return {ears:s.wear.ears,hat:'none',neck:'none',face:s.wear.face==='none'?'sun':s.wear.face,bag:'none',feet:'none'};
 if(bathing)return {};const on=wearing(s),own=on===s.clothes,wet=on==='swim'&&!own,night=NIGHT.includes(on)&&!own,sport=!own&&SPORT.includes(on),bare=asleep||wet||night||sport;
 return {ears:s.wear.ears,hat:bare||on==='raincoat'?'none':s.hat,neck:bare?'none':s.wear.neck,face:asleep||wet?'none':s.wear.face,feet:asleep||wet?'none':night&&s.wear.feet!=='bunny'?'none':s.wear.feet,bag:bare||seated||busy?'none':s.wear.bag};
}
const SAID={swim:'ชุดว่ายน้ำ',sporty:'ชุดออกกำลังกาย',raincoat:'เสื้อกันฝน',...Object.fromEntries(NIGHT.map(id=>[id,'ชุดนอน']))};
export const changeName=(s,id)=>SAID[id]&&id!==s.clothes?SAID[id]:'ชุดของวันนี้';
export const known=id=>OUTFITS.some(([i])=>i===id);
