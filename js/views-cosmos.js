/* Build Year — Cosmos: Mercury desk, retrograde map, playbook, birthday portal, logs. */
(function () {
  'use strict';
  const T = window.T27;
  const A = window.ASTRO;
  T.views = T.views || {};

  const YEAR_START = '2027-01-01';
  const YEAR_END = '2027-12-31';
  const DAYS = 365;
  const posPct = function (date) { return (T.diffDays(date, YEAR_START) / DAYS) * 100; };
  const ASPECT_KEY = { 0: 'conj', 120: 'trine', 180: 'opp', 90: 'square' };

  function mySunSign() {
    return T.birthdayStar().sign;
  }
  function oppositeOf(sign) {
    const idx = T.SIGNS.findIndex(function (s) { return s.name === sign.name; });
    return T.SIGNS[(idx + 6) % 12];
  }

  function mercuryDesk() {
    const n = T.mercuryWindows.length;
    return '' +
      '<section class="card mercury-desk">' +
        '<header class="section-head">' +
          '<div><span class="eyebrow">MERCURY · THE DETAILS PLANET</span><h2>' + T.numberWord(n) + ' retrogrades. ' + T.numberWord(n) + ' review seasons.</h2><p class="section-lede">Mercury governs paperwork, plans, tech, travel and the words we send. In ' + T.YEAR + ' it turns retrograde ' + T.numberWord(n).toLowerCase() + ' times — all in water or air signs, all asking for a second pass rather than a stop.</p></div>' +
          '<div class="desk-fact"><strong>' + n + '</strong><span>retrograde cycle' + (n === 1 ? '' : 's') + '</span><em>Venus is direct all year</em></div>' +
        '</header>' +
        '<div class="mercury-grid">' +
          T.mercuryWindows.map(function (w, i) {
            const sh = T.diffDays(w.shadowEndDate, w.shadowStartDate) + 1;
            const ing = (w.ingresses || [])[0];
            return '<article class="mercury-cycle">' +
              '<div class="mc-top"><span class="mc-no">CYCLE 0' + (i + 1) + '</span><span class="mc-dates">' + T.esc(T.fmtRange(w.start, w.end)) + '</span></div>' +
              '<div class="mc-sign"><span class="mc-glyph">☿</span><span><strong>' + T.esc(w.startSignName + ' ' + w.startDegLabel) + ' <i class="rx-i">℞</i></strong><small>→ ' + T.esc(w.endSignName + ' ' + w.endDegLabel) + ' · ' + w.days + ' days</small></span></div>' +
              '<p class="mc-theme">' + T.esc(T.MERCURY_THEMES[i] || '') + '</p>' +
              '<dl class="mc-facts">' +
                '<div><dt>Stations Rx</dt><dd>' + T.esc(T.fmtDateShort(w.start)) + ' · ' + w.startTime + ' IST</dd></div>' +
                '<div><dt>Stations direct</dt><dd>' + T.esc(T.fmtDateShort(w.end)) + ' · ' + w.endTime + ' IST</dd></div>' +
                '<div><dt>Shadow window</dt><dd>' + T.esc(T.fmtRange(w.shadowStartDate, w.shadowEndDate)) + ' · ' + sh + ' days</dd></div>' +
                (ing ? '<div><dt>Backtracks into</dt><dd>' + T.esc(ing.signName) + ' · ' + T.esc(T.fmtDateShort(ing.date)) + ' ' + ing.time + ' IST</dd></div>' : '') +
              '</dl>' +
              '<div class="mc-bar" aria-hidden="true"><span class="mc-shadow" style="left:' + posPct(w.shadowStartDate).toFixed(2) + '%;width:' + (posPct(w.shadowEndDate) - posPct(w.shadowStartDate)).toFixed(2) + '%"></span><span class="mc-rx" style="left:' + posPct(w.start).toFixed(2) + '%;width:' + (posPct(w.end) - posPct(w.start)).toFixed(2) + '%"></span></div>' +
              '<p class="tiny">The shadow is optional extra caution — the weeks either side when Mercury crosses the degrees it will revisit. The retrograde window itself is the core review season.</p>' +
            '</article>';
          }).join('') +
        '</div>' +
      '</section>';
  }

  function gantt() {
    const monthsHtml = T.MONTHS_SHORT.map(function (m, i) {
      return '<span class="g-month" style="left:' + ((i / 12) * 100).toFixed(3) + '%">' + m + '</span>';
    }).join('');
    const eclTicks = A.eclipses.map(function (e) {
      return '<span class="g-eclipse ' + e.type + '" style="left:' + posPct(e.date).toFixed(2) + '%" title="' + T.esc(e.kind + ' · ' + T.fmtDateShort(e.date) + ' · ' + e.signName + ' ' + e.degLabel) + '"></span>';
    }).join('');
    const bdayPct = posPct(T.BIRTHDAY).toFixed(2);
    const bdayLabel = T.fmtDayMonth(T.BIRTHDAY);
    const rows = T.PLANET_ORDER.map(function (key) {
      const body = T.BODY[key];
      const wins = T.rxWindows.filter(function (w) { return w.planet === key && w.start <= YEAR_END && w.end >= YEAR_START; });
      const bars = wins.map(function (w) {
        const cs = w.start < YEAR_START ? YEAR_START : w.start;
        const ce = w.end > YEAR_END ? YEAR_END : w.end;
        const left = posPct(cs);
        const width = Math.max(posPct(ce) + (100 / DAYS) - left, 0.8);
        const clippedL = w.start < YEAR_START, clippedR = w.end > YEAR_END;
        const range = clippedL ? '→ ' + T.fmtDayMonth(w.end) : clippedR ? T.fmtDayMonth(w.start) + ' → 2028' : T.fmtRange(w.start, w.end);
        const tip = body.name + ' retrograde ' + T.fmtRange(w.start, w.end) + ' · ' + w.startSignName + ' ' + w.startDegLabel + ' → ' + w.endSignName + ' ' + w.endDegLabel + ' · stations ' + w.startTime + ' / ' + w.endTime + ' IST';
        const tiny = !clippedL && !clippedR && width < 12;
        const cls = 'g-bar p-' + key + (clippedL ? ' clip-l' : '') + (clippedR ? ' clip-r' : '') + (tiny ? ' is-tiny' : '');
        const label = '<b' + (clippedL || clippedR || tiny ? ' class="clip-label"' : '') + '>' + T.esc(range) + '</b>';
        return '<span class="' + cls + '" style="left:' + left.toFixed(2) + '%;width:' + width.toFixed(2) + '%" title="' + T.esc(tip) + '">' + label + '</span>';
      }).join('');
      const directAll = key === 've';
      return '<div class="g-row' + (directAll ? ' is-direct' : '') + '">' +
        '<div class="g-label p-' + key + '"><span class="g-glyph">' + body.glyph + '</span><span><strong>' + body.name + '</strong><small>' + (wins.length ? wins.length + ' retrograde' + (wins.length > 1 ? 's' : '') : '') + '</small></span></div>' +
        '<div class="g-track">' + bars +
          (directAll ? '<span class="g-direct-note">Direct all year · next retrograde May–Jun 2028</span>' : '') +
          '<span class="g-bday" style="left:' + bdayPct + '%" title="Your birthday · ' + T.esc(T.fmtDateShort(T.BIRTHDAY)) + '"></span>' +
        '</div>' +
      '</div>';
    }).join('');

    return '' +
      '<section class="card gantt-card">' +
        '<header class="section-head">' +
          '<div><span class="eyebrow">THE RETROGRADE MAP · ' + T.YEAR + '</span><h2>When each planet walks backwards.</h2><p class="section-lede">Bars show exact retrograde windows in IST. The ember line is your birthday, ' + T.esc(bdayLabel) + '; the ticks at the top are eclipses. Slow outer-planet retrogrades are background weather, not reasons to pause your year — use the playbook below for what each one is actually good for.</p></div>' +
          '<div class="gantt-key"><span><i class="dot accent-coral"></i>Birthday ' + T.esc(bdayLabel) + '</span><span><i class="dot accent-gold"></i>Eclipse</span><span><i class="dot accent-lime"></i>Clipped by year edge</span></div>' +
        '</header>' +
        '<div class="gantt-scroll"><div class="gantt">' +
          '<div class="g-head g-label"><span class="eyebrow">PLANET</span><span class="tiny">hover a bar</span></div>' +
          '<div class="g-track g-months">' + monthsHtml + eclTicks + '<span class="g-bday" style="left:' + bdayPct + '%"></span></div>' +
          rows +
        '</div></div>' +
        '<p class="tiny gantt-foot"><span class="gantt-hint">Swipe the chart sideways to see May–December. </span>Retrograde = the planet appears to move backward through the zodiac from Earth. Stations are the exact turnaround moments; they get a ±2 day buffer in this planner. Eclipse ticks: <span class="tk solar"></span> solar <span class="tk lunar"></span> lunar.</p>' +
      '</section>';
  }

  function eclipses() {
    const total = A.eclipses.find(function (e) { return e.type === 'solar' && e.kind.indexOf('Total') === 0; });
    const sun = mySunSign();
    const opp = oppositeOf(sun);
    return '' +
      '<section class="card eclipse-card">' +
        '<header class="card-head"><div><span class="eyebrow">ECLIPSES · ' + A.eclipses.length + ' IN ' + T.YEAR + '</span><h3>Loud sky days. Keep them light.</h3></div><span class="pill">±3 day buffer</span></header>' +
        '<div class="eclipse-grid">' +
          A.eclipses.map(function (e) {
            const d = T.parseDate(e.date);
            const near = e.signName === sun.name || e.signName === opp.name;
            return '<button class="eclipse-item ' + e.type + (near ? ' on-axis' : '') + (total && e.date === total.date ? ' is-total' : '') + '" data-action="open-day" data-date="' + e.date + '">' +
              '<span class="ec-date"><strong>' + T.pad2(d.getDate()) + '</strong><span>' + T.MONTHS_SHORT[d.getMonth()] + '</span></span>' +
              '<span class="ec-copy"><span class="eyebrow">' + T.esc(e.kind.toUpperCase()) + '</span><strong>' + T.esc(e.signName + ' ' + e.degLabel) + '</strong><small>' + e.time + ' IST' + (near ? ' · ' + T.esc(sun.name + '/' + opp.name) + ' axis' : '') + '</small></span>' +
              '<span class="ec-glyph">' + (e.type === 'solar' ? '☉' : '☽') + '</span>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<p class="tiny">A solar eclipse is a New Moon that lands close to the lunar nodes; a lunar eclipse is a Full Moon that does. Use the ±3 days for rest, closure and perspective — not launches, ultimatums or signatures you cannot undo.</p>' +
      '</section>';
  }

  function playbook() {
    return '' +
      '<section class="card playbook-card">' +
        '<header class="section-head"><div><span class="eyebrow">THE RETROGRADE PLAYBOOK</span><h2>Review is not retreat.</h2><p class="section-lede">Every retrograde gets a job description here: what it is genuinely useful for, where to add a second look, and when it ends. No doom, no superstition — just better buffers.</p></div></header>' +
        '<div class="playbook-grid">' +
          T.PLANET_ORDER.map(function (key) {
            const p = T.PLAYBOOK[key];
            const wins = T.rxWindows.filter(function (w) { return w.planet === key && w.end >= YEAR_START && w.start <= YEAR_END; });
            const status = key === 've' ? '<span class="pb-status direct">Direct all year</span>' : wins.map(function (w) {
              const cs = w.start < YEAR_START ? YEAR_START : w.start;
              const ce = w.end > YEAR_END ? YEAR_END : w.end;
              return '<span class="pb-status p-' + key + '">℞ ' + T.esc(T.fmtRange(cs, ce)) + (w.start < YEAR_START ? ' (from Dec 2026)' : '') + (w.end > YEAR_END ? ' → 2028' : '') + '</span>';
            }).join('');
            return '<article class="pb-item p-' + key + '">' +
              '<header class="pb-head"><span class="pb-glyph">' + p.glyph + '</span><div><strong>' + p.name + '</strong><small>' + T.esc(p.tagline) + '</small></div></header>' +
              '<div class="pb-statuses">' + status + '</div>' +
              '<div class="pb-row good"><span>Good for</span><p>' + T.esc(p.good) + '</p></div>' +
              '<div class="pb-row care"><span>Add care</span><p>' + T.esc(p.care) + '</p></div>' +
              '<p class="pb-tail">' + T.esc(p.tail) + '</p>' +
            '</article>';
          }).join('') +
        '</div>' +
      '</section>';
  }

  function birthdayPortal() {
    const bs = T.birthdaySky();
    if (!bs) return '';
    const sign = bs.sun.sign;
    const opp = oppositeOf(sign);
    const star = T.birthdayStar();
    const bd = T.parseDate(T.BIRTHDAY);
    const nearSt = bs.stationsNear[0] || null;
    const nearEc = bs.eclipsesNear[0] || null;
    const axis = bs.eclipsesAxis || [];
    const hits = T.transitHits();

    let headline = 'You turn ' + T.AGE_TURNS + ' under a ' + bs.phaseName + ' Moon.';
    if (nearSt && Math.abs(nearSt.delta) <= 1) {
      const when = nearSt.delta === 0 ? ' that day' : (nearSt.delta < 0 ? ' the day before' : ' the day after');
      headline = 'You turn ' + T.AGE_TURNS + ' under a ' + bs.phaseName + ' Moon — and ' + nearSt.name + ' stations ' + (nearSt.station === 'retro' ? 'retrograde' : 'direct') + when + '.';
    }

    let moonName = T.phaseForDate(T.BIRTHDAY).name;
    let phaseMeaning = T.MOON_PHASE_MEANING[bs.phaseName] || '';

    const stationFact = (function () {
      const st = nearSt || bs.nearestStation;
      if (!st) return '';
      const isNear = nearSt && Math.abs(nearSt.delta) <= 15;
      const when = st.delta === 0 ? 'on your birthday' : (Math.abs(st.delta) + ' day' + (Math.abs(st.delta) === 1 ? '' : 's') + (st.delta < 0 ? ' before' : ' after'));
      return '<div class="pf-item' + (Math.abs(st.delta) <= 1 ? ' is-hot' : '') + '"><span class="eyebrow">' + T.esc(st.name.toUpperCase()) + ' STATIONS ' + (st.station === 'retro' ? 'RETROGRADE' : 'DIRECT') + '</span><strong>' + T.esc(T.fmtDateShort(st.date)) + ' · ' + st.time + ' IST · ' + T.esc(st.signName + ' ' + st.degLabel) + '</strong><small>' + (isNear ? 'The station happens ' + when + '. Treat its station days as review days, not launch days — especially for long-term commitments.' : 'The nearest planetary station to your birthday in ' + T.YEAR + ' (' + when + '). Keep a little extra buffer around it.') + '</small></div>';
    })();

    const eclipseFact = (function () {
      const e = nearEc || bs.nearestEclipse;
      if (!e) return '';
      const isNear = nearEc && Math.abs(nearEc.delta) <= 15;
      const when = e.delta === 0 ? 'on your birthday' : (Math.abs(e.delta) + ' day' + (Math.abs(e.delta) === 1 ? '' : 's') + (e.delta < 0 ? ' before' : ' after'));
      const onAxis = e.sign === bs.sun.signIndex || e.signName === sign.name || e.signName === opp.name;
      return '<div class="pf-item"><span class="eyebrow">' + T.esc(e.kind.toUpperCase()) + '</span><strong>' + T.esc(T.fmtDateShort(e.date)) + ' · ' + T.esc(e.signName + ' ' + e.degLabel) + '</strong><small>' + (isNear ? 'Falls ' + when + (onAxis ? ' — on your Sun-sign axis' : '') + '. Keep ±3 days light for launches, ultimatums and signatures.' : 'The nearest eclipse to your birthday in ' + T.YEAR + ' (' + when + '). Still worth keeping ±3 days light.') + '</small></div>';
    })();

    const hitItems = hits.slice(0, 4).map(function (h) {
      const body = T.BODY[h.planet];
      const key = ASPECT_KEY[h.angle];
      const copy = (T.TRANSIT_COPY[h.planet] && T.TRANSIT_COPY[h.planet][key]) || '';
      const tag = body.name.toUpperCase() + ' ' + T.ASPECT_TAG[h.angle] + ' YOUR SUN · ' + T.fmtDayMonth(h.date).toUpperCase();
      return '<div class="pr-item"><span class="pr-tag">' + T.esc(tag) + '</span><p>Closest pass around <strong>' + T.esc(T.fmtDateShort(h.date)) + '</strong> at ' + T.esc(h.sign.name + ' ' + T.degLabel(h.deg)) + ' — an orb of ' + h.orb.toFixed(2) + '°' + (h.retro ? ' (retrograde)' : '') + '.</p><p class="pr-use"><strong>Use it:</strong> ' + T.esc(copy) + '</p></div>';
    }).join('');

    const noHits = '<div class="pr-item"><span class="pr-tag">JUPITER &amp; SATURN · NO CLOSE ASPECT</span><p>Neither Jupiter nor Saturn comes within 1.5° of an exact conjunction, trine, opposition or square to your birthday Sun in ' + T.YEAR + '. The year\'s tone comes more from the eclipse axis and the Mercury cycles than from a single outer-planet transit.</p><p class="pr-use"><strong>Use it:</strong> Let your own rules and milestones set the direction; use the sky dates for buffers.</p></div>';

    const axisItem = axis.length
      ? '<div class="pr-item"><span class="pr-tag">ECLIPSES ON THE ' + T.esc(sign.name.toUpperCase()) + '–' + T.esc(opp.name.toUpperCase()) + ' AXIS</span><p>' + axis.map(function (e) {
          return T.fmtDateShort(e.date) + ' · ' + e.kind + ' in ' + e.signName + ' ' + e.degLabel + ' (' + (e.axis === 'same' ? 'same sign as your Sun' : 'opposite your Sun') + ')';
        }).join(' · ') + '.</p><p class="pr-use"><strong>Use it:</strong> Eclipses on your Sun-sign axis tend to make identity and direction feel louder. Keep the ±3 days around them light, decide from evidence rather than mood, and let the birthday reset be the place where you choose what comes next.</p></div>'
      : '<div class="pr-item"><span class="pr-tag">ECLIPSES · NO ' + T.esc(sign.name.toUpperCase()) + '–' + T.esc(opp.name.toUpperCase()) + ' AXIS HIT</span><p>No eclipse in ' + T.YEAR + ' lands in ' + T.esc(sign.name) + ' or ' + T.esc(opp.name) + ', so eclipse season is less personal to your Sun-sign axis.</p><p class="pr-use"><strong>Use it:</strong> Still keep ±3 days around each eclipse light for launches and signatures — the sky is loud even when it is not aimed at your sign.</p></div>';

    const signItem = '<div class="pr-item"><span class="pr-tag">YOUR BIRTHDAY SUN · ' + T.esc(sign.name.toUpperCase()) + '</span><p>' + T.esc(sign.name) + ': ' + T.esc(T.SIGN_TRAITS[sign.name] || sign.element) + '. The Sun on your birthday is the anchor this Sun-sign reading is timed to.</p><p class="pr-use"><strong>Use it:</strong> Let the birthday reset be the place where you decide what the next year stands for — and let the dates above add helpful buffers, not excuses.</p></div>';

    return '' +
      '<section class="card portal" id="birthdayPortal">' +
        '<div class="portal-banner">' +
          '<div class="portal-date"><span class="pd-day">' + T.pad2(bd.getDate()) + '</span><span class="pd-month">' + T.MONTHS_SHORT[bd.getMonth()].toUpperCase() + '<br>' + bd.getFullYear() + '</span><span class="pd-age">' + T.AGE_BEFORE + ' → ' + T.AGE_TURNS + '</span></div>' +
          '<div class="portal-copy">' +
            '<span class="eyebrow">THE BIRTHDAY PORTAL · SUN-SIGN READING</span>' +
            '<h2>' + T.esc(headline) + '</h2>' +
            '<p>Because only your birth date (' + T.esc(T.fmtDayMonthLong(T.BIRTHDAY)) + ') is known, this is a <strong>' + T.esc(sign.name) + ' Sun-sign</strong> reading, not a full natal chart. It tracks what the sky is doing to your birthday Sun at ' + T.esc(bs.sun.degLabel + ' ' + sign.name) + ' in ' + T.YEAR + ', which is enough to time the year honestly without inventing a birth chart.</p>' +
          '</div>' +
        '</div>' +
        '<div class="portal-grid">' +
          '<div class="portal-facts">' +
            '<div class="pf-item"><span class="eyebrow">SUN ON YOUR BIRTHDAY</span><strong>' + T.esc(bs.sun.degLabel + ' ' + sign.name) + '</strong><small>' + T.esc((T.SIGN_TRAITS[sign.name] || sign.element) + ' · the degree the year is timed to') + '</small></div>' +
            '<div class="pf-item"><span class="eyebrow">MOON ON YOUR BIRTHDAY</span><strong>' + T.esc(bs.phaseName + ' · ' + bs.moon.sign.name + ' ' + bs.moon.degLabel) + '</strong><small>' + T.esc(phaseMeaning || ('Moon in ' + bs.moon.sign.name + ' · ' + Math.round(bs.illum * 100) + '% lit')) + '</small></div>' +
            stationFact +
            eclipseFact +
          '</div>' +
          '<div class="portal-read">' +
            '<h3>What the sky is doing to your ' + T.esc(sign.name) + ' Sun in ' + T.YEAR + '</h3>' +
            (hitItems || noHits) +
            axisItem +
            signItem +
          '</div>' +
        '</div>' +
        '<div class="portal-cta"><button class="btn btn-primary" data-action="open-day" data-date="' + T.BIRTHDAY + '">Open ' + T.esc(T.fmtDayMonthLong(T.BIRTHDAY)) + ' in the day view ' + T.icons.arrow + '</button><button class="btn btn-ghost" data-action="cal-birthday">See ' + T.esc(T.MONTHS[bd.getMonth()]) + ' calendar</button></div>' +
        '<p class="tiny">Sun-sign guidance only. A full natal chart needs birth year, exact time and city. Houses are not used in this planner; positions and times come from the ' + T.YEAR + ' ephemeris in IST.</p>' +
      '</section>';
  }

  function positionsTable() {
    const cols = T.SKY_ORDER;
    return '' +
      '<section class="card positions-card">' +
        '<header class="card-head"><div><span class="eyebrow">WHERE THE PLANETS ARE · ' + T.YEAR + '</span><h3>Mid-month positions at 12:00 IST</h3></div><span class="pill">15th of each month</span></header>' +
        '<div class="table-scroll"><table class="positions-table"><thead><tr><th scope="col">Month</th>' +
          cols.map(function (k) { return '<th scope="col" title="' + T.esc(T.BODY[k].name) + '"><span class="p-' + k + '">' + T.BODY[k].glyph + '</span><span class="sr-only"> ' + T.BODY[k].name + '</span></th>'; }).join('') +
        '</tr></thead><tbody>' +
          A.monthly.map(function (m) {
            const key = m.key;
            return '<tr data-action="goto-month" data-month="' + key + '" tabindex="0" role="button" aria-label="Open ' + T.fmtMonthYear(key) + ' in the calendar"><th scope="row">' + T.MONTHS_SHORT[m.month - 1] + '<small>' + key.slice(0, 4) + '</small></th>' +
              cols.map(function (k) {
                const b = m.snapshot[k];
                const cls = b.retro ? 'is-rx' : '';
                return '<td class="' + cls + '" title="' + T.esc(T.BODY[k].name + ' · ' + b.signName + ' ' + b.degLabel + (b.retro ? ' · retrograde' : ' · direct')) + '"><span class="pt-sign">' + T.SIGNS[b.sign].glyph + '</span><span class="pt-deg">' + b.degLabel + '</span>' + (b.retro ? '<sup class="rx-mark">℞</sup>' : '') + '</td>';
              }).join('') + '</tr>';
          }).join('') +
        '</tbody></table></div>' +
        '<p class="tiny">Moon moves about 13° a day, so the monthly snapshot shows the Moon on the 15th only; use the Year Map for any specific day. Click a row to jump to that month.</p>' +
      '</section>';
  }

  function eventLog() {
    const filter = T.ui.cosmosFilter || 'all';
    const filters = [
      { id: 'all', label: 'All sky events' },
      { id: 'mercury', label: 'Mercury' },
      { id: 'stations', label: 'Stations' },
      { id: 'eclipses', label: 'Eclipses' },
      { id: 'lunations', label: 'New & Full Moons' },
      { id: 'ingresses', label: 'Ingresses' },
      { id: 'personal', label: 'Birthday' },
      { id: 'yours', label: 'Your dates' },
    ];
    const userEvents = T.state.events.map(function (e) {
      return { date: e.date, time: '', title: e.title, kind: 'user', cat: 'user', glyph: '◆', sub: 'Your plan · ' + (e.pillar === 'personal' ? 'Personal' : T.PILLAR_META[e.pillar].label), source: 'user' };
    });
    const all = T.astroEvents().concat(userEvents).sort(function (a, b) { return (a.date + (a.time || '00:00')).localeCompare(b.date + (b.time || '00:00')); });
    const shown = all.filter(function (e) {
      if (filter === 'all') return true;
      if (filter === 'yours') return e.cat === 'user';
      if (filter === 'mercury') return e.cat === 'mercury' || (e.cat === 'stations' && e.planet === 'me');
      return e.cat === filter;
    });

    return '' +
      '<section class="card log-card">' +
        '<header class="card-head"><div><span class="eyebrow">THE FULL SKY LOG · ' + T.YEAR + '</span><h3>Every dated event in the data</h3></div><span class="pill">' + shown.length + ' entr' + (shown.length === 1 ? 'y' : 'ies') + '</span></header>' +
        '<div class="chips log-chips" role="group" aria-label="Filter sky log">' +
          filters.map(function (f) { return '<button class="chip ' + (filter === f.id ? 'is-active' : '') + '" data-action="set-cosmos-filter" data-filter="' + f.id + '" aria-pressed="' + (filter === f.id) + '">' + T.esc(f.label) + '</button>'; }).join('') +
        '</div>' +
        (shown.length ? '<ul class="log-list">' + shown.map(function (e) {
          const d = T.parseDate(e.date);
          const isUser = e.source === 'user';
          return '<li class="log-item kind-' + e.kind + (isUser ? ' is-user' : '') + '">' +
            '<button class="log-btn" data-action="open-day" data-date="' + e.date + '" title="Open ' + T.esc(T.fmtDateLong(e.date)) + ' in the calendar">' +
              '<span class="log-date"><strong>' + T.pad2(d.getDate()) + '</strong><span>' + T.MONTHS_SHORT[d.getMonth()] + ' ' + d.getFullYear() + '</span></span>' +
              '<span class="log-icon">' + (e.glyph || T.KIND_ICON[e.kind] || '•') + '</span>' +
              '<span class="log-copy"><strong>' + T.esc(e.title) + '</strong><small>' + T.esc(e.cat === 'user' ? e.sub : (e.sub || T.kindLabel(e))) + '</small></span>' +
              '<span class="log-kind">' + T.kindLabel(e) + '</span>' +
            '</button></li>';
        }).join('') + '</ul>' : '<div class="empty-state"><strong>Nothing matches this filter.</strong><span>Try another category.</span></div>') +
      '</section>';
  }

  T.views.cosmos = function () {
    const head = '<header class="page-head">' +
      '<div><span class="kicker">COSMOS · ' + T.YEAR + ' IN THE SKY</span><h1>The sky, <em>on your side of the desk.</em></h1><p class="lede">Calculated with Swiss Ephemeris for ' + T.YEAR + ', tropical zodiac, geocentric, all times IST. Retrogrades, stations, ingresses, lunations, eclipses and void-of-course Moon — laid out so you can plan with them instead of being surprised by them.</p></div>' +
      '<div class="head-side head-side-tight"><div class="head-stat"><strong>' + T.PLANET_ORDER.filter(function (k) { return T.rxWindows.some(function (w) { return w.planet === k && w.start <= YEAR_END && w.end >= YEAR_START; }); }).length + '</strong><span>planets retrograde</span></div><div class="head-stat"><strong>' + T.mercuryWindows.length + '</strong><span>Mercury cycles</span></div><div class="head-stat"><strong>' + T.rxWindows.filter(function (w) { return w.planet === 've' && w.start <= YEAR_END && w.end >= YEAR_START; }).length + '</strong><span>Venus retrograde</span></div></div>' +
    '</header>';

    if (!T.astroOn()) {
      return '' +
        '<section class="view view-cosmos">' +
          head +
          '<section class="card empty-state" style="align-items:center;text-align:center;padding:48px 26px">' +
            '<strong>The astrological layer is switched off.</strong>' +
            '<span>Everything you have logged is still saved. Turn the sky back on to see retrogrades, eclipses, the retrograde map and your birthday portal for ' + T.YEAR + '.</span>' +
            '<div style="margin-top:14px"><button class="btn btn-primary" data-action="enable-astro">Turn the sky back on</button></div>' +
          '</section>' +
        '</section>';
    }

    return '' +
      '<section class="view view-cosmos">' +
        head +
        mercuryDesk() +
        gantt() +
        '<div class="cosmos-two">' + eclipses() + playbookSummary() + '</div>' +
        birthdayPortal() +
        playbook() +
        positionsTable() +
        eventLog() +
        '<section class="card method-card">' +
          '<header class="card-head"><div><span class="eyebrow">METHODOLOGY &amp; CAVEATS</span><h3>How these numbers were made</h3></div></header>' +
          '<div class="method-grid">' +
            '<div><h4>Ephemeris</h4><p>' + T.esc(A.meta.ephemeris) + ', tropical zodiac, geocentric. All times converted to ' + T.esc(A.meta.timezoneLabel) + ' (' + T.esc(A.meta.timezone) + ', UTC' + T.esc(A.meta.utcOffset) + '). In another timezone a station or ingress can land on the neighbouring day.</p></div>' +
            '<div><h4>Daily snapshot</h4><p>Each day\'s positions, Moon phase and illumination are calculated for 12:00 IST. Exact event times are listed separately in the log. Moon phases on the calendar are the phase at noon; New and Full Moon moments come from the exact lunation times.</p></div>' +
            '<div><h4>What counts as “prime”</h4><p>A prime action day has Mercury direct and out of its shadow, no eclipse within ±3 days and no planetary station within ±2 days. It is a deliberately strict filter for irreversible moves — not a verdict on the other days.</p></div>' +
            '<div><h4>How to hold it</h4><p>Astrology here is a reflective planning heuristic, not a scientifically established predictor. Nothing in this app overrides medical advice, legal or financial counsel, contracts, or your own judgement. Necessary care never waits for a retrograde. The sky data covers ' + T.YEAR + ' only; your birth date sets the Sun-sign and birthday timing, not a full natal chart.</p></div>' +
          '</div>' +
          '<ul class="method-notes">' + A.meta.notes.map(function (n) { return '<li>' + T.esc(n) + '</li>'; }).join('') + '</ul>' +
          '<p class="tiny">Data generated ' + T.esc(String(A.meta.generated).slice(0, 10)) + ' · ' + T.esc(A.daily.days.length) + ' daily records · ' + A.voids.length + ' void-of-course windows · ' + A.stations.length + ' stations · ' + A.eclipses.length + ' eclipses.</p>' +
        '</section>' +
      '</section>';
  };

  function playbookSummary() {
    return '' +
      '<section class="card rule-of-thumb">' +
        '<span class="eyebrow">THE ONE-PAGE VERSION</span>' +
        '<h3>If you only remember four things</h3>' +
        '<ol class="thumb-list">' +
          '<li><span>01</span><div><strong>Build in February–March, launch from late March.</strong><p>Mercury retrogrades 9 Feb–3 Mar, then clears its shadow on 23 Mar. Finish drafts, admin and preparation before the gate opens.</p></div></li>' +
          '<li><span>02</span><div><strong>April is the ask; May is the volume.</strong><p>Mars direct 1 Apr, Jupiter direct 13 Apr at 17°00′ Leo. Prime windows 4–10 Apr, 16 Apr–5 May, 11–25 May.</p></div></li>' +
          '<li><span>03</span><div><strong>Eclipse season is a hinge, not a launch window.</strong><p>Total solar eclipse 2 Aug, lunar eclipse 17 Aug, Saturn stations retrograde 9 Aug. Keep 1–11 Aug light for review, reset and celebration.</p></div></li>' +
          '<li><span>04</span><div><strong>Read every contract twice in October, sign in November.</strong><p>Mercury retrogrades 7–28 Oct in Scorpio and Libra, then clears 13 Nov. The 14 Nov–12 Dec window is the cleanest time to close an offer.</p></div></li>' +
        '</ol>' +
        '<p class="tiny">Slow retrogrades of Jupiter, Saturn, Uranus, Neptune and Pluto are treated as background review seasons. They shape tone; they do not stop applications, training, investing or interviews.</p>' +
      '</section>';
  }
})();
