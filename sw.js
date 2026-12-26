/* service worker — network-first shell so a new deploy lands on the next open */
var VERSION = 'quran-20261226a';
var SHELL = [
  './',
  'index.html',
  'app.js',
  'style.css',
  'manifest.webmanifest',
  'data/surahs.json',
  'data/reciters.json',
  'data/pages.json',
  'data/mushaf.json',
  'data/prayer.js',
  'data/adhan.js',
  'audio/adhan.mp3',
  'audio/adhan-afasy.mp3',
  'audio/adhan-suraihi.mp3',
  'audio/adhan-hamathani.mp3',
  'fonts/amiri-quran.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'data/audio.js',
  'data/adhkar.js',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'data/text/001.js',
  'data/text/002.js',
  'data/text/003.js',
  'data/text/004.js',
  'data/text/005.js',
  'data/text/006.js',
  'data/text/007.js',
  'data/text/008.js',
  'data/text/009.js',
  'data/text/010.js',
  'data/text/011.js',
  'data/text/012.js',
  'data/text/013.js',
  'data/text/014.js',
  'data/text/015.js',
  'data/text/016.js',
  'data/text/017.js',
  'data/text/018.js',
  'data/text/019.js',
  'data/text/020.js',
  'data/text/021.js',
  'data/text/022.js',
  'data/text/023.js',
  'data/text/024.js',
  'data/text/025.js',
  'data/text/026.js',
  'data/text/027.js',
  'data/text/028.js',
  'data/text/029.js',
  'data/text/030.js',
  'data/text/031.js',
  'data/text/032.js',
  'data/text/033.js',
  'data/text/034.js',
  'data/text/035.js',
  'data/text/036.js',
  'data/text/037.js',
  'data/text/038.js',
  'data/text/039.js',
  'data/text/040.js',
  'data/text/041.js',
  'data/text/042.js',
  'data/text/043.js',
  'data/text/044.js',
  'data/text/045.js',
  'data/text/046.js',
  'data/text/047.js',
  'data/text/048.js',
  'data/text/049.js',
  'data/text/050.js',
  'data/text/051.js',
  'data/text/052.js',
  'data/text/053.js',
  'data/text/054.js',
  'data/text/055.js',
  'data/text/056.js',
  'data/text/057.js',
  'data/text/058.js',
  'data/text/059.js',
  'data/text/060.js',
  'data/text/061.js',
  'data/text/062.js',
  'data/text/063.js',
  'data/text/064.js',
  'data/text/065.js',
  'data/text/066.js',
  'data/text/067.js',
  'data/text/068.js',
  'data/text/069.js',
  'data/text/070.js',
  'data/text/071.js',
  'data/text/072.js',
  'data/text/073.js',
  'data/text/074.js',
  'data/text/075.js',
  'data/text/076.js',
  'data/text/077.js',
  'data/text/078.js',
  'data/text/079.js',
  'data/text/080.js',
  'data/text/081.js',
  'data/text/082.js',
  'data/text/083.js',
  'data/text/084.js',
  'data/text/085.js',
  'data/text/086.js',
  'data/text/087.js',
  'data/text/088.js',
  'data/text/089.js',
  'data/text/090.js',
  'data/text/091.js',
  'data/text/092.js',
  'data/text/093.js',
  'data/text/094.js',
  'data/text/095.js',
  'data/text/096.js',
  'data/text/097.js',
  'data/text/098.js',
  'data/text/099.js',
  'data/text/100.js',
  'data/text/101.js',
  'data/text/102.js',
  'data/text/103.js',
  'data/text/104.js',
  'data/text/105.js',
  'data/text/106.js',
  'data/text/107.js',
  'data/text/108.js',
  'data/text/109.js',
  'data/text/110.js',
  'data/text/111.js',
  'data/text/112.js',
  'data/text/113.js',
  'data/text/114.js',
  'icons/r/01.jpg',
  'icons/r/02.jpg',
  'icons/r/04.jpg',
  'icons/r/06.jpg',
  'icons/r/07.jpg',
  'icons/r/08.jpg',
  'icons/r/09.jpg',
  'icons/r/10.jpg',
  'icons/r/11.jpg',
  'icons/r/12.jpg',
  'icons/r/13.jpg',
  'icons/r/14.jpg',
  'icons/r/15.jpg',
  'icons/r/16.jpg',
  'icons/r/17.jpg',
  'icons/r/18.jpg',
  'icons/r/19.jpg',
  'icons/r/20.jpg',
  'icons/r/21.jpg',
  'icons/r/22.jpg',
  'icons/r/23.jpg',
  'icons/r/24.jpg',
  'icons/r/25.jpg',
  'icons/r/26.jpg',
  'icons/r/27.jpg',
  'icons/r/28.jpg',
  'icons/r/29.jpg',
  'icons/r/30.jpg',
  'icons/r/31.jpg',
  'icons/r/32.jpg',
  'icons/r/33.jpg',
  'icons/r/34.jpg',
  'icons/r/35.jpg',
  'icons/r/36.jpg',
  'icons/r/37.jpg',
  'icons/r/38.jpg',
  'icons/r/39.jpg',
  'icons/r/40.jpg',
  'icons/r/41.jpg',
  'icons/r/42.jpg',
  'icons/r/43.jpg',
  'icons/p/01.jpg',
  'icons/p/02.jpg',
  'icons/p/03.jpg',
  'icons/p/04.jpg',
  'icons/p/05.jpg',
  'icons/p/06.jpg',
  'icons/p/07.jpg',
  'icons/p/08.jpg',
  'icons/p/09.jpg',
  'icons/p/10.jpg',
  'icons/p/11.jpg',
  'icons/p/12.jpg',
  'icons/p/13.jpg',
  'icons/p/14.jpg',
  'icons/p/15.jpg',
  'icons/p/16.jpg',
  'icons/p/17.jpg',
  'icons/p/18.jpg',
  'icons/p/19.jpg',
  'icons/p/20.jpg',
  'icons/p/21.jpg',
  'icons/p/22.jpg',
  'icons/p/23.jpg',
  'icons/p/24.jpg',
  'icons/p/25.jpg',
  'icons/p/26.jpg',
  'icons/p/27.jpg',
  'icons/p/28.jpg',
  'icons/p/29.jpg',
  'icons/p/30.jpg',
  'icons/p/31.jpg',
  'icons/p/32.jpg',
  'icons/p/33.jpg',
  'icons/p/34.jpg',
  'icons/p/35.jpg',
  'icons/p/36.jpg',
  'icons/p/37.jpg',
  'icons/p/38.jpg',
  'icons/p/39.jpg',
  'icons/p/40.jpg',
  'icons/p/41.jpg',
  'icons/p/42.jpg',
  'icons/p/43.jpg',
  'icons/p/44.jpg',
  'icons/p/45.jpg',
  'icons/p/46.jpg',
  'icons/p/47.jpg',
  'icons/p/48.jpg',
  'icons/p/49.jpg',
  'icons/p/50.jpg',
  'icons/m/01.jpg',
  'icons/m/02.jpg',
  'icons/m/03.jpg',
  'icons/m/04.jpg',
  'icons/m/05.jpg',
  'icons/m/06.jpg',
  'icons/m/07.jpg',
  'icons/m/08.jpg',
  'icons/m/09.jpg',
  'icons/m/10.jpg',
  'icons/m/11.jpg',
  'icons/m/12.jpg',
  'icons/m/13.jpg',
  'icons/m/14.jpg',
  'icons/m/15.jpg'
];
var NET_TIMEOUT = 2500;

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function put(cacheName, req, res) {
  if (!res || !res.ok) return;
  var copy = res.clone();
  caches.open(cacheName).then(function (c) { c.put(req, copy); });
}

