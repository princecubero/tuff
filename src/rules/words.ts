export const directions = [[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,-1],[-1,1]];
export type WordPuzzle={id:string;level:number;tier:string;name:string;grid:string[];words:string[];paths:number[][]};
export function line(start:number,end:number,size:number):number[]{
 const r=Math.floor(start/size),c=start%size,dr=Math.floor(end/size)-r,dc=end%size-c;
 if(dr&&dc&&Math.abs(dr)!==Math.abs(dc))return [];
 return Array.from({length:Math.max(Math.abs(dr),Math.abs(dc))+1},(_,k)=>(r+Math.sign(dr)*k)*size+c+Math.sign(dc)*k);
}
export function matchWord(p:WordPuzzle,start:number,end:number):string|undefined{
 const path=line(start,end,p.grid.length),text=path.map(i=>p.grid[Math.floor(i/p.grid.length)][i%p.grid.length]).join('');
 return p.words.find(w=>w===text||w===[...text].reverse().join(''));
}
export function occurrences(grid:string[],word:string):number[][]{
 const n=grid.length,found:number[][]=[];
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)for(const [dr,dc] of directions){const path:number[]=[];for(let k=0;k<word.length;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=n||cc<0||cc>=n||grid[rr][cc]!==word[k])break;path.push(rr*n+cc);}if(path.length===word.length)found.push(path);}
 return found;
}
