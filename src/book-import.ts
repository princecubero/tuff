import {escapeHtml as esc,shelfNames,type Book,type Shelf} from './books';
export type ImportPreview={books:Book[];duplicates:number;errors:string[]};
export function csvRows(text:string):string[][]{
 const rows:string[][]=[];let row:string[]=[],field='',quoted=false;
 text=text.replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else if(quoted||!field)quoted=!quoted;else field+=c;}else if(!quoted&&(c===','||c==='\n'||c==='\r')){row.push(field);field='';if(c!==','){if(c==='\r'&&text[i+1]==='\n')i++;rows.push(row);row=[];}}else field+=c;}
 if(quoted)throw Error('A quoted CSV field is unfinished. Export the file again or close the quotation mark.');
 if(field||row.length){row.push(field);rows.push(row);}return rows;
}
const key=(b:Pick<Book,'title'|'author'>)=>[b.title,b.author].map(v=>v.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')).join('|');
const number=(s:string)=>Math.min(100000,Math.max(0,Math.floor(Number(s)||0)));
function date(s:string){const match=s.trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);if(!match)return '';const value=`${match[1]}-${match[2].padStart(2,'0')}-${match[3].padStart(2,'0')}`;const parsed=new Date(value+'T12:00:00Z');return !Number.isNaN(+parsed)&&parsed.toISOString().slice(0,10)===value?value:'';}
export function previewImport(text:string,mode:'paste'|'csv',shelf:Shelf,existing:Book[]):ImportPreview{
 const result:ImportPreview={books:[],duplicates:0,errors:[]},seen=new Set(existing.map(key));
 let rows:string[][],headers:string[]=[];
 if(mode==='csv'){rows=csvRows(text);headers=(rows.shift()||[]).map(h=>h.trim().toLowerCase().replace(/[^a-z0-9]/g,''));if(!headers.includes('title'))throw Error('CSV needs a Title column. Goodreads exports are supported.');}
 else rows=text.split(/\r?\n/).map(line=>{const parts=line.split(/\s*\|\s*|\t|\s+[—–]\s+|\s+-\s+/);return [parts[0],parts.slice(1).join(' — ')];});
 if(rows.length>10000)throw Error('Please import up to 10,000 books at a time.');
 rows.forEach((row,i)=>{if(row.every(c=>!c.trim()))return;const get=(...keys:string[])=>{const index=keys.map(k=>headers.indexOf(k)).find(n=>n>=0);return index===undefined?'':(row[index]||'').trim();};
  const title=(mode==='paste'?row[0]:get('title')).trim(),author=(mode==='paste'?row[1]||'':get('author','authors')).trim();
  if(!title){result.errors.push(`Row ${i+(mode==='csv'?2:1)}: missing title.`);return;}
  if(title.length>180||author.length>180){result.errors.push(`Row ${i+(mode==='csv'?2:1)}: title or author exceeds 180 characters.`);return;}
  const sourceShelf=get('exclusiveshelf','shelf','status').toLowerCase(),mapped:Record<string,Shelf>={'to-read':'want','want to read':'want','want':'want','currently-reading':'reading','reading':'reading','read':'finished','finished':'finished'};
  const selected=mapped[sourceShelf]||shelf,pages=number(get('numberofpages','pages','totalpages')),read=number(get('pagesread','read')),rawDate=get('dateread','finished','finisheddate'),finished=date(rawDate);
  if(rawDate&&!finished){result.errors.push(`Row ${i+(mode==='csv'?2:1)}: invalid finished date; use YYYY-MM-DD.`);return;}
  const book:Book={id:crypto.randomUUID(),title,author,shelf:selected,pages,read:selected==='finished'?pages:Math.min(pages||100000,read),rating:Math.min(5,number(get('myrating','rating'))),notes:get('myreview','notes','personalnotes').slice(0,6000),finished:selected==='finished'?finished:''};
  const identity=key(book);if(seen.has(identity)){result.duplicates++;return;}seen.add(identity);result.books.push(book);
 });return result;
}
export function showBookImport(existing:Book[],onImport:(books:Book[])=>boolean){
 const dialog=document.createElement('dialog');dialog.className='book-dialog import-dialog';
 dialog.innerHTML=`<h2>Add a whole bookshelf</h2><p>Paste one book per line, or import a CSV / Goodreads export. You’ll review everything before saving.</p><label>Format<select id="import-mode"><option value="paste">Bulk paste</option><option value="csv">CSV / Goodreads</option></select></label><label>Default shelf<select id="import-shelf">${Object.entries(shelfNames).map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}</select></label><p>Paste format: <strong>Title | Author</strong> (a title alone works too). CSV requires Title; optional columns include Author, Shelf, Pages, Pages Read, Rating, Notes and Finished. Goodreads shelves, ratings, reviews and dates are recognized. Books without a finished date won’t count toward a yearly goal.</p><label>Choose CSV file<input id="import-file" type="file" accept=".csv,text/csv"></label><label>Books to import<textarea id="import-text" rows="7" placeholder="Pride and Prejudice | Jane Austen"></textarea></label><div class="editor-actions"><button type="button" data-close>Cancel</button><button type="button" id="preview-import" class="primary">Preview books</button></div><p id="import-error" role="alert"></p><section id="import-preview" aria-live="polite"></section>`;
 document.body.append(dialog);dialog.showModal();let preview:ImportPreview|undefined;
 const input=dialog.querySelector<HTMLTextAreaElement>('#import-text')!,mode=dialog.querySelector<HTMLSelectElement>('#import-mode')!,shelf=dialog.querySelector<HTMLSelectElement>('#import-shelf')!,output=dialog.querySelector<HTMLElement>('#import-preview')!,error=dialog.querySelector<HTMLElement>('#import-error')!;
 const close=()=>{dialog.close();dialog.remove();},invalidate=()=>{preview=undefined;output.innerHTML='';error.textContent='';};
 dialog.querySelector('[data-close]')!.addEventListener('click',close);dialog.addEventListener('cancel',()=>dialog.remove());input.addEventListener('input',invalidate);mode.addEventListener('change',invalidate);shelf.addEventListener('change',invalidate);
 dialog.querySelector<HTMLInputElement>('#import-file')!.addEventListener('change',async event=>{invalidate();const file=(event.target as HTMLInputElement).files?.[0];if(!file)return;if(file.size>5*1024*1024){error.textContent='Please choose a CSV smaller than 5 MB.';return;}try{const contents=await file.text();invalidate();input.value=contents;mode.value='csv';}catch{error.textContent='The file could not be read. Try choosing it again.';}});
 dialog.querySelector('#preview-import')!.addEventListener('click',()=>{try{preview=previewImport(input.value,mode.value as 'paste'|'csv',shelf.value as Shelf,existing);error.textContent='';output.innerHTML=`<h3>${preview.books.length} books ready to add</h3><p>${preview.duplicates} duplicates skipped. ${preview.errors.length} invalid rows skipped.</p>${preview.errors.length?`<details><summary>Review skipped rows</summary><ul>${preview.errors.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></details>`:''}<div class="import-rows">${preview.books.slice(0,200).map(b=>`<p><strong>${esc(b.title)}</strong><br>${esc(b.author||'Author not added')} · ${shelfNames[b.shelf]}${b.rating?` · ${b.rating} stars`:''}</p>`).join('')}</div>${preview.books.length>200?'<p>Showing the first 200 books. All ready books will be imported.</p>':''}<button id="confirm-import" class="primary" ${preview.books.length?'':'disabled'}>Import ${preview.books.length} books</button>`;output.querySelector('#confirm-import')!.addEventListener('click',()=>{if(preview&&onImport(preview.books))close();else error.textContent='Unable to save. Your existing library is unchanged. Check browser storage and try again.';});output.scrollIntoView({block:'start',behavior:'smooth'});}catch(e){preview=undefined;output.innerHTML='';error.textContent=e instanceof Error?e.message:'Unable to read these books.';}});
}
