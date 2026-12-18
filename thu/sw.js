// Backload WMS DEV — service worker (tools/pwa-assets.js). Bản đóng gói 20261218082101.
// Chỉ lưu khung (biểu tượng, trang "Không có kết nối"). Không lưu dữ liệu, không chạm tới API (khác tên miền).
const CACHE = "bl-dev-20261218082101";
const SHELL = ['offline.html', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'manifest.webmanifest'];
const SKIP = "";
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.indexOf("bl-dev-") === 0 && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // API, thư viện ngoài: để trình duyệt tự xử lý
  const base = new URL('./', self.registration.scope).pathname;
  if (SKIP && url.pathname.indexOf(base + SKIP) === 0) return; // bản thử có service worker riêng
  if (req.mode === 'navigate') {                               // mở trang: luôn lấy bản mới nhất; mất mạng → offline.html
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
      .catch(() => caches.match(new URL('offline.html', self.registration.scope).href)));
    return;
  }
  if (url.pathname.endsWith('version.json')) return;           // kiểm tra bản mới: luôn hỏi máy chủ
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
