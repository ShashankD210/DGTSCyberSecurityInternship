/* Offline support. Network first, so updates always win when online; the cache is only a fallback.
   Same-origin GET requests only. Nothing from the user's progress is ever cached (it lives in localStorage). */
const CACHE='cyberint-v1.1.4';
const CORE=['./','landing.html','index.html','login.html','assets/styles.css','assets/auth.js','assets/api-client.js','assets/session-ui.js','assets/login.js','assets/firebase.js','assets/data.js','assets/app.js','assets/icon.svg','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
