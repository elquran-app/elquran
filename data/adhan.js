/* Adhan: prayer times on the device, a bundled adhan recording, and the settings.
   Everything here works with no network: the times are computed locally and the
   adhan file travels inside the app at audio/adhan.mp3. */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  var NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  var CFG_KEY = 'adhanCfg';
  /* The adhan recordings. Every one is a complete call, free to use, and the
     licence and source of each is printed in the app under the picker. */
  var MUEZZINS = [
    { id: 'harak', name: 'عبد الناصر حرك', where: 'مصر', file: 'audio/adhan.mp3',
      licence: 'ملكية عامة (Public Domain Mark 1.0)',
      source: 'archive.org/details/adhan-from-egypt-abdulnasser-harak' },
    { id: 'afasy', name: 'مشاري راشد العفاسي', where: 'الكويت · أذان الفجر', file: 'audio/adhan-afasy.mp3',
      licence: 'ملكية عامة (Public Domain Mark 1.0)',
      source: 'archive.org/details/adhan.notifications' },
    { id: 'suraihi', name: 'عبدالمجيد السريحي', where: 'مؤذن مسجد قباء · المدينة', file: 'audio/adhan-suraihi.mp3',
      licence: 'ملكية عامة (Public Domain Mark 1.0)',
      source: 'archive.org/details/zied_hadj_hassen1' },
    { id: 'hamathani', name: 'ماجد الحمذاني', where: 'السعودية', file: 'audio/adhan-hamathani.mp3',
      licence: 'ملكية عامة (Public Domain Mark 1.0)',
      source: 'archive.org/details/adhan.notifications' }
  ];
  function muezzin(id) {
    for (var i = 0; i < MUEZZINS.length; i++) if (MUEZZINS[i].id === id) return MUEZZINS[i];
    return MUEZZINS[0];
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var DEFAULT_CFG = {
    on: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    mode: 'adhan',         // 'adhan' = the full call, 'notify' = a short chime
    muezzin: 'harak'       // which recording calls
  };

  function getCfg() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_CFG));
      var c = JSON.parse(raw);
      if (!c.on) c.on = {};
      PRAYERS.forEach(function (p) { if (typeof c.on[p] !== 'boolean') c.on[p] = true; });
      if (c.mode !== 'adhan' && c.mode !== 'notify') c.mode = 'adhan';
      c.muezzin = muezzin(c.muezzin).id;
      return c;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_CFG)); }
  }
  function setCfg(c) { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) {} pushToShell(); }

  /* the packaged shell reads this and schedules the phone-level notification */
  function pushToShell() {
    var c = getCfg();
    var times = {};
    try {
      var t = window.PrayerTimes.timesFor(new Date());
      PRAYERS.forEach(function (p) { times[p] = t[p].toISOString(); });
    } catch (e) {}
    var payload = { times: times, audio: adhanSrc(), adhanFile: adhanSrc(), mode: c.mode, on: c.on, tz: 'Africa/Cairo' };
    try { if (window.AndroidBridge && window.AndroidBridge.setAdhan) window.AndroidBridge.setAdhan(JSON.stringify(payload)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('adhan-config', { detail: payload })); } catch (e) {}
    return payload;
  }

  function clock(d) {
    var h = d.getHours(), m = d.getMinutes();
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return ar(h12) + ':' + ar(pad2(m)) + ' ' + suffix;
  }

  function untilText(ms) {
    var mins = Math.max(0, Math.round(ms / 60000));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h > 0) return 'بعد ' + ar(h) + ' س ' + ar(m) + ' د';
    return 'بعد ' + ar(m) + ' د';
  }

   Everything here works with no network: the times are computed locally and the
   adhan file travels inside the app at audio/adhan.mp3. */
