/* Taqweem - Hijri / Gregorian date converter.
   Umm al-Qura month lengths for 1356-1500 AH ('1' = 30 days, '0' = 29 days). */
(function (root) {
  'use strict';

  var UQ = '001010110010101010101011110100100110111010010010101010101011101010101010101010101010101010101011101010101110101010101011101010101010101010101010101010101011101010110110101010101010101001010111010101001011010101010101101010110011101010100110010011101010100101011011101010101010010101010101101010101010101101001010101101100101010110101010101010101010101100101110110010101011001010101011011010101010101010101011101010110100101010101011001010101011101000101011101010100110101101001010101110100101010110101010101010110101010101010110110100101011010101001010111010100101011101010010011011101001001101101010101010101101010101010101101010100101101101010010101110101001010110110100100110111010010011011011001001011101010100101101101010100101101011010100101011101010010101101101010010111101001000111101100100011101101010010101101101001010101101011010010101101101001001110110100100111011010010011011011001010101011010101001011101010100101101101010010101101100101010101101010101010101101100101001101110010010101110101001010111010100101011011010010101011010101010101011010110010101011101001001011101100100101110101010010110110101001010110110101001010110110100101010111010010101011100101010011101010101001101011010100101011101010010011011101001001101110100100110110101010011010110101010101010101101010010110110101001010111010100100111101010010101101101001010101101010101001101101100100110101110010010110110101010010110101101001010110110100101010111010010010111011001001011011100100101101101010010101101011001010101011011010010101101101001001101110100100110110110010011010111001010101011010101001011011010100101011101010010101101101001010101101011001010101101100101001101110010010101110101001010111010100101011011001010101011010101010101010110110010010111';
  var UQ_FIRST_YEAR = 1356;
  var UQ_LAST_YEAR = 1500;
  var UQ_FIRST_JDN = 2428606; /* 1 Muharram 1356 AH = 13 March 1937 */

  /* The table is checked against the published Umm al-Qura dates from
     1 Muharram 1365 AH onward; earlier entries are not used. */
  var SUPPORT_FIRST_YEAR = 1365;

  var MONTH_START = (function () {
    var out = [0], i;
    for (i = 0; i < UQ.length; i++) {
      out.push(out[i] + (UQ.charAt(i) === '1' ? 30 : 29));
    }
    return out;
  })();

  function gregToJDN(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy +
      Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function jdnToGreg(jdn) {
    var a = jdn + 32044;
    var b = Math.floor((4 * a + 3) / 146097);
    var c = a - Math.floor(146097 * b / 4);
    var d = Math.floor((4 * c + 3) / 1461);
    var e = c - Math.floor(1461 * d / 4);
    var m = Math.floor((5 * e + 2) / 153);
    return {
      year: 100 * b + d - 4800 + Math.floor(m / 10),
      month: m + 3 - 12 * Math.floor(m / 10),
      day: e - Math.floor((153 * m + 2) / 5) + 1
    };
  }

  function monthIndex(y, m) { return (y - UQ_FIRST_YEAR) * 12 + (m - 1); }

  var SUPPORT_FIRST_JDN = UQ_FIRST_JDN + MONTH_START[monthIndex(SUPPORT_FIRST_YEAR, 1)];
  var SUPPORT_LAST_JDN = UQ_FIRST_JDN + MONTH_START[MONTH_START.length - 1] - 1;

  function inRange(jdn) {
    return jdn >= SUPPORT_FIRST_JDN && jdn <= SUPPORT_LAST_JDN;
  }

  function hijriFromJDN(jdn) {
    var days = jdn - UQ_FIRST_JDN;
    var lo = 0, hi = MONTH_START.length - 1, mid;
    while (lo < hi) {
      mid = Math.ceil((lo + hi) / 2);
      if (MONTH_START[mid] <= days) lo = mid; else hi = mid - 1;
    }
    return {
      year: UQ_FIRST_YEAR + Math.floor(lo / 12),
      month: (lo % 12) + 1,
      day: days - MONTH_START[lo] + 1
    };
  }

  function jdnFromHijri(y, m, d) {
    return UQ_FIRST_JDN + MONTH_START[monthIndex(y, m)] + d - 1;
  }

  function toHijri(y, m, d, offset) {
    return hijriFromJDN(gregToJDN(y, m, d) + (offset || 0));
  }

  function toGreg(y, m, d, offset) {
    return jdnToGreg(jdnFromHijri(y, m, d) - (offset || 0));
  }

  function daysInHijriMonth(y, m) {
    return UQ.charAt(monthIndex(y, m)) === '1' ? 30 : 29;
  }

  function daysInGregMonth(y, m) {
    return gregToJDN(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - gregToJDN(y, m, 1);
  }

  function weekday(jdn) { return (jdn + 1) % 7; } /* 0 = Sunday */

  var MONTHS_H = {
    ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
      'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
    en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula',
      'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah']
  };
  var MONTHS_G = {
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس',
      'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
      'September', 'October', 'November', 'December']
  };
  var DOW = {
    ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  };
  var DOW_SHORT = {
    ar: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  };

  var Api = {
    UQ_FIRST_YEAR: UQ_FIRST_YEAR,
    UQ_LAST_YEAR: UQ_LAST_YEAR,
    SUPPORT_FIRST_YEAR: SUPPORT_FIRST_YEAR,
    SUPPORT_FIRST_JDN: SUPPORT_FIRST_JDN,
    SUPPORT_LAST_JDN: SUPPORT_LAST_JDN,
    gregToJDN: gregToJDN,
    jdnToGreg: jdnToGreg,
    hijriFromJDN: hijriFromJDN,
    jdnFromHijri: jdnFromHijri,
    toHijri: toHijri,
    toGreg: toGreg,
    daysInHijriMonth: daysInHijriMonth,
    daysInGregMonth: daysInGregMonth,
    weekday: weekday,
    inRange: inRange,
    MONTHS_H: MONTHS_H,
    MONTHS_G: MONTHS_G,
    DOW: DOW,
    DOW_SHORT: DOW_SHORT
  };
  root.Taqweem = Api;
  if (typeof module !== 'undefined' && module.exports) module.exports = Api;

  /* ---------- interface ---------- */

  if (typeof document === 'undefined') return;
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('calGrid')) return;
    start();
  });

  var TEXT = {
    ar: {
      name: 'تقويم', tag: 'محوّل التاريخ الهجري والميلادي', today: 'اليوم',
      greg: 'ميلادي', hijri: 'هجري', day: 'يوم', month: 'شهر', year: 'سنة',
      resultHijri: 'التاريخ الهجري', resultGreg: 'التاريخ الميلادي',
      copy: 'نسخ', copied: 'تم النسخ', adjust: 'ضبط التاريخ',
      hint: 'التقويم مبني على تقويم أم القرى؛ قد يفرق يوماً عن رؤية الهلال في بلدك.',
      byline: 'إنشاء أحمد سيد', ah: 'هـ', lang: 'EN', dir: 'rtl',
      dash: ' – '
    },
    en: {
      name: 'Taqweem', tag: 'Hijri and Gregorian date converter', today: 'Today',
      greg: 'Gregorian', hijri: 'Hijri', day: 'Day', month: 'Month', year: 'Year',
      resultHijri: 'Hijri date', resultGreg: 'Gregorian date',
      copy: 'Copy', copied: 'Copied', adjust: 'Date adjustment',
      hint: 'Based on the Umm al-Qura calendar; local moon sighting can differ by a day.',
      byline: 'Built by Ahmed Sayed', ah: 'AH', lang: 'ع', dir: 'ltr',
      dash: ' - '
    }
  };

  var state = { lang: 'ar', src: 'greg', offset: 0, sel: null, view: null, today: null };
  var STORE_KEY = 'taqweem.v1';

  function $(id) { return document.getElementById(id); }
  function t() { return TEXT[state.lang]; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function load() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved.lang === 'ar' || saved.lang === 'en') state.lang = saved.lang;
      if (typeof saved.offset === 'number' && saved.offset >= -2 && saved.offset <= 2) {
        state.offset = saved.offset;
      }
    } catch (e) { /* first run */ }
  }

  function save() {
    try {
      root.localStorage && root.localStorage.setItem(STORE_KEY,
        JSON.stringify({ lang: state.lang, offset: state.offset }));
    } catch (e) { /* storage off */ }
  }

  function hijriText(h, withYear) {
    var name = MONTHS_H[state.lang][h.month - 1];
    if (!withYear) return h.day + ' ' + name;
    return h.day + ' ' + name + ' ' + h.year + ' ' + t().ah;
  }

  function gregText(g, withYear) {
    var name = MONTHS_G[state.lang][g.m - 1];
    return withYear ? g.d + ' ' + name + ' ' + g.y : g.d + ' ' + name;
  }

  function start() {
    var now = new Date();
    state.today = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    state.sel = { y: state.today.y, m: state.today.m, d: state.today.d };
    state.view = { y: state.today.y, m: state.today.m };
    load();
    bind();
    renderAll();
  }

  function bind() {
    $('langBtn').addEventListener('click', function () {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      save();
      renderAll();
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (tab) {
      tab.addEventListener('click', function () {
        state.src = tab.getAttribute('data-src');
        renderAll();
      });
    });
    $('selDay').addEventListener('change', onPick);
    $('selMonth').addEventListener('change', onPick);
    $('selYear').addEventListener('change', onPick);
    $('prevMonth').addEventListener('click', function () { shiftView(-1); });
    $('nextMonth').addEventListener('click', function () { shiftView(1); });
    $('adjMinus').addEventListener('click', function () { setOffset(state.offset - 1); });
    $('adjPlus').addEventListener('click', function () { setOffset(state.offset + 1); });
    $('copyBtn').addEventListener('click', copyDate);
  }

  function setOffset(next) {
    if (next < -2 || next > 2) return;
    state.offset = next;
    save();
    renderAll();
  }

  function shiftView(step) {
    var m = state.view.m + step, y = state.view.y;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    var jdn = gregToJDN(y, m, 1);
    if (!inRange(jdn)) return;
    state.view = { y: y, m: m };
    renderAll();
  }

  function onPick() {
    var y = parseInt($('selYear').value, 10);
    var m = parseInt($('selMonth').value, 10);
    var d = parseInt($('selDay').value, 10);
    var greg;
    if (state.src === 'greg') {
      var maxDay = daysInGregMonth(y, m);
      if (d > maxDay) d = maxDay;
      greg = { y: y, m: m, d: d };
    } else {
      var maxHijri = daysInHijriMonth(y, m);
      if (d > maxHijri) d = maxHijri;
      greg = toGreg(y, m, d, state.offset);
    }
    state.sel = { y: greg.year, m: greg.month, d: greg.day };
    state.view = { y: greg.year, m: greg.month };
    renderAll();
  }

  function pickCell(y, m, d) {
    state.sel = { y: y, m: m, d: d };
    renderAll();
  }

  function copyDate() {
    var h = toHijri(state.sel.y, state.sel.m, state.sel.d, state.offset);
    var text = hijriText(h, true) + ' / ' + gregText(state.sel, true);
    var done = function () { toast(t().copied); };
    if (root.navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
    } else {
      legacyCopy(text);
      done();
    }
  }

  function legacyCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (e) { /* nothing else to try */ }
    document.body.removeChild(area);
  }

  var toastTimer = null;
  function toast(message) {
    var el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    if (toastTimer) root.clearTimeout(toastTimer);
    toastTimer = root.setTimeout(function () { el.classList.remove('show'); }, 1600);
  }

  function renderAll() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = t().dir;
    $('appName').textContent = t().name;
    $('appTag').textContent = t().tag;
    $('langBtn').textContent = t().lang;
    $('todayLabel').textContent = t().today;
    $('lblDay').textContent = t().day;
    $('lblMonth').textContent = t().month;
    $('lblYear').textContent = t().year;
    $('tabGreg').textContent = t().greg;
    $('tabHijri').textContent = t().hijri;
    $('adjLabel').textContent = t().adjust;
    $('adjHint').textContent = t().hint;
    $('byline').textContent = t().byline;
    $('copyBtn').textContent = t().copy;
    var rtl = t().dir === 'rtl';
    $('prevMonth').textContent = rtl ? '\u203a' : '\u2039';
    $('nextMonth').textContent = rtl ? '\u2039' : '\u203a';
    $('adjValue').textContent = (state.offset > 0 ? '+' : '') + state.offset;
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (tab) {
      var on = tab.getAttribute('data-src') === state.src;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderToday();
    renderPickers();
    renderResult();
    renderGrid();
  }

  function renderToday() {
    var h = toHijri(state.today.y, state.today.m, state.today.d, state.offset);
    $('todayHijri').textContent = hijriText(h, true);
    $('todayGreg').textContent = gregText(state.today, true);
    $('todayDow').textContent = DOW[state.lang][weekday(gregToJDN(state.today.y, state.today.m, state.today.d))];
  }

  function fillSelect(el, items, selected) {
    var html = '', i;
    for (i = 0; i < items.length; i++) {
      html += '<option value="' + items[i].value + '"' +
        (items[i].value === selected ? ' selected' : '') + '>' + items[i].label + '</option>';
    }
    el.innerHTML = html;
  }

  function range(from, to) {
    var out = [];
    for (var i = from; i <= to; i++) out.push(i);
    return out;
  }

  function renderPickers() {
    var hijri = state.src === 'hijri';
    var sel = hijri ? toHijri(state.sel.y, state.sel.m, state.sel.d, state.offset)
      : { year: state.sel.y, month: state.sel.m, day: state.sel.d };
    var years = hijri ? range(SUPPORT_FIRST_YEAR, UQ_LAST_YEAR) : range(1946, 2077);
    var months = hijri ? MONTHS_H[state.lang] : MONTHS_G[state.lang];
    var dayCount = hijri ? daysInHijriMonth(sel.year, sel.month) : daysInGregMonth(sel.year, sel.month);

    fillSelect($('selDay'), range(1, dayCount).map(function (d) {
      return { value: d, label: pad(d) };
    }), sel.day);
    fillSelect($('selMonth'), months.map(function (name, i) {
      return { value: i + 1, label: name };
    }), sel.month);
    fillSelect($('selYear'), years.map(function (y) {
      return { value: y, label: String(y) };
    }), sel.year);
  }

  function renderResult() {
    var h = toHijri(state.sel.y, state.sel.m, state.sel.d, state.offset);
    var dow = DOW[state.lang][weekday(gregToJDN(state.sel.y, state.sel.m, state.sel.d))];
    if (state.src === 'greg') {
      $('resultLabel').textContent = t().resultHijri;
      $('resultMain').textContent = hijriText(h, true);
      $('resultSub').textContent = dow + t().dash + gregText(state.sel, true);
    } else {
      $('resultLabel').textContent = t().resultGreg;
      $('resultMain').textContent = gregText(state.sel, true);
      $('resultSub').textContent = dow + t().dash + hijriText(h, true);
    }
  }

  function renderGrid() {
    var grid = $('calGrid');
    var dowRow = $('dowRow');
    var names = DOW_SHORT[state.lang];
    var html = '', i;

    dowRow.innerHTML = names.map(function (n) { return '<span>' + n + '</span>'; }).join('');

    var first = gregToJDN(state.view.y, state.view.m, 1);
    var lead = weekday(first);
    var count = daysInGregMonth(state.view.y, state.view.m);

    for (i = 0; i < lead; i++) html += '<span class="cell is-blank"></span>';
    for (i = 1; i <= count; i++) {
      var jdn = first + i - 1;
      var h = hijriFromJDN(jdn + state.offset);
      var cls = 'cell';
      if (state.view.y === state.today.y && state.view.m === state.today.m && i === state.today.d) {
        cls += ' is-today';
      }
      if (state.view.y === state.sel.y && state.view.m === state.sel.m && i === state.sel.d) {
        cls += ' is-sel';
      }
      html += '<button type="button" class="' + cls + '" data-d="' + i + '">' +
        i + '<small>' + h.day + '</small></button>';
    }
    grid.innerHTML = html;

    Array.prototype.forEach.call(grid.querySelectorAll('.cell[data-d]'), function (cell) {
      cell.addEventListener('click', function () {
        pickCell(state.view.y, state.view.m, parseInt(cell.getAttribute('data-d'), 10));
      });
    });

    $('calTitle').textContent = MONTHS_G[state.lang][state.view.m - 1] + ' ' + state.view.y;
    var firstH = hijriFromJDN(first + state.offset);
    var lastH = hijriFromJDN(first + count - 1 + state.offset);
    var hNames = MONTHS_H[state.lang];
    var sub = firstH.month === lastH.month
      ? hNames[firstH.month - 1] + ' ' + firstH.year
      : hNames[firstH.month - 1] + t().dash + hNames[lastH.month - 1] + ' ' + lastH.year;
    $('calSub').textContent = sub;
  }
})(typeof window !== 'undefined' ? window : this);
