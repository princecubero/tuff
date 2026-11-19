import {writeFileSync} from 'node:fs';
import {solutions,type FloorCase,type Clue,type Furniture} from '../src/rules/floorplan';
let seed=987123;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const shuffle=<T>(a:T[])=>a.map(v=>({v,k:rand()})).sort((a,b)=>a.k-b.k).map(x=>x.v);
const places=['Ivy House','Moonlit Manor','The Glass Cottage','Willow Lodge','Rosewood Hall','The Lantern Inn','Cedar House','The Quiet Villa','Orchid Manor','Briar Lodge'];
const events=['After the Recital','The Last Invitation','A Rainy Evening','The Missing Letter','Before the Departure'];
const names=['Ada','Benedict','Cleo','Dorian','Eliza','Felix','Greta','Hugo','Iris','Jasper','Kit','Lena','Milo','Nora','Oscar','Pia','Quinn','Rosa','Silas','Thea'];
const cases:FloorCase[]=[];
for(let level=1;level<=50;level++){
 const n=level<=15?6:level<=35?8:9,split=Math.floor(n/2),width=Math.floor(n/3),flipX=rand()<.5,flipY=rand()<.5;
 const cells=Array.from({length:n*n},(_,i)=>{const r=flipY?n-1-Math.floor(i/n):Math.floor(i/n),c=flipX?n-1-i%n:i%n;return {room:r<split?(c<split?0:1):2+Math.min(2,Math.floor(c/width)),furniture:'floor' as Furniture};});
 let positions:number[],occupants:number[][];
 do{positions=shuffle(Array.from({length:n},(_,i)=>i)).map((c,r)=>r*n+c);occupants=Array.from({length:5},(_,room)=>positions.filter(c=>cells[c].room===room));}while(occupants.some(a=>!a.length)||!occupants.some(a=>a.length===2));
 positions=shuffle(positions);const pair=occupants.find(a=>a.length===2)!,victim=positions.indexOf(pair[0]),killer=positions.indexOf(pair[1]);
 const rooms=shuffle(['Dining room','Guest bedroom','Living room','Kitchen','Study']);
 positions.forEach((c,i)=>{cells[c].furniture=(['chair','bed','rug','floor'] as Furniture[])[(i+level)%4];});
 for(const c of shuffle(cells.map((_,i)=>i)).filter(c=>!positions.includes(c)).slice(0,Math.floor(n*n/4)))cells[c].furniture=(['plant','table','chair','rug','bed'] as Furniture[])[Math.floor(rand()*5)];
 const p:FloorCase={id:`mg-${String(level).padStart(2,'0')}`,level,tier:level<=15?'Easy':level<=35?'Medium':'Hard',name:`${places[(level-1)%10]}: ${events[Math.floor((level-1)/10)]}`,size:n,rooms,cells,people:shuffle(names).slice(0,n),victim,clues:[],solution:positions,killer};
 positions.forEach((c,person)=>{if(person===victim)return;p.clues.push({person,kind:'room',value:cells[c].room});if(cells[c].furniture!=='floor')p.clues.push({person,kind:'on',value:cells[c].furniture});const adjacent=cells.some((v,i)=>v.room===cells[c].room&&v.furniture==='plant'&&Math.abs(Math.floor(c/n)-Math.floor(i/n))+Math.abs(c%n-i%n)===1);if(adjacent)p.clues.push({person,kind:'beside',value:'plant'});});
 const relations:Clue[]=[];
 for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){relations.push({person:positions[a]<positions[b]?a:b,kind:'above',value:positions[a]<positions[b]?b:a});relations.push({person:positions[a]%n<positions[b]%n?a:b,kind:'left',value:positions[a]%n<positions[b]%n?b:a});}
 p.clues.push(...shuffle(relations));
 // Remove redundant relational clues while retaining a single provable solution.
 for(let i=p.clues.length-1;i>=0;i--){if(!['above','left'].includes(p.clues[i].kind))continue;const [clue]=p.clues.splice(i,1);if(solutions(p).length!==1)p.clues.splice(i,0,clue);}
 const found=solutions(p);if(found.length!==1||found[0].some((c,i)=>c!==positions[i]))throw Error(`Invalid case ${level}`);
 cases.push(p);console.log(`Case ${level}: ${n}×${n}, ${p.clues.length} clues, unique solution`);
}
writeFileSync('src/data/mystery-grid.json',JSON.stringify(cases));
