// 只缓存本游戏的固定资源，存档始终保存在浏览器本地。
const prefix='math-island-'+self.registration.scope+'-',cacheKey=prefix+'e7f285b7c28c';
const files=["./","island.webmanifest","compass-192.png","compass-512.png","map.webp","map2.webp","map3.webp","map4.webp","map5.webp","map6.webp","pets.webp","icons.webp"].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheKey).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheKey)await caches.delete(k);
  await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);url.hash='';url.search='';
  const key=url.href===new URL('index.html',self.registration.scope).href?files[0]:url.href;
  if(files.includes(key))event.respondWith(caches.open(cacheKey).then(async cache=>(await cache.match(key))||fetch(event.request)))
})
