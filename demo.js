/* Eigyo Calendar Pro — Flagship Interactive Product Experience (100% browser-only, zero external requests) */
(function () {
  'use strict';

  /* =========================================================================
   * 1. JAPANESE HOLIDAY LAW ENGINE (2000–2099, verified against Cabinet Office)
   * ========================================================================= */
  var HOLIDAY_LABELS = {
    new_years_day: '元日',
    coming_of_age_day: '成人の日',
    national_foundation_day: '建国記念の日',
    emperors_birthday: '天皇誕生日',
    vernal_equinox_day: '春分の日',
    showa_day: '昭和の日',
    constitution_day: '憲法記念日',
    greenery_day: 'みどりの日',
    childrens_day: 'こどもの日',
    marine_day: '海の日',
    mountain_day: '山の日',
    respect_for_the_aged_day: '敬老の日',
    autumnal_equinox_day: '秋分の日',
    health_and_sports_day: '体育の日',
    sports_day: 'スポーツの日',
    culture_day: '文化の日',
    labor_thanksgiving_day: '勤労感謝の日',
    enthronement_day: '休日',
    enthronement_ceremony_day: '休日',
    citizens_holiday: '国民の休日',
    substitute_holiday: '振替休日'
  };

  var holidayCache = {};
  var DOW_JA = ['日', '月', '火', '水', '木', '金', '土'];

  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function ymd(y, m, d) { return y + '-' + pad2(m) + '-' + pad2(d); }
  function parseYmd(s) { var p = s.split('-'); return { y: +p[0], m: +p[1], d: +p[2] }; }
  function shiftYmd(s, delta) {
    var p = parseYmd(s);
    var dt = new Date(Date.UTC(p.y, p.m - 1, p.d + delta));
    return ymd(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }
  function weekdayOf(s) {
    var p = parseYmd(s);
    return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
  }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function nthMonday(y, m, nth) {
    var first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    return 1 + ((8 - first) % 7) + 7 * (nth - 1);
  }
  function vernalEquinox(y) { return Math.floor(20.8431 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4)); }
  function autumnalEquinox(y) { return Math.floor(23.2488 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4)); }

  function holidaysForYear(year) {
    if (year < 2000 || year > 2099) return {};
    if (holidayCache[year]) return holidayCache[year];
    var days = {};
    function add(m, d, k) { days[ymd(year, m, d)] = k; }

    add(1, 1, 'new_years_day');
    add(1, nthMonday(year, 1, 2), 'coming_of_age_day');
    add(2, 11, 'national_foundation_day');
    if (year >= 2020) add(2, 23, 'emperors_birthday');
    add(3, vernalEquinox(year), 'vernal_equinox_day');
    if (year >= 2007) { add(4, 29, 'showa_day'); add(5, 4, 'greenery_day'); }
    else { add(4, 29, 'greenery_day'); }
    add(5, 3, 'constitution_day');
    add(5, 5, 'childrens_day');

    if (year === 2020) add(7, 23, 'marine_day');
    else if (year === 2021) add(7, 22, 'marine_day');
    else if (year >= 2003) add(7, nthMonday(year, 7, 3), 'marine_day');
    else add(7, 20, 'marine_day');

    if (year === 2020) add(8, 10, 'mountain_day');
    else if (year === 2021) add(8, 8, 'mountain_day');
    else if (year >= 2016) add(8, 11, 'mountain_day');

    if (year >= 2003) add(9, nthMonday(year, 9, 3), 'respect_for_the_aged_day');
    else add(9, 15, 'respect_for_the_aged_day');
    add(9, autumnalEquinox(year), 'autumnal_equinox_day');

    if (year === 2020) add(7, 24, 'sports_day');
    else if (year === 2021) add(7, 23, 'sports_day');
    else if (year >= 2020) add(10, nthMonday(year, 10, 2), 'sports_day');
    else add(10, nthMonday(year, 10, 2), 'health_and_sports_day');

    add(11, 3, 'culture_day');
    add(11, 23, 'labor_thanksgiving_day');
    if (year <= 2018) add(12, 23, 'emperors_birthday');
    if (year === 2019) { add(5, 1, 'enthronement_day'); add(10, 22, 'enthronement_ceremony_day'); }

    var keys = Object.keys(days).sort();
    var citizens = {};
    for (var i = 0; i < keys.length; i++) {
      var n1 = shiftYmd(keys[i], 1), n2 = shiftYmd(keys[i], 2);
      if (!days[n1] && days[n2] && weekdayOf(n1) !== 0) citizens[n1] = 'citizens_holiday';
    }
    for (var ck in citizens) days[ck] = citizens[ck];

    keys = Object.keys(days).sort();
    var subs = {};
    for (var j = 0; j < keys.length; j++) {
      if (weekdayOf(keys[j]) !== 0) continue;
      var nx = shiftYmd(keys[j], 1);
      if (year < 2007) { if (!days[nx]) subs[nx] = 'substitute_holiday'; continue; }
      while (days[nx] || subs[nx]) nx = shiftYmd(nx, 1);
      subs[nx] = 'substitute_holiday';
    }
    for (var sk in subs) days[sk] = subs[sk];

    holidayCache[year] = days;
    return days;
  }

  function holidayLabel(dateStr) {
    var k = holidaysForYear(+dateStr.slice(0, 4))[dateStr];
    return k ? (HOLIDAY_LABELS[k] || '祝日') : null;
  }

  /* =========================================================================
   * 2. ISO/IEC 18004 QR CODE ENCODER (Byte mode, EC Level M, Versions 1–8)
   * ========================================================================= */
  var QR = (function () {
    var SPECS = [
      null,
      [1, 26, 10, 1, 16, 0, 0, []],
      [2, 44, 16, 1, 28, 0, 0, [6, 18]],
      [3, 70, 26, 1, 44, 0, 0, [6, 22]],
      [4, 100, 18, 2, 32, 0, 0, [6, 26]],
      [5, 134, 24, 2, 43, 0, 0, [6, 30]],
      [6, 172, 16, 4, 27, 0, 0, [6, 34]],
      [7, 196, 18, 4, 31, 0, 0, [6, 22, 38]],
      [8, 242, 22, 2, 38, 2, 39, [6, 24, 42]]
    ];
    var GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
    (function () {
      var x = 1;
      for (var i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
      for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
    })();
    function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]; }
    function rsGen(deg) {
      var poly = [1];
      for (var i = 0; i < deg; i++) {
        var next = new Array(poly.length + 1).fill(0);
        for (var j = 0; j < poly.length; j++) { next[j] ^= poly[j]; next[j + 1] ^= gfMul(poly[j], GF_EXP[i]); }
        poly = next;
      }
      return poly;
    }
    function rsEncode(data, ecLen) {
      var gen = rsGen(ecLen), out = data.slice();
      for (var z = 0; z < ecLen; z++) out.push(0);
      for (var i = 0; i < data.length; i++) {
        var coef = out[i];
        if (coef !== 0) for (var j = 0; j < gen.length; j++) out[i + j] ^= gfMul(gen[j], coef);
      }
      return out.slice(data.length);
    }
    function utf8Bytes(str) {
      if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(str));
      var out = [];
      for (var i = 0; i < str.length; i++) {
        var c = str.charCodeAt(i);
        if (c < 0x80) out.push(c);
        else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
        else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
      return out;
    }
    function formatBits(mask) {
      var data = mask, rem = data << 10;
      for (var i = 4; i >= 0; i--) if (rem & (1 << (i + 10))) rem ^= 0x537 << i;
      return ((data << 10) | rem) ^ 0x5412;
    }
    function versionBits(ver) {
      var rem = ver << 12;
      for (var i = 5; i >= 0; i--) if (rem & (1 << (i + 12))) rem ^= 0x1f25 << i;
      return (ver << 12) | rem;
    }
    function encode(text) {
      var bytes = utf8Bytes(String(text || '').trim());
      if (!bytes.length) return null;
      var ver = 0;
      for (var v = 1; v < SPECS.length; v++) {
        if (bytes.length + 2 <= SPECS[v][3] * SPECS[v][4] + SPECS[v][5] * SPECS[v][6]) { ver = v; break; }
      }
      if (!ver) return null;
      var sp = SPECS[ver], dataCap = sp[3] * sp[4] + sp[5] * sp[6], bits = [];
      function pushBits(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); }
      pushBits(0x4, 4); pushBits(bytes.length, 8);
      for (var b = 0; b < bytes.length; b++) pushBits(bytes[b], 8);
      for (var t = 0; t < 4 && bits.length < dataCap * 8; t++) bits.push(0);
      while (bits.length % 8 !== 0) bits.push(0);
      var codewords = [];
      for (var k = 0; k < bits.length; k += 8) {
        var cw = 0; for (var bit = 0; bit < 8; bit++) cw = (cw << 1) | bits[k + bit];
        codewords.push(cw);
      }
      var padBytes = [0xec, 0x11], pi = 0;
      while (codewords.length < dataCap) codewords.push(padBytes[pi++ & 1]);

      var blocks = [], ecs = [], offset = 0;
      for (var g1 = 0; g1 < sp[3]; g1++) { var d1 = codewords.slice(offset, offset + sp[4]); offset += sp[4]; blocks.push(d1); ecs.push(rsEncode(d1, sp[2])); }
      for (var g2 = 0; g2 < sp[5]; g2++) { var d2 = codewords.slice(offset, offset + sp[6]); offset += sp[6]; blocks.push(d2); ecs.push(rsEncode(d2, sp[2])); }
      var finalBytes = [], maxD = Math.max(sp[4], sp[6]);
      for (var di = 0; di < maxD; di++) for (var bi = 0; bi < blocks.length; bi++) if (di < blocks[bi].length) finalBytes.push(blocks[bi][di]);
      for (var ei = 0; ei < sp[2]; ei++) for (var bi2 = 0; bi2 < ecs.length; bi2++) finalBytes.push(ecs[bi2][ei]);

      var size = ver * 4 + 17, mat = [], isFunc = [];
      for (var r = 0; r < size; r++) { mat.push(new Uint8Array(size)); isFunc.push(new Uint8Array(size)); }
      function setFunc(rr, cc, val) { if (rr >= 0 && cc >= 0 && rr < size && cc < size) { mat[rr][cc] = val ? 1 : 0; isFunc[rr][cc] = 1; } }
      function drawFinder(tr, tc) {
        for (var dr = -1; dr <= 7; dr++) for (var dc = -1; dc <= 7; dc++) {
          var inB = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          setFunc(tr + dr, tc + dc, inB && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)));
        }
      }
      drawFinder(0, 0); drawFinder(0, size - 7); drawFinder(size - 7, 0);
      for (var i3 = 8; i3 < size - 8; i3++) { setFunc(6, i3, (i3 & 1) === 0); setFunc(i3, 6, (i3 & 1) === 0); }
      var ac = sp[7];
      for (var a1 = 0; a1 < ac.length; a1++) for (var a2 = 0; a2 < ac.length; a2++) {
        var ar = ac[a1], aco = ac[a2];
        if (isFunc[ar][aco]) continue;
        for (var dr2 = -2; dr2 <= 2; dr2++) for (var dc2 = -2; dc2 <= 2; dc2++) setFunc(ar + dr2, aco + dc2, Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1);
      }
      setFunc(size - 8, 8, 1);
      for (var fi = 0; fi < 9; fi++) { if (!isFunc[8][fi]) setFunc(8, fi, 0); if (!isFunc[fi][8]) setFunc(fi, 8, 0); }
      for (var fi2 = 0; fi2 < 8; fi2++) { setFunc(8, size - 1 - fi2, 0); setFunc(size - 1 - fi2, 8, 0); }
      if (ver >= 7) {
        var vb = versionBits(ver);
        for (var vi = 0; vi < 18; vi++) { var bitv = (vb >> vi) & 1, vr = Math.floor(vi / 3), vc = size - 11 + (vi % 3); setFunc(vr, vc, bitv); setFunc(vc, vr, bitv); }
      }
      var bitIdx = 0, totalBits = finalBytes.length * 8, upward = true;
      for (var col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (var step = 0; step < size; step++) {
          var row = upward ? (size - 1 - step) : step;
          for (var dc3 = 0; dc3 < 2; dc3++) {
            var cc = col - dc3;
            if (!isFunc[row][cc]) {
              mat[row][cc] = bitIdx < totalBits ? ((finalBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) : 0;
              bitIdx++;
            }
          }
        }
        upward = !upward;
      }
      var maskFns = [
        function (r, c) { return (r + c) % 2 === 0; },
        function (r) { return r % 2 === 0; },
        function (r, c) { return c % 3 === 0; },
        function (r, c) { return (r + c) % 3 === 0; },
        function (r, c) { return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; },
        function (r, c) { return ((r * c) % 2) + ((r * c) % 3) === 0; },
        function (r, c) { return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; },
        function (r, c) { return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; }
      ];
      var bestPen = 1e9, bestMat = null;
      for (var mk = 0; mk < 8; mk++) {
        var copy = mat.map(function (rowArr) { return rowArr.slice(); });
        for (var rr = 0; rr < size; rr++) for (var cc2 = 0; cc2 < size; cc2++) if (!isFunc[rr][cc2] && maskFns[mk](rr, cc2)) copy[rr][cc2] ^= 1;
        var fb = formatBits(mk);
        for (var k2 = 0; k2 < 15; k2++) {
          var bit2 = (fb >> k2) & 1;
          if (k2 < 6) copy[k2][8] = bit2; else if (k2 === 6) copy[7][8] = bit2; else if (k2 === 7) copy[8][8] = bit2; else if (k2 === 8) copy[8][7] = bit2; else copy[8][14 - k2] = bit2;
          if (k2 < 8) copy[8][size - 1 - k2] = bit2; else copy[size - 15 + k2][8] = bit2;
        }
        var pen = 0, darkCount = 0;
        for (var pr = 0; pr < size; pr++) {
          var runR = 1, runC = 1;
          for (var pc = 0; pc < size; pc++) {
            if (copy[pr][pc]) darkCount++;
            if (pc > 0) {
              if (copy[pr][pc] === copy[pr][pc - 1]) { runR++; if (runR === 5) pen += 3; else if (runR > 5) pen += 1; } else runR = 1;
              if (copy[pc][pr] === copy[pc - 1][pr]) { runC++; if (runC === 5) pen += 3; else if (runC > 5) pen += 1; } else runC = 1;
            }
            if (pr < size - 1 && pc < size - 1) {
              var s2 = copy[pr][pc] + copy[pr][pc + 1] + copy[pr + 1][pc] + copy[pr + 1][pc + 1];
              if (s2 === 0 || s2 === 4) pen += 3;
            }
          }
        }
        pen += Math.floor(Math.abs(Math.round((darkCount * 100) / (size * size)) - 50) / 5) * 10;
        if (pen < bestPen) { bestPen = pen; bestMat = copy; }
      }
      return { size: size, modules: bestMat };
    }
    return { encode: encode };
  })();

  /* =========================================================================
   * 3. REAL CLIENT-SIDE A4 PDF BINARY GENERATOR (%PDF-1.4, zero external libs)
   * ========================================================================= */
  function buildPdfFromCanvas(canvas, landscape) {
    var dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    var binStr = atob(dataUrl.split(',')[1]);
    var imgBytes = new Uint8Array(binStr.length);
    for (var i = 0; i < binStr.length; i++) imgBytes[i] = binStr.charCodeAt(i);

    var pw = landscape ? 841.89 : 595.28;
    var ph = landscape ? 595.28 : 841.89;
    var cw = canvas.width, ch = canvas.height;
    var enc = new TextEncoder();
    var parts = [];
    var offsets = [0];
    var len = 0;

    function pushStr(s) { var u = enc.encode(s); parts.push(u); len += u.length; }
    function pushBin(u) { parts.push(u); len += u.length; }
    function startObj(n) { offsets[n] = len; pushStr(n + ' 0 obj\n'); }

    pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    startObj(1); pushStr('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    startObj(2); pushStr('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
    startObj(3); pushStr('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n');
    startObj(4);
    pushStr('<< /Type /XObject /Subtype /Image /Width ' + cw + ' /Height ' + ch + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + imgBytes.length + ' >>\nstream\n');
    pushBin(imgBytes);
    pushStr('\nendstream\nendobj\n');

    var content = 'q\n' + pw.toFixed(2) + ' 0 0 ' + ph.toFixed(2) + ' 0 0 cm\n/Im0 Do\nQ\n';
    startObj(5);
    pushStr('<< /Length ' + content.length + ' >>\nstream\n' + content + 'endstream\nendobj\n');

    var xrefPos = len;
    pushStr('xref\n0 6\n0000000000 65535 f \n');
    for (var n = 1; n <= 5; n++) {
      var off = String(offsets[n]);
      while (off.length < 10) off = '0' + off;
      pushStr(off + ' 00000 n \n');
    }
    pushStr('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF');

    var out = new Uint8Array(len);
    var pos = 0;
    for (var p = 0; p < parts.length; p++) { out.set(parts[p], pos); pos += parts[p].length; }
    return new Blob([out], { type: 'application/pdf' });
  }

  /* =========================================================================
   * 4. SIX FICTIONAL JAPANESE SHOP PRESETS (100% .example fictional data)
   * ========================================================================= */
  var PRESETS = {
    salon: {
      id: 'salon', tabLabel: '美容室', handle: 'salon_midori_sample',
      shopName: 'サンプル美容室 ミドリ', schemaType: 'HairSalon',
      address: '架空県見本市中央 1-2-3', tel: '000-0000-0001',
      url: 'https://salon-midori.example/reserve', qrCaption: '24時間ネット予約',
      note: 'ご予約はプロフィールURLまたはお電話から承ります。',
      closedDow: [1], nthClosed: [{ dow: 2, nth: 3 }], holidaysClosed: false,
      types: {
        reserve: { label: '予約のみ', badge: '予約', color: '#1d4ed8', bg: '#e8f1fe', dows: [2], hours: '10:00〜18:00' },
        short:   { label: '短縮営業', badge: '短縮', color: '#9a3412', bg: '#fef3c7', dows: [], dates: ['2026-12-24', '2026-12-29'], hours: '10:00〜16:00' }
      },
      longBreaks: [
        { name: '年末年始休業', start: '12-30', end: '01-04', repeat: true },
        { name: '夏季休業', start: '08-13', end: '08-16', repeat: true }
      ],
      hours: {
        0: [{ open: '09:30', close: '18:00', lo: '17:00' }], 1: [],
        2: [{ open: '10:00', close: '18:00', lo: '17:00' }],
        3: [{ open: '10:00', close: '19:30', lo: '18:30' }],
        4: [{ open: '10:00', close: '19:30', lo: '18:30' }],
        5: [{ open: '10:00', close: '20:00', lo: '19:00' }],
        6: [{ open: '09:30', close: '19:00', lo: '18:00' }]
      },
      hoursSummary: '水〜金 10:00〜19:30（金は20:00） / 土日 9:30〜18:00',
      theme: 'chalk', accent: '#2f6f4e', emblem: 'scissors'
    },
    clinic: {
      id: 'clinic', tabLabel: '整骨院・医院', handle: 'midori_seikotsu_sample',
      shopName: 'みどり整骨院（見本）', schemaType: 'MedicalClinic',
      address: '架空県見本市南町 2-4-8', tel: '000-0000-0002',
      url: 'https://clinic-sample.example/booking', qrCaption: '初診・再診のご予約',
      note: '木曜・土曜は午前のみの受付です。急患はお電話ください。',
      closedDow: [0], nthClosed: [], holidaysClosed: true,
      types: {
        morning: { label: '午前のみ', badge: '午前', color: '#0369a1', bg: '#e0f2fe', dows: [4, 6], hours: '9:00〜13:00' }
      },
      longBreaks: [
        { name: '年末年始休業', start: '12-30', end: '01-03', repeat: true },
        { name: 'お盆休み', start: '08-13', end: '08-15', repeat: true }
      ],
      hours: {
        0: [],
        1: [{ open: '09:00', close: '12:30' }, { open: '15:00', close: '20:00', lo: '19:30' }],
        2: [{ open: '09:00', close: '12:30' }, { open: '15:00', close: '20:00', lo: '19:30' }],
        3: [{ open: '09:00', close: '12:30' }, { open: '15:00', close: '20:00', lo: '19:30' }],
        4: [{ open: '09:00', close: '13:00' }],
        5: [{ open: '09:00', close: '12:30' }, { open: '15:00', close: '20:00', lo: '19:30' }],
        6: [{ open: '09:00', close: '13:00' }]
      },
      hoursSummary: '月火水金 9:00〜12:30 / 15:00〜20:00（最終受付 19:30）・木土 9:00〜13:00',
      theme: 'simple', accent: '#1a5f7a', emblem: 'cross'
    },
    cafe: {
      id: 'cafe', tabLabel: 'カフェ・居酒屋', handle: 'cafe_yoake_sample',
      shopName: '喫茶＆バー よあけ（見本）', schemaType: 'CafeOrCoffeeShop',
      address: '架空県見本市東通 3-1-5', tel: '000-0000-0003',
      url: 'https://cafe-yoake.example/menu', qrCaption: '季節メニュー・席予約',
      note: '金土は深夜2:00まで営業。貸切日はSNSでお知らせします。',
      closedDow: [2], nthClosed: [], holidaysClosed: false,
      types: {
        night: { label: '深夜営業', badge: '深夜', color: '#6d28d9', bg: '#f3e8ff', dows: [5, 6], hours: '18:00〜翌2:00' }
      },
      longBreaks: [{ name: '年末年始休業', start: '12-31', end: '01-03', repeat: true }],
      hours: {
        0: [{ open: '11:30', close: '21:00', lo: '20:30' }],
        1: [{ open: '11:30', close: '22:00', lo: '21:30' }], 2: [],
        3: [{ open: '11:30', close: '22:00', lo: '21:30' }],
        4: [{ open: '11:30', close: '22:00', lo: '21:30' }],
        5: [{ open: '18:00', close: '02:00', lo: '01:30' }],
        6: [{ open: '18:00', close: '02:00', lo: '01:30' }]
      },
      hoursSummary: '月水木日 11:30〜22:00 / 金土 18:00〜翌2:00（L.O. 1:30）',
      theme: 'chalk', accent: '#d97706', emblem: 'cup'
    },
    bakery: {
      id: 'bakery', tabLabel: 'パン屋・小売', handle: 'komugi_bakery_sample',
      shopName: 'こむぎベーカリー（見本）', schemaType: 'Bakery',
      address: '架空県見本市西町 4-7-2', tel: '000-0000-0004',
      url: 'https://komugi-bakery.example', qrCaption: '取り置き・最新情報',
      note: '売り切れ次第終了となります。お取り置きはお電話でどうぞ。',
      closedDow: [1], nthClosed: [{ dow: 3, nth: 1 }], holidaysClosed: false,
      types: {
        short: { label: '短縮営業', badge: '短縮', color: '#b45309', bg: '#ffedd5', dows: [0], hours: '7:00〜15:00' }
      },
      longBreaks: [{ name: '年末年始休業', start: '12-31', end: '01-04', repeat: true }],
      hours: {
        0: [{ open: '07:00', close: '15:00' }], 1: [],
        2: [{ open: '07:00', close: '18:00' }], 3: [{ open: '07:00', close: '18:00' }],
        4: [{ open: '07:00', close: '18:00' }], 5: [{ open: '07:00', close: '18:00' }],
        6: [{ open: '07:00', close: '18:00' }]
      },
      hoursSummary: '火〜土 7:00〜18:00 / 日 7:00〜15:00',
      theme: 'natural', accent: '#9a5b13', emblem: 'bread'
    },
    office: {
      id: 'office', tabLabel: '士業・事務所', handle: 'aoba_office_sample',
      shopName: 'あおば会計事務所（見本）', schemaType: 'AccountingService',
      address: '架空県見本市本町 5-1-9', tel: '000-0000-0005',
      url: 'https://aoba-office.example/contact', qrCaption: '無料相談のご予約',
      note: '土日祝のご面談は事前予約制で承っております。',
      closedDow: [0, 6], nthClosed: [], holidaysClosed: true,
      types: {
        reserve: { label: '予約面談', badge: '予約', color: '#1d4ed8', bg: '#dbeafe', dows: [], dates: ['2026-12-19'], hours: '10:00〜16:00' }
      },
      longBreaks: [
        { name: '年末年始休業', start: '12-29', end: '01-04', repeat: true },
        { name: '夏季休業', start: '08-13', end: '08-15', repeat: true }
      ],
      hours: {
        0: [], 1: [{ open: '09:00', close: '17:30' }], 2: [{ open: '09:00', close: '17:30' }],
        3: [{ open: '09:00', close: '17:30' }], 4: [{ open: '09:00', close: '17:30' }],
        5: [{ open: '09:00', close: '17:30' }], 6: []
      },
      hoursSummary: '平日 9:00〜17:30（土日祝休み）',
      theme: 'modern', accent: '#1e3a5f', emblem: 'building'
    },
    craft: {
      id: 'craft', tabLabel: '工務店・製造業', handle: 'mihon_craft_sample',
      shopName: '見本製作所・工務店', schemaType: 'LocalBusiness',
      address: '架空県見本市工業団地 6-2', tel: '000-0000-0006',
      url: 'https://mihon-craft.example/calendar', qrCaption: '出荷・営業日のご案内',
      note: 'お取引先様向けの年間営業日カレンダーをA4 PDFで配布しております。',
      closedDow: [0], nthClosed: [{ dow: 6, nth: 2 }, { dow: 6, nth: 4 }], holidaysClosed: true,
      types: {
        morning: { label: '出荷午前のみ', badge: '午前', color: '#0f766e', bg: '#ccfbf1', dows: [], dates: ['2026-12-28'], hours: '8:30〜12:00' }
      },
      longBreaks: [
        { name: '年末年始休業', start: '12-29', end: '01-04', repeat: true },
        { name: '夏季一斉休業', start: '08-12', end: '08-16', repeat: true }
      ],
      hours: {
        0: [], 1: [{ open: '08:30', close: '17:30' }], 2: [{ open: '08:30', close: '17:30' }],
        3: [{ open: '08:30', close: '17:30' }], 4: [{ open: '08:30', close: '17:30' }],
        5: [{ open: '08:30', close: '17:30' }], 6: [{ open: '08:30', close: '15:00' }]
      },
      hoursSummary: '月〜金 8:30〜17:30 / 第1・3・5土 8:30〜15:00',
      theme: 'wa', accent: '#7c2d12', emblem: 'crest'
    }
  };

  /* =========================================================================
   * 5. BUSINESS DAY EVALUATOR
   * ========================================================================= */
  function inBreakRange(dateStr, brk) {
    var md = dateStr.slice(5);
    return brk.start <= brk.end ? (md >= brk.start && md <= brk.end) : (md >= brk.start || md <= brk.end);
  }

  function evaluateDay(dateStr, cfg) {
    var p = parseYmd(dateStr), dow = weekdayOf(dateStr), nth = Math.floor((p.d - 1) / 7) + 1;
    var hol = holidayLabel(dateStr);

    if (cfg.extraClosed && cfg.extraClosed[dateStr]) {
      return { date: dateStr, dow: dow, status: 'closed', reason: '臨時休業', holiday: hol, type: null, breakName: null, custom: true };
    }
    if (cfg.extraOpen && cfg.extraOpen[dateStr]) {
      return { date: dateStr, dow: dow, status: 'special', reason: '臨時営業', holiday: hol, type: { label: '臨時営業', badge: '臨時', color: '#15803d', bg: '#dcfce7' }, breakName: null, custom: true };
    }
    var breaks = cfg.longBreaks || [];
    for (var b = 0; b < breaks.length; b++) {
      if (inBreakRange(dateStr, breaks[b])) {
        return { date: dateStr, dow: dow, status: 'closed', reason: breaks[b].name, holiday: hol, type: null, breakName: breaks[b].name };
      }
    }
    var types = cfg.types || {};
    for (var tk in types) {
      if (types[tk].dates && types[tk].dates.indexOf(dateStr) >= 0) {
        return { date: dateStr, dow: dow, status: 'special', reason: types[tk].label, holiday: hol, type: types[tk], breakName: null };
      }
    }
    if ((cfg.closedDow || []).indexOf(dow) >= 0) {
      return { date: dateStr, dow: dow, status: 'closed', reason: '定休日', holiday: hol, type: null, breakName: null };
    }
    var nths = cfg.nthClosed || [];
    for (var n = 0; n < nths.length; n++) {
      if (nths[n].dow === dow && nths[n].nth === nth) {
        return { date: dateStr, dow: dow, status: 'closed', reason: '第' + nth + DOW_JA[dow] + '定休', holiday: hol, type: null, breakName: null };
      }
    }
    if (cfg.holidaysClosed && hol) {
      return { date: dateStr, dow: dow, status: 'closed', reason: hol, holiday: hol, type: null, breakName: null };
    }
    for (var tk2 in types) {
      if (types[tk2].dows && types[tk2].dows.indexOf(dow) >= 0) {
        return { date: dateStr, dow: dow, status: 'special', reason: types[tk2].label, holiday: hol, type: types[tk2], breakName: null };
      }
    }
    return { date: dateStr, dow: dow, status: 'open', reason: '営業日', holiday: hol, type: null, breakName: null };
  }

  function nextOpenDate(fromYmd, cfg) {
    var cur = shiftYmd(fromYmd, 1);
    for (var i = 0; i < 60; i++) {
      if (evaluateDay(cur, cfg).status !== 'closed') return cur;
      cur = shiftYmd(cur, 1);
    }
    return cur;
  }

  function formatJaDate(s, withYear) {
    var p = parseYmd(s);
    return (withYear ? p.y + '年' : '') + p.m + '月' + p.d + '日（' + DOW_JA[weekdayOf(s)] + '）';
  }
  function toMin(hhmm) { var p = hhmm.split(':'); return (+p[0]) * 60 + (+p[1]); }

  function evaluateNow(dateStr, timeStr, cfg) {
    var nowMin = toMin(timeStr);
    var prevStr = shiftYmd(dateStr, -1);
    var prevEv = evaluateDay(prevStr, cfg);
    if (prevEv.status !== 'closed') {
      var prevSlots = (cfg.hours && cfg.hours[prevEv.dow]) || [];
      for (var ps = 0; ps < prevSlots.length; ps++) {
        var s0 = toMin(prevSlots[ps].open), e0 = toMin(prevSlots[ps].close);
        if (e0 <= s0 && nowMin < e0) {
          return {
            state: 'open',
            headline: 'ただいま営業中です（翌' + prevSlots[ps].close.replace(/^0/, '') + 'まで）',
            sub: prevSlots[ps].lo ? 'ラストオーダー 翌' + prevSlots[ps].lo.replace(/^0/, '') : '深夜営業中',
            todayEv: prevEv
          };
        }
      }
    }
    var ev = evaluateDay(dateStr, cfg);
    if (ev.status === 'closed') {
      var nx = nextOpenDate(dateStr, cfg);
      return { state: 'closed', headline: '本日は休業日です（' + ev.reason + '）', sub: '次の営業日は ' + formatJaDate(nx, false) + ' です。', todayEv: ev, nextOpen: nx };
    }
    var slots = (cfg.hours && cfg.hours[ev.dow]) || [];
    if (!slots.length) return { state: 'open', headline: '本日は営業日です', sub: cfg.hoursSummary || '', todayEv: ev };

    for (var i = 0; i < slots.length; i++) {
      var op = toMin(slots[i].open), cl = toMin(slots[i].close), overnight = cl <= op;
      if ((!overnight && nowMin >= op && nowMin < cl) || (overnight && nowMin >= op)) {
        var until = overnight ? ('翌' + slots[i].close.replace(/^0/, '')) : slots[i].close.replace(/^0/, '');
        var loTxt = slots[i].lo ? ('・最終受付 ' + (overnight ? '翌' : '') + slots[i].lo.replace(/^0/, '')) : '';
        return { state: 'open', headline: 'ただいま営業中です（' + until + 'まで' + loTxt + '）', sub: ev.status === 'special' ? ('本日の区分：' + ev.type.label) : '通常営業', todayEv: ev };
      }
      if (nowMin < op) {
        if (i > 0) return { state: 'break', headline: 'ただいま休憩中です（' + slots[i].open.replace(/^0/, '') + 'から再開）', sub: '午後の部 ' + slots[i].open.replace(/^0/, '') + '〜' + slots[i].close.replace(/^0/, ''), todayEv: ev };
        return { state: 'before', headline: '本日の営業は ' + slots[i].open.replace(/^0/, '') + ' からです', sub: ev.status === 'special' ? ('本日の区分：' + ev.type.label) : '開店前', todayEv: ev };
      }
    }
    var nx2 = nextOpenDate(dateStr, cfg);
    return { state: 'after', headline: '本日の営業は終了しました', sub: '次の営業日は ' + formatJaDate(nx2, false) + ' です。', todayEv: ev, nextOpen: nx2 };
  }

  function findUpcomingNotice(dateStr, cfg) {
    // Check long breaks OR upcoming temporary closures within 7 days
    for (var offset = 0; offset <= 7; offset++) {
      var d = shiftYmd(dateStr, offset);
      var ev = evaluateDay(d, cfg);
      if (ev.breakName) {
        var st = d, en = d;
        while (evaluateDay(shiftYmd(st, -1), cfg).breakName === ev.breakName) st = shiftYmd(st, -1);
        while (evaluateDay(shiftYmd(en, 1), cfg).breakName === ev.breakName) en = shiftYmd(en, 1);
        var reopen = nextOpenDate(en, cfg);
        return { active: true, text: formatJaDate(st, false) + '〜' + formatJaDate(en, false) + 'は' + ev.breakName + 'です。' + formatJaDate(reopen, false) + 'から営業します。', reopen: reopen };
      }
      if (ev.custom && ev.status === 'closed') {
        var reopen2 = nextOpenDate(d, cfg);
        return { active: true, text: formatJaDate(d, false) + 'は臨時休業です。' + formatJaDate(reopen2, false) + 'から営業します。', reopen: reopen2 };
      }
    }
    return { active: false, text: '直近7日以内の長期休暇・臨時休業なし（お知らせバーは自動で非表示。カレンダーの日付を押して臨時休業を入れると即座に出現します）' };
  }

  /* =========================================================================
   * 6. PRO-GRADE 10-THEME HIGH-DPI CANVAS STUDIO RENDERER
   *    Centered editorial headers, crisp high-contrast cells, real vector art,
   *    interactive click-hit-map on calendar cells!
   * ========================================================================= */
  var FONT_SANS = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic UI","Meiryo","Noto Sans JP",system-ui,sans-serif';
  var FONT_SERIF = '"Yu Mincho","Hiragino Mincho ProN","Noto Serif JP","BIZ UDPMincho",serif';
  var FONT_HAND = '"UD Digi Kyokasho NK","UD Digi Kyokasho N","Klee","Hiragino Maru Gothic ProN",' + FONT_SANS;

  var THEMES = {
    simple:  { name: 'シンプル',   bg: '#ffffff', cellBg: '#ffffff', headBg: '#ffffff', headInk: '#141e28', ink: '#1d242b', sub: '#5b6670', grid: '#d9dfe6', closedBg: '#fde8e8', closedInk: '#b91c1c', sun: '#c92a2a', sat: '#1d4ed8', font: 'sans',  dark: false },
    soft:    { name: 'やわらか',   bg: '#fdf7f0', cellBg: '#ffffff', headBg: '#fdf7f0', headInk: '#453028', ink: '#3d2d26', sub: '#7a665d', grid: '#eddcc9', closedBg: '#fde4df', closedInk: '#c2410c', sun: '#c2410c', sat: '#2563eb', font: 'sans',  dark: false, round: true },
    modern:  { name: 'モダン',     bg: '#f8fafc', cellBg: '#ffffff', headBg: '#0f2238', headInk: '#ffffff', ink: '#0f172a', sub: '#475569', grid: '#dfe6ee', closedBg: '#fee2e2', closedInk: '#b91c1c', sun: '#dc2626', sat: '#2563eb', font: 'sans',  dark: false, darkHead: true },
    natural: { name: 'ナチュラル', bg: '#f4f1e8', cellBg: '#fdfcf8', headBg: '#f4f1e8', headInk: '#213629', ink: '#26352c', sub: '#5a6a60', grid: '#dad4c2', closedBg: '#f8e2dd', closedInk: '#9f3427', sun: '#b54434', sat: '#2a5a7c', font: 'sans',  dark: false, round: true },
    wa:      { name: '和風',       bg: '#f7f2e7', cellBg: '#fcfaf4', headBg: '#f7f2e7', headInk: '#2a1c14', ink: '#2a1c14', sub: '#6c5a4c', grid: '#d6c8b0', closedBg: '#f6dede', closedInk: '#991b1b', sun: '#991b1b', sat: '#1e3a5f', font: 'serif', dark: false, waBorder: true },
    chalk:   { name: '黒板風',     bg: '#1c392c', cellBg: '#234435', headBg: '#1c392c', headInk: '#fafbf9', ink: '#f2f6f3', sub: '#c5d9cc', grid: 'rgba(255,255,255,.22)', closedBg: '#fde8e8', closedInk: '#b91c1c', sun: '#fca5a5', sat: '#93c5fd', font: 'hand',  dark: true, woodFrame: true, brightCells: true },
    spring:  { name: '春（桜）',   bg: '#fff4f7', cellBg: '#ffffff', headBg: '#fff4f7', headInk: '#5c2336', ink: '#3b212a', sub: '#855666', grid: '#f3ccd8', closedBg: '#ffe0e8', closedInk: '#be123c', sun: '#be123c', sat: '#2563eb', font: 'sans',  dark: false, motif: 'spring', round: true },
    summer:  { name: '夏（波）',   bg: '#edf7ff', cellBg: '#ffffff', headBg: '#edf7ff', headInk: '#0b3a5e', ink: '#12324a', sub: '#4b6e8a', grid: '#c2e0f5', closedBg: '#ffe4e6', closedInk: '#be123c', sun: '#dc2626', sat: '#0284c7', font: 'sans',  dark: false, motif: 'summer', round: true },
    autumn:  { name: '秋（紅葉）', bg: '#fbf4e9', cellBg: '#fffdf9', headBg: '#fbf4e9', headInk: '#592512', ink: '#3f2318', sub: '#805a46', grid: '#e6d2b8', closedBg: '#fce0d3', closedInk: '#b91c1c', sun: '#b91c1c', sat: '#2563eb', font: 'serif', dark: false, motif: 'autumn' },
    winter:  { name: '冬（雪）',   bg: '#f0f6fc', cellBg: '#ffffff', headBg: '#f0f6fc', headInk: '#162f4d', ink: '#1d324a', sub: '#58708a', grid: '#ccdef0', closedBg: '#fee2e2', closedInk: '#b91c1c', sun: '#dc2626', sat: '#1d4ed8', font: 'sans',  dark: false, motif: 'winter', round: true }
  };

  function fontStack(th) { return th.font === 'serif' ? FONT_SERIF : (th.font === 'hand' ? FONT_HAND : FONT_SANS); }

  function roundRectPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawPresetEmblem(ctx, kind, cx, cy, r, color) {
    ctx.save(); ctx.translate(cx, cy);
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = r * 0.14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2); ctx.stroke();
    if (kind === 'scissors') {
      ctx.beginPath(); ctx.arc(-r * 0.28, r * 0.24, r * 0.17, 0, Math.PI * 2); ctx.arc(r * 0.28, r * 0.24, r * 0.17, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.16, r * 0.1); ctx.lineTo(r * 0.34, -r * 0.38); ctx.moveTo(r * 0.16, r * 0.1); ctx.lineTo(-r * 0.34, -r * 0.38); ctx.stroke();
    } else if (kind === 'cross') {
      var arm = r * 0.42, th = r * 0.18;
      ctx.fillRect(-th, -arm, th * 2, arm * 2); ctx.fillRect(-arm, -th, arm * 2, th * 2);
    } else if (kind === 'cup') {
      roundRectPath(ctx, -r * 0.36, -r * 0.15, r * 0.62, r * 0.48, r * 0.12); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 0.28, r * 0.08, r * 0.15, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.16, -r * 0.3); ctx.lineTo(-r * 0.16, -r * 0.44); ctx.moveTo(r * 0.04, -r * 0.3); ctx.lineTo(r * 0.04, -r * 0.44); ctx.stroke();
    } else if (kind === 'bread') {
      ctx.beginPath(); ctx.ellipse(0, r * 0.04, r * 0.46, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.14); ctx.lineTo(-r * 0.08, r * 0.12); ctx.moveTo(r * 0.08, -r * 0.14); ctx.lineTo(r * 0.2, r * 0.12); ctx.stroke();
    } else if (kind === 'building') {
      ctx.strokeRect(-r * 0.34, -r * 0.38, r * 0.68, r * 0.74);
      ctx.fillRect(-r * 0.18, -r * 0.22, r * 0.12, r * 0.12); ctx.fillRect(r * 0.06, -r * 0.22, r * 0.12, r * 0.12);
      ctx.fillRect(-r * 0.18, 0, r * 0.12, r * 0.12); ctx.fillRect(r * 0.06, 0, r * 0.12, r * 0.12);
    } else {
      ctx.beginPath(); ctx.moveTo(0, -r * 0.44); ctx.lineTo(r * 0.44, 0); ctx.lineTo(0, r * 0.44); ctx.lineTo(-r * 0.44, 0); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawSeasonalDecor(ctx, motif, W, H, u) {
    ctx.save();
    if (motif === 'spring') {
      var petals = [[W * 0.91, H * 0.09, 24 * u, 0.4], [W * 0.95, H * 0.15, 16 * u, 1.2], [W * 0.08, H * 0.1, 20 * u, -0.5], [W * 0.05, H * 0.92, 22 * u, 0.8]];
      ctx.fillStyle = 'rgba(244, 114, 182, 0.30)';
      petals.forEach(function (pt) {
        ctx.save(); ctx.translate(pt[0], pt[1]); ctx.rotate(pt[3]);
        for (var i = 0; i < 5; i++) { ctx.rotate((Math.PI * 2) / 5); ctx.beginPath(); ctx.ellipse(0, -pt[2] * 0.55, pt[2] * 0.28, pt[2] * 0.5, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      });
    } else if (motif === 'summer') {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.38)';
      ctx.beginPath(); ctx.arc(W - 56 * u, 52 * u, 30 * u, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.28)'; ctx.lineWidth = 4 * u;
      for (var wv = 0; wv < 2; wv++) {
        ctx.beginPath();
        for (var x = 0; x <= W; x += 16 * u) {
          var wy = H - (18 + wv * 10) * u + Math.sin(x / (34 * u) + wv) * 5 * u;
          if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
    } else if (motif === 'autumn') {
      var leaves = [[W * 0.91, H * 0.09, 24 * u, 0.3, 'rgba(217, 70, 28, 0.28)'], [W * 0.08, H * 0.09, 20 * u, -0.4, 'rgba(217, 119, 6, 0.28)']];
      leaves.forEach(function (lf) {
        ctx.save(); ctx.translate(lf[0], lf[1]); ctx.rotate(lf[3]); ctx.fillStyle = lf[4];
        for (var k = 0; k < 5; k++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-lf[2] * 0.22, -lf[2] * 0.5); ctx.lineTo(0, -lf[2]); ctx.lineTo(lf[2] * 0.22, -lf[2] * 0.5); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      });
    } else if (motif === 'winter') {
      var flakes = [[W * 0.91, H * 0.09, 22 * u], [W * 0.08, H * 0.1, 18 * u], [W * 0.87, H * 0.16, 13 * u]];
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.28)'; ctx.lineWidth = 2.4 * u;
      flakes.forEach(function (fl) {
        ctx.save(); ctx.translate(fl[0], fl[1]);
        for (var a = 0; a < 6; a++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -fl[2]);
          ctx.moveTo(0, -fl[2] * 0.55); ctx.lineTo(-fl[2] * 0.25, -fl[2] * 0.78);
          ctx.moveTo(0, -fl[2] * 0.55); ctx.lineTo(fl[2] * 0.25, -fl[2] * 0.78);
          ctx.stroke();
        }
        ctx.restore();
      });
    }
    ctx.restore();
  }

  function renderStudioCanvas(canvas, state, forDownload) {
    var mode = state.mode, sizeKey = state.size;
    var dims = { square: [1080, 1080], story: [1080, 1620], a4: [1080, 1528], a4_land: [1528, 1080] };
    if (mode === 'year' && sizeKey !== 'a4' && sizeKey !== 'a4_land') sizeKey = 'a4_land';
    if (mode === 'week' && (sizeKey === 'a4' || sizeKey === 'a4_land')) sizeKey = 'square';
    var dim = dims[sizeKey] || dims.square;
    var W = dim[0], H = dim[1];
    var scale = forDownload ? 1.5 : 1;
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    var ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    var hitCells = []; // Store clickable cell bounds in logical coords (W x H)

    var baseTheme = THEMES[state.theme] || THEMES.chalk;
    var isA4 = (sizeKey === 'a4' || sizeKey === 'a4_land');
    var inkSave = isA4 && state.inkSave;
    var th = inkSave ? Object.assign({}, baseTheme, {
      bg: '#ffffff', cellBg: '#ffffff', headBg: '#ffffff', headInk: '#141e28',
      ink: '#1d242b', sub: '#555e68', grid: '#cfd6de', closedBg: '#fde8e8',
      closedInk: '#b91c1c', sun: '#c92a2a', sat: '#1d4ed8', dark: false, darkHead: false, woodFrame: false, motif: null, brightCells: false
    }) : baseTheme;

    var accent = state.accent || '#167c3b';
    var u = Math.min(W, H) / 1080;
    var fnt = fontStack(th);

    // 1. Background + Subtle Chalkboard Gradient / Wood Frame
    if (th.woodFrame) {
      var grd = ctx.createRadialGradient(W * 0.5, H * 0.45, 60 * u, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      grd.addColorStop(0, '#244a39');
      grd.addColorStop(1, '#173125');
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = th.bg;
      ctx.fillRect(0, 0, W, H);
    }

    var pad = Math.round(52 * u);
    if (th.woodFrame) {
      ctx.strokeStyle = '#9b6438'; ctx.lineWidth = 26 * u; ctx.strokeRect(13 * u, 13 * u, W - 26 * u, H - 26 * u);
      ctx.strokeStyle = '#6c4120'; ctx.lineWidth = 4 * u; ctx.strokeRect(26 * u, 26 * u, W - 52 * u, H - 52 * u);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.5 * u; ctx.strokeRect(32 * u, 32 * u, W - 64 * u, H - 64 * u);
      pad = Math.round(62 * u);
    } else if (th.waBorder) {
      ctx.strokeStyle = '#b99b70'; ctx.lineWidth = 3 * u; ctx.strokeRect(24 * u, 24 * u, W - 48 * u, H - 48 * u);
      ctx.lineWidth = 1.2 * u; ctx.strokeRect(33 * u, 33 * u, W - 66 * u, H - 66 * u);
      pad = Math.round(58 * u);
    }

    if (th.motif) drawSeasonalDecor(ctx, th.motif, W, H, u);

    // 2. Centered Editorial Header (matches real Pro v1.0.0 visual polish!)
    var titleStr = '';
    if (mode === 'month') titleStr = state.month + '月の営業日';
    else if (mode === 'two') {
      var m2 = state.month === 12 ? 1 : state.month + 1;
      titleStr = state.month + '月・' + m2 + '月の営業日';
    } else if (mode === 'week') titleStr = '今週の営業日';
    else titleStr = state.year + '年 営業日カレンダー';

    var logoUsed = state.logoMode !== 'off';
    var headH = Math.round((mode === 'year' ? 148 : (logoUsed ? 182 : 146)) * u);
    if (th.darkHead) {
      ctx.fillStyle = th.headBg;
      ctx.fillRect(0, 0, W, headH + 14 * u);
    }

    var cy = pad + 8 * u;
    if (th.darkHead) cy = 22 * u;
    var logoSize = Math.round((mode === 'year' ? 48 : 56) * u);

    if (logoUsed) {
      var lx = W / 2 - logoSize / 2;
      if (th.dark || th.darkHead) {
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        roundRectPath(ctx, lx - 10 * u, cy - 5 * u, logoSize + 20 * u, logoSize + 10 * u, 12 * u);
        ctx.fill();
      }
      if (state.logoImg) {
        var iw = state.logoImg.naturalWidth || 1, ih = state.logoImg.naturalHeight || 1;
        var ratio = Math.min((logoSize + 8 * u) / iw, logoSize / ih);
        var dw = iw * ratio, dh = ih * ratio;
        ctx.drawImage(state.logoImg, W / 2 - dw / 2, cy + (logoSize - dh) / 2, dw, dh);
      } else {
        drawPresetEmblem(ctx, state.emblem || 'scissors', W / 2, cy + logoSize / 2, logoSize * 0.45, accent);
      }
      cy += logoSize + 18 * u;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    var titleCol = th.darkHead ? '#ffffff' : th.headInk;
    if (state.logoMode !== 'only') {
      ctx.fillStyle = th.darkHead ? 'rgba(255,255,255,0.82)' : th.sub;
      ctx.font = '600 ' + Math.round((mode === 'year' ? 20 : 23) * u) + 'px ' + fnt;
      ctx.fillText(state.shopName || 'サンプル店舗', W / 2, cy);
      cy += Math.round((mode === 'year' ? 28 : 32) * u);
    }

    ctx.fillStyle = titleCol;
    ctx.font = '800 ' + Math.round((mode === 'year' ? 40 : 48) * u) + 'px ' + fnt;
    ctx.fillText(titleStr, W / 2, cy);
    cy += Math.round((mode === 'year' ? 48 : 58) * u);

    // Subtle ornamental wave / accent rule under title (like real Chalkboard/Natural Pro!)
    var ruleW = Math.min(260 * u, W * 0.28);
    ctx.strokeStyle = th.dark ? '#eab308' : accent;
    ctx.lineWidth = 2.6 * u;
    ctx.beginPath();
    if (th.woodFrame) {
      for (var rx = -ruleW / 2; rx <= ruleW / 2; rx += 8 * u) {
        var ry = cy + Math.sin(rx / (18 * u)) * 2.5 * u;
        if (rx === -ruleW / 2) ctx.moveTo(W / 2 + rx, ry); else ctx.lineTo(W / 2 + rx, ry);
      }
    } else {
      ctx.moveTo(W / 2 - ruleW / 2, cy); ctx.lineTo(W / 2 + ruleW / 2, cy);
    }
    ctx.stroke();

    var bodyTop = Math.max(cy + 20 * u, th.darkHead ? (headH + 26 * u) : (cy + 20 * u));
    var qrObj = state.qrUrl ? QR.encode(state.qrUrl) : null;
    var footH = Math.round((qrObj ? 160 : 122) * u);
    var bodyH = H - bodyTop - footH - pad;

    function drawMonthGrid(y, m, gx, gy, gw, gh, compact) {
      var titleH = compact ? 38 * u : 0;
      if (compact) {
        ctx.fillStyle = th.ink;
        ctx.font = '700 ' + Math.round(25 * u) + 'px ' + fnt;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(y + '年 ' + m + '月', gx + gw / 2, gy + titleH * 0.45);
      }
      var top = gy + titleH;
      var h = gh - titleH;
      var headRow = Math.round((compact ? 30 : 40) * u);
      var firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      var total = daysInMonth(y, m);
      var rows = Math.ceil((firstDow + total) / 7);
      var gapC = th.brightCells || th.round ? Math.round((compact ? 6 : 10) * u) : 0;
      var colW = (gw - gapC * 6) / 7;
      var rowH = (h - headRow - gapC * (rows - 1)) / rows;

      // Weekday headers
      for (var d = 0; d < 7; d++) {
        var cx = gx + d * (colW + gapC) + colW / 2;
        ctx.fillStyle = d === 0 ? th.sun : (d === 6 ? th.sat : th.sub);
        ctx.font = '700 ' + Math.round((compact ? 17 : 21) * u) + 'px ' + fnt;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(DOW_JA[d], cx, top + headRow / 2);
      }

      // Draw crisp outer frame for non-gapped grids
      if (gapC === 0) {
        ctx.fillStyle = th.cellBg;
        ctx.fillRect(gx, top + headRow, gw, h - headRow);
        ctx.strokeStyle = th.grid; ctx.lineWidth = 1.6 * u;
        ctx.strokeRect(gx, top + headRow, gw, h - headRow);
      }

      // Cells
      for (var day = 1; day <= total; day++) {
        var idx = firstDow + day - 1;
        var r = Math.floor(idx / 7), c = idx % 7;
        var cx0 = gx + c * (colW + gapC), cy0 = top + headRow + r * (rowH + gapC);
        var ds = ymd(y, m, day);
        var ev = evaluateDay(ds, state.cfg);
        hitCells.push({ date: ds, x: cx0, y: cy0, w: colW, h: rowH });

        var cellR = gapC > 0 ? Math.round(10 * u) : 0;
        var fill = th.cellBg;
        var numCol = c === 0 ? th.sun : (c === 6 ? th.sat : th.ink);
        var subCol = th.sub;

        if (ev.status === 'closed') {
          fill = th.closedBg;
          numCol = th.closedInk;
          subCol = th.closedInk;
        } else if (ev.status === 'special' && ev.type) {
          fill = ev.type.bg;
          numCol = ev.type.color;
          subCol = ev.type.color;
        }

        if (cellR > 0) {
          ctx.fillStyle = fill;
          roundRectPath(ctx, cx0, cy0, colW, rowH, cellR);
          ctx.fill();
          ctx.strokeStyle = (ev.status === 'open' && th.dark) ? 'rgba(255,255,255,0.22)' : (th.dark ? 'rgba(255,255,255,0.35)' : th.grid);
          ctx.lineWidth = 1.3 * u;
          ctx.stroke();
        } else {
          ctx.fillStyle = fill;
          ctx.fillRect(cx0 + 0.5, cy0 + 0.5, colW - 1, rowH - 1);
          ctx.strokeStyle = th.grid; ctx.lineWidth = 1 * u;
          ctx.strokeRect(cx0, cy0, colW, rowH);
        }

        // Centered crisp number + sub-badge (matches real Pro Chalkboard / Wa aesthetic!)
        var centerX = cx0 + colW / 2;
        var hasSub = (ev.status === 'closed') || (ev.status === 'special' && ev.type) || !!ev.holiday;
        var numY = hasSub ? (cy0 + rowH * 0.38) : (cy0 + rowH * 0.5);

        ctx.fillStyle = numCol;
        ctx.font = '700 ' + Math.round((compact ? 24 : 33) * u) + 'px ' + fnt;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(day), centerX, numY);

        if (hasSub) {
          var subLabel = ev.status === 'closed'
            ? (ev.breakName ? '休・' + ev.breakName.slice(0, 4) : (ev.holiday ? '休・' + ev.holiday.slice(0, 4) : (ev.custom ? '臨時休' : '休')))
            : (ev.status === 'special' && ev.type ? ev.type.badge : (ev.holiday ? ev.holiday.slice(0, 5) : ''));
          ctx.fillStyle = subCol;
          ctx.font = '700 ' + Math.round((compact ? 12.5 : 15.5) * u) + 'px ' + fnt;
          ctx.fillText(subLabel, centerX, cy0 + rowH * 0.76);
        }
      }
    }

    if (mode === 'month') {
      drawMonthGrid(state.year, state.month, pad, bodyTop, W - pad * 2, bodyH, false);
    } else if (mode === 'two') {
      var ny = state.month === 12 ? state.year + 1 : state.year;
      var nm = state.month === 12 ? 1 : state.month + 1;
      var gap = Math.round(28 * u);
      if (sizeKey === 'a4_land' || sizeKey === 'square') {
        var halfW = (W - pad * 2 - gap) / 2;
        drawMonthGrid(state.year, state.month, pad, bodyTop, halfW, bodyH, true);
        drawMonthGrid(ny, nm, pad + halfW + gap, bodyTop, halfW, bodyH, true);
      } else {
        var halfH = (bodyH - gap) / 2;
        drawMonthGrid(state.year, state.month, pad, bodyTop, W - pad * 2, halfH, true);
        drawMonthGrid(ny, nm, pad, bodyTop + halfH + gap, W - pad * 2, halfH, true);
      }
    } else if (mode === 'week') {
      var startD = ymd(state.year, state.month, 1);
      var rowGap = 11 * u, itemH = (bodyH - rowGap * 6) / 7;
      for (var wi = 0; wi < 7; wi++) {
        var ds2 = shiftYmd(startD, wi), ev2 = evaluateDay(ds2, state.cfg), ry2 = bodyTop + wi * (itemH + rowGap);
        var wFill = ev2.status === 'closed' ? th.closedBg : (ev2.status === 'special' ? ev2.type.bg : th.cellBg);
        var wInk = ev2.status === 'closed' ? th.closedInk : (ev2.status === 'special' ? ev2.type.color : th.ink);
        ctx.fillStyle = wFill;
        roundRectPath(ctx, pad, ry2, W - pad * 2, itemH, 12 * u); ctx.fill();
        ctx.strokeStyle = th.grid; ctx.lineWidth = 1.4 * u; ctx.stroke();
        hitCells.push({ date: ds2, x: pad, y: ry2, w: W - pad * 2, h: itemH });

        var p2 = parseYmd(ds2);
        ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillStyle = wInk;
        ctx.font = '700 ' + Math.round(28 * u) + 'px ' + fnt;
        ctx.fillText(p2.m + '/' + p2.d + '（' + DOW_JA[ev2.dow] + '）', pad + 26 * u, ry2 + itemH / 2);

        var stLabel = ev2.status === 'closed' ? ('休業（' + ev2.reason + '）') : (ev2.status === 'special' ? ev2.type.label : '通常営業');
        var slotTxt = '';
        if (ev2.status !== 'closed') {
          var sl = (state.cfg.hours && state.cfg.hours[ev2.dow]) || [];
          slotTxt = sl.map(function (s) { return s.open + '〜' + s.close; }).join(' / ');
        }
        ctx.textAlign = 'right'; ctx.fillStyle = wInk;
        ctx.font = '700 ' + Math.round(24 * u) + 'px ' + fnt;
        ctx.fillText(slotTxt ? (stLabel + '  ' + slotTxt) : stLabel, W - pad - 26 * u, ry2 + itemH / 2);
      }
    } else if (mode === 'year') {
      var cols = sizeKey === 'a4_land' ? 4 : 3, rowsY = sizeKey === 'a4_land' ? 3 : 4;
      var gGap = 16 * u, cellW = (W - pad * 2 - gGap * (cols - 1)) / cols;
      var summaryBarH = 44 * u, gridAreaH = bodyH - summaryBarH - 12 * u;
      var cellH = (gridAreaH - gGap * (rowsY - 1)) / rowsY;
      var totalOpen = 0, totalClosed = 0, totalSpecial = 0;

      for (var mo = 1; mo <= 12; mo++) {
        var gr = Math.floor((mo - 1) / cols), gc = (mo - 1) % cols;
        var mx = pad + gc * (cellW + gGap), my = bodyTop + gr * (cellH + gGap);
        var mOpen = 0, mClosed = 0, totD = daysInMonth(state.year, mo);
        var fd = new Date(Date.UTC(state.year, mo - 1, 1)).getUTCDay();

        ctx.fillStyle = th.cellBg;
        roundRectPath(ctx, mx, my, cellW, cellH, 10 * u); ctx.fill();
        ctx.strokeStyle = th.grid; ctx.lineWidth = 1.2 * u; ctx.stroke();

        ctx.fillStyle = th.dark ? '#fde68a' : accent;
        ctx.font = '700 ' + Math.round(18 * u) + 'px ' + fnt;
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(mo + '月', mx + 12 * u, my + 8 * u);

        var dayEvs = [];
        for (var d2 = 1; d2 <= totD; d2++) {
          var ev3 = evaluateDay(ymd(state.year, mo, d2), state.cfg);
          dayEvs.push(ev3);
          if (ev3.status === 'closed') mClosed++;
          else { mOpen++; if (ev3.status === 'special') totalSpecial++; }
        }
        totalOpen += mOpen; totalClosed += mClosed;

        ctx.fillStyle = th.sub; ctx.font = '600 ' + Math.round(12 * u) + 'px ' + fnt;
        ctx.textAlign = 'right';
        ctx.fillText('営業' + mOpen + '・休' + mClosed, mx + cellW - 10 * u, my + 11 * u);

        var innerTop = my + 32 * u, innerW = cellW - 16 * u, innerH = cellH - 38 * u;
        var dw2 = innerW / 7, dh2 = innerH / 7;

        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 ' + Math.round(11 * u) + 'px ' + fnt;
        for (var dwI = 0; dwI < 7; dwI++) {
          ctx.fillStyle = dwI === 0 ? th.sun : (dwI === 6 ? th.sat : th.sub);
          ctx.fillText(DOW_JA[dwI], mx + 8 * u + dwI * dw2 + dw2 / 2, innerTop + dh2 * 0.45);
        }
        ctx.font = '600 ' + Math.round(13 * u) + 'px ' + fnt;
        for (var d3 = 1; d3 <= totD; d3++) {
          var idx3 = fd + d3 - 1, r3 = Math.floor(idx3 / 7), c3 = idx3 % 7;
          var dcx = mx + 8 * u + c3 * dw2 + dw2 / 2, dcy = innerTop + (r3 + 1) * dh2 + dh2 * 0.48;
          var ev4 = dayEvs[d3 - 1];
          if (ev4.status === 'closed') {
            ctx.strokeStyle = th.closedInk; ctx.lineWidth = 1.6 * u;
            ctx.beginPath(); ctx.arc(dcx, dcy, Math.min(dw2, dh2) * 0.42, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = th.closedInk;
          } else if (ev4.status === 'special') {
            ctx.fillStyle = th.dark ? '#fde68a' : ev4.type.color;
          } else {
            ctx.fillStyle = c3 === 0 ? th.sun : (c3 === 6 ? th.sat : th.ink);
          }
          ctx.fillText(String(d3), dcx, dcy);
        }
      }
      var sy = bodyTop + gridAreaH + 10 * u;
      ctx.fillStyle = th.dark ? 'rgba(255,255,255,0.12)' : '#f1f5f2';
      roundRectPath(ctx, pad, sy, W - pad * 2, summaryBarH, 10 * u); ctx.fill();
      ctx.fillStyle = th.ink; ctx.font = '700 ' + Math.round(19 * u) + 'px ' + fnt;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(state.year + '年 合計：営業日 ' + totalOpen + '日 ／ 休業日 ' + totalClosed + '日' + (totalSpecial ? '（うち特別区分 ' + totalSpecial + '日）' : ''), W / 2, sy + summaryBarH / 2);
    }

    // 3. Balanced Centered Footer + Scannable QR on Right
    var footY = H - pad - footH + 16 * u;
    var qrAreaW = 0;
    if (qrObj) {
      var qrBox = Math.round(110 * u), qx = W - pad - qrBox, qy = footY;
      ctx.fillStyle = '#ffffff';
      roundRectPath(ctx, qx - 8 * u, qy - 8 * u, qrBox + 16 * u, qrBox + 34 * u, 10 * u); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.14)'; ctx.lineWidth = 1.2 * u; ctx.stroke();

      var qMod = qrBox / (qrObj.size + 4);
      ctx.fillStyle = '#111827';
      for (var qrR = 0; qrR < qrObj.size; qrR++) {
        for (var qrC = 0; qrC < qrObj.size; qrC++) {
          if (qrObj.modules[qrR][qrC]) ctx.fillRect(qx + (qrC + 2) * qMod, qy + (qrR + 2) * qMod, Math.ceil(qMod), Math.ceil(qMod));
        }
      }
      if (state.qrCaption) {
        ctx.fillStyle = '#1f2937'; ctx.font = '700 ' + Math.round(12.5 * u) + 'px ' + fnt;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText(state.qrCaption.slice(0, 14), qx + qrBox / 2, qy + qrBox + 5 * u);
      }
      qrAreaW = qrBox + 36 * u;
    }

    var textCenterX = pad + (W - pad * 2 - qrAreaW) / 2;
    var maxTextW = W - pad * 2 - qrAreaW - 12 * u;

    // Centered Legend Badges
    var legItems = [{ label: '休 休業日', bg: th.closedBg, col: th.closedInk }];
    for (var ltk in (state.cfg.types || {})) {
      var lt = state.cfg.types[ltk];
      legItems.push({ label: lt.badge + ' ' + lt.label, bg: lt.bg, col: lt.color });
    }
    ctx.font = '700 ' + Math.round(16 * u) + 'px ' + fnt;
    var totalLegW = 0;
    var legWidths = legItems.map(function (it) { var w = ctx.measureText(it.label).width + 24 * u; totalLegW += w; return w; });
    totalLegW += (legItems.length - 1) * 12 * u;
    var legX = textCenterX - totalLegW / 2;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    legItems.forEach(function (item, idx) {
      ctx.fillStyle = item.bg;
      roundRectPath(ctx, legX, footY, legWidths[idx], 30 * u, 7 * u); ctx.fill();
      ctx.fillStyle = item.col;
      ctx.fillText(item.label, legX + 12 * u, footY + 15 * u);
      legX += legWidths[idx] + 12 * u;
    });

    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillStyle = th.ink; ctx.font = '600 ' + Math.round(18.5 * u) + 'px ' + fnt;
    ctx.fillText((state.cfg.hoursSummary || '').slice(0, Math.floor(maxTextW / (17 * u))), textCenterX, footY + 42 * u);

    ctx.fillStyle = th.sub; ctx.font = '500 ' + Math.round(16.5 * u) + 'px ' + fnt;
    ctx.fillText((state.note || '').slice(0, Math.floor(maxTextW / (15 * u))), textCenterX, footY + 72 * u);

    ctx.fillStyle = th.dark ? 'rgba(255,255,255,0.44)' : 'rgba(15,23,42,0.36)';
    ctx.font = '600 ' + Math.round(13 * u) + 'px ' + fnt;
    ctx.fillText('※ ページ上の体験見本（Pro本体では表記なしで 300dpi PNG / A4 PDF 出力）', textCenterX, footY + 106 * u);

    return { W: W, H: H, hitCells: hitCells, isLand: sizeKey === 'a4_land' };
  }

  function buildSnsCaption(state) {
    var y = state.year, m = state.month;
    var months = state.mode === 'two'
      ? [{ y: y, m: m }, { y: m === 12 ? y + 1 : y, m: m === 12 ? 1 : m + 1 }]
      : [{ y: y, m: m }];
    var lines = [state.shopName || 'サンプル店舗'];
    if (state.mode === 'two') lines.push(months[0].m + '月・' + months[1].m + '月の営業日のご案内');
    else if (state.mode === 'year') lines.push(y + '年 年間営業日のご案内');
    else lines.push(m + '月の営業日のご案内');
    lines.push('');

    if (state.mode === 'year') {
      var o = 0, cl = 0;
      for (var mo = 1; mo <= 12; mo++) {
        var td = daysInMonth(y, mo);
        for (var dd = 1; dd <= td; dd++) { if (evaluateDay(ymd(y, mo, dd), state.cfg).status === 'closed') cl++; else o++; }
      }
      lines.push('年間営業日数：' + o + '日 ／ 休業日数：' + cl + '日');
    } else {
      months.forEach(function (moObj) {
        var closedList = [], specialMap = {}, td2 = daysInMonth(moObj.y, moObj.m);
        for (var dd2 = 1; dd2 <= td2; dd2++) {
          var ds = ymd(moObj.y, moObj.m, dd2), ev = evaluateDay(ds, state.cfg);
          var tok = dd2 + '日(' + DOW_JA[ev.dow] + ')';
          if (ev.status === 'closed') closedList.push(tok);
          else if (ev.status === 'special' && ev.type) {
            if (!specialMap[ev.type.label]) specialMap[ev.type.label] = [];
            specialMap[ev.type.label].push(tok);
          }
        }
        if (months.length > 1) lines.push('【' + moObj.m + '月】');
        lines.push('休業日：' + (closedList.length ? closedList.join('、') : 'なし'));
        for (var spL in specialMap) lines.push(spL + '：' + specialMap[spL].join('、'));
      });
    }
    if (state.cfg.hoursSummary) { lines.push(''); lines.push('営業時間：' + state.cfg.hoursSummary); }
    if (state.note) lines.push(state.note);
    if (state.qrUrl) lines.push('ご予約・詳細：' + state.qrUrl);
    return lines.join('\n');
  }

  /* =========================================================================
   * 7. INITIALIZATION
   * ========================================================================= */
  var studioApi = null;

  function clonePreset(id) {
    var c = JSON.parse(JSON.stringify(PRESETS[id] || PRESETS.salon));
    c.extraClosed = {};
    c.extraOpen = {};
    return c;
  }

  function init() {
    document.documentElement.classList.add('js-ready');
    initHeroStage();
    initStudio();
    initSyncSimulator();
    initHolidayExplorer();
    initThemeContrastSim();
    initCompareSlider();
    initDesignSpotlight();
    initFitDiagnosis();
    initRoiCalculator();
    initCheckoutGuide();
    initComparisonFilter();
    initLightbox();
    initScrollReveal();
    initScrollNav();
  }

  /* --- 0. Hero Live Interactive Stage (Instant 3-Second Proof Above the Fold) --- */
  function initHeroStage() {
    var root = document.getElementById('hero-stage');
    if (!root) return;
    var tabs = root.querySelectorAll('[data-hero-tab]');
    var panels = root.querySelectorAll('[data-hero-panel]');
    var clockEl = document.getElementById('hero-live-clock');
    var holCountEl = document.getElementById('hero-hol-next');

    function showTab(key) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-hero-tab') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function (p) {
        p.hidden = p.getAttribute('data-hero-panel') !== key;
      });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { showTab(t.getAttribute('data-hero-tab')); });
    });

    // Live browser-local clock demonstration (proving cache-proof real-time status)
    function tickClock() {
      var now = new Date();
      var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();
      var hh = pad2(now.getHours()), mm = pad2(now.getMinutes());
      var todayStr = ymd(y, m, d);
      var ev = evaluateNow(todayStr, hh + ':' + mm, PRESETS.salon);
      if (clockEl) {
        clockEl.textContent = m + '月' + d + '日(' + DOW_JA[now.getDay()] + ') ' + hh + ':' + mm + ' 時点 — ' + ev.headline;
        clockEl.className = 'hero-live-bar st-' + ev.state;
      }
      if (holCountEl && y >= 2000 && y <= 2099) {
        var hols = Object.assign({}, holidaysForYear(y), holidaysForYear(y + 1));
        var nextH = Object.keys(hols).sort().find(function (k) { return k >= todayStr; });
        if (nextH) {
          var hp = parseYmd(nextH);
          holCountEl.textContent = '次の祝日：' + hp.m + '/' + hp.d + '(' + DOW_JA[weekdayOf(nextH)] + ') ' + HOLIDAY_LABELS[hols[nextH]];
        }
      }
    }
    tickClock();
    setInterval(tickClock, 30000);
    showTab('site');
  }

  /* --- A. Live Studio (with Direct Canvas Date-Click + 3 Mockup Views + Real A4 PDF!) --- */
  function initStudio() {
    var root = document.getElementById('live-studio');
    if (!root) return;

    var canvas = document.getElementById('studio-canvas');
    var stageBox = document.getElementById('studio-stage-box');
    var igHandleEl = document.getElementById('ig-handle');
    var igCapEl = document.getElementById('ig-caption-preview');
    var nameInput = document.getElementById('st-shop-name');
    var noteInput = document.getElementById('st-note');
    var qrInput = document.getElementById('st-qr-url');
    var qrCapInput = document.getElementById('st-qr-cap');
    var monthSel = document.getElementById('st-month');
    var yearSel = document.getElementById('st-year');
    var modeBtns = root.querySelectorAll('[data-st-mode]');
    var sizeBtns = root.querySelectorAll('[data-st-size]');
    var themeBtns = root.querySelectorAll('[data-st-theme]');
    var presetBtns = root.querySelectorAll('[data-st-preset]');
    var viewBtns = root.querySelectorAll('[data-st-view]');
    var dowBtns = root.querySelectorAll('[data-st-dow]');
    var holCheck = document.getElementById('st-hol-closed');
    var inkCheck = document.getElementById('st-ink-save');
    var inkWrap = document.getElementById('st-ink-wrap');
    var accentInput = document.getElementById('st-accent');
    var logoModeSel = document.getElementById('st-logo-mode');
    var logoFileInput = document.getElementById('st-logo-file');
    var logoFileName = document.getElementById('st-logo-filename');
    var logoResetBtn = document.getElementById('st-logo-reset');
    var customBadgeInput = document.getElementById('st-custom-badge');
    var customLabelInput = document.getElementById('st-custom-label');
    var captionEl = document.getElementById('st-caption');
    var copyBtn = document.getElementById('st-copy-caption');
    var dlPngBtn = document.getElementById('st-download-png');
    var dlPdfBtn = document.getElementById('st-download-pdf');
    var holidayCountEl = document.getElementById('st-hol-info');
    var clickHintEl = document.getElementById('st-click-hint');

    var lastRender = null;
    var state = {
      preset: 'salon',
      cfg: clonePreset('salon'),
      shopName: PRESETS.salon.shopName,
      note: PRESETS.salon.note,
      qrUrl: PRESETS.salon.url,
      qrCaption: PRESETS.salon.qrCaption,
      year: 2026, month: 12, mode: 'month', size: 'a4_land',
      view: 'raw', // raw | insta | poster
      theme: 'chalk', accent: '#2f6f4e', inkSave: false,
      logoMode: 'with_name', logoImg: null, emblem: PRESETS.salon.emblem
    };

    function syncControls() {
      nameInput.value = state.shopName;
      noteInput.value = state.note;
      qrInput.value = state.qrUrl;
      qrCapInput.value = state.qrCaption;
      yearSel.value = String(state.year);
      monthSel.value = String(state.month);
      holCheck.checked = !!state.cfg.holidaysClosed;
      inkCheck.checked = !!state.inkSave;
      accentInput.value = state.accent;
      logoModeSel.value = state.logoMode;
      var firstTypeKey = Object.keys(state.cfg.types || {})[0];
      if (firstTypeKey && customBadgeInput && customLabelInput) {
        customBadgeInput.value = state.cfg.types[firstTypeKey].badge;
        customLabelInput.value = state.cfg.types[firstTypeKey].label;
      }

      presetBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-st-preset') === state.preset); });
      modeBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-st-mode') === state.mode); });
      viewBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-st-view') === state.view); });
      sizeBtns.forEach(function (b) {
        var sk = b.getAttribute('data-st-size');
        b.classList.toggle('is-active', sk === state.size);
        b.disabled = (state.mode === 'year' && sk !== 'a4' && sk !== 'a4_land') || (state.mode === 'week' && (sk === 'a4' || sk === 'a4_land'));
      });
      themeBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-st-theme') === state.theme); });
      dowBtns.forEach(function (b) { b.classList.toggle('is-active', (state.cfg.closedDow || []).indexOf(+b.getAttribute('data-st-dow')) >= 0); });
      var isA4 = state.size === 'a4' || state.size === 'a4_land';
      if (inkWrap) inkWrap.hidden = !isA4;
      if (stageBox) stageBox.setAttribute('data-view', state.view);
    }

    function update() {
      syncControls();
      lastRender = renderStudioCanvas(canvas, state, false);
      var cap = buildSnsCaption(state);
      captionEl.textContent = cap;
      if (igHandleEl) igHandleEl.textContent = (PRESETS[state.preset] && PRESETS[state.preset].handle) || 'my_shop_official';
      if (igCapEl) igCapEl.textContent = cap.split('\n').slice(0, 5).join('\n');

      var hols = holidaysForYear(state.year);
      var prefix = state.year + '-' + pad2(state.month) + '-';
      var found = [];
      for (var k in hols) {
        if (state.mode === 'year' || k.indexOf(prefix) === 0) {
          var p = parseYmd(k);
          found.push(p.m + '/' + p.d + ' ' + HOLIDAY_LABELS[hols[k]]);
        }
      }
      if (holidayCountEl) {
        holidayCountEl.textContent = state.mode === 'year'
          ? (state.year + '年の日本の祝日 ' + found.length + '日を祝日法から自動計算済み')
          : (found.length ? ('この月の祝日を自動検出：' + found.join('・')) : 'この月は祝日なし（2000〜2099年の祝日法で自動判定）');
      }
    }

    // DIRECT CLICK ON CANVAS DATES to toggle 臨時休業 / 臨時営業!
    canvas.style.cursor = 'pointer';
    canvas.addEventListener('click', function (ev) {
      if (!lastRender || !lastRender.hitCells.length) return;
      var rect = canvas.getBoundingClientRect();
      var x = (ev.clientX - rect.left) * (lastRender.W / rect.width);
      var y = (ev.clientY - rect.top) * (lastRender.H / rect.height);
      for (var i = 0; i < lastRender.hitCells.length; i++) {
        var c = lastRender.hitCells[i];
        if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h) {
          var ds = c.date;
          var cur = evaluateDay(ds, state.cfg);
          if (state.cfg.extraClosed[ds]) {
            delete state.cfg.extraClosed[ds];
            state.cfg.extraOpen[ds] = true;
          } else if (state.cfg.extraOpen[ds]) {
            delete state.cfg.extraOpen[ds];
          } else if (cur.status === 'closed') {
            state.cfg.extraOpen[ds] = true;
          } else {
            state.cfg.extraClosed[ds] = true;
          }
          if (clickHintEl) {
            var nextEv = evaluateDay(ds, state.cfg);
            clickHintEl.textContent = formatJaDate(ds, false) + ' を「' + nextEv.reason + '」に切り替えました（もう一度押すと戻ります）';
          }
          update();
          break;
        }
      }
    });

    function applyPreset(id, keepMode) {
      var p = clonePreset(id);
      state.preset = id; state.cfg = p;
      state.shopName = p.shopName; state.note = p.note;
      state.qrUrl = p.url; state.qrCaption = p.qrCaption;
      state.theme = p.theme; state.accent = p.accent; state.emblem = p.emblem;
      if (!keepMode) {
        if (id === 'craft') { state.mode = 'year'; state.size = 'a4_land'; state.inkSave = true; }
        else { state.mode = 'month'; state.size = 'a4_land'; state.inkSave = false; }
      }
      update();
    }

    presetBtns.forEach(function (b) { b.addEventListener('click', function () { applyPreset(b.getAttribute('data-st-preset'), false); }); });
    modeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.mode = b.getAttribute('data-st-mode');
        if (state.mode === 'year' && state.size !== 'a4' && state.size !== 'a4_land') state.size = 'a4_land';
        if (state.mode === 'week' && (state.size === 'a4' || state.size === 'a4_land')) state.size = 'square';
        update();
      });
    });
    sizeBtns.forEach(function (b) { b.addEventListener('click', function () { state.size = b.getAttribute('data-st-size'); update(); }); });
    viewBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.view = b.getAttribute('data-st-view');
        if (state.view === 'insta' && (state.size === 'a4' || state.size === 'a4_land')) { state.size = 'square'; if (state.mode === 'year') state.mode = 'month'; }
        if (state.view === 'poster' && state.size !== 'a4' && state.size !== 'a4_land') { state.size = 'a4_land'; }
        update();
      });
    });
    themeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.theme = b.getAttribute('data-st-theme');
        if (state.inkSave && (state.size === 'a4' || state.size === 'a4_land')) state.inkSave = false;
        update();
      });
    });
    dowBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var d = +b.getAttribute('data-st-dow'), arr = state.cfg.closedDow || [], idx = arr.indexOf(d);
        if (idx >= 0) arr.splice(idx, 1); else arr.push(d);
        state.cfg.closedDow = arr; update();
      });
    });

    nameInput.addEventListener('input', function () { state.shopName = nameInput.value; update(); });
    noteInput.addEventListener('input', function () { state.note = noteInput.value; update(); });
    qrInput.addEventListener('input', function () { state.qrUrl = qrInput.value; update(); });
    qrCapInput.addEventListener('input', function () { state.qrCaption = qrCapInput.value; update(); });
    yearSel.addEventListener('change', function () { state.year = +yearSel.value; update(); });
    monthSel.addEventListener('change', function () { state.month = +monthSel.value; update(); });
    holCheck.addEventListener('change', function () { state.cfg.holidaysClosed = holCheck.checked; update(); });
    inkCheck.addEventListener('change', function () { state.inkSave = inkCheck.checked; update(); });
    accentInput.addEventListener('input', function () { state.accent = accentInput.value; update(); });
    logoModeSel.addEventListener('change', function () { state.logoMode = logoModeSel.value; update(); });
    if (customBadgeInput) {
      customBadgeInput.addEventListener('input', function () {
        var k = Object.keys(state.cfg.types || {})[0];
        if (k) { state.cfg.types[k].badge = customBadgeInput.value.slice(0, 3) || '特'; update(); }
      });
    }
    if (customLabelInput) {
      customLabelInput.addEventListener('input', function () {
        var k = Object.keys(state.cfg.types || {})[0];
        if (k) { state.cfg.types[k].label = customLabelInput.value.slice(0, 12) || '特別営業'; update(); }
      });
    }

    logoFileInput.addEventListener('change', function () {
      var file = logoFileInput.files && logoFileInput.files[0];
      if (!file) return;
      if (logoFileName) logoFileName.textContent = file.name.slice(0, 18);
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          state.logoImg = img;
          if (state.logoMode === 'off') state.logoMode = 'with_name';
          logoResetBtn.hidden = false;
          update();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
    logoResetBtn.addEventListener('click', function () {
      state.logoImg = null; logoFileInput.value = '';
      if (logoFileName) logoFileName.textContent = '未選択（見本マーク）';
      logoResetBtn.hidden = true; update();
    });

    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(captionEl.textContent).then(function () {
          copyBtn.textContent = 'コピーしました ✓';
          setTimeout(function () { copyBtn.textContent = '投稿文をコピー'; }, 1800);
        });
      }
    });

    dlPngBtn.addEventListener('click', function () {
      var tmp = document.createElement('canvas');
      renderStudioCanvas(tmp, state, true);
      var a = document.createElement('a');
      a.download = 'eigyo-calendar-sample-' + state.year + '-' + pad2(state.month) + '.png';
      a.href = tmp.toDataURL('image/png');
      a.click();
    });

    if (dlPdfBtn) {
      dlPdfBtn.addEventListener('click', function () {
        var tmp = document.createElement('canvas');
        var prevSize = state.size;
        var isLand = (prevSize === 'a4_land' || prevSize === 'square');
        var pdfState = Object.assign({}, state, { size: isLand ? 'a4_land' : 'a4' });
        if (pdfState.mode === 'week') pdfState.mode = 'month';
        renderStudioCanvas(tmp, pdfState, true);
        var blob = buildPdfFromCanvas(tmp, isLand);
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.download = 'eigyo-calendar-sample-' + (isLand ? 'A4-land' : 'A4-port') + '.pdf';
        a.href = url;
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 3000);
      });
    }

    studioApi = {
      loadFromPreset: function (id, themeOverride) {
        applyPreset(id, false);
        if (themeOverride) { state.theme = themeOverride; state.inkSave = false; update(); }
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
      loadTheme: function (thKey) {
        state.theme = thKey;
        state.inkSave = false;
        update();
        root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
      buildSamplePdfSize: function () {
        var tmp = document.createElement('canvas');
        renderStudioCanvas(tmp, Object.assign({}, state, { size: 'a4_land' }), false);
        return buildPdfFromCanvas(tmp, true).size;
      }
    };

    window.__eigyoDemoTest = { buildPdfFromCanvas: buildPdfFromCanvas, studioApi: studioApi };
    update();
  }

  /* --- B. 7-Surface Synchronized Live Simulator (Click ANY Date in Card 1 -> ALL 7 React!) --- */
  function initSyncSimulator() {
    var root = document.getElementById('sync-sim');
    if (!root) return;

    var SCENARIOS = {
      open:     { label: '金曜 16:00（営業中）',       date: '2026-12-11', time: '16:00' },
      break:    { label: '金曜 13:30（昼休み中）',     date: '2026-12-11', time: '13:30' },
      morning:  { label: '土曜 10:30（午前区分）',     date: '2026-12-12', time: '10:30' },
      closed:   { label: '日曜 11:00（定休日・休み）', date: '2026-12-13', time: '11:00' },
      yearend:  { label: '12/29 10:30（年末年始直前）', date: '2026-12-29', time: '10:30' },
      midnight: { label: '土曜 0:30（日跨ぎ深夜）',    date: '2026-12-12', time: '00:30' }
    };

    var simPreset = 'clinic';
    var simCfg = clonePreset('clinic');
    var simScene = 'open';
    var selectedVisitDate = '2026-12-15';
    var cf7Message = '';
    var calToggleHint = '';

    var pBtns = root.querySelectorAll('[data-sim-preset]');
    var sBtns = root.querySelectorAll('[data-sim-scene]');
    var bannerEl = document.getElementById('sim-banner');
    var calTitleEl = document.getElementById('sim-cal-title');
    var calGridEl = document.getElementById('sim-cal-grid');
    var calStatusEl = document.getElementById('sim-cal-status');
    var calNoteEl = document.getElementById('sim-cal-note');
    var hoursBadgeEl = document.getElementById('sim-hours-badge');
    var hoursTableEl = document.getElementById('sim-hours-table');
    var cf7NoticeEl = document.getElementById('sim-cf7-notice');
    var cf7GridEl = document.getElementById('sim-cf7-grid');
    var cf7FeedbackEl = document.getElementById('sim-cf7-feedback');
    var cf7SelectedEl = document.getElementById('sim-cf7-selected');
    var mailBodyEl = document.getElementById('sim-mail-body');
    var jsonLdEl = document.getElementById('sim-jsonld');
    var sendToStudioBtn = document.getElementById('sim-to-studio');
    var cards = root.querySelectorAll('.sync-card');

    function pulseCards() {
      cards.forEach(function (c) { c.classList.remove('is-pulsing'); void c.offsetWidth; c.classList.add('is-pulsing'); });
    }

    function renderSim() {
      var cfg = simCfg;
      var sc = SCENARIOS[simScene];
      var nowInfo = evaluateNow(sc.date, sc.time, cfg);
      var notice = findUpcomingNotice(sc.date, cfg);
      var p = parseYmd(sc.date);

      pBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-sim-preset') === simPreset); });
      sBtns.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-sim-scene') === simScene); });

      // 1. Notice Banner
      bannerEl.className = 'sim-banner ' + (notice.active ? 'is-on' : 'is-off');
      bannerEl.innerHTML = notice.active
        ? '<strong>お知らせバー自動表示中：</strong>' + notice.text
        : '<span>お知らせバー待機中：</span>' + notice.text;

      // 2. Interactive Site Monthly Calendar (CLICK ANY DATE TO TOGGLE 臨時休業 -> ALL 6 CARDS SYNC!)
      calTitleEl.textContent = cfg.shopName + ' — ' + p.y + '年' + p.m + '月';
      calStatusEl.className = 'sim-status-line st-' + nowInfo.state;
      calStatusEl.textContent = nowInfo.headline + (nowInfo.sub ? ' ／ ' + nowInfo.sub : '');

      var firstDow = new Date(Date.UTC(p.y, p.m - 1, 1)).getUTCDay();
      var tot = daysInMonth(p.y, p.m);
      var html = '<div class="mcal-row mcal-head">' + DOW_JA.map(function (w, i) {
        return '<span class="' + (i === 0 ? 'sun' : i === 6 ? 'sat' : '') + '">' + w + '</span>';
      }).join('') + '</div><div class="mcal-days">';
      for (var e = 0; e < firstDow; e++) html += '<span class="mcal-cell is-empty"></span>';
      for (var d = 1; d <= tot; d++) {
        var ds = ymd(p.y, p.m, d);
        var ev = evaluateDay(ds, cfg);
        var cls = 'mcal-cell is-clickable';
        if (ev.status === 'closed') cls += ' is-closed';
        else if (ev.status === 'special') cls += ' is-special';
        if (ds === sc.date) cls += ' is-today';
        var bdg = ev.status === 'closed' ? (ev.custom ? '<em>臨休</em>' : '<em>休</em>') : (ev.status === 'special' ? '<em>' + ev.type.badge + '</em>' : '');
        html += '<button type="button" class="' + cls + '" data-sim-toggle="' + ds + '" title="クリックで臨時休業を切替">' + '<b>' + d + '</b>' + bdg + '</button>';
      }
      html += '</div>';
      calGridEl.innerHTML = html;
      if (calNoteEl) {
        calNoteEl.textContent = calToggleHint || '★ このカレンダーの日付をクリックすると臨時休業が切り替わり、右の CF7 予約フォーム・自動返信・Google データまで連動します。';
      }

      calGridEl.querySelectorAll('button[data-sim-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var dt = btn.getAttribute('data-sim-toggle');
          var cur = evaluateDay(dt, simCfg);
          if (simCfg.extraClosed[dt]) delete simCfg.extraClosed[dt];
          else if (simCfg.extraOpen[dt]) delete simCfg.extraOpen[dt];
          else if (cur.status === 'closed') simCfg.extraOpen[dt] = true;
          else simCfg.extraClosed[dt] = true;
          var after = evaluateDay(dt, simCfg);
          calToggleHint = '連動中：' + formatJaDate(dt, false) + ' を「' + after.reason + '」に変更 → CF7 予約・自動返信・Google JSON-LD が即時更新されました！';
          renderSim();
          pulseCards();
        });
      });

      // 3. Business Hours
      hoursBadgeEl.className = 'live-pill st-' + nowInfo.state;
      hoursBadgeEl.textContent = nowInfo.headline;
      var hRows = '';
      for (var dow = 1; dow <= 7; dow++) {
        var idx = dow % 7, sl = (cfg.hours && cfg.hours[idx]) || [];
        var txt = sl.length ? sl.map(function (s) {
          var cl2 = toMin(s.close) <= toMin(s.open) ? ('翌' + s.close.replace(/^0/, '')) : s.close.replace(/^0/, '');
          return s.open.replace(/^0/, '') + '〜' + cl2 + (s.lo ? ' (L.O. ' + s.lo.replace(/^0/, '') + ')' : '');
        }).join(' / ') : '休業';
        hRows += '<tr class="' + (idx === weekdayOf(sc.date) ? 'is-today-row' : '') + '"><th>' + DOW_JA[idx] + '</th><td>' + txt + '</td></tr>';
      }
      hoursTableEl.innerHTML = hRows;

      // 4. CF7 Date Picker
      var isOffNow = nowInfo.state === 'closed' || nowInfo.state === 'after' || nowInfo.state === 'before';
      var nextReply = nextOpenDate(sc.date, cfg);
      if (isOffNow) {
        cf7NoticeEl.hidden = false;
        cf7NoticeEl.textContent = (nowInfo.state === 'closed' ? '本日は休業日です。' : '現在は営業時間外です。') + 'フォームは送信いただけますが、ご返信は ' + formatJaDate(nextReply, false) + ' 以降となります。';
      } else {
        cf7NoticeEl.hidden = true;
      }

      var cf7Html = '<div class="mcal-row mcal-head">' + DOW_JA.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div><div class="mcal-days">';
      for (var e2 = 0; e2 < firstDow; e2++) cf7Html += '<span class="mcal-cell is-empty"></span>';
      for (var d2 = 1; d2 <= tot; d2++) {
        var ds2 = ymd(p.y, p.m, d2), ev2 = evaluateDay(ds2, cfg);
        var isPast = ds2 < sc.date, blocked = isPast || ev2.status === 'closed';
        var isSel = ds2 === selectedVisitDate && !blocked;
        var cCls = 'cf7-day' + (blocked ? ' is-blocked' : ' is-pickable') + (isSel ? ' is-selected' : '') + (ev2.status === 'special' && !blocked ? ' is-special' : '');
        cf7Html += '<button type="button" class="' + cCls + '" data-pick-date="' + ds2 + '" data-blocked="' + (blocked ? '1' : '0') + '" data-reason="' + (isPast ? '過去の日付' : ev2.reason) + '">' + d2 + '</button>';
      }
      cf7Html += '</div>';
      cf7GridEl.innerHTML = cf7Html;
      cf7SelectedEl.textContent = selectedVisitDate;
      cf7FeedbackEl.textContent = cf7Message || '日付をクリックして試してください（休業日・過去日は自動でブロック）。';
      cf7FeedbackEl.className = 'cf7-fb' + (cf7Message.indexOf('選べません') >= 0 ? ' is-err' : '');

      cf7GridEl.querySelectorAll('button[data-pick-date]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var dt = btn.getAttribute('data-pick-date');
          if (btn.getAttribute('data-blocked') === '1') {
            cf7Message = '× ' + formatJaDate(dt, false) + ' は「' + btn.getAttribute('data-reason') + '」のため選べません（送信時も拒否）。';
          } else {
            selectedVisitDate = dt;
            cf7Message = '✓ ' + formatJaDate(dt, false) + ' をご希望日として選択しました。';
          }
          renderSim();
        });
      });

      // 5. Auto-Reply Email
      var replyLine = isOffNow
        ? ('\n★ ' + (nowInfo.state === 'closed' ? '本日は休業日のため' : '現在は営業時間外のため') + '、ご返信は ' + formatJaDate(nextReply, false) + ' 以降となります。\n')
        : '\n（営業中の受信のため、休業案内の一文は自動で省略されます）\n';
      mailBodyEl.textContent = '見本 花子 様\n\n' + cfg.shopName + ' へのお問い合わせありがとうございます。' + replyLine + '\nご来店希望日：' + selectedVisitDate + '\n内容を確認のうえ、担当よりご連絡いたします。';

      // 6. Google JSON-LD Live Preview
      var dayMap = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      var specs = [];
      for (var dIdx = 0; dIdx < 7; dIdx++) {
        ((cfg.hours && cfg.hours[dIdx]) || []).forEach(function (s) {
          specs.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: dayMap[dIdx], opens: s.open, closes: s.close });
        });
      }
      var specials = [];
      for (var k = 0; k < 25; k++) {
        var sd = shiftYmd(sc.date, k), sev = evaluateDay(sd, cfg);
        if (sev.breakName || sev.holiday || (sev.custom && sev.status === 'closed')) {
          specials.push({ '@type': 'OpeningHoursSpecification', validFrom: sd, validThrough: sd, opens: '00:00', closes: '00:00' });
        }
        if (specials.length >= 4) break;
      }
      jsonLdEl.textContent = JSON.stringify({
        '@context': 'https://schema.org', '@type': cfg.schemaType,
        name: cfg.shopName, telephone: cfg.tel,
        openingHoursSpecification: specs.slice(0, 3),
        specialOpeningHoursSpecification: specials
      }, null, 2);
    }

    pBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        simPreset = b.getAttribute('data-sim-preset');
        simCfg = clonePreset(simPreset);
        if (simPreset === 'cafe') simScene = 'midnight';
        else if (simPreset === 'clinic') simScene = 'open';
        cf7Message = ''; calToggleHint = '';
        renderSim(); pulseCards();
      });
    });
    sBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        simScene = b.getAttribute('data-sim-scene');
        if (simScene === 'midnight') { simPreset = 'cafe'; simCfg = clonePreset('cafe'); }
        cf7Message = '';
        renderSim(); pulseCards();
      });
    });
    if (sendToStudioBtn) {
      sendToStudioBtn.addEventListener('click', function () { if (studioApi) studioApi.loadFromPreset(simPreset); });
    }
    renderSim();
  }

  /* --- B2. Live 2000–2099 Japanese Holiday Law Proof Explorer --- */
  function initHolidayExplorer() {
    var root = document.getElementById('holiday-proof');
    if (!root) return;
    var slider = document.getElementById('hp-year-slider');
    var yearOut = document.getElementById('hp-year-out');
    var countOut = document.getElementById('hp-count-out');
    var specialOut = document.getElementById('hp-special-out');
    var grid = document.getElementById('hp-grid');
    var jumps = root.querySelectorAll('[data-hp-year]');

    function renderYear(y) {
      y = Math.max(2000, Math.min(2099, Number(y)));
      slider.value = String(y);
      yearOut.textContent = y + '年';
      jumps.forEach(function (b) { b.classList.toggle('is-active', +b.getAttribute('data-hp-year') === y); });

      var hols = holidaysForYear(y);
      var keys = Object.keys(hols).sort();
      var subs = keys.filter(function (k) { return hols[k] === 'substitute_holiday'; });
      var cits = keys.filter(function (k) { return hols[k] === 'citizens_holiday'; });
      var verified = (y >= 2000 && y <= 2027) ? '（内閣府公表一覧と照合済み）' : '（現行の祝日法ルールから自動計算）';

      countOut.textContent = '祝日・休日 計 ' + keys.length + ' 日' + verified;
      var notes = [];
      if (cits.length) notes.push('★ 国民の休日あり：' + cits.map(function (d) { return formatJaDate(d, false); }).join('・'));
      if (subs.length) notes.push('振替休日 ' + subs.length + '日（' + subs.map(function (d) { var p = parseYmd(d); return p.m + '/' + p.d; }).join('・') + '）');
      specialOut.textContent = notes.length ? notes.join(' ／ ') : 'この年は日曜と重なる祝日がなく振替休日 0 日です。';

      grid.innerHTML = keys.map(function (k) {
        var p = parseYmd(k), key = hols[k], lbl = HOLIDAY_LABELS[key] || key;
        var cls = 'hp-item' + (key === 'citizens_holiday' ? ' is-cit' : (key === 'substitute_holiday' ? ' is-sub' : ''));
        return '<div class="' + cls + '"><span class="hp-date">' + p.m + '/' + p.d + ' (' + DOW_JA[weekdayOf(k)] + ')</span><b>' + lbl + '</b></div>';
      }).join('');
    }

    slider.addEventListener('input', function () { renderYear(slider.value); });
    jumps.forEach(function (b) { b.addEventListener('click', function () { renderYear(b.getAttribute('data-hp-year')); }); });
    renderYear(2026);
  }

  /* --- B3. Live Site Theme Color & WCAG 2.1 Contrast Simulator --- */
  function initThemeContrastSim() {
    var root = document.getElementById('theme-sim');
    if (!root) return;
    var preview = document.getElementById('ts-preview');
    var bgPick = document.getElementById('ts-bg');
    var closedBgPick = document.getElementById('ts-closed-bg');
    var closedInkPick = document.getElementById('ts-closed-ink');
    var ratioOut = document.getElementById('ts-contrast-out');
    var cssOut = document.getElementById('ts-css-out');
    var presets = root.querySelectorAll('[data-ts-preset]');

    var SITE_THEMES = {
      white:  { bg: '#ffffff', ink: '#1d2327', border: '#e2e6ec', closedBg: '#fde8e8', closedInk: '#b91c1c', label: '白系サイト' },
      warm:   { bg: '#f8f5ee', ink: '#2c221b', border: '#dfd6c5', closedBg: '#f9ded8', closedInk: '#9f2a1c', label: 'カフェ・和モダン' },
      dark:   { bg: '#111922', ink: '#f1f5f9', border: '#273545', closedBg: '#4c1d24', closedInk: '#fecaca', label: 'ダークテーマ' },
      lowcon: { bg: '#ffffff', ink: '#1d2327', border: '#e2e6ec', closedBg: '#fee2e2', closedInk: '#f87171', label: '読みにくい例（警告デモ）' }
    };

    function hexToRgb(hex) {
      var h = hex.replace('#', '');
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    function relLum(rgb) {
      var a = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    }
    function contrast(h1, h2) {
      var l1 = relLum(hexToRgb(h1)), l2 = relLum(hexToRgb(h2));
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    var curInk = '#1d2327', curBorder = '#e2e6ec';
    function applyColors() {
      var bg = bgPick.value, cbg = closedBgPick.value, cink = closedInkPick.value;
      var isDarkBg = relLum(hexToRgb(bg)) < 0.25;
      curInk = isDarkBg ? '#f1f5f9' : '#1d2327';
      curBorder = isDarkBg ? '#2c3c4e' : '#dfe4ea';

      preview.style.setProperty('--ts-bg', bg);
      preview.style.setProperty('--ts-ink', curInk);
      preview.style.setProperty('--ts-border', curBorder);
      preview.style.setProperty('--ts-cbg', cbg);
      preview.style.setProperty('--ts-cink', cink);

      var ratio = contrast(cbg, cink);
      var rStr = ratio.toFixed(2) + ' : 1';
      if (ratio >= 7) {
        ratioOut.className = 'ts-badge is-ok';
        ratioOut.textContent = 'コントラスト比 ' + rStr + '（WCAG AAA 合格 — はっきり読めます）';
      } else if (ratio >= 4.5) {
        ratioOut.className = 'ts-badge is-ok';
        ratioOut.textContent = 'コントラスト比 ' + rStr + '（WCAG AA 合格 — 読みやすい配色です）';
      } else {
        ratioOut.className = 'ts-badge is-warn';
        ratioOut.textContent = '⚠ コントラスト比 ' + rStr + '（文字が読みにくいです — 設定画面でも自動で警告します）';
      }
      cssOut.textContent = '.bdcal { --bdcal-closed-bg: ' + cbg + '; --bdcal-closed-color: ' + cink + '; }';
    }

    presets.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-ts-preset'), t = SITE_THEMES[k];
        if (!t) return;
        presets.forEach(function (x) { x.classList.toggle('is-active', x === b); });
        bgPick.value = t.bg; closedBgPick.value = t.closedBg; closedInkPick.value = t.closedInk;
        applyColors();
      });
    });
    [bgPick, closedBgPick, closedInkPick].forEach(function (el) { el.addEventListener('input', applyColors); });
    applyColors();
  }

  /* --- D2. 10-Second Honest Fit Diagnosis (Even recommends Free-only when appropriate!) --- */
  function initFitDiagnosis() {
    var root = document.getElementById('fit-diag');
    if (!root) return;
    var checks = root.querySelectorAll('input[type="checkbox"]');
    var sitesSel = document.getElementById('fd-sites');
    var titleEl = document.getElementById('fd-title');
    var descEl = document.getElementById('fd-desc');
    var listEl = document.getElementById('fd-list');
    var ctaEl = document.getElementById('fd-cta');

    function evaluate() {
      var picked = [];
      checks.forEach(function (c) { if (c.checked) picked.push(c.value); });
      var sites = sitesSel ? sitesSel.value : '1';

      if (picked.length === 0) {
        titleEl.textContent = 'いまの条件なら「無料版」だけで十分です';
        descEl.textContent = '定休日・日本の祝日自動計算・臨時休業のクリック入力・月送り・色設定はすべて無料版に含まれています。まずは無料版だけでお使いください。';
        listEl.innerHTML = '<li>WordPress.org 公式ディレクトリから永久無料で利用可能</li><li>将来「午前のみ」や SNS 画像が必要になったときに Pro を足せます</li>';
        ctaEl.textContent = '無料版を入れる（WordPress.org）';
        ctaEl.href = 'https://ja.wordpress.org/plugins/eigyo-calendar/';
        ctaEl.className = 'btn btn-main';
        return;
      }

      var featureNames = {
        types: '営業区分（午前のみ・予約のみ等の色分け）と休業お知らせバー',
        hours: '営業時間表・「ただいま営業中」表示・Google 向け営業時間データ',
        image: '店舗ロゴ＆QR入り SNS 画像（10デザイン）と A4 縦横年間 PDF',
        cf7:   'Contact Form 7 休業日ブロック＆休業中の自動返信メール',
        multi: '最大 20 店舗の別カレンダー＆毎年くり返す長期休暇'
      };
      var planText = sites === '1'
        ? '1サイト（年額 $29・約4,400円 ／ 買い切り $59・約8,900円）'
        : (sites === '5'
          ? '5サイト（年額 $59・約8,900円 ／ 買い切り $119・約17,900円）'
          : 'サイト数無制限（年額 $99・約14,900円 ／ 買い切り $199・約29,900円）');

      titleEl.textContent = 'おすすめ：営業日カレンダー Pro — ' + planText;
      descEl.textContent = '選ばれた ' + picked.length + ' つの手間は、Pro を足すだけで 1 つの設定画面からまとめて自動化できます。まずはカード不要の 14 日間お試しで実感してみてください。';
      listEl.innerHTML = picked.map(function (k) { return '<li>' + featureNames[k] + '</li>'; }).join('');
      ctaEl.textContent = 'Pro を 14 日間無料で試す（カード不要）';
      ctaEl.href = 'https://checkout.freemius.com/plugin/44582/plan/78517/?trial=free';
      ctaEl.className = 'btn btn-amber';
    }

    checks.forEach(function (c) { c.addEventListener('change', evaluate); });
    if (sitesSel) sitesSel.addEventListener('change', evaluate);
    evaluate();
  }

  /* --- I2. Subtle Scroll-Reveal Observer --- */
  function initScrollReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* --- C. Interactive Before/After Drag Comparison Slider --- */
  function initCompareSlider() {
    var box = document.getElementById('ba-slider');
    if (!box) return;
    var range = document.getElementById('ba-range');
    var overlay = document.getElementById('ba-overlay');
    var handle = document.getElementById('ba-handle');
    function setPct(v) {
      v = Math.max(5, Math.min(95, Number(v)));
      overlay.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)';
      handle.style.left = v + '%';
    }
    range.addEventListener('input', function () { setPct(range.value); });
    setPct(range.value);
  }

  /* --- D. 10-Design Spotlight Gallery -> 1-Click Load into Studio --- */
  function initDesignSpotlight() {
    var root = document.getElementById('designs');
    if (!root) return;
    var cards = root.querySelectorAll('[data-design-pick]');
    cards.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-design-pick');
        if (studioApi) studioApi.loadTheme(key);
      });
    });
  }

  /* --- E. Transparent ROI Calculator --- */
  function initRoiCalculator() {
    var root = document.getElementById('roi-calc');
    if (!root) return;
    var minSlider = document.getElementById('roi-img-min');
    var replySlider = document.getElementById('roi-reply-cnt');
    var siteSlider = document.getElementById('roi-sites');
    var minVal = document.getElementById('roi-img-min-val');
    var replyVal = document.getElementById('roi-reply-cnt-val');
    var siteVal = document.getElementById('roi-sites-val');
    var hoursOut = document.getElementById('roi-hours-out');
    var perDayOut = document.getElementById('roi-perday-out');
    var planOut = document.getElementById('roi-plan-out');
    var formulaOut = document.getElementById('roi-formula-out');

    function calc() {
      var imgMin = +minSlider.value, repCnt = +replySlider.value, sites = +siteSlider.value;
      minVal.textContent = imgMin + '分 / 月';
      replyVal.textContent = repCnt + '件 / 月';
      siteVal.textContent = sites >= 6 ? '6サイト以上（制作会社など）' : (sites + 'サイト');
      var annualMin = (imgMin + repCnt * 5) * 12 * sites;
      var annualHrs = (annualMin / 60).toFixed(1);
      hoursOut.textContent = annualHrs + ' 時間 / 年';

      var planName, aUsd, aYen, lUsd, lYen;
      if (sites === 1) { planName = '1サイト'; aUsd = 29; aYen = 4400; lUsd = 59; lYen = 8900; }
      else if (sites <= 5) { planName = '5サイト'; aUsd = 59; aYen = 8900; lUsd = 119; lYen = 17900; }
      else { planName = 'サイト数無制限'; aUsd = 99; aYen = 14900; lUsd = 199; lYen = 29900; }

      perDayOut.textContent = '1日あたり 約' + Math.round(aYen / 365) + '円';
      planOut.textContent = 'おすすめ：' + planName + '（年額 $' + aUsd + '・約' + aYen.toLocaleString() + '円 ／ 買い切り $' + lUsd + '・約' + lYen.toLocaleString() + '円）';
      formulaOut.textContent = '計算の内訳：（画像作成 ' + imgMin + '分 ＋ 予約対応 ' + repCnt + '件×5分）× 12か月 × ' + sites + 'サイト ＝ 年間 ' + annualMin + '分（' + annualHrs + '時間）。買い切りは年額約2年分で追加費用なし。';
    }
    [minSlider, replySlider, siteSlider].forEach(function (el) { el.addEventListener('input', calc); });
    calc();
  }

  /* --- F. Interactive Freemius English Checkout Hotspots --- */
  function initCheckoutGuide() {
    var root = document.getElementById('checkout-guide');
    if (!root) return;
    var pins = root.querySelectorAll('[data-pin]');
    var items = root.querySelectorAll('[data-pin-item]');
    function activate(id) {
      pins.forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-pin') === id); });
      items.forEach(function (it) { it.classList.toggle('is-active', it.getAttribute('data-pin-item') === id); });
    }
    pins.forEach(function (p) { p.addEventListener('click', function () { activate(p.getAttribute('data-pin')); }); p.addEventListener('mouseenter', function () { activate(p.getAttribute('data-pin')); }); });
    items.forEach(function (it) { it.addEventListener('click', function () { activate(it.getAttribute('data-pin-item')); }); it.addEventListener('mouseenter', function () { activate(it.getAttribute('data-pin-item')); }); });
    activate('1');
  }

  /* --- G. Comparison Matrix Filter --- */
  function initComparisonFilter() {
    var root = document.getElementById('compare-matrix');
    if (!root) return;
    var btns = root.querySelectorAll('[data-cmp-cat]');
    var rows = root.querySelectorAll('tbody tr[data-cat]');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-cmp-cat');
        btns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        rows.forEach(function (r) { r.hidden = (cat !== 'all' && r.getAttribute('data-cat') !== cat); });
      });
    });
  }

  /* --- H. Lightbox --- */
  function initLightbox() {
    var imgs = document.querySelectorAll('.shot img:not(.no-lb), .phone img');
    if (!imgs.length) return;
    var dlg = document.createElement('div');
    dlg.className = 'lb'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', '画面写真の拡大表示');
    dlg.hidden = true;
    dlg.innerHTML = '<div class="lb-bg"></div><figure class="lb-box"><button type="button" class="lb-close" aria-label="閉じる">×</button><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(dlg);
    var lbImg = dlg.querySelector('img'), lbCap = dlg.querySelector('figcaption'), closeBtn = dlg.querySelector('.lb-close');
    function close() { dlg.hidden = true; document.body.style.overflow = ''; }
    closeBtn.addEventListener('click', close);
    dlg.querySelector('.lb-bg').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (!dlg.hidden && e.key === 'Escape') close(); });
    imgs.forEach(function (img) {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', function () {
        lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt || ''; lbCap.textContent = img.alt || '';
        dlg.hidden = false; document.body.style.overflow = 'hidden'; closeBtn.focus();
      });
    });
  }

  /* --- I. Scroll-spy nav --- */
  function initScrollNav() {
    var navLinks = document.querySelectorAll('nav.top-nav a[href^="#"]');
    if (!navLinks.length || typeof IntersectionObserver === 'undefined') return;
    var map = {};
    navLinks.forEach(function (a) { var id = a.getAttribute('href').slice(1); var sec = document.getElementById(id); if (sec) map[id] = { a: a, sec: sec }; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          navLinks.forEach(function (a) { a.classList.remove('is-cur'); });
          map[en.target.id].a.classList.add('is-cur');
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    for (var k in map) obs.observe(map[k].sec);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
