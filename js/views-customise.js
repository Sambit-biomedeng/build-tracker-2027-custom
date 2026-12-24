/* Build Year — first-run setup and the Customise view. */
(function () {
  'use strict';
  const T = window.T27;
  T.views = T.views || {};

  function localeOptions(sel) {
    return '<option value="en-IN"' + (sel === 'en-IN' ? ' selected' : '') + '>Indian · 1,00,000</option>' +
      '<option value="en-US"' + (sel === 'en-US' ? ' selected' : '') + '>International · 100,000</option>';
  }
  function accentOptions(sel) {
    return T.ACCENTS.map(function (a) {
      return '<option value="' + a + '"' + (sel === a ? ' selected' : '') + '>' + a.charAt(0).toUpperCase() + a.slice(1) + '</option>';
    }).join('');
  }
  function pillarOptions(sel) {
    return T.PILLAR_ORDER.map(function (k) {
      return '<option value="' + k + '"' + (sel === k ? ' selected' : '') + '>' + T.esc(T.PILLAR_META[k].label) + '</option>';
    }).join('');
  }

  function setupPreviewText(birthDate) {
    const y = parseInt(String(birthDate || '').slice(0, 4), 10);
    if (!T.validISODate(birthDate) || y < 1900 || y > T.YEAR) {
      return 'Enter your date of birth to see your ' + T.YEAR + ' birthday and age.';
    }
    const mm = parseInt(birthDate.slice(5, 7), 10), dd = parseInt(birthDate.slice(8, 10), 10);
    let day = dd;
    if (mm === 2 && dd === 29) day = 28; // 2027 is not a leap year
    const bday = T.YEAR + '-' + T.pad2(mm) + '-' + T.pad2(day);
    const turns = T.YEAR - y;
    const sign = T.sunSignFor(mm, dd);
    return 'In ' + T.YEAR + ' you turn ' + turns + ' on ' + T.fmtDateLong(bday) + ' · ' + sign.name + ' Sun.';
  }
  T.setupPreviewText = setupPreviewText;

  // ---------------------------------------------------------------------------
  // SETUP (first run)
  // ---------------------------------------------------------------------------
  T.views.setup = function () {
    const s = T.state.setup;
    return '' +
      '<section class="view view-setup">' +
        '<div class="setup-wrap">' +
          '<div class="setup-intro">' +
            '<span class="kicker"><span class="kicker-dot"></span>WELCOME · LET\'S SET UP YOUR YEAR</span>' +
            '<h1>Make it <em>yours.</em></h1>' +
            '<p class="lede">A ' + T.YEAR + ' tracker with three builds, a personal code and a calendar with the sky written in. Set your birth date to anchor the countdown and phases — then edit anything you like. Nothing leaves this browser.</p>' +
          '</div>' +
          '<form class="card setup-card" data-form="setup" novalidate>' +
            '<div class="setup-grid">' +
              '<label class="field"><span>Your name <em>optional</em></span><input type="text" name="name" value="' + T.esc(s.name) + '" maxlength="40" placeholder="e.g. Alex" autocomplete="off"></label>' +
              '<label class="field"><span>Date of birth <em>required</em></span><input type="date" name="birthDate" value="' + T.esc(s.birthDate) + '" min="1900-01-01" max="2027-12-31" required></label>' +
              '<label class="field"><span>Currency prefix <em>for money targets</em></span><input type="text" name="currency" value="' + T.esc(s.currency || '₹') + '" maxlength="6" placeholder="₹" autocomplete="off"></label>' +
              '<label class="field"><span>Number format</span><select name="locale">' + localeOptions(s.locale) + '</select></label>' +
            '</div>' +
            '<div class="setup-preview" id="setupPreview" aria-live="polite">' + T.esc(setupPreviewText(s.birthDate)) + '</div>' +
            '<fieldset class="setup-choice">' +
              '<legend class="eyebrow">STARTING POINT</legend>' +
              '<div class="choice-grid">' +
                '<label class="choice"><input type="radio" name="template" value="starter" checked><span><strong>Use the starter template</strong><small>27 example rules, three starter builds with milestones, and six weekly reps — all editable.</small></span></label>' +
                '<label class="choice"><input type="radio" name="template" value="blank"><span><strong>Start blank</strong><small>Only your birth date and the ' + T.YEAR + ' calendar. Write your own rules, builds and habits from scratch.</small></span></label>' +
              '</div>' +
            '</fieldset>' +
            '<div class="setup-note tiny">The sky layer uses Swiss Ephemeris for ' + T.YEAR + ' only. Your birth date sets your birthday, age and Sun-sign reading — not a full natal chart. You can change all of this later in Customise.</div>' +
            '<div class="setup-actions"><button class="btn btn-primary" type="submit">Start my ' + T.YEAR + ' ' + T.icons.arrow + '</button></div>' +
          '</form>' +
        '</div>' +
      '</section>';
  };

  // ---------------------------------------------------------------------------
  // CUSTOMISE
  // ---------------------------------------------------------------------------
  T.views.customise = function () {
    const s = T.state.setup;
    const star = T.birthdayStar();
    const ruleTotal = T.RULES.length;
    const habitTotal = T.HABITS.length;
    const bd = T.parseDate(T.BIRTHDAY);

    const phaseCards = T.PHASES.map(function (ph) {
      const def = T.state.phaseDefs[ph.id] || { name: ph.name, tag: ph.tag };
      return '<div class="phase-edit"><div class="phase-edit-head"><span class="phase-code">' + ph.code + '</span><span class="phase-range">' + T.esc(ph.range) + '</span></div>' +
        '<label class="field"><span>Phase name</span><input type="text" data-bind="phase-name" data-phase="' + ph.id + '" value="' + T.esc(def.name) + '" maxlength="40" autocomplete="off"></label>' +
        '<label class="field"><span>One-line intention</span><input type="text" data-bind="phase-tag" data-phase="' + ph.id + '" value="' + T.esc(def.tag) + '" maxlength="100" autocomplete="off"></label>' +
      '</div>';
    }).join('');

    const rulesEditor = ruleTotal
      ? '<div class="edit-list">' + T.state.rules.map(function (r, i) {
          return '<div class="edit-row rule-edit">' +
            '<span class="edit-num">' + T.pad2(i + 1) + '</span>' +
            '<div class="edit-fields">' +
              '<input type="text" data-bind="rule-text" data-index="' + i + '" value="' + T.esc(r.text) + '" maxlength="180" aria-label="Rule ' + (i + 1) + ' text" autocomplete="off">' +
              '<textarea data-bind="rule-note-text" data-index="' + i + '" rows="2" maxlength="300" aria-label="Rule ' + (i + 1) + ' note" placeholder="Short note or practice for this rule">' + T.esc(r.note) + '</textarea>' +
            '</div>' +
            '<div class="edit-actions">' +
              '<button class="icon-btn icon-btn-sm" data-action="move-rule" data-index="' + i + '" data-dir="-1" aria-label="Move rule up" title="Move up"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
              '<button class="icon-btn icon-btn-sm" data-action="move-rule" data-index="' + i + '" data-dir="1" aria-label="Move rule down" title="Move down"' + (i === ruleTotal - 1 ? ' disabled' : '') + '>↓</button>' +
              '<button class="icon-btn icon-btn-sm btn-del" data-action="delete-rule" data-index="' + i + '" aria-label="Delete rule ' + (i + 1) + '" title="Delete rule">' + T.icons.close + '</button>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>'
      : '<div class="empty-state" style="padding:14px 0"><strong>No rules yet.</strong><span>Write your first principle below, or load the starter template at the bottom of this page.</span></div>';

    const buildsEditor = T.PILLAR_ORDER.map(function (k) {
      const p = T.state.pillars[k];
      const m = T.PILLAR_META[k];
      const plans = T.PHASES.map(function (ph) {
        return '<label class="field"><span>' + T.esc(ph.name) + ' <em>' + T.esc(ph.range) + '</em></span><textarea data-bind="pillar-plan" data-pillar="' + k + '" data-phase="' + ph.id + '" rows="2" maxlength="600">' + T.esc(p.plan[ph.id] || '') + '</textarea></label>';
      }).join('');
      return '<div class="edit-block">' +
        '<div class="edit-block-head"><span class="eyebrow">' + m.code + '</span><h4>' + T.esc(m.label) + '</h4></div>' +
        '<div class="setup-grid">' +
          '<label class="field"><span>Label</span><input type="text" data-bind="pillar-label" data-pillar="' + k + '" value="' + T.esc(p.label) + '" maxlength="24" autocomplete="off"></label>' +
          '<label class="field"><span>Short label</span><input type="text" data-bind="pillar-short" data-pillar="' + k + '" value="' + T.esc(p.short) + '" maxlength="12" autocomplete="off"></label>' +
          '<label class="field"><span>Headline</span><input type="text" data-bind="pillar-title" data-pillar="' + k + '" value="' + T.esc(p.title) + '" maxlength="90" autocomplete="off"></label>' +
          '<label class="field"><span>Accent colour</span><select data-bind="pillar-accent" data-pillar="' + k + '">' + accentOptions(p.accent) + '</select></label>' +
        '</div>' +
        '<label class="field"><span>Definition of done</span><textarea data-bind="pillar-goal" data-pillar="' + k + '" rows="3" maxlength="1200">' + T.esc(p.goal) + '</textarea></label>' +
        '<div class="setup-grid">' +
          '<label class="field"><span>North-star metric</span><input type="text" data-bind="ns-label" data-pillar="' + k + '" value="' + T.esc(p.northStar.label) + '" maxlength="70" autocomplete="off"></label>' +
          (k === 'wealth'
            ? '<label class="field"><span>Unit <em>currency prefix is set in profile</em></span><input type="text" value="' + T.esc(s.currency) + '" disabled></label>'
            : '<label class="field"><span>Unit</span><input type="text" data-bind="ns-unit" data-pillar="' + k + '" value="' + T.esc(p.northStar.unit) + '" maxlength="24" autocomplete="off"></label>') +
        '</div>' +
        '<div class="edit-subhead"><span class="eyebrow">SEASON PLANS</span></div>' +
        '<div class="setup-grid">' + plans + '</div>' +
        '<p class="tiny">Targets, current values and milestones live in <button class="text-link" data-nav="builds">Three Builds ' + T.icons.arrow + '</button></p>' +
      '</div>';
    }).join('');

    const habitsEditor = habitTotal
      ? '<div class="edit-list">' + T.state.habitDefs.map(function (h, i) {
          return '<div class="edit-row habit-edit">' +
            '<span class="edit-num">' + T.pad2(i + 1) + '</span>' +
            '<div class="edit-fields">' +
              '<input type="text" data-bind="habit-label" data-id="' + T.esc(h.id) + '" value="' + T.esc(h.label) + '" maxlength="70" aria-label="Weekly rep ' + (i + 1) + ' label" autocomplete="off">' +
              '<input type="text" data-bind="habit-sub" data-id="' + T.esc(h.id) + '" value="' + T.esc(h.sub) + '" maxlength="120" aria-label="Weekly rep ' + (i + 1) + ' note" placeholder="Short note" autocomplete="off">' +
            '</div>' +
            '<label class="mini-select"><span class="sr-only">Build</span><select data-bind="habit-pillar" data-id="' + T.esc(h.id) + '">' + pillarOptions(h.pillar) + '</select></label>' +
            '<div class="edit-actions"><button class="icon-btn icon-btn-sm btn-del" data-action="delete-habit" data-id="' + T.esc(h.id) + '" aria-label="Delete weekly rep ' + (i + 1) + '" title="Delete weekly rep">' + T.icons.close + '</button></div>' +
          '</div>';
        }).join('') + '</div>'
      : '<div class="empty-state" style="padding:14px 0"><strong>No weekly reps yet.</strong><span>Add two or three habits you want to keep alive each week.</span></div>';

    return '' +
      '<section class="view view-customise">' +
        '<header class="page-head">' +
          '<div><span class="kicker">CUSTOMISE · MAKE IT YOURS</span><h1>Your tracker, <em>your rules.</em></h1><p class="lede">Everything here is editable. Change your birth date, your name, the rules, the builds and the weekly reps — the countdown, phases and birthday portal follow. Changes save as you type.</p></div>' +
          '<div class="head-side"><div class="head-stat"><strong>' + ruleTotal + '</strong><span>rules</span></div><div class="head-stat"><strong>' + habitTotal + '</strong><span>weekly reps</span></div></div>' +
        '</header>' +

        // 01 Profile
        '<section class="card custom-card">' +
          '<header class="card-head"><div><span class="eyebrow">01 · PROFILE &amp; BIRTHDAY</span><h3>Who is this year for?</h3></div></header>' +
          '<div class="setup-grid">' +
            '<label class="field"><span>Your name <em>used in the greeting</em></span><input type="text" data-bind="setup-name" value="' + T.esc(s.name) + '" maxlength="40" placeholder="e.g. Alex" autocomplete="off"></label>' +
            '<label class="field"><span>Date of birth <em>updates phases &amp; birthday portal</em></span><input type="date" data-bind="setup-birth" value="' + T.esc(s.birthDate) + '" min="1900-01-01" max="2027-12-31"></label>' +
            '<label class="field"><span>Currency prefix</span><input type="text" data-bind="currency" value="' + T.esc(s.currency) + '" maxlength="6" placeholder="₹" autocomplete="off"></label>' +
            '<label class="field"><span>Number format</span><select data-bind="setup-locale">' + localeOptions(s.locale) + '</select></label>' +
          '</div>' +
          '<label class="toggle-line"><input type="checkbox" data-bind="show-astro"' + (s.showAstro !== false ? ' checked' : '') + '><span><strong>Show the astrological layer</strong><small>Retrogrades, eclipses, daily tone and the birthday portal. Turn it off for a plain, secular planner — your dates, rules and builds are unaffected.</small></span></label>' +
          '<div class="setup-preview">' + T.esc('In ' + T.YEAR + ' you turn ' + T.AGE_TURNS + ' on ' + T.fmtDateLong(T.BIRTHDAY) + ' · ' + star.sign.name + ' Sun' + (star.degLabel ? ' ' + star.degLabel : '') + '.') + '</div>' +
        '</section>' +

        // 02 Phases
        '<section class="card custom-card">' +
          '<header class="card-head"><div><span class="eyebrow">02 · YEAR PHASES</span><h3>Your birthday anchors the seasons.</h3><p class="small muted">Phases are worked out from your birth date and the ' + T.YEAR + ' calendar: the 17 days before your birthday, plus the birthday itself, form a reset window — with build phases before and a leap phase after.</p></div><button class="btn btn-ghost btn-small" data-action="cal-birthday">Open birthday on the calendar</button></header>' +
          '<div class="phase-edit-grid">' + phaseCards + '</div>' +
        '</section>' +

        // 03 Rules
        '<section class="card custom-card">' +
          '<header class="card-head"><div><span class="eyebrow">03 · THE CODE</span><h3>Your rules <span class="count-pill">' + ruleTotal + '</span></h3><p class="small muted">Each rule leads one day on rotation. Edit the wording, add or remove rules, or reorder them. One to 60 rules.</p></div><button class="btn btn-ghost btn-small" data-nav="rules">Open The Code</button></header>' +
          rulesEditor +
          '<form class="add-row" data-form="add-rule"><input type="text" name="text" placeholder="Add a rule… e.g. Protect your mornings." maxlength="180" required autocomplete="off" aria-label="New rule text"><button class="btn btn-small btn-primary" type="submit">Add rule</button></form>' +
        '</section>' +

        // 04 Builds
        '<section class="card custom-card">' +
          '<header class="card-head"><div><span class="eyebrow">04 · THREE BUILDS</span><h3>Name the builds. Write the seasons.</h3><p class="small muted">These are the defaults or your own edits — replace them wholesale or just tweak the wording.</p></div></header>' +
          buildsEditor +
        '</section>' +

        // 05 Weekly reps
        '<section class="card custom-card">' +
          '<header class="card-head"><div><span class="eyebrow">05 · WEEKLY REPS</span><h3>Habits that keep the builds alive <span class="count-pill">' + habitTotal + '</span></h3><p class="small muted">These appear on Command as a weekly checklist. Tick them weekly from there.</p></div></header>' +
          habitsEditor +
          '<form class="add-row add-habit" data-form="add-habit">' +
            '<input type="text" name="label" placeholder="Add a weekly rep… e.g. Walk after lunch" maxlength="70" required autocomplete="off" aria-label="New weekly rep label">' +
            '<select name="pillar" aria-label="Build">' + pillarOptions('wealth') + '</select>' +
            '<button class="btn btn-small btn-primary" type="submit">Add rep</button>' +
          '</form>' +
        '</section>' +

        // 06 Template
        '<section class="card custom-card">' +
          '<header class="card-head"><div><span class="eyebrow">TEMPLATE &amp; DATA</span><h3>Start over or start blank.</h3></div></header>' +
          '<p class="small muted">Loading the starter template replaces your rules, builds, weekly reps and season plans with the 27-rule example. Your name, birth date, calendar dates, reviews and letter stay. Use Review for backups, imports and a full reset.</p>' +
          '<div class="custom-actions">' +
            '<button class="btn btn-ghost" data-action="load-starter">Load starter template</button>' +
            '<button class="btn btn-ghost" data-action="clear-content">Clear rules, builds &amp; reps</button>' +
            '<button class="btn btn-ghost" data-nav="review">Backup &amp; reset</button>' +
          '</div>' +
          '<p class="tiny" style="margin-top:12px">All data stays in this browser under <code>' + T.esc(T.STORAGE_KEY) + '</code>. Export a backup from Review before making big changes.</p>' +
        '</section>' +
      '</section>';
  };
})();
