/* Build Year — Year Map (calendar), month brief and day panel. */
(function () {
  'use strict';
  const T = window.T27;
  const A = window.ASTRO;
  T.views = T.views || {};

  function accentOf(pillar) { return pillar === 'personal' ? 'cream' : T.PILLAR_META[pillar].accent; }
  function pillarLabel(pillar) { return pillar === 'personal' ? 'Personal' : T.PILLAR_META[pillar].label; }
  T.accentOf = accentOf;

  function eclipseOn(date) { return A.eclipses.find(function (e) { return e.date === date; }) || null; }

  T.views.calendar = function () {
    const mk = T.ui.calendarMonth;
    const selected = T.ui.selectedDate;
    const today = T.todayISO();
    const cells = T.monthGrid(mk);
    const monthNum = parseInt(mk.slice(5, 7), 10);
    const canPrev = mk > '2027-01';
    const canNext = mk < '2027-12';

    return '' +
      '<section class="view view-calendar">' +
        '<header class="page-head">' +
          '<div><span class="kicker">YEAR MAP · ' + T.YEAR + '</span><h1>The year, <em>day by day.</em></h1><p class="lede">A normal calendar with the sky written in: Moon phase, sign changes, stations, retrogrades, eclipses and your own dates. Click any day for its full briefing.</p></div>' +
        '</header>' +

        '<div class="cal-toolbar">' +
          '<div class="cal-month-nav">' +
            '<button class="icon-btn" data-action="cal-prev" aria-label="Previous month"' + (canPrev ? '' : ' disabled') + '>←</button>' +
            '<div class="cal-month-title"><span class="eyebrow">MONTH ' + monthNum + ' OF 12</span><h2>' + T.fmtMonthYear(mk) + '</h2></div>' +
            '<button class="icon-btn" data-action="cal-next" aria-label="Next month"' + (canNext ? '' : ' disabled') + '>→</button>' +
          '</div>' +
          '<div class="cal-jump">' +
            '<button class="btn btn-ghost btn-small" data-action="cal-today">Today</button>' +
            '<button class="btn btn-ghost btn-small btn-birthday" data-action="cal-birthday">' + T.icons.star + ' Birthday · ' + T.esc(T.fmtDayMonth(T.BIRTHDAY)) + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="month-pills" role="group" aria-label="Jump to month">' +
          T.MONTHS_SHORT.map(function (m, i) {
            const key = '2027-' + T.pad2(i + 1);
            return '<button class="month-pill' + (key === mk ? ' is-active' : '') + (i + 1 === T.BIRTH_MONTH ? ' is-birthday' : '') + '" data-action="set-month" data-month="' + key + '" aria-pressed="' + (key === mk) + '">' + m + '</button>';
          }).join('') +
        '</div>' +

        '<div class="calendar-layout">' +
          '<div class="cal-main">' +
            '<div class="card cal-card">' +
              '<div class="cal-weekdays">' + T.WEEKDAYS_SHORT.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
              '<div class="cal-grid">' +
                cells.map(function (date) { return renderCell(date, today, selected); }).join('') +
              '</div>' +
              '<div class="cal-legend">' +
                '<span><i class="lg-swatch tone-review"></i>Review &amp; buffer</span>' +
                '<span><i class="lg-swatch tone-checks"></i>Proceed with checks</span>' +
                '<span><i class="lg-swatch tone-clear"></i>Clear window</span>' +
                '<span>' + T.moonSVG(0.3, 13) + ' Moon phase</span>' +
                '<span><i class="rx-dot p-me"></i> Retrograde planet</span>' +
                '<span><span class="age-badge">' + T.AGE_TURNS + '</span> Birthday</span>' +
              '</div>' +
            '</div>' +
            buildMonthBrief(mk) +
          '</div>' +
          '<aside class="day-panel card" id="dayPanel" aria-live="polite">' + buildDayPanel(selected) + '</aside>' +
        '</div>' +
      '</section>';
  };

  function renderCell(date, today, selected) {
    if (!date) return '<div class="cal-cell is-empty" aria-hidden="true"></div>';
    const d = T.parseDate(date);
    const rec = T.getDay(date);
    const eclipse = eclipseOn(date);
    const rx = T.activeRx(date);
    const ti = T.toneForDay(date);
    const astro = T.astroOn();
    const isBday = date === T.BIRTHDAY;
    const isToday = date === today;
    const isSel = date === selected;
    const events = T.state.events.filter(function (e) { return e.date === date; });
    const cls = ['cal-cell'];
    if (astro) cls.push('tone-' + ti.tone);
    if (isSel) cls.push('is-selected');
    if (isBday) cls.push('is-birthday');
    if (isToday) cls.push('is-today');

    let aria = T.fmtDateLong(date) + '.';
    if (astro) aria += ' ' + ti.label + '.';
    if (isBday) aria += ' Birthday — you turn ' + T.AGE_TURNS + '.';
    if (eclipse) aria += ' ' + eclipse.kind + '.';
    if (astro && rx.length) aria += ' Retrograde: ' + rx.map(function (w) { return w.name; }).join(', ') + '.';
    if (events.length) aria += ' ' + events.length + ' personal item' + (events.length > 1 ? 's' : '') + '.';

    let eventHTML = '';
    if (events.length) {
      const e = events[0], accent = accentOf(e.pillar);
      eventHTML = '<span class="cal-event accent-' + accent + '"><i></i>' + T.esc(e.title) + '</span>' + (events.length > 1 ? '<span class="cal-more">+' + (events.length - 1) + '</span>' : '');
    }

    return '<button class="' + cls.join(' ') + '" data-action="select-day" data-date="' + date + '" aria-pressed="' + isSel + '" aria-label="' + T.esc(aria) + '">' +
      '<span class="cal-cell-top"><span class="cal-num">' + d.getDate() + '</span><span class="cal-flags">' +
        (isBday ? '<span class="age-badge">' + T.AGE_TURNS + '</span>' : '') +
        (eclipse ? '<span class="eclipse-flag" title="' + T.esc(eclipse.kind) + '">' + (eclipse.type === 'solar' ? '◉' : '◐') + '</span>' : '') +
      '</span></span>' +
      '<span class="cal-cell-mid">' + eventHTML + '</span>' +
      '<span class="cal-cell-bottom"><span class="rx-dots">' +
        rx.map(function (w) { return '<i class="rx-dot p-' + w.planet + '" title="' + T.esc(w.name + ' retrograde') + '"></i>'; }).join('') +
      '</span>' + (rec ? T.moonSVG(rec.phase, 15) : '') + '</span>' +
    '</button>';
  }

  function buildMonthBrief(mk) {
    const mnum = parseInt(mk.slice(5, 7), 10);
    const theme = T.MONTH_THEMES[mk] || { title: T.fmtMonthYear(mk), text: '' };
    const windows = T.primeWindowsForMonth(mk);
    const dates = T.datesOfMonth(mk);
    const mStart = dates[0], mEnd = dates[dates.length - 1];
    const intention = (T.state.months[mk] && T.state.months[mk].intention) || '';
    const astro = T.astroOn();

    // Mercury status
    const merc = [];
    T.mercuryWindows.forEach(function (w, i) {
      if (w.shadowStartDate && w.shadowEndDate && w.shadowStartDate <= mEnd && w.shadowEndDate >= mStart) {
        merc.push('<li><span class="ml-tag">Shadow</span><span>' + T.esc(T.fmtRange(w.shadowStartDate, w.shadowEndDate)) + ' <small>Cycle ' + (i + 1) + ' · optional extra caution</small></span></li>');
      }
      if (w.start <= mEnd && w.end >= mStart) {
        merc.push('<li><span class="ml-tag tag-rx">☿ ℞</span><span>' + T.esc(T.fmtRange(w.start, w.end)) + ' <small>' + T.esc(w.startSignName + ' → ' + w.endSignName) + ' · ' + w.startTime + '–' + w.endTime + ' IST</small></span></li>');
      }
    });

    // Circle these dates: stations, eclipses, lunations (not on eclipse dates), Sun + outer ingresses.
    const circle = [];
    A.stations.forEach(function (s) { if (s.date.slice(0, 7) === mk) circle.push({ date: s.date, time: s.time, title: s.label, glyph: s.glyph, planet: s.planet, kind: 'station' }); });
    A.eclipses.forEach(function (e) { if (e.date.slice(0, 7) === mk) circle.push({ date: e.date, time: e.time, title: e.kind, glyph: e.glyph, planet: e.type === 'solar' ? 'su' : 'mo', kind: 'eclipse' }); });
    A.lunations.forEach(function (l) { if (l.date.slice(0, 7) === mk && !eclipseOn(l.date)) circle.push({ date: l.date, time: l.time, title: l.label, glyph: l.type === 'new' ? '●' : '○', planet: l.type === 'new' ? 'su' : 'mo', kind: 'lunation' }); });
    A.ingresses.forEach(function (i) {
      if (i.date.slice(0, 7) !== mk) return;
      if (i.planet === 'su' || ['ju', 'sa', 'ur', 'ne', 'pl'].indexOf(i.planet) !== -1) {
        circle.push({ date: i.date, time: i.time, title: i.label, glyph: i.glyph, planet: i.planet, kind: 'ingress' });
      }
    });
    circle.sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });

    return '' +
      '<section class="card month-brief">' +
        '<div class="mb-top">' +
          '<div><span class="eyebrow">MONTH BRIEF · ' + T.MONTHS[mnum - 1].toUpperCase() + ' ' + T.YEAR + '</span><h3>' + T.esc(theme.title) + '</h3></div>' +
          '<label class="intention"><span>Intention for ' + T.MONTHS[mnum - 1] + '</span><input type="text" data-bind="month-intention" data-month="' + mk + '" value="' + T.esc(intention) + '" placeholder="One sentence: what is this month for?" maxlength="140" autocomplete="off"></label>' +
        '</div>' +
        '<p class="mb-theme">' + T.esc(theme.text) + '</p>' +
        (astro
          ? '<div class="mb-grid">' +
              '<div class="mb-col"><h4><i class="dot accent-lime"></i>Prime action windows</h4>' +
                (windows.length
                  ? '<ul class="prime-list">' + windows.map(function (w) { return '<li><span></span>' + T.esc(T.fmtRange(w.start, w.end)) + '</li>'; }).join('') + '</ul>'
                  : '<p class="muted small">No prime window this month. Use it to build, review and prepare — that is still progress.</p>') +
                '<p class="tiny">Mercury direct &amp; out of shadow · no eclipse ±3 days · no planet station ±2 days.</p>' +
              '</div>' +
              '<div class="mb-col"><h4><i class="dot accent-gold"></i>Mercury status</h4>' +
                (merc.length ? '<ul class="mercury-list">' + merc.join('') + '</ul>' : '<p class="small muted">Mercury is direct and out of shadow all month.</p>') +
                '<p class="tiny">Venus is direct all year. Dates are IST.</p>' +
              '</div>' +
              '<div class="mb-col"><h4><i class="dot accent-coral"></i>Circle these dates</h4>' +
                (circle.length ? '<ul class="date-list">' + circle.map(function (c) {
                  return '<li><span class="dl-date">' + T.esc(T.fmtDayMonth(c.date)) + '</span><span class="dl-glyph p-' + c.planet + '">' + c.glyph + '</span><span class="dl-title">' + T.esc(c.title) + '</span><span class="dl-time">' + c.time + '</span></li>';
                }).join('') + '</ul>' : '<p class="muted small">Quiet month on the sky calendar.</p>') +
              '</div>' +
            '</div>'
          : '<p class="tiny">The astrological layer is switched off, so sky windows are hidden. The month brief and intention still work — turn the sky back on in Customise.</p>') +
      '</section>';
  }

  function mercuryStatusLine(ti) {
    if (ti.mercuryRxWindow) {
      const w = ti.mercuryRxWindow;
      return '☿ Mercury retrograde: day ' + w.dayNo + ' of ' + w.totalDays + ' · direct again ' + T.fmtDateShort(w.end) + ' at ' + w.endTime + ' IST.';
    }
    if (ti.shadow) {
      if (ti.shadow.phase === 'pre') {
        return '☿ Mercury is in its pre-retrograde shadow (since ' + T.fmtDateShort(ti.shadow.shadowStartDate) + '). Retrograde begins ' + T.fmtDateShort(ti.shadow.start) + ' at ' + ti.shadow.startTime + ' IST; the whole cycle clears ' + T.fmtDateShort(ti.shadow.shadowEndDate) + '.';
      }
      return '☿ Mercury is in its post-retrograde shadow. It clears on ' + T.fmtDateShort(ti.shadow.shadowEndDate) + ' at ' + ti.shadow.shadowEndTime + ' IST.';
    }
    return '☿ Mercury is direct and out of shadow today.';
  }

  function birthdayDayLine() {
    const bs = T.birthdaySky();
    if (!bs) return 'Review, celebrate, set intentions — do not launch.';
    const parts = [bs.phaseName + ' Moon in ' + bs.moon.sign.name, 'Sun at ' + bs.sun.degLabel + ' ' + bs.sun.sign.name];
    const st = bs.stationsNear[0];
    if (st) {
      const when = st.delta === 0
        ? ' at ' + st.time + ' IST'
        : ' ' + Math.abs(st.delta) + ' day' + (Math.abs(st.delta) === 1 ? '' : 's') + (st.delta < 0 ? ' before' : ' after');
      parts.push(st.name + ' stations ' + (st.station === 'retro' ? 'retrograde' : 'direct') + when);
    }
    return parts.join(' · ') + '. Review, celebrate, set intentions — do not launch.';
  }

  function buildDayPanel(date) {
    const rec = T.getDay(date);
    const ti = T.toneForDay(date);
    const guide = T.guidanceForDay(date);
    const rx = ti.activeRx;
    const voids = T.voidsOnDate(date);
    const eclipse = eclipseOn(date);
    const events = T.state.events.filter(function (e) { return e.date === date; });
    const isBday = date === T.BIRTHDAY;
    const ruleNo = T.ruleOfDay(date);
    const rule = T.RULES[ruleNo - 1];
    const ruleTotal = T.RULES.length;
    const lived = !!T.state.ruleDays[date];
    const canPrev = date > '2027-01-01';
    const canNext = date < '2027-12-31';
    const d = T.parseDate(date);
    const phase = T.phaseForDate(date);
    const astro = T.astroOn();

    const pillarOptions = T.PILLAR_ORDER.map(function (k) {
      return '<option value="' + k + '">' + T.esc(T.PILLAR_META[k].label) + '</option>';
    }).join('') + '<option value="personal">Personal</option>';

    return '' +
      '<div class="dp-head">' +
        '<div><span class="eyebrow">SELECTED DAY · ' + T.esc(phase.name).toUpperCase() + '</span><h2>' + T.WEEKDAYS_LONG[d.getDay()] + ', <em>' + d.getDate() + ' ' + T.MONTHS[d.getMonth()] + '</em></h2>' +
          '<p class="dp-meta">' + d.getFullYear() + ' · ' + (isBday ? 'Birthday · age ' + T.AGE_TURNS : 'Age ' + T.ageOnDate(date)) + ' · Day ' + T.dayOfYear(date) + ' of 365</p></div>' +
        '<div class="dp-nav"><button class="icon-btn icon-btn-sm" data-action="select-prev-day" aria-label="Previous day"' + (canPrev ? '' : ' disabled') + '>←</button><button class="icon-btn icon-btn-sm" data-action="select-next-day" aria-label="Next day"' + (canNext ? '' : ' disabled') + '>→</button></div>' +
      '</div>' +

      (astro
        ? '<div class="dp-status tone-' + ti.tone + '">' + T.tonePill(ti.tone) + '<p>' + T.esc(ti.description) + '</p></div>'
        : '<div class="dp-status"><p>The astrological layer is switched off. Turn it on in Customise to see the sky notes for this day — your plan, birthday and rule of the day still work.</p></div>') +

      (isBday ? '<div class="dp-birthday"><span class="eyebrow">BIRTHDAY · AGE ' + T.AGE_TURNS + '</span><strong>You turn ' + T.AGE_TURNS + ' today.</strong><p>' + T.esc(birthdayDayLine()) + '</p><button class="text-link" data-action="open-birthday">Full birthday brief →</button></div>' : '') +

      (astro && eclipse ? '<div class="dp-eclipse"><span class="eclipse-flag">' + (eclipse.type === 'solar' ? '◉' : '◐') + '</span><div><strong>' + T.esc(eclipse.kind) + ' · ' + T.esc(eclipse.signName) + ' ' + T.esc(eclipse.degLabel) + '</strong><span>Exact at ' + eclipse.time + ' IST · keep ±3 days light</span></div></div>' : '') +

      (astro
        ? '<div class="dp-section">' +
            '<h4 class="dp-title">Sky at 12:00 IST ' + (rec ? '<span class="dp-moon">' + T.moonSVG(rec.phase, 16) + T.esc(rec.phaseName) + ' · ' + Math.round(rec.illum * 100) + '% lit</span>' : '') + '</h4>' +
            '<div class="sky-chips detail">' + T.skyChips(rec, true) + '</div>' +
          '</div>' +
          '<div class="dp-section">' +
            '<h4 class="dp-title">Retrograde now</h4>' +
            (rx.length
              ? '<div class="rx-now-list">' + rx.map(function (w) {
                  return '<div class="rx-now p-' + w.planet + '"><span class="rx-now-glyph">' + w.glyph + '</span><div class="rx-now-copy"><strong>' + w.name + ' <sup>℞</sup> <small>' + T.esc(w.startSignName + ' ' + w.startDegLabel + ' → ' + w.endSignName + ' ' + w.endDegLabel) + '</small></strong><span>Day ' + w.dayNo + ' of ' + w.totalDays + ' · ends ' + T.fmtDateShort(w.end) + ' at ' + w.endTime + ' IST</span></div></div>';
                }).join('') + '</div>'
              : '<p class="muted small">No planets retrograde today — rare and worth enjoying.</p>') +
            '<p class="tiny dp-mercury">' + T.esc(mercuryStatusLine(ti)) + '</p>' +
          '</div>' +
          '<div class="dp-section">' +
            '<h4 class="dp-title">How to use the day</h4>' +
            '<div class="dp-guide">' +
              '<div class="brief-list good"><h4><span>+</span> Good for</h4><ul>' + guide.good.map(function (x) { return '<li>' + T.esc(x) + '</li>'; }).join('') + '</ul></div>' +
              '<div class="brief-list care"><h4><span>!</span> Keep in mind</h4><ul>' + guide.care.map(function (x) { return '<li>' + T.esc(x) + '</li>'; }).join('') + '</ul></div>' +
            '</div>' +
          '</div>' +
          '<div class="dp-section">' +
            '<h4 class="dp-title">Void-of-course Moon <span class="tiny">classical definition</span></h4>' +
            (voids.length
              ? '<ul class="void-list">' + voids.map(function (v) { return '<li><span class="void-moon">' + T.moonSVG(0.2, 14) + '</span><span>' + T.esc(T.voidDisplay(v, date)) + '</span></li>'; }).join('') + '</ul>'
              : '<p class="muted small">No void period today.</p>') +
            '<p class="tiny">The Moon is void after its last exact major aspect to Sun–Saturn until it changes sign. Some astrologers also count the outer planets.</p>' +
          '</div>'
        : '') +

      '<div class="dp-section">' +
        (rule
          ? '<h4 class="dp-title">Rule of the day <span class="tiny">Rule ' + T.pad2(ruleNo) + ' of ' + ruleTotal + '</span></h4>' +
            '<div class="dp-rule"><span class="dp-rule-num">' + T.pad2(ruleNo) + '</span><div><p>“' + T.esc(rule.text) + '”</p><button class="btn btn-small ' + (lived ? 'btn-done' : 'btn-ghost') + '" data-action="toggle-rule-day" data-date="' + date + '">' + (lived ? T.icons.check + ' Lived it' : 'Mark as lived') + '</button></div></div>'
          : '<h4 class="dp-title">Rule of the day</h4><p class="muted small">No rules yet. <button class="text-link" data-nav="customise">Write your code →</button></p>') +
      '</div>' +

      '<div class="dp-section">' +
        '<h4 class="dp-title">Your plan <span class="tiny">' + events.length + ' item' + (events.length === 1 ? '' : 's') + '</span></h4>' +
        (events.length
          ? '<ul class="dp-events">' + events.map(function (e) {
              const accent = accentOf(e.pillar);
              return '<li class="accent-' + accent + '"><i class="dot accent-' + accent + '"></i><span>' + T.esc(e.title) + '</span><small>' + T.esc(pillarLabel(e.pillar)) + '</small><button data-action="delete-event" data-id="' + T.esc(e.id) + '" aria-label="Remove event" title="Remove event">' + T.icons.close + '</button></li>';
            }).join('') + '</ul>'
          : '') +
        '<form class="event-form" data-form="add-event" data-date="' + date + '">' +
          '<input type="text" name="title" placeholder="Add a deadline, interview or reminder…" maxlength="90" required autocomplete="off" aria-label="Event title">' +
          '<div class="event-form-row">' +
            '<select name="pillar" aria-label="Category">' + pillarOptions + '</select>' +
            '<button class="btn btn-small btn-primary" type="submit">Add to day</button>' +
          '</div>' +
        '</form>' +
      '</div>';
  }
})();
