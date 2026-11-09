export const units: number[][] = [];
for(let r=0;r<9;r++) units.push(Array.from({length:9},(_,c)=>r*9+c));
for(let c=0;c<9;c++) units.push(Array.from({length:9},(_,r)=>r*9+c));
for(let b=0;b<9;b++) units.push(Array.from({length:9},(_,k)=>(Math.floor(b/3)*3+Math.floor(k/3))*9+(b%3)*3+k%3));
export const peers = Array.from({length:81},(_,i)=>[...new Set(units.filter(u=>u.includes(i)).flat())].filter(j=>i!==j));
const digits = [1,2,3,4,5,6,7,8,9];
export const candidates = (board:number[],i:number)=>board[i]?[]:digits.filter(n=>!peers[i].some(j=>board[j]===n));
export function conflicts(board:number[]): Set<number> { return new Set(board.flatMap((n,i)=>n&&peers[i].some(j=>board[j]===n)?[i]:[])); }
export const solved = (board:number[])=>board.length===81&&board.every(n=>n>=1&&n<=9)&&conflicts(board).size===0;
export function countSolutions(input:number[],limit=2):number {
 const board=[...input]; if(conflicts(board).size)return 0;
 function visit():number { let best=-1,opts:number[]=[];for(let i=0;i<81;i++)if(!board[i]){const c=candidates(board,i);if(!c.length)return 0;if(best<0||c.length<opts.length){best=i;opts=c;if(c.length===1)break;}}
 if(best<0)return 1;let total=0;for(const n of opts){board[best]=n;total+=visit();if(total>=limit)break;}board[best]=0;return total; }
 return visit();
}
export type Technique = 'naked single'|'hidden single'|'locked candidates'|'naked pair'|'naked triple'|'X-Wing';
export type LogicalStep={technique:Technique;cells:number[];digit?:number;removed?:[number,number][]};
export function logicalSolve(input:number[],maxTier=3){
 const board=[...input], cs=board.map((_,i)=>new Set(candidates(board,i))),steps:LogicalStep[]=[];
 const place=(i:number,n:number,t:Technique)=>{board[i]=n;cs[i].clear();for(const j of peers[i])cs[j].delete(n);steps.push({technique:t,cells:[i],digit:n});};
 const eliminate=(targets:number[],ns:number[],t:Technique,cells:number[])=>{const removed:[number,number][]=[];for(const j of targets)for(const n of ns)if(cs[j].delete(n))removed.push([j,n]);if(removed.length)steps.push({technique:t,cells,removed});return removed.length>0;};
 outer: for(let guard=0;guard<1000;guard++){
  if(solved(board))break;
  for(let i=0;i<81;i++)if(!board[i]&&cs[i].size===1){place(i,[...cs[i]][0],'naked single');continue outer;}
  if(maxTier<2)break;
  for(const u of units)for(const n of digits){const cells=u.filter(i=>cs[i].has(n));if(cells.length===1){place(cells[0],n,'hidden single');continue outer;}}
  for(const u of units)for(const n of digits){const cells=u.filter(i=>cs[i].has(n));if(cells.length<2)continue;for(const v of units)if(v!==u&&cells.every(i=>v.includes(i)))if(eliminate(v.filter(i=>!u.includes(i)),[n],'locked candidates',cells))continue outer;}
  if(maxTier<3)break;
  for(const size of [2,3])for(const u of units){const eligible=u.filter(i=>cs[i].size>1&&cs[i].size<=size);for(let a=0;a<eligible.length;a++)for(let b=a+1;b<eligible.length;b++)for(let c=(size===2?-1:b+1);c<(size===2?0:eligible.length);c++){
   const cells=[eligible[a],eligible[b],...(size===3?[eligible[c]]:[])], ns=[...new Set(cells.flatMap(i=>[...cs[i]]))];
   if(ns.length===size&&eliminate(u.filter(i=>!cells.includes(i)),ns,size===2?'naked pair':'naked triple',cells))continue outer;
  }}
  for(const offset of [0,9])for(const n of digits)for(let a=0;a<8;a++)for(let b=a+1;b<9;b++){
   const aa=units[offset+a].filter(i=>cs[i].has(n)),bb=units[offset+b].filter(i=>cs[i].has(n));const axis=(i:number)=>offset===0?i%9:Math.floor(i/9);
   if(aa.length===2&&bb.length===2&&aa.every(i=>bb.some(j=>axis(i)===axis(j)))){const corners=[...aa,...bb],targets=Array.from({length:81},(_,i)=>i).filter(i=>!corners.includes(i)&&aa.some(j=>axis(i)===axis(j)));if(eliminate(targets,[n],'X-Wing',corners))continue outer;}
  }
  break;
 }
 const tier=steps.some(s=>['naked pair','naked triple','X-Wing'].includes(s.technique))?3:steps.some(s=>s.technique!=='naked single')?2:1;
 return {solved:solved(board),board,steps,tier};
}
// Normalize digit names after each square symmetry, rejecting rotations/reflections/relabelings.
export function canonical(board:number[]):string {
 const forms:string[]=[];for(let reflect=0;reflect<2;reflect++)for(let rot=0;rot<4;rot++){
  const out=Array(81).fill(0);board.forEach((n,i)=>{let r=Math.floor(i/9),c=i%9;if(reflect)c=8-c;for(let k=0;k<rot;k++)[r,c]=[c,8-r];out[r*9+c]=n;});
  const map=new Map<number,number>(); forms.push(out.map(n=>{if(!n)return 0;if(!map.has(n))map.set(n,map.size+1);return map.get(n);}).join(''));
 }return forms.sort()[0];
}
