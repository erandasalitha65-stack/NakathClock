// Birth panchanga and nakshatra attributes (gana, yoni, nadi, rajju, varna, bhuta), badhaka / maraka
(function () {
  const GANA = ['දේව', 'මනුෂ්‍ය', 'රාක්ෂස'];
  const GANA_OF = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
  const YONI = ['අශ්ව', 'ඇත්', 'එළු', 'සර්ප', 'සර්ප', 'බල්ලා', 'පූසා', 'එළු', 'පූසා', 'මීයා', 'මීයා', 'ගව', 'මීගව', 'කොටියා', 'මීගව', 'කොටියා', 'මුවා', 'මුවා', 'බල්ලා', 'වඳුරා', 'මුගටියා', 'වඳුරා', 'සිංහ', 'අශ්ව', 'සිංහ', 'ගව', 'ඇත්'];
  const NADI = ['ආදි', 'මධ්‍ය', 'අන්ත්‍ය'];
  const NADI_OF = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
  const RAJJU = ['පාද', 'කටි (ඉඟ)', 'නාභි', 'කණ්ඨ', 'ශිරස්'];
  const RAJJU_OF = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0];
  const VARNA = ['ක්ෂත්‍රිය', 'වෛශ්‍ය', 'ශුද්‍ර', 'බ්‍රාහ්මණ', 'ක්ෂත්‍රිය', 'වෛශ්‍ය', 'ශුද්‍ර', 'බ්‍රාහ්මණ', 'ක්ෂත්‍රිය', 'වෛශ්‍ය', 'ශුද්‍ර', 'බ්‍රාහ්මණ'];
  const BHUTA = ['පෘථිවි', 'ආපෝ', 'තේජෝ', 'වායෝ', 'ආකාශ'];
  const bhutaOf = k => k < 5 ? 0 : k < 11 ? 1 : k < 16 ? 2 : k < 21 ? 3 : 4;
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const DLORD = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

  window.janmaInfo = function (n, b) {
    const SL = J.SL, G = SL.graha, pl = PLACES[b.place];
    const t = Astronomy.MakeTime(n.utc);
    const sun = J.sid('Sun', t), moon = J.sid('Moon', t), el = ((moon - sun) % 360 + 360) % 360;
    const ti = Math.floor(el / 12), yg = Math.floor(((sun + moon) % 360) / (360 / 27)), kr = Math.floor(el / 6);
    // Sri Lankan day runs sunrise to sunrise
    const p = J.panchanga(b.y, b.m, b.d, pl[1], pl[2]);
    let wd = new Date(Date.UTC(b.y, b.m - 1, b.d)).getUTCDay();
    if (p.sunrise && n.utc < p.sunrise) wd = (wd + 6) % 7;
    const nk = n.pos.Moon.nak, mr = n.pos.Moon.rashi, L = n.lagnaRashi;
    const nav = Math.floor(n.lagna * 9 / 30) % 12, moonNav = Math.floor(moon * 9 / 30) % 12;
    const mode = L % 3; // 0 movable, 1 fixed, 2 dual
    const badhaka = LORD[(L + (mode === 0 ? 10 : mode === 1 ? 8 : 6)) % 12];
    const marakas = [...new Set([LORD[(L + 1) % 12], LORD[(L + 6) % 12]])];
    const drek22 = LORD[((L + 7) % 12 + Math.floor((n.lagna % 30) / 10) * 4) % 12];
    const nav64 = LORD[(moonNav + 3) % 12];
    const tithiName = ti === 14 ? 'පසළොස්වක (පොහොය)' : ti === 29 ? 'අමාවක' : SL.tithi[ti % 15];
    const kName = kr === 0 ? 'කිංස්තුඝ්න' : kr === 57 ? 'ශකුනි' : kr === 58 ? 'චතුෂ්පාද' : kr === 59 ? 'නාග' : SL.karanaMove[(kr - 1) % 7];
    return {
      panch: [
        ['උපන් දිනය (සතියේ)', SL.day[wd]],
        ['තිථිය', (ti < 15 ? 'පුර ' : 'අව ') + tithiName],
        ['නැකත', `${SL.nak[nk]}, පාදය ${Math.floor((moon % (360 / 27)) / (360 / 108)) + 1}`],
        ['නැකත් අධිපති', G[DLORD[nk % 9]]],
        ['යෝගය', SL.yoga[yg]],
        ['කරණය', kName],
        ['හිරු උදාව / බැසීම', `${hm(p.sunrise)} / ${hm(p.sunset)}`],
        ['අයනාංශය', `${dms(J.ayanamsa(t))}`]
      ],
      attrs: [
        ['ලග්නය / ලග්නාධිපති', `${SL.rashi[L]} / ${G[LORD[L]]}`],
        ['නවාංශ ලග්නය / අධිපති', `${SL.rashi[nav]} / ${G[LORD[nav]]}`],
        ['ගණය', GANA[GANA_OF[nk]]],
        ['යෝනිය', YONI[nk]],
        ['නාඩිය', NADI[NADI_OF[nk]]],
        ['රජ්ජුව', RAJJU[RAJJU_OF[nk]]],
        ['වර්ණය', VARNA[mr]],
        ['භූතය', BHUTA[bhutaOf(nk)]],
        ['බාධක ග්‍රහයා', G[badhaka]],
        ['මාරක ග්‍රහයන්', marakas.map(x => G[x]).join(' / ')],
        ['22 ද්‍රේෂ්කාණාධිපති', G[drek22]],
        ['64 නවාංශකාධිපති', G[nav64]]
      ]
    };
  };
  window.janmaTable = function (n, b, cls) {
    const j = janmaInfo(n, b);
    const rows = a => a.map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td></tr>`).join('');
    return `<h3>ජන්ම පංචාංගය</h3><table class="${cls}">${rows(j.panch)}</table><h3>ලක්ෂණ (පොරොන්දම් සඳහා)</h3><table class="${cls}">${rows(j.attrs)}</table>`;
  };
})();
