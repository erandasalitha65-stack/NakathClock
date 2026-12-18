// Two views: "simple" (anyone can understand) and "expert" (for astrologers, shows every calculation).
// This file replaces the render functions defined in index.html.

function mode() { return store.get('mode', 'simple'); }
function setMode(m) { store.set('mode', m); updateHdr(); rerender(); }
function isExpert() { return mode() === 'expert'; }
function rerender() {
  renderToday(); renderMe();
  const on = document.querySelector('nav button.on').dataset.t;
  if (on === 'dasha') renderDasha();
  if (on === 'goch') renderGoch();
  if (on === 'set') renderSet();
  if (on === 'por') renderPorondam();
}

// ---------- small helpers ----------
const AYAN_NAME = { lahiri: 'ලාහිරී (චිත්‍රපක්ෂ)', raman: 'රාමන් (B.V. Raman)', kp: 'කෘෂ්ණමූර්ති (KP)' };
J.setAyanamsa(store.get('ayan', 'lahiri'));
function birthTimeText(b) { let h = b.hh % 12 || 12; return (b.hh < 12 ? 'පෙ.ව. ' : 'ප.ව. ') + h + ':' + String(b.mi).padStart(2, '0'); }
// how many minutes of birth time move the lagna into the next / previous sign
function cuspNote(n, b) {
  if (n.lagnaManual) return `<div class="okbox">ලග්නය ලිත් පොත අනුව <b>${SL.rashi[n.lagnaRashi]}</b> ලෙස තෝරා ඇත (ඇප් එක ගණනය කළේ ${SL.rashi[n.calcLagnaRashi]}).</div>`;
  const d = n.lagna % 30, edge = Math.min(d, 30 - d);
  if (edge > 1) return '';
  const mins = Math.max(1, Math.round(edge * 4));
  const other = d > 15 ? SL.rashi[(n.lagnaRashi + 1) % 12] : SL.rashi[(n.lagnaRashi + 11) % 12];
  return `<div class="apala" style="font-weight:400">⚠️ ලග්නය ${SL.rashi[n.lagnaRashi]} රාශියේ අන්තයේමයි (${d.toFixed(2)}°). උපන් වේලාව මිනිත්තු ${mins}ක් ${d > 15 ? 'පසු' : 'කලින්'} නම්, හෝ ජ්‍යොතිෂවේදියා වෙනත් අයනාංශයක් පාවිච්චි කළොත්, ලග්නය <b>${other}</b> වෙනවා. ලිත් පොතේ ලග්නය වෙනස් නම් "විස්තර වෙනස් කරන්න" ඔබලා ලිත් පොතේ ලග්නය තෝරන්න.</div>`;
}
const NAME = SL.graha;
function dms(x) {
  const d = Math.floor(x), mf = (x - d) * 60, m = Math.floor(mf), s = Math.round((mf - m) * 60);
  return d + '° ' + String(m).padStart(2, '0') + '′ ' + String(s === 60 ? 59 : s).padStart(2, '0') + '″';
}
function signDms(lon) { return SL.rashi[Math.floor(lon / 30)] + ' ' + dms(lon % 30); }
function face(c) { return c === 'g' ? '🙂' : c === 'b' ? '😟' : '😐'; }
function plainVerdict(c) { return c === 'g' ? 'සාමාන්‍යයෙන් හොඳ කාලයක්' : c === 'b' ? 'ටිකක් අමාරු කාලයක්' : 'හොඳ නරක දෙකම මිශ්‍ර කාලයක්'; }
function ymdSpan(ms) {
  let days = ms / 86400000; const y = Math.floor(days / 365.2425); days -= y * 365.2425;
  const m = Math.floor(days / 30.436875); days -= m * 30.436875;
  return `අවුරුදු ${y}, මාස ${m}, දින ${Math.floor(days)}`;
}
function li(a) { return '<ul class="plain">' + a.map(x => `<li>${x}</li>`).join('') + '</ul>'; }
function splitPts(t) { return t.replace(/\.$/, '').split(/[;,]\s*/).filter(x => x.trim()); }
function howCard(title, body) {
  return `<div class="card calc"><h2>🧮 ${title}</h2>${body}</div>`;
}
function kv(rows) { return rows.map(r => `<div class="row"><span class="k">${r[0]}</span><span class="v">${r[1]}</span></div>`).join(''); }

// period score for simple view: maha weighted more than antar
function periodJudge(n, maha, antar) {
  const jm = Phala.judgeFull(n, maha, opts());
  const ja = antar === maha ? jm : Phala.judgeFull(n, antar, opts(), maha);
  const s = 0.6 * jm.score + 0.4 * ja.score;
  return { s, c: s >= 1 ? 'g' : s <= -1 ? 'b' : 'm', jm, ja };
}

// =============== HEADER ===============
function updateHdr() {
  const b = birth();
  document.getElementById('hdrSub').innerHTML = ymd(new Date()) + (b && b.name ? ' · ' + b.name : '') +
    `<div class="modechip" onclick="setMode(isExpert() ? 'simple' : 'expert')">${isExpert() ? '🔭 ජ්‍යොතිෂවේදී ක්‍රමය' : '👤 සාමාන්‍ය ක්‍රමය'} <span>මාරු කරන්න</span></div>`;
}

