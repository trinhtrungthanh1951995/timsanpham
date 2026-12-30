const A='app-v1',I='img-v1',F=['./','index.html','app.js','xlsx.full.min.js','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(A).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(new URL(r.url).origin===location.origin)e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(A).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true})));
 else if(r.destination==='image')e.respondWith(caches.open(I).then(async c=>{const h=await c.match(r);if(h)return h;const x=await fetch(r);if(x.ok||x.type==='opaque'){await c.put(r,x.clone()).catch(()=>{});const k=await c.keys();if(k.length>600)await c.delete(k[0])}return x}))});