/* serve from cache straight away, but fetch a fresh copy for next time */
function cacheFirst(req) {
  return caches.match(req).then(function (hit) {
    if (hit) {
      fetch(req).then(function (res) { put(VERSION, req, res); }).catch(function () {});
      return hit;
    }
    return fetch(req).then(function (res) { put(VERSION, req, res); return res; });
  });
}

/* try the network, fall back to cache if it fails or is slow */
function networkFirst(req) {
  return new Promise(function (resolve) {
    var settled = false;
    var timer = setTimeout(function () {
      if (settled) return;
      caches.match(req).then(function (hit) {
        if (settled || !hit) return;
        settled = true;
        resolve(hit);
      });
    }, NET_TIMEOUT);

    fetch(req).then(function (res) {
      clearTimeout(timer);
      put(VERSION, req, res);
      if (!settled) { settled = true; resolve(res); }
    }).catch(function () {
      clearTimeout(timer);
      caches.match(req).then(function (hit) {
        if (settled) return;
        settled = true;
        if (hit) return resolve(hit);
        if (req.mode === 'navigate') {
          return caches.match('index.html').then(function (idx) {
            resolve(idx || new Response('', { status: 504, statusText: 'offline' }));
          });
        }
        resolve(new Response('', { status: 504, statusText: 'offline' }));
      });
    });
  });
}