// =============== TODAY ===============
function renderToday() {
  const [y, m, d] = document.getElementById('pDate').value.split('-').map(Number);
  const pl = PLACES[store.get('placeToday', 13)];
  const p = J.panchanga(y, m, d, pl[1], pl[2]);
  const isToday = document.getElementById('pDate').value === todayStr();
  let now = '';
  if (isToday && p.rahu) {
    const t = Date.now();
    if (t >= p.rahu.start && t < p.rahu.end) now = '<div class="now">⚠️ දැන් රාහු කාලය යි</div>';
    else if (t < p.rahu.start) now = '<div class="note">තව ' + mins(p.rahu.start - t) + 'කින් පටන් ගන්නවා</div>';
    else now = '<div class="note">අද රාහු කාලය ඉවරයි</div>';
  }
  const simple = !isExpert();
  document.getElementById('rahuCard').innerHTML =
    `<h2>රාහු කාලය · ${p.weekday}</h2><div class="big">${hm(p.rahu && p.rahu.start)} – ${hm(p.rahu && p.rahu.end)}</div>${now}` +
    (simple ? '<p class="note">සම්ප්‍රදායිකව මේ වෙලාවේ අලුත් වැඩ, ගමන්, ගනුදෙනු පටන් ගන්නේ නැහැ.</p>' : '');
  const sr = p.sunrise || new Date();
  const poya = p.tithi.name.indexOf('පසළොස්වක') >= 0;
  let rows;
  if (simple) {
    rows = [
      ['අද දවස', `${p.weekday}${poya ? ' · 🌕 පොහොය' : ''}`],
      ['හිරු උදාව', hm(p.sunrise)], ['හිරු බැසීම', hm(p.sunset)],
      ['අද නැකත', `${p.nakshatra.name}<small>${endText(p.nakshatra.end, sr)}</small>`],
      ['සඳේ දවස (තිථිය)', `${p.tithi.name}<small>${p.tithi.paksha === 'පුර පක්ෂය' ? 'සඳ ලොකු වෙමින් (පුර)' : 'සඳ පොඩි වෙමින් (අව)'}</small>`],
    ];
  } else {
    rows = [
      ['දිනය', p.weekday],
      ['හිරු උදාව / බැසීම', `${hm(p.sunrise)} / ${hm(p.sunset)}`],
      ['තිථිය', `${p.tithi.name}<small>${p.tithi.paksha} · ${endText(p.tithi.end, sr)}</small>`],
      ['නක්ෂත්‍රය', `${p.nakshatra.name}<small>${endText(p.nakshatra.end, sr)}</small>`],
      ['යෝගය', `${p.yoga.name}<small>${endText(p.yoga.end, sr)}</small>`],
      ['කරණය', `${p.karana.name}<small>${endText(p.karana.end, sr)}</small>`],
      ['චන්ද්‍ර රාශිය', p.moonRashi],
    ];
  }
  document.getElementById('panch').innerHTML = kv(rows);
  const old = document.getElementById('panchCalc'); if (old) old.remove();
  if (!simple && p.sunrise) {
    const t = Astronomy.MakeTime(p.sunrise);
    const sun = J.sid('Sun', t), moon = J.sid('Moon', t), el = ((moon - sun) % 360 + 360) % 360;
    const dayLen = p.sunset - p.sunrise;
    const div = document.createElement('div'); div.id = 'panchCalc';
    div.innerHTML = howCard('ගණනය කළ විදිහ (හිරු උදාවේදී)', kv([
      ['අයනාංශය (ලාහිරී)', dms(p.ayanamsa)],
      ['රවි (නිරයන)', signDms(sun)], ['චන්ද්‍ර (නිරයන)', signDms(moon)],
      ['තිථිය', `(චන්ද්‍ර − රවි) ÷ 12°<small>${el.toFixed(3)}° ÷ 12 = ${(el / 12).toFixed(3)} → ${Math.floor(el / 12) + 1} වැනි තිථිය</small>`],
      ['නක්ෂත්‍රය', `චන්ද්‍ර ÷ 13°20′<small>${moon.toFixed(3)}° ÷ 13.333 = ${(moon / (360 / 27)).toFixed(3)} → ${Math.floor(moon / (360 / 27)) + 1} වැනි නැකත, පාදය ${Math.floor((moon % (360 / 27)) / (360 / 108)) + 1}</small>`],
      ['යෝගය', `(රවි + චන්ද්‍ර) ÷ 13°20′<small>${(((sun + moon) % 360)).toFixed(3)}° → ${Math.floor(((sun + moon) % 360) / (360 / 27)) + 1} වැනි යෝගය</small>`],
      ['කරණය', `(චන්ද්‍ර − රවි) ÷ 6°<small>${(el / 6).toFixed(3)} → ${Math.floor(el / 6) + 1} වැනි අර්ධ තිථිය</small>`],
      ['රාහු කාලය', `දහවල් කාලය ÷ 8<small>${mins(dayLen)} ÷ 8 = ${mins(dayLen / 8)}; ${p.weekday} = ${[8, 2, 7, 5, 6, 4, 3][new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} වැනි කොටස</small>`],
      ['ස්ථානය', `${pl[0]}<small>${pl[1]}° N, ${pl[2]}° E · හිරු තැටියේ ඉහළ දාරය ක්ෂිතිජයේ</small>`]
    ]) + '<p class="note">තාරකා පිහිටීම්: astronomy-engine (VSOP87 / NOVAS මත). ක්‍රාන්තිවෘත්තය = දිනයේ සත්‍ය ක්‍රාන්තිවෘත්තය. ආරම්භක හා අවසාන වෙලාවල් ද්වි-ඛණ්ඩන (bisection) ක්‍රමයෙන් තත්පර කිහිපයක නිවැරදිතාවට.</p>');
    document.getElementById('panch').parentNode.after(div);
  }
}

