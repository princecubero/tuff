import {test,expect,chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {join,dirname,basename,resolve} from 'node:path';
import {tmpdir} from 'node:os';
test('a new service-worker release replaces its cache and preserves player saves',async()=>{
 let version=1;const sw=await readFile('dist/sw.js','utf8');
 const server=createServer(async(req,res)=>{try{
  const url=new URL(req.url!,'http://localhost');
  if(url.pathname==='/sw.js'){res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'no-store'});res.end(sw.replaceAll(/tuff-shell-[a-f0-9]+/g,`tuff-shell-test-v${version}`));return;}
  const relative=url.pathname==='/'?'index.html':url.pathname.slice(1),file=resolve('dist',relative);
  if(!file.startsWith(resolve('dist')+ '\\')){res.writeHead(404);res.end();return;}
  const types:Record<string,string>={html:'text/html',js:'application/javascript',css:'text/css',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json'};
  res.writeHead(200,{'Content-Type':types[file.split('.').at(-1)!]||'application/octet-stream'});res.end(await readFile(file));
 }catch{res.writeHead(404);res.end();}});
 await new Promise<void>(done=>server.listen(0,'127.0.0.1',done));const address=server.address() as {port:number};const url=`http://127.0.0.1:${address.port}`;
 const profile=await mkdtemp(join(tmpdir(),'tuff-update-'));let browser=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:true});
 try{
  const page=await browser.newPage();await page.goto(url);await expect(page.locator('#offline')).toContainText('Ready to play offline');await page.locator('[data-game="sudoku"]').click();await page.locator('[data-level="1"]').click();const cell=page.locator('.number.entry').first(),id=await cell.getAttribute('data-cell');await cell.click();await page.locator('[data-action="notes"]').click();await page.locator('[data-number="9"]').click();
  version=2;await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r!.update();});await expect.poll(()=>page.evaluate(async()=>Boolean((await navigator.serviceWorker.getRegistration())?.waiting))).toBe(true);await browser.close();
  browser=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:true});const updated=await browser.newPage();await updated.goto(url);await expect(updated.locator('#offline')).toContainText('Ready to play offline');await expect.poll(()=>updated.evaluate(()=>caches.keys())).toEqual(['tuff-shell-test-v2']);await updated.locator('[data-game="sudoku"]').click();await updated.locator('[data-level="1"]').click();await expect(updated.locator(`[data-cell="${id}"] .pencil`)).toContainText('9');
 }finally{await browser.close();await new Promise<void>(done=>server.close(()=>done()));if(dirname(profile)===tmpdir()&&basename(profile).startsWith('tuff-update-'))await rm(profile,{recursive:true,force:true});}
});
