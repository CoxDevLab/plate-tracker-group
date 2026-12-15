// Bump CACHE when shipping a new app build so installed phones drop the previous shell.
const CACHE='plate-group-v4';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
function manifestFor(url){
 const g=url.searchParams.get('g')||'',p=url.searchParams.get('p')||'',ok=/^[a-z0-9]{6,16}$/.test(g)&&/^[a-z0-9]{6,16}$/.test(p);
 const manifest={name:'Plate Tracker Group',short_name:'Plate Race',scope:'./',display:'standalone',background_color:'#0b1020',theme_color:'#0b1020',icons:[{src:'icon.png',sizes:'180x180',type:'image/png'}]};
 // Omit start_url unless we know the player. A bare "./" is what iOS saves, and it drops ?g= from the Safari page.
 if(ok){
  const q=new URLSearchParams({g:g,p:p,n:url.searchParams.get('n')||'',gn:url.searchParams.get('gn')||''});
  manifest.start_url='./?'+q.toString()}
 return manifest}
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 let url;try{url=new URL(req.url)}catch(err){return}
 if(url.origin!==self.location.origin)return;
 if(url.pathname.endsWith('/manifest.json')){
  e.respondWith(new Response(JSON.stringify(manifestFor(url)),{headers:{'Content-Type':'application/manifest+json','Cache-Control':'no-store'}}));
  return}
 e.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
  if(res&&res.ok&&res.type==='basic'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}
  return res;
 }).catch(()=>caches.match(req).then(hit=>hit||Promise.reject(new Error('offline')))));
});