function adhanHref(req) {
  var scope = new URL(self.registration.scope);
  var p = new URL(req.url).pathname;
  var base = scope.pathname;
  var rel = p.indexOf(base) === 0 ? p.slice(base.length) : p.replace(/^\//, '');
  return new URL(rel, scope).href;
}

function adhanFromCache(req) {
  var key = adhanHref(req);
  return caches.match(key).then(function (hit) {
    if (!hit) {
      return fetch(key).then(function (res) {
        if (res && res.ok) put(VERSION, key, res.clone());
        return res;
      }).catch(function () { return new Response('', { status: 504, statusText: 'offline' }); });
    }
    var range = req.headers.get('range');
    return hit.arrayBuffer().then(function (buf) {
      var total = buf.byteLength, h = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes' };
      var m = range && /bytes=(\d*)-(\d*)/.exec(range);
      if (!m) { h['Content-Length'] = total; return new Response(buf, { status: 200, headers: h }); }
      var a = m[1] === '' ? Math.max(0, total - parseInt(m[2], 10)) : parseInt(m[1], 10);
      var z = (m[1] === '' || m[2] === '') ? total - 1 : Math.min(parseInt(m[2], 10), total - 1);
      if (a > z || a >= total) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + total } });
      h['Content-Range'] = 'bytes ' + a + '-' + z + '/' + total; h['Content-Length'] = z - a + 1;
      return new Response(buf.slice(a, z + 1), { status: 206, headers: h });
    });
  });
}

/* tapping a prayer notification brings the app back to the front instead of opening a second copy */
self.addEventListener('notificationclick', function (e) {
  try { e.notification.close(); } catch (err) {}
  var target = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var w = list[i];
      if (w.url && w.url.indexOf(self.registration.scope) === 0 && 'focus' in w) return w.focus();
    }
    if (clients.openWindow) return clients.openWindow(target);
  }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  // every adhan recording must play with no connection: serve it from the cache, honouring Range
  if (/\/audio\/adhan(-[a-z0-9]+)?\.mp3$/.test(url.pathname)) {
    e.respondWith(adhanFromCache(req));
    return;
  }

  // audio streams and range requests go straight to the network
  if (req.headers.has('range') || /\.(mp3|m4a|ogg|wav)$/i.test(url.pathname)) return;

  // recitation timings
  if (url.hostname === 'api.mp3quran.net') {
    e.respondWith(networkFirst(req));
    return;
  }

  // Digital Asset Links and anything under /.well-known/ must always come
  // straight from the network, never from a cache and never from the app shell.
  if (url.pathname.indexOf('/.well-known/') === 0) return;

  if (url.origin !== location.origin) return;

  // verse text and static assets never change within a build
  if (url.pathname.indexOf('/data/text/') >= 0 || url.pathname.indexOf('/fonts/') >= 0 || url.pathname.indexOf('/icons/') >= 0) {
    e.respondWith(cacheFirst(req));
    return;
  }

  e.respondWith(networkFirst(req));
});
