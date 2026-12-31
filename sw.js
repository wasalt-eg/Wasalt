const C='wasalt-v3';
const LOCAL=['./','index.html','manifest.json','icon-192-v2.png'];
const LIBS=['app','auth','firestore'].map(n=>`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`);
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled([...LOCAL,...LIBS].map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('wasalt')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  const own=u.origin===location.origin,cdn=['www.gstatic.com','fonts.gstatic.com','fonts.googleapis.com'].includes(u.hostname);
  if(r.method!=='GET'||!(own||cdn))return;
  const save=res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,copy)))}return res};
  // ملفات المنصة: النت الأول عشان التحديثات توصل، ولو مفيش نت من المحفوظ
  if(own)e.respondWith(fetch(r).then(save).catch(async()=>await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await caches.match('index.html'))||Response.error()));
  else e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(save)));
});
