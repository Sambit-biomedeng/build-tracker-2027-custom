/* 2027 Build Tracker — core utilities, astronomy helpers, editable state and profile. */
(function () {
  'use strict';

  const T = (window.T27 = window.T27 || {});
  const A = window.ASTRO;

  T.YEAR = 2027;
  T.YEAR_START = '2027-01-01';
  T.YEAR_END = '2027-12-31';
  T.STORAGE_KEY = 'build-year-2027-v1';
  T.MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  T.MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  T.WEEKDAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  T.WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  T.PLANET_ORDER = ['me', 've', 'ma', 'ju', 'sa', 'ur', 'ne', 'pl'];
  T.SKY_ORDER = ['su', 'mo', 'me', 've', 'ma', 'ju', 'sa', 'ur', 'ne', 'pl'];
  T.NO_MOON_ORDER = ['su', 'me', 've', 'ma', 'ju', 'sa', 'ur', 'ne', 'pl'];
  T.BODY = {};
  A.meta.bodies.forEach(function (b) { T.BODY[b.key] = b; });
  T.SIGNS = A.meta.signs;

  // Derived profile fields, filled by T.deriveFromState() once state is loaded.
  T.PILLAR_META = {};
  T.HABITS = [];
  T.PHASES = [];
  T.BIRTHDAY = '2027-08-09';
  T.AGE_BEFORE = 26;
  T.AGE_TURNS = 27;

  let astroEventsCache = null;

  // ---------------------------------------------------------------------------
  // Dates & formatting (all dates are local calendar dates, never UTC-shifted)
  // ---------------------------------------------------------------------------

  function pad2(n) { return String(n).padStart(2, '0'); }
  T.pad2 = pad2;

  function parseDate(s) {
    const p = s.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2], 12, 0, 0);
  }
  T.parseDate = parseDate;
  T.toISO = function (d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  T.todayISO = function () { return T.toISO(new Date()); };
  T.addDays = function (s, n) { const d = parseDate(s); d.setDate(d.getDate() + n); return T.toISO(d); };
  T.diffDays = function (a, b) {
    const pa = a.split('-').map(Number), pb = b.split('-').map(Number);
    return Math.round((Date.UTC(pa[0], pa[1] - 1, pa[2]) - Date.UTC(pb[0], pb[1] - 1, pb[2])) / 86400000);
  };
  T.fmtDateLong = function (s) {
    const d = parseDate(s);
    return T.WEEKDAYS_LONG[d.getDay()] + ', ' + d.getDate() + ' ' + T.MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  };
  T.fmtDateShort = function (s) {
    const d = parseDate(s);
    return d.getDate() + ' ' + T.MONTHS_SHORT[d.getMonth()] + ' ' + d.getFullYear();
  };
  T.fmtDateShortWd = function (s) {
    const d = parseDate(s);
    return T.WEEKDAYS_SHORT[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + T.MONTHS_SHORT[d.getMonth()] + ' ' + d.getFullYear();
  };
  T.fmtDayMonth = function (s) {
    const d = parseDate(s);
    return d.getDate() + ' ' + T.MONTHS_SHORT[d.getMonth()];
  };
  T.fmtDayMonthLong = function (s) {
    const d = parseDate(s);
    return d.getDate() + ' ' + T.MONTHS[d.getMonth()];
  };
  T.fmtMonthYear = function (monthKey) {
    const p = monthKey.split('-').map(Number);
    return T.MONTHS[p[1] - 1] + ' ' + p[0];
  };
  T.fmtRange = function (a, b) {
    if (a === b) return T.fmtDayMonth(a);
    if (a.slice(0, 7) === b.slice(0, 7)) {
      return parseInt(a.slice(8), 10) + '–' + parseInt(b.slice(8), 10) + ' ' + T.MONTHS_SHORT[parseInt(a.slice(5, 7), 10) - 1];
    }
    return T.fmtDayMonth(a) + ' – ' + T.fmtDayMonth(b);
  };
  // Phase-style ranges without the year: "23 Jul – 9 Aug" / "2–9 Aug"
  T.fmtRangeLong = function (a, b) {
    if (a === b) return T.fmtDayMonth(a);
    const da = parseDate(a), db = parseDate(b);
    if (da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear()) {
      return da.getDate() + '–' + db.getDate() + ' ' + T.MONTHS_SHORT[da.getMonth()];
    }
    return T.fmtDayMonth(a) + ' – ' + T.fmtDayMonth(b);
  };
  T.fmtRangeShort = function (a, b) {
    const da = parseDate(a), db = parseDate(b);
    const dd = function (d) { return pad2(d.getDate()); };
    if (a === b) return dd(da) + ' ' + T.MONTHS_SHORT[da.getMonth()].toUpperCase();
    if (da.getMonth() === db.getMonth() && da.getFullYear() === db.getFullYear()) {
      return dd(da) + '–' + dd(db) + ' ' + T.MONTHS_SHORT[da.getMonth()].toUpperCase();
    }
    return dd(da) + ' ' + T.MONTHS_SHORT[da.getMonth()].toUpperCase() + ' – ' + dd(db) + ' ' + T.MONTHS_SHORT[db.getMonth()].toUpperCase();
  };
  T.dayOfYear = function (date, year) {
    const y = year || parseInt(date.slice(0, 4), 10);
    return T.diffDays(date, y + '-01-01') + 1;
  };
  T.clamp = function (n, lo, hi) { return Math.max(lo, Math.min(hi, n)); };

  // ISO week (Monday start), key like 2027-W01.
  T.isoWeekKey = function (date) {
    const d = parseDate(date);
    const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = utc.getUTCDay() || 7;
    utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
    const week = Math.ceil((((utc - yearStart) / 86400000) + 1) / 7);
    return utc.getUTCFullYear() + '-W' + pad2(week);
  };
  T.isoWeekRange = function (date) {
    const d = parseDate(date);
    const dow = (d.getDay() + 6) % 7;
    const mon = T.addDays(date, -dow);
    return { start: mon, end: T.addDays(mon, 6), number: parseInt(T.isoWeekKey(date).split('W')[1], 10) };
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  T.esc = esc;
  T.uid = function (prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6); };

  T.degLabel = function (deg) {
    let d = ((Number(deg) % 30) + 30) % 30;
    let whole = Math.floor(d);
    let min = Math.round((d - whole) * 60);
    if (min === 60) { whole += 1; min = 0; }
    return whole + '°' + pad2(min) + '′';
  };

  T.numberWord = function (n) {
    n = Math.round(Number(n));
    if (!isFinite(n) || n < 0 || n > 99) return String(n);
    const ones = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    if (n < 20) return ones[n];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const rest = n % 10;
    return tens[Math.floor(n / 10)] + (rest ? '-' + ones[rest].toLowerCase() : '');
  };
  T.ordinal = function (n) {
    const i = Math.abs(n) % 100, j = i % 10;
    return n + ((i >= 11 && i <= 13) ? 'th' : j === 1 ? 'st' : j === 2 ? 'nd' : j === 3 ? 'rd' : 'th');
  };

  // ---------------------------------------------------------------------------
  // Number / north-star helpers
  // ---------------------------------------------------------------------------

  T.formatNumber = function (n, locale) {
    const num = Number(n);
    if (!isFinite(num)) return '0';
    try {
      return new Intl.NumberFormat(locale || 'en-IN', { maximumFractionDigits: 2 }).format(num);
    } catch (e) {
      return String(num);
    }
  };
  T.prefixFor = function (pillarKey) {
    return pillarKey === 'wealth' ? String((T.state && T.state.setup.currency) || '') : '';
  };
  T.suffixFor = function (pillarKey) {
    return pillarKey === 'wealth' ? '' : String((T.state && T.state.pillars[pillarKey].northStar.unit) || '');
  };
  T.nsValueLabel = function (pillarKey, value) {
    const prefix = T.prefixFor(pillarKey);
    const suffix = T.suffixFor(pillarKey);
    const locale = prefix ? ((T.state && T.state.setup.locale) || 'en-IN') : 'en-US';
    return (prefix ? prefix + ' ' : '') + T.formatNumber(value, locale) + (suffix ? ' ' + suffix : '');
  };
  T.northStarPct = function (ns) {
    const start = Number(ns.start) || 0, cur = Number(ns.current) || 0, target = Number(ns.target) || 0;
    if (target === start) return target === 0 ? 0 : (cur >= target ? 100 : 0);
    const raw = ((cur - start) / (target - start)) * 100;
    return Math.round(T.clamp(raw, 0, 100));
  };
  T.milestonePct = function (pillar) {
    if (!pillar.milestones.length) return 0;
    return Math.round((pillar.milestones.filter(function (m) { return m.done; }).length / pillar.milestones.length) * 100);
  };
  T.pillarNextMilestone = function (pillar) {
    const open = pillar.milestones.filter(function (m) { return !m.done; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    return open[0] || null;
  };
  T.pillarById = function (id) { return T.state.pillars[id]; };
  T.sortedMilestones = function (pillar) {
    return pillar.milestones.slice().sort(function (a, b) { return a.date.localeCompare(b.date) || a.title.localeCompare(b.title); });
  };

  T.emptyHabitWeek = function () {
    const o = {};
    T.HABITS.forEach(function (h) { o[h.id] = false; });
    return o;
  };

  // ---------------------------------------------------------------------------
  // State: profile + editable rules, builds, habits, plan, reviews
  // ---------------------------------------------------------------------------

  function isPlainObject(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  function starterRules() {
    return T.STARTER_RULES.map(function (r, i) {
      return { id: 'r' + (i + 1), text: r.text, note: r.note, status: 'idle', fieldNote: '' };
    });
  }
  function starterPillars() {
    const out = {};
    T.PILLAR_ORDER.forEach(function (k) {
      const s = T.STARTER_PILLARS[k], m = T.DEFAULT_META[k];
      out[k] = {
        label: m.label, short: m.short, title: m.title, accent: m.accent,
        goal: s.goal,
        northStar: Object.assign({}, s.northStar),
        milestones: s.milestones.map(function (x) { return Object.assign({}, x); }),
        plan: Object.assign({}, s.plan),
      };
    });
    return out;
  }
  function blankPillars() {
    const out = {};
    T.PILLAR_ORDER.forEach(function (k) {
      const m = T.DEFAULT_META[k];
      out[k] = {
        label: m.label, short: m.short, title: m.title, accent: m.accent,
        goal: '',
        northStar: { label: '', start: 0, current: 0, target: 0, unit: '' },
        milestones: [],
        plan: { foundation: '', momentum: '', birthday: '', leap: '' },
      };
    });
    return out;
  }
  function starterHabits() {
    return T.STARTER_HABITS.map(function (h) { return Object.assign({}, h); });
  }
  function starterReviews() {
    const reviews = {};
    T.QUARTERS.forEach(function (q) { reviews[q.id] = { wins: '', change: '', focus: '', score: '' }; });
    return reviews;
  }
  T.starterRules = starterRules;

  function starterPhaseDefs() {
    const out = {};
    Object.keys(T.PHASE_DEFS).forEach(function (id) {
      out[id] = { name: T.PHASE_DEFS[id].name, tag: T.PHASE_DEFS[id].tag };
    });
    return out;
  }
  T.starterRules = starterRules;
  T.starterHabits = starterHabits;
  T.starterPhaseDefs = starterPhaseDefs;

  T.makeDefaultState = function (opts) {
    opts = opts || {};
    const starter = opts.starter !== false;
    return {
      version: 3,
      setup: {
        name: '',
        birthDate: opts.birthDate || '',
        currency: '₹',
        locale: 'en-IN',
        showAstro: true,
        onboarded: !!opts.onboarded,
      },
      phaseDefs: starterPhaseDefs(),
      rules: starter ? starterRules() : [],
      ruleDays: {},
      pillars: starter ? starterPillars() : blankPillars(),
      habitDefs: starter ? starterHabits() : [],
      habits: {},
      events: [],
      months: {},
      reviews: starterReviews(),
      yearLetter: '',
    };
  };

  function mergeDeep(base, extra) {
    if (Array.isArray(base)) return Array.isArray(extra) ? extra : base;
    if (isPlainObject(base)) {
      const out = Object.assign({}, base);
      if (isPlainObject(extra)) {
        Object.keys(extra).forEach(function (k) {
          out[k] = Object.prototype.hasOwnProperty.call(base, k) ? mergeDeep(base[k], extra[k]) : extra[k];
        });
      }
      return out;
    }
    return extra === undefined || extra === null ? base : extra;
  }

  function validISODate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) return false;
    const p = String(s).split('-').map(Number);
    if (p[1] < 1 || p[1] > 12 || p[2] < 1 || p[2] > 31) return false;
    const d = new Date(p[0], p[1] - 1, p[2], 12);
    return d.getFullYear() === p[0] && d.getMonth() === p[1] - 1 && d.getDate() === p[2];
  }
  T.validISODate = validISODate;

  function numOr(v, fallback) {
    const n = Number(v);
    return isFinite(n) ? n : fallback;
  }

  T.normalizeState = function (raw) {
    const base = T.makeDefaultState({ starter: true });
    const s = mergeDeep(base, isPlainObject(raw) ? raw : {});

    // Profile
    const st = isPlainObject(s.setup) ? s.setup : (s.setup = {});
    st.onboarded = !!st.onboarded;
    const bIso = String(st.birthDate || '');
    const bYear = parseInt(bIso.slice(0, 4), 10);
    if (validISODate(bIso) && bYear >= 1900 && bYear <= T.YEAR) {
      st.birthDate = bIso;
    } else {
      st.birthDate = st.onboarded ? '2000-08-09' : '';
    }
    st.name = String(st.name == null ? '' : st.name).slice(0, 40);
    st.currency = String(st.currency == null ? '' : st.currency).trim().slice(0, 6) || '₹';
    st.locale = st.locale === 'en-US' ? 'en-US' : 'en-IN';
    st.showAstro = st.showAstro !== false;

    // Phase names / tags (ranges are derived from the birthday in deriveFromState)
    const defPh = T.PHASE_DEFS;
    const phIn = isPlainObject(s.phaseDefs) ? s.phaseDefs : {};
    s.phaseDefs = {};
    Object.keys(defPh).forEach(function (id) {
      const cur = isPlainObject(phIn[id]) ? phIn[id] : {};
      s.phaseDefs[id] = {
        name: String(cur.name == null || cur.name === '' ? defPh[id].name : cur.name).slice(0, 40),
        tag: String(cur.tag == null || cur.tag === '' ? defPh[id].tag : cur.tag).slice(0, 110),
      };
    });

    // Rules
    const seenRules = {};
    s.rules = (Array.isArray(s.rules) ? s.rules : []).filter(isPlainObject).slice(0, 60).map(function (r) {
      let id = String(r.id || T.uid('rule'));
      if (seenRules[id]) id = T.uid('rule');
      seenRules[id] = true;
      return {
        id: id,
        text: String(r.text == null ? '' : r.text).slice(0, 200),
        note: String(r.note == null ? '' : r.note).slice(0, 320),
        status: ['idle', 'working', 'living'].indexOf(r.status) !== -1 ? r.status : 'idle',
        fieldNote: String(r.fieldNote == null ? '' : r.fieldNote).slice(0, 200),
      };
    });
    if (!isPlainObject(s.ruleDays)) s.ruleDays = {};

    // Builds
    const dp = base.pillars;
    const rawPillars = isPlainObject(s.pillars) ? s.pillars : {};
    T.PILLAR_ORDER.forEach(function (k) {
      const def = dp[k], cur = isPlainObject(rawPillars[k]) ? rawPillars[k] : {};
      const p = Object.assign({}, def, cur);
      p.label = String(cur.label == null || cur.label === '' ? def.label : cur.label).slice(0, 24);
      p.short = String(cur.short == null || cur.short === '' ? def.short : cur.short).slice(0, 12);
      p.title = String(cur.title == null ? def.title : cur.title).slice(0, 90);
      p.accent = T.ACCENTS.indexOf(cur.accent) !== -1 ? cur.accent : def.accent;
      p.goal = String(cur.goal == null ? '' : cur.goal).slice(0, 1200);
      const ns = isPlainObject(cur.northStar) ? cur.northStar : {};
      p.northStar = {
        label: String(ns.label == null ? def.northStar.label : ns.label).slice(0, 70),
        start: numOr(ns.start, def.northStar.start),
        current: numOr(ns.current, def.northStar.current),
        target: numOr(ns.target, def.northStar.target),
        unit: String(ns.unit == null ? def.northStar.unit : ns.unit).slice(0, 24),
      };
      const seenMs = {};
      p.milestones = (Array.isArray(cur.milestones) ? cur.milestones : []).filter(isPlainObject).map(function (m) {
        let id = String(m.id || T.uid('ms'));
        if (seenMs[id]) id = T.uid('ms');
        seenMs[id] = true;
        return {
          id: id,
          title: String(m.title || 'Untitled milestone').slice(0, 120),
          date: validISODate(m.date) ? String(m.date) : T.YEAR_END,
          done: !!m.done,
        };
      });
      const plan = isPlainObject(cur.plan) ? cur.plan : {};
      p.plan = {
        foundation: String(plan.foundation == null ? '' : plan.foundation).slice(0, 600),
        momentum: String(plan.momentum == null ? '' : plan.momentum).slice(0, 600),
        birthday: String(plan.birthday == null ? '' : plan.birthday).slice(0, 600),
        leap: String(plan.leap == null ? '' : plan.leap).slice(0, 600),
      };
      s.pillars[k] = p;
    });

    // Weekly reps
    const seenHabits = {};
    s.habitDefs = (Array.isArray(s.habitDefs) ? s.habitDefs : []).filter(isPlainObject).slice(0, 12).map(function (h) {
      let id = String(h.id || T.uid('habit'));
      if (seenHabits[id]) id = T.uid('habit');
      seenHabits[id] = true;
      return {
        id: id,
        pillar: T.PILLAR_ORDER.indexOf(h.pillar) !== -1 ? h.pillar : 'wealth',
        label: String(h.label || 'Weekly rep').slice(0, 70),
        sub: String(h.sub == null ? '' : h.sub).slice(0, 120),
      };
    });
    if (!isPlainObject(s.habits)) s.habits = {};

    // Months
    const months = {};
    if (isPlainObject(s.months)) {
      Object.keys(s.months).forEach(function (mk) {
        if (/^\d{4}-\d{2}$/.test(mk) && isPlainObject(s.months[mk])) months[mk] = { intention: String(s.months[mk].intention || '').slice(0, 180) };
      });
    }
    s.months = months;

    // Reviews
    if (!isPlainObject(s.reviews)) s.reviews = {};
    T.QUARTERS.forEach(function (q) {
      if (!isPlainObject(s.reviews[q.id])) s.reviews[q.id] = { wins: '', change: '', focus: '', score: '' };
      const r = s.reviews[q.id];
      ['wins', 'change', 'focus'].forEach(function (f) { r[f] = String(r[f] == null ? '' : r[f]); });
      r.score = r.score == null ? '' : String(r.score);
    });

    // Events
    s.events = (Array.isArray(s.events) ? s.events : []).filter(isPlainObject).map(function (e) {
      return {
        id: String(e.id || T.uid('ev')),
        date: validISODate(e.date) ? String(e.date) : T.YEAR_START,
        title: String(e.title || 'Untitled').slice(0, 100),
        pillar: ['wealth', 'health', 'job', 'personal'].indexOf(e.pillar) !== -1 ? e.pillar : 'personal',
      };
    });
    s.yearLetter = String(s.yearLetter || '');
    return s;
  };

  T.loadState = function () {
    try {
      const raw = window.localStorage.getItem(T.STORAGE_KEY);
      if (!raw) return T.normalizeState(null);
      return T.normalizeState(JSON.parse(raw));
    } catch (e) {
      return T.normalizeState(null);
    }
  };

  T.saveState = function () {
    try {
      window.localStorage.setItem(T.STORAGE_KEY, JSON.stringify(T.state));
      return true;
    } catch (e) {
      return false;
    }
  };

  // ---------------------------------------------------------------------------
  // Derived profile: birthday, ages, phases, labels
  // ---------------------------------------------------------------------------

  T.birthdayInYear = function (year) {
    const mm = T.BIRTH_MONTH || 8, dd = T.BIRTH_DAY || 9;
    let day = dd;
    if (mm === 2 && dd === 29) {
      const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
      if (!leap) day = 28; // 2027 is not a leap year: a 29 Feb birthday is marked on 28 Feb.
    }
    return year + '-' + pad2(mm) + '-' + pad2(day);
  };

  // Four seasons -> two -> three phases, depending on where the birthday falls.
  // Reset window = the 17 days before the birthday plus the birthday itself (clamped to 1 Jan).
  // Foundation = 1 Jan -> 31 Mar when there is room, else 1 Jan -> resetStart - 1;
  // Momentum = 1 Apr -> resetStart - 1; Leap & Land = day after birthday -> 31 Dec.
  T.buildPhases = function (birthday) {
    const Y0 = T.YEAR_START, Y1 = T.YEAR_END;
    let resetStart = T.addDays(birthday, -17);
    if (resetStart < Y0) resetStart = Y0;
    const preEnd = T.addDays(resetStart, -1);
    const rawPhases = [];
    function add(id, start, end) { if (start <= end) rawPhases.push({ id: id, start: start, end: end }); }
    if (preEnd >= Y0) {
      if (preEnd >= '2027-04-14') {
        add('foundation', Y0, '2027-03-31');
        add('momentum', '2027-04-01', preEnd);
      } else {
        add('foundation', Y0, preEnd);
      }
    }
    add('birthday', resetStart, birthday);
    add('leap', T.addDays(birthday, 1), Y1);
    const defs = (T.state && T.state.phaseDefs) || T.PHASE_DEFS;
    return rawPhases.map(function (p, i) {
      const def = defs[p.id] || T.PHASE_DEFS[p.id];
      return {
        id: p.id, code: 'PHASE ' + pad2(i + 1), name: def.name, tag: def.tag,
        start: p.start, end: p.end,
        range: T.fmtRangeLong(p.start, p.end),
        short: T.fmtRangeShort(p.start, p.end).toUpperCase(),
      };
    });
  };

  // Rough Sun-sign lookup for dates outside the 2027 ephemeris window (used only as a label).
  const SUN_SIGN_EDGES = [
    [1, 20, 'Aquarius'], [2, 19, 'Pisces'], [3, 21, 'Aries'], [4, 20, 'Taurus'],
    [5, 21, 'Gemini'], [6, 21, 'Cancer'], [7, 23, 'Leo'], [8, 23, 'Virgo'],
    [9, 23, 'Libra'], [10, 23, 'Scorpio'], [11, 22, 'Sagittarius'], [12, 22, 'Capricorn'],
  ];
  T.sunSignFor = function (month, day) {
    let name = 'Capricorn';
    for (let i = 0; i < SUN_SIGN_EDGES.length; i++) {
      const e = SUN_SIGN_EDGES[i];
      if (month === e[0]) {
        name = day >= e[1] ? e[2] : (i === 0 ? 'Capricorn' : SUN_SIGN_EDGES[i - 1][2]);
        break;
      }
    }
    return T.SIGNS.find(function (s) { return s.name === name; }) || T.SIGNS[9];
  };

  // Sun sign + degree at the user's birthday. Uses 2027 ephemeris when available; otherwise sign only.
  T.birthdayStar = function () {
    const bs = T.birthdaySky();
    if (bs) return { sign: bs.sun.sign, glyph: bs.sun.sign.glyph, degLabel: bs.sun.degLabel };
    const sign = T.sunSignFor(T.BIRTH_MONTH || 8, T.BIRTH_DAY || 9);
    return { sign: sign, glyph: sign.glyph, degLabel: '' };
  };

  T.astroOn = function () {
    return !T.state || !T.state.setup || T.state.setup.showAstro !== false;
  };

  T.syncMetaFromState = function () {
    T.PILLAR_ORDER.forEach(function (k, i) {
      const p = T.state.pillars[k];
      const def = T.DEFAULT_META[k];
      T.PILLAR_META[k] = {
        code: 'BUILD 0' + (i + 1),
        label: p.label || def.label,
        short: p.short || p.label || def.short,
        title: p.title || def.title,
        accent: p.accent || def.accent,
      };
    });
  };

  T.deriveFromState = function () {
    const setup = T.state.setup;
    const bd = validISODate(setup.birthDate) ? setup.birthDate : '2000-08-09';
    T.BIRTH_DATE = bd;
    T.BIRTH_YEAR = parseInt(bd.slice(0, 4), 10);
    T.BIRTH_MONTH = parseInt(bd.slice(5, 7), 10);
    T.BIRTH_DAY = parseInt(bd.slice(8, 10), 10);
    T.BIRTHDAY = T.birthdayInYear(T.YEAR);
    T.AGE_TURNS = T.YEAR - T.BIRTH_YEAR;
    T.AGE_BEFORE = T.AGE_TURNS - 1;
    T.PHASES = T.buildPhases(T.BIRTHDAY);
    T.RULES = T.state.rules.map(function (r, i) {
      return { n: i + 1, id: r.id, text: r.text, note: r.note };
    });
    T.HABITS = T.state.habitDefs;
    T.syncMetaFromState();
    astroEventsCache = null;
  };

  T.ageOnDate = function (date) {
    const y = parseInt(date.slice(0, 4), 10);
    let age = y - T.BIRTH_YEAR;
    if (date < T.birthdayInYear(y)) age -= 1;
    return age;
  };

  T.ruleOfDay = function (date) {
    const n = T.state.rules.length;
    if (!n) return 0;
    return ((T.dayOfYear(date) - 1) % n + n) % n + 1;
  };

  // ---------------------------------------------------------------------------
  // Astronomy helpers
  // ---------------------------------------------------------------------------

  const DAY_MAP = new Map(A.daily.days.map(function (d) { return [d.date, d]; }));
  T.dailyStart = A.daily.start;
  T.dailyEnd = A.daily.end;
  T.getDay = function (date) { return DAY_MAP.get(date) || null; };
  T.rxWindows = A.retrogrades;
  T.mercuryWindows = A.retrogrades.filter(function (w) { return w.planet === 'me'; });
  T.venusWindows = A.retrogrades.filter(function (w) { return w.planet === 've'; });

  T.activeRx = function (date) {
    return T.rxWindows.filter(function (w) { return date >= w.start && date <= w.end; }).map(function (w) {
      return Object.assign({}, w, {
        dayNo: T.diffDays(date, w.start) + 1,
        totalDays: T.diffDays(w.end, w.start) + 1,
        daysLeft: T.diffDays(w.end, date),
      });
    });
  };

  T.mercuryShadowOn = function (date) {
    for (let i = 0; i < T.mercuryWindows.length; i++) {
      const w = T.mercuryWindows[i];
      if (w.shadowStartDate && date >= w.shadowStartDate && date <= w.shadowEndDate) {
        return Object.assign({}, w, { phase: date < w.start ? 'pre' : (date > w.end ? 'post' : 'rx') });
      }
    }
    return null;
  };

  T.TONE = {
    clear: { label: 'Clear window' },
    checks: { label: 'Proceed with checks' },
    review: { label: 'Review & buffer' },
  };

  T.toneForDay = function (date) {
    const active = T.activeRx(date);
    const mercuryRxWindow = active.find(function (w) { return w.planet === 'me'; }) || null;
    const marsRxWindow = active.find(function (w) { return w.planet === 'ma'; }) || null;
    const venusRxWindow = active.find(function (w) { return w.planet === 've'; }) || null;
    const shadowRaw = T.mercuryShadowOn(date);
    const shadow = shadowRaw && !mercuryRxWindow ? shadowRaw : null;

    const nearStations = A.stations.filter(function (s) { return Math.abs(T.diffDays(s.date, date)) <= 2; }).map(function (s) {
      return Object.assign({}, s, { deltaDays: T.diffDays(s.date, date) });
    });
    const keyPlanets = ['me', 've', 'ma', 'ju', 'sa'];
    const nearKeyStations = nearStations.filter(function (s) { return keyPlanets.indexOf(s.planet) !== -1; });
    const nearOuterStations = nearStations.filter(function (s) { return keyPlanets.indexOf(s.planet) === -1; });
    const nearEclipse = A.eclipses.find(function (e) { return Math.abs(T.diffDays(e.date, date)) <= 3; }) || null;

    let tone = 'clear';
    if (mercuryRxWindow || nearKeyStations.length || nearEclipse) tone = 'review';
    else if (shadow || marsRxWindow || venusRxWindow || nearOuterStations.length) tone = 'checks';

    const reasons = [];
    if (mercuryRxWindow) reasons.push('Mercury is retrograde');
    if (nearEclipse) reasons.push(nearEclipse.kind + ' within 3 days (' + T.fmtDateShort(nearEclipse.date) + ')');
    nearKeyStations.forEach(function (s) {
      reasons.push(s.name + ' ' + (s.station === 'retro' ? 'stations retrograde' : 'turns direct') + ' ' + (s.date === date ? 'today' : 'on ' + T.fmtDateShort(s.date)));
    });
    if (tone === 'checks') {
      if (shadow) reasons.push('Mercury is in its ' + (shadow.phase === 'pre' ? 'pre-retrograde' : 'post-retrograde') + ' shadow');
      if (marsRxWindow) reasons.push('Mars is retrograde');
      if (venusRxWindow) reasons.push('Venus is retrograde');
      nearOuterStations.forEach(function (s) {
        reasons.push(s.name + ' ' + (s.station === 'retro' ? 'stations retrograde' : 'turns direct') + ' ' + (s.date === date ? 'today' : 'on ' + T.fmtDateShort(s.date)));
      });
    }

    let description;
    if (tone === 'review') {
      description = reasons.join(' · ') + '. Favour review, backups and reversible moves; breathe before the irreversible.';
    } else if (tone === 'checks') {
      description = reasons.join(' · ') + '. Double-check the details and keep buffers; there is no need to slow the whole day.';
    } else {
      description = 'No personal-planet retrogrades, stations or eclipse noise in the window. Good for launches, interviews, signing and negotiations — with normal checks.';
    }

    return {
      tone: tone,
      label: T.TONE[tone].label,
      description: description,
      reasons: reasons,
      activeRx: active,
      mercuryRxWindow: mercuryRxWindow,
      marsRxWindow: marsRxWindow,
      venusRxWindow: venusRxWindow,
      shadow: shadow,
      nearStations: nearStations,
      nearKeyStations: nearKeyStations,
      nearOuterStations: nearOuterStations,
      nearEclipse: nearEclipse,
    };
  };

  T.guidanceForDay = function (date) {
    const ti = T.toneForDay(date);
    const good = [], care = [];
    function push(arr, txt) { if (txt && arr.indexOf(txt) === -1 && arr.length < 3) arr.push(txt); }
    function addPlanet(key) {
      const g = T.RX_GUIDE[key];
      if (g) { push(good, g.good); push(care, g.care); }
    }

    if (ti.mercuryRxWindow) addPlanet('me');
    else if (ti.shadow) {
      push(good, 'Planning, double-checking and preparing sign-offs');
      push(care, 'Rushing big signings or launches');
    }
    if (ti.nearEclipse) {
      push(good, 'Rest, journal, finish loose ends and protect your energy');
      push(care, 'Launches, ultimatums or big decisions three days either side');
    }

    const sortedStations = ti.nearStations.slice().sort(function (a, b) { return Math.abs(a.deltaDays) - Math.abs(b.deltaDays); });
    sortedStations.forEach(function (s) {
      const g = T.RX_GUIDE[s.planet];
      if (!g) return;
      const label = s.name + ' ' + (s.station === 'retro' ? 'retrograde station' : 'direct station') + ' (' + T.fmtDayMonth(s.date) + '): ';
      push(good, label + g.good);
      push(care, label + g.care);
    });

    if (ti.venusRxWindow) addPlanet('ve');
    if (ti.marsRxWindow) addPlanet('ma');

    const slow = ti.activeRx.filter(function (w) { return ['sa', 'ju', 'ur', 'ne', 'pl'].indexOf(w.planet) !== -1; });
    if (good.length < 2 && slow.length) {
      const w = slow.find(function (x) { return x.planet === 'sa'; }) || slow.find(function (x) { return x.planet === 'ju'; }) || slow[0];
      const g = T.RX_GUIDE[w.planet];
      if (g) { push(good, w.name + ' Rx background: ' + g.good); push(care, w.name + ' Rx background: ' + g.care); }
    }

    if (T.voidsOnDate(date).length) {
      push(good, 'Routine admin, errands and loose ends');
      push(care, 'Signing or launching on a void Moon if it can wait');
    }

    if (ti.tone === 'clear' && !good.length) {
      push(good, 'Making the ask, sending the application, signing the deal — with normal diligence');
      push(care, 'Skipping the basics: backups, numbers, sleep');
    }
    if (!good.length) push(good, 'Steady, unglamorous progress');
    if (!care.length) push(care, 'Overconfidence or skipping your checks');
    return { good: good, care: care };
  };

  T.voidsOnDate = function (date) {
    return A.voids.filter(function (v) { return v.startDate <= date && date <= v.endDate; });
  };

  T.voidDisplay = function (v, date) {
    const enters = 'Moon enters ' + v.nextSignName;
    if (v.startDate === date && v.endDate === date) {
      return v.startTime + '–' + v.endTime + ' IST · in ' + v.signName + '; ' + enters + ' at ' + v.endTime;
    }
    if (v.startDate === date) {
      return 'from ' + v.startTime + ' IST · in ' + v.signName + ' until ' + T.fmtDateShort(v.endDate) + ' ' + v.endTime + ' (' + enters + ')';
    }
    if (v.endDate === date) {
      return 'until ' + v.endTime + ' IST · since ' + T.fmtDateShort(v.startDate) + ' ' + v.startTime + ' · in ' + v.signName + '; ' + enters + ' today';
    }
    return 'all day · in ' + v.signName + ' until ' + T.fmtDateShort(v.endDate) + ' ' + v.endTime + ' (' + enters + ')';
  };

  T.datesOfMonth = function (monthKey) {
    const p = monthKey.split('-').map(Number);
    const total = new Date(p[0], p[1], 0).getDate();
    const out = [];
    for (let d = 1; d <= total; d++) out.push(monthKey + '-' + pad2(d));
    return out;
  };

  T.monthGrid = function (monthKey) {
    const p = monthKey.split('-').map(Number);
    const first = new Date(p[0], p[1] - 1, 1, 12);
    const offset = (first.getDay() + 6) % 7; // Monday = 0
    const dates = T.datesOfMonth(monthKey);
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push(null);
    dates.forEach(function (d) { cells.push(d); });
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  };

  T.shiftMonth = function (monthKey, delta) {
    const p = monthKey.split('-').map(Number);
    const d = new Date(p[0], p[1] - 1 + delta, 1, 12);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1);
  };

  // Days when Mercury is direct and out of shadow, no eclipse within 3 days and
  // no station (any planet) within 2 days. Used for high-stakes, irreversible moves.
  T.isPrimeDay = function (date) {
    if (T.activeRx(date).some(function (w) { return w.planet === 'me'; })) return false;
    if (T.mercuryShadowOn(date)) return false;
    if (A.eclipses.some(function (e) { return Math.abs(T.diffDays(e.date, date)) <= 3; })) return false;
    if (A.stations.some(function (s) { return Math.abs(T.diffDays(s.date, date)) <= 2; })) return false;
    return true;
  };

  T.primeWindowsForMonth = function (monthKey) {
    const runs = [];
    let cur = null;
    T.datesOfMonth(monthKey).forEach(function (d) {
      if (T.isPrimeDay(d)) {
        if (!cur) cur = { start: d, end: d };
        else cur.end = d;
      } else if (cur) { runs.push(cur); cur = null; }
    });
    if (cur) runs.push(cur);
    return runs.filter(function (r) { return T.diffDays(r.end, r.start) >= 1; });
  };

  T.phaseForDate = function (date) {
    return T.PHASES.find(function (p) { return date >= p.start && date <= p.end; }) ||
      T.PHASES[0] || { id: '', code: '', name: '', tag: '', start: T.YEAR_START, end: T.YEAR_END };
  };

  // ---------------------------------------------------------------------------
  // Birthday sky: Sun, Moon and nearby events for the user's own birthday
  // ---------------------------------------------------------------------------

  T.birthdaySky = function () {
    const rec = T.getDay(T.BIRTHDAY);
    if (!rec) return null;
    const su = rec.p.su, mo = rec.p.mo;
    const sun = { signIndex: su[0], sign: T.SIGNS[su[0]], deg: su[1] % 30, degLabel: T.degLabel(su[1]) };
    const moon = { signIndex: mo[0], sign: T.SIGNS[mo[0]], deg: mo[1] % 30, degLabel: T.degLabel(mo[1]) };
    const stationsNear = A.stations.map(function (s) {
      return Object.assign({}, s, { delta: T.diffDays(s.date, T.BIRTHDAY) });
    }).filter(function (s) { return Math.abs(s.delta) <= 5; }).sort(function (a, b) { return Math.abs(a.delta) - Math.abs(b.delta); });
    const stationsAllNear = A.stations.map(function (s) {
      return Object.assign({}, s, { delta: T.diffDays(s.date, T.BIRTHDAY) });
    }).sort(function (a, b) { return Math.abs(a.delta) - Math.abs(b.delta); });
    const eclipsesNear = A.eclipses.map(function (e) {
      return Object.assign({}, e, { delta: T.diffDays(e.date, T.BIRTHDAY) });
    }).filter(function (e) { return Math.abs(e.delta) <= 15; }).sort(function (a, b) { return Math.abs(a.delta) - Math.abs(b.delta); });
    const eclipsesAllNear = A.eclipses.map(function (e) {
      return Object.assign({}, e, { delta: T.diffDays(e.date, T.BIRTHDAY) });
    }).sort(function (a, b) { return Math.abs(a.delta) - Math.abs(b.delta); });
    const eclipsesAxis = A.eclipses.filter(function (e) {
      return e.sign === sun.signIndex || e.sign === (sun.signIndex + 6) % 12;
    }).map(function (e) {
      return Object.assign({}, e, { delta: T.diffDays(e.date, T.BIRTHDAY), axis: e.sign === sun.signIndex ? 'same' : 'opposite' });
    }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    return {
      rec: rec,
      sun: sun,
      moon: moon,
      phase: rec.phase,
      phaseName: rec.phaseName,
      illum: rec.illum,
      stationsNear: stationsNear,
      nearestStation: stationsAllNear[0] || null,
      eclipsesNear: eclipsesNear,
      nearestEclipse: eclipsesAllNear[0] || null,
      eclipsesAxis: eclipsesAxis,
      rxOn: T.activeRx(T.BIRTHDAY),
      shadowOn: T.mercuryShadowOn(T.BIRTHDAY),
    };
  };

  T.birthdaySkyLine = function () {
    const bs = T.birthdaySky();
    if (!bs) return '';
    const parts = [];
    parts.push(bs.phaseName + ' Moon in ' + bs.moon.sign.name);
    const st = bs.stationsNear[0];
    if (st) {
      const when = st.delta === 0 ? 'on your birthday' : (Math.abs(st.delta) + ' day' + (Math.abs(st.delta) === 1 ? '' : 's') + (st.delta < 0 ? ' before' : ' after'));
      parts.push(st.name + ' stations ' + (st.station === 'retro' ? 'retrograde' : 'direct') + ' ' + when);
    }
    const ec = bs.eclipsesNear[0];
    if (ec) {
      const when = ec.delta === 0 ? 'on your birthday' : (Math.abs(ec.delta) + ' day' + (Math.abs(ec.delta) === 1 ? '' : 's') + (ec.delta < 0 ? ' before' : ' after'));
      parts.push(ec.kind + ' ' + when + ' (' + T.fmtDateShort(ec.date).replace(' 2027', '') + ')');
    }
    const me = bs.rxOn.find(function (w) { return w.planet === 'me'; });
    if (me) parts.push('Mercury retrograde');
    else if (bs.shadowOn) parts.push('Mercury in its ' + (bs.shadowOn.phase === 'pre' ? 'pre-retrograde' : 'post-retrograde') + ' shadow');
    return parts.join(' · ');
  };

  // Closest Jupiter / Saturn aspects to the birthday Sun longitude during 2027.
  // Uses the daily 12:00 IST positions, so orbs are approximate to the station-day precision.
  T.transitHits = function () {
    const bs = T.birthdaySky();
    if (!bs) return [];
    const sunLong = bs.sun.signIndex * 30 + bs.sun.deg;
    const hits = [];
    ['ju', 'sa'].forEach(function (planet) {
      [0, 120, 180, 90].forEach(function (angle) {
        let best = null;
        A.daily.days.forEach(function (d) {
          if (d.date < T.YEAR_START || d.date > T.YEAR_END) return;
          const p = d.p[planet];
          if (!p) return;
          const lon = p[0] * 30 + (p[1] % 30);
          const diff = ((lon - (sunLong + angle)) % 360 + 540) % 360 - 180;
          const orb = Math.abs(diff);
          if (!best || orb < best.orb) {
            best = { date: d.date, orb: orb, signIndex: p[0], deg: p[1] % 30, retro: !!p[2] };
          }
        });
        if (best && best.orb <= 1.5) {
          hits.push({
            planet: planet,
            angle: angle,
            date: best.date,
            orb: best.orb,
            signIndex: best.signIndex,
            sign: T.SIGNS[best.signIndex],
            deg: best.deg,
            retro: best.retro,
          });
        }
      });
    });
    hits.sort(function (a, b) {
      const sa = a.orb + (a.planet === 'sa' ? 0.12 : 0);
      const sb = b.orb + (b.planet === 'sa' ? 0.12 : 0);
      return sa - sb;
    });
    return hits;
  };

  // ---------------------------------------------------------------------------
  // Upcoming events + full log
  // ---------------------------------------------------------------------------

  T.astroEvents = function () {
    if (astroEventsCache) return astroEventsCache;
    const ev = [];
    A.stations.forEach(function (s) {
      ev.push({ date: s.date, time: s.time, title: s.label, kind: 'station', cat: 'stations', planet: s.planet, glyph: s.glyph, sub: s.signName + ' ' + s.degLabel + ' · ' + s.time + ' IST' });
    });
    A.eclipses.forEach(function (e) {
      ev.push({ date: e.date, time: e.time, title: e.kind, kind: 'eclipse', cat: 'eclipses', planet: e.type === 'solar' ? 'su' : 'mo', glyph: e.glyph, sub: 'in ' + e.signName + ' ' + e.degLabel + ' · ' + e.time + ' IST' });
    });
    A.lunations.forEach(function (l) {
      ev.push({ date: l.date, time: l.time, title: l.label, kind: 'lunation', cat: 'lunations', planet: l.type === 'new' ? 'su' : 'mo', glyph: l.type === 'new' ? '●' : '○', sub: l.degLabel + ' · ' + l.time + ' IST' });
    });
    A.ingresses.forEach(function (i) {
      ev.push({ date: i.date, time: i.time, title: i.label, kind: 'ingress', cat: 'ingresses', planet: i.planet, glyph: i.glyph, sub: i.signName + ' ' + i.degLabel + (i.retro ? ' ℞' : '') + ' · ' + i.time + ' IST' });
    });
    T.mercuryWindows.forEach(function (w) {
      if (w.shadowStartDate) ev.push({ date: w.shadowStartDate, time: w.shadowStartTime, title: 'Mercury enters retrograde shadow', kind: 'shadow', cat: 'mercury', planet: 'me', glyph: '☿', sub: 'prep for ' + T.fmtDateShort(w.start) + ' Rx · ' + w.shadowStartTime + ' IST' });
      if (w.shadowEndDate) ev.push({ date: w.shadowEndDate, time: w.shadowEndTime, title: 'Mercury leaves retrograde shadow', kind: 'shadow', cat: 'mercury', planet: 'me', glyph: '☿', sub: 'clear after ' + T.fmtDateShort(w.end) + ' direct · ' + w.shadowEndTime + ' IST' });
    });
    ev.push({
      date: T.BIRTHDAY, time: '', title: 'Birthday reset — you turn ' + T.AGE_TURNS, kind: 'birthday', cat: 'personal', planet: 'su', glyph: '☉',
      sub: T.birthdaySkyLine(),
    });
    ev.sort(function (a, b) { return (a.date + (a.time || '00:00')).localeCompare(b.date + (b.time || '00:00')); });
    astroEventsCache = ev;
    return ev;
  };

  T.upcomingEvents = function (from, state, limit) {
    const out = [];
    T.astroEvents().forEach(function (e) {
      if (e.date < from) return;
      if (e.kind === 'lunation' && A.eclipses.some(function (x) { return x.date === e.date; })) return;
      const keep = e.kind === 'station' || e.kind === 'eclipse' || e.kind === 'lunation' || e.kind === 'shadow' || e.kind === 'birthday' ||
        (e.kind === 'ingress' && (e.planet === 'su' || ['ju', 'sa', 'ur', 'ne', 'pl'].indexOf(e.planet) !== -1));
      if (keep) out.push(Object.assign({ source: 'astro' }, e));
    });
    if (from <= T.YEAR_START) {
      out.push({ date: T.YEAR_START, time: '', title: T.YEAR + ' begins — happy new year', kind: 'year', cat: 'personal', glyph: '✦', sub: 'Day 1 of 365 · the build starts', source: 'astro' });
    }
    state.events.forEach(function (e) {
      if (e.date >= from) {
        out.push({ date: e.date, time: '', title: e.title, kind: 'user', cat: 'personal', planet: e.pillar, glyph: '◆', sub: 'Your plan · ' + (e.pillar === 'personal' ? 'Personal' : T.PILLAR_META[e.pillar].short), source: 'user' });
      }
    });
    out.sort(function (a, b) { return (a.date + (a.time || '00:00')).localeCompare(b.date + (b.time || '00:00')); });
    return out.slice(0, limit || 6);
  };

  T.kindLabel = function (e) {
    if (e.source === 'user') return 'Yours';
    return ({ station: 'Station', eclipse: 'Eclipse', lunation: 'Moon', ingress: 'Ingress', shadow: 'Mercury', birthday: 'Birthday', year: 'New Year' })[e.kind] || 'Sky';
  };

  T.KIND_ICON = {
    station: '℞', eclipse: '◉', lunation: '☽', ingress: '↗', shadow: '☿', birthday: '☉', year: '✦', user: '◆',
  };

  // ---------------------------------------------------------------------------
  // Review + habit summaries
  // ---------------------------------------------------------------------------

  T.currentWeek = function (date) { return T.isoWeekKey(date || T.todayISO()); };

  T.habitScore = function (state, weekKey) {
    const w = state.habits[weekKey] || {};
    return T.HABITS.reduce(function (n, h) { return n + (w[h.id] ? 1 : 0); }, 0);
  };

  T.totalHabitChecks = function (state) {
    return Object.keys(state.habits).reduce(function (n, k) { return n + T.habitScore(state, k); }, 0);
  };

  T.ruleDayCount = function (state, start, end) {
    return Object.keys(state.ruleDays).filter(function (d) { return state.ruleDays[d] && (!start || d >= start) && (!end || d <= end); }).length;
  };

  T.ruleStatusCounts = function (state) {
    const counts = { idle: 0, working: 0, living: 0 };
    state.rules.forEach(function (r) { const st = (r && r.status) || 'idle'; counts[st] = (counts[st] || 0) + 1; });
    return counts;
  };

  T.reviewsWritten = function (state) {
    return T.QUARTERS.filter(function (q) {
      const r = state.reviews[q.id] || {};
      return (r.wins || '').trim() || (r.change || '').trim() || (r.focus || '').trim() || r.score;
    }).length;
  };

  T.quarterStats = function (state, q) {
    let msTotal = 0, msDone = 0;
    T.PILLAR_ORDER.forEach(function (k) {
      state.pillars[k].milestones.forEach(function (m) {
        if (m.date >= q.start && m.date <= q.end) { msTotal++; if (m.done) msDone++; }
      });
    });
    let habitChecks = 0;
    const weeks = {};
    let d = q.start;
    while (d <= q.end) {
      const r = T.isoWeekRange(d);
      if (r.start >= q.start && r.start <= q.end) weeks[T.isoWeekKey(d)] = true;
      d = T.addDays(d, 1);
    }
    Object.keys(weeks).forEach(function (w) { habitChecks += T.habitScore(state, w); });
    return { msTotal: msTotal, msDone: msDone, ruleDays: T.ruleDayCount(state, q.start, q.end), habitChecks: habitChecks };
  };

  // ---------------------------------------------------------------------------
  // Year status + countdown
  // ---------------------------------------------------------------------------

  T.heroStatus = function (today) {
    const start = T.YEAR_START, end = T.YEAR_END;
    const toBday = T.diffDays(T.BIRTHDAY, today);
    const turns = T.AGE_TURNS, before = T.AGE_BEFORE;
    const bdLabel = T.fmtDayMonth(T.BIRTHDAY) + ' ' + T.YEAR;
    if (today < start) {
      const d = T.diffDays(start, today);
      return {
        mode: 'pre',
        kicker: 'PRE-FLIGHT · ' + d + ' DAY' + (d === 1 ? '' : 'S') + ' TO ' + T.YEAR,
        big: String(d), bigLabel: 'days until ' + T.YEAR, ringPct: 0, pill: '0% of ' + T.YEAR,
        birthdayNote: 'in ' + toBday + ' days · you turn ' + turns,
        ageLine: before + ' now → ' + turns + ' on ' + bdLabel,
      };
    }
    if (today <= end) {
      const day = T.dayOfYear(today);
      const pct = Math.round((day / 365) * 100);
      return {
        mode: 'during',
        kicker: 'DAY ' + day + ' OF 365 · ' + pct + '% OF ' + T.YEAR,
        big: String(day), bigLabel: 'day of ' + T.YEAR, ringPct: pct, pill: pct + '% elapsed',
        birthdayNote: toBday > 0 ? 'in ' + toBday + ' days · you turn ' + turns : (toBday === 0 ? 'today · you turn ' + turns : 'passed · you are ' + turns),
        ageLine: toBday > 0 ? before + ' now → ' + turns + ' on ' + bdLabel : turns + ' since ' + bdLabel,
      };
    }
    return {
      mode: 'after',
      kicker: 'DEBRIEF · ' + T.YEAR + ' IS IN THE BOOKS',
      big: '365', bigLabel: 'days lived', ringPct: 100, pill: '100% elapsed',
      birthdayNote: 'You turned ' + turns + ' on ' + bdLabel,
      ageLine: 'Next chapter: ' + (T.YEAR + 1),
    };
  };

  T.birthdayCountdown = function (today) {
    let y = parseInt(today.slice(0, 4), 10);
    let target = T.birthdayInYear(y);
    if (target < today) target = T.birthdayInYear(y + 1);
    return { days: T.diffDays(target, today), target: target, isBirthday: today === target };
  };
})();
