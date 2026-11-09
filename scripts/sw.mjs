import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
async function files(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=`${dir}/${e.name}`;if(e.isDirectory())out.push(...await files(p));else if(e.name!=='sw.js')out.push(p);}return out;}
const paths=await files('dist');const hash=createHash('sha256');for(const p of paths)hash.update(await readFile(p));
const cache=`tuff-shell-${hash.digest('hex').slice(0,12)}`;const urls=['/',...paths.map(p=>'/'+p.slice(5))];
await writeFile('dist/sw.js',`const CACHE=${JSON.stringify(cache)},URLS=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(URLS);})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('tuff-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith((async()=>{const cache=await caches.open(CACHE);if(e.request.mode==='navigate')return await cache.match('/')||fetch(e.request);return await cache.match(e.request,{ignoreVary:true})||fetch(e.request);})());});
self.addEventListener('message',e=>{if(e.data==='CHECK_OFFLINE')e.waitUntil((async()=>{const cache=await caches.open(CACHE);const all=await Promise.all(URLS.map(url=>cache.match(url)));if(all.every(Boolean))e.ports[0]?.postMessage('OFFLINE_READY');})());});
`);
console.log('Offline shell cached assets:',urls.length,'version:',cache);
