// Where one can walk, and the way from one place to another: pieces of ground, and the things that stand on them.
// Both are lists of [x0,x1,z0,z1] in metres; `r` is how wide she is, and the grid is only where the search looks.
// `toll(from,to)`, where given, says how gladly one walks at (x,z): 1 on a path, more beside it; or null, and any ground is as good.
export function createWalk({grounds,things,r:R=.23,step:STEP=.25,x0:MINX,z0:MINZ,nx:NX,nz:NZ,toll=null}){
 // The village has some two hundred things on it, so each piece of ground knows only of those near it.
 // Asked thousands of times for one walk across the town, so nothing here makes anything to throw away: numbers in, numbers
 // out. The customers finding their way were two thirds of all the game's rubbish, and an iPhone gave up on it (2026-12-27).
 const TILE=2,tiles=new Map(),tileOf=(x,z)=>Math.floor(x/TILE)*1000+Math.floor(z/TILE),ALL=NX*NZ,valid=new Uint8Array(ALL),px=i=>MINX+(i%NX)*STEP,pz=i=>MINZ+Math.floor(i/NX)*STEP;
 function mapOut(){tiles.clear();for(const o of things)for(let x=Math.floor((o[0]-R)/TILE);x<=Math.floor((o[1]+R)/TILE);x++)for(let z=Math.floor((o[2]-R)/TILE);z<=Math.floor((o[3]+R)/TILE);z++){const k=x*1000+z;if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(o);}
  for(let i=0;i<ALL;i++)valid[i]=clearAt(px(i),pz(i))?1:0;steps.clear();slants.clear();}
 function clearAt(x,z){let on=false;for(let i=0;i<grounds.length;i++){const g=grounds[i];if(x>=g[0]+R&&x<=g[1]-R&&z>=g[2]&&z<=g[3]){on=true;break;}}if(!on)return false;const near=tiles.get(tileOf(x,z));if(near)for(let i=0;i<near.length;i++){const o=near[i];if(x>o[0]-R&&x<o[1]+R&&z>o[2]-R&&z<o[3]+R)return false;}return true;}
 function walkable(p){return Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&clearAt(p.x,p.z);}
 function clearFrom(ax,az,bx,bz){const n=Math.ceil(Math.hypot(ax-bx,az-bz)/.07);for(let i=0;i<=n;i++){const t=n?i/n:0;if(!clearAt(ax+(bx-ax)*t,az+(bz-az)*t))return false;}return true;}
 const clearLine=(a,b)=>clearFrom(a.x,a.z,b.x,b.z),point=i=>({x:px(i),z:pz(i)});
 // Look at the squares around her before looking at every one there is.
 function nearestOf(p,squares,limit=Infinity){let best=-1,dist=limit;const n=squares?squares.length:ALL;for(let k=0;k<n;k++){const i=squares?squares[k]:k;if(!valid[i])continue;const x=px(i),z=pz(i),d=(p.x-x)**2+(p.z-z)**2;if(d<dist&&clearFrom(p.x,p.z,x,z)){best=i;dist=d;}}return best;}
 function nearest(p){const col=Math.round((p.x-MINX)/STEP),row=Math.round((p.z-MINZ)/STEP),around=[];for(let z=Math.max(0,row-3);z<=Math.min(NZ-1,row+3);z++)for(let x=Math.max(0,col-3);x<=Math.min(NX-1,col+3);x++)around.push(z*NX+x);const best=nearestOf(p,around,(STEP*2.5)**2);return best<0?nearestOf(p,null):best;}
 const steps=new Map();
 function stepClear(a,b){const key=a*4+(b===a-NX?0:b===a+NX?1:b<a?2:3);let ok=steps.get(key);if(ok===undefined)steps.set(key,ok=clearFrom(px(a),pz(a),px(b),pz(b)));return ok;}
 // Across a town one keeps to the paths: the same search, but a metre of grass or shop front counts for more than a metre
 // of paving, and a corner is only cut where that does not leave the path.
 const slants=new Map();
 function slantClear(a,b){const key=a<b?a*NX*NZ+b:b*NX*NZ+a;let ok=slants.get(key);if(ok===undefined)slants.set(key,ok=clearFrom(px(a),pz(a),px(b),pz(b)));return ok;}
 function along(a,b,at){const l=Math.hypot(a.x-b.x,a.z-b.z),n=Math.max(1,Math.ceil(l/.12));let sum=0;for(let i=0;i<n;i++){const t=(i+.5)/n;sum+=at(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);}return sum*l/n;}
 function byPaths(from,to,at){
  const start=nearest(from),goal=nearest(to);if(start<0||goal<0)return null;
  const qx=px(goal),qz=pz(goal),far=i=>Math.hypot(px(i)-qx,pz(i)-qz),{g,came,closed,price}=sheet(),dear=i=>price[i]>=0?price[i]:price[i]=at(px(i),pz(i));
  heap.n=0;g[start]=0;push(far(start),start);
  while(heap.n){const current=pop();if(closed[current])continue;if(current===goal)break;closed[current]=1;const col=current%NX;
   for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz||col+dx<0||col+dx>=NX)continue;const next=current+dz*NX+dx;if(!valid[next]||closed[next]||!(dx&&dz?slantClear(current,next):stepClear(current,next)))continue;const cost=g[current]+STEP*(dx&&dz?Math.SQRT2:1)*(dear(current)+dear(next))/2;if(cost<g[next]){came[next]=current;g[next]=cost;push(cost+far(next),next);}}}
  if(g[goal]===Infinity)return null;const way=[{...to}];for(let i=goal;i>=0;i=came[i])way.push(point(i));way.push({...from});way.reverse();
  const sums=[0];for(let i=1;i<way.length;i++)sums.push(sums[i-1]+along(way[i-1],way[i],at));const smooth=[];
  for(let i=0;i<way.length-1;){let j=way.length-1;while(j>i+1&&!(along(way[i],way[j],at)<=(sums[j]-sums[i])*1.01+.02&&clearLine(way[i],way[j])))j--;if(!clearLine(way[i],way[j]))return null;smooth.push(way[j]);i=j;}
  return smooth;
 }
 // One sheet of paper for every search: wiped, not thrown away.
 let paper=null;function sheet(){paper??={g:new Float64Array(ALL),came:new Int32Array(ALL),closed:new Uint8Array(ALL),price:new Float64Array(ALL)};paper.g.fill(Infinity);paper.came.fill(-1);paper.closed.fill(0);paper.price.fill(-1);return paper;}
 const heap={n:0,cost:[],id:[]};
 function push(cost,id){const {cost:C,id:I}=heap;let i=heap.n++;while(i){const up=i-1>>1;if(C[up]<=cost)break;C[i]=C[up];I[i]=I[up];i=up;}C[i]=cost;I[i]=id;}
 function pop(){const {cost:C,id:I}=heap,top=I[0],n=--heap.n,c=C[n],e=I[n];if(n){let i=0;for(;;){let k=2*i+1;if(k>=n)break;if(k+1<n&&C[k+1]<C[k])k++;if(C[k]>=c)break;C[i]=C[k];I[i]=I[k];i=k;}C[i]=c;I[i]=e;}return top;}
 function findPath(from,to){
  if(!walkable(from)||!walkable(to))return null;const at=toll?.(from,to);if(at){const way=byPaths(from,to,at);if(way)return way;}
  if(clearLine(from,to))return [{...to}];
  const start=nearest(from),goal=nearest(to);if(start<0||goal<0)return null;
  const qx=px(goal),qz=pz(goal),far=i=>Math.hypot(px(i)-qx,pz(i)-qz),{g,came,closed}=sheet();
  heap.n=0;g[start]=0;push(far(start),start);
  while(heap.n){let current=pop();if(closed[current])continue;
   if(current===goal){const path=[{...to},point(current)];while(came[current]>=0){current=came[current];path.push(point(current));}path.reverse();const smooth=[];let origin=from;for(let i=0;i<path.length;){let j=path.length-1;while(j>i&&!clearLine(origin,path[j]))j--;smooth.push(path[j]);origin=path[j];i=j+1;}return smooth;}
   closed[current]=1;
   for(let k=0;k<4;k++){const next=current+(k===0?-NX:k===1?NX:k===2?-1:1);if(!valid[next]||closed[next]||!stepClear(current,next))continue;const cost=g[current]+STEP;if(cost<g[next]){came[next]=current;g[next]=cost;push(cost+far(next),next);}}
  }return null;
 }
 mapOut();return {walkable,clearLine,findPath,mapOut};
}
