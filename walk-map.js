// Where one can walk, and the way from one place to another: pieces of ground, and the things that stand on them.
// Both are lists of [x0,x1,z0,z1] in metres; `r` is how wide she is, and the grid is only where the search looks.
// `toll(from,to)`, where given, says how gladly one walks at (x,z): 1 on a path, more beside it; or null, and any ground is as good.
export function createWalk({grounds,things,r:R=.23,step:STEP=.25,x0:MINX,z0:MINZ,nx:NX,nz:NZ,toll=null}){
 // The village has some two hundred things on it, so each piece of ground knows only of those near it.
 const TILE=2,tiles=new Map(),tileOf=(x,z)=>Math.floor(x/TILE)*1000+Math.floor(z/TILE);let valid=new Set();
 function mapOut(){tiles.clear();for(const o of things)for(let x=Math.floor((o[0]-R)/TILE);x<=Math.floor((o[1]+R)/TILE);x++)for(let z=Math.floor((o[2]-R)/TILE);z<=Math.floor((o[3]+R)/TILE);z++){const k=x*1000+z;if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(o);}
  valid=new Set(Array.from({length:NX*NZ},(_,i)=>i).filter(i=>walkable(point(i))));steps.clear();slants.clear();}
 function walkable(p){return Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&grounds.some(([a,b,c,d])=>p.x>=a+R&&p.x<=b-R&&p.z>=c&&p.z<=d)&&!(tiles.get(tileOf(p.x,p.z))??[]).some(([a,b,c,d])=>p.x>a-R&&p.x<b+R&&p.z>c-R&&p.z<d+R);}
 function clearLine(a,b){const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.07);for(let i=0;i<=n;i++){const t=n?i/n:0;if(!walkable({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false;}return true;}
 const point=i=>({x:MINX+(i%NX)*STEP,z:MINZ+Math.floor(i/NX)*STEP});
 // Look at the squares around her before looking at every one there is.
 function nearestOf(p,squares,limit=Infinity){let best=-1,dist=limit;for(const i of squares){if(!valid.has(i))continue;const q=point(i),d=(p.x-q.x)**2+(p.z-q.z)**2;if(d<dist&&clearLine(p,q)){best=i;dist=d;}}return best;}
 function nearest(p){const col=Math.round((p.x-MINX)/STEP),row=Math.round((p.z-MINZ)/STEP),around=[];for(let z=Math.max(0,row-3);z<=Math.min(NZ-1,row+3);z++)for(let x=Math.max(0,col-3);x<=Math.min(NX-1,col+3);x++)around.push(z*NX+x);const best=nearestOf(p,around,(STEP*2.5)**2);return best<0?nearestOf(p,valid):best;}
 const steps=new Map();
 function stepClear(a,b){const key=a*4+(b===a-NX?0:b===a+NX?1:b<a?2:3);let ok=steps.get(key);if(ok===undefined)steps.set(key,ok=clearLine(point(a),point(b)));return ok;}
 // Across a town one keeps to the paths: the same search, but a metre of grass or shop front counts for more than a metre
 // of paving, and a corner is only cut where that does not leave the path.
 const slants=new Map();
 function slantClear(a,b){const key=a<b?a*NX*NZ+b:b*NX*NZ+a;let ok=slants.get(key);if(ok===undefined)slants.set(key,ok=clearLine(point(a),point(b)));return ok;}
 function along(a,b,at){const l=Math.hypot(a.x-b.x,a.z-b.z),n=Math.max(1,Math.ceil(l/.12));let sum=0;for(let i=0;i<n;i++){const t=(i+.5)/n;sum+=at(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);}return sum*l/n;}
 function byPaths(from,to,at){
  const start=nearest(from),goal=nearest(to);if(start<0||goal<0)return null;
  const q=point(goal),far=i=>{const p=point(i);return Math.hypot(p.x-q.x,p.z-q.z);},price=new Map(),dear=i=>{let v=price.get(i);if(v===undefined){const p=point(i);price.set(i,v=at(p.x,p.z));}return v;};
  const {push,pop,size}=heapOf(),came=new Map(),g=new Map([[start,0]]),closed=new Set();push([far(start),start]);
  while(size()){const current=pop();if(closed.has(current))continue;if(current===goal)break;closed.add(current);const col=current%NX;
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz||col+dx<0||col+dx>=NX)continue;const next=current+dz*NX+dx;if(!valid.has(next)||closed.has(next)||!(dx&&dz?slantClear(current,next):stepClear(current,next)))continue;const cost=g.get(current)+STEP*(dx&&dz?Math.SQRT2:1)*(dear(current)+dear(next))/2;if(cost<(g.get(next)??Infinity)){came.set(next,current);g.set(next,cost);push([cost+far(next),next]);}}}
  if(!g.has(goal))return null;const way=[{...to}];for(let i=goal;i!==undefined;i=came.get(i))way.push(point(i));way.push({...from});way.reverse();
  const sums=[0];for(let i=1;i<way.length;i++)sums.push(sums[i-1]+along(way[i-1],way[i],at));const smooth=[];
  for(let i=0;i<way.length-1;){let j=way.length-1;while(j>i+1&&!(along(way[i],way[j],at)<=(sums[j]-sums[i])*1.01+.02&&clearLine(way[i],way[j])))j--;if(!clearLine(way[i],way[j]))return null;smooth.push(way[j]);i=j;}
  return smooth;
 }
 function heapOf(){const heap=[];return {size:()=>heap.length,push(e){let i=heap.push(e)-1;while(i){const up=i-1>>1;if(heap[up][0]<=e[0])break;heap[i]=heap[up];i=up;}heap[i]=e;},
  pop(){const top=heap[0],e=heap.pop(),n=heap.length;if(n){let i=0;for(;;){let k=2*i+1;if(k>=n)break;if(k+1<n&&heap[k+1][0]<heap[k][0])k++;if(heap[k][0]>=e[0])break;heap[i]=heap[k];i=k;}heap[i]=e;}return top[1];}};}
 function findPath(from,to){
  if(!walkable(from)||!walkable(to))return null;const at=toll?.(from,to);if(at){const way=byPaths(from,to,at);if(way)return way;}
  if(clearLine(from,to))return [{...to}];
  const start=nearest(from),goal=nearest(to);if(start<0||goal<0)return null;
  const q=point(goal),far=i=>{const p=point(i);return Math.hypot(p.x-q.x,p.z-q.z);},{push,pop,size}=heapOf(),came=new Map(),g=new Map([[start,0]]),closed=new Set();
  push([far(start),start]);
  while(size()){let current=pop();if(closed.has(current))continue;
   if(current===goal){const path=[{...to},point(current)];while(came.has(current)){current=came.get(current);path.push(point(current));}path.reverse();const smooth=[];let origin=from;for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!clearLine(origin,path[j]))j--;smooth.push(path[j]);origin=path[j];i=j+1;}return smooth;}
   closed.add(current);
   for(const offset of [-NX,NX,-1,1]){const next=current+offset;if(!valid.has(next)||closed.has(next)||!stepClear(current,next))continue;const cost=g.get(current)+STEP;if(cost<(g.get(next)??Infinity)){came.set(next,current);g.set(next,cost);push([cost+far(next),next]);}}
  }return null;
 }
 mapOut();return {walkable,clearLine,findPath,mapOut};
}
