import {remember} from './living-state.js?v=look37';
import {practised,stageFor} from './growth-state.js?v=look37';
// What is played and sung. Every tune and every word here was made for her; none of them is a song that exists.
// A tune is written in half-tones above C, each with how many beats it lasts: `4:2` is an E for two beats, `.` a rest.
export function tune(text){let at=0;return text.trim().split(/\s+/).map(w=>{const [n,l='1']=w.split(':'),o={at,len:+l,n:n==='.'?null:+n};at+=+l;return o;});}
export const long=notes=>notes.reduce((a,o)=>a+o.len,0);
export const INSTRUMENTS={
 drums:{name:'กลองชุด',action:'ซ้อมกลอง',icon:'🥁',with:'guitar',energy:-7,joy:13,oops:'ไม้กลองเกือบหลุดมือ'},
 guitar:{name:'กีตาร์',action:'ซ้อมกีตาร์',icon:'🎸',with:'drums',energy:-3,joy:12,oops:'กดสายผิดเส้น เสียงแปลกจัง'},
 violin:{name:'ไวโอลิน',action:'ซ้อมไวโอลิน',icon:'🎻',with:'piano',energy:-3,joy:12,oops:'เสียงเหมือนแมวร้องเลย'},
 piano:{name:'เปียโน',action:'ซ้อมเปียโน',icon:'🎹',with:'violin',energy:-3,joy:12,oops:'กดผิดคีย์ไปตัวหนึ่ง'},
 sing:{name:'ไมโครโฟน',action:'ซ้อมร้องเพลง',icon:'🎤',with:'guitar',energy:-3,joy:12,oops:'เสียงหลงไปนิดเดียวเอง'}};
export const PIECES=[
 {id:'garden',name:'เดินเล่นในสวน',beat:.40,notes:tune('4 4 7 4 9:2 7:2 5 5 9 5 7:4 2 2 5 2 7:2 5:2 4 2 4 5 0:4'),chords:[0,5,7,0]},
 {id:'rain',name:'ฝนพรำบนหลังคา',beat:.44,notes:tune('7:2 4 2 0:4 9:2 7 4 2:4 5 7 9 12 11:2 7:2 4 2 5 2 0:4'),chords:[0,9,5,0]},
 {id:'cat',name:'แมวไล่ผีเสื้อ',beat:.37,notes:tune('0 4 7 4 0 4 7:2 2 5 9 5 2 5 9:2 4 7 12 7 4 7 12:2 11 9 7 5 4 2 0:2'),chords:[0,2,4,7]}];
export const LEAD=1.8,ROUNDS=2,TAIL=2.4;
export const pieceOf=day=>PIECES[((day-1)%PIECES.length+PIECES.length)%PIECES.length];
export const lessonTime=p=>LEAD+ROUNDS*long(p.notes)*p.beat+TAIL;
// Where in the piece she is: the beat since it began, the note that sounds, and since how many beats it has.
export function playedAt(p,t){const all=long(p.notes),b=(t-LEAD)/p.beat;if(b<0||b>=all*ROUNDS)return {on:false,beat:b,round:b<0?0:ROUNDS,i:-1,note:null,since:0,bar:0,chord:p.chords[0]};
 const round=Math.floor(b/all),u=b-round*all,i=p.notes.findIndex(o=>u<o.at+o.len),o=p.notes[i],bar=Math.floor(u/8);return {on:true,beat:b,round,i,note:o,since:u-o.at,bar,chord:p.chords[bar]};}
// Those who have only just begun play some notes wrong, more the first time through than the second.
const WRONG=[.30,.24,.13,.05,.015,0];
const chance=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x);};
export const slip=(stage,seed,round,i)=>i>0&&chance(seed+round*7.3,i)<WRONG[Math.min(5,stage)]*(round?.45:1);
// What the drummer does on each beat: the hat all through, a turn over the drums at the end, and a crash to begin again.
export function strokes(beat){const b=((Math.floor(beat)%32)+32)%32,s=b%8,turn=b>=28;return {L:turn?['snare','tom1','tom1','snare'][b-28]:'hat',R:turn?['tom1','tom2','tom2','floor'][b-28]:b===0?'crash':s===2||s===6?'snare':null,kick:s===0||s===4||s===3&&b>8};}

