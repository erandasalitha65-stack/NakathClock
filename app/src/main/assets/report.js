// Full detailed horoscope report (Sinhala) - built from calculations + a library of template paragraphs.
(function () {
  const G = SL.graha, R = SL.rashi, NAKS = SL.nak;
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const ORDER9 = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const BENEFIC = { Jupiter: 1, Venus: 1, Mercury: 1, Moon: 1 };
  const KENDRA = [1, 4, 7, 10], TRIKONA = [1, 5, 9], DUSTHANA = [6, 8, 12];

  // ---------- template library ----------
  const SIGN_TRAIT = [
    'ක්‍රියාශීලී, නායකත්ව ගුණ ඇති, ඉක්මනින් තීරණ ගන්නා, ධෛර්යවත් ස්වභාවයක්. ඉක්මනින් කේන්ති යාම සහ ඉවසීම අඩු වීම ගැන සැලකිලිමත් වෙන්න කියලා කියනවා.',
    'ඉවසිලිවන්ත, ස්ථාවර, විශ්වාසවන්ත ස්වභාවයක්. සුවපහසුවට, ලස්සන දේට, හොඳ කෑමට කැමති බව සහ සමහර විට මුරණ්ඩු ගතිය ගැන කියනවා.',
    'බුද්ධිමත්, කතාබහට දක්ෂ, කුතුහලය වැඩි ස්වභාවයක්. එකවර වැඩ ගොඩක් කරන්න යාම සහ නොසන්සුන්කම ගැන කියනවා.',
    'හැඟීම්බර, පවුලට ළැදි, අනුන් රැකබලා ගන්නා ස්වභාවයක්. මනෝභාව ඉක්මනින් වෙනස් වීම සහ අතීතයට බැඳීම ගැන කියනවා.',
    'ආත්ම විශ්වාසය, නායකත්වය, උදාර ගතිය ඇති ස්වභාවයක්. ගෞරවයට සහ පිළිගැනීමට ඇති ආශාව ගැන කියනවා.',
    'සවිස්තරාත්මක, පිළිවෙළට කැමති, විශ්ලේෂණ හැකියාව ඇති ස්වභාවයක්. අනවශ්‍ය කනස්සල්ල සහ අධික විවේචනය ගැන කියනවා.',
    'සමබර, සාධාරණත්වයට කැමති, කලාත්මක, සුහදශීලී ස්වභාවයක්. තීරණ ගැනීමේ අපහසුව ගැන කියනවා.',
    'ගැඹුරු, අධිෂ්ඨානශීලී, තියුණු ස්වභාවයක්. රහස්‍යභාවය සහ ඊර්ෂ්‍යාව ගැන කියනවා.',
    'විවෘත, අවංක, දර්ශනයට සහ ආගමට කැමති ස්වභාවයක්. ගමන් බිමන් වලට කැමති බව සහ කෙළින් කතා කිරීම ගැන කියනවා.',
    'මහන්සි වී වැඩ කරන, විනයගරුක, ප්‍රායෝගික ස්වභාවයක්. දිගු කාලීනව ජය ගන්නා බව සහ අධික බැරෑරුම්කම ගැන කියනවා.',
    'නව අදහස් ඇති, ස්වාධීන, මානුෂීය ස්වභාවයක්. අසාමාන්‍ය මාර්ග වලට යාම සහ හැඟීම් වලින් ඈත් වීම ගැන කියනවා.',
    'කරුණාවන්ත, සංවේදී, ආගමික, සිහින දකින ස්වභාවයක්. පැහැදිලි සැලසුම් නැතිකම සහ අනුන්ට ඉක්මනින් රැවටීම ගැන කියනවා.'
  ];
  const NAK_TRAIT = ['වේගය, අලුත් දේ පටන් ගැනීම, සුව කිරීමේ ගුණ', 'වගකීම, ඉවසීම, දැඩි ආශාවන්', 'තියුණු බුද්ධිය, ආත්ම ගෞරවය, නායකත්වය', 'ලස්සනට, කලාවට කැමති, නිර්මාණශීලී', 'කුතුහලය, සෙවීම, ගමන් බිමන්', 'තීව්‍ර හැඟීම්, වෙනස්වීම්, පර්යේෂණ', 'නැවත නැගිටීම, ඉවසීම, සන්සුන්කම', 'පෝෂණය කරන, උදව් කරන, ආගමික', 'තියුණු මනස, උපාය, රහස්', 'පරම්පරාවට ගෞරවය, නායකත්වය', 'විනෝදය, කලාව, මිත්‍රත්වය', 'වගකීම, උදව් කිරීම, ස්ථාවර සබඳතා', 'අතින් කරන දක්ෂතා, බුද්ධිය, හාස්‍යය', 'නිර්මාණ, ලස්සන, සැලසුම් කිරීම', 'ස්වාධීනත්වය, නම්‍යශීලී බව, වෙළඳාම', 'ඉලක්කගත බව, අධිෂ්ඨානය', 'මිත්‍රත්වය, පක්ෂපාතීත්වය, සංවිධානය', 'වගකීම, ආරක්ෂා කිරීම, ජ්‍යෙෂ්ඨත්වය', 'මුලට යාම, පර්යේෂණ, වෙනස්වීම්', 'ජය, විශ්වාසය, ආත්ම ශක්තිය', 'අවංකකම, ස්ථිරකම, දිගු කාලීන ජය', 'ඇහුම්කන් දීම, ඉගෙනීම, දැනුම', 'සංගීතය, ධනය, නම්‍යශීලී බව', 'සුව කිරීම, පර්යේෂණ, ස්වාධීනත්වය', 'දැඩි කැපවීම, දර්ශනය', 'ගැඹුරු ඥානය, ඉවසීම, ස්ථාවරත්වය', 'කරුණාව, ගමන් බිමන්, වැඩ අවසන් කිරීම'];
  const AREA = { 1: 'ශරීරය සහ පෞරුෂය', 2: 'මුදල් සහ පවුල', 3: 'උත්සාහය සහ සහෝදරයන්', 4: 'නිවස, මව සහ වාහන', 5: 'දරුවන් සහ අධ්‍යාපනය', 6: 'සෞඛ්‍යය, ණය සහ තරග', 7: 'විවාහය සහ හවුල්', 8: 'බාධක සහ ආයුෂ', 9: 'වාසනාව සහ පියා', 10: 'රැකියාව සහ තනතුර', 11: 'ආදායම සහ ලාභ', 12: 'වියදම් සහ විදේශ' };

  // how each planet acts (its nature), without listing relatives
  const STYLE = { Sun: 'ආත්ම විශ්වාසය, නායකත්වය සහ බලය', Moon: 'හැඟීම්, මනසේ තත්වය සහ වෙනස්වීම්', Mars: 'ශක්තිය, උත්සාහය සහ ගැටුම්', Mercury: 'බුද්ධිය, කතාබහ සහ ගනුදෙනු', Jupiter: 'ප්‍රඥාව, දියුණුව සහ වාසනාව', Venus: 'සතුට, ආදරය සහ සුවපහසුව', Saturn: 'මහන්සිය, ප්‍රමාදයන් සහ ස්ථිරත්වය', Rahu: 'හදිසි වෙනස්කම්, ආශාවන් සහ අසාමාන්‍ය දේ', Ketu: 'වෙන්වීම්, ආධ්‍යාත්මික බව සහ හදිසි සිදුවීම්' };
  // what each house is about, as one clear topic
  const TOPIC = ['', 'ඔබේ ශරීරය සහ පෞරුෂය', 'ඔබේ මුදල්, කථාව සහ පවුල', 'ඔබේ උත්සාහය, ධෛර්යය සහ කෙටි ගමන්', 'ඔබේ නිවස, සිතේ සැනසීම සහ වාහන', 'ඔබේ අධ්‍යාපනය, නිර්මාණ සහ දරුවන්', 'ඔබේ සෞඛ්‍යය, ණය සහ දෛනික වැඩ', 'ඔබේ විවාහය සහ හවුල්', 'හදිසි සිදුවීම් සහ ජීවිතයේ ලොකු වෙනස්කම්', 'ඔබේ වාසනාව, ආගම සහ දුර ගමන්', 'ඔබේ රැකියාව සහ සමාජ තත්වය', 'ඔබේ ආදායම, ලාභ සහ මිතුරන්', 'ඔබේ වියදම්, විදේශ ගමන් සහ නින්ද'];
  // planets that naturally signify relatives (used only where it fits)
  const KIN = { Sun: 'පියා', Moon: 'මව', Mars: 'සහෝදරයන්', Venus: 'සහකරු / සහකාරිය', Jupiter: 'දරුවන් සහ ගුරුවරු' };

  // ---------- helpers ----------
  const hOf = (n, r) => (r - n.lagnaRashi + 12) % 12 + 1;
  const fromMoon = (n, r) => (r - n.pos.Moon.rashi + 12) % 12 + 1;
  const dshort = d => { const x = new Date(d.getTime() + 330 * 60000); return x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0') + '-' + String(x.getUTCDate()).padStart(2, '0'); };
  const pill = c => `<span class="rp ${c}">${c === 'g' ? 'හොඳ' : c === 'b' ? 'අමාරු' : 'මිශ්‍ර'}</span>`;
  const verdictC = s => s >= 1.5 ? 'g' : s <= -1.5 ? 'b' : 'm';
  function lordsHouses(n, body) { return LORD.map((l, i) => l === body ? hOf(n, i) : 0).filter(x => x); }

  function chart(lagnaR, signs, title) {
    // signs: {body: rashi}
    const S = 300, c = 150;
    const centers = [[150, 75], [75, 35], [35, 75], [75, 150], [35, 225], [75, 265], [150, 225], [225, 265], [265, 225], [225, 150], [265, 75], [225, 35]];
    const SH = { Sun: 'රවි', Moon: 'චන්', Mars: 'කුජ', Mercury: 'බුධ', Jupiter: 'ගුරු', Venus: 'සිකු', Saturn: 'සෙන', Rahu: 'රාහු', Ketu: 'කේතු' };
    const houses = Array.from({ length: 12 }, () => []);
    for (const b of ORDER9) houses[(signs[b] - lagnaR + 12) % 12].push(SH[b]);
    let s = `<div class="rchart"><div class="rct">${title}</div><svg viewBox="0 0 ${S} ${S}" width="100%"><rect x="1" y="1" width="298" height="298" fill="#fff" stroke="#7a4a00" stroke-width="2"/>
      <line x1="0" y1="0" x2="300" y2="300" stroke="#7a4a00"/><line x1="300" y1="0" x2="0" y2="300" stroke="#7a4a00"/>
      <polygon points="${c},1 299,${c} ${c},299 1,${c}" fill="none" stroke="#7a4a00"/>`;
    centers.forEach(([x, y], h) => {
      const n = houses[h].length, top = y + 6 - (n - 1) * 7.5;
      s += `<text x="${x}" y="${top - 13}" fill="#999" font-size="10" text-anchor="middle">${(lagnaR + h) % 12 + 1}</text>`;
      if (h === 0) s += `<text x="${x}" y="${top - 25}" fill="#a35d00" font-size="10" text-anchor="middle">ලග්නය</text>`;
      houses[h].forEach((t, i) => { s += `<text x="${x}" y="${top + i * 15 + 4}" fill="#222" font-size="13" font-weight="700" text-anchor="middle">${t}</text>`; });
    });
    return s + '</svg></div>';
  }

  // divisional chart sign of a longitude
  function varga(lon, d) {
    const s = Math.floor(lon / 30), deg = lon % 30, odd = s % 2 === 0;
    switch (d) {
      case 1: return s;
      case 2: return odd ? (deg < 15 ? 4 : 3) : (deg < 15 ? 3 : 4);
      case 3: return (s + Math.floor(deg / 10) * 4) % 12;
      case 7: return (s + (odd ? 0 : 6) + Math.floor(deg / (30 / 7))) % 12;
      case 9: return Math.floor(lon * 9 / 30) % 12;
      case 10: return (s + (odd ? 0 : 8) + Math.floor(deg / 3)) % 12;
      case 12: return (s + Math.floor(deg / 2.5)) % 12;
    }
  }
  const VARGA = [[1, 'D1 රාශි කේන්දරය', 'මුළු ජීවිතය'], [2, 'D2 හෝරා', 'ධනය'], [3, 'D3 ද්‍රේෂ්කාණ', 'සහෝදරයන්, උත්සාහය'], [7, 'D7 සප්තාංශ', 'දරුවන්'], [9, 'D9 නවාංශ', 'විවාහය, ග්‍රහ බලය'], [10, 'D10 දශාංශ', 'රැකියාව'], [12, 'D12 ද්වාදශාංශ', 'දෙමාපියන්']];

  // ---------- yogas ----------
  function yogas(n) {
    const out = [], P = n.pos, h = b => hOf(n, P[b].rashi), mh = b => fromMoon(n, P[b].rashi);
    const ex = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
    const own = { Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10] };
    if (KENDRA.includes(mh('Jupiter'))) out.push(['ගජකේසරී යෝගය', 'ගුරු ග්‍රහයා චන්ද්‍රයාගේ සිට කේන්ද්‍ර ස්ථානයක (1, 4, 7, 10) ඉන්නවා.', 'ප්‍රඥාව, සමාජ ගෞරවය, කීර්තිය සහ සතුරන් ජය ගැනීම ලැබෙන යෝගයක් කියලා කියනවා.', 'g']);
    if (P.Sun.rashi === P.Mercury.rashi) out.push(['බුධාදිත්‍ය යෝගය', 'රවි සහ බුධ එකම රාශියේ.', 'බුද්ධිය, අධ්‍යාපනය, කථන හැකියාව සහ වෘත්තීය දක්ෂතා ලැබෙනවා කියලා කියනවා.', 'g']);
    if (P.Moon.rashi === P.Mars.rashi) out.push(['චන්ද්‍ර මංගල යෝගය', 'චන්ද්‍ර සහ කුජ එකම රාශියේ.', 'තමන්ගේ උත්සාහයෙන් ධනය උපයන යෝගයක් කියලා කියනවා.', 'g']);
    const MP = { Mars: 'රුචක', Mercury: 'භද්‍ර', Jupiter: 'හංස', Venus: 'මාලව්‍ය', Saturn: 'ශශ' };
    for (const b in MP) if (KENDRA.includes(h(b)) && (ex[b] === P[b].rashi || own[b].includes(P[b].rashi)))
      out.push([MP[b] + ' යෝගය (පංච මහා පුරුෂ)', `${G[b]} උච්ච හෝ ස්වක්ෂේත්‍රයේ, ලග්නයේ සිට කේන්ද්‍රයක (${h(b)} වැනි භාවය).`, `${G[b]} ග්‍රහයාගේ හොඳම ගුණ ඉස්මතු වෙන, ජීවිතයේ ඉහළ තත්වයට පත් කරන යෝගයක් කියලා කියනවා.`, 'g']);
    const near = [2, 12].map(k => (P.Moon.rashi + (k === 2 ? 1 : 11)) % 12);
    const busy = ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].some(b => near.includes(P[b].rashi) || P[b].rashi === P.Moon.rashi);
    if (!busy) out.push(['කේමද්‍රුම යෝගය', 'චන්ද්‍රයාගේ දෙපැත්තේ (2 සහ 12) සහ චන්ද්‍රයා එක්ක ග්‍රහයන් නැහැ.', 'තනිකම සහ මානසික අස්ථාවරත්වය ගැන කියන දෝෂයක්. කේන්ද්‍ර වල ග්‍රහයන් ඉන්නවා නම් මේක අහෝසි වෙනවා කියලත් කියනවා.', 'b']);
    if ([1, 2, 4, 7, 8, 12].includes(h('Mars'))) out.push(['කුජ දෝෂය (මංගල දෝෂය)', `කුජ ලග්නයේ සිට ${h('Mars')} වැනි භාවයේ.`, 'විවාහ ජීවිතයේ ගැටලු ගැන කියන දෝෂයක්. පොරොන්දම් බලද්දී සලකනවා. කුජ ස්වක්ෂේත්‍ර / උච්ච නම් හෝ සහකරුටත් මේ දෝෂය නම් අහෝසි වෙනවා කියලා කියනවා.', 'b']);
    // Kala sarpa: all 7 planets on one side of Rahu-Ketu axis
    const rl = P.Rahu.lon, side = b => ((P[b].lon - rl + 360) % 360) < 180;
    const sides = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].map(side);
    if (sides.every(x => x) || sides.every(x => !x)) out.push(['කාල සර්ප යෝගය', 'ග්‍රහයන් හත ඔක්කොම රාහු-කේතු අක්ෂයේ එක පැත්තක.', 'ජීවිතයේ බාධක සහ ප්‍රමාද ගැන කියන යෝගයක්. මේක පැරණි ග්‍රන්ථ වල නැති, පසුකාලීනව එකතු වූ යෝගයක් බවත් සඳහන් කළ යුතුයි.', 'b']);
    // Raja yoga: kendra lord with trikona lord (same sign)
    for (let a = 0; a < 7; a++) for (let b2 = a + 1; b2 < 7; b2++) {
      const A = ORDER9[a], B = ORDER9[b2];
      if (P[A].rashi !== P[B].rashi) continue;
      const la = lordsHouses(n, A), lb = lordsHouses(n, B);
      const k = x => x.some(v => [4, 7, 10].includes(v)), t = x => x.some(v => [5, 9].includes(v));
      if ((k(la) && t(lb)) || (k(lb) && t(la))) out.push(['රාජ යෝගය', `කේන්ද්‍රාධිපති සහ ත්‍රිකෝණාධිපති (${G[A]} සහ ${G[B]}) එකම රාශියේ.`, 'බලය, තනතුරු සහ සමාජ තත්වය ලැබෙන යෝගයක් කියලා කියනවා.', 'g']);
      const d1 = x => x.some(v => [2, 11].includes(v));
      if ((d1(la) && t(lb)) || (d1(lb) && t(la))) out.push(['ධන යෝගය', `ධනාධිපති සහ ත්‍රිකෝණාධිපති (${G[A]} සහ ${G[B]}) එකම රාශියේ.`, 'ධනය එකතු කිරීමේ හැකියාව ගැන කියන යෝගයක්.', 'g']);
    }
    // Vipareeta raja yoga
    for (const b of ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']) {
      const lh = lordsHouses(n, b);
      if (lh.some(x => DUSTHANA.includes(x)) && DUSTHANA.includes(h(b)) && !lh.some(x => [1, 5, 9].includes(x)))
        out.push(['විපරීත රාජ යෝගය', `දුෂ්ථානාධිපති ${G[b]} තවත් දුෂ්ථානයක (${h(b)} වැනි භාවය).`, 'අමාරු තත්වයක් අවසානයේ වාසියක් බවට පෙරළෙන යෝගයක් කියලා කියනවා.', 'g']);
    }
    return out;
  }

  // ---------- paragraph generators ----------
  function planetPara(n, b) {
    const p = n.pos[b], h = hOf(n, p.rashi), j = Phala.judgeFull(n, b, opts()), P = Phala.P[b];
    const c = verdictC(j.score), lh = lordsHouses(n, b);
    let t = `<b>${G[b]}</b> ඉන්නේ <b>${R[p.rashi]}</b> රාශියේ, අංශක ${p.deg.toFixed(1)}, ${NAKS[p.nak]} නැකතේ, ලග්නයේ සිට <b>${h} වැනි භාවයේ</b>${p.retro ? ' (වක්‍ර ගමනින්)' : ''}. `;
    t += `${G[b]}ගේ ස්වභාවය ${STYLE[b]}. ${h} වැනි භාවයේ ඉන්න නිසා මේ ස්වභාවය බලපාන්නේ ${TOPIC[h]} කෙරෙහි කියලා ජ්‍යොතිෂයේ සලකනවා. `;
    const gnd = (birth() || {}).gender;
    const kin = Object.assign({}, KIN, gnd === 'M' ? { Venus: 'බිරිඳ' } : gnd === 'F' ? { Venus: 'ආදරය සහ සුවපහසුව', Jupiter: 'සැමියා, දරුවන් සහ ගුරුවරු' } : {});
    if (kin[b]) t += `ඊට අමතරව ${G[b]} සම්ප්‍රදායිකව ${kin[b]} නියෝජනය කරනවා. `;
    if (lh.length) t += `මේ කේන්දරයේ ${G[b]} ${lh.join(' සහ ')} වැනි භාව වල අධිපතියායි. ඒ නිසා ${lh.map(x => TOPIC[x]).join(', ')} ගැනත් ${G[b]} ප්‍රතිඵල දෙනවා කියලා සලකනවා. `;
    t += c === 'g' ? `ජ්‍යොතිෂ නීති අනුව මේ පිහිටීම ශක්තිමත්. ${AREA[h]} සම්බන්ධ දේවල් වලට ${G[b]} උදව් කරන බව කියනවා.` :
      c === 'b' ? `ජ්‍යොතිෂ නීති අනුව මේ පිහිටීම දුර්වලයි. ${AREA[h]} සම්බන්ධ දේවල් වල අභියෝග ගැන සලකනවා.` :
        `ජ්‍යොතිෂ නීති අනුව මේ පිහිටීම මිශ්‍රයි. හොඳ සහ නරක දෙකම තියෙනවා කියලා සලකනවා.`;
    const why = j.items.map(x => `${x[0] > 0 ? '+' : ''}${x[0]} ${x[1]}`).join(' · ');
    return `<div class="rblk"><h4>${G[b]} ${pill(c)}</h4><p>${t}</p><p class="rsm">ලකුණු ${j.score > 0 ? '+' : ''}${j.score}: ${why || '—'}</p></div>`;
  }

  function housePara(n, h) {
    const r = (n.lagnaRashi + h - 1) % 12, lord = LORD[r], lh = hOf(n, n.pos[lord].rashi);
    const occ = ORDER9.filter(b => n.pos[b].rashi === r);
    let s = 0, why = [];
    const dus = DUSTHANA.includes(h);
    if (!dus) {
      if (KENDRA.includes(lh) || TRIKONA.includes(lh)) { s++; why.push(`අධිපති ${G[lord]} කේන්ද්‍ර/ත්‍රිකෝණයක (${lh})`); }
      if (DUSTHANA.includes(lh)) { s--; why.push(`අධිපති ${G[lord]} දුෂ්ථානයක (${lh})`); }
    } else {
      // 6/8/12 are "problem" houses: their lord in another dusthana weakens the problems (vipareeta)
      if (DUSTHANA.includes(lh)) { s++; why.push(`දුෂ්ථානාධිපති ${G[lord]} තවත් දුෂ්ථානයක (${lh}) - ගැටලු අඩු වෙනවා කියලා සලකනවා`); }
      else if (KENDRA.includes(lh) || TRIKONA.includes(lh)) { s -= 0.5; why.push(`දුෂ්ථානාධිපති ${G[lord]} කේන්ද්‍ර/ත්‍රිකෝණයක (${lh}) - මේ භාවයේ කරුණු ජීවිතයේ ඉස්මතු වෙනවා`); }
    }
    for (const b of occ) {
      if (BENEFIC[b] && !DUSTHANA.includes(h)) { s += 0.5; why.push(`සුබ ග්‍රහ ${G[b]} මෙහි`); }
      if (!BENEFIC[b] && ![3, 6, 10, 11].includes(h)) { s -= 0.5; why.push(`පාප ග්‍රහ ${G[b]} මෙහි`); }
      if (!BENEFIC[b] && [3, 6, 11].includes(h)) { s += 0.5; why.push(`පාප ග්‍රහ ${G[b]} උපචයයක (හොඳයි)`); }
    }
    const c = s >= 1 ? 'g' : s <= -1 ? 'b' : 'm';
    let t = `${h} වැනි භාවය (${AREA[h]}) ${R[r]} රාශියයි. එහි අධිපති ${G[lord]}, ඉන්නේ ${lh} වැනි භාවයේ. `;
    t += occ.length ? `මේ භාවයේ ${occ.map(b => G[b]).join(', ')} ඉන්නවා. ` : 'මේ භාවයේ ග්‍රහයන් නැහැ. ';
    if (dus) t += c === 'g' ? `මේ භාවයෙන් කියවෙන ගැටලු (${AREA[h]}) අඩුවෙන් බලපානවා කියලා සලකනවා.` : c === 'b' ? `${AREA[h]} ගැන වැඩි අවධානයක් දෙන්න ඕනි කියලා සලකනවා.` : `${AREA[h]} ගැන සාමාන්‍ය බලපෑමක් කියලා සලකනවා.`;
    else t += c === 'g' ? `${AREA[h]} ජීවිතයේ ශක්තිමත් ක්ෂේත්‍රයක් කියලා සලකනවා.` : c === 'b' ? `${AREA[h]} ගැන වැඩි අවධානයක් දෙන්න ඕනි ක්ෂේත්‍රයක් කියලා සලකනවා.` : `${AREA[h]} මිශ්‍ර ප්‍රතිඵල දෙන ක්ෂේත්‍රයක් කියලා සලකනවා.`;
    return `<div class="rblk"><h4>${h}. ${AREA[h]} ${pill(c)}</h4><p>${t}</p><p class="rsm">${why.join(' · ') || 'විශේෂ බලපෑමක් නැහැ'}</p></div>`;
  }

  function antarPara(n, maha, sub) {
    const st = sub.start < n.utc ? n.utc : sub.start;
    const pj = periodJudge(n, maha, sub.lord), hA = hOf(n, n.pos[sub.lord].rashi), rel = (n.pos[sub.lord].rashi - n.pos[maha].rashi + 12) % 12 + 1;
    const PA = Phala.P[sub.lord];
    let t = `මේ අන්තර් දශාවේදී ${G[sub.lord]}ගේ ස්වභාවය (${STYLE[sub.lord]}) ඉස්මතු වෙනවා. ${G[sub.lord]} ඔබේ කේන්දරයේ ${hA} වැනි භාවයේ ඉන්න නිසා ඒ බලපෑම වැඩියෙන්ම දැනෙන්නේ ${TOPIC[hA]} වලට කියලා සලකනවා. `;
    if (sub.lord !== maha) t += [6, 8, 12].includes(rel) ? `${G[sub.lord]}, ${G[maha]}ගේ සිට ${rel} වැන්නේ නිසා මේ දෙදෙනාගේ සම්බන්ධය අමාරුයි කියලා සලකනවා. ` : `${G[sub.lord]}, ${G[maha]}ගේ සිට ${rel} වැන්නේ. `;
    t += pj.c === 'g' ? `හොඳ දේ: ${PA.good}` : pj.c === 'b' ? `පරිස්සම් වෙන්න: ${PA.care}` : `හොඳ දේ: ${PA.good} පරිස්සම් වෙන්න: ${PA.care}`;
    return `<div class="rsub"><div class="rsh">${G[maha]} / ${G[sub.lord]} <span>${dshort(st)} – ${dshort(sub.end)}</span> ${pill(pj.c)}</div><p>${t}</p></div>`;
  }

  function yearPara(n, year, t, age) {
    const mr = n.pos.Moon.rashi, pos = J.allPositions(t);
    const sh = fromMoon(n, pos.Saturn.rashi), jh = fromMoon(n, pos.Jupiter.rashi), rh = fromMoon(n, pos.Rahu.rashi);
    let s = 0; const lines = [];
    if ([12, 1, 2].includes(sh)) { s -= 1.5; lines.push(`ඇට සනිය (සෙනසුරු ${sh} වැන්නේ) - මහන්සිය, ප්‍රමාද, වියදම් ගැන කියනවා`); }
    else if (sh === 8) { s -= 1.5; lines.push('අෂ්ටම සෙනසුරු - හදිසි බාධක, සෞඛ්‍යය ගැන අවධානය'); }
    else if (sh === 4) { s -= 1; lines.push('අර්ධාෂ්ටම සෙනසුරු - නිවසේ, මනසේ සැනසීම ගැන'); }
    else if ([3, 6, 11].includes(sh)) { s += 1; lines.push(`සෙනසුරු ${sh} වැන්නේ - මහන්සියට ප්‍රතිඵල, සතුරන් ජය ගැනීම`); }
    if ([2, 5, 7, 9, 11].includes(jh)) { s += 1; lines.push(`ගුරු ${jh} වැන්නේ - ගුරු සහාය, වාසනාව, අලුත් අවස්ථා`); }
    else { s -= 0.5; lines.push(`ගුරු ${jh} වැන්නේ - ගුරු සහාය අඩු කාලයක්`); }
    if ([3, 6, 11].includes(rh)) { s += 0.5; lines.push(`රාහු ${rh} වැන්නේ - හදිසි ලාභ, අලුත් අවස්ථා`); }
    else if ([1, 5, 7, 8, 9, 12].includes(rh)) { s -= 0.5; lines.push(`රාහු ${rh} වැන්නේ - ව්‍යාකූලත්වය, වංචා ගැන පරිස්සම`); }
    const d = n.dasha.list.find(x => t.date >= x.start && t.date < x.end), sub = d && d.subs.find(x => t.date >= x.start && t.date < x.end);
    let dj = 0; if (d && sub) dj = periodJudge(n, d.lord, sub.lord).s;
    const tot = s * 0.5 + dj * 0.5, c = tot >= 0.75 ? 'g' : tot <= -0.75 ? 'b' : 'm';
    return `<div class="ryr"><div class="rsh">${year} <span>වයස ${age} · ${d ? G[d.lord] + ' / ' + G[sub.lord] + ' දශාව' : ''}</span> ${pill(c)}</div>
      <p>සෙනසුරු ${R[pos.Saturn.rashi]}, ගුරු ${R[pos.Jupiter.rashi]}, රාහු ${R[pos.Rahu.rashi]} රාශි වල (ඔයාගේ රාශිය ${R[mr]} අනුව).</p><ul>${lines.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  }

  // ---------- build ----------
  window.buildReport = function () {
    const n = natalNow(), b = birth(); if (!n) return '';
    const P = n.pos, ml = P.Moon, age0 = b.y;
    const now = Date.now(), cur = n.dasha.list.find(d => now >= d.start && now < d.end), curSub = cur && cur.subs.find(s => now >= s.start && now < s.end);
    let h = `<div class="rcover"><div class="rlogo">🪔</div><h1>සම්පූර්ණ ජන්ම කේන්දර වාර්තාව</h1><h2>${b.name || ''}</h2>
      <p>උපන්: ${b.y}-${b.m}-${b.d} · ${birthTimeText(b)} · ${PLACES[b.place][0]}</p><p>සකස් කළේ: ${ymd(new Date())} · නැකත් ඔරලෝසුව</p>
      <p class="rsm">${AYAN_NAME[store.get('ayan', 'lahiri')]} අයනාංශය · විංශෝත්තරී දශා · සම්පූර්ණ රාශි භාව</p></div>`;

    h += `<div class="rsec"><h2>1. ඔබ ගැන කෙටියෙන්</h2><table class="rtab">
      <tr><td>ලග්නය</td><td>${R[n.lagnaRashi]} ${n.lagnaManual ? '(ලිත් පොත අනුව)' : '(' + (n.lagna % 30).toFixed(1) + '°)'}</td></tr><tr><td>රාශිය (චන්ද්‍ර)</td><td>${R[ml.rashi]}</td></tr>
      <tr><td>ජන්ම නැකත</td><td>${NAKS[ml.nak]}, පාදය ${Math.floor((ml.lon % (360 / 27)) / (360 / 108)) + 1}</td></tr>
      <tr><td>ලග්නාධිපති</td><td>${G[LORD[n.lagnaRashi]]}</td></tr><tr><td>රාශි අධිපති</td><td>${G[LORD[ml.rashi]]}</td></tr>
      <tr><td>උපතේදී දශාව</td><td>${G[n.dasha.list[0].lord]}</td></tr>${cur ? `<tr><td>දැන් දශාව</td><td>${G[cur.lord]} / ${G[curSub.lord]}</td></tr>` : ''}</table>
      ${cuspNote(n, b).replace('class="apala"', 'class="rblk"')}${janmaTable(n, b, 'rtab')}<h3>ලග්නය අනුව ස්වභාවය</h3><p>${R[n.lagnaRashi]} ලග්නයෙන් උපන් අය ගැන ජ්‍යොතිෂයේ කියන්නේ: ${SIGN_TRAIT[n.lagnaRashi]}</p>
      <h3>රාශිය අනුව මනස</h3><p>චන්ද්‍රයා ${R[ml.rashi]} රාශියේ ඉන්න නිසා, හැඟීම් සහ මනස ගැන කියන්නේ: ${SIGN_TRAIT[ml.rashi]}</p>
      <h3>ජන්ම නැකත</h3><p>${NAKS[ml.nak]} නැකතින් උපන් අය ගැන කියන ගුණ: ${NAK_TRAIT[ml.nak]}. මේ නැකතේ අධිපති ${G[n.dasha.list[0].lord]}.</p></div>`;

    h += `<div class="rsec rbreak"><h2>2. කේන්දර සටහන් (වර්ග කේන්දර)</h2><p>එක් එක් වර්ග කේන්දරය ජීවිතයේ එක් එක් ක්ෂේත්‍රයක් ගැන විශේෂයෙන් බලන්න පාවිච්චි කරනවා.</p><div class="rcharts">`;
    for (const [d, name, use] of VARGA) {
      const sg = {}; for (const bb of ORDER9) sg[bb] = varga(P[bb].lon, d);
      h += chart(d === 1 ? n.lagnaRashi : varga(n.lagna, d), sg, `${name}<br><small>${use}</small>`);
    }
    h += `</div></div>`;

    h += `<div class="rsec rbreak"><h2>3. ග්‍රහ ස්ඵුට</h2><table class="rtab rfull"><tr><th>ග්‍රහ</th><th>රාශිය</th><th>අංශක</th><th>නැකත / පාද</th><th>භාවය</th><th>නවාංශ</th><th>තත්වය</th></tr>`;
    for (const bb of ORDER9) {
      const p = P[bb], j = Phala.judgeFull(n, bb, opts());
      h += `<tr><td>${G[bb]}${p.retro ? ' ℞' : ''}</td><td>${R[p.rashi]}</td><td>${p.deg.toFixed(2)}</td><td>${NAKS[p.nak]} ${Math.floor((p.lon % (360 / 27)) / (360 / 108)) + 1}</td><td>${hOf(n, p.rashi)}</td><td>${R[varga(p.lon, 9)]}</td><td>${pill(verdictC(j.score))}</td></tr>`;
    }
    h += `</table></div>`;

    h += `<div class="rsec"><h3>ග්‍රහයන්ගේ බලය (ෂඩ්බලය)</h3>${shadbalaHTML(n, true, true)}</div>`;
    h += `<div class="rsec rbreak"><h2>4. ග්‍රහයන් එකින් එක</h2>` + ORDER9.map(bb => planetPara(n, bb)).join('') + `</div>`;
    h += `<div class="rsec rbreak"><h2>5. ජීවිතයේ ක්ෂේත්‍ර 12 (භාව විග්‍රහය)</h2>` + Array.from({ length: 12 }, (_, i) => housePara(n, i + 1)).join('') + `</div>`;

    const ys = yogas(n);
    h += `<div class="rsec rbreak"><h2>6. යෝග සහ දෝෂ</h2>` + (ys.length ? ys.map(y => `<div class="rblk"><h4>${y[0]} ${pill(y[3])}</h4><p><i>${y[1]}</i></p><p>${y[2]}</p></div>`).join('') : '<p>ප්‍රධාන යෝග හෝ දෝෂ හමු වුණේ නැහැ.</p>') + `</div>`;

    const end100 = new Date(n.utc.getTime() + 100 * 365.2425 * 86400000);
    h += `<div class="rsec rbreak"><h2>7. දශා පලාපල (අවුරුදු 100)</h2><p>එක් එක් මහා දශාව සහ ඒ ඇතුළේ අන්තර් දශා. හොඳ / මිශ්‍ර / අමාරු තීරණය "සැකසුම්" වල ටික් කරපු කරුණු අනුව.</p>`;
    for (const d of n.dasha.list) {
      if (d.end < n.utc || d.start > end100) continue;
      const j = Phala.judgeFull(n, d.lord, opts()), c = verdictC(j.score), PM = Phala.P[d.lord], hh = hOf(n, P[d.lord].rashi);
      h += `<div class="rdasha"><h3>${G[d.lord]} මහා දශාව ${pill(c)}</h3><p class="rsm">${dshort(d.start < n.utc ? n.utc : d.start)} – ${dshort(d.end)} · ${d.start < n.utc ? 'උපතේදී ඉතිරි: ' + ymdSpan(d.end - n.utc) + ' (මුළු දශාව අවුරුදු ' + d.years + ')' : 'අවුරුදු ' + d.years}</p>
        <p>මේ කාලය පුරාම ${G[d.lord]}ගේ ස්වභාවය (${STYLE[d.lord]}) ඔබේ ජීවිතයේ ප්‍රධාන තේමාව වෙනවා කියලා සලකනවා. ${G[d.lord]} ඔබේ කේන්දරයේ ${hh} වැනි භාවයේ ඉන්න නිසා, මේ දශාවේ ප්‍රධාන අවධානය යොමු වෙන්නේ ${TOPIC[hh]} වලට.${lordsHouses(n, d.lord).length ? ` ${G[d.lord]} ${lordsHouses(n, d.lord).join(' සහ ')} වැනි භාව වල අධිපති නිසා ${lordsHouses(n, d.lord).map(x => TOPIC[x]).join(', ')} ගැනත් මේ කාලයේ සිදුවීම් වෙනවා කියලා සලකනවා.` : ''}</p>
        <p><b>හොඳ දේ:</b> ${PM.good}</p><p><b>පරිස්සම් වෙන්න:</b> ${PM.care}</p><p><b>සම්ප්‍රදායික පිළියම්:</b> ${PM.remedy}</p>`;
      for (const s of d.subs) if (s.end > n.utc && s.start < end100) h += antarPara(n, d.lord, s);
      h += `</div>`;
    }
    h += `</div>`;

    h += `<div class="rsec rbreak"><h2>8. වාර්ෂික ග්‍රහ ගෝචර පලාපල (අවුරුදු 100)</h2><p>හැම අවුරුද්දකම උපන් දිනයේ සෙනසුරු, ගුරු, රාහු ඉන්න තැන් ඔයාගේ රාශියෙන් ගණන් කරලා, ඒ කාලයේ දශාවත් එක්ක එකතු කරලා.</p>`;
    for (let k = 0; k <= 100; k++) {
      const dt = new Date(Date.UTC(b.y + k, b.m - 1, b.d, 6, 0));
      h += yearPara(n, b.y + k, Astronomy.MakeTime(dt), k);
    }
    h += `</div>`;

    h += `<div class="rsec rbreak"><h2>9. වැදගත් සටහන</h2><p>මේ වාර්තාව පරිගණකය මඟින් ගණනය කර, සම්ප්‍රදායික ජ්‍යොතිෂ නීති සහ කලින් ලියූ ඡේද එකතු කර සකස් කළ එකකි. ග්‍රහ පිහිටීම් තාරකා විද්‍යාත්මකව නිවැරදියි. නමුත් ඒවාට දෙන අර්ථකථන සම්ප්‍රදායික විශ්වාස මිසක් විද්‍යාත්මකව ඔප්පු කළ කරුණු නොවේ. සෞඛ්‍යය, මුදල්, විවාහය වැනි වැදගත් තීරණ සඳහා මෙය පමණක් පදනම් කර නොගන්න.</p><p class="rsm">Eranda Salitha · Sri Lanka</p></div>`;
    return h;
  };

  window.openReport = function () {
    const ov = document.getElementById('reportOverlay');
    ov.innerHTML = '<div class="rbar"><button onclick="closeReport()">✕ වසන්න</button><button class="rpdf" onclick="saveReportPdf()">📄 PDF ලෙස සුරකින්න</button></div><div class="rwait">වාර්තාව සකස් කරනවා…</div>';
    ov.style.display = 'block'; document.body.classList.add('rpt');
    setTimeout(() => {
      const html = buildReport();
      ov.innerHTML = '<div class="rbar"><button onclick="closeReport()">✕ වසන්න</button><button class="rpdf" onclick="saveReportPdf()">📄 PDF ලෙස සුරකින්න</button></div><div class="rdoc">' + html + '</div>';
      ov.scrollTop = 0;
    }, 50);
  };
  window.closeReport = function () { const ov = document.getElementById('reportOverlay'); ov.style.display = 'none'; ov.innerHTML = ''; document.body.classList.remove('rpt'); };
  window.saveReportPdf = function () {
    const b = birth(); const name = 'Kendara_' + ((b && b.name) || 'Report').replace(/\s+/g, '_');
    if (window.AndroidBridge && AndroidBridge.printReport) AndroidBridge.printReport(name); else window.print();
  };
})();
