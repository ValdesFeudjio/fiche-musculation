// Réseau d'abord (pour recevoir les mises à jour), copie locale si la salle capte mal.
const C='fiche-v2',F=['./','index.html','style.css','figures.js','programme.js','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fiche-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=e.request.url,font=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
  if(e.request.method!=='GET'||!(font||u.startsWith(self.registration.scope)))return;
  const net=fetch(e.request).then(r=>{if(r.ok||(font&&r.type==='opaque')){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  if(font){e.respondWith(caches.match(e.request).then(r=>{if(r){net.catch(()=>{});return r}return net}));return}
  const late=new Promise((_,no)=>setTimeout(no,3000));
  e.respondWith(Promise.race([net,late]).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||net)));
});
