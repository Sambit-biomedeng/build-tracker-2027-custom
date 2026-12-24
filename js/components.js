/* Build Year — small shared UI components. */
(function () {
  'use strict';
  const T = window.T27;

  T.icons = {
    wealth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17l5.5-5.5 3.8 3.8L20 8"/><path d="M14.5 8H20v5.5"/></svg>',
    health: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12.5h4l2.2-5.2 4.3 10 2.4-5.6h6.1"/></svg>',
    job: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A2.5 2.5 0 0 1 11.5 3h1A2.5 2.5 0 0 1 15 5.5V7"/><path d="M3 13h18"/><path d="M10.5 13v1.5h3V13"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 6.8"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.8 6.6 19.7l1.2-6.1L3.3 9.4l6.1-.8L12 3z"/></svg>',
  };

  // Moon phase glyph: phase 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter.
  T.moonSVG = function (phase, size, cls) {
    const p = ((Number(phase) % 1) + 1) % 1;
    const r = 8, cx = 10, cy = 10;
    const k = Math.cos(2 * Math.PI * p);
    let d;
    if (p < 0.5) {
      // Waxing: right limb is lit. Crescent bulges right, gibbous bulges left.
      const rx = Math.abs(k) * r;
      const sweep = k > 0 ? 0 : 1;
      d = 'M 10 2 A 8 8 0 0 1 10 18 A ' + rx.toFixed(3) + ' 8 0 0 ' + sweep + ' 10 2 Z';
    } else if (p === 0.5) {
      d = 'M 10 2 A 8 8 0 1 1 10 18 A 8 8 0 1 1 10 2 Z';
    } else {
      // Waning: left limb is lit. Gibbous bulges right, crescent bulges left.
      const rx = Math.abs(k) * r;
      const sweep = k < 0 ? 0 : 1;
      d = 'M 10 2 A 8 8 0 0 0 10 18 A ' + rx.toFixed(3) + ' 8 0 0 ' + sweep + ' 10 2 Z';
    }
    const s = size || 16;
    return '<svg class="moon ' + (cls || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" class="moon-dark"/><path d="' + d + '" class="moon-light"/></svg>';
  };

  T.tonePill = function (tone, extra) {
    return '<span class="status-pill tone-' + tone + ' ' + (extra || '') + '"><i></i>' + T.TONE[tone].label + '</span>';
  };

  T.rxChip = function (w, opts) {
    const small = opts && opts.small;
    return '<span class="rx-chip p-' + w.planet + (small ? ' rx-chip-sm' : '') + '" title="' + T.esc(w.name + ' retrograde · ' + w.startSignName + ' ' + w.startDegLabel + ' → ' + w.endSignName + ' ' + w.endDegLabel) + '"><span class="rx-chip-glyph">' + w.glyph + '</span><span>' + w.name + '</span><sup>℞</sup></span>';
  };

  T.skyChips = function (rec, detailed) {
    if (!rec) return '<p class="muted small">No ephemeris for this date.</p>';
    return T.SKY_ORDER.map(function (key) {
      const p = rec.p[key];
      const sign = p[0], deg = p[1], rx = p[2];
      const body = T.BODY[key], signMeta = T.SIGNS[sign];
      return '<span class="sky-chip ' + (rx ? 'is-rx' : '') + (detailed ? ' is-detailed' : '') + '" title="' + T.esc(body.name + ' in ' + signMeta.name + ' ' + T.degLabel(deg) + (rx ? ', retrograde' : ', direct') + ' · 12:00 IST') + '">' +
        '<span class="sky-glyph p-' + key + '">' + body.glyph + '</span>' +
        '<span class="sky-name">' + body.name + '</span>' +
        '<span class="sky-pos"><span class="sign-glyph">' + signMeta.glyph + '</span> ' + T.degLabel(deg) + (rx ? '<sup class="rx-mark">℞</sup>' : '') + '</span>' +
        '</span>';
    }).join('');
  };

  T.sidebarBirthday = function () {
    if (T.state && T.state.setup && !T.state.setup.onboarded && !T.validISODate(T.state.setup.birthDate)) {
      return '<div class="side-bday-top"><span class="eyebrow">YOUR BIRTHDAY</span><span class="side-bday-days">—</span></div>' +
        '<strong class="side-bday-date">NOT SET YET</strong>' +
        '<p>Set your birth date and the countdown, phases and birthday brief start here.</p>' +
        '<button class="side-cta" data-action="focus-birth"><span>Set birth date</span><span aria-hidden="true">→</span></button>';
    }
    const today = T.todayISO();
    const bc = T.birthdayCountdown(today);
    const d = bc.days;
    const daysText = d === 0 ? 'Today' : d + (d === 1 ? ' day' : ' days');
    const targetYear = parseInt(bc.target.slice(0, 4), 10);
    const star = T.birthdayStar();
    const isThisYear = targetYear === T.YEAR;
    const dateLabel = T.pad2(T.BIRTH_DAY) + ' ' + T.MONTHS_SHORT[T.BIRTH_MONTH - 1].toUpperCase() + ' ' + targetYear;
    const turns = targetYear - T.BIRTH_YEAR;
    let line;
    if (d === 0) line = star.sign.name + ' Sun · you turn ' + turns + ' today';
    else line = star.sign.name + (star.degLabel ? ' ' + star.degLabel : '') + ' · age ' + (turns - 1) + ' → ' + turns;
    return '<div class="side-bday-top"><span class="eyebrow">' + (isThisYear ? 'BIRTHDAY RESET' : 'NEXT BIRTHDAY') + '</span><span class="side-bday-days">' + T.esc(daysText) + '</span></div>' +
      '<strong class="side-bday-date">' + T.esc(dateLabel) + '</strong>' +
      '<p>' + T.esc(line) + '</p>' +
      '<button class="side-cta" data-action="open-birthday"><span>Read the birthday brief</span><span aria-hidden="true">→</span></button>';
  };

  T.upcomingList = function (from, limit) {
    const evs = T.upcomingEvents(from, T.state, limit || 5);
    if (!evs.length) return '<p class="muted small">Nothing on the horizon. Add a date from the Year Map.</p>';
    return evs.map(function (e) {
      const n = T.diffDays(e.date, from);
      const rel = n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days';
      const d = T.parseDate(e.date);
      const pillarClass = e.kind === 'user' ? 'pillar-' + e.planet : '';
      return '<li><button class="upnext-item kind-' + e.kind + ' ' + pillarClass + '" data-action="open-day" data-date="' + e.date + '">' +
        '<span class="un-date"><strong>' + T.pad2(d.getDate()) + '</strong><span>' + T.MONTHS_SHORT[d.getMonth()] + '</span></span>' +
        '<span class="un-copy"><strong>' + T.esc(e.title) + '</strong><small>' + (e.time ? e.time + ' IST · ' : '') + rel + (e.source === 'user' ? ' · your plan' : '') + '</small></span>' +
        '<span class="un-kind kind-' + e.kind + '"><span class="un-kind-icon" aria-hidden="true">' + (T.KIND_ICON[e.kind] || '•') + '</span>' + T.kindLabel(e) + '</span>' +
        '</button></li>';
    }).join('');
  };

  T.bar = function (pct, extra) {
    const p = T.clamp(Math.round(pct), 0, 100);
    return '<span class="bar ' + (extra || '') + '"><span style="width:' + p + '%"></span></span>';
  };

  T.miniRule = function (n) {
    const r = T.RULES[n - 1];
    if (!r) return '';
    return '<span class="mini-rule-no">' + T.pad2(n) + '</span><span class="mini-rule-text">' + T.esc(r.text) + '</span>';
  };
})();