// =============== MY CHART ===============
function renderMe() {
  initForm();
  const b = birth();
  const showForm = !b || store.get('formOpen', false);
  document.getElementById('birthForm').style.display = showForm ? 'block' : 'none';
  const out = document.getElementById('meOut');
  if (!b || showForm) { out.innerHTML = ''; return; }
  const n = natalNow(), moon = n.pos.Moon;
  let h = `<div class="card"><h2>${b.name ? b.name + 'ගේ ' : ''}කේන්දරය</h2>` + kv([
    ['උපන්', `${b.y}-${b.m}-${b.d} · ${birthTimeText(b)}<small>${PLACES[b.place][0]}${n.offsetMin !== 330 ? ' · එවකට වේලාව UTC+' + (n.offsetMin / 60) : ''}</small>`],
    ['ලග්නය', SL.rashi[n.lagnaRashi]],
    ['රාශිය', SL.rashi[moon.rashi]],
    ['ජන්ම නැකත', SL.nak[moon.nak]]
  ]);
  if (store.get('ayan', 'lahiri') !== 'lahiri') h += `<div class="apala" style="font-weight:400">⚠️ දැන් පාවිච්චි කරන්නේ <b>${AYAN_NAME[store.get('ayan')]}</b> අයනාංශය. ලංකාවේ ලිත් පොත් සහ Porondam.lk වගේ අඩවි පාවිච්චි කරන්නේ ලාහිරී. <button class="btn ghost" style="margin-top:8px" onclick="setAyan('lahiri')">ලාහිරී වලට මාරු කරන්න</button></div>`;
  h += cuspNote(n, b);
  if (!isExpert()) {
    h += `<p class="note">🔹 <b>ලග්නය</b> = ඔයා උපදින මොහොතේ නැගෙනහිර ක්ෂිතිජයේ තිබුණු රාශිය.<br>
      🔹 <b>රාශිය</b> = ඔයා උපදිද්දී සඳ තිබුණු රාශිය. පත්තරේ "ලග්න පලාපල" / "රාශි පලාපල" බලන්නේ මේවා අනුවයි.<br>
      🔹 <b>ජන්ම නැකත</b> = උපදිද්දී සඳ තිබුණු නැකත.</p>`;
  }
  h += `<div style="margin-top:12px">${chartSVG(n.lagnaRashi, n.pos)}</div><p class="note" style="text-align:center">* = වක්‍ර ග්‍රහයා</p>
    <div class="jt">${janmaTable(n, b, 'jtab')}</div>
    <button class="btn" onclick="openReport()">📖 සම්පූර්ණ කේන්දර වාර්තාව (PDF)</button>
    <button class="btn ghost" onclick="editBirth()">විස්තර වෙනස් කරන්න</button></div>`;
  h += `<div class="card"><h2>💪 ග්‍රහයන්ගේ බලය (ෂඩ්බලය)</h2>${isExpert() ? '' : '<p class="note">හැම ග්‍රහයෙකුම කොච්චර බලවත්ද කියලා ජ්‍යොතිෂයේ මනින ක්‍රමයක්. බලවත් ග්‍රහයෙකුගේ දශාව ශක්තිමත් ප්‍රතිඵල දෙනවා කියලා සලකනවා.</p>'}${shadbalaHTML(n, isExpert(), false)}</div>`;
  if (isExpert()) {
    const t = Astronomy.MakeTime(n.utc), ay = J.ayanamsa(t), gst = Astronomy.SiderealTime(t);
    const ramc = ((gst * 15 + PLACES[b.place][2]) % 360 + 360) % 360;
    const rows = ORDER.map(k => {
      const p = n.pos[k], house = (p.rashi - n.lagnaRashi + 12) % 12 + 1;
      const pada = Math.floor((p.lon % (360 / 27)) / (360 / 108)) + 1;
      const nav = Math.floor(p.lon * 9 / 30) % 12;
      const sep = Math.abs(((p.lon - n.pos.Sun.lon + 540) % 360) - 180);
      return `<tr><td><b>${NAME[k]}</b>${p.retro ? ' ℞' : ''}</td><td>${signDms(p.lon)}<br><small class="mut">${p.lon.toFixed(4)}°</small></td><td>${house}</td><td>${SL.nak[p.nak]} ${pada}</td><td>${SL.rashi[nav]}</td><td>${k === 'Sun' || k === 'Rahu' || k === 'Ketu' ? '—' : sep.toFixed(1) + '°'}</td></tr>`;
    }).join('');
    h += `<div class="card"><h2>ග්‍රහ ස්ඵුට (නිරයන)</h2><div style="overflow-x:auto"><table class="small"><tr><th>ග්‍රහ</th><th>ස්ඵුටය</th><th>භාව</th><th>නැකත / පාද</th><th>නවාංශ</th><th>රවියෙන්</th></tr>${rows}</table></div>
      <p class="note">℞ = වක්‍ර. "රවියෙන්" = රවියට ඇති කෝණික දුර (අස්තංගත බැලීමට). රාහු = මධ්‍යම පාතය (Mean node).</p></div>`;
    h += howCard('කේන්දරය ගණනය කළ විදිහ', kv([
      ['දේශීය වේලාව', `${b.y}-${b.m}-${b.d} ${String(b.hh).padStart(2, '0')}:${String(b.mi).padStart(2, '0')}<small>ශ්‍රී ලංකා වේලාව UTC+${(n.offsetMin / 60).toFixed(1)}${n.offsetMin !== 330 ? ' (1996–2006 වෙනස් කළ වේලාව)' : ''}</small>`],
      ['UTC වේලාව', n.utc.toISOString().replace('T', ' ').slice(0, 16)],
      ['ජූලියන් දිනය (UT)', (t.ut + 2451545).toFixed(5)],
      ['ස්ථානය', `${PLACES[b.place][0]}<small>${PLACES[b.place][1]}° N, ${PLACES[b.place][2]}° E</small>`],
      ['අයනාංශය (ලාහිරී)', dms(ay) + `<small>22.460148 + 1.396042T + 0.000308T² (T = 1900 සිට ශතවර්ෂ)</small>`],
      ['ග්‍රීනිච් නාක්ෂත්‍ර කාලය', gst.toFixed(4) + ' h'],
      ['RAMC (දේශීය)', dms(ramc) + '<small>GST × 15 + දේශාංශය</small>'],
      ['ලග්නය (සායන)', dms((n.lagna + ay) % 360) + '<small>tan L = cos RAMC ÷ −(sin ε tan φ + cos ε sin RAMC)</small>'],
      ['ලග්නය (නිරයන)', signDms(n.lagna) + '<small>සායන − අයනාංශය</small>'],
      ['භාව ක්‍රමය', 'සම්පූර්ණ රාශි භාව<small>ලග්න රාශිය = 1 වැනි භාවය</small>']
    ]));
  }
  out.innerHTML = h;
}

