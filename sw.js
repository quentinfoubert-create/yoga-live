// Service worker : l'application fonctionne hors ligne une fois chargée.
// - pages et scripts : réseau d'abord (les mises à jour arrivent), cache si pas de réseau ;
// - sons, corps 3D, vidéos, icônes, modèle MediaPipe : cache d'abord (fichiers qui ne changent pas).
const V = "coach-v1", SHELL = ["./", "./index.html", "./mq3d.js", "./poses3d.js", "./clips3d.js", "./manifest.webmanifest", "./vendor/three/three.module.min.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const stable = u => /\/(audio|ttf|videos|icons|vendor)\//.test(u.pathname) || /cdn\.jsdelivr\.net\/npm\/@mediapipe|storage\.googleapis\.com\/mediapipe-models|fonts\.(gstatic|googleapis)\.com/.test(u.href);
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || r.headers.has("range")) return;
  const u = new URL(r.url); if (u.origin !== location.origin && !stable(u)) return;
  if (stable(u)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === "opaque") { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
  } else {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; }).catch(() => caches.match(r).then(hit => hit || caches.match("./index.html"))));
  }
});
