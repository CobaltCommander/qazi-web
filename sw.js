// Qazi заказы: сохраняет само приложение на телефоне, чтобы оно открывалось без задержки и без сети.
// Данные заказов идут напрямую в Firebase и здесь не кэшируются.
const CACHE = "qazi-v1";
const SHELL = ["./", "./index.html", "./app.js", "./config.js", "./manifest.webmanifest", "./icon-180.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("qazi-") && k !== CACHE && k !== "qazi-ocr").map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // распознавание: большие файлы, берём из кэша после первой загрузки
  if (u.pathname.includes("/ocr/")) {
    e.respondWith(caches.open("qazi-ocr").then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
    return;
  }
  // приложение: сначала сеть (свежая версия), без сети из кэша
  e.respondWith(fetch(e.request).then((n) => { if (n.ok) caches.open(CACHE).then((c) => c.put(e.request, n.clone())); return n; }).catch(() => caches.match(e.request).then((r) => r || caches.match("./index.html"))));
});