(function () {
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR.charAt(+d); }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  var NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  var PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  var CFG_KEY = 'adhanCfg';
  /* The adhan recordings. Every one is a complete call, free to use, and the
     licence and source of each is printed in the app under the picker. */
  var MUEZZINS = [
    { id: 'harak', name: 'عبد الناصر حرك', where: 'مصر', file: 'audio/adhan.mp3',
      licence: 'ملكية عامة (Public Domain Mark 1.0)',
      source: 'archive.org/details/adhan-from-egypt-abdulnasser-harak' },
    { id: 'afasy', name: 'مشاري راشد العفاسي', where: 'الكويت · أذان الفجر', file: 'audio/adhan-afasy.mp3',
      licence: 'ملكية عامة (Public Domain Mark 1.0)',
      source: 'archive.org/details/adhan.notifications' },
    { id: 'suraihi', name: 'عبدالمجيد السريحي', where: 'مؤذن مسجد قباء · المدينة', file: 'audio/adhan-suraihi.mp3',
      licence: 'ملكية عامة (Public Domain Mark 1.0)',
      source: 'archive.org/details/zied_hadj_hassen1' },
    { id: 'hamathani', name: 'ماجد الحمذاني', where: 'السعودية', file: 'audio/adhan-hamathani.mp3',
      licence: 'ملكية عامة (Public Domain Mark 1.0)',
      source: 'archive.org/details/adhan.notifications' }
  ];
  function muezzin(id) {
    for (var i = 0; i < MUEZZINS.length; i++) if (MUEZZINS[i].id === id) return MUEZZINS[i];
    return MUEZZINS[0];
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var DEFAULT_CFG = {
    on: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    mode: 'adhan',         // 'adhan' = the full call, 'notify' = a short chime
    muezzin: 'harak'       // which recording calls
  };

  function getCfg() {
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_CFG));
      var c = JSON.parse(raw);
      if (!c.on) c.on = {};
      PRAYERS.forEach(function (p) { if (typeof c.on[p] !== 'boolean') c.on[p] = true; });
      if (c.mode !== 'adhan' && c.mode !== 'notify') c.mode = 'adhan';
      c.muezzin = muezzin(c.muezzin).id;
      return c;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULT_CFG)); }
  }
  function setCfg(c) { try { localStorage.setItem(CFG_KEY, JSON.stringify(c)); } catch (e) {} pushToShell(); }

  /* the packaged shell reads this and schedules the phone-level notification */
  function pushToShell() {
    var c = getCfg();
    var times = {};
    try {
      var t = window.PrayerTimes.timesFor(new Date());
      PRAYERS.forEach(function (p) { times[p] = t[p].toISOString(); });
    } catch (e) {}
    var payload = { times: times, audio: adhanSrc(), adhanFile: adhanSrc(), mode: c.mode, on: c.on, tz: 'Africa/Cairo' };
    try { if (window.AndroidBridge && window.AndroidBridge.setAdhan) window.AndroidBridge.setAdhan(JSON.stringify(payload)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('adhan-config', { detail: payload })); } catch (e) {}
    return payload;
  }

  function clock(d) {
    var h = d.getHours(), m = d.getMinutes();
    var suffix = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return ar(h12) + ':' + ar(pad2(m)) + ' ' + suffix;
  }

  function untilText(ms) {
    var mins = Math.max(0, Math.round(ms / 60000));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (h > 0) return 'بعد ' + ar(h) + ' س ' + ar(m) + ' د';
    return 'بعد ' + ar(m) + ' د';
  }

  /* ---------- sound ---------- */
  var audio = null;
  function adhanSrc() { return muezzin(getCfg().muezzin).file; }
  function playAdhan() {
    try {
      var src = adhanSrc();
      if (!audio || audio.getAttribute('data-src') !== src) {
        audio = new Audio(src);
        audio.preload = 'auto';
        audio.setAttribute('data-src', src);
        window.__adhanAudio = audio;
      }
      audio.currentTime = 0;
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  function stopAdhan() { try { if (audio) { audio.pause(); audio.currentTime = 0; } } catch (e) {} }

  function chime() {
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      var ctx = new C();
      var now = ctx.currentTime;
      [880, 660].forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, now + i * 0.35);
        g.gain.linearRampToValueAtTime(0.22, now + i * 0.35 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.35 + 0.32);
        o.connect(g); g.connect(ctx.destination);
        o.start(now + i * 0.35); o.stop(now + i * 0.35 + 0.34);
      });
      setTimeout(function () { try { ctx.close(); } catch (e) {} }, 1400);
    } catch (e) {}
  }


  /* ---------- system notifications, where the browser allows them ----------
     A page cannot wake a closed browser: there is no push server behind this app,
     and Android freezes a background tab exactly the way it froze the app. So a
     notification goes out while the page is alive - open, or a background tab -
     and nothing is posted when the tab is gone. On Android the notification must
     come from the service worker: the page's own Notification constructor throws
     there. The window is 5 minutes, because a background tab's timer is throttled
     to about once a minute and a 60 second window would be missed. */
  var NOTIFIED_KEY = 'adhanNotified';
  var NOTIFY_WINDOW_MS = 5 * 60000;

  function notifySupported() {
    try { return typeof Notification !== 'undefined' && !!Notification; } catch (e) { return false; }
  }
  function notifyPermission() {
    try { return notifySupported() ? Notification.permission : 'unsupported'; } catch (e) { return 'unsupported'; }
  }
  function askNotifyPermission(cb) {
    if (!notifySupported()) { if (cb) cb('unsupported'); return; }
    try {
      var r = Notification.requestPermission(function (s) { if (cb) cb(s); });
      if (r && r.then) r.then(function (s) { if (cb) cb(s); });
    } catch (e) { if (cb) cb('denied'); }
  }
  function postNotification(title, body, tag) {
    if (notifyPermission() !== 'granted') return false;
    var opts = {
      body: body,
      tag: tag,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      requireInteraction: true,
      vibrate: [300, 120, 300],
      data: { url: (typeof location !== 'undefined' ? location.href : './') }
    };
    function plain() { try { new Notification(title, opts); } catch (e) {} }
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
        navigator.serviceWorker.getRegistration().then(function (reg) {
          if (reg && reg.showNotification) {
            try { reg.showNotification(title, opts); } catch (e) { plain(); }
          } else {
            plain();
          }
        }).catch(plain);
        return true;
      }
    } catch (e) {}
    plain();
    return true;
  }
  function notifiedState(today) {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(NOTIFIED_KEY) || 'null'); } catch (e) { s = null; }
    if (!s || s.day !== today) s = { day: today, fired: {} };
    return s;
  }
  /* one notification per prayer per Cairo day, and only if the page is awake at the time */
  function tickNotify() {
    var now = new Date();
    var c = window.PrayerTimes.cairoDate(now);
    var today = c.y + '-' + c.m + '-' + c.d;
    var s = notifiedState(today);
    var t = window.PrayerTimes.timesFor(now);
    var cfg = getCfg();
    PRAYERS.forEach(function (p) {
      if (!cfg.on[p] || s.fired[p]) return;
      var diff = now - t[p];
      if (diff < 0 || diff > NOTIFY_WINDOW_MS) return;
      s.fired[p] = 1;
      postNotification('أذان ' + NAMES[p], 'حان الآن وقت ' + NAMES[p] + ' · ' + clock(t[p]), 'adhan-' + p);
    });
    try { localStorage.setItem(NOTIFIED_KEY, JSON.stringify(s)); } catch (e) {}
  }

  /* ---------- the scheduler: fires while the app is open ---------- */
  var lastFired = '';
  function tick() {
    var cfg = getCfg();
    var now = new Date();
    var t = window.PrayerTimes.timesFor(now);
    PRAYERS.forEach(function (p) {
      var at = t[p];
      var diff = now - at;
      if (diff >= 0 && diff < 60000 && cfg.on[p]) {
        var stamp = p + at.toDateString();
        if (lastFired === stamp) return;
        lastFired = stamp;
        if (cfg.mode === 'adhan') playAdhan(); else chime();
      }
    });
    tickNotify();
  }

  /* ---------- the screen ---------- */
  function view() {
    var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    var cfg = getCfg();
    var now = new Date();
    var nx = window.PrayerTimes.next(now);
    /* the list is the day the next prayer belongs to, so the next row and the
       card are the same instant and can never show two different minutes.
       After isha that day is tomorrow, and the header says so. */
    var t = window.PrayerTimes.timesFor(nx.at);
    var c1 = window.PrayerTimes.cairoDate(now), c2 = window.PrayerTimes.cairoDate(nx.at);
    var isTomorrow = (c1.y !== c2.y || c1.m !== c2.m || c1.d !== c2.d);

    var s = el('div', 'adhan-screen');

    var head = el('div', 'adhan-head');
    head.innerHTML = '<div class="ah-k">مواقيت الصلاة</div><div class="ah-city">القاهرة</div>' +
      (isTomorrow ? '<div class="ah-day">مواقيت الغد</div>' : '');
    s.appendChild(head);

    var nextCard = el('div', 'adhan-next');
    nextCard.innerHTML =
      '<div class="an-l">الصلاة القادمة</div>' +
      '<div class="an-n">' + NAMES[nx.key] + '</div>' +
      '<div class="an-t">' + clock(nx.at) + '</div>' +
      '<div class="an-u" id="anU">' + untilText(nx.at - now) + '</div>';
    s.appendChild(nextCard);

    var list = el('div', 'adhan-times');
    window.PrayerTimes.ORDER.forEach(function (p) {
      var row = el('div', 'at-row' + (p === nx.key ? ' on' : ''));
      row.innerHTML = '<span class="at-n">' + NAMES[p] + '</span><span class="at-v">' + clock(t[p]) + '</span>';
      list.appendChild(row);
    });
    s.appendChild(list);

    var sec1 = el('div', 'adhan-sec');
    sec1.appendChild(el('div', 'as-h', 'الأذان في'));
    var chips = el('div', 'as-chips');
    PRAYERS.forEach(function (p) {
      var b = el('button', 'as-chip' + (cfg.on[p] ? ' on' : ''), NAMES[p]);
      b.onclick = function () { cfg.on[p] = !cfg.on[p]; setCfg(cfg); render(); };
      chips.appendChild(b);
    });
    sec1.appendChild(chips);
    s.appendChild(sec1);

    var sec2 = el('div', 'adhan-sec');
    sec2.appendChild(el('div', 'as-h', 'شكل التنبيه'));
    var modes = el('div', 'as-modes');
    var m1 = el('button', 'as-mode' + (cfg.mode === 'adhan' ? ' on' : ''), 'أذان كامل');
    var m2 = el('button', 'as-mode' + (cfg.mode === 'notify' ? ' on' : ''), 'تنبيه قصير');
    m1.onclick = function () { cfg.mode = 'adhan'; setCfg(cfg); render(); };
    m2.onclick = function () { cfg.mode = 'notify'; setCfg(cfg); render(); };
    modes.appendChild(m1); modes.appendChild(m2);
    sec2.appendChild(modes);
    s.appendChild(sec2);

    var sec3 = el('div', 'adhan-sec');
    sec3.appendChild(el('div', 'as-h', 'المؤذن'));
    var pick = el('div', 'as-list');
    MUEZZINS.forEach(function (m) {
      var b = el('button', 'as-item' + (cfg.muezzin === m.id ? ' on' : ''));
      b.innerHTML = '<span class="ai-radio"></span><span class="ai-t"><b>' + esc(m.name) +
        '</b><small>' + esc(m.where) + '</small></span>';
      b.onclick = function () {
        if (cfg.muezzin === m.id) return;
        cfg.muezzin = m.id;
        setCfg(cfg);
        stopAdhan();
        try { fetch(m.file).catch(function () {}); } catch (e) {}
        render();
      };
      pick.appendChild(b);
    });
    sec3.appendChild(pick);
    s.appendChild(sec3);

    var test = el('button', 'adhan-test', 'اسمع الأذان');
    var playing = false;
    test.onclick = function () {
      if (playing) { stopAdhan(); playing = false; test.textContent = 'اسمع الأذان'; test.classList.remove('on'); return; }
      if (cfg.mode === 'adhan') playAdhan(); else chime();
      playing = true; test.textContent = 'إيقاف'; test.classList.add('on');
      if (audio) audio.onended = function () { playing = false; test.textContent = 'اسمع الأذان'; test.classList.remove('on'); };
    };
    s.appendChild(test);

    /* the browser notification switch. The Android shell has no Notification API,
       so this whole block stays invisible inside the app. */
    if (notifySupported()) {
      var sec4 = el('div', 'adhan-sec');
      sec4.appendChild(el('div', 'as-h', 'التنبيه على التليفون'));
      var perm = notifyPermission();
      var nb;
      if (perm === 'granted') {
        nb = el('button', 'adhan-test', 'التنبيهات مفعّلة · جرّبي');
        nb.onclick = function () {
          postNotification('تنبيه تجربة', 'التنبيهات شغالة على المتصفح. الأذان هيوصلك مع الصلوات الخمس والتطبيق مفتوح.', 'adhan-test');
        };
      } else if (perm === 'denied') {
        nb = el('button', 'adhan-test', 'التنبيهات مقفولة من إعدادات المتصفح');
        nb.disabled = true;
      } else {
        nb = el('button', 'adhan-test', 'فعّلي التنبيهات');
        nb.onclick = function () { askNotifyPermission(function () { render(); }); };
      }
      sec4.appendChild(nb);
      s.appendChild(sec4);
    }

    var foot = el('div', 'adhan-foot');
    var credits = '<div class="adhan-credits">' + MUEZZINS.map(function (m) {
      return '<div class="ac-row"><b>' + esc(m.name) + '</b> · ' + esc(m.licence) +
        '<br>' + esc(m.source) + '</div>';
    }).join('') + '</div>';
    foot.innerHTML = 'المواقيت تُحسب على الجهاز بطريقة الهيئة المصرية العامة للمساحة، وبتوقيت القاهرة.<br>' +
      'الأذان ملف مدمج في التطبيق، يعمل بدون إنترنت.' + credits;
    s.appendChild(foot);

    function render() {
      var host = s.parentNode;
      if (host) host.replaceChild(view(), s);
    }
    return s;
  }

  setInterval(tick, 15000);
  setTimeout(function () { pushToShell(); }, 2500);

  window.Adhan = { view: view, getCfg: getCfg, setCfg: setCfg, play: playAdhan, stop: stopAdhan, config: pushToShell,
    tick: tickNotify, notifyPermission: notifyPermission, askNotify: askNotifyPermission,
    muezzins: MUEZZINS, muezzin: function () { return getCfg().muezzin; },
    times: function () { return window.PrayerTimes.timesFor(new Date()); } };
})();
