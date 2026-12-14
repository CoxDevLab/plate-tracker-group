// Bump CACHE when shipping a new app build so installed phones drop the previous shell.
const CACHE='plate-group-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 let url;try{url=new URL(req.url)}catch(err){return}
 if(url.origin!==self.location.origin)return;
 e.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
  if(res&&res.ok&&res.type==='basic'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}
  return res;
 }).catch(()=>caches.match(req).then(hit=>hit||Promise.reject(new Error('offline')))));
});
