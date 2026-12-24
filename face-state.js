// Which face she makes right now. The feelings last a good while (90 minutes of her clock), so a pleasant
// one comes and goes instead of being held like a mask; an unhappy one stays until something helps.
export const UNHAPPY=['angry','furious','regret','crying','sad','sulk'];
const LIVELY=['Talk','Wide','Shy','Eat','Sing'];   // short, moving faces: never interrupted. A laugh is not one: held for long it looks stuck
const BUSY_MOUTH=['dining','catch-celebrate'];             // these scenes work her mouth themselves
export const SMILE_EVERY=9,SMILE_FOR=3.2,CHAT_LAUGH=2.4;   // a chat with a friend ends in a laugh
// Sulking, she looks away, and now and then peeks to see whether anyone is coming to make up.
export const SULK_EVERY=5,PEEK_FOR=1.4;
const own=(mood,t)=>mood.id==='sulk'&&t%SULK_EVERY>=SULK_EVERY-PEEK_FOR?'Peek':mood.face;
export function faceFor(mood,task,t){
 const doing=task?.phase==='doing';
 if(doing&&(task.mode==='Sleep'||task.id==='home-nap'||BUSY_MOUTH.includes(task.id)))return '';
 if(doing&&task.id==='emotion')return own(mood,t);
 if(UNHAPPY.includes(mood.id))return doing&&task.emotion==='Talk'?'Talk':own(mood,t);
 if(doing&&task.id==='chat'&&task.remaining<CHAT_LAUGH)return 'Laugh';
 const want=doing?task.emotion??'':mood.face;
 if(LIVELY.includes(want)||doing&&task.duration<=8)return want;
 return t%SMILE_EVERY<SMILE_FOR?want:'';
}
