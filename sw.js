const CACHE='foto-doc-v8';
const ASSETS=['./','./index.html'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=e.request.url;
  // нейросети и их WASM — cache-first (офлайн после первой загрузки)
  if(u.includes('cdn.jsdelivr.net')||u.includes('unpkg.com')){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
      if(resp.ok){ const clone=resp.clone(); caches.open(CACHE).then(c=>c.put(e.request,clone)); }
      return resp;
    }).catch(()=>caches.match('./'))));
    return;
  }
  // своё — network-first (обновления прилетают сразу)
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok){ const clone=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,clone)); }
    return r;
  }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./'))));
});