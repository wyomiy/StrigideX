const key='sx3-cloud-cbae42bc1495173607bf',local=["./", "./login.js", "./index.html", "./client.js", "./supabase.js", "./icon.svg", "./manifest.webmanifest", "./mask.png", "./pwa192.png", "./pwa512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(local))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==key&&k.startsWith('sx3-'))await caches.delete(k);await clients.claim()})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin||!local.some(p=>new URL(p,self.registration.scope).pathname===u.pathname))return
 e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
})
self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())})
