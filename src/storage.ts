export type Save={found:string[];entries:number[];notes:number[][];completed:boolean;finishedAt?:string;started:boolean;wins:number;mapping?:Record<string,string>;selectedCipher?:string;hintsUsed?:number;accusation?:string;caseSolved?:boolean;lastWrong?:boolean;hint?:boolean;placements?:number[];selectedPerson?:number};
export const fresh=():Save=>({found:[],entries:Array(81).fill(0),notes:Array.from({length:81},()=>[]),completed:false,started:false,wins:0});
export interface StorageLike{getItem(key:string):string|null;setItem(key:string,value:string):void}
export function readSave(storage:StorageLike,id:string):Save{
 try{const raw=storage.getItem(`tuff:v1:${id}`);if(!raw)return fresh();const data=JSON.parse(raw);return {...fresh(),...data,found:Array.isArray(data.found)?data.found:[],entries:Array.isArray(data.entries)&&data.entries.length===81?data.entries:fresh().entries,notes:Array.isArray(data.notes)&&data.notes.length===81?data.notes:fresh().notes};}catch{return fresh();}
}
export function writeSave(storage:StorageLike,id:string,save:Save){storage.setItem(`tuff:v1:${id}`,JSON.stringify(save));}
export function replay(save:Save):Save{return {...fresh(),completed:save.completed,finishedAt:save.finishedAt,wins:save.wins,started:true};}
export function complete(save:Save):Save{return {...save,completed:true,finishedAt:save.finishedAt||new Date().toISOString(),wins:save.wins+1};}
export const nextLevel=(level:number,total=50)=>level<total?level+1:null;
