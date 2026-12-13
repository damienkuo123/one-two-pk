// ONE TWO PK! Step 3 release candidate. Scope-local versioned cache.
const base=new URL('./',self.registration.scope), PREFIX='marian-pk-studio:'+base.href+':', CACHE=PREFIX+'final-bf85e88ee67db896';
const FILES=["index.html", "legacy-v15.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"], urls=FILES.map(f=>new URL(f,base).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(urls.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
  const path=u.pathname===base.pathname?new URL('index.html',base).href:u.origin+u.pathname;
  if(!urls.includes(path))return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    if(e.request.mode==='navigate'){
      try{const response=await fetch(e.request);if(response.ok)return response;}catch{}
      const hit=await c.match(path);return hit||Response.error();
    }
    return (await c.match(path))||fetch(e.request);
  }));
});
