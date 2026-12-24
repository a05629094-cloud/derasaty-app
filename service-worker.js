const CACHE_NAME='darasty-shell-v112';
const V='20261219icon';
const APP_FILES=['./','./index.html','./owner-cards.js?v=20261219card','./fonts.css?v='+V,'./cairo-arabic.woff2?v='+V,'./cairo-latin.woff2?v='+V,'./theme.css?v=20261223bugs2','./theme-parts.css?v=20261220fix','./themes.css?v='+V,'./features.css?v='+V,'./theme.js?v='+V,'./themes.js?v='+V,'./features.js?v='+V,'./features2.js?v='+V,'./features3.js?v='+V,'./features4.js?v=20261219avatar','./features5.js?v='+V,'./features6.js?v='+V,'./features7.js?v='+V,'./features8.js?v='+V,'./features9.js?v='+V,'./features11.js?v=20261220notes','./features12.js?v=20261223polish','./auth-lamp.js?v=20261220lamp','./features5.css?v='+V,'./books.css?v=20261219cov','./polish.css?v=20261223polish7','./mock-exam.js','./study-visuals.js','./game.js','./vio-sprites.png','./ali-emblem.png','./books.js?v=20261220reader','./offline.js?v='+V,'./install-app.js?v=1','./icons.js?v='+V,'./page-navigation.js?v='+V,'./mockup-pages.js?v='+V,'./app.js?v=20261223bugs','./dialog-fix.js?v=20261220close','./supabase-config.js','./supabase-js.js?v='+V,'./manifest.json?v=icon2','./badge-exact.png','./darasty-192-v2.png','./darasty-512-v2.png','./apple-touch-icon-v2.png','./favicon.ico','./favicon-48-v2.png','./favicon-32-v2.png','./darasty-maskable-512-v2.png','./study-scene-1.svg','./study-scene-2.svg','./study-scene-3.svg','./study-scene-4.svg','./guides','./about','./faq','./contact','./privacy','./content.css','./guide-study-week','./guide-active-recall','./guide-revise-subjects','./guide-exam-anxiety','./guide-timetable','./guide-using-derasaty'];

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>Promise.all(APP_FILES.map(file=>cache.add(file==='./index.html'?new Request(file,{cache:'reload'}):file).catch(()=>null)))).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
      .catch(()=>null)
  );
});

// Offline-first shell: answer from cache immediately, refresh the copy in the background.
function freshCopy(request){
  return fetch(request).then(response=>{
    if(response&&(response.ok||response.type==='opaque')){
      const copy=response.clone();
      caches.open(CACHE_NAME).then(cache=>cache.put(request,copy)).catch(()=>null);
    }
    return response;
  }).catch(()=>null);
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;

  // Page loads: network first so a new version shows up on the first visit,
  // and the cached shell only when there is no connection.
  if(request.mode==='navigate'){
    // Only the app shell itself replaces the cached shell. Opening /guides or /about
    // used to overwrite the offline copy of index.html with that page.
    const isShell=url.pathname==='/'||url.pathname==='/index.html';
    event.respondWith(
      fetch(request).then(response=>{
        if(isShell&&response&&response.ok){
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put('./index.html',copy)).catch(()=>null);
        }
        return response;
      }).catch(()=>caches.open(CACHE_NAME).then(cache=>cache.match('./index.html')).then(cached=>cached||Response.error()))
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(cache=>cache.match(request,{ignoreSearch:false}).then(cached=>{
      if(cached){freshCopy(request);return cached;}
      return freshCopy(request).then(response=>{
        if(response)return response;
        return cache.match(request,{ignoreSearch:true}).then(loose=>loose||Response.error());
      });
    }))
  );
});

self.addEventListener('periodicsync',event=>{
  if(event.tag!=='derasaty-reminders')return;
  event.waitUntil((async()=>{
    try{
      const cache=await caches.open('derasaty-reminders');
      const response=await cache.match('/reminders.json');
      if(!response)return;
      const list=await response.json();
      const now=Date.now();
      for(const item of list){
        const at=new Date(item.at).getTime();
        if(Number.isNaN(at)||at>now||now-at>6*60*60*1000)continue;
        await self.registration.showNotification(item.title,{body:item.body,icon:'./darasty-192-v2.png',badge:'./darasty-192-v2.png',tag:item.id});
      }
    }catch{}
  })());
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{
    const open=windows.find(client=>new URL(client.url).origin===self.location.origin);
    return open?open.focus():self.clients.openWindow('./');
  }));
});
