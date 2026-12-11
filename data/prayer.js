/* Prayer times — Egyptian General Authority of Survey (Fajr 19.5°, Isha 17.5°).
   Everything is computed on the device. No network, no API, no cached table.
   The local clock comes from Intl with Africa/Cairo, so Egypt's daylight saving
   is whatever the device's own time-zone database says it is that day. */
(function (root) {
  var DEG = Math.PI / 180;
  function sin(d) { return Math.sin(d * DEG); }
  function cos(d) { return Math.cos(d * DEG); }
  function tan(d) { return Math.tan(d * DEG); }
  function asin(x) { return Math.asin(x) / DEG; }
  function acos(x) { return Math.acos(x) / DEG; }
  function atan2(y, x) { return Math.atan2(y, x) / DEG; }
  function fixAngle(a) { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; }
  function fixHour(a) { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = fixHour(atan2(cos(e) * sin(L), cos(L)) / 15);
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - RA };
  }

  function midDay(jd, lon) { return fixHour(12 - sunPosition(jd).eqt) - lon / 15; }

  function angleTime(jd, lat, angle, dir, lon) {
    var p = sunPosition(jd);
    var t = 1 / 15 * acos((-sin(angle) - sin(p.decl) * sin(lat)) / (cos(p.decl) * cos(lat)));
    return midDay(jd, lon) + (dir === 'ccw' ? -t : t);
  }

  function asrTime(jd, lat, factor, lon) {
    var p = sunPosition(jd);
    return angleTime(jd, lat, -atan2(1, factor + tan(Math.abs(lat - p.decl))), 'cw', lon);
  }

  /* hours are UTC hours of the given Cairo calendar date */
  function raw(y, m, d, opt) {
    opt = opt || {};
    var lat = opt.lat == null ? 30.0444 : opt.lat;
    var lon = opt.lon == null ? 31.2357 : opt.lon;
    var jd = julian(y, m, d) - lon / (15 * 24);
    var r = {
      fajr: angleTime(jd, lat, opt.fajr == null ? 19.5 : opt.fajr, 'ccw', lon),
      sunrise: angleTime(jd, lat, 0.833, 'ccw', lon),
      dhuhr: midDay(jd, lon),
      asr: asrTime(jd, lat, 1, lon),
      maghrib: angleTime(jd, lat, 0.833, 'cw', lon),
      isha: angleTime(jd, lat, opt.isha == null ? 17.5 : opt.isha, 'cw', lon)
    };
    /* one minute of safety on every prayer, the way the printed Egyptian
       calendars do it: never a minute before the time. Sunrise stays exact. */
    ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].forEach(function (k) { r[k] += 1 / 60; });
    return r;
  }

  function toDate(y, m, d, utcHours) {
    return new Date(Date.UTC(y, m - 1, d) + Math.round(utcHours * 3600 * 1000));
  }

  /* local calendar date in Cairo for a given instant */
  function cairoDate(when) {
    var f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' });
    var p = f.format(when || new Date()).split('-');
    return { y: +p[0], m: +p[1], d: +p[2] };
  }

  function timesFor(when) {
    var c = cairoDate(when);
    var r = raw(c.y, c.m, c.d);
    var out = {};
    for (var k in r) out[k] = toDate(c.y, c.m, c.d, r[k]);
    return out;
  }

  function next(when) {
    when = when || new Date();
    var t = timesFor(when);
    var order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    for (var i = 0; i < order.length; i++) if (t[order[i]] > when) return { key: order[i], at: t[order[i]] };
    var tomorrow = timesFor(new Date(when.getTime() + 86400000));
    return { key: 'fajr', at: tomorrow.fajr };
  }

  root.PrayerTimes = {
    timesFor: timesFor, next: next, cairoDate: cairoDate,
    ORDER: ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']
  };
})(typeof module !== 'undefined' && module.exports ? module.exports : window);
