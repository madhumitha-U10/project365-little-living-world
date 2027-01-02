const cacheName = 'evolyra-diary-121-project365';
const files = ['index.html','privacy.html','about.html','cloud-config.js?v=121','cloud-core.js?v=121','cloud-provider.js?v=121','cloud-google.js?v=121','cloud.js?v=121','app.js?v=121','diary.js?v=121','features.js?v=121','ink.js?v=121','art.js?v=121','storage.js?v=121','welcome.js?v=121','welcome.css?v=121','style.css?v=121','diary.css?v=121','logo.png','icon-192.png','icon-512.png','OpenSans-Regular.ttf','OpenSans-Semibold.ttf','OpenSans-Bold.ttf','manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(cacheName).then(c => c.addAll(files)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('evolyra-diary-')&&n!==cacheName).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET' || new URL(e.request.url).origin!==self.location.origin) return;
  if(['/oauth-callback.html','/google-auth.html','/google-auth.js'].some(s=>new URL(e.request.url).pathname.endsWith(s)))return;
  if(e.request.mode==='navigate') { e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(v=>v||caches.match('index.html'))));return; }
  if(files.some(f=>new URL(f,self.location.href).href===e.request.url)) e.respondWith(caches.match(e.request).then(v=>v||fetch(e.request)));
});
