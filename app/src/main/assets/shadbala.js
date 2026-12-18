// Shadbala (six-fold planetary strength), after Brihat Parashara Hora Shastra.
// Values in virupas (shashtiamsas); 60 virupas = 1 rupa. Some parts are simplified - see notes in the UI.
(function () {
  const A = Astronomy;
  const P7 = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const norm = x => ((x % 360) + 360) % 360;
  const adist = (a, b) => { const d = Math.abs(norm(a - b)); return d > 180 ? 360 - d : d; };
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const DEBIL = { Sun: 190, Moon: 213, Mars: 118, Mercury: 345, Jupiter: 275, Venus: 177, Saturn: 20 };
  const MT = { Sun: [4, 0, 20], Moon: [1, 3, 30], Mars: [0, 0, 12], Mercury: [5, 15, 20], Jupiter: [8, 0, 10], Venus: [6, 0, 15], Saturn: [10, 0, 20] };
  const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
  const NAT = { // natural friendship: f = friend, e = enemy, else neutral
    Sun: { f: ['Moon', 'Mars', 'Jupiter'], e: ['Venus', 'Saturn'] }, Moon: { f: ['Sun', 'Mercury'], e: [] },
    Mars: { f: ['Sun', 'Moon', 'Jupiter'], e: ['Mercury'] }, Mercury: { f: ['Sun', 'Venus'], e: ['Moon'] },
    Jupiter: { f: ['Sun', 'Moon', 'Mars'], e: ['Mercury', 'Venus'] }, Venus: { f: ['Mercury', 'Saturn'], e: ['Sun', 'Moon'] },
    Saturn: { f: ['Mercury', 'Venus'], e: ['Sun', 'Moon', 'Mars'] }
  };
  const NAISARGIKA = { Sun: 60, Moon: 51.43, Venus: 42.86, Jupiter: 34.29, Mercury: 25.71, Mars: 17.14, Saturn: 8.57 };
  const REQUIRED = { Sun: 390, Moon: 360, Mars: 300, Mercury: 420, Jupiter: 390, Venus: 330, Saturn: 300 };
  const SPEED = { Mars: [0.79, -0.40], Mercury: [2.2, -1.4], Jupiter: [0.25, -0.14], Venus: [1.26, -0.63], Saturn: [0.13, -0.08] };
  const WEEK = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const HORA_SEQ = ['Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter', 'Mars'];

  function vargaSign(lon, d) {
    const s = Math.floor(lon / 30), deg = lon % 30, odd = s % 2 === 0;
    switch (d) {
      case 1: return s;
      case 2: return odd ? (deg < 15 ? 4 : 3) : (deg < 15 ? 3 : 4);
      case 3: return (s + Math.floor(deg / 10) * 4) % 12;
      case 7: return (s + (odd ? 0 : 6) + Math.floor(deg / (30 / 7))) % 12;
      case 9: return Math.floor(lon * 9 / 30) % 12;
      case 12: return (s + Math.floor(deg / 2.5)) % 12;
      case 30:
        if (odd) return deg < 5 ? 0 : deg < 10 ? 10 : deg < 18 ? 8 : deg < 25 ? 2 : 6;
        return deg < 5 ? 1 : deg < 12 ? 5 : deg < 20 ? 11 : deg < 25 ? 9 : 7;
    }
  }

  // compound relationship of planet b towards planet o (using D1 positions for temporary friendship)
  function compound(b, o, signs) {
    const nat = NAT[b].f.includes(o) ? 1 : NAT[b].e.includes(o) ? -1 : 0;
    const h = (signs[o] - signs[b] + 12) % 12 + 1;
    const tmp = [2, 3, 4, 10, 11, 12].includes(h) ? 1 : -1;
    return nat + tmp; // 2 great friend, 1 friend, 0 neutral, -1 enemy, -2 great enemy
  }

  window.computeShadbala = function (n) {
    const t = A.MakeTime(n.utc), pos = n.pos, b = birth(), pl = PLACES[b.place];
    const lon = {}; for (const p of P7) lon[p] = pos[p].lon;
    const signs = {}; for (const p of P7) signs[p] = pos[p].rashi;
    const asc = n.lagna;
    // midheaven (sidereal)
    const T = t.tt / 36525, eps = (23.4392911 - 0.0130042 * T) * Math.PI / 180;
    const ramc = norm(A.SiderealTime(t) * 15 + pl[2]) * Math.PI / 180;
    const mc = norm(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * 180 / Math.PI - J.ayanamsa(t));
    const day = J.panchanga(b.y, b.m, b.d, pl[1], pl[2]);
    let rise = day.sunrise, set = day.sunset, nextRise = day.nextSunrise;
    let isDay = n.utc >= rise && n.utc < set;
    if (n.utc < rise) { // before sunrise: belongs to previous night
      const prev = new Date(Date.UTC(b.y, b.m - 1, b.d) - 86400000);
      const pd = J.panchanga(prev.getUTCFullYear(), prev.getUTCMonth() + 1, prev.getUTCDate(), pl[1], pl[2]);
      set = pd.sunset; nextRise = rise; rise = pd.sunrise;
    }
    const elong = norm(lon.Moon - lon.Sun);
    const waxing = elong < 180;
    const benefic = p => p === 'Jupiter' || p === 'Venus' || p === 'Mercury' || (p === 'Moon' && waxing);

    const out = {};
    for (const p of P7) {
      const r = {}; const L = lon[p], s = signs[p], h = (s - n.lagnaRashi + 12) % 12 + 1;
      // ---- 1. Sthana bala ----
      r.uchcha = adist(L, DEBIL[p]) / 3;
      let sv = 0;
      for (const d of [1, 2, 3, 7, 9, 12, 30]) {
        const vs = vargaSign(L, d);
        if (d === 1 && vs === MT[p][0] && (L % 30) >= MT[p][1] && (L % 30) < MT[p][2]) { sv += 45; continue; }
        if (OWN[p].includes(vs)) { sv += 30; continue; }
        const lord = LORD[vs]; const c = compound(p, lord, signs);
        sv += c >= 2 ? 22.5 : c === 1 ? 15 : c === 0 ? 7.5 : c === -1 ? 3.75 : 1.875;
      }
      r.saptavarga = sv;
      const evenPl = p === 'Moon' || p === 'Venus';
      const navS = vargaSign(L, 9);
      r.ojayugma = ((s % 2 === 1) === evenPl ? 15 : 0) + ((navS % 2 === 1) === evenPl ? 15 : 0);
      r.kendra = [1, 4, 7, 10].includes(h) ? 60 : [2, 5, 8, 11].includes(h) ? 30 : 15;
      const dk = Math.floor((L % 30) / 10);
      const sex = ['Sun', 'Mars', 'Jupiter'].includes(p) ? 0 : ['Mercury', 'Saturn'].includes(p) ? 1 : 2;
      r.drekkana = dk === sex ? 15 : 0;
      r.sthana = r.uchcha + r.saptavarga + r.ojayugma + r.kendra + r.drekkana;
      // ---- 2. Dig bala ----
      const strong = { Jupiter: asc, Mercury: asc, Sun: mc, Mars: mc, Saturn: norm(asc + 180), Moon: norm(mc + 180), Venus: norm(mc + 180) }[p];
      r.dig = (180 - adist(L, strong)) / 3;
      // ---- 3. Kala bala ----
      const sunHA = norm((A.SiderealTime(t) * 15 + pl[2]) - (lon.Sun + J.ayanamsa(t))); // approx hour angle via ecliptic lon
      const fromNoon = adist(sunHA, 0) / 15; // hours from local noon
      const diurnal = 60 * (12 - fromNoon) / 12;
      r.natonnata = p === 'Mercury' ? 60 : ['Sun', 'Jupiter', 'Venus'].includes(p) ? diurnal : 60 - diurnal;
      const pk = adist(lon.Moon, lon.Sun) / 3;
      r.paksha = (benefic(p) ? pk : 60 - pk) * (p === 'Moon' ? 2 : 1);
      let tri = 0;
      if (p === 'Jupiter') tri = 60;
      else if (isDay) { const part = Math.min(2, Math.floor((n.utc - rise) / ((set - rise) / 3))); if (['Mercury', 'Sun', 'Saturn'][part] === p) tri = 60; }
      else { const part = Math.min(2, Math.floor((n.utc - set) / ((nextRise - set) / 3))); if (['Moon', 'Venus', 'Mars'][part] === p) tri = 60; }
      r.tribhaga = tri;
      const jd = t.ut + 2451545, ahar = Math.floor(jd - 588465.5);
      const abda = WEEK[(Math.floor(ahar / 360) * 3 + 1) % 7], masa = WEEK[(Math.floor(ahar / 30) * 2 + 1) % 7];
      const wdIdx = (new Date(rise.getTime() + 330 * 60000)).getUTCDay();
      const vara = WEEK[wdIdx];
      const hourNo = Math.floor((n.utc - rise) / 3600000);
      const hora = HORA_SEQ[(HORA_SEQ.indexOf(vara) + hourNo) % 7];
      r.avm = (abda === p ? 15 : 0) + (masa === p ? 30 : 0) + (vara === p ? 45 : 0) + (hora === p ? 60 : 0);
      r.lords = { abda, masa, vara, hora };
      const trop = norm(L + J.ayanamsa(t)) * Math.PI / 180;
      const decl = Math.asin(Math.sin(eps) * Math.sin(trop)) * 180 / Math.PI, E = eps * 180 / Math.PI;
      let ay = ['Moon', 'Saturn'].includes(p) ? (E - decl) : p === 'Mercury' ? (E + Math.abs(decl)) : (E + decl);
      r.ayana = 60 * ay / (2 * E) * (p === 'Sun' ? 2 : 1);
      r.kala = r.natonnata + r.paksha + r.tribhaga + r.avm + r.ayana;
      // ---- 4. Chesta bala ----
      if (p === 'Sun') r.chesta = r.ayana;
      else if (p === 'Moon') r.chesta = pk;
      else {
        const v = norm(J.sid(p, t.AddDays(0.5)) - J.sid(p, t.AddDays(-0.5)) + 180) - 180;
        const [mx, mn] = SPEED[p];
        r.chesta = Math.max(0, Math.min(60, 60 * (mx - v) / (mx - mn)));
        r.speed = v;
      }
      // ---- 5. Naisargika ----
      r.naisargika = NAISARGIKA[p];
      // ---- 6. Drik bala ----
      let dsum = 0;
      for (const o of P7) {
        if (o === p) continue;
        const d = norm(L - lon[o]);
        let v = d < 30 ? 0 : d < 60 ? (d - 30) / 2 : d < 90 ? d - 60 + 15 : d < 120 ? (120 - d) / 2 + 30 : d < 150 ? 150 - d : d < 180 ? (d - 150) * 2 : d < 300 ? (300 - d) / 2 : 0;
        const hh = (signs[p] - signs[o] + 12) % 12 + 1;
        if (o === 'Mars' && (hh === 4 || hh === 8)) v = 60;
        if (o === 'Jupiter' && (hh === 5 || hh === 9)) v = 60;
        if (o === 'Saturn' && (hh === 3 || hh === 10)) v = 60;
        dsum += benefic(o) ? v : -v;
      }
      r.drik = dsum / 4;
      r.total = r.sthana + r.dig + r.kala + r.chesta + r.naisargika + r.drik;
      r.rupa = r.total / 60;
      r.required = REQUIRED[p] / 60;
      r.ratio = r.total / REQUIRED[p];
      out[p] = r;
    }
    return { planets: out, mc, isDay };
  };

  const f2 = x => x.toFixed(2);
  window.shadbalaHTML = function (n, expert, light) {
    const sb = computeShadbala(n), G = J.SL.graha, P = sb.planets;
    const order = P7.slice().sort((a, b) => P[b].ratio - P[a].ratio);
    const bar = r => { const w = Math.min(100, r * 50); const c = r >= 1 ? (light ? '#1b8a4c' : '#5fd39a') : (light ? '#c0392b' : '#ff7a7a'); return `<div style="height:9px;background:${light ? '#eee' : '#2a2540'};border-radius:5px;overflow:hidden;position:relative"><i style="display:block;height:100%;width:${w}%;background:${c}"></i><b style="position:absolute;left:50%;top:-2px;bottom:-2px;width:2px;background:${light ? '#555' : '#f2c14e'}"></b></div>`; };
    let h = `<table class="${light ? 'rtab' : 'jtab'}" style="width:100%"><tr><th style="text-align:left">ග්‍රහයා</th><th>රූප</th><th>අවශ්‍ය</th><th>අනුපාතය</th></tr>`;
    for (const p of order) {
      const r = P[p];
      h += `<tr><td style="text-align:left"><b>${G[p]}</b> ${r.ratio >= 1 ? '✅' : '⚠️'}</td><td>${f2(r.rupa)}</td><td>${r.required}</td><td>${f2(r.ratio)}<br>${bar(r.ratio)}</td></tr>`;
    }
    h += `</table><p class="${light ? 'rsm' : 'note'}">අනුපාතය 1ට වැඩි නම් (කහ ඉරෙන් දකුණට) ග්‍රහයා බලවත් කියලා සලකනවා. වැඩිම බලවත් ග්‍රහයා: <b>${G[order[0]]}</b>. දුර්වලම ග්‍රහයා: <b>${G[order[order.length - 1]]}</b>.</p>`;
    if (expert) {
      const rows = [['උච්ච බලය', 'uchcha'], ['සප්තවර්ගජ බලය', 'saptavarga'], ['ඔජයුග්ම බලය', 'ojayugma'], ['කේන්ද්‍ර බලය', 'kendra'], ['ද්‍රේෂ්කාණ බලය', 'drekkana'], ['= ස්ථාන බලය', 'sthana'], ['දිග් බලය', 'dig'], ['නතෝන්නත බලය', 'natonnata'], ['පක්ෂ බලය', 'paksha'], ['ත්‍රිභාග බලය', 'tribhaga'], ['වර්ෂ / මාස / වාර / හෝරා', 'avm'], ['අයන බලය', 'ayana'], ['= කාල බලය', 'kala'], ['චේෂ්ට බලය', 'chesta'], ['නෛසර්ගික බලය', 'naisargika'], ['දෘක් බලය', 'drik'], ['මුළු (විරූප)', 'total'], ['මුළු (රූප)', 'rupa']];
      h += `<div style="overflow-x:auto"><table class="${light ? 'rtab' : 'jtab small'}" style="font-size:12px"><tr><th style="text-align:left">බලය</th>${P7.map(p => `<th>${G[p]}</th>`).join('')}</tr>`;
      for (const [nm, k] of rows) h += `<tr${nm.startsWith('=') || k === 'total' || k === 'rupa' ? ' style="font-weight:700"' : ''}><td style="text-align:left">${nm}</td>${P7.map(p => `<td>${f2(P[p][k])}</td>`).join('')}</tr>`;
      h += `</table></div>`;
      const L = P.Sun.lords;
      h += `<p class="${light ? 'rsm' : 'note'}">වර්ෂාධිපති ${G[L.abda]} · මාසාධිපති ${G[L.masa]} · වාරාධිපති ${G[L.vara]} · හෝරාධිපති ${G[L.hora]} · ${sb.isDay ? 'දිවා උපත' : 'රාත්‍රී උපත'}. ඒකක: විරූප (60 විරූප = රූප 1). ක්‍රමය: බෘහත් පරාශර හෝරා ශාස්ත්‍රය. සරල කළ කොටස්: චේෂ්ට බලය (ග්‍රහයාගේ දෛනික වේගය අනුව), නතෝන්නත බලය (හිරුගේ හෝරා කෝණය අනුව), යුද්ධ බලය ගණනය කර නැහැ, වර්ෂ / මාස අධිපති කලියුග අහර්ගණ සූත්‍රයෙන්. ඒ නිසා වෙනත් මෘදුකාංග එක්ක රූප 0.5ක් පමණ වෙනස් විය හැකියි.</p>`;
    }
    return h;
  };
})();
