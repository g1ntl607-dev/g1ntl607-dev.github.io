const version='baqiran-ui-v3'
const assets=['/index.html','/family.webmanifest','/manager.webmanifest','/fund-180.png','/fund-192.png','/fund-512.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('baqiran-ui-')&&key!==version)await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin)return
 const page=r.mode==='navigate'&&['/','/index.html'].includes(u.pathname)
 if(!page&&!assets.slice(1).includes(u.pathname))return
 const key=page?'/index.html':u.pathname
 e.respondWith((async()=>{
   const cache=await caches.open(version)
   try {
     const res=await fetch(r)
     if(res.ok&&!res.redirected&&(!page||res.headers.get('content-type')?.includes('text/html'))){
       const copy=res.clone()
       await cache.put(key,copy).catch(()=>{})
     }
     return res
   }catch{return await cache.match(key)||Response.error()}
 })())
})
