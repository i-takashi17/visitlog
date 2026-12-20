// 訪問ログ: アプリ本体と外部部品(地図・PowerPoint)を端末にキャッシュして、電波がなくても起動できるようにする
const V="visitlog-v1";
const CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.hostname.endsWith("openstreetmap.org"))return;           // 地図タイルは保存しない(通常通信)
  if(u.hostname.endsWith("dropbox.com")||u.hostname.endsWith("dropboxapi.com"))return; // Dropbox 通信はキャッシュしない
  const same=u.origin===location.origin;
  if(same){ // 自分のファイル: ネット優先、だめなら保存分
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./index.html"))));
  }else{    // 外部の部品: 保存分優先
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));
  }
});