// =============== DASHA ===============
function renderDasha() {
  const el = document.getElementById('dashaOut'); const n = natalNow(); if (!n) return needBirth(el);
  const now = Date.now();
  const cur = n.dasha.list.find(d => now >= d.start && now < d.end);
  const curSub = cur && cur.subs.find(s => now >= s.start && now < s.end);
  if (!cur) { el.innerHTML = ''; return; }
  isExpert() ? dashaExpert(el, n, cur, curSub, now) : dashaSimple(el, n, cur, curSub, now);
}

function dashaSimple(el, n, cur, curSub, now) {
  const pj = periodJudge(n, cur.lord, curSub.lord);
  const PM = Phala.P[cur.lord], PA = Phala.P[curSub.lord];
  let h = `<div class="card hero ${pj.c}">
    <div class="face">${face(pj.c)}</div>
    <div class="htitle">දැන් ඔයාට ${plainVerdict(pj.c)}</div>
    <div class="note">${ymd(curSub.start)} සිට ${ymd(curSub.end)} දක්වා</div>
  </div>
  <div class="card"><h2>මේ කියන්නේ මොකක්ද?</h2>
    <p class="plaintext">ජ්‍යොතිෂයට අනුව ජීවිතය ග්‍රහයන්ගේ නමින් කාල වලට බෙදෙනවා. දැන් ඔයා ඉන්නේ <b>${NAME[cur.lord]}</b>ගේ ලොකු කාලය ඇතුළේ (${ymd(cur.end)} දක්වා). ඒක ඇතුළේ දැන් ගෙවෙන්නේ <b>${NAME[curSub.lord]}</b>ගේ පොඩි කාලය.</p>
    <p class="plaintext">${NAME[cur.lord]} කාලය සම්බන්ධ: ${PM.theme}.<br>${NAME[curSub.lord]} කාලය සම්බන්ධ: ${PA.theme}.</p>
  </div>
  <div class="card"><h2>✅ මේ කාලයේ හොඳ වෙන්න පුළුවන් දේ</h2>${li([...new Set([...splitPts(PA.good), ...splitPts(PM.good)])].slice(0, 6))}</div>
  <div class="card"><h2>⚠️ පරිස්සම් වෙන්න ඕනි දේ</h2>${li([...new Set([...splitPts(PM.care), ...splitPts(PA.care)])].slice(0, 7))}</div>
  <div class="card"><h2>🪔 සම්ප්‍රදායිකව කරන දේවල්</h2>${li([...new Set([...splitPts(PM.remedy), ...splitPts(PA.remedy)])])}</div>`;
  // timeline of coming periods
  const upcoming = [];
  for (const d of n.dasha.list) for (const s of d.subs) if (s.end > now && upcoming.length < 10) upcoming.push([d, s]);
  h += `<div class="card"><h2>ඉස්සරහට එන කාලය</h2>` + upcoming.map(([d, s]) => {
    const j = periodJudge(n, d.lord, s.lord);
    const isNow = now >= s.start && now < s.end;
    return `<div class="tl ${isNow ? 'cur' : ''}"><span class="f">${face(j.c)}</span><span class="d">${ymd(s.start)} – ${ymd(s.end)}<small>${NAME[d.lord]} / ${NAME[s.lord]}${isNow ? ' · දැන්' : ''}</small></span><span class="pill ${j.c}">${j.c === 'g' ? 'හොඳ' : j.c === 'b' ? 'අමාරු' : 'මිශ්‍ර'}</span></div>`;
  }).join('') + `<p class="note">🙂 හොඳ · 😐 මිශ්‍ර · 😟 අමාරු — ජ්‍යොතිෂ ගණනය අනුව. ගණනය කළ විදිහ බලන්න උඩ තියෙන "මාරු කරන්න" ඔබලා ජ්‍යොතිෂවේදී ක්‍රමයට යන්න.</p></div>`;
  h += `<div class="card"><p class="note">මේවා ජ්‍යොතිෂයේ සම්ප්‍රදායිකව කියන දේවල් මිසක් ඔප්පු කළ කරුණු නොවේ. ඔයාගේ ජීවිතය තීරණය වෙන්නේ ඔයාගේ උත්සාහය අනුවයි.</p></div>`;
  el.innerHTML = h;
}

