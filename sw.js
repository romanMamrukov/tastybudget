const CACHE='tastybudget-v21';
const SHELL=['./','./index.html','./style.css','./manifest.json','./assets/leaf.svg',
  './assets/chicken.webp',...Array.from({length:100},(_,i)=>'./assets/dishes/'+i+'.webp'),
  ...['app','catalog','ui','wizard','engine','state','pricing','prices-view','cooking','i18n',
    'data/retail','settings'].map(name=>'./'+name+'.js')];
const urls=new Set(SHELL.map(file=>new URL(file,self.location.href).href));
self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('tastybudget-')&&k!==CACHE)
    .map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
// Never intercept price feed or API requests. Expiry is enforced in Riga time.
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!urls.has(event.request.url))return;
  event.respondWith(caches.open(CACHE).then(async c=>await c.match(event.request)||fetch(event.request)));
});
