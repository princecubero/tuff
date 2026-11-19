export type Furniture='floor'|'chair'|'bed'|'rug'|'plant'|'table';
export type Cell={room:number;furniture:Furniture};
export type Clue={person:number;kind:'room'|'on'|'beside'|'above'|'left';value:number|string};
export type FloorCase={id:string;level:number;tier:string;name:string;size:number;rooms:string[];cells:Cell[];people:string[];victim:number;clues:Clue[];solution:number[];killer:number};
export const occupiable=(cell:Cell)=>cell.furniture!=='plant'&&cell.furniture!=='table';
export function matches(p:FloorCase,clue:Clue,cell:number,placements:number[]){
 const here=p.cells[cell],n=p.size;
 if(clue.kind==='room')return here.room===clue.value;
 if(clue.kind==='on')return here.furniture===clue.value;
 if(clue.kind==='beside')return p.cells.some((other,i)=>other.room===here.room&&other.furniture===clue.value&&Math.abs(Math.floor(cell/n)-Math.floor(i/n))+Math.abs(cell%n-i%n)===1);
 const other=placements[Number(clue.value)];if(other===undefined||other<0)return true;
 return clue.kind==='above'?Math.floor(cell/n)<Math.floor(other/n):cell%n<other%n;
}
export function sceneErrors(p:FloorCase,positions:number[]){
 if(positions.length!==p.size||positions.some(c=>!Number.isInteger(c)||c<0||c>=p.cells.length))return ['Place everyone, including the victim, on the map.'];
 const errors:string[]=[];
 if(positions.some(c=>!occupiable(p.cells[c])))errors.push('Plants and tables cannot be occupied.');
 if(new Set(positions.map(c=>Math.floor(c/p.size))).size!==p.size||new Set(positions.map(c=>c%p.size)).size!==p.size)errors.push('Each row and each column must contain exactly one person.');
 if(p.clues.some(clue=>!matches(p,clue,positions[clue.person],positions)))errors.push('Some placements do not match the clues.');
 if(new Set(positions.map(c=>p.cells[c].room)).size!==p.rooms.length)errors.push('There was no empty room.');
 if(positions.filter(c=>p.cells[c].room===p.cells[positions[p.victim]].room).length!==2)errors.push('The victim was alone in a room with exactly one other person.');
 return errors;
}
export function solutions(p:FloorCase,limit=2){
 const result:number[][]=[],positions=Array(p.size).fill(-1),rows=new Set<number>(),cols=new Set<number>();
 const domains=p.people.map((_,person)=>p.cells.flatMap((c,i)=>occupiable(c)&&p.clues.filter(k=>k.person===person&&['room','on','beside'].includes(k.kind)).every(k=>matches(p,k,i,positions))?[i]:[]));
 const valid=(person:number,cell:number)=>{positions[person]=cell;const okay=p.clues.every(k=>positions[k.person]<0||matches(p,k,positions[k.person],positions));positions[person]=-1;return okay;};
 function visit(depth:number){if(result.length>=limit)return;if(depth===p.size){if(!sceneErrors(p,positions).length)result.push([...positions]);return;}
  let person=-1,choices:number[]=[];
  for(let i=0;i<p.size;i++)if(positions[i]<0){const candidates=domains[i].filter(c=>!rows.has(Math.floor(c/p.size))&&!cols.has(c%p.size)&&valid(i,c));if(!candidates.length)return;if(person<0||candidates.length<choices.length){person=i;choices=candidates;}}
  for(const cell of choices){positions[person]=cell;rows.add(Math.floor(cell/p.size));cols.add(cell%p.size);visit(depth+1);positions[person]=-1;rows.delete(Math.floor(cell/p.size));cols.delete(cell%p.size);if(result.length>=limit)return;}
 }visit(0);return result;
}
export function clueText(p:FloorCase,c:Clue){const who=p.people[c.person];return c.kind==='room'?`${who} was in the ${p.rooms[Number(c.value)]}.`:c.kind==='on'?`${who} was on a ${c.value}.`:c.kind==='beside'?`${who} was beside a ${c.value}, in the same room.`:`${who} was ${c.kind==='above'?'in a row above':'in a column to the left of'} ${p.people[Number(c.value)]}.`;}
