// 单独保存题库和界面。即使有图片超时，断网仍可重开和答题。
const base=self.registration.scope,prefix='math-island-'+base+'-',version=prefix+'5275d6a1428f';
const filePaths=["./map.webp?rev=979a14ee","./map2.webp?rev=68576575","./map3.webp?rev=6cbedd53","./map4.webp?rev=359a332c","./map5.webp?rev=2008ba57","./map6.webp?rev=fa0760d0","./pets.webp?rev=f36f843c","./icons.webp?rev=680cf3f3","./island.webmanifest","./compass-192.png","./compass-512.png"];
const all=filePaths.map(x=>new URL(x,base).href);
const cacheFile=async(url,cache,mode='default')=>{
 const c=new AbortController(),timer=setTimeout(()=>c.abort(),18000);
 try{
   const res=await fetch(url,{signal:c.signal,cache:mode});
   if(!res.ok||res.redirected)throw Error('加载失败');
   if(url===base){
     const bytes=await res.clone().arrayBuffer();
     const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
     if(prefix+Array.from(sum.slice(0,6),n=>n.toString(16).padStart(2,'0')).join('')!==version)throw Error('游戏版本不一致')
   }
   await cache.put(url,res)
 }finally{clearTimeout(timer)}
};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 try{await cacheFile(base,cache,'force-cache')}catch{await cacheFile(base,cache,'reload')}
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k);
 for(const tab of await self.clients.matchAll())tab.postMessage('core-ready')
})()));
let inFlight;
async function getArt(){
 const cache=await caches.open(version);
 const files=all.slice();
 async function background(){
   while(files.length){
     const u=files.shift();
     try{if(!await cache.match(u))await cacheFile(u,cache)}catch{}
   }
 }
 await Promise.all([background(),background()]);
 for(const tab of await self.clients.matchAll())tab.postMessage('art-ready')
}
self.addEventListener('message',e=>{
 if(e.data==='get-art'){
   if(!inFlight)inFlight=getArt().finally(()=>{inFlight=null});
   e.waitUntil(inFlight)
 }
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return;
 const clean=url.origin+url.pathname;
 const key=clean===base||clean===new URL('index.html',base).href?base:url.href;
 if(key!==base&&!all.includes(key))return;
 e.respondWith((async()=>{
   const cache=await caches.open(version);
   const hit=await cache.match(key);
   if(hit)return hit;
   const res=await fetch(e.request);
   if(res.ok&&!res.redirected)try{await cache.put(key,res.clone())}catch{}
   return res
 })())
});
