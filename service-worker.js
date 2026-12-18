const CACHE_NAME='darasty-shell-v35';
const APP_FILES=['./','./index.html','./theme.css?v=20261218d','./theme-parts.css?v=20261218d','./themes.css?v=20261218d','./features.css?v=20261218d','./theme.js?v=20261218d','./themes.js?v=20261218d','./features.js?v=20261218d','./features2.js?v=20261218d','./features3.js?v=20261218d','./features4.js?v=20261218d','./icons.js?v=20261218d','./page-navigation.js?v=20261218d','./mockup-pages.js?v=20261218d','./app.js?v=20261218d','./supabase-config.js','./manifest.json','./badge-exact.png','./darasty-192.png','./darasty-512.png','./study-scene-1.svg','./study-scene-2.svg','./study-scene-3.svg','./study-scene-4.svg'];

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>Promise.all(APP_FILES.map(file=>cache.add(file).catch(()=>null)))).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy));}
    return response;
  }).catch(()=>caches.match(event.request).then(cached=>{
    if(cached)return cached;
    if(event.request.mode==='navigate')return caches.match('./index.html');
    return Response.error();
  })));
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{
    const open=windows.find(client=>new URL(client.url).origin===self.location.origin);
    return open?open.focus():self.clients.openWindow('./');
  }));
});