// ---- the songs of the karaoke
const line=(...words)=>words;
export const SONGS=[
 {id:'umbrella',name:'ร่มคันเดียวกัน',emoji:'☔',beat:.40,ink:'#ffe27a',sky:['#31538c','#7fb2d9'],move:'sway',tunes:['4 5 7 7 9:2 7:2','5 5 4 2 4:4','4 5 7 7 12:2 9:2','7 5 4 2 0:4'],
  lines:line('ฝนพรำลงมา ฟ้าสีเทา','แต่หัวใจเรา ยังอุ่นดี','ร่มคันเล็กเล็ก ที่ฉันมี','แบ่งให้เธอนี้ ครึ่งหนึ่งพอ','เปียกไหล่นิดเดียว ไม่เป็นไร','เดินช้าแค่ไหน ฉันก็รอ','ให้ฝนตกไป ไม่ต้องขอ','แค่มีเธอก็ สุขเหลือเกิน')},
 {id:'milktea',name:'ชานมหวานน้อย',emoji:'🧋',beat:.33,ink:'#fff0c2',sky:['#8a5a3c','#f0c491'],move:'dance',tunes:['0 0 4 4 7 7 4:2','5 5 4 4 2:4','0 0 4 4 7 9 7:2','5 4 2 2 0:4'],
  lines:line('บ่ายแล้วง่วงจัง ทำยังไง','เดินออกไปไกล สองสามซอย','ชานมแก้วโต น้ำแข็งลอย','บอกหวานน้อยน้อย แต่เพิ่มมุก','ดูดหนึ่งที ยิ้มหนึ่งที','โลกใบนี้ น่าสนุก','ดูดสองที หายง่วงปุ๊บ','แก้มป่องตุ้ยตุ้ย ก็ยอมเลย','ดูดหนึ่งที ยิ้มหนึ่งที','โลกใบนี้ น่าสนุก')},
 {id:'home',name:'ไฟหน้าบ้าน',emoji:'🏡',beat:.47,ink:'#ffd9a0',sky:['#1f2a4d','#c77f63'],move:'sway',tunes:['7:2 5 4 2:4','4:2 5 7 9:4','12:2 11 9 7:4','5 4 2 4 0:4'],
  lines:line('เดินทางมาไกล ใต้แสงดาว','ลมพัดเบาเบา คิดถึงใคร','มองเห็นหน้าบ้าน เปิดไฟไว้','รู้ในหัวใจ ว่ามีคนรอ','เหนื่อยมาทั้งวัน วางลงก่อน','ข้าวสวยร้อนร้อน กับแกงหม้อ','คำว่ากลับบ้าน แค่นี้พอ','กอดกันอีกหนอ แล้วฝันดี')},
 {id:'jump',name:'กระโดดให้ถึงเมฆ',emoji:'🎉',beat:.31,ink:'#fff27a',sky:['#c23b86','#ffa45c'],move:'dance',tunes:['0 4 7 4 12:2 7:2','9 9 7 5 7:4','0 4 7 4 12:2 9:2','7 7 5 2 0:4'],
  lines:line('หนึ่งสองสามสี่ ยกมือขึ้น','ลุกขึ้นมายืน อย่ามัวอาย','ส่ายซ้ายส่ายขวา ให้สบาย','เดี๋ยวก็หาย เหนื่อยทั้งวัน','กระโดด กระโดด ให้ถึงเมฆ','ตัวเล็กตัวเล็ก ก็บินได้','กระโดด กระโดด อีกครั้งไง','ใครใครก็ใคร มาเต้นกัน','กระโดด กระโดด ให้ถึงเมฆ','ตัวเล็กตัวเล็ก ก็บินได้')},
 {id:'star',name:'ดาวดวงเดิม',emoji:'⭐',beat:.45,ink:'#e6dcff',sky:['#1a1c44','#6b5aa8'],move:'sway',tunes:['0:2 4 7 9:4','7:2 5 4 2:4','0:2 4 7 12:4','9 7 5 2 0:4'],
  lines:line('คืนนี้ฟ้ามืด แต่ไม่เหงา','มีดาวของเรา อยู่ตรงนั้น','กะพริบบอกฉัน อยู่ทุกวัน','ว่าไม่หายกัน ไปไหนไกล','หลับตาลงเถอะ คนเก่ง','ฟังเสียงเพลง จากหัวใจ','พรุ่งนี้ตื่นมา จะเจอใคร','ก็ดาวดวงใหญ่ คือเธอเอง')}].map(s=>({...s,notes:s.tunes.map(tune)}));
