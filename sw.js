/* StoryDesk service worker. Her sürümde V değerini artır (StoryDesk Edition ile aynı). */
const V='storydesk-5.2';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./privacy.html'];
/* kurulum: dosyaları tarayıcının HTTP önbelleğini atlayarak indir (eski kopya takılmasın) */
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const u=new URL(req.url);
 if(u.origin!==location.origin)return;
 /* sayfa açılışları: önce ağdaki en yeni sürüm (4 sn içinde gelmezse ya da internet yoksa önbellek) */
 if(req.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html')){
  const net=fetch(req,{cache:'no-cache'}).then(res=>{if(res&&res.ok&&res.type==='basic'){const cp=res.clone();caches.open(V).then(c=>c.put(req,cp))}return res});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net,new Promise((_,rej)=>setTimeout(rej,4000))]).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
  return;
 }
 /* diğer dosyalar (simge, manifest...): önce önbellek */
 e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{if(res&&res.ok&&res.type==='basic'){const cp=res.clone();caches.open(V).then(c=>c.put(req,cp))}return res}).catch(()=>caches.match('./index.html'))));
});
