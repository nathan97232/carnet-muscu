// Hors ligne : la page vient du réseau si possible (mises à jour automatiques), sinon du cache.
const C='carnet-muscu-1',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','barlow-400.woff2','barlow-500.woff2','barlow-600.woff2','barlow-condensed-700.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('carnet-muscu-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  const nav=q.mode==='navigate',key=nav?'./':q;
  const net=fetch(q).then(async r=>{if(r.ok){const c=await caches.open(C);await c.put(key,r.clone())}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const old=await(await caches.open(C)).match(key);
    if(!nav)return old||net;
    if(!old)return net;
    return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(r=>setTimeout(()=>r(old),2500))]); // réseau lent : cache après 2,5 s
  })());
});
