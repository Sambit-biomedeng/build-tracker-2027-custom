/* Build Year — Command, The Code and Three Builds views. */
(function () {
  'use strict';
  const T = window.T27;
  T.views = T.views || {};

  function listWords(arr) {
    if (arr.length <= 1) return arr.join('');
    return arr.slice(0, -1).join(', ') + ' and ' + arr[arr.length - 1];
  }

  // ---------------------------------------------------------------------------
  // 01 · COMMAND
  // ---------------------------------------------------------------------------
  T.views.command = function () {
    const today = T.todayISO();
    const hs = T.heroStatus(today);
    const inRange = !!T.getDay(today);
    const dailyDate = inRange ? today : T.YEAR_START;
    const rec = T.getDay(dailyDate);
    const ti = T.toneForDay(dailyDate);
    const guide = T.guidanceForDay(dailyDate);
    const rxNow = T.activeRx(dailyDate);
    const astro = T.astroOn();

    const ruleTotal = T.RULES.length;
    const ruleNo = T.ruleOfDay(today);
    const rule = T.RULES[ruleNo - 1];
    const lived = !!T.state.ruleDays[today];

    const habitTotal = T.HABITS.length;
    const weekKey = T.isoWeekKey(today);
    const wr = T.isoWeekRange(today);
    const wData = T.state.habits[weekKey] || {};
    const wScore = T.habitScore(T.state, weekKey);

    const statusCounts = T.ruleStatusCounts(T.state);
    const nsPcts = T.PILLAR_ORDER.map(function (k) { return T.northStarPct(T.state.pillars[k].northStar); });
    const avgNs = Math.round(nsPcts.reduce(function (a, b) { return a + b; }, 0) / T.PILLAR_ORDER.length);

    const C = 2 * Math.PI * 92;
    const arcOffset = C * (1 - T.clamp(hs.ringPct, 0, 100) / 100);

    const yearTileValue = hs.mode === 'pre' ? T.diffDays(T.YEAR_START, today) : (hs.mode === 'during' ? T.dayOfYear(today) : 365);
    const yearTileSub = hs.mode === 'pre' ? 'days until ' + T.YEAR + ' begins' : (hs.mode === 'during' ? 'day of 365 · ' + hs.ringPct + '% elapsed' : T.YEAR + ' complete');

    const star = T.birthdayStar();
    const rulesHeading = ruleTotal === 27 ? 'Twenty-seven rules.' : (ruleTotal ? T.numberWord(ruleTotal) + (ruleTotal === 1 ? ' rule.' : ' rules.') : 'Your own rules.');
    const buildLabels = T.PILLAR_ORDER.map(function (k) { return T.PILLAR_META[k].label.toLowerCase(); });
    const bd = T.parseDate(T.BIRTHDAY);

    const briefingHTML = astro
      ? '<section class="card briefing-card dash-span-7">' +
          '<header class="card-head">' +
            '<div><span class="eyebrow">' + (inRange ? "TODAY'S BRIEFING" : T.YEAR + ' SNAPSHOT') + '</span><h2>' + T.esc(T.fmtDateLong(dailyDate)) + '</h2></div>' +
            T.tonePill(ti.tone) +
          '</header>' +
          (inRange ? '' : '<p class="tiny">Today is outside the daily ephemeris window (' + T.esc(T.fmtDateShort(T.dailyStart)) + ' – ' + T.esc(T.fmtDateShort(T.dailyEnd)) + '), so this is the 1 Jan ' + T.YEAR + ' snapshot.</p>') +
          '<p class="tone-line">' + T.esc(ti.description) + '</p>' +
          '<div class="brief-sky"><span class="mini-label">Sky at 12:00 IST</span><div class="sky-chips">' + T.skyChips(rec) + '</div></div>' +
          '<div class="brief-lists">' +
            '<div class="brief-list good"><h4><span>+</span> Good for</h4><ul>' + guide.good.map(function (x) { return '<li>' + T.esc(x) + '</li>'; }).join('') + '</ul></div>' +
            '<div class="brief-list care"><h4><span>!</span> Keep in mind</h4><ul>' + guide.care.map(function (x) { return '<li>' + T.esc(x) + '</li>'; }).join('') + '</ul></div>' +
          '</div>' +
          '<div class="brief-foot">' +
            '<div class="rx-line"><span class="mini-label">Retrograde now</span><div class="rx-chips">' + (rxNow.length ? rxNow.map(function (w) { return T.rxChip(w, { small: true }); }).join('') : '<span class="muted small">None — all planets direct</span>') + '</div></div>' +
            '<button class="text-link" data-action="open-day" data-date="' + dailyDate + '">Open the full day ' + T.icons.arrow + '</button>' +
          '</div>' +
        '</section>'
      : '<section class="card briefing-card dash-span-7">' +
          '<header class="card-head">' +
            '<div><span class="eyebrow">TODAY</span><h2>' + T.esc(T.fmtDateLong(today)) + '</h2></div>' +
            '<span class="pill">Astro layer off</span>' +
          '</header>' +
          '<p class="tone-line">The astrological layer is switched off. Your birthday countdown, rule of the day, builds, calendar dates and reviews all still work exactly the same — only the sky notes are hidden.</p>' +
          '<p class="tone-line">You can turn the sky back on whenever you like from Customise.</p>' +
          '<div class="brief-foot"><button class="text-link" data-nav="customise">Open Customise ' + T.icons.arrow + '</button></div>' +
        '</section>';

    const ruleHeroHTML = rule
      ? '<section class="card rule-hero-card dash-span-5">' +
          '<div class="rule-hero-top"><span class="eyebrow">RULE OF THE DAY</span><span class="tiny">' + ruleTotal + '-day rotation</span></div>' +
          '<div class="rule-hero-num">' + T.pad2(ruleNo) + '</div>' +
          '<blockquote>“' + T.esc(rule.text) + '”</blockquote>' +
          '<p class="rule-field-note">' + T.esc(rule.note) + '</p>' +
          '<div class="rule-hero-actions">' +
            '<button class="btn ' + (lived ? 'btn-done' : 'btn-primary') + '" data-action="toggle-rule-day" data-date="' + today + '">' + (lived ? T.icons.check + ' Lived it today' : 'Mark as lived today') + '</button>' +
            '<button class="text-link" data-action="open-rule" data-rule="' + ruleNo + '">Open in the code →</button>' +
          '</div>' +
        '</section>'
      : '<section class="card rule-hero-card dash-span-5">' +
          '<div class="rule-hero-top"><span class="eyebrow">RULE OF THE DAY</span></div>' +
          '<div class="empty-state" style="padding:22px 0 6px"><strong>No rules yet.</strong><span>Write your own code in Customise — one principle per line — or load the starter template.</span></div>' +
          '<div class="rule-hero-actions"><button class="btn btn-primary" data-nav="customise">Write your rules ' + T.icons.arrow + '</button></div>' +
        '</section>';

    const weeklyHTML = habitTotal
      ? '<header class="card-head"><div><span class="eyebrow">WEEKLY REPS</span><h3>Week ' + wr.number + ' · ' + T.esc(T.fmtRange(wr.start, wr.end)) + '</h3></div><div class="week-score">' + wScore + '<span>/' + habitTotal + '</span></div></header>' +
        '<p class="small muted weekly-intro">The reps that keep the three builds alive. Tick them when they are true for this week — honest checks only.</p>' +
        '<div class="habit-list">' +
          T.HABITS.map(function (h) {
            const on = !!wData[h.id]; const pm = T.PILLAR_META[h.pillar];
            return '<button class="habit accent-' + pm.accent + (on ? ' is-on' : '') + '" data-action="toggle-habit" data-habit="' + T.esc(h.id) + '" aria-pressed="' + on + '">' +
              '<span class="habit-box">' + (on ? T.icons.check : '') + '</span>' +
              '<span class="habit-copy"><strong>' + T.esc(h.label) + '</strong><small><i class="dot accent-' + pm.accent + '"></i>' + T.esc(pm.short) + (h.sub ? ' · ' + T.esc(h.sub) : '') + '</small></span>' +
            '</button>';
          }).join('') +
        '</div>'
      : '<header class="card-head"><div><span class="eyebrow">WEEKLY REPS</span><h3>No weekly reps yet</h3></div></header>' +
        '<div class="empty-state" style="padding:8px 0 14px"><span>Add two or three habits you want to keep alive each week.</span></div>' +
        '<button class="btn btn-ghost btn-small" data-nav="customise">Add weekly reps</button>';

    return '' +
      '<section class="view view-command">' +

      '<div class="hero">' +
        '<div class="hero-copy">' +
          '<div class="kicker"><span class="kicker-dot"></span>' + T.esc(hs.kicker) + '</div>' +
          '<h1>Three builds.<br>' + T.esc(rulesHeading) + '<br><em>One year.</em></h1>' +
          '<p class="hero-lede">' + (T.state.setup.name ? '<strong>' + T.esc(T.state.setup.name) + '</strong> — a ' : 'A ') + T.YEAR + ' operating system for the year you turn ' + T.AGE_TURNS + ': ' + T.esc(listWords(buildLabels)) + ', one personal code, and a calendar with the sky written in — with <strong>' + T.esc(T.fmtDayMonthLong(T.BIRTHDAY)) + '</strong> as the hinge.</p>' +
          '<div class="hero-actions">' +
            '<button class="btn btn-primary" data-nav="calendar">Open the year map ' + T.icons.arrow + '</button>' +
            '<button class="btn btn-ghost" data-nav="rules">' + (ruleTotal ? 'Read the ' + ruleTotal + ' rules' : 'Write your rules') + '</button>' +
          '</div>' +
        '</div>' +
        '<aside class="countdown-card" aria-label="Countdown">' +
          '<div class="count-head"><span class="eyebrow">THE COUNTDOWN</span><span class="pill pill-on-dark">' + T.esc(hs.pill) + '</span></div>' +
          '<div class="dial-wrap">' +
            '<svg class="dial" viewBox="0 0 220 220" aria-hidden="true">' +
              '<circle class="dial-track" cx="110" cy="110" r="92"/>' +
              '<circle class="dial-arc" cx="110" cy="110" r="92" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + arcOffset.toFixed(2) + '"/>' +
              '<line class="dial-tick" x1="110" y1="8" x2="110" y2="15"/>' +
              '<line class="dial-tick" x1="110" y1="205" x2="110" y2="212"/>' +
              '<line class="dial-tick" x1="8" y1="110" x2="15" y2="110"/>' +
              '<line class="dial-tick" x1="205" y1="110" x2="212" y2="110"/>' +
              '<circle class="dial-inner" cx="110" cy="110" r="78"/>' +
            '</svg>' +
            '<div class="dial-center"><span class="dial-big">' + T.esc(hs.big) + '</span><span class="dial-label">' + T.esc(hs.bigLabel) + '</span></div>' +
          '</div>' +
          '<div class="count-rows">' +
            '<div><span>Birthday reset</span><strong>' + T.esc(T.fmtDateShortWd(T.BIRTHDAY)) + '</strong><small>' + T.esc(hs.birthdayNote) + '</small></div>' +
            '<div><span>Your arc</span><strong>' + T.esc(hs.ageLine) + '</strong><small>' + T.esc(star.sign.name + ' Sun' + (star.degLabel ? ' · ' + star.degLabel : '')) + '</small></div>' +
          '</div>' +
        '</aside>' +
      '</div>' +

      '<div class="stat-strip">' +
        '<div class="stat-tile"><span class="eyebrow">THE YEAR</span><div class="stat-value">' + yearTileValue + '<small>' + (hs.mode === 'during' ? '/365' : '') + '</small></div><span class="stat-sub">' + yearTileSub + '</span></div>' +
        '<div class="stat-tile"><span class="eyebrow">THE CODE</span><div class="stat-value">' + statusCounts.living + '<small>/' + ruleTotal + '</small></div><span class="stat-sub">rules you are living</span></div>' +
        '<div class="stat-tile"><span class="eyebrow">THREE BUILDS</span><div class="stat-value">' + avgNs + '<small>%</small></div><span class="stat-sub">avg. north-star progress</span></div>' +
        '<div class="stat-tile"><span class="eyebrow">WEEKLY REPS</span><div class="stat-value">' + wScore + '<small>/' + habitTotal + '</small></div><span class="stat-sub">Week ' + wr.number + ' · ' + T.esc(T.fmtRange(wr.start, wr.end)) + '</span></div>' +
      '</div>' +

      '<div class="dash-grid">' +

        briefingHTML +
        ruleHeroHTML +

        '<section class="card builds-mini-card dash-span-7">' +
          '<header class="card-head"><div><span class="eyebrow">THREE BUILDS</span><h3>Where the year is going.</h3></div><button class="text-link" data-nav="builds">Edit targets ' + T.icons.arrow + '</button></header>' +
          '<div class="builds-mini-grid">' +
            T.PILLAR_ORDER.map(function (k) {
              const p = T.state.pillars[k], m = T.PILLAR_META[k];
              const nsPct = T.northStarPct(p.northStar);
              const next = T.pillarNextMilestone(p);
              const doneCount = p.milestones.filter(function (x) { return x.done; }).length;
              return '<button class="build-mini accent-' + m.accent + '" data-action="open-pillar" data-pillar="' + k + '">' +
                '<span class="bm-top"><span class="bm-icon">' + T.icons[k] + '</span><span class="bm-title"><span class="eyebrow">' + m.code + ' · ' + T.esc(m.label) + '</span><strong>' + T.esc(p.northStar.label || 'North-star metric') + '</strong></span><span class="bm-pct">' + nsPct + '%</span></span>' +
                '<span class="bm-metric"><strong>' + T.esc(T.nsValueLabel(k, p.northStar.current)) + '</strong><span>of ' + T.esc(T.nsValueLabel(k, p.northStar.target)) + '</span></span>' +
                T.bar(nsPct, 'bar-thin') +
                '<span class="bm-foot"><span>' + (next ? 'Next: ' + T.esc(next.title) : 'All milestones cleared') + '</span>' + (next ? '<em>' + T.esc(T.fmtDayMonth(next.date)) + '</em>' : '') + '</span>' +
                '<span class="bm-ms">' + doneCount + '/' + p.milestones.length + ' milestones done</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          '<p class="tiny builds-note">Everything is editable — open Three Builds for targets and milestones, or Customise for titles and season plans.</p>' +
        '</section>' +

        '<div class="dash-side-stack dash-span-5">' +
          '<section class="card weekly-card">' + weeklyHTML + '</section>' +

          '<section class="card upnext-card">' +
            '<header class="card-head"><div><span class="eyebrow">NEXT UP</span><h3>What is coming</h3></div><button class="text-link" data-nav="calendar">Full calendar ' + T.icons.arrow + '</button></header>' +
            '<ul class="upnext-list">' + T.upcomingList(today, 5) + '</ul>' +
          '</section>' +
        '</div>' +

      '</div>' +

      '<button class="birthday-banner" data-action="open-birthday">' +
        '<span class="bb-date"><span>' + T.pad2(bd.getDate()) + '</span><small>' + T.MONTHS_SHORT[bd.getMonth()].toUpperCase() + '<br>' + bd.getFullYear() + '</small></span>' +
        '<span class="bb-copy"><span class="eyebrow">THE HINGE OF YOUR YEAR</span><strong>Your birthday is a reset, not a launch day.</strong><small>' + T.esc(T.birthdaySkyLine() || 'Review, celebrate and set intentions for the year ahead.') + '</small></span>' +
        '<span class="bb-cta">Read the birthday brief ' + T.icons.arrow + '</span>' +
      '</button>' +

      '</section>';
  };

  // ---------------------------------------------------------------------------
  // 02 · THE CODE
  // ---------------------------------------------------------------------------
  const STATUS_LABEL = { idle: 'Not yet', working: 'Working', living: 'Living it' };

  T.views.rules = function () {
    const counts = T.ruleStatusCounts(T.state);
    const filter = T.ui.rulesFilter || 'all';
    const today = T.todayISO();
    const total = T.RULES.length;
    const ruleNo = T.ruleOfDay(today);
    const rule = T.RULES[ruleNo - 1];
    const lived = !!T.state.ruleDays[today];
    const visible = T.RULES.map(function (r, i) { return { r: r, i: i }; }).filter(function (x) {
      if (filter === 'all') return true;
      return ((T.state.rules[x.i] || {}).status || 'idle') === filter;
    });

    const filters = [
      { id: 'all', label: 'All ' + total, count: total },
      { id: 'living', label: 'Living', count: counts.living },
      { id: 'working', label: 'Working on it', count: counts.working },
      { id: 'idle', label: 'Not yet', count: counts.idle },
    ];

    const title = total === 27 ? 'The 27 Rules.' : (total ? 'The ' + total + (total === 1 ? ' Rule.' : ' Rules.') : 'Your Rules.');
    const lede = total
      ? 'Not resolutions. Operating principles. One rule leads each day on a ' + total + '-day rotation; mark the ones you are actually living and keep a note on how.'
      : 'Your personal code is empty right now. Add a principle in Customise, or load the starter template and edit it into your own.';

    const todayCard = rule
      ? '<div class="card code-today">' +
          '<div class="ct-num">' + T.pad2(ruleNo) + '</div>' +
          '<div class="ct-copy"><span class="eyebrow">TODAY\'S RULE · ' + T.esc(T.fmtDateLong(today)) + '</span><blockquote>“' + T.esc(rule.text) + '”</blockquote><p>' + T.esc(rule.note) + '</p></div>' +
          '<button class="btn ' + (lived ? 'btn-done' : 'btn-primary') + '" data-action="toggle-rule-day" data-date="' + today + '">' + (lived ? T.icons.check + ' Lived it today' : 'Mark as lived today') + '</button>' +
        '</div>'
      : '<div class="card code-today"><div class="empty-state" style="padding:4px 0"><strong>No rules to show yet.</strong><span>Go to Customise to write your first rule.</span></div><button class="btn btn-primary" data-nav="customise">Open Customise ' + T.icons.arrow + '</button></div>';

    return '' +
      '<section class="view view-rules">' +
        '<header class="page-head">' +
          '<div><span class="kicker">PERSONAL CODE · ' + T.YEAR + '</span><h1>' + T.esc(title) + '</h1><p class="lede">' + T.esc(lede) + '</p></div>' +
          '<div class="head-side">' +
            '<div class="head-stat"><strong>' + counts.living + '</strong><span>living</span></div>' +
            '<div class="head-stat"><strong>' + counts.working + '</strong><span>working on</span></div>' +
            '<div class="head-stat"><strong>' + counts.idle + '</strong><span>not yet</span></div>' +
            '<div class="head-side-tight" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-small" data-nav="customise">Edit rules</button></div>' +
          '</div>' +
        '</header>' +

        todayCard +

        (total
          ? '<div class="filter-row">' +
              '<div class="chips" role="group" aria-label="Filter rules">' +
                filters.map(function (f) {
                  return '<button class="chip ' + (filter === f.id ? 'is-active' : '') + '" data-action="set-rules-filter" data-filter="' + f.id + '" aria-pressed="' + (filter === f.id) + '">' + T.esc(f.label) + ' <span>' + f.count + '</span></button>';
                }).join('') +
              '</div>' +
              '<span class="hint">Every rule and field note is editable. Progress over performance.</span>' +
            '</div>' +
            (visible.length ? '<div class="rules-grid">' + visible.map(function (x) {
              const r = x.r, i = x.i;
              const rs = T.state.rules[i] || { status: 'idle', fieldNote: '' };
              const status = rs.status || 'idle';
              const finalCls = (i === total - 1 && total % 3 === 2) ? ' rule-card-final' : '';
              return '<article class="rule-card status-' + status + finalCls + '" data-rule-card="' + r.n + '">' +
                '<div class="rule-card-top"><span class="rule-no">' + T.pad2(r.n) + '</span>' +
                  '<div class="status-seg" role="group" aria-label="Status for rule ' + r.n + '">' +
                    ['idle', 'working', 'living'].map(function (st) {
                      return '<button class="' + (status === st ? 'is-active st-' + st : '') + '" data-action="set-rule-status" data-rule="' + i + '" data-status="' + st + '" aria-pressed="' + (status === st) + '" title="' + STATUS_LABEL[st] + '">' + STATUS_LABEL[st] + '</button>';
                    }).join('') +
                  '</div>' +
                '</div>' +
                '<p class="rule-text">' + T.esc(r.text) + '</p>' +
                '<p class="field-note">' + T.esc(r.note) + '</p>' +
                '<label class="rule-note"><span>Field note</span><input type="text" data-bind="rule-field" data-index="' + i + '" value="' + T.esc(rs.fieldNote || '') + '" placeholder="How are you practising this?" maxlength="160" autocomplete="off"></label>' +
              '</article>';
            }).join('') + '</div>' : '<div class="card empty-state"><strong>No rules in this bucket yet.</strong><span>Switch the filter, or move a rule along when it is true.</span></div>')
          : '') +
      '</section>';
  };

  // ---------------------------------------------------------------------------
  // 03 · THREE BUILDS
  // ---------------------------------------------------------------------------
  T.views.builds = function () {
    const active = T.PILLAR_ORDER.indexOf(T.ui.activePillar) !== -1 ? T.ui.activePillar : 'wealth';
    const p = T.state.pillars[active], meta = T.PILLAR_META[active];
    const ns = p.northStar;
    const nsPct = T.northStarPct(ns);
    const milestones = T.sortedMilestones(p);
    const doneCount = p.milestones.filter(function (m) { return m.done; }).length;

    const labels = T.PILLAR_ORDER.map(function (k) { return T.PILLAR_META[k].label; });
    let heading;
    if (labels.length >= 2) {
      heading = labels.slice(0, -1).map(function (l) { return T.esc(l) + '. '; }).join('') + '<em>' + T.esc(labels[labels.length - 1]) + '.</em>';
    } else {
      heading = '<em>' + T.esc(labels[0] || 'Your builds') + '.</em>';
    }

    return '' +
      '<section class="view view-builds">' +
        '<header class="page-head">' +
          '<div><span class="kicker">THREE BUILDS · ONE YEAR</span><h1>' + heading + '</h1><p class="lede">Three builds, weekly reps, one non-negotiable: progress gets measured. Everything here is yours to edit — change the numbers, dates and wording to fit your year.</p></div>' +
        '</header>' +

        '<div class="phase-rail">' +
          T.PHASES.map(function (ph, i) {
            return '<div class="phase-step"><span class="phase-code">' + ph.code + '</span><strong>' + T.esc(ph.name) + '</strong><span class="phase-range">' + T.esc(ph.range) + '</span><span class="phase-tag">' + T.esc(ph.tag) + '</span></div>';
          }).join('') +
        '</div>' +

        '<div class="build-tabs" role="tablist" aria-label="Choose a build">' +
          T.PILLAR_ORDER.map(function (k) {
            const pm = T.PILLAR_META[k], pp = T.state.pillars[k];
            const on = k === active;
            return '<button class="build-tab accent-' + pm.accent + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + on + '" data-action="set-pillar" data-pillar="' + k + '">' +
              '<span class="bt-icon">' + T.icons[k] + '</span>' +
              '<span class="bt-copy"><small>' + pm.code + '</small><strong>' + T.esc(pm.label) + '</strong></span>' +
              '<span class="bt-pct">' + T.milestonePct(pp) + '%</span>' +
            '</button>';
          }).join('') +
        '</div>' +

        '<section class="card pillar-panel accent-' + meta.accent + '">' +
          '<div class="pillar-grid">' +
            '<div class="pillar-left">' +
              '<span class="eyebrow">' + meta.code + ' · ' + T.esc(meta.label).toUpperCase() + '</span>' +
              '<h2 class="pillar-title">' + T.esc(meta.title) + '</h2>' +
              '<label class="field"><span>Definition of done</span><textarea data-bind="pillar-goal" data-pillar="' + active + '" rows="4">' + T.esc(p.goal) + '</textarea></label>' +

              '<div class="northstar">' +
                '<div class="ns-head"><span class="eyebrow">NORTH-STAR METRIC</span><span class="ns-pct" id="nsPct">' + nsPct + '%</span></div>' +
                '<label class="field"><span>Metric name</span><input type="text" data-bind="ns-label" data-pillar="' + active + '" value="' + T.esc(ns.label) + '" maxlength="70" autocomplete="off"></label>' +
                '<div class="ns-inputs">' +
                  '<label><span>Start</span><input type="number" inputmode="decimal" step="any" data-bind="ns-start" data-pillar="' + active + '" value="' + ns.start + '"></label>' +
                  '<label><span>Now</span><input type="number" inputmode="decimal" step="any" data-bind="ns-current" data-pillar="' + active + '" value="' + ns.current + '"></label>' +
                  '<label><span>Target</span><input type="number" inputmode="decimal" step="any" data-bind="ns-target" data-pillar="' + active + '" value="' + ns.target + '"></label>' +
                  (active === 'wealth'
                    ? '<label><span>Currency / prefix</span><input type="text" data-bind="currency" value="' + T.esc(T.state.setup.currency) + '" maxlength="6" autocomplete="off"></label>'
                    : '<label><span>Unit</span><input type="text" data-bind="ns-unit" data-pillar="' + active + '" value="' + T.esc(ns.unit) + '" maxlength="24" autocomplete="off"></label>') +
                '</div>' +
                '<div class="ns-visual">' +
                  '<div class="ns-vals"><strong id="nsNow">' + T.esc(T.nsValueLabel(active, ns.current)) + '</strong><span>of <span id="nsTarget">' + T.esc(T.nsValueLabel(active, ns.target)) + '</span></span></div>' +
                  '<span class="bar bar-thick" id="nsBarWrap"><span id="nsBar" style="width:' + nsPct + '%"></span></span>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="pillar-right">' +
              '<div class="ms-head"><span class="eyebrow">MILESTONES</span><span class="ms-count" id="msCount">' + doneCount + '/' + p.milestones.length + ' done</span></div>' +
              '<ul class="ms-list">' +
                (milestones.length ? milestones.map(function (m) {
                  return '<li class="ms-item' + (m.done ? ' is-done' : '') + '">' +
                    '<button class="ms-check" data-action="toggle-ms" data-pillar="' + active + '" data-id="' + T.esc(m.id) + '" aria-pressed="' + m.done + '" aria-label="' + (m.done ? 'Mark not done: ' : 'Mark done: ') + T.esc(m.title) + '">' + (m.done ? T.icons.check : '') + '</button>' +
                    '<div class="ms-body">' +
                      '<input class="ms-title" type="text" data-bind="ms-title" data-pillar="' + active + '" data-id="' + T.esc(m.id) + '" value="' + T.esc(m.title) + '" maxlength="100" aria-label="Milestone title" autocomplete="off">' +
                      '<div class="ms-meta"><input class="ms-date" type="date" data-bind="ms-date" data-pillar="' + active + '" data-id="' + T.esc(m.id) + '" value="' + T.esc(m.date) + '" aria-label="Target date">' +
                        '<button class="ms-del" data-action="delete-ms" data-pillar="' + active + '" data-id="' + T.esc(m.id) + '" aria-label="Delete milestone" title="Delete milestone">' + T.icons.close + '</button>' +
                      '</div>' +
                    '</div>' +
                  '</li>';
                }).join('') : '<li class="ms-empty">No milestones yet. Add the first one below.</li>') +
              '</ul>' +
              '<form class="add-ms" data-form="add-ms" data-pillar="' + active + '">' +
                '<input type="text" name="title" placeholder="Add a milestone…" maxlength="100" required autocomplete="off" aria-label="New milestone title">' +
                '<input type="date" name="date" value="' + T.YEAR_END + '" required aria-label="New milestone date">' +
                '<button class="btn btn-small btn-primary" type="submit">Add</button>' +
              '</form>' +
            '</div>' +
          '</div>' +

          '<div class="phase-plan">' +
            '<div class="pp-head"><span class="eyebrow">SEASON PLAN · ' + T.esc(meta.label).toUpperCase() + '</span><span class="tiny">Anchored to ' + T.esc(T.fmtDayMonthLong(T.BIRTHDAY)) + ' · edit in Customise</span></div>' +
            '<div class="phase-plan-grid">' +
              T.PHASES.map(function (ph) {
                return '<div class="pp-item"><span class="pp-date">' + ph.short + '</span><strong>' + T.esc(ph.name) + '</strong><p>' + T.esc(p.plan[ph.id] || 'No plan for this season yet — add one in Customise.') + '</p></div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>' +

        '<p class="tiny footnote">Astro-timed dates are planning suggestions, not guarantees. Move any milestone that needs to move; the deadlines are yours.</p>' +
      '</section>';
  };
})();
