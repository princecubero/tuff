import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {themes} from './themes-second';
import {directions,occurrences,type WordPuzzle} from '../src/rules/words';
import {candidates,countSolutions,logicalSolve,canonical} from '../src/rules/sudoku';
let seed=986457;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const shuffle=<T>(a:T[])=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const tier=(level:number)=>level<=15?'Easy':level<=35?'Medium':'Hard';
const wordPuzzles:WordPuzzle[]=themes.map(([name,list],index)=>{
 const level=index+1,words=list.split(' ');
 // All grid bounds are fixed by tier. Long botanical terms are shortened to familiar forms.
 const cleaned=words.map(w=>w==='PHOTOSYNTHESIS'?'CHLOROPHYLL':w==='CONSTELLATION'?'ZODIAC':w);
 const size=level<=15?7+index%2:level<=35?Math.max(8+index%3,...cleaned.map(w=>w.length)):Math.max(10+index%3,...cleaned.map(w=>w.length));
 const dirs=directions.slice(0,level<=15?2:level<=22?3:level<=28?5:8);
 for(let attempt=0;attempt<20000;attempt++){
  const grid=Array.from({length:size},()=>Array(size).fill('')),paths=new Map<string,number[]>();let ok=true;
  for(const word of [...cleaned].sort((a,b)=>b.length-a.length)){
   const options:{path:number[];score:number}[]=[];
   for(let r=0;r<size;r++)for(let c=0;c<size;c++)for(const [dr,dc] of shuffle(dirs)){
    const path:number[]=[];let score=0;
    for(let k=0;k<word.length;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=size||cc<0||cc>=size||(grid[rr][cc]&&grid[rr][cc]!==word[k]))break;if(grid[rr][cc])score++;path.push(rr*size+cc);}
    if(path.length===word.length)options.push({path,score});
   }
   if(!options.length){ok=false;break;}
   const ranked=shuffle(options).sort((a,b)=>level>35?b.score-a.score:0),path=ranked[0].path;
   path.forEach((i,k)=>grid[Math.floor(i/size)][i%size]=word[k]);paths.set(word,path);
  }
  if(!ok)continue;
  const filled=grid.map(row=>row.map(c=>c||'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(random()*26)]).join(''));
  if(cleaned.every(w=>occurrences(filled,w).length===1))return {id:`ws-${String(level).padStart(2,'0')}`,level,tier:tier(level),name,grid:filled,words:cleaned,paths:cleaned.map(w=>paths.get(w)!)};
 }
 throw new Error(`Could not generate ${name}`);
});
mkdirSync('src/data',{recursive:true});writeFileSync('src/data/words-second.json',JSON.stringify(wordPuzzles.map(p=>({...p,id:`ws-${p.level+50}`,level:p.level+50}))));
console.log('Generated and verified 50 word searches');
function fullBoard(){const board=Array(81).fill(0);function fill():boolean{let best=-1,opts:number[]=[];for(let i=0;i<81;i++)if(!board[i]){const c=candidates(board,i);if(!c.length)return false;if(best<0||c.length<opts.length){best=i;opts=c;}}if(best<0)return true;for(const n of shuffle(opts)){board[best]=n;if(fill())return true;}board[best]=0;return false;}fill();return board;}
const pools:any[][]=[[],[],[]],seen=new Set<string>(JSON.parse(readFileSync('src/data/sudoku.json','utf8')).map((p:any)=>canonical(p.board)));let attempts=0;
while(pools.some((p,i)=>p.length<[15,20,15][i])){
 attempts++;const solution=fullBoard(),board=[...solution];
 // Capture singles-only boards earlier; continue carving for the richer techniques.
 const targets=shuffle(Array.from({length:81},(_,i)=>i));
 for(const i of targets){const n=board[i];board[i]=0;if(countSolutions(board)!==1)board[i]=n;
  const clues=board.filter(Boolean).length;
  if(clues<=40&&clues>=25){const result=logicalSolve(board);const t=result.tier-1;
   if(result.solved&&pools[t].length<[15,20,15][t]&&!seen.has(canonical(board))){
    // At most one board per independently randomized solution.
    if(t===0&&clues>33&&pools[0].length<15){pools[t].push({board:[...board],solution,techniques:[...new Set(result.steps.map(s=>s.technique))],steps:result.steps});seen.add(canonical(board));break;}
    if(t>0){pools[t].push({board:[...board],solution,techniques:[...new Set(result.steps.map(s=>s.technique))],steps:result.steps});seen.add(canonical(board));break;}
   }
  }
 }
 if(attempts%20===0)console.log(`Sudoku candidates ${attempts}: ${pools.map(p=>p.length).join('/')}`);
 if(attempts>10000)throw new Error('Generation limit exceeded');
}
const names=["Another morning","Dappled light","A quiet clearing","Gentle beginnings","Pocket of calm","Soft landing","Moss and sunlight","Small discoveries","Turning leaves","A familiar rhythm","Room to breathe","Simple pleasures","Winding paths","Window seat","Fresh pages","Hidden garden","Subtle connections","Ripple and reflection","Across the courtyard","Between the branches","The patient mind","Unfolding thoughts","A different angle","Finding the thread","Along the river","The second door","Almost a whisper","Distant echoes","Taking shape","Beyond the hedge","Pebbles and patterns","Woven together","The curious reader","Hidden in plain sight","A new balance","The deeper pattern","Through the labyrinth","A delicate knot","Beyond the surface","Pieces of a whole","The longest thread","A quiet revelation","The silver lining","Following the current","The final flourish","Into the clearing","A brilliant pause","Collected thoughts","The last lantern","A hundred little wins"];
const sudokus=pools.flat().map((p,i)=>({...p,id:`su-${i+51}`,level:i+51,tier:tier(i+1),name:names[i]}));
writeFileSync('src/data/sudoku-second.json',JSON.stringify(sudokus.map(({steps,...p})=>p)));
writeFileSync('src/data/sudoku-proof-second.json',JSON.stringify(sudokus.map(({id,steps})=>({id,steps}))));
console.log('Generated 50 unique, logically graded Sudoku boards.');
