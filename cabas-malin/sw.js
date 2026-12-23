// Cabas Malin : s'ouvre même sans réseau (en magasin). Uniquement dans /cabas-malin/.
const C='cabas-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.webmanifest','icon-192.png?v=2'].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cabas-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(()=>rafraichir()))});
// Une seule fois : les pages déjà ouvertes avec l'ancien logo (celui de Noesia) se rechargent toutes seules.
const LOGO='cabas-logo.ico';
async function rafraichir(){const c=await caches.open(C);if(await c.match(LOGO))return;
 const x=await fetch(LOGO,{cache:'reload'});if(!x.ok)return;await c.put(LOGO,x);
 const l=await self.clients.matchAll({type:'window'});for(const w of l)w.navigate(w.url).catch(()=>{})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const scope=new URL(self.registration.scope).pathname;if(!u.pathname.startsWith(scope))return;
 if(u.pathname.includes('/img/')){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x})));return}
 e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r).then(h=>h||caches.match('./'))))});
