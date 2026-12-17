// Traditional (sampradayika) dasha effects, as commonly described by Sri Lankan astrologers.
(function (root) {
  const P = {
    Sun: {
      theme: 'බලය, තනතුරු, රජයේ කටයුතු, පියා, කීර්තිය',
      good: 'රැකියාවේ උසස්වීම්, නායකත්වය ලැබීම, රජයෙන් හෝ ලොක්කන්ගෙන් ලැබෙන ප්‍රතිලාභ.',
      care: 'උඩඟුකම සහ කේන්තිය; ලොක්කන් හා බලධාරීන් එක්ක ගැටුම්; ඇස් සහ හිසේ අපහසුතා ගැන අවධානයෙන් ඉන්න.',
      remedy: 'ඉරිදා දිනවල සූර්ය පූජා / පහන් පූජා, පියාට සහ වැඩිහිටියන්ට ගරු කිරීම.'
    },
    Moon: {
      theme: 'මනස, මව, ගමන් බිමන්, හැඟීම්, පවුල',
      good: 'මානසික සතුට, පවුලේ සාමය, ගමන් බිමන්, මහජනයා එක්ක කරන වැඩ වලින් සාර්ථකත්වය.',
      care: 'මනසේ නොසන්සුන්කම, අනවශ්‍ය කනස්සල්ල, වේගයෙන් වෙනස් වෙන මනෝභාව; සෙම්ප්‍රතිශ්‍යා වැනි අපහසුතා.',
      remedy: 'සඳුදා දිනවල කිරි දානය / සිල් සමාදන් වීම, මවට සැලකීම, භාවනාව.'
    },
    Mars: {
      theme: 'ශක්තිය, ඉඩකඩම්, වාහන, සහෝදරයන්, ධෛර්යය',
      good: 'ඉඩම් හා දේපළ ලැබීම, තරග හා තරඟකාරී වැඩ වලින් ජය, ධෛර්යයෙන් වැඩ කිරීම.',
      care: 'රණ්ඩු දබර, හදිසි තීරණ, අනතුරු (වාහන, ගිනි, තියුණු ආයුධ); කේන්තිය පාලනය කරගන්න.',
      remedy: 'අඟහරුවාදා කතරගම දෙවියන්ට පූජා, ප්‍රවේශමෙන් වාහන පැදවීම.'
    },
    Mercury: {
      theme: 'අධ්‍යාපනය, වෙළඳාම, සන්නිවේදනය, බුද්ධිය, මිතුරන්',
      good: 'ඉගෙනීම, ව්‍යාපාර, ලිවීම, පරිගණක හා ගණන් හිලව් වැඩ වලින් දියුණුව.',
      care: 'කලබලය, එකවර වැඩ ගොඩක් පටන් ගැනීම, ගිවිසුම් / ලියකියවිලි වල වැරදි; සමේ අපහසුතා.',
      remedy: 'බදාදා විෂ්ණු දෙවියන්ට පූජා, ලියකියවිලි අත්සන් කරන්න කලින් හොඳින් කියවීම.'
    },
    Jupiter: {
      theme: 'ප්‍රඥාව, දරුවන්, ගුරුවරු, ආගම, ධනය',
      good: 'විවාහය, දරු සම්පත්, අධ්‍යාපනය, සමාජයේ ගෞරවය, ආගමික කටයුතු.',
      care: 'අධික විශ්වාසය, අනවශ්‍ය වියදම්, අනුන්ට ඕනෑවට වඩා පොරොන්දු වීම; බර වැඩි වීම.',
      remedy: 'බ්‍රහස්පතින්දා බුද්ධ පූජා / පහන් පූජා, ගුරුවරුන්ට ගරු කිරීම, දානමාන.'
    },
    Venus: {
      theme: 'විවාහය, ආදරය, සුඛෝපභෝගී දේ, වාහන, කලාව',
      good: 'විවාහය හෝ ප්‍රේම සබඳතා, නිවාස / වාහන ලැබීම, කලා හා නිර්මාණ වැඩ වලින් සාර්ථකත්වය.',
      care: 'විනෝදයට අධිකව වියදම් කිරීම, සබඳතා වල ගැටලු, අලසකම.',
      remedy: 'සිකුරාදා පත්තිනි දේවියට පූජා, සුදු මල් පූජා.'
    },
    Saturn: {
      theme: 'මහන්සිය, විනය, ප්‍රමාදයන්, දිගුකාලීන ප්‍රතිඵල',
      good: 'මහන්සියෙන් වැඩ කරන කෙනාට ස්ථිර දියුණුව, දේපළ, දිගු කාලීන සාර්ථකත්වය.',
      care: 'වැඩ ප්‍රමාද වීම, තනිකම, මහන්සිය, අධෛර්යය; ඇඟපත සහ කොන්දේ අමාරු.',
      remedy: 'සෙනසුරාදා තල තෙල් පහන් පූජා, වැඩිහිටියන්ට හා අසරණයන්ට උදව් කිරීම, ඉවසීම.'
    },
    Rahu: {
      theme: 'හදිසි වෙනස්කම්, විදේශ, තාක්ෂණය, අසාමාන්‍ය මාර්ග, ආශාවන්',
      good: 'හදිසි ලාභ, විදේශ රැකියා / ගමන්, තාක්ෂණය හා අලුත් ක්ෂේත්‍ර වල දියුණුව.',
      care: 'වංචා වලට අහු වීම, නරක ඇසුර, ඇබ්බැහි වීම්, අවදානම් ආයෝජන, ව්‍යාකූලත්වය; කෙටි මාර්ග පස්සේ යන්න එපා.',
      remedy: 'රාහු කාලයේ අලුත් වැඩ පටන් නොගැනීම, සෙනසුරාදා පහන් පූජා, දුර්ගා / කාලි දේවියට පූජා.'
    },
    Ketu: {
      theme: 'ආධ්‍යාත්මිකත්වය, වෙන් වීම්, පර්යේෂණ, හදිසි සිදුවීම්',
      good: 'ආගමික / භාවනා දියුණුව, පර්යේෂණ වැඩ, නරක පුරුදු අත්හැරීම.',
      care: 'ව්‍යාකූලත්වය, හදිසි වෙන් වීම් හෝ පාඩු, කුඩා තුවාල; වැදගත් තීරණ හොඳින් හිතලා ගන්න.',
      remedy: 'ගණ දෙවියන්ට පූජා, භාවනාව, සිල් සමාදන් වීම.'
    }
  };

  const HOUSE = ['',
    'තමාගේ ශරීරය, සෞඛ්‍යය, පෞරුෂය', 'පවුල, මුදල්, කථාව', 'ධෛර්යය, සහෝදරයන්, කෙටි ගමන්, උත්සාහය',
    'නිවස, මව, වාහන, ඉඩම්, සිතේ සැනසීම', 'දරුවන්, අධ්‍යාපනය, නිර්මාණශීලීත්වය', 'සතුරන්, ණය, රෝග, තරග',
    'විවාහය, හවුල්කරුවන්, ව්‍යාපාර', 'බාධක, හදිසි සිදුවීම්, ආයුෂ, රහස්', 'වාසනාව, පියා, ආගම, දුර ගමන්',
    'රැකියාව, තනතුර, සමාජ තත්වය', 'ලාභ, ආදායම, මිතුරන්', 'වියදම්, විදේශ, පාඩු, නින්ද'];

  const MALEFIC = { Sun: 1, Mars: 1, Saturn: 1, Rahu: 1, Ketu: 1 };
  const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7 };
  const OWN = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10], Rahu: [], Ketu: [] };

  function judge(body, house, rashi) {
    let s = 0; const why = [];
    const goodH = MALEFIC[body] ? [3, 6, 10, 11] : [1, 4, 5, 7, 9, 10, 11];
    const hardH = MALEFIC[body] ? [8, 12] : [6, 8, 12];
    if (goodH.includes(house)) { s++; why.push(house + ' වැනි භාවය මේ ග්‍රහයාට හොඳ තැනක්'); }
    if (hardH.includes(house)) { s--; why.push(house + ' වැනි භාවය මේ ග්‍රහයාට අමාරු තැනක්'); }
    if (EXALT[body] === rashi) { s++; why.push('උච්ච රාශියේ (ඉතා බලවත්)'); }
    else if ((EXALT[body] + 6) % 12 === rashi) { s--; why.push('නීච රාශියේ (දුර්වල)'); }
    else if (OWN[body].includes(rashi)) { s++; why.push('ස්වක්ෂේත්‍රයේ (තමන්ගේම රාශියේ)'); }
    const verdict = s > 0 ? ['හොඳ කාලයක් කියලා සලකනවා', 'g'] : s < 0 ? ['අමාරු කාලයක් කියලා සලකනවා', 'b'] : ['මිශ්‍ර ඵල කියලා සලකනවා', 'm'];
    return { score: s, why, verdict };
  }

  root.Phala = { P, HOUSE, judge };
})(typeof window !== 'undefined' ? window : globalThis);

