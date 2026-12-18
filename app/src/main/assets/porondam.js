// Porondam (horoscope matching) - common Sri Lankan / South Indian rules.
(function () {
  const SL = J.SL, G = SL.graha;
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const GANA = ['දේව', 'මනුෂ්‍ය', 'රාක්ෂස'];
  const GANA_OF = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
  const YONI = ['අශ්ව', 'ඇත්', 'එළු', 'සර්ප', 'සර්ප', 'බල්ලා', 'පූසා', 'එළු', 'පූසා', 'මීයා', 'මීයා', 'ගව', 'මීගව', 'කොටියා', 'මීගව', 'කොටියා', 'මුවා', 'මුවා', 'බල්ලා', 'වඳුරා', 'මුගටියා', 'වඳුරා', 'සිංහ', 'අශ්ව', 'සිංහ', 'ගව', 'ඇත්'];
  const YONI_ENEMY = [['අශ්ව', 'මීගව'], ['ඇත්', 'සිංහ'], ['එළු', 'වඳුරා'], ['සර්ප', 'මුගටියා'], ['බල්ලා', 'මුවා'], ['පූසා', 'මීයා'], ['ගව', 'කොටියා']];
  const NADI = ['ආදි', 'මධ්‍ය', 'අන්ත්‍ය'];
  const NADI_OF = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
  const RAJJU = ['පාද', 'කටි (ඉඟ)', 'නාභි', 'කණ්ඨ', 'ශිරස්'];
  const RAJJU_OF = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0];
  const VARNA_RANK = [1, 2, 0, 3, 1, 2, 0, 3, 1, 2, 0, 3]; // 3 brahmana, 2 kshatriya... (by moon sign)
  const VARNA_NAME = ['ශුද්‍ර', 'ක්ෂත්‍රිය', 'වෛශ්‍ය', 'බ්‍රාහ්මණ'];
  // rank: brahmana 3 > kshatriya 2 > vaishya 1 > shudra 0
  const VRANK = s => [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3][s];
  const VNAME = r => ['ශුද්‍ර', 'වෛශ්‍ය', 'ක්ෂත්‍රිය', 'බ්‍රාහ්මණ'][r];
  const VASYA = [[4, 7], [3, 6], [5], [7, 8], [6], [2, 11], [5, 9], [3], [11], [0, 10], [0], [9]];
  const VEDHA = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [13, 22], [4, 22]];
  const NAT = {
    Sun: { f: ['Moon', 'Mars', 'Jupiter'], e: ['Venus', 'Saturn'] }, Moon: { f: ['Sun', 'Mercury'], e: [] },
    Mars: { f: ['Sun', 'Moon', 'Jupiter'], e: ['Mercury'] }, Mercury: { f: ['Sun', 'Venus'], e: ['Moon'] },
    Jupiter: { f: ['Sun', 'Moon', 'Mars'], e: ['Mercury', 'Venus'] }, Venus: { f: ['Mercury', 'Saturn'], e: ['Sun', 'Moon'] },
    Saturn: { f: ['Mercury', 'Venus'], e: ['Sun', 'Moon', 'Mars'] }
  };
  const rel = (a, b) => a === b ? 1 : NAT[a].f.includes(b) ? 1 : NAT[a].e.includes(b) ? -1 : 0;

  // birth record -> natal (same handling as the main chart: time zones, manual lagna)
  window.natalOf = function (b) {
    const pl = PLACES[b.place];
    const n = J.natal({ y: b.y, m: b.m, d: b.d, hh: b.hh, mi: b.mi, lat: pl[1], lon: pl[2], force530: !!b.f530 });
    n.calcLagnaRashi = n.lagnaRashi;
    if (b.lagna != null && b.lagna !== '' && +b.lagna !== n.lagnaRashi) {
      const L = +b.lagna, c = n.lagnaRashi;
      n.lagna = L === (c + 1) % 12 ? L * 30 + 0.01 : L === (c + 11) % 12 ? L * 30 + 29.99 : L * 30 + 15;
      n.lagnaRashi = L; n.lagnaManual = true;
    }
    return n;
  };

  function kujaDosha(n) {
    const hs = [(n.pos.Mars.rashi - n.lagnaRashi + 12) % 12 + 1, (n.pos.Mars.rashi - n.pos.Moon.rashi + 12) % 12 + 1];
    return hs.some(h => [1, 2, 4, 7, 8, 12].includes(h));
  }

  // bride and groom natal charts
  window.matchPorondam = function (bride, groom) {
    const bn = bride.pos.Moon.nak, gn = groom.pos.Moon.nak, br = bride.pos.Moon.rashi, gr = groom.pos.Moon.rashi;
    const cnt = (gn - bn + 27) % 27 + 1; // bride star counted to groom star, inclusive
    const out = [];
    const add = (name, res, why, major) => out.push({ name, res, why, major });

    // 1 Dina
    const dr = cnt % 9;
    add('දින (නැකත්)', [2, 4, 6, 8, 0].includes(dr) ? 'g' : 'b', `මනාලියගේ නැකතේ සිට මනාලයාගේ නැකතට ගණන ${cnt}. ${cnt} ÷ 9 ඉතිරිය ${dr} (2, 4, 6, 8, 0 නම් ගැළපෙනවා).`);
    // 2 Gana
    const bg = GANA_OF[bn], gg = GANA_OF[gn];
    const ganaRes = bg === gg ? 'g' : (bg !== 2 && gg !== 2) ? 'm' : 'b';
    add('ගණ', ganaRes, `මනාලිය ${GANA[bg]} ගණය, මනාලයා ${GANA[gg]} ගණය. ${ganaRes === 'g' ? 'එකම ගණය.' : ganaRes === 'm' ? 'දේව - මනුෂ්‍ය: මධ්‍යමයි.' : 'රාක්ෂස ගණය වෙනත් ගණයක් එක්ක: නොගැළපෙනවා.'}`);
    // 3 Mahendra
    add('මහේන්ද්‍ර', [4, 7, 10, 13, 16, 19, 22, 25].includes(cnt) ? 'g' : 'b', `ගණන ${cnt}. 4, 7, 10, 13, 16, 19, 22, 25 නම් ගැළපෙනවා (දරුවන් සහ සමෘද්ධිය).`);
    // 4 Stree deergha
    add('ස්ත්‍රී දීර්ඝ', cnt > 13 ? 'g' : cnt > 9 ? 'm' : 'b', `ගණන ${cnt}. 13ට වැඩි නම් ගැළපෙනවා, 10-13 මධ්‍යමයි.`);
    // 5 Yoni
    const by = YONI[bn], gy = YONI[gn];
    const enemy = YONI_ENEMY.some(([a, b]) => (a === by && b === gy) || (a === gy && b === by));
    add('යෝනි', by === gy ? 'g' : enemy ? 'b' : 'm', `මනාලිය ${by}, මනාලයා ${gy}. ${by === gy ? 'එකම යෝනිය.' : enemy ? 'සතුරු යෝනි.' : 'සතුරු නොවන වෙනස් යෝනි: මධ්‍යමයි.'}`);
    // 6 Rashi
    const rc = (gr - br + 12) % 12 + 1;
    const rashiRes = [6, 8, 2, 12].includes(rc) ? 'b' : [5, 9].includes(rc) ? 'm' : 'g';
    add('රාශි', rashiRes, `මනාලියගේ රාශිය (${SL.rashi[br]}) සිට මනාලයාගේ රාශියට (${SL.rashi[gr]}) ${rc} වැන්නේ. 6/8 සහ 2/12 නොගැළපේ, 5/9 මධ්‍යමයි.`);
    // 7 Rashi lords
    const bl = LORD[br], gl = LORD[gr], r1 = rel(bl, gl), r2 = rel(gl, bl);
    const lordRes = r1 + r2 >= 1 ? 'g' : r1 + r2 === 0 && r1 !== -1 && r2 !== -1 ? 'm' : 'b';
    add('රාශ්‍යාධිපති', lordRes, `රාශි අධිපතීන් ${G[bl]} සහ ${G[gl]}. ${lordRes === 'g' ? 'මිත්‍ර හෝ එකම ග්‍රහයා.' : lordRes === 'm' ? 'සම (මධ්‍යස්ථ).' : 'සතුරු.'}`);
    // 8 Vasya
    const vas = VASYA[br].includes(gr) || VASYA[gr].includes(br);
    add('වශ්‍ය', vas ? 'g' : 'm', vas ? 'රාශි දෙක අතර වශ්‍ය සම්බන්ධයක් තියෙනවා.' : 'වශ්‍ය සම්බන්ධයක් නැහැ (බරපතළ දෝෂයක් නොවේ).');
    // 9 Rajju (major)
    const brj = RAJJU_OF[bn], grj = RAJJU_OF[gn];
    add('රජ්ජු', brj !== grj ? 'g' : 'b', `මනාලිය ${RAJJU[brj]} රජ්ජුව, මනාලයා ${RAJJU[grj]} රජ්ජුව. ${brj !== grj ? 'වෙනස් රජ්ජු: හොඳයි.' : 'එකම රජ්ජුව: ප්‍රධාන දෝෂයක් කියලා සලකනවා.'}`, true);
    // 10 Vedha (major)
    const ved = VEDHA.some(([a, b]) => (a === bn && b === gn) || (a === gn && b === bn));
    add('වේධ', ved ? 'b' : 'g', ved ? `${SL.nak[bn]} සහ ${SL.nak[gn]} එකිනෙකට වේධ නැකත්: ප්‍රධාන දෝෂයක්.` : 'වේධ (එකිනෙකට බාධා කරන) නැකත් නොවේ.', true);
    // 11 Nadi (major)
    const bnd = NADI_OF[bn], gnd = NADI_OF[gn];
    const sameNakDiffPada = bn === gn;
    add('නාඩි', bnd !== gnd ? 'g' : sameNakDiffPada ? 'm' : 'b', `මනාලිය ${NADI[bnd]} නාඩිය, මනාලයා ${NADI[gnd]} නාඩිය. ${bnd !== gnd ? 'වෙනස් නාඩි: හොඳයි.' : 'එකම නාඩිය: ප්‍රධාන දෝෂයක් කියලා සලකනවා.'}`, true);
    // 12 Varna
    const bv = VRANK(br), gv = VRANK(gr);
    add('වර්ණ', gv >= bv ? 'g' : 'b', `මනාලිය ${VNAME(bv)}, මනාලයා ${VNAME(gv)}. මනාලයාගේ වර්ණය සමාන හෝ ඉහළ නම් ගැළපෙනවා.`);
    // 13 Kuja dosha
    const bk = kujaDosha(bride), gk = kujaDosha(groom);
    add('කුජ දෝෂය', bk === gk ? 'g' : 'b', `මනාලියට ${bk ? 'කුජ දෝෂය තියෙනවා' : 'කුජ දෝෂය නැහැ'}, මනාලයාට ${gk ? 'තියෙනවා' : 'නැහැ'}. ${bk === gk ? 'දෙදෙනාටම එක හා සමානයි.' : 'එක් අයෙකුට පමණක් තියෙනවා.'}`, true);
    return { list: out, cnt };
  };

  window.renderPorondam = function () {
    const el = document.getElementById('porOut'); const me = birth();
    if (!me) return needBirth(el);
    const p = store.get('partner', null);
    const myG = me.gender || '';
    let h = '';
    if (!myG) h += `<div class="card apala" style="font-weight:400">මුලින්ම <b>කේන්දරය → විස්තර වෙනස් කරන්න</b> ගිහින් ඔයා ස්ත්‍රීද පුරුෂද කියලා තෝරන්න.</div>`;
    h += `<div class="card"><h2>සහකරුගේ / සහකාරියගේ විස්තර</h2>
      <label>නම</label><input id="pName" value="${p ? (p.name || '').replace(/"/g, '') : ''}">
      <label>උපන් දිනය</label><input type="date" id="prDate" value="${p ? `${p.y}-${String(p.m).padStart(2, '0')}-${String(p.d).padStart(2, '0')}` : ''}">
      <label>උපන් වේලාව</label><div class="two"><select id="pHour">${Array.from({ length: 12 }, (_, i) => `<option${p && ((p.hh % 12) || 12) === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select>
      <select id="pMin">${Array.from({ length: 60 }, (_, i) => `<option value="${i}"${p && p.mi === i ? ' selected' : ''}>${String(i).padStart(2, '0')}</option>`).join('')}</select>
      <select id="pAmpm"><option value="AM">පෙ.ව.</option><option value="PM"${p && p.hh >= 12 ? ' selected' : ''}>ප.ව.</option></select></div>
      <label>උපන් ස්ථානය</label><select id="pPlace">${PLACES.map((x, i) => `<option value="${i}"${p && p.place === i ? ' selected' : ''}>${x[0]}</option>`).join('')}</select>
      <label class="sw" style="border:0"><input type="checkbox" id="pF530"${p && p.f530 ? ' checked' : ''}><span><b>උපන් වේලාව UTC+5:30 අනුව ලියා ඇත</b><small>1996–2006 උතුරු / නැගෙනහිර සමහර ප්‍රදේශ සඳහා පමණි</small></span></label>
      <label>ලග්නය</label><select id="pLagna"><option value="">ස්වයංක්‍රීය</option>${SL.rashi.map((r, i) => `<option value="${i}"${p && p.lagna === i ? ' selected' : ''}>${r} (ලිත් පොත අනුව)</option>`).join('')}</select>
      <button class="btn" onclick="savePartner()">පොරොන්දම් බලන්න</button></div>`;
    if (p && myG) {
      const mn = natalNow(), pn = natalOf(p);
      const bride = myG === 'F' ? mn : pn, groom = myG === 'F' ? pn : mn;
      const bName = myG === 'F' ? (me.name || 'මනාලිය') : (p.name || 'මනාලිය'), gName = myG === 'F' ? (p.name || 'මනාලයා') : (me.name || 'මනාලයා');
      const m = matchPorondam(bride, groom);
      const good = m.list.filter(x => x.res === 'g').length, mid = m.list.filter(x => x.res === 'm').length;
      const majorBad = m.list.filter(x => x.major && x.res === 'b');
      const score = good + mid * 0.5, pct = Math.round(score / m.list.length * 100);
      const c = majorBad.length === 0 && pct >= 60 ? 'g' : majorBad.length >= 2 || pct < 40 ? 'b' : 'm';
      h += `<div class="card hero ${c}"><div class="face">${c === 'g' ? '💑' : c === 'b' ? '⚠️' : '🤔'}</div>
        <div class="htitle">පොරොන්දම් ${m.list.length}න් ${good}ක් ගැළපෙනවා${mid ? `, ${mid}ක් මධ්‍යමයි` : ''}</div>
        <div class="bar" style="margin:10px 20px"><i style="width:${pct}%"></i></div>
        <div class="note">${bName} (${SL.nak[bride.pos.Moon.nak]}, ${SL.rashi[bride.pos.Moon.rashi]}) · ${gName} (${SL.nak[groom.pos.Moon.nak]}, ${SL.rashi[groom.pos.Moon.rashi]})</div>
        ${majorBad.length ? `<div class="apala" style="margin-top:10px">ප්‍රධාන දෝෂ: ${majorBad.map(x => x.name).join(', ')}</div>` : '<div class="okbox" style="margin-top:10px">ප්‍රධාන දෝෂ (රජ්ජු, වේධ, නාඩි, කුජ) කිසිවක් නැහැ.</div>'}</div>`;
      h += `<div class="card"><h2>පොරොන්දම් එකින් එක</h2>` + m.list.map(x => `<div class="por"><div class="pt">${x.res === 'g' ? '✅' : x.res === 'm' ? '🟡' : '❌'} <b>${x.name}</b>${x.major ? ' <span class="pill b" style="font-size:11px">ප්‍රධාන</span>' : ''}</div>${isExpert() || x.res !== 'g' ? `<div class="note">${x.why}</div>` : ''}</div>`).join('') +
        `<p class="note">✅ ගැළපේ · 🟡 මධ්‍යමයි · ❌ නොගැළපේ. "ප්‍රධාන" ලෙස සලකුණු කළ ඒවා සම්ප්‍රදායිකව වැඩියෙන්ම සලකන දෝෂ. පක්ෂි, වෘක්ෂ, ගෝත්‍ර, ආයු, භූත, ලිංග පොරොන්දම් සඳහා ග්‍රන්ථ අතර එකඟ වූ වගු නැති නිසා ඒවා ගණනය කර නැහැ.</p></div>`;
      h += `<div class="card"><p class="note">පොරොන්දම් සම්ප්‍රදායික විශ්වාසයක් මිසක් විද්‍යාත්මකව ඔප්පු කළ දෙයක් නොවේ. විවාහයක සාර්ථකත්වය රඳා පවතින්නේ අන්‍යෝන්‍ය ගෞරවය, විශ්වාසය සහ කතාබහ මතයි.</p></div>`;
    }
    el.innerHTML = h;
  };
  window.savePartner = function () {
    const dv = document.getElementById('prDate').value; if (!dv) { alert('උපන් දිනය දාන්න'); return; }
    const [y, m, d] = dv.split('-').map(Number);
    let hh = +document.getElementById('pHour').value % 12; if (document.getElementById('pAmpm').value === 'PM') hh += 12;
    const lv = document.getElementById('pLagna').value;
    store.set('partner', { name: document.getElementById('pName').value.trim(), y, m, d, hh, mi: +document.getElementById('pMin').value, place: +document.getElementById('pPlace').value, f530: document.getElementById('pF530').checked, lagna: lv === '' ? null : +lv });
    renderPorondam(); window.scrollTo(0, 0);
  };
})();
