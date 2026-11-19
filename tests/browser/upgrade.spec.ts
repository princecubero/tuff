import {test,expect,chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {join,resolve,sep,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
import words from '../../src/data/words.json' with {type:'json'};
import sudokus from '../../src/data/sudoku.json' with {type:'json'};

// Before release, exercise an installed copy of the live two-game app upgrading
// to this four-game build at exactly the same origin and browser profile.
test('installed previous production app upgrades with completed words and Sudoku moves intact',async()=>{
 let nextVersion=false;
 const snapshot=new Map<string,{body:Buffer;type:string}>();
 const server=createServer(async(req,res)=>{try{
  const path=new URL(req.url!,'http://localhost').pathname;
  if(!nextVersion){let cached=snapshot.get(path);if(!cached){const remote=await fetch(`https://tuff-zeta.vercel.app${path}`);if(!remote.ok)throw new Error('Previous app fetch failed');cached={body:Buffer.from(await remote.arrayBuffer()),type:remote.headers.get('content-type')||'application/octet-stream'};snapshot.set(path,cached);}res.writeHead(200,{'Content-Type':cached.type,'Cache-Control':'no-store'});res.end(cached.body);return;}
  const file=resolve('dist',path==='/'?'index.html':path.slice(1));if(!file.startsWith(resolve('dist')+sep)){res.writeHead(404);res.end();return;}
  const types:Record<string,string>={html:'text/html',js:'application/javascript',css:'text/css',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json'};res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)!]||'application/octet-stream','Cache-Control':'no-store'});res.end(await readFile(file));
 }catch{res.writeHead(502);res.end();}});
 await new Promise<void>(done=>server.listen(0,'127.0.0.1',done));const port=(server.address() as {port:number}).port,url=`http://127.0.0.1:${port}`;
 const profile=await mkdtemp(join(tmpdir(),'tuff-legacy-upgrade-'));let browser=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:true});
 try{
  let page=await browser.newPage();await page.goto(url);await expect(page.locator('#offline')).toContainText('Ready to play offline');await page.locator('[data-game="words"]').click();await page.locator('[data-level="1"]').click();for(const path of words[0].paths){await page.locator(`[data-cell="${path[0]}"]`).click();await page.locator(`[data-cell="${path.at(-1)}"]`).click();}await expect(page.locator('.win')).toBeVisible();
  await page.locator('.brand').click();await page.locator('[data-game="sudoku"]').click();await page.locator('[data-level="2"]').click();const empties=sudokus[1].board.flatMap((n,i)=>n?[]:[i]);await page.locator(`[data-cell="${empties[0]}"]`).click();await page.locator(`[data-number="${sudokus[1].solution[empties[0]]}"]`).click();await page.locator(`[data-cell="${empties[1]}"]`).click();await page.locator('[data-action="notes"]').click();await page.locator('[data-number="6"]').click();
  await page.evaluate(()=>{localStorage.setItem('tuff:library:v1',JSON.stringify({books:[{id:'existing-book',title:'Saved before update',author:'Reader',shelf:'reading',pages:200,read:45,rating:4,notes:'Keep this note',finished:''}],goals:{2026:20}}));localStorage.setItem('tuff:v1:mm-01',JSON.stringify({completed:true,caseSolved:true,wins:1}));localStorage.setItem('tuff:v1:cg-01',JSON.stringify({started:true,mapping:{A:'E'},hintsUsed:1}));});
  const keys=['tuff:v1:ws-01','tuff:v1:su-02','tuff:library:v1','tuff:v1:mm-01','tuff:v1:cg-01'];const before=await page.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),keys);
  nextVersion=true;await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r!.update();});await expect.poll(()=>page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting)).toBe(true);await browser.close();
  browser=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:true,offline:true});page=await browser.newPage();await page.goto(url);await expect(page.locator('.game-card')).toHaveCount(4);await expect(page.locator('#offline')).toContainText('Ready to play offline');expect(await page.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),keys)).toEqual(before);
  await page.locator('[data-game="words"]').click();await expect(page.locator('[data-level="1"]')).toHaveClass(/completed/);await page.locator('.brand').click();await page.locator('[data-game="sudoku"]').click();await page.locator('[data-level="2"]').click();await expect(page.locator(`[data-cell="${empties[0]}"]`)).toHaveText(String(sudokus[1].solution[empties[0]]));await expect(page.locator(`[data-cell="${empties[1]}"] .pencil`)).toContainText('6');
 }finally{await browser.close();await new Promise<void>(done=>server.close(()=>done()));if(dirname(profile)===tmpdir()&&basename(profile).startsWith('tuff-legacy-upgrade-'))await rm(profile,{recursive:true,force:true});}
});
