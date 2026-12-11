/* ================= القرآن الكريم — app ================= */
(function () {
  'use strict';

  var API = 'https://api.mp3quran.net/v4';
  var PAGES_BASE = 'https://www.mp3quran.net/api/quran_pages_arabic/';
  var TOTAL_PAGES = 604;

  var ST = {
    surahs: [],          // [{n,name,code,ayahs,rev,juz}]
    reciters: [],        // [{code,name,latin,style,timings,base,files,duration,famous}]
    byCode: {},
    pages: {},           // surah -> page
    mushaf: {},          // page -> [[surah, from, to], ...]
    textCache: {},
    timCache: {},
    query: '',
    tab: 'reciters',
    ready: false
  };

  /* ---------- storage ---------- */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- helpers ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad3(n) { return String(n).padStart(3, '0'); }
  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + String(s).padStart(2, '0');
  }
  var AR_DIGITS = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function arNum(n) { return String(n).split('').map(function (c) { return AR_DIGITS[+c] !== undefined ? AR_DIGITS[+c] : c; }).join(''); }
  function toast(msg) {
    var t = el('div', 'toast', esc(msg));
    document.body.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; }, 1700);
    setTimeout(function () { t.remove(); }, 2100);
  }
  function getJSON(url, opts) {
    return fetch(url, opts).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  /* ---------- icons ---------- */
  var I = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    chev: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
    play: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.53.85l10-6.5a1 1 0 000-1.7l-10-6.5A1 1 0 008 5.5z"/></svg>',
    pause: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
    next: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5.6v12.8a.9.9 0 001.4.75l9-6.4a.9.9 0 000-1.5l-9-6.4A.9.9 0 006 5.6z"/><rect x="17.5" y="5" width="2.2" height="14" rx="1"/></svg>',
    prev: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M18 5.6v12.8a.9.9 0 01-1.4.75l-9-6.4a.9.9 0 010-1.5l9-6.4a.9.9 0 011.4.75z"/><rect x="4.3" y="5" width="2.2" height="14" rx="1"/></svg>',
    share: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>',
    repeat: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 01-4 4H3"/></svg>',
    eye: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M1.8 12S5.4 5.5 12 5.5 22.2 12 22.2 12 18.6 18.5 12 18.5 1.8 12 1.8 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.5 10.5 0 0112 19.5C5.4 19.5 1.8 12 1.8 12a19 19 0 015.2-5.6"/><path d="M9.9 5.2A10 10 0 0112 5c6.6 0 10.2 7 10.2 7a19 19 0 01-2.7 3.6"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/><path d="M2 2l20 20"/></svg>',
    book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.5 5.2 8.4 4.6 5 4.6v13c3.4 0 5.5.6 7 1.9 1.5-1.3 3.6-1.9 7-1.9v-13c-3.4 0-5.5.6-7 1.9z"/><path d="M12 6.5v13"/></svg>',
    list: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    trash: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M9 7V5.2A1.2 1.2 0 0110.2 4h3.6A1.2 1.2 0 0115 5.2V7"/><path d="M6.5 7l.8 12a1.5 1.5 0 001.5 1.4h6.4a1.5 1.5 0 001.5-1.4L17.5 7"/><path d="M10 11v5M14 11v5"/></svg>',
    star: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l1.84 6.57 5.94-3.35-3.35 5.94L23 12l-6.57 1.84 3.35 5.94-5.94-3.35L12 23l-1.84-6.57-5.94 3.35 3.35-5.94L1 12l6.57-1.84-3.35-5.94 5.94 3.35z"/></svg>',
    mosque: '<svg width="44" height="44" viewBox="0 0 64 64" fill="currentColor"><path d="M32 6c-3.2 3.4-5 6.6-5 9.6 0 3 2.2 5.4 5 6.9 2.8-1.5 5-3.9 5-6.9 0-3-1.8-6.2-5-9.6z" opacity=".95"/><path d="M11 27c-1.8 2-2.8 3.8-2.8 5.6 0 1.7 1.2 3.1 2.8 4 1.6-.9 2.8-2.3 2.8-4 0-1.8-1-3.6-2.8-5.6z" opacity=".8"/><path d="M53 27c-1.8 2-2.8 3.8-2.8 5.6 0 1.7 1.2 3.1 2.8 4 1.6-.9 2.8-2.3 2.8-4 0-1.8-1-3.6-2.8-5.6z" opacity=".8"/><path d="M18 32.5c0-2.5 1.2-4.4 3-5.8v-3.2a2 2 0 114 0v1.9c1.8-.8 3.8-1.2 7-1.2s5.2.4 7 1.2v-1.9a2 2 0 114 0v3.2c1.8 1.4 3 3.3 3 5.8V53H18V32.5z" opacity=".95"/><path d="M29 53v-7.5a3 3 0 016 0V53h-6z" fill="#100d08"/><path d="M22 38h4v6h-4zM38 38h4v6h-4z" fill="#100d08" opacity=".55"/><rect x="14" y="53" width="36" height="3" rx="1.2" opacity=".9"/></svg>'
  };

  /* ---------- boot ---------- */
  function boot() {
    var app = document.getElementById('app');
    app.innerHTML = '<div class="screen"><div class="load-row"><span class="spin"></span> جاري التحميل…</div></div>';
    Promise.all([
      getJSON('data/surahs.json'),
      getJSON('data/reciters.json'),
      getJSON('data/pages.json').catch(function () { return {}; }),
      getJSON('data/mushaf.json').catch(function () { return {}; })
    ]).then(function (res) {
      ST.surahs = res[0];
      ST.reciters = res[1];
      ST.pages = res[2] || {};
      ST.mushaf = res[3] || {};
      ST.reciters.forEach(function (r) { ST.byCode[r.code] = r; });
      ST.ready = true;
      dlLoad();
      if (!location.hash) history.replaceState(null, '', '#/');
      render();
      window.addEventListener('hashchange', render);
      registerSW();
    }).catch(function (e) {
      app.innerHTML = '<div class="screen"><div class="empty">مش قادر أحمّل البيانات.<br><small>' + esc(e.message) + '</small><br><br><button class="chip" onclick="location.reload()">جرّب تاني</button></div></div>';
    });
  }

  /* ---------- desktop: wide screens only. The phone layout below is untouched. ---------- */
  var DESK_MQ = null;
  try { DESK_MQ = window.matchMedia('(min-width:1100px)'); } catch (e) {}
  function isDesk() {
    if (!DESK_MQ || !DESK_MQ.matches) return false;
    if (window.QuranApp && window.QuranApp.isNative) return false;  // the packaged app keeps the phone layout
    return true;
  }

  var D = { rail: null, dock: null, railKey: '', on: null };

  function deskRemove() {
    if (D.rail) { D.rail.remove(); D.rail = null; }
    if (D.dock) { D.dock.remove(); D.dock = null; }
    var dsb = document.getElementById('dskSb'); if (dsb) dsb.remove();
    D.sb = null;
    D.railKey = '';
    D.shellKey = '';
    document.body.classList.remove('desk');
    document.body.classList.remove('has-dock');
    document.documentElement.classList.remove('desk');
  }

  function deskNavKey(route) {
    var p = route.parts;
    if (p[0] === 'mushaf') return 'mushaf';
    if (p[0] === 'r' || p[0] === 'p') return 'reciters';
    if (p[0] === 'credits') return 'credits';
    if (p[0] === 'azk') return 'adhkar';
    return ST.tab;
  }

  function deskGo(k) {
    if (k === 'mushaf') { location.hash = '#/mushaf/' + (lsGet('lastPage', 1) || 1); return; }
    if (k === 'adhkar') { location.hash = '#/azk'; return; }
    ST.tab = k;
    if (location.hash === '#/' || location.hash === '') render();
    else location.hash = '#/';
  }

  function deskActiveCode(route) {
    var p = route.parts;
    if ((p[0] === 'r' || p[0] === 'p') && p[1]) return p[1];
    if (p[0] === 'azk' && p[1]) return p[1];
    return '';
  }

  function deskRow(r, active) {
    var b = reciterRow(r);
    b.classList.add('dr-item');
    if (active && r.code === active) b.classList.add('on');
    return b;
  }

  /* ---- the desktop scroll line ----
     The laptop layout had no visible line: Chrome draws overlay scrollbars that paint
     nothing until you scroll, and the list in the rail kept its own hidden one. These two
     rails are drawn by the app, so the line is there the whole time and can be dragged.
     Phone widths never build them. */
  function sbSyncOne(sb, sc) {
    if (!sb || !sc) return;
    var sh = sc.scrollHeight, ch = sc.clientHeight;
    if (sh <= ch + 4) { sb.classList.remove('on'); return; }
    sb.classList.add('on');
    var t = sb.firstChild;
    var trackH = sb.clientHeight;
    var th = Math.max(34, Math.round(trackH * ch / sh));
    var maxTop = Math.max(0, trackH - th);
    var p = sc.scrollTop / (sh - ch);
    t.style.height = th + 'px';
    t.style.transform = 'translateY(' + Math.round(maxTop * p) + 'px)';
  }

  function sbBind(sb, getSc) {
    var t = sb.firstChild;
    t.addEventListener('pointerdown', function (ev) {
      var sc = getSc(); if (!sc) return;
      ev.preventDefault(); ev.stopPropagation();
      var startY = ev.clientY, startTop = sc.scrollTop;
      var th = t.offsetHeight, maxTop = Math.max(1, sb.clientHeight - th);
      var range = Math.max(1, sc.scrollHeight - sc.clientHeight);
      document.body.classList.add('sb-drag');
      function mv(e) {
        var y = Math.max(0, Math.min(maxTop, startTop / range * maxTop + (e.clientY - startY)));
        sc.scrollTop = y / maxTop * range;
      }
      function up() {
        document.removeEventListener('pointermove', mv);
        document.removeEventListener('pointerup', up);
        document.body.classList.remove('sb-drag');
      }
      document.addEventListener('pointermove', mv);
      document.addEventListener('pointerup', up);
    });
    sb.addEventListener('pointerdown', function (ev) {
      if (ev.target !== sb) return;
      var sc = getSc(); if (!sc) return;
      ev.preventDefault();
      var r = sb.getBoundingClientRect(), th = t.offsetHeight;
      var maxTop = Math.max(1, r.height - th);
      var y = Math.max(0, Math.min(maxTop, ev.clientY - r.top - th / 2));
      sc.scrollTop = y / maxTop * Math.max(0, sc.scrollHeight - sc.clientHeight);
    });
  }

  function deskSbSync() {
    sbSyncOne(D.sb, D.list);
    sbSyncOne(document.getElementById('dskSb'), document.scrollingElement || document.documentElement);
  }

  function deskDocSb() {
    var sb = document.getElementById('dskSb');
    if (sb) return sb;
    sb = el('div', 'dsk-sb');
    sb.id = 'dskSb';
    sb.innerHTML = '<i class="dsk-sb-t"></i>';
    document.body.appendChild(sb);
    sbBind(sb, function () { return document.scrollingElement || document.documentElement; });
    var sc = function () { return document.scrollingElement || document.documentElement; };
    window.addEventListener('scroll', function () { sbSyncOne(sb, sc()); }, { passive: true });
    window.addEventListener('resize', function () { sbSyncOne(sb, sc()); });
    if (window.ResizeObserver) { try { new ResizeObserver(function () { deskSbSync(); }).observe(document.body); } catch (e) {} }
    return sb;
  }

  function deskRailPaint(route) {
    if (!D.rail) {
      var rl = el('aside', 'dsk-rail');
      rl.id = 'dskRail';
      document.body.appendChild(rl);
      D.rail = rl;
      document.body.classList.add('desk');
      document.documentElement.classList.add('desk');
      deskDocSb();
    }
    var rail = D.rail;
    var nav = deskNavKey(route);
    var active = deskActiveCode(route);

    /* The shell (brand, section buttons, search box) is built once per section and then
       left alone. The search field used to be recreated on every keystroke, which threw
       the caret away after the first letter; now only the list below it is repainted. */
    if (D.shellKey !== nav) {
      D.shellKey = nav;
      D.railKey = '';
      rail.innerHTML = '';

      var brand = el('div', 'dr-brand');
      brand.innerHTML = '<div class="dr-k">﷽</div><h1>القرآن الكريم</h1>';
      if (installOffered()) {
        var ib = installBtn();
        ib.className = 'install-btn dr-install';
        brand.appendChild(ib);
      }
      rail.appendChild(brand);

      var navEl = el('nav', 'dr-nav');
      [['reciters', 'القرّاء'], ['mushaf', 'المصحف'], ['adhkar', 'الأذكار'], ['downloads', 'التحميلات'], ['adhan', 'الأذان']].forEach(function (it) {
        var b = el('button', 'dr-b' + (nav === it[0] ? ' on' : ''), it[1]);
        b.onclick = function () { deskGo(it[0]); };
        navEl.appendChild(b);
      });
      rail.appendChild(navEl);

      if (nav !== 'adhkar') {
        var search = el('div', 'search dr-search');
        search.innerHTML = I.search + '<input type="search" placeholder="دوّر على شيخ…" value="' + esc(ST.query) + '" autocomplete="off">';
        var inp = search.querySelector('input');
        inp.oninput = function () {
          ST.query = inp.value;
          D.railKey = '';
          deskRailPaint(parseHash());   /* list only: the shell, and this input, stay put */
        };
        rail.appendChild(search);
      }

      var scrollWrap = el('div', 'dr-scroll');
      D.list = el('div', 'dr-list');
      scrollWrap.appendChild(D.list);
      var lsb = el('div', 'dr-sb');
      lsb.innerHTML = '<i class="dr-sb-t"></i>';
      scrollWrap.appendChild(lsb);
      rail.appendChild(scrollWrap);
      D.sb = lsb;
      sbBind(lsb, function () { return D.list; });
      D.list.addEventListener('scroll', function () { sbSyncOne(D.sb, D.list); }, { passive: true });
    }

    var key = nav + '|' + active + '|' + ST.query;
    if (key === D.railKey) return;
    D.railKey = key;
    var list = D.list;
    list.innerHTML = '';
    list.scrollTop = 0;

    if (nav === 'adhkar') {
      list.appendChild(el('div', 'sect', 'الأذكار (' + arNum(azSets().length) + ')'));
      azSets().forEach(function (st) {
        var b2 = el('button', 'dr-link' + (active === st.id ? ' on' : ''));
        b2.innerHTML = '<span class="drl-n">' + esc(st.t) + '</span><span class="drl-s">' + esc(st.c) + ' ذكر</span>';
        b2.onclick = function () { location.hash = '#/azk/' + st.id; };
        list.appendChild(b2);
      });
      requestAnimationFrame(deskSbSync);
      return;
    }

    var q = ST.query.trim();
    var items = ST.reciters.filter(function (r) {
      if (!q) return true;
      return (r.label || r.name).indexOf(q) >= 0 || r.name.indexOf(q) >= 0 || (r.latin || '').toLowerCase().indexOf(q.toLowerCase()) >= 0;
    });
    if (!items.length) list.appendChild(el('div', 'empty', 'مفيش شيخ بالاسم ده.'));
    else if (q) items.forEach(function (r) { list.appendChild(deskRow(r, active)); });
    else {
      var fam = items.filter(function (r) { return r.famous; });
      var rest = items.filter(function (r) { return !r.famous; });
      if (fam.length) {
        list.appendChild(el('div', 'sect', 'الأشهر'));
        fam.forEach(function (r) { list.appendChild(deskRow(r, active)); });
      }
      list.appendChild(el('div', 'sect', 'كل القرّاء (' + arNum(rest.length) + ')'));
      rest.forEach(function (r) { list.appendChild(deskRow(r, active)); });
    }
    requestAnimationFrame(deskSbSync);
    setTimeout(deskSbSync, 450);   /* covers avatars that finish loading and grow the list */
  }

  function deskDock() {
    var d = document.getElementById('dskDock');
    if (!d) {
      d = el('div', 'dsk-dock');
      d.id = 'dskDock';
      document.body.appendChild(d);
      document.body.classList.add('desk');
      document.body.classList.add('has-dock');
      D.dock = d;
    }
    return d;
  }

  /* the player bar: the hero, the controls, the seek bar and the extras move into a
     window-wide dock along the bottom. The audio element is shared, so playback carries on. */
  function deskPlayerBuild(p) {
    var dock = deskDock();
    dock.innerHTML = '';
    var hero = p.hero, prog = p.prog, ctrls = p.ctrls, extra = p.extra;
    hero.classList.add('dk-np');
    hero.title = 'افتح شاشة التشغيل';
    hero.onclick = function () { location.hash = '#/p/' + encodeURIComponent(p.code) + '/' + p.surah; };
    var seek = el('div', 'dk-seek');
    seek.appendChild(prog);
    dock.appendChild(hero);
    dock.appendChild(ctrls);
    dock.appendChild(seek);
    dock.appendChild(extra);
    return dock;
  }

  /* ---------- router ---------- */
  function parseHash() {
    var h = location.hash.replace(/^#/, '') || '/';
    var q = '';
    var qi = h.indexOf('?');
    if (qi >= 0) { q = h.slice(qi + 1); h = h.slice(0, qi); }
    var parts = h.split('/').filter(Boolean).map(function (p) {
      try { return decodeURIComponent(p); } catch (e) { return p; }
    });
    var params = {};
    q.split('&').forEach(function (kv) { if (!kv) return; var a = kv.split('='); params[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ''); });
    return { parts: parts, params: params };
  }

  function renderInner() {
    if (!ST.ready) return;
    var r = parseHash();
    var app = document.getElementById('app');
    closeSheet();
    if (isDesk()) deskRailPaint(r);
    else if (document.body.classList.contains('desk')) deskRemove();
    if (r.parts[0] === 'p' && r.parts[1] && r.parts[2]) {
      openPlayer(r.parts[1], parseInt(r.parts[2], 10), r.params.a ? parseInt(r.params.a, 10) : null);
      return;
    }
    stopAudioIfLeavingPlayer();
    app.innerHTML = '';
    if (r.parts[0] === 'mushaf') {
      var pg = r.parts[1] ? parseInt(r.parts[1], 10) : (lsGet('lastPage', 1) || 1);
      openMushaf(pg);
      return;
    }
    if (r.parts[0] === 'credits') { app.appendChild(creditsView()); window.scrollTo(0, 0); return; }
    if (r.parts[0] === 'azk') {
      ST.tab = 'adhkar';
      var zs = r.parts[1] ? azSet(r.parts[1]) : null;
      app.appendChild(zs ? adhkarView(zs) : homeView());
      window.scrollTo(0, 0); return;
    }
    if (r.parts[0] === 'r' && r.parts[1] && ST.byCode[r.parts[1]]) {
      app.appendChild(reciterView(ST.byCode[r.parts[1]])); window.scrollTo(0, 0); return;
    }
    app.appendChild(homeView()); window.scrollTo(0, 0);
  }


  /* ---------- phone bottom navigation ---------- */
  var PN = null, PN_KEY = '';
  var PN_IC = {
    reciters: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0"/><path d="M12 18.2V21"/></svg>',
    mushaf: I.book,
    adhkar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="13" r="6"/><path d="M12 7V4"/><circle cx="12" cy="3" r="1.2" fill="currentColor" stroke="none"/></svg>',
    downloads: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>',
    adhan: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/></svg>'
  };
  function pnavActive() {
    var p = parseHash().parts;
    if (p[0] === 'mushaf') return 'mushaf';
    if (p[0] === 'azk') return 'adhkar';
    if (p[0] === 'r' || p[0] === 'p') return 'reciters';
    if (p[0] === 'credits') return '';
    return ST.tab;
  }
  function pnavGo(k) {
    if (k === 'mushaf') { location.hash = '#/mushaf/' + (lsGet('lastPage', 1) || 1); return; }
    if (k === 'adhkar') { location.hash = '#/azk'; return; }
    ST.tab = k;
    if (location.hash && location.hash !== '#/' && location.hash !== '') location.hash = '#/';
    else render();
  }
  function pnavPaint() {
    /* the mushaf screen carries its own bottom bar, so the nav steps aside there;
       on the player it stays and the player is lifted above it */
    var hide = isDesk() || !!document.querySelector('.mushaf-screen');
    if (hide) {
      if (PN) { PN.remove(); PN = null; PN_KEY = ''; }
      document.body.classList.remove('has-pnav');
      return;
    }
    if (!PN) {
      PN = el('nav', 'pnav');
      PN.id = 'pnav';
      PN.setAttribute('aria-label', 'الأقسام');
      document.body.appendChild(PN);
      document.body.classList.add('has-pnav');
      PN_KEY = '';
    }
    var act = pnavActive();
    if (PN_KEY === act) return;
    PN_KEY = act;
    PN.innerHTML = '';
    [['reciters', 'القرّاء'], ['mushaf', 'المصحف'], ['adhkar', 'الأذكار'], ['downloads', 'التحميلات'], ['adhan', 'الأذان']].forEach(function (t) {
      var b = el('button', 'pnav-b' + (act === t[0] ? ' on' : ''), '<span class="pn-ic">' + (PN_IC[t[0]] || '') + '</span><span class="pn-t">' + t[1] + '</span>');
      b.type = 'button';
      b.onclick = function () { pnavGo(t[0]); };
      PN.appendChild(b);
    });
  }

  function render() {
    renderInner();
    pnavPaint();
  }

  /* ---------- home ---------- */
  var STYLE_LABEL = { murattal: 'مرتل', mujawwad: 'مجوّد', muallim: 'معلّم', archival: 'أرشيف', featured: 'مختار' };

  function homeView() {
    var s = el('div', 'screen');

    var brand = el('div', 'brand');
    brand.innerHTML = '<div class="kicker">﷽</div><h1>القرآن الكريم</h1><p>١١٤ سورة كاملة بصوت ' + arNum(ST.reciters.length) + ' تلاوة · ومصحف تقرأ منه</p>';
    s.appendChild(brand);
    if (installOffered()) brand.appendChild(installBtn());

    var tabs = el('div', 'tabs');
    [['reciters', 'القرّاء'], ['mushaf', 'المصحف'], ['adhkar', 'الأذكار'], ['downloads', 'التحميلات'], ['adhan', 'الأذان']].forEach(function (t) {
      var b = el('button', ST.tab === t[0] ? 'on' : '', t[1]);
      b.onclick = function () {
        if (t[0] === 'adhkar') { location.hash = '#/azk'; return; }
        ST.tab = t[0];
        if (location.hash && location.hash !== '#/') location.hash = '#/'; else render();
      };
      tabs.appendChild(b);
    });
    s.appendChild(tabs);

    if (ST.tab === 'mushaf') { s.appendChild(mushafTab()); return s; }
    if (ST.tab === 'downloads') { s.appendChild(downloadsTab()); return s; }
    if (ST.tab === 'adhan' && window.Adhan) { s.appendChild(window.Adhan.view()); return s; }
    if (ST.tab === 'adhkar') { s.appendChild(adhkarTab()); return s; }

    var last = lsGet('lastPlay', null);
    if (last && ST.byCode[last.code]) {
      var r = ST.byCode[last.code];
      var c = el('button', 'continue');
      c.innerHTML =
        '<span class="c-ic">' + I.play.replace('width="26" height="26"', 'width="16" height="16"') + '</span>' +
        '<span class="c-t"><span class="c-l">كمّل من حيث وقفت</span>' +
        '<span class="c-n">' + esc(r.name) + '</span>' +
        '<span class="c-s">سورة ' + esc(surahName(last.surah)) + ' · آية ' + arNum(last.ayah || 1) + '</span></span>' +
        '<span class="chev">' + I.chev + '</span>';
      c.onclick = function () { location.hash = '#/p/' + encodeURIComponent(r.code) + '/' + last.surah + (last.ayah ? '?a=' + last.ayah : ''); };
      s.appendChild(c);
    }

    if (isDesk()) {
      var fam = ST.reciters.filter(function (r) { return r.famous; });
      if (fam.length) {
        s.appendChild(el('div', 'sect', 'الأشهر'));
        var fg = el('div', 'fgrid');
        fam.forEach(function (r) {
          var c = el('button', 'fcard');
          c.appendChild(avatarOf(r));
          c.appendChild(el('span', 'fc-n', esc(r.label || r.name)));
          c.appendChild(el('span', 'fc-s', STYLE_LABEL[r.style] || 'تلاوة'));
          c.onclick = function () { location.hash = '#/r/' + encodeURIComponent(r.code); };
          fg.appendChild(c);
        });
        s.appendChild(fg);
      }
      s.appendChild(el('div', 'dsk-hint', 'اختار شيخ من القايمة على اليمين، وسوره هتظهر هنا في الصفحة.'));
      return s;
    }

    var search = el('div', 'search');
    search.innerHTML = I.search + '<input type="search" placeholder="دوّر على شيخ…" value="' + esc(ST.query) + '" autocomplete="off">';
    var inp = search.querySelector('input');
    var qT = null;
    inp.oninput = function () { ST.query = inp.value; clearTimeout(qT); qT = setTimeout(paintList, 140); };
    s.appendChild(search);

    var listWrap = el('div');
    s.appendChild(listWrap);

    function paintList() {
      listWrap.innerHTML = '';
      var q = ST.query.trim();
      var items = ST.reciters.filter(function (r) {
        if (!q) return true;
        return (r.label || r.name).indexOf(q) >= 0 || r.name.indexOf(q) >= 0 || (r.latin || '').toLowerCase().indexOf(q.toLowerCase()) >= 0;
      });
      if (!items.length) { listWrap.appendChild(el('div', 'empty', 'مفيش شيخ بالاسم ده.')); return; }
      if (!q) {
        var fam = items.filter(function (r) { return r.famous; });
        var rest = items.filter(function (r) { return !r.famous; });
        if (fam.length) {
          listWrap.appendChild(el('div', 'sect', 'الأشهر'));
          var l1 = el('div', 'rlist'); fam.forEach(function (r) { l1.appendChild(reciterRow(r)); }); listWrap.appendChild(l1);
        }
        listWrap.appendChild(el('div', 'sect', 'كل القرّاء (' + arNum(rest.length) + ')'));
        var l2 = el('div', 'rlist'); rest.forEach(function (r) { l2.appendChild(reciterRow(r)); }); listWrap.appendChild(l2);
      } else {
        var l3 = el('div', 'rlist'); items.forEach(function (r) { l3.appendChild(reciterRow(r)); }); listWrap.appendChild(l3);
      }
    }
    paintList();
    return s;
  }

  var PHOTO_OK = {};
  function initialOf(r) {
    var n = (r.label || r.name || '').trim();
    var parts = n.split(/\s+/);
    var w = parts.length > 1 ? parts[parts.length - 1] : parts[0];
    w = w.replace(/^ال/, '');
    if (w.indexOf('عبد') === 0 && w.length > 3) w = w.slice(3).replace(/^ال/, '');
    return w.charAt(0) || 'ق';
  }
  var MOTIFS = [
    {t:'Page from a Mamluk Qur’an manuscript (MFA Boston 26.11)',l:'ملك عام'},
    {t:'Birmingham Quran manuscript folio 1 recto',l:'ملك عام'},
    {t:'Quran from Kashmir 1821-22',l:'ملك عام'},
    {t:'Folio from a Koran (8th-9th century)',l:'ملك عام'},
    {t:'Double-page opening of a Malay Qur’an manuscript from Patani (BL Or 15',l:'CC0'},
    {t:'Minaret of Khoja Kalon mosque',l:'CC0'},
    {t:'Four Tiles with Arabesque Design, c. 1560, Ottoman dynasty, Iznik, Tur',l:'CC0'},
    {t:'Iznik tiles in the Topkapı Palace',l:'ملك عام'},
    {t:'Tunisian arabesque',l:'CC0'},
    {t:'Wall tile with arabesques - Iran - 12th-14th century - IMJ',l:'CC0'},
    {t:'Panel of Nasta’liq Calligraphy MET 266790',l:'CC0'},
    {t:'Levha, or Calligraphic Panel WDL6845',l:'ملك عام'},
    {t:'Mihrab Découpage Panel WDL2486',l:'ملك عام'},
    {t:'Topkapi Scroll p294 muqarnas',l:'ملك عام'},
    {t:'Mosque Lamp MET DP332335',l:'CC0'}
  ];
  function motifSrc(n) {
    n = ('0' + n).slice(-2);
    return 'icons/m/' + n + '.jpg';
  }
  function avatarOf(r) {
    var a = el('span', 'av');
    var src = r.photo || (r.motif ? motifSrc(r.motif) : '');
    if (!src) {
      a.className = 'av noimg';
      a.appendChild(el('span', 'ini', esc(initialOf(r))));
      return a;
    }
    if (!r.photo) a.className = 'av mo';
    var im = document.createElement('img');
    im.decoding = 'async';
    im.alt = '';
    if (PHOTO_OK[src]) { im.loading = 'eager'; a.classList.add('has'); }
    else { im.loading = 'lazy'; }
    im.src = src;
    var tries = 0;
    im.onload = function () { PHOTO_OK[src] = 1; a.classList.add('has'); };
    im.onerror = function () {
      if (tries++ < 2) { setTimeout(function () { im.src = src; }, 700 * tries); }
    };
    a.appendChild(im);
    return a;
  }

  function reciterRow(r) {
    var b = el('button', 'ritem');
    b.appendChild(avatarOf(r));
    var rest = el('span', 'rest');
    rest.innerHTML =
      '<span class="info"><span class="nm">' + esc(r.label || r.name) + '</span>' +
      '<span class="mt"><span class="badge">' + (STYLE_LABEL[r.style] || 'تلاوة') + '</span>' +
      '<span class="badge dim">١١٤ سورة</span>' +
      (r.timings ? '' : '<span class="badge dim">من غير مزامنة</span>') + '</span></span>' +
      '<span class="chev">' + I.chev + '</span>';
    b.appendChild(rest);
    b.onclick = function () { location.hash = '#/r/' + encodeURIComponent(r.code); };
    return b;
  }

  function surahName(n) { var s = ST.surahs[n - 1]; return s ? s.name : ''; }

  /* ---------- downloads tab ---------- */
  function downloadsTab() {
    var w = el('div');
    var box = el('div');
    w.appendChild(box);

    function paint() {
      box.innerHTML = '';
      var list = dlList(), total = dlTotal();

      var sum = el('div', 'dl-sum');
      sum.innerHTML = '<div class="grow"><div class="big">' + fmtSize(total) + '</div>' +
        '<div class="sub">' + (list.length ? arNum(String(list.length)) + ' سورة محفوظة على الجهاز، تسمعها من غير نت' : 'لسه مفيش حاجة محفوظة') + '</div></div>';
      if (list.length) {
        var clr = el('button', 'mini', 'امسح الكل');
        clr.onclick = function () {
          dlConfirm('تمسح كل التحميلات؟', 'هيتفضّى ' + fmtSize(total) + ' من مساحة الموبايل، وهتحتاج نت تاني عشان تنزّلهم.',
            function () {
              dlDropAll().then(function () { paint(); toast('اتمسح كله'); })
                .catch(function () { toast('مش قادر أمسح'); });
            });
        };
        sum.appendChild(clr);
      }
      box.appendChild(sum);

      if (!list.length) {
        box.appendChild(el('div', 'empty',
          'مفيش سور محمّلة لسه.<br><small>افتح أي سورة وشغّلها، وبعدين اضغط «تحميل» في المشغّل عشان تسمعها من غير نت.</small>'));
        return;
      }

      var byCode = {};
      list.forEach(function (e) { (byCode[e.code] = byCode[e.code] || []).push(e); });

      Object.keys(byCode).forEach(function (code) {
        var r = ST.byCode[code] || { name: code };
        var grp = el('div', 'dl-grp');
        grp.appendChild(el('h4', '', esc(r.label || r.name)));
        byCode[code].sort(function (a, b) { return a.surah - b.surah; }).forEach(function (e) {
          var row = el('div', 'dl-row');
          row.appendChild(el('span', 'nm', 'سورة ' + esc(surahName(e.surah))));
          row.appendChild(el('span', 'sz', fmtSize(e.size)));
          var act = el('div', 'act');
          var pb = el('button', '', I.play.replace('width="26" height="26"', 'width="15" height="15"'));
          pb.title = 'شغّل';
          pb.onclick = function () { location.hash = '#/p/' + encodeURIComponent(e.code) + '/' + e.surah; };
          var db = el('button', 'del', I.trash);
          db.title = 'امسح';
          db.onclick = function () {
            dlConfirm('تمسح سورة ' + surahName(e.surah) + '؟', 'هيتفضّى ' + fmtSize(e.size) + ' من مساحة الموبايل.',
              function () {
                dlDrop(e.code, e.surah).then(function () { paint(); toast('اتمسحت'); })
                  .catch(function () { toast('مش قادر أمسح'); });
              });
          };
          act.appendChild(pb); act.appendChild(db);
          row.appendChild(act);
          grp.appendChild(row);
        });
        box.appendChild(grp);
      });

      if (navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then(function (q) {
          var used = (q && q.usage) || 0, quota = (q && q.quota) || 0;
          if (quota) box.appendChild(el('div', 'dl-note', 'التطبيق بيستخدم ' + fmtSize(used) + ' من ' + fmtSize(quota) + ' متاحة للجهاز.'));
        }).catch(function () {});
      }
    }

    paint();
    dlLoad().then(paint);
    return w;
  }

  /* ---------- mushaf tab (inside home) ---------- */
  function mushafTab() {
    var w = el('div');
    var lastPage = lsGet('lastPage', 1) || 1;
    var c = el('button', 'continue');
    c.innerHTML =
      '<span class="c-ic">' + I.book + '</span>' +
      '<span class="c-t"><span class="c-l">افتح المصحف</span><span class="c-n">صفحة ' + arNum(lastPage) + ' من ' + arNum(TOTAL_PAGES) + '</span>' +
      '<span class="c-s">٦٠٤ صفحة · نص واضح تقرأ منه</span></span><span class="chev">' + I.chev + '</span>';
    c.onclick = function () { location.hash = '#/mushaf/' + lastPage; };
    w.appendChild(c);
    w.appendChild(el('div', 'sect', 'روح لسورة'));
    var g = el('div', 'sgrid');
    ST.surahs.forEach(function (s) {
      var b = el('button', 'scard');
      b.innerHTML = '<span class="num">' + arNum(s.n) + '</span><span class="t"><span class="sn">' + esc(s.name) + '</span>' +
        '<span class="sa">صفحة ' + arNum(ST.pages[s.n] || '') + '</span></span>';
      b.onclick = function () { location.hash = '#/mushaf/' + (ST.pages[s.n] || 1); };
      g.appendChild(b);
    });
    w.appendChild(g);
    return w;
  }

  /* ---------- reciter view ---------- */
  function reciterView(r) {
    var s = el('div', 'screen');
    var bar = el('div', 'topbar');
    var back = el('button', 'icon-btn dsk-hide', I.back);
    back.onclick = function () { location.hash = '#/'; };
    bar.appendChild(back);
    var t = el('div', '', '<h1>' + esc(r.label || r.name) + '</h1><div class="sub">' + (STYLE_LABEL[r.style] || 'تلاوة') + ' · ١١٤ سورة</div>');
    bar.appendChild(t);
    var sp = el('div', 'spacer'); bar.appendChild(sp);
    var cr = el('button', 'icon-btn dsk-hide', I.book);
    cr.title = 'المصحف';
    cr.onclick = function () { location.hash = '#/mushaf'; };
    bar.appendChild(cr);
    s.appendChild(bar);

    var g = el('div', 'sgrid');
    ST.surahs.forEach(function (su) {
      var b = el('button', 'scard');
      b.innerHTML = '<span class="num">' + arNum(su.n) + '</span><span class="t"><span class="sn">' + esc(su.name) + '</span>' +
        '<span class="sa">' + arNum(su.ayahs) + ' آية' + (dlHas(r.code, su.n) ? ' · محفوظة' : '') + '</span></span>';
      b.onclick = function () { location.hash = '#/p/' + encodeURIComponent(r.code) + '/' + su.n; };
      g.appendChild(b);
    });
    s.appendChild(g);
    return s;
  }

  /* ---------- audio ---------- */
  var audio = new Audio();
  /* playback speed lives outside the player screen: the element is shared, and a new
     src would otherwise reset playbackRate to 1 behind the button's back */
  var RATE = 1;
  try { RATE = parseFloat(lsGet('rate', 1)); } catch (e) { RATE = 1; }
  if (!(RATE > 0.25 && RATE <= 2)) RATE = 1;
  function applyRate() {
    try { audio.defaultPlaybackRate = RATE; audio.playbackRate = RATE; } catch (e) {}
  }
  ['loadedmetadata', 'canplay', 'play', 'playing', 'ratechange'].forEach(function (ev) {
    audio.addEventListener(ev, function () {
      if (Math.abs((audio.playbackRate || 1) - RATE) > 0.001) applyRate();
    });
  });
  audio.preload = 'metadata';
  var P = { code: null, surah: null, ayah: 1, timings: null, hide: false, repeat: false, raf: 0, root: null, ready: false };

  function stopAudioIfLeavingPlayer() {
    if (isDesk()) return;          // desktop: the dock keeps playing while you browse
    if (P.root) { try { audio.pause(); } catch (e) {} cancelAnimationFrame(P.raf); P.root = null; }
  }

  function localAudioURL(r, surah) {
    var L = window.AUDIO_LOCAL && window.AUDIO_LOCAL[r.code];
    if (!L || !L.dir) return null;
    if (L.s && L.s.indexOf(surah) < 0) return null;      // not transcoded for this surah
    return 'audio/' + L.dir + '/' + pad3(surah) + '.mp3';  // our own 32 kbps file
  }

  function audioURL(r, surah) {
    var loc = localAudioURL(r, surah);
    if (loc) return loc;                                  // small file first
    var pat = (r.files && (r.files.original || r.files[Object.keys(r.files)[0]])) || '{surah:03d}.mp3';
    return r.base + pat.replace('{surah:03d}', pad3(surah)).replace('{surah}', surah);  // fallback
  }

  /* ---------- downloads: surah audio kept on the device (IndexedDB) ---------- */
  var DLDb = null, DLIdx = {}, DLJobs = {}, DLObj = {};

  function dlKey(code, surah) { return code + '|' + surah; }
  function dlHas(code, surah) { return !!DLIdx[dlKey(code, surah)]; }

  function dlOpen() {
    if (DLDb) return Promise.resolve(DLDb);
    return new Promise(function (res, rej) {
      var q = indexedDB.open('quran-downloads', 1);
      q.onupgradeneeded = function () {
        var db = q.result;
        if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'k' });
        if (!db.objectStoreNames.contains('audio')) db.createObjectStore('audio');
      };
      q.onsuccess = function () { DLDb = q.result; res(DLDb); };
      q.onerror = function () { rej(q.error); };
    });
  }

  function dlLoad() {
    return dlOpen().then(function (db) {
      return new Promise(function (res) {
        var out = {}, r = db.transaction('meta', 'readonly').objectStore('meta').openCursor();
        r.onsuccess = function () { var c = r.result; if (!c) return res(out); out[c.value.k] = c.value; c.continue(); };
        r.onerror = function () { res(out); };
      });
    }).then(function (m) { DLIdx = m; return m; }).catch(function () { return DLIdx; });
  }

  function dlList() {
    var a = [];
    for (var k in DLIdx) a.push(DLIdx[k]);
    a.sort(function (x, y) { return (y.at || 0) - (x.at || 0); });
    return a;
  }
  function dlTotal() { var t = 0; dlList().forEach(function (e) { t += e.size || 0; }); return t; }

  function fmtSize(b) {
    if (!b) return '٠ ك.ب';
    var mb = b / 1048576;
    if (mb >= 1) {
      var v = mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10;
      return arNum(String(v).replace('.', '٫')) + ' م.ب';
    }
    return arNum(String(Math.max(1, Math.round(b / 1024)))) + ' ك.ب';
  }

  function dlSave(code, surah, blob) {
    return dlOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var k = dlKey(code, surah);
        var rec = { k: k, code: code, surah: surah, size: blob.size, at: Date.now() };
        var tx = db.transaction(['meta', 'audio'], 'readwrite');
        tx.objectStore('audio').put(blob, k);
        tx.objectStore('meta').put(rec);
        tx.oncomplete = function () { DLIdx[k] = rec; res(rec); };
        tx.onerror = function () { rej(tx.error); };
        tx.onabort = function () { rej(tx.error || new Error('aborted')); };
      });
    });
  }

  function dlDrop(code, surah) {
    var k = dlKey(code, surah);
    return dlOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(['meta', 'audio'], 'readwrite');
        tx.objectStore('audio').delete(k);
        tx.objectStore('meta').delete(k);
        tx.oncomplete = function () {
          delete DLIdx[k];
          if (DLObj[k]) { try { URL.revokeObjectURL(DLObj[k]); } catch (e) {} delete DLObj[k]; }
          res();
        };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function dlDropAll() {
    return dlList().reduce(function (p, e) {
      return p.then(function () { return dlDrop(e.code, e.surah); });
    }, Promise.resolve());
  }

  function dlURL(code, surah) {
    var k = dlKey(code, surah);
    if (DLObj[k]) return Promise.resolve(DLObj[k]);
    return dlOpen().then(function (db) {
      return new Promise(function (res) {
        var r = db.transaction('audio', 'readonly').objectStore('audio').get(k);
        r.onsuccess = function () {
          var b = r.result;
          if (!b) return res(null);
          var u = URL.createObjectURL(b);
          DLObj[k] = u; res(u);
        };
        r.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }

  function dlHead(url) {
    return fetch(url, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      var n = parseInt(r.headers.get('content-length') || '0', 10);
      if (n > 0) return n;
      return fetch(url, { headers: { Range: 'bytes=0-0' }, cache: 'no-store' }).then(function (r2) {
        var cr = r2.headers.get('content-range') || '';
        var i = cr.lastIndexOf('/');
        return i > 0 ? parseInt(cr.slice(i + 1), 10) || 0 : 0;
      }).catch(function () { return 0; });
    }).catch(function () { return 0; });
  }

  /* pull the whole file, reporting progress, and pick up from where a drop left off */
  function dlGrab(code, surah, onProg) {
    var url = audioURL(ST.byCode[code], surah);
    var job = DLJobs[dlKey(code, surah)] = { got: 0, total: 0, state: 'downloading', tries: 0 };
    var chunks = [], got = 0, total = 0;

    function attempt() {
      var headers = {};
      if (got > 0) headers.Range = 'bytes=' + got + '-';
      return fetch(url, { headers: headers, cache: 'no-store' }).then(function (res) {
        if (res.status === 200 && got > 0) { got = 0; chunks = []; }
        if (!res.ok && res.status !== 206) throw new Error('HTTP ' + res.status);
        var len = parseInt(res.headers.get('content-length') || '0', 10);
        if (res.status === 206) {
          var m = /\/(\d+)\s*$/.exec(res.headers.get('content-range') || '');
          if (m) total = parseInt(m[1], 10);
        } else if (len > 0) { total = len; }
        job.total = total;
        if (!res.body || !res.body.getReader) {
          return res.blob().then(function (b) { chunks = [b]; got = b.size; job.got = got; onProg(job); });
        }
        var reader = res.body.getReader();
        function pump() {
          return reader.read().then(function (s) {
            if (s.done) return;
            chunks.push(s.value); got += s.value.length;
            job.got = got; onProg(job);
            return pump();
          });
        }
        return pump();
      }).catch(function (err) {
        job.tries++;
        if (job.tries <= 3) {
          return new Promise(function (r) { setTimeout(r, 700 * job.tries); }).then(attempt);
        }
        throw err;
      });
    }

    return attempt().then(function () {
      var blob = new Blob(chunks, { type: 'audio/mpeg' });
      if (blob.size < 1024) throw new Error('empty file');
      return blob;
    });
  }

  function dlStart(code, surah, onProg) {
    var k = dlKey(code, surah), j = DLJobs[k];
    if (j && j.state === 'downloading') return;
    if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }
    dlGrab(code, surah, onProg).then(function (blob) {
      return dlSave(code, surah, blob);
    }).then(function () {
      DLJobs[k].state = 'done'; onProg(DLJobs[k]); toast('السورة اتحفظت');
    }).catch(function (err) {
      var j2 = DLJobs[k] || { got: 0, total: 0 };
      j2.state = 'error';
      j2.err = (err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.name) + ' ' + String(err.message)))) ? 'quota' : 'net';
      onProg(j2);
      toast(j2.err === 'quota' ? 'مساحة الموبايل مش كفاية للسورة دي' : 'التحميل وقف. جرّب تاني');
    });
  }

  function dlConfirm(title, sub, onYes) {
    closeSheet();
    var bg = el('div', 'sheet-bg');
    var sh = el('div', 'sheet');
    sh.innerHTML = '<div class="sheet-h"><b>' + esc(title) + '</b></div>' +
      '<div style="padding:2px 16px 0"><p style="font-size:13px;color:var(--muted);line-height:1.7;margin:0">' + esc(sub) + '</p></div>' +
      '<div style="display:flex;gap:10px;padding:16px">' +
      '<button class="chip" id="dlNo" style="flex:1;justify-content:center">إلغاء</button>' +
      '<button class="chip" id="dlYes" style="flex:1;justify-content:center;color:#e08a7a;border-color:rgba(224,138,122,.4)">امسح</button></div>';
    bg.onclick = closeSheet;
    document.body.appendChild(bg); document.body.appendChild(sh);
    sheetEls = [bg, sh];
    sh.querySelector('#dlNo').onclick = closeSheet;
    sh.querySelector('#dlYes').onclick = function () { closeSheet(); onYes(); };
  }

  /* ---------- player ---------- */
  function openPlayer(code, surah, startAyah) {
    var r = ST.byCode[code];
    if (!r) { location.hash = '#/'; return; }
    cancelAnimationFrame(P.raf);
    audio.onplay = audio.onpause = audio.onended = audio.onerror = null;
    var app = document.getElementById('app');
    app.innerHTML = '';

    var root = el('div', 'player');
    P.root = root;
    P.code = code; P.surah = surah; P.ayah = 1;

    /* top bar */
    var top = el('div', 'p-top');
    var back = el('button', 'icon-btn', I.back);
    back.onclick = function () { location.hash = '#/r/' + encodeURIComponent(code); };
    top.appendChild(back);
    var ttl = el('div', 'ttl', 'سورة <b>' + esc(surahName(surah)) + '</b>');
    top.appendChild(ttl);
    var listBtn = el('button', 'icon-btn', I.list);
    listBtn.onclick = function () { openSurahSheet(code, surah); };
    top.appendChild(listBtn);
    root.appendChild(top);

    /* hero */
    var hero = el('div', 'p-hero');
    var av = el('div', 'avatar', I.mosque);
    hero.appendChild(av);
    hero.appendChild(el('div', 'p-name', esc(r.label || r.name) + '<small>' + (STYLE_LABEL[r.style] || 'تلاوة') + ' · سورة ' + esc(surahName(surah)) + '</small>'));
    root.appendChild(hero);

    /* hide-words chip */
    var tools = el('div', 'p-tools');
    var chip = el('button', 'chip', I.eye + '<span>إخفاء الكلمات</span>');
    chip.onclick = function () { P.hide = !P.hide; syncChip(); paintAyah(true); };
    tools.appendChild(chip);
    root.appendChild(tools);
    function syncChip() {
      chip.className = 'chip' + (P.hide ? ' on' : '');
      chip.innerHTML = (P.hide ? I.eyeOff : I.eye) + '<span>إخفاء الكلمات</span>';
    }

    /* lyrics panel: a few ayahs at once, the current one held near the centre */
    var box = el('div', 'lyr');
    box.setAttribute('role', 'list');
    root.appendChild(box);

    /* progress */
    var prog = el('div', 'p-progress');
    var bar = el('div', 'p-bar');
    bar.setAttribute('role', 'slider');
    bar.setAttribute('aria-label', 'موضع التشغيل');
    bar.setAttribute('tabindex', '0');
    bar.appendChild(el('span', 'track'));
    var fill = el('i'); bar.appendChild(fill);
    var thumb = el('b'); bar.appendChild(thumb);
    var scrubbing = false;
    prog.appendChild(bar);
    var times = el('div', 'p-times', '<span class="el">0:00</span><span class="rem">0:00</span>');
    prog.appendChild(times);
    root.appendChild(prog);

    /* controls */
    var ctr = el('div', 'p-ctrls');
    var bRep = el('button', 'cbtn small', I.repeat); bRep.title = 'تكرار الآية';
    var bPrev = el('button', 'cbtn', I.prev); bPrev.title = 'الآية السابقة';
    var bPlay = el('button', 'cbtn main', I.play);
    var bNext = el('button', 'cbtn', I.next); bNext.title = 'الآية التالية';
    var bShare = el('button', 'cbtn small', I.share); bShare.title = 'مشاركة';
    [bRep, bPrev, bPlay, bNext, bShare].forEach(function (b) { ctr.appendChild(b); });
    root.appendChild(ctr);

    /* extra row */
    var extra = el('div', 'p-extra');
    var speedBtn = el('button', 'mini', 'سرعة ١×');
    var ayahInd = el('div', 'mini', '');
    ayahInd.style.border = '0'; ayahInd.style.background = 'transparent';
    var dlBtn = el('button', 'mini', 'تحميل');
    extra.appendChild(dlBtn); extra.appendChild(speedBtn); extra.appendChild(ayahInd);
    root.appendChild(extra);

    app.appendChild(root);

    if (isDesk()) {
      root.classList.add('desk-player');
      deskPlayerBuild({ hero: hero, prog: prog, ctrls: ctr, extra: extra, code: code, surah: surah });
    }

    /* ----- state / data ----- */
    var ayahs = [];          // text array
    var words = null;        // timing entries
    var bounds = {};         // ayah -> {s,e}
    var curAyah = 1, curWord = 0;
    var seeking = false;
    var lastAyah = 0;
    var reduceMotion = false;
    try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

    var netSrc = audioURL(r, surah);
    var src = netSrc;
    if (dlHas(code, surah)) {
      dlURL(code, surah).then(function (u) { if (u) { src = u; if (audio.src !== u) audio.src = u; } });
    } else if (audio.src !== netSrc) { audio.src = netSrc; }
    var speeds = [1, 1.25, 1.5, 0.85];
    function rateLabel(v) { return 'سرعة ' + (v === 1 ? '١' : v === 1.25 ? '١٫٢٥' : v === 1.5 ? '١٫٥' : v === 0.85 ? '٠٫٨٥' : String(v)) + '×'; }
    function paintRate() {
      speedBtn.textContent = rateLabel(RATE);
      speedBtn.classList.toggle('on', RATE !== 1);
    }
    applyRate(); paintRate();

    /* ----- download control ----- */
    var dlSizeKnown = 0;
    function paintDl() {
      var k = dlKey(code, surah), j = DLJobs[k];
      dlBtn.classList.remove('on');
      if (dlHas(code, surah)) { dlBtn.textContent = 'محفوظ ✓'; dlBtn.classList.add('on'); return; }
      if (j && j.state === 'downloading') {
        dlBtn.textContent = (j.total ? arNum(String(Math.min(99, Math.round(j.got / j.total * 100)))) + '٪ · ' : '') + fmtSize(j.got);
        dlBtn.classList.add('on'); return;
      }
      if (j && j.state === 'error') { dlBtn.textContent = j.err === 'quota' ? 'المساحة مش كفاية' : 'جرّب تاني'; return; }
      dlBtn.textContent = 'تحميل' + (dlSizeKnown ? ' · ' + fmtSize(dlSizeKnown) : '');
    }
    dlBtn.onclick = function () {
      if (dlHas(code, surah)) {
        var rec = DLIdx[dlKey(code, surah)];
        dlConfirm('تمسح سورة ' + surahName(surah) + '؟', 'هيتفضّى ' + fmtSize(rec ? rec.size : 0) + ' من مساحة الموبايل.', function () {
          dlDrop(code, surah).then(paintDl).catch(function () { toast('مش قادر أمسح'); });
        });
        return;
      }
      var j = DLJobs[dlKey(code, surah)];
      if (j && j.state === 'downloading') { toast('التحميل شغال…'); return; }
      dlStart(code, surah, paintDl);
      paintDl();
    };
    paintDl();
    if (!dlHas(code, surah)) { dlHead(netSrc).then(function (n) { if (n) { dlSizeKnown = n; paintDl(); } }); }
    dlLoad().then(paintDl);

    audio.onloadedmetadata = function () { updTimes(); };
    audio.onerror = function () {
      panelMsg('الصوت مش راضي يشتغل. اتأكد من النت وجرّب تاني.');
      box.classList.add('no-tim');
    };

    bPlay.onclick = function () {
      if (audio.paused) { audio.play().catch(function () { toast('الصوت مش راضي يشتغل'); }); }
      else audio.pause();
    };
    audio.onplay = function () { bPlay.innerHTML = I.pause; startLoop(); };
    audio.onpause = function () { bPlay.innerHTML = I.play; cancelAnimationFrame(P.raf); };
    audio.onended = function () { nextSurah(); };

    bPrev.onclick = function () { jumpAyah(curAyah - 1); };
    bNext.onclick = function () { jumpAyah(curAyah + 1); };
    bRep.onclick = function () { P.repeat = !P.repeat; bRep.classList.toggle('on', P.repeat); toast(P.repeat ? 'تكرار الآية شغال' : 'التكرار اتقفل'); };
    bShare.onclick = function () { shareAyah(); };
    speedBtn.onclick = function () {
      var i = speeds.indexOf(RATE);
      RATE = speeds[(i + 1) % speeds.length];
      applyRate();
      paintRate();
      try { lsSet('rate', RATE); } catch (e) {}
    };

    function setBar(pct) { fill.style.width = pct + '%'; thumb.style.left = pct + '%'; }
    function barFrac(ev) {
      var r = bar.getBoundingClientRect();
      return Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    }
    function showAt(f) {
      var d = audio.duration;
      if (!isFinite(d) || !d) return;
      times.innerHTML = '<span class="el">' + fmt(f * d) + '</span><span class="rem">-' + fmt(d - f * d) + '</span>';
    }
    bar.addEventListener('pointerdown', function (ev) {
      if (!isFinite(audio.duration) || !audio.duration) return;
      scrubbing = true;
      bar.classList.add('grab');
      try { bar.setPointerCapture(ev.pointerId); } catch (e) {}
      var f = barFrac(ev); setBar(f * 100); showAt(f);
      ev.preventDefault();
    });
    bar.addEventListener('pointermove', function (ev) {
      if (!scrubbing) return;
      var f = barFrac(ev); setBar(f * 100); showAt(f);
      ev.preventDefault();
    });
    function endScrub(ev, seek) {
      if (!scrubbing) return;
      scrubbing = false;
      bar.classList.remove('grab');
      var f = barFrac(ev);
      if (seek && isFinite(audio.duration) && audio.duration) {
        try { audio.currentTime = f * audio.duration; } catch (e) {}
        paintAyah(true);
      }
      updTimes();
    }
    bar.addEventListener('pointerup', function (ev) { endScrub(ev, true); });
    bar.addEventListener('pointercancel', function (ev) { endScrub(ev, true); });
    bar.addEventListener('keydown', function (ev) {
      if (!isFinite(audio.duration) || !audio.duration) return;
      var step = ev.key === 'ArrowRight' ? 5 : ev.key === 'ArrowLeft' ? -5 : 0;
      if (!step) return;
      audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + step));
      updTimes(); ev.preventDefault();
    });

    function seekToAyah(n, alsoPlay) {
      var b = bounds[n];
      if (!b) { curAyah = n; curWord = 0; paintAyah(true); return; }
      var target = b.s / 1000, applied = false;
      var applySeek = function () {
        if (applied) return;
        try { audio.currentTime = target; applied = true; } catch (e) {}
      };
      if (audio.readyState >= 1) applySeek();
      audio.addEventListener('loadedmetadata', applySeek);
      audio.addEventListener('canplay', applySeek);
      audio.addEventListener('seeked', function () { applied = true; updTimes(); paintAyah(true); }, { once: true });
      curAyah = n; curWord = 0;
      paintAyah(true);
      if (alsoPlay) audio.play().catch(function () {});
    }

    function jumpAyah(n) {
      if (n < 1) { if (surah > 1) location.hash = '#/p/' + encodeURIComponent(code) + '/' + (surah - 1); return; }
      if (n > ayahs.length) { nextSurah(); return; }
      seekToAyah(n, !audio.paused);
    }

    function nextSurah() {
      if (surah < 114) {
        toast('سورة ' + surahName(surah + 1));
        location.hash = '#/p/' + encodeURIComponent(code) + '/' + (surah + 1);
      }
    }

    function shareAyah() {
      var link = location.origin + location.pathname + '#/p/' + encodeURIComponent(code) + '/' + surah + '?a=' + curAyah;
      var title = 'سورة ' + surahName(surah) + ' — ' + r.name + ' — آية ' + curAyah;
      if (navigator.share) {
        navigator.share({ title: title, text: title, url: link }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () { toast('اللينك اتنسخ'); }).catch(function () { fallbackCopy(link); });
      } else { fallbackCopy(link); }
    }
    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('اللينك اتنسخ'); } catch (e) { toast('مش قادر أنسخ'); }
      ta.remove();
    }

    /* ----- load text ----- */
    loadText(surah).then(function (arr) {
      ayahs = arr;
      paintAyah(true);
      ayahInd.textContent = 'الآية ' + arNum(curAyah) + ' من ' + arNum(ayahs.length);
    }).catch(function () {
      box.classList.add('no-tim');
      panelMsg('نص الآيات مش متاح من غير نت، لكن الصوت شغال.');
    });

    /* ----- load timings ----- */
    loadTimings(code, surah).then(function (w) {
      if (!w || !w.length) { box.classList.add('no-tim'); return; }
      words = w.slice().sort(function (a, b) { return a[2] - b[2]; });
      words.forEach(function (e) {
        var a = e[0]; if (a <= 0) return;
        if (!bounds[a]) bounds[a] = { s: e[2], e: e[3] };
        else { bounds[a].s = Math.min(bounds[a].s, e[2]); bounds[a].e = Math.max(bounds[a].e, e[3]); }
      });
      if (startAyah && bounds[startAyah]) seekToAyah(startAyah, false);
    }).catch(function () { box.classList.add('no-tim'); });

    /* ----- lyrics panel ----- */
    var WIN = 14;
    var lineEls = {}, winStart = 0, winEnd = 0, activeEl = null, userScrollAt = 0;

    box.addEventListener('scroll', function () { userScrollAt = Date.now(); }, { passive: true });

    function panelMsg(m) {
      box.innerHTML = ''; lineEls = {}; activeEl = null;
      box.appendChild(el('div', 'lyr-line on', esc(m)));
    }
    box.addEventListener('touchstart', function () { userScrollAt = Date.now(); }, { passive: true });
    box.addEventListener('wheel', function () { userScrollAt = Date.now(); }, { passive: true });

    function lineHtml(a) {
      var parts = (ayahs[a - 1] || '').split(/\s+/).filter(Boolean);
      var h = '';
      for (var i = 0; i < parts.length; i++) h += '<span class="w">' + esc(parts[i]) + '</span> ';
      h += '<span class="ayah-num">' + arNum(a) + '</span>';
      return h;
    }
    function makeLine(a) {
      var d = el('div', 'lyr-line', lineHtml(a));
      d.setAttribute('data-a', a);
      d.onclick = function () {
        if (bounds[a]) { seekToAyah(a, !audio.paused); }
        else { curAyah = a; curWord = 0; paintAyah(true); }
      };
      lineEls[a] = d;
      return d;
    }
    function buildWindow(a) {
      box.innerHTML = ''; lineEls = {}; activeEl = null;
      var s = Math.max(1, a - WIN), e = Math.min(ayahs.length, a + WIN);
      var frag = document.createDocumentFragment();
      for (var i = s; i <= e; i++) frag.appendChild(makeLine(i));
      box.appendChild(frag);
      winStart = s; winEnd = e;
    }
    function centreActive(now) {
      if (!activeEl) return;
      var doIt = function () {
        if (!activeEl || !activeEl.parentNode) return;
        var h = activeEl.offsetHeight, vh = box.clientHeight;
        var t = h > vh - 24 ? activeEl.offsetTop - 10
              : activeEl.offsetTop - Math.round((vh - h) / 2);
        if (t < 0) t = 0;
        box.scrollTop = t;
      };
      if (now) doIt(); else requestAnimationFrame(doIt);
    }
    function paintAyah(force) {
      if (!ayahs.length) return;
      var a = Math.max(1, Math.min(ayahs.length, curAyah));
      if (!winStart || a < winStart + 4 || a > winEnd - 4 || !lineEls[a]) buildWindow(a);
      var prev = activeEl;
      activeEl = lineEls[a];
      if (!activeEl) { buildWindow(a); activeEl = lineEls[a]; }
      if (prev && prev !== activeEl) prev.classList.remove('on');
      activeEl.classList.add('on');
      box.classList.toggle('hide', !!P.hide);
      var ws = activeEl.querySelectorAll('.w');
      for (var i = 0; i < ws.length; i++) {
        ws[i].classList.toggle('ghost', !!(P.hide && words && i >= Math.max(1, curWord)));
      }
      if (prev !== activeEl && (Date.now() - userScrollAt > 2200)) centreActive(!!prev === false);
      lastAyah = a;
      ayahInd.textContent = 'الآية ' + arNum(a) + ' من ' + arNum(ayahs.length);
      box.classList.toggle('no-tim', !words);
      lsSet('lastPlay', { code: code, surah: surah, ayah: a });
    }

    function renderWholeSurah() {
      box.innerHTML = ''; lineEls = {}; activeEl = null;
      var frag = document.createDocumentFragment();
      for (var i = 1; i <= ayahs.length; i++) frag.appendChild(makeLine(i));
      box.appendChild(frag);
      winStart = 1; winEnd = ayahs.length;
      curAyah = 1; paintAyah(true);
      ayahInd.textContent = 'سورة ' + surahName(surah) + ' · ' + arNum(ayahs.length) + ' آية';
    }
    /* ----- timing loop ----- */
    function startLoop() {
      cancelAnimationFrame(P.raf);
      var tick = function () {
        if (!P.root) return;
        updTimes();
        if (words && words.length) {
          var t = audio.currentTime * 1000;
          var lo = 0, hi = words.length - 1, idx = -1;
          while (lo <= hi) { var mid = (lo + hi) >> 1; if (words[mid][2] <= t) { idx = mid; lo = mid + 1; } else hi = mid - 1; }
          if (idx >= 0) {
            var e = words[idx];
            var a = e[0] > 0 ? e[0] : 1;
            var wpos = e[1] || 0;
            if (a !== curAyah || wpos !== curWord) {
              var changed = a !== curAyah;
              curAyah = a; curWord = wpos;
              paintAyah(changed);
            }
          }
          if (P.repeat) {
            var b = bounds[curAyah];
            if (b && t >= b.e - 60) { audio.currentTime = b.s / 1000; curWord = 0; }
          }
        }
        P.raf = requestAnimationFrame(tick);
      };
      P.raf = requestAnimationFrame(tick);
    }

    function updTimes() {
      if (scrubbing) return;
      var d = audio.duration, c = audio.currentTime;
      if (!isFinite(d)) { times.innerHTML = '<span class="el">' + fmt(c) + '</span><span class="rem">—</span>'; return; }
      setBar(d ? (c / d) * 100 : 0);
      times.innerHTML = '<span class="el">' + fmt(c) + '</span><span class="rem">-' + fmt(d - c) + '</span>';
    }

    syncChip();
    if (!audio.paused) { bPlay.innerHTML = I.pause; startLoop(); }
    else { updTimes(); }
  }

  /* ---------- data loaders ---------- */
  function loadText(n) {
    if (ST.textCache[n]) return Promise.resolve(ST.textCache[n]);
    if (window.QT && window.QT[n]) { ST.textCache[n] = window.QT[n]; return Promise.resolve(window.QT[n]); }
    /* the text ships with the app as its own file, so it never depends on a live request */
    return new Promise(function (res, rej) {
      var sc = document.createElement('script');
      var done = false;
      sc.src = 'data/text/' + pad3(n) + '.js';
      sc.async = true;
      sc.onload = function () {
        done = true;
        if (window.QT && window.QT[n]) { ST.textCache[n] = window.QT[n]; res(window.QT[n]); }
        else rej(new Error('no text'));
      };
      sc.onerror = function () { done = true; rej(new Error('load')); };
      document.head.appendChild(sc);
      setTimeout(function () { if (!done) { done = true; rej(new Error('slow')); } }, 6000);
    }).catch(function () {
      return getJSON('data/text/' + pad3(n) + '.json').then(function (a) { ST.textCache[n] = a; return a; });
    });
  }

  function loadTimings(code, surah) {
    var key = code + '|' + surah;
    if (ST.timCache[key]) return Promise.resolve(ST.timCache[key]);
    var url = API + '/recitations/' + code.split('/').map(encodeURIComponent).join('/') + '/surahs/' + surah + '/word-timings';
    return getJSON(url).then(function (d) {
      var w = (d && d.data && d.data.words) || [];
      ST.timCache[key] = w;
      return w;
    });
  }

  /* ---------- surah sheet ---------- */
  var sheetEls = [];
  function closeSheet() { sheetEls.forEach(function (e) { e.remove(); }); sheetEls = []; }
  function openSurahSheet(code, cur) {
    closeSheet();
    var bg = el('div', 'sheet-bg');
    var sh = el('div', 'sheet');
    var head = el('div', 'sheet-h', '<b>سورة</b>');
    var x = el('button', 'icon-btn', I.close); x.onclick = closeSheet; head.appendChild(x);
    sh.appendChild(head);
    var body = el('div', 'sheet-b');
    ST.surahs.forEach(function (s) {
      var b = el('button', 'sheet-item' + (s.n === cur ? ' cur' : ''), '<span class="n">' + arNum(s.n) + '</span><span>' + esc(s.name) + '</span>');
      b.onclick = function () { closeSheet(); location.hash = '#/p/' + encodeURIComponent(code) + '/' + s.n; };
      body.appendChild(b);
    });
    sh.appendChild(body);
    bg.onclick = closeSheet;
    document.body.appendChild(bg); document.body.appendChild(sh);
    sheetEls = [bg, sh];
  }

  /* ---------- mushaf (clean text page) ---------- */
  var BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

  function pageRuns(p) { return (ST.mushaf && ST.mushaf[p]) || []; }

  function openMushaf(page) {
    var app = document.getElementById('app');
    page = Math.max(1, Math.min(TOTAL_PAGES, page || 1));
    var desk = isDesk();
    var step = desk ? 2 : 1;

    var wrap = el('div', 'mushaf-screen');

    var top = el('div', 'm-top');
    var back = el('button', 'icon-btn', I.back);
    back.onclick = function () { location.hash = '#/'; };
    top.appendChild(back);
    top.appendChild(el('div', 't', 'المصحف<b id="mTtl"></b>'));
    var jump = el('button', 'icon-btn', I.list);
    jump.onclick = function () { openMushafJump(cur); };
    top.appendChild(jump);
    wrap.appendChild(top);

    var stage = el('div', 'm-stage');
    var pageEls;
    if (desk) {
      stage.className = 'm-stage desk-spread';
      var pR = el('div', 'm-page'), pL = el('div', 'm-page');
      stage.appendChild(pR); stage.appendChild(pL);   // RTL: the odd page sits on the right
      pageEls = [pL, pR];
    } else {
      var pageEl = el('div', 'm-page');
      pageEl.id = 'mPage';
      stage.appendChild(pageEl);
      pageEls = [pageEl];
    }
    wrap.appendChild(stage);

    var bot = el('div', 'm-bot');
    var slider = el('input', 'm-slider');
    slider.type = 'range'; slider.min = 1; slider.max = TOTAL_PAGES; slider.value = page;
    bot.appendChild(slider);
    var nav = el('div', 'm-nav');
    var prev = el('button', 'icon-btn', I.back);
    var pgLbl = el('div', 'pg');
    var next = el('button', 'icon-btn', I.chev);
    nav.appendChild(prev); nav.appendChild(pgLbl); nav.appendChild(next);
    bot.appendChild(nav);
    wrap.appendChild(bot);
    app.appendChild(wrap);

    var cur = page, token = 0;

    function pageHtml(p, runs, byS) {
      var html = '<div class="m-body">';
      runs.forEach(function (r) {
        var s = r[0], from = r[1], to = r[2], arr = byS[s] || [];
        if (from === 1) {
          html += '<div class="m-surah"><b>' + esc(surahName(s)) + '</b></div>';
          if (s !== 1 && s !== 9) html += '<div class="m-basmala">' + BASMALA + '</div>';
        }
        html += '<p class="m-text">';
        for (var i = from; i <= to && i <= arr.length; i++) {
          html += '<span class="m-ayah">' + esc(arr[i - 1]) +
            '<span class="m-num">' + arNum(i) + '</span></span> ';
        }
        html += '</p>';
      });
      return html + '</div><div class="m-pnum">' + arNum(p) + '</div>';
    }

    function buildInto(target, p) {
      var runs = pageRuns(p);
      if (!runs.length) { target.innerHTML = '<div class="m-empty">الصفحة مش موجودة</div>'; return Promise.resolve(); }
      var need = [];
      runs.forEach(function (r) { if (need.indexOf(r[0]) < 0) need.push(r[0]); });
      var myToken = token;
      return Promise.all(need.map(function (s) { return loadText(s); })).then(function (texts) {
        if (myToken !== token) return;
        var byS = {};
        need.forEach(function (s, i) { byS[s] = texts[i]; });
        target.innerHTML = pageHtml(p, runs, byS);
      });
    }

    function build(p) {
      var runs = pageRuns(p);
      var ttl = wrap.querySelector('#mTtl');
      if (ttl && runs.length) ttl.textContent = 'سورة ' + surahName(runs[0][0]);
      token++;
      var jobs;
      if (desk) jobs = [buildInto(pageEls[0], Math.min(TOTAL_PAGES, p + 1)), buildInto(pageEls[1], p)];
      else jobs = [buildInto(pageEls[0], p)];
      return Promise.all(jobs).then(function () {
        if (!desk) stage.scrollTop = 0;
        fitAll();
      });
    }

    // shrink the text a touch on dense pages so every page fits like a printed one
    function fitPage() {
      var pg = pageEls[0];
      var txts = pg.querySelectorAll('.m-text');
      if (!txts.length) return;
      var size = 18.5;
      txts.forEach(function (t) { t.style.fontSize = ''; });
      var guard = 0;
      while (pg.scrollHeight > stage.clientHeight + 1 && size > 15 && guard < 40) {
        size -= 0.35; guard++;
        txts.forEach(function (t) { t.style.fontSize = size.toFixed(2) + 'px'; });
      }
    }

    // two pages side by side: the text is set to fill the page like a printed mushaf,
    // and both pages of a spread share one size so the pair looks even
    function setSize(pg, s) {
      pg.querySelectorAll('.m-text').forEach(function (t) { t.style.fontSize = s.toFixed(2) + 'px'; });
    }
    function fitBox(pg) {
      var txts = pg.querySelectorAll('.m-text');
      if (!txts.length) return 0;
      var body = pg.querySelector('.m-body');
      var pn = pg.querySelector('.m-pnum');
      var avail = pg.clientHeight - (pn ? pn.offsetHeight + 18 : 0) - 40;
      if (avail < 100) avail = pg.clientHeight - 60;
      var size = 22, guard = 0;
      setSize(pg, size);
      while (body.scrollHeight < avail && size < 40 && guard < 40) { size += 0.5; setSize(pg, size); guard++; }
      guard = 0;
      while (body.scrollHeight > avail && size > 12 && guard < 60) { size -= 0.25; setSize(pg, size); guard++; }
      return size;
    }
    function fitAll() {
      if (!desk) { fitPage(); return; }
      var sizes = [];
      pageEls.forEach(function (pg) { var s = fitBox(pg); if (s) sizes.push(s); });
      if (!sizes.length) return;
      var m = Math.min.apply(null, sizes);
      pageEls.forEach(function (pg) { if (pg.querySelector('.m-text')) setSize(pg, m); });
    }

    // the mushaf text is set in AmiriQuran, which arrives after the first paint:
    // measure again once it is in, or the page comes out too small
    function refitSoon() {
      if (!desk) return;
      var again = function () { if (wrap.isConnected) fitAll(); };
      try {
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
      } catch (e) {}
      setTimeout(again, 400);
      setTimeout(again, 1600);
    }

    function go(p, push) {
      p = Math.max(1, Math.min(TOTAL_PAGES, p));
      if (desk && p % 2 === 0) p = p - 1;      // a spread always starts on an odd page
      cur = p;
      build(p);
      slider.value = p;
      pgLbl.textContent = desk
        ? 'صفحة ' + arNum(p) + ' - ' + arNum(Math.min(TOTAL_PAGES, p + 1))
        : 'صفحة ' + arNum(p) + ' / ' + arNum(TOTAL_PAGES);
      lsSet('lastPage', p);
      if (push !== false) history.replaceState(null, '', '#/mushaf/' + p);
      refitSoon();
    }
    prev.onclick = function () { go(cur - step); };
    next.onclick = function () { go(cur + step); };
    slider.oninput = function () { go(parseInt(slider.value, 10)); };

    var sx = 0, sy = 0, tracking = false;
    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        if (dx < 0) go(cur + step); else go(cur - step);
      }
    }, { passive: true });

    go(page, false);
  }

  function openMushafJump(fromPage) {
    closeSheet();
    var bg = el('div', 'sheet-bg');
    var sh = el('div', 'sheet');
    var head = el('div', 'sheet-h', '<b>روح لسورة</b>');
    var x = el('button', 'icon-btn', I.close); x.onclick = closeSheet; head.appendChild(x);
    sh.appendChild(head);
    var body = el('div', 'sheet-b');
    var curS = null;
    for (var i = 1; i <= 114; i++) { if ((ST.pages[i] || 9999) <= fromPage) curS = i; }
    ST.surahs.forEach(function (s) {
      var b = el('button', 'sheet-item' + (s.n === curS ? ' cur' : ''),
        '<span class="n">' + arNum(s.n) + '</span><span>' + esc(s.name) + '</span><span class="spacer"></span><span class="sa" style="font-size:11px;color:var(--muted)">' + arNum(ST.pages[s.n] || '') + '</span>');
      b.onclick = function () { closeSheet(); location.hash = '#/mushaf/' + (ST.pages[s.n] || 1); };
      body.appendChild(b);
    });
    sh.appendChild(body);
    bg.onclick = closeSheet;
    document.body.appendChild(bg); document.body.appendChild(sh);
    sheetEls = [bg, sh];
  }

  /* ---------- credits ---------- */
  function creditsView() {
    var s = el('div', 'screen');
    var bar = el('div', 'topbar');
    var back = el('button', 'icon-btn', I.back); back.onclick = function () { location.hash = '#/'; };
    bar.appendChild(back); bar.appendChild(el('div', '', '<h1>عن التطبيق</h1>')); s.appendChild(bar);
    var c = el('div', 'cred');
    c.innerHTML =
      '<div class="card"><p style="color:var(--text);font-size:15px;font-weight:600;margin-bottom:8px">القرآن الكريم — تلاوات ومصحف</p>' +
      '<p>تطبيق بسيط لسماع القرآن كامل بصوت القرّاء المشهورين، وقراءة المصحف صفحة صفحة زي المصحف الورقي. مجاني، من غير حساب، ومن غير إعلانات، ومفيش أي بيانات بتتجمّع عنك.</p></div>' +
      '<h3>الصوت والتلاوات</h3>' +
      '<p>التلاوات وآيات المزامنة من <a href="https://mp3quran.net" target="_blank" rel="noopener">mp3quran.net</a>، وبيسمح باستخدام المواد ونشرها.</p>' +
      '<h3>المصحف</h3>' +
      '<p>نص المصحف بالرسم العثماني مقسّم على ٦٠٤ صفحة زي مصحف المدينة، وتقسيم الصفحات من <a href="https://alquran.cloud" target="_blank" rel="noopener">alquran.cloud</a>.</p>' +
      '<h3>نص الآيات</h3>' +
      '<p>الرسم العثماني من إصدارات mp3quran للقرآن الكريم.</p>' +
      '<h3>الأذكار</h3>' +
      '<p>نصوص الأذكار من «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني، وأذكار الصباح والمساء مع تخريج الأحاديث من قاعدة أذكار الصباح والمساء.</p>' +
      photoCreditHtml() +
      '<h3>حاجة عن التطبيق</h3>' +
      '<p>كل سورة كاملة عندك من غير نت بعد ما تفتحها مرة. التطبيق مش بيشتغل من غير اتصال في أول فتحة بس.</p>' +
      '<p style="margin-top:18px;color:var(--muted-2);font-size:12px">الإصدار ١٫٠</p>';
    s.appendChild(c);
    return s;
  }

  function photoCreditHtml() {
    var seen = {}, rows = [];
    ST.reciters.forEach(function (r) {
      if (!r.photo) return;
      var n = r.label || r.name;
      if (seen[n]) return;
      seen[n] = 1;
      rows.push('<li>' + esc(n) + ' — ' + esc(r.photoBy || 'غير معروف') + ' — ' + esc(r.photoLic || '') + '</li>');
    });
    if (!rows.length) return '';
    return '<h3>صور القرّاء</h3>' +
      '<p>الصور من <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">ويكيميديا كومنز</a>، ' +
      'ورخصة كل صورة مذكورة مع اسم صاحبها. الصور إما في الملك العام أو تحت رخصة حرة، والرخصة مكتوبة مع كل صورة.</p>' +
      '<p>وبعض الصور من موقع <a href="https://tvquran.com" target="_blank" rel="noopener">tvquran.com</a>، مأخوذة من صفحة كل قارئ عنده.</p>' +
      '<ul style="font-size:12px;color:var(--muted);line-height:1.9;padding-inline-start:16px;margin:0">' + rows.join('') + '</ul>' +
      motifCreditHtml();
  }

  function motifCreditHtml() {
    var rows = MOTIFS.map(function (m) {
      return '<li>' + esc(m.t) + ' — ' + esc(m.l) + '</li>';
    }).join('');
    return '<h3>الزخارف</h3>' +
      '<p>الزخارف اللي بتظهر مكان صورة القارئ لما مش متوفرة، كلها من ويكيميديا كومنز وفي الملك العام أو تحت رخصة حرة.</p>' +
      '<ul style="font-size:12px;color:var(--muted);line-height:1.9;padding-inline-start:16px;margin:0">' + rows + '</ul>';
  }

  /* ---------- الأذكار ---------- */
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg>';
  var BEAD = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="13" r="6"/><path d="M12 7V4"/><circle cx="12" cy="3" r="1.2" fill="currentColor" stroke="none"/></svg>';
  var NOTE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>';

  function azSets() { return (window.ADHKAR && window.ADHKAR.sets) || []; }
  function azSet(id) { var a = azSets(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function azToday() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function azState(id) {
    var s = lsGet('azk:' + id, null);
    if (!s || s.d !== azToday()) return { d: azToday(), done: {} };
    return s;
  }
  function azSave(id, s) { lsSet('azk:' + id, s); }
  function azDone(s) { var n = 0; for (var k in s.done) { if (s.done[k]) n++; } return n; }
  function azStrip(t) { return String(t).replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, ''); }
  function azCount(it) {
    if (it.nd) return azStrip(it.nd);
    if (/مرّة|مرَّات|مرة|مرات|مِائَة|مائة/.test(it.x)) return '';
    var n = it.n || 1;
    if (n === 1) return 'مرة واحدة';
    if (n === 2) return 'مرّتين';
    if (n <= 10) return arNum(n) + ' مرّات';
    return arNum(n) + ' مرّة';
  }

  function adhkarTab() {
    var w = el('div');
    var sets = azSets();
    if (!sets.length) { w.appendChild(el('div', 'empty', 'الأذكار مش متاحة.')); return w; }
    w.appendChild(el('div', 'sect', 'الأذكار (' + arNum(sets.length) + ')'));
    var g = el('div', 'azgrid');
    sets.forEach(function (st) {
      var n = azDone(azState(st.id));
      var b = el('button', 'azcard');
      b.innerHTML =
        '<span class="az-ic">' + BEAD + '</span>' +
        '<span class="az-n">' + esc(st.t) + '</span>' +
        (st.s ? '<span class="az-s">' + esc(st.s) + '</span>' : '') +
        '<span class="az-f"><span class="az-b">' + esc(st.c) + ' ذكر</span>' +
        (n ? '<span class="az-p">تم ' + arNum(n) + '</span>' : '') + '</span>';
      b.onclick = function () { location.hash = '#/azk/' + st.id; };
      g.appendChild(b);
    });
    w.appendChild(g);
    w.appendChild(el('div', 'az-src', 'النصوص من «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني، وأذكار الصباح والمساء مع تخريج الأحاديث من قاعدة أذكار الصباح والمساء.'));
    return w;
  }

  function adhkarView(st) {
    var s = el('div', 'screen');
    var bar = el('div', 'topbar');
    var back = el('button', 'icon-btn', I.back);
    back.onclick = function () { location.hash = '#/azk'; };
    bar.appendChild(back);
    bar.appendChild(el('div', '', '<h1>' + esc(st.t) + '</h1>'));
    s.appendChild(bar);

    var meta = el('div', 'az-meta');
    s.appendChild(meta);
    var list = el('div');
    s.appendChild(list);
    var state = azState(st.id);
    var tot = st.items.length;

    function paintMeta() {
      var n = azDone(state);
      meta.innerHTML =
        '<div class="az-mrow"><span class="az-mn">' + arNum(n) + ' من ' + arNum(tot) + '</span>' +
        (st.s ? '<span class="az-ms">' + esc(st.s) + '</span>' : '') + '</div>' +
        '<div class="az-bar"><i style="width:' + (tot ? Math.round(n * 100 / tot) : 0) + '%"></i></div>' +
        (n ? '<button class="az-reset" type="button">ابدأ من جديد</button>' : '');
      var r = meta.querySelector('.az-reset');
      if (r) r.onclick = function () { state.done = {}; azSave(st.id, state); paint(); };
    }

    function paint() {
      list.innerHTML = '';
      st.items.forEach(function (it, i) {
        var row = el('div', 'azitem' + (state.done[i] ? ' on' : ''));
        var c = azCount(it);
        row.innerHTML =
          '<div class="az-x">' + esc(it.x) + '</div>' +
          '<div class="az-f">' + (c ? '<span class="az-c">' + esc(c) + '</span>' : '<span></span>') +
          '<button class="az-done" type="button" aria-label="تم">' + TICK + '</button></div>';
        row.querySelector('.az-done').onclick = function () {
          state.done[i] = !state.done[i];
          row.classList.toggle('on', !!state.done[i]);
          azSave(st.id, state);
          paintMeta();
        };
        list.appendChild(row);
      });
      paintMeta();
    }
    paint();

    s.appendChild(el('div', 'az-src', 'المصدر: ' + (st.src || 'حصن المسلم')));
    return s;
  }

  /* ---------- install as an app (Chrome on laptop / Android) ---------- */
  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  function installOffered() {
    return !!window.__installEv && !isStandalone() && !lsGet('installed', 0);
  }
  function installBtn() {
    var b = el('button', 'install-btn', 'ثبّت التطبيق على الجهاز');
    b.onclick = function () {
      var ev = window.__installEv; if (!ev) return;
      window.__installEv = null; b.remove();
      try { ev.prompt(); } catch (e) {}
    };
    return b;
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); window.__installEv = e;
    if (lsGet('installed', 0)) return;          // already installed in this browser
    if (isDesk()) { D.railKey = ''; deskRailPaint(parseHash()); return; }
    var br = document.querySelector('.brand');
    if (br && !br.querySelector('.install-btn') && !isStandalone()) br.appendChild(installBtn());
  });
  window.addEventListener('appinstalled', function () {
    window.__installEv = null;
    lsSet('installed', 1);
    var x = document.querySelector('.install-btn'); if (x) x.remove();
    if (isDesk()) { D.railKey = ''; deskRailPaint(parseHash()); }
  });

  /* ---------- crossing the desktop breakpoint ---------- */
  var lastDesk = null;
  function onWidthChange() {
    var d = isDesk();
    if (d === lastDesk) return;
    lastDesk = d;
    if (!d) deskRemove();
    if (ST.ready) render();
  }
  try { if (DESK_MQ && DESK_MQ.addEventListener) DESK_MQ.addEventListener('change', onWidthChange); } catch (e) {}

  /* ---------- service worker ---------- */
  function registerSW() {
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      try { reg.update(); } catch (e) {}
      setInterval(function () { try { reg.update(); } catch (e) {} }, 30 * 60 * 1000);
    }).catch(function () {});
    var pageBuild = (document.querySelector('meta[name=build]') || {}).content || '';
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading || !hadController) return;
      // never yank the page out from under someone who is listening or reading
      if (document.querySelector('.player') || document.querySelector('.mushaf-screen')) return;
      fetch('index.html', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
        var m = /name="build" content="([^"]+)"/.exec(t);
        if (m && m[1] && m[1] !== pageBuild) { reloading = true; location.reload(); }
      }).catch(function () {});
    });
  }

  document.addEventListener('DOMContentLoaded', boot);
  if (document.readyState !== 'loading') boot();
})();
