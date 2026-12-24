/* Build Year — Review: quarterly debriefs, year-end letter, numbers, backups. */
(function () {
  'use strict';
  const T = window.T27;
  T.views = T.views || {};

  function countDoneMilestones(state) {
    let total = 0, done = 0;
    T.PILLAR_ORDER.forEach(function (k) {
      state.pillars[k].milestones.forEach(function (m) { total++; if (m.done) done++; });
    });
    return { total: total, done: done };
  }

  T.views.review = function () {
    const today = T.todayISO();
    const qualified = today >= '2027-01-01' ? T.clamp(T.diffDays(today, '2027-01-01') + 1, 0, 365) : 0;
    const yearPct = today < '2027-01-01' ? 0 : Math.round((qualified / 365) * 100);
    const ms = countDoneMilestones(T.state);
    const habitChecks = T.totalHabitChecks(T.state);
    const ruleDays = T.ruleDayCount(T.state);
    const counts = T.ruleStatusCounts(T.state);
    const nsAvg = Math.round(T.PILLAR_ORDER.reduce(function (a, k) { return a + T.northStarPct(T.state.pillars[k].northStar); }, 0) / T.PILLAR_ORDER.length);
    const reviewsDone = T.reviewsWritten(T.state);
    const userEvents = T.state.events.length;
    const ruleTotal = T.RULES.length;
    const buildLabels = T.PILLAR_ORDER.map(function (k) { return T.PILLAR_META[k].short.toLowerCase(); }).join(', ');

    const numbers = [
      { label: 'Days of ' + T.YEAR + ' elapsed', value: qualified, sub: yearPct + '% of the year', accent: 'lime' },
      { label: 'Milestones completed', value: ms.done + '/' + ms.total, sub: ms.total ? Math.round((ms.done / ms.total) * 100) + '% of your plan' : 'no milestones yet', accent: 'gold' },
      { label: 'Avg. north-star progress', value: nsAvg + '%', sub: 'across ' + buildLabels, accent: 'lime' },
      { label: 'Weekly rep check-ins', value: habitChecks, sub: 'habit reps logged', accent: 'gold' },
      { label: 'Rule days marked “lived”', value: ruleDays, sub: 'days you named the rule', accent: 'coral' },
      { label: 'Rules you are living', value: counts.living + '/' + ruleTotal, sub: counts.working + ' in progress · ' + counts.idle + ' not yet', accent: 'coral' },
      { label: 'Quarterly reviews written', value: reviewsDone + '/4', sub: 'reflection compounds too', accent: 'blue' },
      { label: 'Dates on your plan', value: userEvents, sub: 'interviews, deadlines, reminders', accent: 'blue' },
    ];

    return '' +
      '<section class="view view-review">' +
        '<header class="page-head">' +
          '<div><span class="kicker">REVIEW · MEASURE PROGRESS, NOT PERFECTION</span><h1>Close the loops. <em>Then close the year.</em></h1><p class="lede">Four short debriefs and one letter to yourself. The numbers fill themselves in from what you have logged; the words are the part that makes next year different. Measure progress, not perfection.</p></div>' +
          '<div class="head-side head-side-tight"><div class="head-stat"><strong>' + reviewsDone + '<small>/4</small></strong><span>reviews written</span></div><div class="head-stat"><strong>' + yearPct + '<small>%</small></strong><span>year elapsed</span></div></div>' +
        '</header>' +

        '<section class="card numbers-card">' +
          '<header class="card-head"><div><span class="eyebrow">YEAR IN NUMBERS</span><h3>What the tracker knows so far</h3></div><span class="pill">auto-calculated</span></header>' +
          '<div class="numbers-grid">' +
            numbers.map(function (n) { return '<div class="number-tile accent-' + n.accent + '"><span>' + T.esc(n.label) + '</span><strong>' + T.esc(String(n.value)) + '</strong><small>' + T.esc(n.sub) + '</small></div>'; }).join('') +
          '</div>' +
        '</section>' +

        '<div class="review-grid">' +
          T.QUARTERS.map(function (q) {
            const r = T.state.reviews[q.id] || { wins: '', change: '', focus: '', score: '' };
            const stats = T.quarterStats(T.state, q);
            return '<article class="card review-card" data-quarter-card="' + q.id + '">' +
              '<header class="rc-head"><div><span class="eyebrow">' + q.code + ' · ' + T.esc(q.dates.toUpperCase()) + '</span><h3>' + T.esc(q.name) + '</h3></div>' +
                '<label class="score-field"><span>Score /10</span><input type="number" min="0" max="10" step="1" inputmode="numeric" data-bind="review-score" data-quarter="' + q.id + '" value="' + T.esc(r.score) + '" placeholder="–"></label></header>' +
              '<p class="rc-theme">' + T.esc(q.theme) + '</p>' +
              '<div class="rc-stats">' +
                '<span><strong data-qstat="ms">' + stats.msDone + '/' + stats.msTotal + '</strong> milestones</span>' +
                '<span><strong data-qstat="habits">' + stats.habitChecks + '</strong> habit reps</span>' +
                '<span><strong data-qstat="ruleDays">' + stats.ruleDays + '</strong> rule days</span>' +
              '</div>' +
              '<label class="field"><span>What worked? Wins, receipts, moments you kept your word.</span><textarea data-bind="review-wins" data-quarter="' + q.id + '" rows="3" placeholder="Even small wins count. Be specific.">' + T.esc(r.wins) + '</textarea></label>' +
              '<label class="field"><span>What did not? What would you change?</span><textarea data-bind="review-change" data-quarter="' + q.id + '" rows="3" placeholder="No shame — just data and one change.">' + T.esc(r.change) + '</textarea></label>' +
              '<label class="field"><span>Carry into next quarter: one focus, one habit to protect.</span><textarea data-bind="review-focus" data-quarter="' + q.id + '" rows="2" placeholder="One or two sentences. Keep it doable.">' + T.esc(r.focus) + '</textarea></label>' +
            '</article>';
          }).join('') +
        '</div>' +

        '<section class="card letter-card">' +
          '<div class="letter-grid">' +
            '<div><span class="eyebrow">THE YEAR-END LETTER</span><h2>Dear ' + T.AGE_TURNS + '-year-old me,</h2><p class="section-lede">Write it now, before the year gets loud. Then open it again on 31 December ' + T.YEAR + ' — or on the birthday you turn ' + T.AGE_TURNS + ' on ' + T.esc(T.fmtDayMonthLong(T.BIRTHDAY)) + '. Tell them what you want to be true by the time they read it, and what you refuse to trade away.</p>' +
              '<ul class="letter-prompts"><li>What did I build in ' + T.YEAR + ' that will still matter in 2030?</li><li>What did I stop negotiating with?</li><li>What am I proud of that nobody saw?</li><li>What would my 18-year-old self cheer for?</li></ul>' +
            '</div>' +
            '<label class="field"><span>Your letter <em id="letterCount">' + (T.state.yearLetter || '').length + ' characters</em></span><textarea data-bind="year-letter" rows="12" placeholder="Dear ' + T.AGE_TURNS + '-year-old me,\n\nBy the time you read this...">' + T.esc(T.state.yearLetter) + '</textarea></label>' +
          '</div>' +
        '</section>' +

        '<section class="card data-card">' +
          '<div class="data-copy"><span class="eyebrow">YOUR DATA</span><h3>Saved in this browser. Back it up.</h3><p>Everything you type stays on this device in <code>localStorage</code> under <code>' + T.esc(T.STORAGE_KEY) + '</code>. Nothing is sent anywhere. Clearing browser data, switching browsers or opening the file on another computer will not carry it over — so export a backup now and then.</p><p class="tiny">Tip: keep the backup JSON in the same folder as this app. Import replaces what is currently in the tracker.</p></div>' +
          '<div class="data-actions">' +
            '<button class="btn btn-primary" data-action="export-data">Export backup (JSON)</button>' +
            '<button class="btn btn-ghost" data-action="import-data">Import backup</button>' +
            '<button class="btn btn-ghost" data-action="print-page">Print / save as PDF</button>' +
            '<button class="btn btn-danger-ghost" data-action="reset-data">Reset everything</button>' +
          '</div>' +
        '</section>' +
      '</section>';
  };
})();
