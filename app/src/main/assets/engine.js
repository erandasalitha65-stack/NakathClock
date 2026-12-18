// Jyotisha engine: sidereal (Lahiri) positions, panchanga, rahu kalaya,
// lagna, Vimshottari dasha, gochara. Needs astronomy-engine as global `Astronomy`.
(function (root) {
  const A = root.Astronomy || (typeof require !== 'undefined' ? require('astronomy-engine') : null);
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const norm = x => ((x % 360) + 360) % 360;

  const SL = {
    rashi: ['මේෂ', 'වෘෂභ', 'මිථුන', 'කටක', 'සිංහ', 'කන්‍යා', 'තුලා', 'වෘශ්චික', 'ධනු', 'මකර', 'කුම්භ', 'මීන'],
    graha: { Sun: 'රවි', Moon: 'චන්ද්‍ර', Mars: 'කුජ', Mercury: 'බුධ', Jupiter: 'ගුරු', Venus: 'සිකුරු', Saturn: 'සෙනසුරු', Rahu: 'රාහු', Ketu: 'කේතු' },
    nak: ['අස්විද', 'බෙරණ', 'කැති', 'රෙහෙණ', 'මුවසිරස', 'අද', 'පුනාවස', 'පුෂ', 'අස්ලිය', 'මා', 'පුවපල්', 'උත්රපල්', 'හත', 'සිත', 'සා', 'විසා', 'අනුර', 'දෙට', 'මුල', 'පුවසල', 'උත්රසල', 'සුවණ', 'දෙනට', 'සියාවස', 'පුවපුටුප', 'උත්රපුටුප', 'රේවතී'],
    tithi: ['පෑළවිය', 'දියවක', 'තියවක', 'චතුර්ථිය', 'පංචමිය', 'සස්වක', 'සතවක', 'අටවක', 'නවවක', 'දසවක', 'එකොළොස්වක', 'දොළොස්වක', 'තෙළෙස්වක', 'තුදුස්වක'],
    yoga: ['විෂ්කම්භ', 'ප්‍රීති', 'ආයුෂ්මාන්', 'සෞභාග්‍ය', 'ශෝභන', 'අතිගණ්ඩ', 'සුකර්ම', 'ධෘති', 'ශූල', 'ගණ්ඩ', 'වෘද්ධි', 'ධ්‍රැව', 'ව්‍යාඝාත', 'හර්ෂණ', 'වජ්‍ර', 'සිද්ධි', 'ව්‍යතීපාත', 'වරීයාන්', 'පරිඝ', 'ශිව', 'සිද්ධ', 'සාධ්‍ය', 'ශුභ', 'ශුක්ල', 'බ්‍රහ්ම', 'ඉන්ද්‍ර', 'වෛධෘති'],
    karanaMove: ['බව', 'බාලව', 'කෞලව', 'තෛතිල', 'ගර', 'වණිජ', 'විෂ්ටි'],
    day: ['ඉරිදා', 'සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා']
  };

  // ---------- time zone (Sri Lanka history) ----------
  // Returns offset in minutes for a local civil time in Sri Lanka.
  function slOffsetMin(y, m, d, hh, mi) {
    const k = Date.UTC(y, m - 1, d, hh, mi);
    // World War II (1942-1945)
    if (k >= Date.UTC(1942, 0, 5, 0, 0) && k < Date.UTC(1942, 8, 1, 0, 0)) return 360;
    if (k >= Date.UTC(1942, 8, 1, 0, 0) && k < Date.UTC(1945, 9, 16, 2, 0)) return 390;
    if (k >= Date.UTC(1996, 4, 25, 0, 0) && k < Date.UTC(1996, 9, 26, 0, 30)) return 390;
    if (k >= Date.UTC(1996, 9, 26, 0, 0) && k < Date.UTC(2006, 3, 15, 0, 30)) return 360;
    return 330;
  }

  // ---------- positions ----------
  const AYAN = { lahiri: 0, raman: 1.43, kp: 0.1 }; // offsets from Lahiri (approx.)
  let ayanOff = 0;
  function setAyanamsa(name) { ayanOff = AYAN[name] || 0; }
  function ayanamsa(t) { // Lahiri (Chitrapaksha) approx, degrees, minus chosen offset
    const T = (t.tt + 36524.5) / 36525; // centuries since J1900.0
    return 22.460148 + 1.396042 * T + 0.000308 * T * T - ayanOff;
  }
  function tropLon(body, t) {
    if (body === 'Sun') return A.SunPosition(t).elon;
    if (body === 'Moon') { // ecliptic of date
      const v = A.GeoVector(A.Body.Moon, t, true);
      return A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t), v)).lon;
    }
    const v = A.GeoVector(A.Body[body], t, true);
    return A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t), v)).lon;
  }
  function meanNode(t) {
    const T = t.tt / 36525;
    return norm(125.04452 - 1934.136261 * T + 0.0020708 * T * T + T * T * T / 450000);
  }
  function sid(body, t) {
    const ay = ayanamsa(t);
    if (body === 'Rahu') return norm(meanNode(t) - ay);
    if (body === 'Ketu') return norm(meanNode(t) + 180 - ay);
    return norm(tropLon(body, t) - ay);
  }
  const BODIES = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  function allPositions(t) {
    const out = {};
    for (const b of BODIES) {
      const l = sid(b, t);
      let retro = false;
      if (b !== 'Sun' && b !== 'Moon' && b !== 'Rahu' && b !== 'Ketu') {
        const d = norm(sid(b, t.AddDays(0.5)) - sid(b, t.AddDays(-0.5)) + 180) - 180;
        retro = d < 0;
      }
      out[b] = { lon: l, rashi: Math.floor(l / 30), deg: l % 30, nak: Math.floor(l / (360 / 27)), retro };
    }
    return out;
  }

  function ascendant(t, lat, lon) {
    const gst = A.SiderealTime(t); // hours
    const ramc = norm(gst * 15 + lon) * D2R;
    const T = t.tt / 36525;
    const eps = (23.4392911 - 0.0130042 * T) * D2R;
    const phi = lat * D2R;
    const asc = Math.atan2(Math.cos(ramc), -(Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(ramc))) * R2D;
    return norm(asc - ayanamsa(t));
  }

  // ---------- search helpers ----------
  // find time when f(t) (an angle 0..360, increasing) crosses target, between t0 and t0+maxDays
  function findCross(f, target, t0, maxDays) {
    let a = t0, fa = norm(f(a) - target + 180) - 180;
    const step = 0.25;
    for (let x = step; x <= maxDays + 1e-9; x += step) {
      const b = t0.AddDays(x), fb = norm(f(b) - target + 180) - 180;
      if (fa < 0 && fb >= 0) {
        let lo = a, hi = b;
        for (let i = 0; i < 40; i++) {
          const mid = A.MakeTime(new Date((lo.date.getTime() + hi.date.getTime()) / 2));
          const fm = norm(f(mid) - target + 180) - 180;
          if (fm < 0) lo = mid; else hi = mid;
        }
        return hi;
      }
      a = b; fa = fb;
    }
    return null;
  }

  const fTithi = t => norm(tropLon('Moon', t) - tropLon('Sun', t));
  const fNak = t => sid('Moon', t);
  const fYoga = t => norm(sid('Moon', t) + sid('Sun', t));

  // ---------- panchanga ----------
  function panchanga(dateY, dateM, dateD, lat, lon) {
    const obs = new A.Observer(lat, lon, 0);
    const off = 330; // today: Sri Lanka +5:30
    const midnightUtc = new Date(Date.UTC(dateY, dateM - 1, dateD, 0, 0) - off * 60000);
    const t0 = A.MakeTime(midnightUtc);
    const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, t0, 1);
    const set = A.SearchRiseSet(A.Body.Sun, obs, -1, rise || t0, 1);
    const nextRise = A.SearchRiseSet(A.Body.Sun, obs, +1, set || t0, 1);
    const tr = rise || t0;
    const wd = new Date(Date.UTC(dateY, dateM - 1, dateD)).getUTCDay();

    const ti = fTithi(tr), tiIdx = Math.floor(ti / 12);
    const tiEnd = findCross(fTithi, (tiIdx + 1) * 12 % 360, tr, 2);
    const nk = fNak(tr), nkIdx = Math.floor(nk / (360 / 27));
    const nkEnd = findCross(fNak, ((nkIdx + 1) * 360 / 27) % 360, tr, 2);
    const yg = fYoga(tr), ygIdx = Math.floor(yg / (360 / 27));
    const ygEnd = findCross(fYoga, ((ygIdx + 1) * 360 / 27) % 360, tr, 2);
    const kIdx = Math.floor(ti / 6); // 0..59
    const kEnd = findCross(fTithi, ((kIdx + 1) * 6) % 360, tr, 1.5);

    // rahu kalaya: day split in 8 parts
    let rahu = null;
    if (rise && set) {
      const part = (set.date - rise.date) / 8;
      const seg = [8, 2, 7, 5, 6, 4, 3][wd] - 1;
      rahu = { start: new Date(rise.date.getTime() + seg * part), end: new Date(rise.date.getTime() + (seg + 1) * part) };
    }
    return {
      weekday: SL.day[wd], sunrise: rise && rise.date, sunset: set && set.date, nextSunrise: nextRise && nextRise.date,
      tithi: { name: tithiName(tiIdx), paksha: tiIdx < 15 ? 'පුර පක්ෂය' : 'අව පක්ෂය', end: tiEnd && tiEnd.date },
      nakshatra: { name: SL.nak[nkIdx], end: nkEnd && nkEnd.date },
      yoga: { name: SL.yoga[ygIdx], end: ygEnd && ygEnd.date },
      karana: { name: karanaName(kIdx), end: kEnd && kEnd.date },
      moonRashi: SL.rashi[Math.floor(sid('Moon', tr) / 30)],
      rahu, ayanamsa: ayanamsa(tr)
    };
  }
  function tithiName(i) {
    if (i === 14) return 'පසළොස්වක (පොහොය)';
    if (i === 29) return 'අමාවක';
    return SL.tithi[i % 15];
  }
  function karanaName(k) {
    if (k === 0) return 'කිංස්තුඝ්න';
    if (k === 57) return 'ශකුනි';
    if (k === 58) return 'චතුෂ්පාද';
    if (k === 59) return 'නාග';
    return SL.karanaMove[(k - 1) % 7];
  }

  // ---------- Vimshottari dasha ----------
  const DASHA = [['Ketu', 7], ['Venus', 20], ['Sun', 6], ['Moon', 10], ['Mars', 7], ['Rahu', 18], ['Jupiter', 16], ['Saturn', 19], ['Mercury', 17]];
  const YEAR = 365.2425 * 86400000;
  function dasha(birthDate, moonLon) {
    const span = 360 / 27;
    const nak = Math.floor(moonLon / span);
    const frac = (moonLon % span) / span;
    const start = nak % 9;
    const list = [];
    let t = birthDate.getTime() - frac * DASHA[start][1] * YEAR; // theoretical start
    for (let n = 0; n < 9 * 2; n++) {
      const [lord, yrs] = DASHA[(start + n) % 9];
      const s = t, e = t + yrs * YEAR;
      const subs = [];
      let st = s;
      for (let j = 0; j < 9; j++) {
        const [sl, sy] = DASHA[(start + n + j) % 9];
        const len = yrs * sy / 120 * YEAR;
        subs.push({ lord: sl, start: new Date(st), end: new Date(st + len) });
        st += len;
      }
      list.push({ lord, years: yrs, start: new Date(s), end: new Date(e), subs });
      t = e;
      if (t > birthDate.getTime() + 120 * YEAR) break;
    }
    return { nakshatra: SL.nak[nak], list };
  }

  // ---------- gochara (transit from natal moon sign) ----------
  // houses (1..12) counted from janma rashi that are GOOD for each planet (classical)
  const GOOD = {
    Sun: [3, 6, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11],
    Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11], Rahu: [3, 6, 11], Ketu: [3, 6, 11]
  };
  function gochara(natalMoonRashi, natalLagnaRashi, t) {
    const pos = allPositions(t);
    const rows = [];
    for (const b of BODIES) {
      const h = (pos[b].rashi - natalMoonRashi + 12) % 12 + 1;
      const hl = natalLagnaRashi == null ? null : (pos[b].rashi - natalLagnaRashi + 12) % 12 + 1;
      rows.push({ body: b, rashi: pos[b].rashi, deg: pos[b].deg, retro: pos[b].retro, house: h, houseLagna: hl, good: GOOD[b].includes(h) });
    }
    // special Saturn periods
    const sh = rows.find(r => r.body === 'Saturn').house;
    const special = [];
    if (sh === 12 || sh === 1 || sh === 2) special.push('ඇට සනිය (සාඩේ සාති) - ' + (sh === 12 ? 'පළමු' : sh === 1 ? 'දෙවන' : 'තෙවන') + ' අදියර');
    if (sh === 8) special.push('අෂ්ටම සෙනසුරු (8 වැන්නේ සෙනසුරු)');
    if (sh === 4) special.push('අර්ධාෂ්ටම සෙනසුරු (4 වැන්නේ සෙනසුරු)');
    const jh = rows.find(r => r.body === 'Jupiter').house;
    if ([1, 3, 4, 6, 8, 10, 12].includes(jh)) special.push('ගුරු අපලය (ගුරු ' + jh + ' වැන්නේ)');
    const rh = rows.find(r => r.body === 'Rahu').house;
    if ([1, 5, 7, 8, 9, 12].includes(rh)) special.push('රාහු අපලය (රාහු ' + rh + ' වැන්නේ)');
    return { rows, special };
  }

  // Saturn / Jupiter sign-change dates ahead (for "when does apala end")
  function nextSignChange(body, t, maxDays) {
    const r0 = Math.floor(sid(body, t) / 30);
    for (let d = 1; d <= maxDays; d += 1) {
      const t2 = t.AddDays(d), r = Math.floor(sid(body, t2) / 30);
      if (r !== r0) {
        let lo = t.AddDays(d - 1), hi = t2;
        for (let i = 0; i < 30; i++) {
          const mid = A.MakeTime(new Date((lo.date.getTime() + hi.date.getTime()) / 2));
          if (Math.floor(sid(body, mid) / 30) === r0) lo = mid; else hi = mid;
        }
        return { date: hi.date, to: r };
      }
    }
    return null;
  }

  function natal(b) { // b: {y,m,d,hh,mi,lat,lon}
    const off = b.force530 ? 330 : slOffsetMin(b.y, b.m, b.d, b.hh, b.mi);
    const utc = new Date(Date.UTC(b.y, b.m - 1, b.d, b.hh, b.mi) - off * 60000);
    const t = A.MakeTime(utc);
    const pos = allPositions(t);
    const lagna = ascendant(t, b.lat, b.lon);
    return { utc, offsetMin: off, pos, lagna, lagnaRashi: Math.floor(lagna / 30), dasha: dasha(utc, pos.Moon.lon) };
  }

  const api = { setAyanamsa, SL, BODIES, panchanga, natal, gochara, allPositions, nextSignChange, ayanamsa, slOffsetMin, sid, ascendant };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Jyotisha = api;
})(typeof window !== 'undefined' ? window : globalThis);
