const CACHE='mif-consult-local-ai-photos-v14';
const FILES=[
 './','./index.html','./styles.css','./app.js','./manifest.webmanifest',
 './foundation-logo.png','./foundation-mark.png','./icon-192.png','./icon-512.png',
 './icon-maskable-512.png','./apple-touch-icon.png','./favicon-32.png',
 './images/01-aqiqah.jpg','./images/02-nikah.jpg','./images/03-janazah.jpg',
 './images/04-graduation.jpg','./images/05-walimah.jpg','./images/06-hadhaqatul-quran.jpg',
 './images/07-special-supplication.jpg','./images/08-islamic-guidance.jpg',
 './images/09-other-service.jpg'
];
self.addEventListener('install',event=>event.waitUntil(
 caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('mif-consult-')&&key!==CACHE).map(key=>caches.delete(key))))
 .then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
  if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
  return response;
 })));
});
