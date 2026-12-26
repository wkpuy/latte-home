// Where one can walk, and the way from one place to another: pieces of ground, and the things that stand on them.
// Both are lists of [x0,x1,z0,z1] in metres; `r` is how wide she is, and the grid is only where the search looks.
export function createWalk({grounds,things,r:R=.23,step:STEP=.25,x0:MINX,z0:MINZ,nx:NX,nz:NZ}){
 // The village has some two hundred things on it, so each piece of ground knows only of those near it.
 const TILE=2,tiles=new Map(),tileOf=(x,z)=>Math.floor(x/TILE)*1000+Math.floor(z/TILE);let valid=new Set();
 function mapOut(){tiles.clear();for(const o of things)for(let x=Math.floor((o[0]-R)/TILE);x<=Math.floor((o[1]+R)/TILE);x++)for(let z=Math.floor((o[2]-R)/TILE);z<=Math.floor((o[3]+R)/TILE);z++){const k=x*1000+z;if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(o);}
  valid=new Set(Array.from({length:NX*NZ},(_,i)=>i).filter(i=>walkable(point(i))));steps.clear();}
 function walkable(p){return Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&grounds.some(([a,b,c,d])=>p.x>=a+R&&p.x<=b-R&&p.z>=c&&p.z<=d)&&!(tiles.get(tileOf(p.x,p.z))??[]).some(([a,b,c,d])=>p.x>a-R&&p.x<b+R&&p.z>c-R&&p.z<d+R);}
 function clearLine(a,b){const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.07);for(let i=0;i<=n;i++){const t=n?i/n:0;if(!walkable({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false;}return true;}
 const point=i=>({x:MINX+(i%NX)*STEP,z:MINZ+Math.floor(i/NX)*STEP});
 // Look at the squares around her before looking at every one there is.
 function nearestOf(p,squares,limit=Infinity){let best=-1,dist=limit;for(const i of squares){if(!valid.has(i))continue;const q=point(i),d=(p.x-q.x)**2+(p.z-q.z)**2;if(d<dist&&clearLine(p,q)){best=i;dist=d;}}return best;}
 function nearest(p){const col=Math.round((p.x-MINX)/STEP),row=Math.round((p.z-MINZ)/STEP),around=[];for(let z=Math.max(0,row-3);z<=Math.min(NZ-1,row+3);z++)for(let x=Math.max(0,col-3);x<=Math.min(NX-1,col+3);x++)around.push(z*NX+x);const best=nearestOf(p,around,(STEP*2.5)**2);return best<0?nearestOf(p,valid):best;}
 const steps=new Map();
 function stepClear(a,b){const key=a*4+(b===a-NX?0:b===a+NX?1:b<a?2:3);let ok=steps.get(key);if(ok===undefined)steps.set(key,ok=clearLine(point(a),point(b)));return ok;}
 function findPath(from,to){
  if(!walkable(from)||!walkable(to))return null;if(clearLine(from,to))return [{...to}];
  const start=nearest(from),goal=nearest(to);if(start<0||goal<0)return null;
  const q=point(goal),far=i=>{const p=point(i);return Math.hypot(p.x-q.x,p.z-q.z);},heap=[[far(start),start]],came=new Map(),g=new Map([[start,0]]),closed=new Set();
  const push=e=>{let i=heap.push(e)-1;while(i){const up=i-1>>1;if(heap[up][0]<=e[0])break;heap[i]=heap[up];i=up;}heap[i]=e;};
  const pop=()=>{const top=heap[0],e=heap.pop(),n=heap.length;if(n){let i=0;for(;;){let k=2*i+1;if(k>=n)break;if(k+1<n&&heap[k+1][0]<heap[k][0])k++;if(heap[k][0]>=e[0])break;heap[i]=heap[k];i=k;}heap[i]=e;}return top[1];};
  while(heap.length){let current=pop();if(closed.has(current))continue;
   if(current===goal){const path=[{...to},point(current)];while(came.has(current)){current=came.get(current);path.push(point(current));}path.reverse();const smooth=[];let origin=from;for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!clearLine(origin,path[j]))j--;smooth.push(path[j]);origin=path[j];i=j+1;}return smooth;}
   closed.add(current);
   for(const offset of [-NX,NX,-1,1]){const next=current+offset;if(!valid.has(next)||closed.has(next)||!stepClear(current,next))continue;const cost=g.get(current)+STEP;if(cost<(g.get(next)??Infinity)){came.set(next,current);g.set(next,cost);push([cost+far(next),next]);}}
  }return null;
 }
 mapOut();return {walkable,clearLine,findPath,mapOut};
}