export const INTRO=3.0,ENCORE=4.2;
export const songTime=s=>INTRO+s.lines.length*8*s.beat+ENCORE;
export function sungAt(s,t){const L=8*s.beat,u=t-INTRO,all=s.lines.length;if(u<0)return {part:'intro',left:-u,line:-1,k:0,beat:u/s.beat};if(u>=L*all)return {part:'end',line:all,k:1,beat:u/s.beat,since:u-L*all};
 const line=Math.floor(u/L),k=u/L-line,notes=s.notes[line%4],b=k*8,i=notes.findIndex(o=>b<o.at+o.len);return {part:'song',line,k,beat:u/s.beat,note:notes[i],i,since:b-notes[i].at};}
// The machine is kind, and kinder to those who sing often.
export const points=(s,seed=Math.random())=>Math.min(100,Math.round(80+3*stageFor(practised(s,'sing'))+8*seed));
export const cheer=n=>n>=97?'เพราะที่สุดเลย!':n>=90?'เพราะมากเลย!':'น่ารักมากเลย!';

export const HOURS={music:[600,1260],karaoke:[660,1380]};
export const openAt=(s,id)=>s.minute>=HOURS[id][0]&&s.minute<HOURS[id][1];
export function practisedNow(s,id,piece,friend=''){remember(s,'music',`${INSTRUMENTS[id].action}เพลง${piece.name}${friend?'กับ'+friend:''}`,'music-'+id);return true;}
export function sangNow(s,song,n,friend=''){remember(s,'karaoke',`ร้องเพลง${song.name}${friend?'กับ'+friend:''} ได้ ${n} คะแนน`,'karaoke');return true;}
const lately=(s,kind,days)=>s.living.memories.some(e=>e.kind===kind&&s.day-e.day<days),fit=s=>s.energy>=42&&s.food>=40&&!s.home.health?.ill;
// When she thinks of going herself: to practise of an afternoon, most often what she plays best or has not tried;
// to sing in the evening, when there is something to be glad about or something to sing away.
export function wantsMusic(s,random=Math.random){if(!openAt(s,'music')||s.minute>1200||!fit(s)||lately(s,'music',3)||random()>.09)return '';const ids=Object.keys(INSTRUMENTS),w=ids.map(id=>{const n=practised(s,id);return n?1+Math.min(4,n*.3):1.6;});let at=random()*w.reduce((a,b)=>a+b,0);return ids.find((_,i)=>(at-=w[i])<0)??ids[0];}
export function wantsKaraoke(s,random=Math.random){if(!openAt(s,'karaoke')||s.minute<990||s.minute>1290||!fit(s)||lately(s,'karaoke',4)||random()>.12)return null;const slow=s.joy<50;const l=SONGS.filter(o=>(o.move==='sway')===slow||!slow);return l[Math.floor(random()*l.length)];}