// ================= Detailed judgement with optional factors =================
(function (root) {
  const Ph = root.Phala;
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const FR = {
    Sun: { f: ['Moon', 'Mars', 'Jupiter'], e: ['Venus', 'Saturn'] },
    Moon: { f: ['Sun', 'Mercury'], e: [] },
    Mars: { f: ['Sun', 'Moon', 'Jupiter'], e: ['Mercury'] },
    Mercury: { f: ['Sun', 'Venus'], e: ['Moon'] },
    Jupiter: { f: ['Sun', 'Moon', 'Mars'], e: ['Mercury', 'Venus'] },
    Venus: { f: ['Mercury', 'Saturn'], e: ['Sun', 'Moon'] },
    Saturn: { f: ['Mercury', 'Venus'], e: ['Sun', 'Moon', 'Mars'] },
    Rahu: { f: ['Venus', 'Saturn', 'Mercury'], e: ['Sun', 'Moon', 'Mars'] },
    Ketu: { f: ['Venus', 'Saturn', 'Mercury'], e: ['Sun', 'Moon', 'Mars'] }
  };
  const ASPECT = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9] };
  const COMBUST = { Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15 };
  const NAMES = { Sun: 'රවි', Moon: 'චන්ද්‍ර', Mars: 'කුජ', Mercury: 'බුධ', Jupiter: 'ගුරු', Venus: 'සිකුරු', Saturn: 'සෙනසුරු', Rahu: 'රාහු', Ketu: 'කේතු' };
  const ALL = Object.keys(NAMES);

  const FACTORS = [
    ['house', 'ග්‍රහයා ඉන්න භාවය', 'ලග්නයේ සිට කීවෙනි ගෙයිද (සුබ ග්‍රහයන්ට කේන්ද්‍ර/ත්‍රිකෝණ හොඳයි, පාප ග්‍රහයන්ට 3, 6, 10, 11 හොඳයි)'],
    ['dignity', 'උච්ච / නීච / ස්වක්ෂේත්‍ර', 'ග්‍රහයා ඉන්න රාශියේ බලය'],
    ['friend', 'මිත්‍ර / සතුරු රාශිය', 'ග්‍රහයා ඉන්නේ තමන්ගේ මිතුරු ග්‍රහයෙකුගේ රාශියේද සතුරු ග්‍රහයෙකුගේ රාශියේද'],
    ['lord', 'භාවාධිපතිත්වය', 'ග්‍රහයා අයිතිකාරයා වන ගෙවල් (1, 5, 9 හොඳයි; 6, 8, 12 අමාරුයි)'],
    ['aspect', 'දෘෂ්ටි (බැලීම්)', 'වෙනත් ග්‍රහයන් මේ ග්‍රහයා දිහා බලනවද (සුබ ග්‍රහ දෘෂ්ටිය හොඳයි, පාප ග්‍රහ දෘෂ්ටිය අමාරුයි)'],
    ['conj', 'එක්වීම් (යුති)', 'එකම රාශියේ එකට ඉන්න ග්‍රහයන්'],
    ['combust', 'අස්තංගත වීම', 'රවියට ඉතා ළඟින් ඉන්න ග්‍රහයා බලය නැති කරගන්නවා'],
    ['retro', 'වක්‍ර ගතිය', 'වක්‍ර ග්‍රහයාට අමතර බලයක් ඇතැයි සලකනවා'],
    ['navamsa', 'නවාංශය (වර්ගෝත්තම, නවාංශ බලය)', 'නවාංශ කේන්දරයේ ග්‍රහයාගේ තත්වය'],
    ['moonphase', 'චන්ද්‍ර පක්ෂ බලය', 'පුර පක්ෂයේ චන්ද්‍රයා සුබයි, අව පක්ෂයේ චන්ද්‍රයා දුර්වලයි'],
    ['antar', 'මහා / අන්තර් දශා සම්බන්ධය', 'අන්තර් දශා අධිපති, මහා දශා අධිපතිගේ සිට 6, 8, 12 වැන්නේ නම් අමාරුයි']
  ];
  const DEFAULTS = Object.fromEntries(FACTORS.map(f => [f[0], true]));

  function moonBenefic(n) { return ((n.pos.Moon.lon - n.pos.Sun.lon + 360) % 360) < 180; }
  function isBenefic(n, b) { return b === 'Jupiter' || b === 'Venus' || b === 'Mercury' || (b === 'Moon' && moonBenefic(n)); }
  const MALEFIC_STRUCT = { Sun: 1, Mars: 1, Saturn: 1, Rahu: 1, Ketu: 1 };

  // n = natal object; opts = settings; maha = maha lord when judging an antar
  function judgeFull(n, body, opts, maha) {
    opts = Object.assign({}, DEFAULTS, opts || {});
    const p = n.pos[body], r = p.rashi, house = (r - n.lagnaRashi + 12) % 12 + 1;
    const items = []; const add = (on, v, t) => { if (on && v) items.push([v, t]); };

    if (opts.house) {
      const goodH = MALEFIC_STRUCT[body] ? [3, 6, 10, 11] : [1, 4, 5, 7, 9, 10, 11];
      const hardH = MALEFIC_STRUCT[body] ? [8, 12] : [6, 8, 12];
      if (goodH.includes(house)) add(1, 2, house + ' වැනි භාවය මේ ග්‍රහයාට හොඳ තැනක්');
      if (hardH.includes(house)) add(1, -2, house + ' වැනි භාවය මේ ග්‍රහයාට අමාරු තැනක්');
    }
    const ex = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7 }[body];
    const own = { Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5], Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10], Rahu: [], Ketu: [] }[body];
    let dignityHit = false;
    if (opts.dignity) {
      if (ex === r) { add(1, 2, 'උච්ච රාශියේ (ඉතා බලවත්)'); dignityHit = true; }
      else if ((ex + 6) % 12 === r) { add(1, -2, 'නීච රාශියේ (දුර්වල)'); dignityHit = true; }
      else if (own.includes(r)) { add(1, 1.5, 'ස්වක්ෂේත්‍රයේ (තමන්ගේම රාශියේ)'); dignityHit = true; }
    }
    if (opts.friend && !dignityHit) {
      const L = LORD[r];
      if (FR[body].f.includes(L)) add(1, 0.5, 'මිත්‍ර රාශියේ (' + NAMES[L] + 'ගේ රාශිය)');
      else if (FR[body].e.includes(L)) add(1, -0.5, 'සතුරු රාශියේ (' + NAMES[L] + 'ගේ රාශිය)');
    }
    if (opts.lord && body !== 'Rahu' && body !== 'Ketu') {
      const owned = LORD.map((l, i) => l === body ? (i - n.lagnaRashi + 12) % 12 + 1 : 0).filter(x => x);
      const tri = owned.filter(h => [1, 5, 9].includes(h)), dus = owned.filter(h => [6, 8, 12].includes(h));
      if (tri.length) add(1, 1, 'ත්‍රිකෝණ භාව (' + tri.join(', ') + ') වල අධිපති');
      else if (dus.length) add(1, -1, 'දුෂ්ථාන භාව (' + dus.join(', ') + ') වල අධිපති');
    }
    if (opts.aspect) {
      for (const o of ALL) {
        if (o === body) continue;
        const d = (r - n.pos[o].rashi + 12) % 12 + 1;
        const asp = ASPECT[o] || [7];
        if (d !== 1 && asp.includes(d)) {
          if (isBenefic(n, o)) add(1, 0.5, NAMES[o] + ' ගේ සුබ දෘෂ්ටිය');
          else add(1, -0.5, NAMES[o] + ' ගේ පාප දෘෂ්ටිය');
        }
      }
    }
    if (opts.conj) {
      for (const o of ALL) {
        if (o === body || n.pos[o].rashi !== r) continue;
        if ((body === 'Rahu' && o === 'Ketu') || (body === 'Ketu' && o === 'Rahu')) continue;
        if (isBenefic(n, o)) add(1, 0.5, NAMES[o] + ' එක්ක එක්වී (සුබ)');
        else if (o !== 'Sun' || !opts.combust) add(1, -0.5, NAMES[o] + ' එක්ක එක්වී (පාප)');
      }
    }
    if (opts.combust && COMBUST[body]) {
      const sep = Math.abs(((p.lon - n.pos.Sun.lon + 540) % 360) - 180);
      if (sep < COMBUST[body]) add(1, -1, 'අස්තංගතයි (රවියට අංශක ' + sep.toFixed(0) + ' ක් ළඟින්)');
    }
    if (opts.retro && p.retro) add(1, 0.5, 'වක්‍ර ගතියෙන් (අමතර බලය)');
    if (opts.navamsa) {
      const nv = Math.floor(p.lon * 9 / 30) % 12;
      if (nv === r) add(1, 1, 'වර්ගෝත්තමයි (රාශියත් නවාංශයත් එකයි)');
      else if (ex === nv) add(1, 0.5, 'නවාංශයේ උච්චයි');
      else if ((ex + 6) % 12 === nv) add(1, -0.5, 'නවාංශයේ නීචයි');
    }
    if (opts.moonphase && body === 'Moon') {
      if (moonBenefic(n)) add(1, 0.5, 'පුර පක්ෂයේ උපත (චන්ද්‍රයා බලවත්)'); else add(1, -0.5, 'අව පක්ෂයේ උපත (චන්ද්‍රයා දුර්වල)');
    }
    if (opts.antar && maha && maha !== body) {
      const d = (r - n.pos[maha].rashi + 12) % 12 + 1;
      if ([6, 8, 12].includes(d)) add(1, -1, 'මහා දශා අධිපති ' + NAMES[maha] + 'ගේ සිට ' + d + ' වැන්නේ (අමාරු සම්බන්ධයක්)');
      else if ([1, 4, 5, 7, 9, 10, 11].includes(d)) add(1, 0.5, 'මහා දශා අධිපති ' + NAMES[maha] + 'ගේ සිට ' + d + ' වැන්නේ (හොඳ සම්බන්ධයක්)');
    }
    const score = items.reduce((s, x) => s + x[0], 0);
    const verdict = score >= 1.5 ? ['හොඳ කාලයක් කියලා සලකනවා', 'g'] : score <= -1.5 ? ['අමාරු කාලයක් කියලා සලකනවා', 'b'] : ['මිශ්‍ර ඵල කියලා සලකනවා', 'm'];
    return { house, score, items, verdict };
  }

  Object.assign(Ph, { FACTORS, DEFAULTS, judgeFull });
})(typeof window !== 'undefined' ? window : globalThis);