function dashaExpert(el, n, cur, curSub, now) {
  const span = 360 / 27, moon = n.pos.Moon.lon, nak = Math.floor(moon / span), done = moon % span, frac = done / span;
  const first = n.dasha.list[0], Y = 365.2425 * 86400000;
  const bal = first.end - n.utc;
  const pct = (now - cur.start) / (cur.end - cur.start) * 100;
  let h = `<div class="card"><h2>දැන් ගෙවෙන දශාව</h2>
    <div class="big">${NAME[cur.lord]} / ${NAME[curSub.lord]}</div>
    <div class="bar"><i style="width:${pct.toFixed(1)}%"></i></div>` + kv([
    ['මහා දශාව', `${NAME[cur.lord]}<small>${ymd(cur.start)} – ${ymd(cur.end)} (අවු. ${cur.years})</small>`],
    ['අන්තර් දශාව', `${NAME[curSub.lord]}<small>${ymd(curSub.start)} – ${ymd(curSub.end)}</small>`]
  ]) + '</div>';
  h += howCard('විංශෝත්තරී දශා ගණනය', kv([
    ['උපන් චන්ද්‍ර ස්ඵුටය', signDms(moon) + `<small>${moon.toFixed(4)}°</small>`],
    ['ජන්ම නක්ෂත්‍රය', `${nak + 1}. ${SL.nak[nak]}<small>${dms(nak * span)} – ${dms((nak + 1) * span)} (නැකතක් = 13°20′)</small>`],
    ['නැකතේ ගෙවී ගිය කොටස', `${dms(done)} ÷ 13°20′ = ${(frac * 100).toFixed(2)}%`],
    ['නැකත් අධිපති', `${NAME[first.lord]} (අවුරුදු ${first.years})<small>අනුපිළිවෙළ: කේතු 7, සිකුරු 20, රවි 6, චන්ද්‍ර 10, කුජ 7, රාහු 18, ගුරු 16, සෙනසුරු 19, බුධ 17</small>`],
    ['උපතේදී ඉතිරි දශාව', `${ymdSpan(bal)}<small>${first.years} × (1 − ${frac.toFixed(4)}) = ${(first.years * (1 - frac)).toFixed(3)} අවුරුදු</small>`],
    ['අන්තර් දශා දිග', 'මහා දශා අවු. × අන්තර් අධිපති අවු. ÷ 120'],
    ['අවුරුද්ද', '365.2425 දින (සෞර වර්ෂය)']
  ]));
  h += phalaCard(n, cur.lord, 'මහා දශාව', true);
  if (curSub.lord !== cur.lord) h += phalaCard(n, curSub.lord, 'අන්තර් දශාව', false, cur.lord);
  h += howCard('හොඳ / මිශ්‍ර / අමාරු තීරණය කරන නීති', `<table class="small">
    <tr><th>කරුණ</th><th>ලකුණු</th></tr>
    <tr><td>භාවය: පාප ග්‍රහ (රවි, කුජ, සෙන, රාහු, කේතු) 3/6/10/11 · සුබ ග්‍රහ 1/4/5/7/9/10/11</td><td>+2</td></tr>
    <tr><td>භාවය: පාප ග්‍රහ 8/12 · සුබ ග්‍රහ 6/8/12</td><td>−2</td></tr>
    <tr><td>උච්ච / ස්වක්ෂේත්‍ර / නීච</td><td>+2 / +1.5 / −2</td></tr>
    <tr><td>මිත්‍ර / සතුරු රාශිය (නෛසර්ගික මිත්‍රත්වය)</td><td>+0.5 / −0.5</td></tr>
    <tr><td>1/5/9 අධිපති · (නැත්නම්) 6/8/12 අධිපති</td><td>+1 / −1</td></tr>
    <tr><td>සුබ / පාප දෘෂ්ටියක් (සෑම ග්‍රහ 7; කුජ 4,8; ගුරු 5,9; සෙන 3,10; රාහු/කේතු 5,9)</td><td>+0.5 / −0.5</td></tr>
    <tr><td>සුබ / පාප යුතියක්</td><td>+0.5 / −0.5</td></tr>
    <tr><td>අස්තංගත (චන් 12°, කුජ 17°, බුධ 14°, ගුරු 11°, සිකු 10°, සෙන 15°)</td><td>−1</td></tr>
    <tr><td>වක්‍ර</td><td>+0.5</td></tr>
    <tr><td>වර්ගෝත්තම · නවාංශ උච්ච / නීච</td><td>+1 · +0.5 / −0.5</td></tr>
    <tr><td>පුර / අව පක්ෂ චන්ද්‍ර</td><td>+0.5 / −0.5</td></tr>
    <tr><td>අන්තර් අධිපති, මහා අධිපතිගෙන් 6/8/12 · 1/4/5/7/9/10/11</td><td>−1 · +0.5</td></tr>
  </table><p class="note">එකතුව ≥ +1.5 = හොඳ · ≤ −1.5 = අමාරු · අතර = මිශ්‍ර. සාමාන්‍ය ක්‍රමයේ කාල සටහනට: 0.6 × මහා + 0.4 × අන්තර් (≥ +1 හොඳ, ≤ −1 අමාරු). චන්ද්‍රයා සුබ = පුර පක්ෂයේ නම් පමණි. සැකසුම් වලින් කරුණු අයින් කළ හැකියි.</p>`);
  h += `<div class="card"><h2>සියලු මහා දශා</h2><p class="note">දශාවක් එබුවම අන්තර් දශා පෙනේවි.</p>`;
  for (const d of n.dasha.list) {
    if (d.end < n.utc) continue;
    const isCur = d === cur;
    h += `<div class="dasha ${isCur ? 'cur open' : ''}" onclick="this.classList.toggle('open')">
      <div class="t"><b>${NAME[d.lord]} ${verdictPill(n, d.lord)}</b><span class="note">${ymd(d.start < n.utc ? n.utc : d.start)} – ${ymd(d.end)}</span></div>
      <div class="subs">${d.subs.filter(s => s.end > n.utc).map(s => `<div class="${now >= s.start && now < s.end ? 'cur' : ''}"><span>${NAME[d.lord]} / ${NAME[s.lord]}</span><span>${ymd(s.start < n.utc ? n.utc : s.start)} – ${ymd(s.end)}</span></div>`).join('')}</div>
    </div>`;
  }
  el.innerHTML = h + '</div>';
}

