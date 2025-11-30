const CACHE="finanzas-v4-cache";
const ASSETS=[
  "./","./index.html","./registro.html","./manifest.webmanifest","./service-worker.js",
  "./assets/css/styles.css",
  "./assets/js/anime-lite.js","./assets/js/micro.js","./assets/js/app.js","./assets/js/i18n.js",
  "./assets/img/icon-192.png","./assets/img/icon-512.png",
  "./excel/Finanzas_Familia_Template_v2.xlsx"
];
self.addEventListener("install",(e)=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",(e)=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(k=>k!==CACHE?caches.delete(k):null))).then(()=>self.clients.claim())));
self.addEventListener("fetch",(e)=>e.respondWith(
  caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    const copy=res.clone();
    caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});
    return res;
  }).catch(()=>r))
));