import {test} from 'node:test';
import assert from 'node:assert/strict';
import words from '../src/data/words.json';
import sudokus from '../src/data/sudoku.json';
import proofs from '../src/data/sudoku-proof.json';
import {occurrences,matchWord,line} from '../src/rules/words';
import {countSolutions,logicalSolve,canonical,solved,conflicts,peers} from '../src/rules/sudoku';
import {fresh,readSave,writeSave,replay,complete,nextLevel} from '../src/storage';
test('100 stable IDs, all levels, exact 15/20/15 tiers',()=>{
 assert.equal(words.length,50);assert.equal(sudokus.length,50);assert.equal(new Set([...words,...sudokus].map(p=>p.id)).size,100);
 for(const collection of [words,sudokus]){assert.deepEqual(collection.map(p=>p.level),Array.from({length:50},(_,i)=>i+1));for(const [tier,count] of [['Easy',15],['Medium',20],['Hard',15]] as const)assert.equal(collection.filter(p=>p.tier===tier).length,count);}
});
test('every word occurs exactly once; both endpoint orders work; tier constraints',()=>{
 assert.equal(new Set(words.map(p=>p.name)).size,50);assert.equal(new Set(words.map(p=>[...p.words].sort().join(','))).size,50);
 for(const p of words){const n=p.grid.length;assert.ok(p.grid.every(r=>r.length===n));assert.ok(p.words.length>=(p.level<=15?4:p.level<=35?6:9));assert.ok(p.words.length<=(p.level<=15?6:p.level<=35?9:12));assert.ok(n>=(p.level<=15?7:p.level<=35?8:10)&&n<=(p.level<=15?8:p.level<=35?10:12),`${p.name}: size ${n}`);
 p.words.forEach((w,k)=>{const found=occurrences(p.grid,w);assert.equal(found.length,1,`${p.id}: ${w}`);assert.deepEqual(found[0],p.paths[k]);const path=p.paths[k];assert.equal(matchWord(p,path[0],path.at(-1)!),w);assert.equal(matchWord(p,path.at(-1)!,path[0]),w);if(p.level<=15)assert.ok(path[1]-path[0]===1||path[1]-path[0]===n);});}
 assert.deepEqual(line(0,11,8),[]);
});
test('50 unique Sudoku solutions, logical grades, no symmetry/digit-renaming duplicates',()=>{
 const keys=new Set<string>();for(const p of sudokus){assert.equal(countSolutions(p.board),1,p.id);assert.ok(solved(p.solution));assert.ok(p.board.every((n,i)=>!n||n===p.solution[i]));const result=logicalSolve(p.board);assert.ok(result.solved,`${p.id}: logical dead end`);assert.deepEqual(result.board,p.solution);assert.equal(result.tier,p.level<=15?1:p.level<=35?2:3,p.id);assert.deepEqual(result.steps,proofs.find(x=>x.id===p.id)!.steps);const key=canonical(p.board);assert.ok(!keys.has(key),p.id);keys.add(key);
 if(p.level>15)assert.equal(logicalSolve(p.board,1).solved,false);if(p.level>35)assert.equal(logicalSolve(p.board,2).solved,false);
 }
 assert.ok(sudokus.some(p=>p.tier==='Medium'&&p.techniques.includes('locked candidates')),'Medium introduces locked candidates');
});
test('all recorded deduction steps preserve the unique solution',()=>{for(const p of sudokus){for(const step of proofs.find(x=>x.id===p.id)!.steps){if(step.digit)assert.equal(step.digit,p.solution[step.cells[0]],p.id);if(step.removed)for(const [cell,n] of step.removed)assert.notEqual(n,p.solution[cell],`${p.id}: invalid elimination`);}}});
test('local saves round-trip moves and notes, isolate IDs, preserve replay records',()=>{const data=new Map<string,string>(),storage={getItem:(k:string)=>data.get(k)||null,setItem:(k:string,v:string)=>{data.set(k,v);}};const s=fresh();s.entries[5]=7;s.notes[3]=[1,2,9];s.found=['MANGO'];s.started=true;writeSave(storage,'ws-01',s);assert.deepEqual(readSave(storage,'ws-01'),s);assert.deepEqual(readSave(storage,'su-01'),fresh());const done=complete(s),again=replay(done);assert.equal(again.completed,true);assert.equal(again.finishedAt,done.finishedAt);assert.equal(again.wins,1);assert.deepEqual(again.entries,Array(81).fill(0));data.set('tuff:v1:bad','broken');assert.deepEqual(readSave(storage,'bad'),fresh());for(const n of [14,15,34,35,49])assert.equal(nextLevel(n),n+1);assert.equal(nextLevel(50),null);});
test('Sudoku conflicts and completion reject invalid boards',()=>{const b=[...sudokus[0].solution];b[0]=b[1];assert.ok(conflicts(b).has(0));assert.equal(solved(b),false);assert.equal(countSolutions(b),0);assert.equal(peers[0].length,20);});