// =============== GOCHARA ===============
// when does a planet leave the given houses (counted from natal moon sign)?
function leaveDate(body, moonR, houses, t) {
  let tt = t;
  for (let i = 0; i < 8; i++) {
    const c = J.nextSignChange(body, tt, 1200); if (!c) return null;
    const h = (c.to - moonR + 12) % 12 + 1;
    if (!houses.includes(h)) return c.date;
    tt = Astronomy.MakeTime(new Date(c.date.getTime() + 86400000));
  }
  return null;
}
const PLAIN_APALA = {
  sade: ['ඇට සනිය (අවුරුදු 7½ සෙනසුරු අපලය)', 'සෙනසුරු ඔයාගේ රාශියට කිට්ටුවෙන් ගමන් කරන අවුරුදු 7½ ක කාලය. ජ්‍යොතිෂවේදීන් කියන්නේ මේ කාලයේ වැඩ ප්‍රමාද වෙන්න, මහන්සිය වැඩි වෙන්න, වියදම් වැඩි වෙන්න පුළුවන් කියලා. ඉවසීමෙන් මහන්සියෙන් වැඩ කරන්න කියලා උපදෙස් දෙනවා.'],
  ashtama: ['අෂ්ටම සෙනසුරු', 'සෙනසුරු ඔයාගේ රාශියේ සිට 8 වැන්නේ ඉන්න අවුරුදු 2½ ක කාලය. හදිසි බාධක, සෞඛ්‍යය ගැන අවධානයෙන් ඉන්න කියලා කියනවා.'],
  ardha: ['අර්ධාෂ්ටම සෙනසුරු', 'සෙනසුරු ඔයාගේ රාශියේ සිට 4 වැන්නේ. ගෙදර දොරේ, මනසේ සැනසීමේ ගැටලු ගැන කියනවා.'],
  guru: ['ගුරු අපලය', 'ගුරු ග්‍රහයා ඔයාට හොඳ නැති තැනක ඉන්නවා. ගුරු හොඳ තැනක ඉන්න කාලෙට වඩා වාසනාව, සහාය ටිකක් අඩුයි කියලා සලකනවා.'],
  rahu: ['රාහු අපලය', 'රාහු ඔයාට හොඳ නැති තැනක. ව්‍යාකූලත්වය, වංචා, අනවශ්‍ය අවදානම් ගැන පරිස්සම් වෙන්න කියලා කියනවා.']
};
function renderGoch() {
  const el = document.getElementById('gochOut'); const n = natalNow(); if (!n) return needBirth(el);
  const t = Astronomy.MakeTime(new Date()), mr = n.pos.Moon.rashi;
  const g = J.gochara(mr, n.lagnaRashi, t);
  const hOf = b => g.rows.find(r => r.body === b).house;
  const sh = hOf('Saturn'), jh = hOf('Jupiter'), rh = hOf('Rahu');
  const list = [];
  if ([12, 1, 2].includes(sh)) list.push(['sade', leaveDate('Saturn', mr, [12, 1, 2], t), (sh === 12 ? 'පළමු' : sh === 1 ? 'දෙවන (වඩාත් බලවත්)' : 'අවසාන') + ' අදියර']);
  if (sh === 8) list.push(['ashtama', leaveDate('Saturn', mr, [8], t)]);
  if (sh === 4) list.push(['ardha', leaveDate('Saturn', mr, [4], t)]);
  if ([1, 3, 4, 6, 8, 10, 12].includes(jh)) list.push(['guru', leaveDate('Jupiter', mr, [1, 3, 4, 6, 8, 10, 12], t)]);
  if ([1, 5, 7, 8, 9, 12].includes(rh)) list.push(['rahu', leaveDate('Rahu', mr, [1, 5, 7, 8, 9, 12], t)]);

  let h = `<div class="card"><h2>දැන් ඔයාට තියෙන ග්‍රහ අපල</h2>`;
  if (!list.length) h += '<div class="okbox">✅ දැනට ලොකු ග්‍රහ අපලයක් නැහැ.</div>';
  for (const [k, end, extra] of list) {
    const [title, desc] = PLAIN_APALA[k];
    h += `<div class="apbox"><div class="apt">⚠️ ${title}${extra ? ' <small>· ' + extra + '</small>' : ''}</div>
      ${isExpert() ? '' : `<div class="apd">${desc}</div>`}
      <div class="ape">🗓️ ඉවර වෙන්නේ: <b>${end ? ymd(end) : 'තව අවුරුදු ගණනාවකින්'}</b></div></div>`;
  }
  h += `<p class="note">ඔයාගේ රාශිය (${SL.rashi[mr]}) අනුව ගණනය කළා.</p></div>`;

  if (isExpert()) {
    h += `<div class="card"><h2>ග්‍රහ ගෝචරය (දැන්)</h2><div style="overflow-x:auto"><table class="small"><tr><th>ග්‍රහ</th><th>ස්ඵුටය</th><th>චන්ද්‍රයෙන්</th><th>ලග්නයෙන්</th><th>ඵලය</th></tr>`;
    for (const r of g.rows) h += `<tr><td>${NAME[r.body]}${r.retro ? ' ℞' : ''}</td><td>${SL.rashi[r.rashi]} ${dms(r.deg)}</td><td>${r.house}</td><td>${r.houseLagna}</td><td><span class="pill ${r.good ? 'g' : 'b'}">${r.good ? 'සුබ' : 'අසුබ'}</span></td></tr>`;
    h += `</table></div></div>`;
    h += howCard('ගෝචර ගණනය කළ විදිහ', `<p class="note">ජන්ම චන්ද්‍ර රාශිය (${SL.rashi[mr]}) = 1 ලෙස ගණන් කර, අද ග්‍රහයා ඉන්න රාශිය කීවෙනි ද බලයි. සුබ ස්ථාන (සම්ප්‍රදායික ගෝචර ඵල):</p>
      <table class="small"><tr><td>රවි</td><td>3, 6, 10, 11</td></tr><tr><td>චන්ද්‍ර</td><td>1, 3, 6, 7, 10, 11</td></tr><tr><td>කුජ, සෙනසුරු, රාහු, කේතු</td><td>3, 6, 11</td></tr><tr><td>බුධ</td><td>2, 4, 6, 8, 10, 11</td></tr><tr><td>ගුරු</td><td>2, 5, 7, 9, 11</td></tr><tr><td>සිකුරු</td><td>1–5, 8, 9, 11, 12</td></tr></table>
      <p class="note">ඇට සනිය = සෙනසුරු 12, 1, 2 · අෂ්ටම = 8 · අර්ධාෂ්ටම = 4 · ගුරු අපලය = ගුරු 1, 3, 4, 6, 8, 10, 12 · රාහු අපලය = රාහු 1, 5, 7, 8, 9, 12. ඉවර වන දිනය = ග්‍රහයා එම ස්ථාන වලින් පිටවන නිරයන රාශි සංක්‍රාන්තිය (වක්‍ර ගමන සලකා). රාහු = මධ්‍යම පාතය.</p>`);
  } else {
    // simple: which planets are helping / not helping now
    const good = g.rows.filter(r => r.good).map(r => NAME[r.body]), bad = g.rows.filter(r => !r.good).map(r => NAME[r.body]);
    h += `<div class="card"><h2>අද ග්‍රහයන් ඔයාට</h2>
      <div class="okbox">🙂 උදව් කරන ග්‍රහයන්: <b>${good.join(', ') || 'නැත'}</b></div>
      <div class="apala" style="font-weight:400">😟 උදව් නොකරන ග්‍රහයන්: <b>${bad.join(', ') || 'නැත'}</b></div>
      <p class="note">චන්ද්‍රයා දවස් 2½කට වරක් මාරු වෙනවා. සෙනසුරු, ගුරු, රාහු වගේ ලොකු ග්‍රහයන් තමයි වැදගත්.</p></div>`;
  }
  el.innerHTML = h;
}

// =============== SETTINGS ===============
function renderSet() {
  const o = opts(), ex = isExpert();
  let h = `<div class="card"><h2>පෙන්වන ක්‍රමය</h2>
    <div class="modes">
      <button class="${!ex ? 'on' : ''}" onclick="setMode('simple')">👤<b>සාමාන්‍ය</b><small>ජ්‍යොතිෂය නොදන්න කෙනෙකුට සරලව</small></button>
      <button class="${ex ? 'on' : ''}" onclick="setMode('expert')">🔭<b>ජ්‍යොතිෂවේදී</b><small>ස්ඵුට, ගණනය කළ හැටි, ලකුණු සියල්ල</small></button>
    </div></div>`;
  const ay = store.get('ayan', 'lahiri');
  h += `<div class="card"><h2>අයනාංශය</h2><p class="note">ලංකාවේ බොහෝ ජ්‍යොතිෂවේදීන් ලාහිරී පාවිච්චි කරනවා. ලිත් පොතේ ලග්නය හෝ ග්‍රහ රාශි ඇප් එකට වඩා වෙනස් නම් අනිත් ඒවා තෝරලා බලන්න.</p>` +
    Object.keys(AYAN_NAME).map(k => `<label class="sw"><input type="radio" name="ayan" ${ay === k ? 'checked' : ''} onchange="setAyan('${k}')"><span><b>${AYAN_NAME[k]}</b><small>${k === 'lahiri' ? 'මුල් සැකසුම' : k === 'raman' ? 'ලාහිරීට වඩා අංශක 1.43ක් අඩුයි' : 'ලාහිරීට වඩා අංශක 0.1ක් පමණ අඩුයි'}</small></span></label>`).join('') + `</div>`;
  h += `<div class="card"><h2>දශා ඵල ගණනය කරන විදිහ</h2>
    <p class="note">ජ්‍යොතිෂවේදියෙක් සලකන කරුණු. ටික් කරපු ඒවා විතරක් "හොඳ / මිශ්‍ර / අමාරු" තීරණයට ගන්නවා. මුලින් ඔක්කොම ටික් කරලා — ඒක තමයි හොඳම විදිහ.</p>` +
    Phala.FACTORS.map(f => `<label class="sw"><input type="checkbox" ${o[f[0]] ? 'checked' : ''} onchange="setFactor('${f[0]}', this.checked)"><span><b>${f[1]}</b><small>${f[2]}</small></span></label>`).join('') +
    `<button class="btn ghost" onclick="resetFactors()">මුල් සැකසුම් (ඔක්කොම ටික්)</button></div>`;
  document.getElementById('t-set').innerHTML = h;
}

function setAyan(k) { store.set('ayan', k); J.setAyanamsa(k); rerender(); }

// =============== START ===============
// run after every script file has loaded (janma.js, shadbala.js, report.js come after this file)
window.addEventListener('DOMContentLoaded', function () {
  fillPlaces(document.getElementById('placeToday'), store.get('placeToday', 13));
  document.getElementById('pDate').value = todayStr();
  try { renderToday(); } catch (e) { console.error(e); }
  try { renderMe(); } catch (e) { console.error(e); document.getElementById('meOut').innerHTML = '<div class="card apala">දෝෂයක්: ' + e.message + '</div>'; }
  updateHdr();
  setInterval(() => { if (document.getElementById('t-today').classList.contains('on')) renderToday(); }, 60000);
});
