/* Build Year — app shell: state, routing, persistence, events. */
(function () {
  'use strict';
  const T = window.T27;

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  T.state = T.loadState();
  T.deriveFromState();
  T.ui = {
    view: 'command',
    calendarMonth: '2027-01',
    selectedDate: '2027-01-01',
    rulesFilter: 'all',
    activePillar: 'wealth',
    cosmosFilter: 'all',
  };

  // ---------------------------------------------------------------------------
  // Toasts + save status
  // ---------------------------------------------------------------------------
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('is-on'); }, 2800);
  }

  function stampSaved() {
    const el = $('#saveStatus');
    if (!el) return;
    const d = new Date();
    el.innerHTML = '<i class="save-dot"></i><span>Saved · ' + T.pad2(d.getHours()) + ':' + T.pad2(d.getMinutes()) + '</span>';
  }

  function persist() {
    T.saveState();
    stampSaved();
  }

  // ---------------------------------------------------------------------------
  // Navigation + render
  // ---------------------------------------------------------------------------
  const NAV_IDS = T.NAV.map(function (n) { return n.id; });

  function effectiveView() {
    return T.state.setup.onboarded ? T.ui.view : 'setup';
  }

  function renderNav() {
    const side = $('#sideNav'), mob = $('#mobileNav');
    if (side) side.innerHTML = T.NAV.map(function (n) {
      return '<button class="nav-item" data-nav="' + n.id + '"><span class="nav-num">' + n.num + '</span><span class="nav-label">' + T.esc(n.label) + '</span><span class="nav-arrow" aria-hidden="true">→</span></button>';
    }).join('');
    if (mob) mob.innerHTML = T.NAV.map(function (n) {
      return '<button class="mnav-item" data-nav="' + n.id + '"><span class="nav-num">' + n.num + '</span><span>' + T.esc(n.label) + '</span></button>';
    }).join('');
  }

  function syncChrome() {
    const view = effectiveView();
    $$('[data-nav]').forEach(function (el) {
      if (el.classList.contains('nav-item') || el.classList.contains('mnav-item')) {
        const on = el.getAttribute('data-nav') === view;
        el.classList.toggle('is-active', on);
        if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
      }
    });
    const bday = $('#sideBday');
    if (bday) bday.innerHTML = T.sidebarBirthday();
    const today = T.todayISO();
    const st = $('#sideToday');
    if (st) st.textContent = T.fmtDateLong(today) + ' · IST';
    const mt = $('#mobileToday');
    if (mt) mt.textContent = T.fmtDateLong(today);
    document.body.classList.toggle('is-onboarding', view === 'setup');
    const meta = T.NAV.find(function (n) { return n.id === view; });
    document.title = (view === 'setup' ? 'Set up' + ' · ' : (meta ? meta.label + ' · ' : '')) + T.APP_NAME;
  }

  function render(opts) {
    opts = opts || {};
    T.deriveFromState();
    const keep = opts.keepScroll ? window.scrollY : 0;
    const view = effectiveView();
    const html = (view === 'setup' ? T.views.setup : T.views[view])();
    const root = $('#view');
    root.innerHTML = html;
    syncChrome();
    // 'instant' overrides the CSS smooth-scroll so a new view always starts at the top.
    if (opts.keepScroll) window.scrollTo({ top: keep, left: 0, behavior: 'instant' });
    else window.scrollTo({ top: opts.scrollTo || 0, left: 0, behavior: 'instant' });
  }

  function setView(id) {
    if (NAV_IDS.indexOf(id) === -1) id = 'command';
    T.ui.view = id;
    render({ scrollTo: 0 });
  }

  // Render synchronously and push the hash without waiting for hashchange. This keeps
  // follow-up work (scroll to a rule card, the birthday portal) deterministic.
  function navigate(id) {
    if (NAV_IDS.indexOf(id) === -1) id = 'command';
    const target = '#/' + id;
    if (window.location.hash !== target) {
      try {
        window.history.pushState(null, '', target);
      } catch (e) {
        window.location.hash = target; // very old browsers: hashchange will render again
      }
    }
    setView(id);
  }

  window.addEventListener('hashchange', function () {
    const id = window.location.hash.replace(/^#\/?/, '') || 'command';
    setView(NAV_IDS.indexOf(id) === -1 ? 'command' : id);
  });

  // ---------------------------------------------------------------------------
  // Routing helpers
  // ---------------------------------------------------------------------------
  function openDay(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    if (date < T.YEAR_START || date > T.YEAR_END) {
      toast('That date is outside ' + T.YEAR + ' — opening the closest ' + T.YEAR + ' day.');
      date = date < T.YEAR_START ? T.YEAR_START : T.YEAR_END;
    }
    T.ui.calendarMonth = date.slice(0, 7);
    T.ui.selectedDate = date;
    navigate('calendar');
  }

  function openMonth(mk, day) {
    if (mk < '2027-01' || mk > '2027-12') return;
    T.ui.calendarMonth = mk;
    T.ui.selectedDate = mk + '-' + T.pad2(day || 1);
    navigate('calendar');
  }

  function scrollToEl(sel) {
    const el = $(sel);
    if (!el) return;
    window.requestAnimationFrame(function () {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // ---------------------------------------------------------------------------
  // North-star surgical updates (keeps input focus while typing)
  // ---------------------------------------------------------------------------
  function refreshNorthStar(pillarKey) {
    const ns = T.state.pillars[pillarKey].northStar;
    const pct = T.northStarPct(ns);
    const pctEl = $('#nsPct'), barEl = $('#nsBar'), nowEl = $('#nsNow'), targetEl = $('#nsTarget');
    if (pctEl) pctEl.textContent = pct + '%';
    if (barEl) barEl.style.width = pct + '%';
    if (nowEl) nowEl.textContent = T.nsValueLabel(pillarKey, ns.current);
    if (targetEl) targetEl.textContent = T.nsValueLabel(pillarKey, ns.target);
  }

  // ---------------------------------------------------------------------------
  // Click handling
  // ---------------------------------------------------------------------------
  document.addEventListener('click', function (ev) {
    const navEl = ev.target.closest('[data-nav]');
    if (navEl) {
      if (navEl.getAttribute('data-nav') === 'setup') return;
      if (!T.state.setup.onboarded) {
        const inp = $('form[data-form="setup"] input[name="birthDate"]');
        if (inp) {
          inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
          try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
        }
        toast('Set your birth date to unlock the tracker — it takes ten seconds.');
        return;
      }
      navigate(navEl.getAttribute('data-nav'));
      return;
    }
    const el = ev.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const action = el.getAttribute('data-action');
    const ds = el.dataset;

    switch (action) {
      case 'open-day':
        openDay(ds.date);
        break;

      case 'open-birthday':
        navigate('cosmos');
        scrollToEl('#birthdayPortal');
        break;

      case 'focus-birth': {
        const inp = $('#setupPreview') ? $('form[data-form="setup"] input[name="birthDate"]') : $('[data-bind="setup-birth"]');
        if (inp) {
          window.requestAnimationFrame(function () {
            inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
            try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
          });
        }
        break;
      }

      case 'open-rule': {
        T.ui.rulesFilter = 'all';
        navigate('rules');
        const card = $('[data-rule-card="' + ds.rule + '"]');
        if (card) {
          window.requestAnimationFrame(function () {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.classList.add('is-flash');
            window.setTimeout(function () { card.classList.remove('is-flash'); }, 1800);
          });
        }
        break;
      }

      case 'open-pillar':
        T.ui.activePillar = ds.pillar;
        navigate('builds');
        break;

      case 'goto-month':
        openMonth(ds.month, 15);
        break;

      case 'toggle-rule-day': {
        const d = ds.date;
        if (T.state.ruleDays[d]) { delete T.state.ruleDays[d]; } else { T.state.ruleDays[d] = true; }
        persist();
        render({ keepScroll: true });
        break;
      }

      case 'set-rules-filter':
        T.ui.rulesFilter = ds.filter;
        render({ keepScroll: true });
        break;

      case 'set-rule-status': {
        const i = Number(ds.rule);
        const r = T.state.rules[i];
        if (r) r.status = ds.status;
        persist();
        render({ keepScroll: true });
        break;
      }

      case 'toggle-ms': {
        const pillar = T.state.pillars[ds.pillar];
        const m = pillar.milestones.find(function (x) { return x.id === ds.id; });
        if (m) { m.done = !m.done; persist(); render({ keepScroll: true }); }
        break;
      }

      case 'delete-ms': {
        const pillar = T.state.pillars[ds.pillar];
        const m = pillar.milestones.find(function (x) { return x.id === ds.id; });
        if (m && window.confirm('Delete milestone: “' + m.title + '”?')) {
          pillar.milestones = pillar.milestones.filter(function (x) { return x.id !== ds.id; });
          persist();
          render({ keepScroll: true });
          toast('Milestone deleted');
        }
        break;
      }

      case 'set-pillar':
        T.ui.activePillar = ds.pillar;
        render({ scrollTo: 0 });
        break;

      case 'cal-prev':
      case 'cal-next': {
        const nextMk = T.shiftMonth(T.ui.calendarMonth, action === 'cal-prev' ? -1 : 1);
        if (nextMk < '2027-01' || nextMk > '2027-12') return;
        T.ui.calendarMonth = nextMk;
        T.ui.selectedDate = (T.todayISO().slice(0, 7) === nextMk) ? T.todayISO() : nextMk + '-01';
        render({ keepScroll: true });
        break;
      }

      case 'cal-today': {
        const today = T.todayISO();
        if (today.slice(0, 4) === String(T.YEAR)) {
          T.ui.calendarMonth = today.slice(0, 7);
          T.ui.selectedDate = today;
        } else {
          T.ui.calendarMonth = '2027-01';
          T.ui.selectedDate = '2027-01-01';
          toast('Today is ' + T.fmtDateShort(today) + ' — showing 1 Jan ' + T.YEAR + '.');
        }
        render({ keepScroll: true });
        break;
      }

      case 'cal-birthday':
        T.ui.calendarMonth = T.BIRTHDAY.slice(0, 7);
        T.ui.selectedDate = T.BIRTHDAY;
        navigate('calendar');
        break;

      case 'set-month': {
        const mk = ds.month;
        if (mk === T.ui.calendarMonth) return;
        T.ui.calendarMonth = mk;
        T.ui.selectedDate = (T.todayISO().slice(0, 7) === mk) ? T.todayISO() : mk + '-01';
        render({ keepScroll: true });
        break;
      }

      case 'select-day':
        if (ds.date === T.ui.selectedDate) return;
        T.ui.selectedDate = ds.date;
        render({ keepScroll: true });
        break;

      case 'select-prev-day':
      case 'select-next-day': {
        const next = T.addDays(T.ui.selectedDate, action === 'select-prev-day' ? -1 : 1);
        if (next < '2027-01-01' || next > '2027-12-31') return;
        T.ui.selectedDate = next;
        T.ui.calendarMonth = next.slice(0, 7);
        render({ keepScroll: true });
        break;
      }

      case 'delete-event': {
        T.state.events = T.state.events.filter(function (e) { return e.id !== ds.id; });
        persist();
        render({ keepScroll: true });
        toast('Removed from your plan');
        break;
      }

      case 'toggle-habit': {
        const wk = T.isoWeekKey(T.todayISO());
        const w = T.state.habits[wk] || (T.state.habits[wk] = T.emptyHabitWeek());
        w[ds.habit] = !w[ds.habit];
        persist();
        render({ keepScroll: true });
        break;
      }

      case 'set-cosmos-filter':
        T.ui.cosmosFilter = ds.filter;
        render({ keepScroll: true });
        break;

      case 'enable-astro':
        T.state.setup.showAstro = true;
        persist();
        render({ keepScroll: true });
        toast('Astro layer back on');
        break;

      // ---- Customise: rules ----
      case 'move-rule': {
        const i = Number(ds.index), dir = Number(ds.dir);
        const j = i + dir;
        const rules = T.state.rules;
        if (j < 0 || j >= rules.length) return;
        const tmp = rules[i]; rules[i] = rules[j]; rules[j] = tmp;
        persist();
        render({ keepScroll: true });
        break;
      }

      case 'delete-rule': {
        const i = Number(ds.index);
        const r = T.state.rules[i];
        if (!r) return;
        if (window.confirm('Delete rule ' + (i + 1) + ': “' + r.text + '”?')) {
          T.state.rules.splice(i, 1);
          persist();
          render({ keepScroll: true });
          toast('Rule removed');
        }
        break;
      }

      // ---- Customise: weekly reps ----
      case 'delete-habit': {
        const h = T.state.habitDefs.find(function (x) { return x.id === ds.id; });
        if (!h) return;
        if (window.confirm('Delete weekly rep: “' + h.label + '”?')) {
          T.state.habitDefs = T.state.habitDefs.filter(function (x) { return x.id !== ds.id; });
          Object.keys(T.state.habits).forEach(function (wk) {
            if (T.state.habits[wk]) delete T.state.habits[wk][ds.id];
          });
          persist();
          render({ keepScroll: true });
          toast('Weekly rep removed');
        }
        break;
      }

      // ---- Customise: template ----
      case 'load-starter': {
        if (window.confirm('Replace your rules, builds, weekly reps and season plans with the starter template? Your name, birth date, calendar dates, reviews and letter stay. Rule notes and ticked habits reset.')) {
          const fresh = T.makeDefaultState({ starter: true, birthDate: T.state.setup.birthDate, onboarded: true });
          fresh.setup = Object.assign({}, T.state.setup, { onboarded: true });
          fresh.events = T.state.events;
          fresh.months = T.state.months;
          fresh.reviews = T.state.reviews;
          fresh.yearLetter = T.state.yearLetter;
          T.state = fresh;
          T.deriveFromState();
          persist();
          T.ui.rulesFilter = 'all';
          render({ scrollTo: 0 });
          toast('Starter template loaded');
        }
        break;
      }

      case 'clear-content': {
        if (window.confirm('Clear all rules, builds, weekly reps and milestones? Your birthday, calendar dates, reviews and letter stay. This cannot be undone unless you have a backup.')) {
          const fresh = T.makeDefaultState({ starter: false, birthDate: T.state.setup.birthDate, onboarded: true });
          fresh.setup = Object.assign({}, T.state.setup, { onboarded: true });
          fresh.phaseDefs = T.state.phaseDefs;
          fresh.events = T.state.events;
          fresh.months = T.state.months;
          fresh.reviews = T.state.reviews;
          fresh.yearLetter = T.state.yearLetter;
          T.state = fresh;
          T.deriveFromState();
          persist();
          T.ui.rulesFilter = 'all';
          render({ scrollTo: 0 });
          toast('Cleared — start fresh');
        }
        break;
      }

      case 'export-data':
        exportData();
        break;

      case 'import-data': {
        const fi = $('#importFile');
        if (fi) { fi.value = ''; fi.click(); }
        break;
      }

      case 'reset-data': {
        if (window.confirm('Reset everything? This erases your birth date, rules, goals, milestones, habit ticks, events, reviews and letter on this device. Export a backup first if you are unsure.')) {
          T.state = T.makeDefaultState();
          T.deriveFromState();
          persist();
          T.ui.view = 'command';
          T.ui.activePillar = 'wealth';
          T.ui.rulesFilter = 'all';
          T.ui.cosmosFilter = 'all';
          try { window.history.pushState(null, '', '#/command'); } catch (e) {}
          render({ scrollTo: 0 });
          toast('Tracker reset — set up your year again');
        }
        break;
      }

      case 'print-page':
        window.print();
        break;

      default:
        break;
    }
  });

  // Rows in the mid-month positions table are clickable too.
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const row = ev.target.closest && ev.target.closest('tr[data-action="goto-month"]');
    if (row) { ev.preventDefault(); openMonth(row.getAttribute('data-month'), 15); }
  });

  // ---------------------------------------------------------------------------
  // Input handling (no re-render — keeps the cursor where it is)
  // ---------------------------------------------------------------------------
  document.addEventListener('input', function (ev) {
    const el = ev.target.closest('[data-bind]');
    if (!el) return;
    const bind = el.getAttribute('data-bind');
    const val = el.value;
    const ruleIndex = function () { return Number(el.dataset.index != null ? el.dataset.index : el.dataset.rule); };

    switch (bind) {
      // ---- Profile ----
      case 'setup-name':
        T.state.setup.name = String(val).slice(0, 40);
        persist();
        break;
      case 'currency':
        T.state.setup.currency = String(val).slice(0, 6);
        persist();
        if (T.ui.activePillar === 'wealth') refreshNorthStar('wealth');
        break;

      // ---- Rules ----
      case 'rule-field': {
        const r = T.state.rules[ruleIndex()];
        if (r) { r.fieldNote = val; persist(); }
        break;
      }
      case 'rule-text': {
        const r = T.state.rules[ruleIndex()];
        if (r) { r.text = val; persist(); }
        break;
      }
      case 'rule-note-text': {
        const r = T.state.rules[ruleIndex()];
        if (r) { r.note = val; persist(); }
        break;
      }

      // ---- Phases ----
      case 'phase-name':
      case 'phase-tag': {
        const def = T.state.phaseDefs[el.dataset.phase];
        if (def) {
          if (bind === 'phase-name') def.name = val; else def.tag = val;
          persist();
        }
        break;
      }

      // ---- Builds ----
      case 'pillar-goal': {
        T.state.pillars[el.dataset.pillar].goal = val;
        persist();
        break;
      }
      case 'pillar-label':
        T.state.pillars[el.dataset.pillar].label = String(val).slice(0, 24);
        persist();
        T.syncMetaFromState();
        break;
      case 'pillar-short':
        T.state.pillars[el.dataset.pillar].short = String(val).slice(0, 12);
        persist();
        T.syncMetaFromState();
        break;
      case 'pillar-title':
        T.state.pillars[el.dataset.pillar].title = String(val).slice(0, 90);
        persist();
        T.syncMetaFromState();
        break;
      case 'pillar-plan': {
        const p = T.state.pillars[el.dataset.pillar];
        if (p) { p.plan[el.dataset.phase] = val; persist(); }
        break;
      }
      case 'ns-label':
        T.state.pillars[el.dataset.pillar].northStar.label = val;
        persist();
        break;
      case 'ns-unit':
        T.state.pillars[el.dataset.pillar].northStar.unit = val;
        persist();
        refreshNorthStar(el.dataset.pillar);
        break;
      case 'ns-start':
      case 'ns-current':
      case 'ns-target': {
        const field = bind.split('-')[1];
        const v = val === '' ? 0 : Number(val);
        if (!isFinite(v)) return;
        T.state.pillars[el.dataset.pillar].northStar[field] = v;
        persist();
        refreshNorthStar(el.dataset.pillar);
        break;
      }

      // ---- Weekly reps ----
      case 'habit-label':
      case 'habit-sub': {
        const h = T.state.habitDefs.find(function (x) { return x.id === el.dataset.id; });
        if (h) {
          if (bind === 'habit-label') h.label = String(val).slice(0, 70); else h.sub = String(val).slice(0, 120);
          persist();
        }
        break;
      }

      // ---- Milestones, months, reviews, letter ----
      case 'ms-title': {
        const m = findMilestone(el.dataset.pillar, el.dataset.id);
        if (m) { m.title = val; persist(); }
        break;
      }
      case 'ms-date': {
        const m = findMilestone(el.dataset.pillar, el.dataset.id);
        if (m) { m.date = val || m.date; persist(); }
        break;
      }
      case 'month-intention': {
        const mk = el.dataset.month;
        const cur = T.state.months[mk] || (T.state.months[mk] = { intention: '' });
        cur.intention = val;
        persist();
        break;
      }
      case 'review-score':
        T.state.reviews[el.dataset.quarter].score = val;
        persist();
        break;
      case 'review-wins':
        T.state.reviews[el.dataset.quarter].wins = val;
        persist();
        break;
      case 'review-change':
        T.state.reviews[el.dataset.quarter].change = val;
        persist();
        break;
      case 'review-focus':
        T.state.reviews[el.dataset.quarter].focus = val;
        persist();
        break;
      case 'year-letter': {
        T.state.yearLetter = val;
        persist();
        const c = $('#letterCount');
        if (c) c.textContent = val.length + ' characters';
        break;
      }
      default:
        break;
    }
  });

  function findMilestone(pillarKey, id) {
    const p = T.state.pillars[pillarKey];
    if (!p) return null;
    return p.milestones.find(function (x) { return x.id === id; }) || null;
  }

  function validBirthDate(v) {
    const y = parseInt(String(v || '').slice(0, 4), 10);
    return T.validISODate(v) && y >= 1900 && y <= T.YEAR;
  }

  function updateSetupPreview(bd) {
    const el = $('#setupPreview');
    if (el) el.textContent = T.setupPreviewText(bd);
  }

  // Date inputs and selects fire 'change'; re-render so ordering/derived labels update.
  document.addEventListener('change', function (ev) {
    const t = ev.target;

    // Setup form: live preview of the birthday as the date is picked.
    if (t.matches && t.matches('form[data-form="setup"] input[name="birthDate"]')) {
      updateSetupPreview(t.value);
      return;
    }

    if (t.matches && t.matches('[data-bind="setup-birth"]')) {
      if (!validBirthDate(t.value)) {
        toast('Enter a valid birth date (1900–' + T.YEAR + ').');
        t.value = T.state.setup.birthDate;
        return;
      }
      T.state.setup.birthDate = t.value;
      persist();
      render({ keepScroll: true });
      toast('Birthday updated — phases and countdown recalculated');
      return;
    }

    if (t.matches && t.matches('[data-bind="setup-locale"]')) {
      T.state.setup.locale = t.value === 'en-US' ? 'en-US' : 'en-IN';
      persist();
      render({ keepScroll: true });
      return;
    }

    if (t.matches && t.matches('[data-bind="pillar-accent"]')) {
      const p = T.state.pillars[t.dataset.pillar];
      if (p && T.ACCENTS.indexOf(t.value) !== -1) { p.accent = t.value; persist(); render({ keepScroll: true }); }
      return;
    }

    if (t.matches && t.matches('[data-bind="habit-pillar"]')) {
      const h = T.state.habitDefs.find(function (x) { return x.id === t.dataset.id; });
      if (h && T.PILLAR_ORDER.indexOf(t.value) !== -1) { h.pillar = t.value; persist(); render({ keepScroll: true }); }
      return;
    }

    if (t.matches && t.matches('[data-bind="show-astro"]')) {
      T.state.setup.showAstro = !!t.checked;
      persist();
      render({ keepScroll: true });
      toast(t.checked ? 'Astro layer on' : 'Astro layer off — plain planner mode');
      return;
    }

    if (t.matches && t.matches('[data-bind="ms-date"]')) {
      const m = findMilestone(t.dataset.pillar, t.dataset.id);
      if (m && t.value) { m.date = t.value; persist(); render({ keepScroll: true }); }
      return;
    }
    // Review fields: once editing finishes (blur / tab away), refresh the auto-calculated
    // numbers in place. A full re-render here would destroy the field the user just clicked into.
    const rev = t.closest ? t.closest('[data-bind="review-score"], [data-bind="review-wins"], [data-bind="review-change"], [data-bind="review-focus"]') : null;
    if (rev && T.ui.view === 'review') {
      if (rev.getAttribute('data-bind') === 'review-score') {
        let n = rev.value === '' ? '' : Math.round(Number(rev.value));
        if (n !== '' && !isFinite(n)) n = '';
        if (n !== '') n = Math.max(0, Math.min(10, n));
        if (String(n) !== rev.value) rev.value = String(n);
        T.state.reviews[rev.dataset.quarter].score = String(n);
        persist();
      }
      refreshReviewStats();
    }
  });

  function refreshReviewStats() {
    const done = T.reviewsWritten(T.state);
    const headStrong = $('#view .head-stat strong');
    if (headStrong) headStrong.innerHTML = done + '<small>/4</small>';
    T.QUARTERS.forEach(function (q) {
      const card = $('[data-quarter-card="' + q.id + '"]');
      if (!card) return;
      const stats = T.quarterStats(T.state, q);
      const set = function (k, v) { const el = card.querySelector('[data-qstat="' + k + '"]'); if (el) el.textContent = v; };
      set('ms', stats.msDone + '/' + stats.msTotal);
      set('habits', stats.habitChecks);
      set('ruleDays', stats.ruleDays);
    });
  }

  // ---------------------------------------------------------------------------
  // Forms
  // ---------------------------------------------------------------------------
  document.addEventListener('submit', function (ev) {
    const form = ev.target.closest('form[data-form]');
    if (!form) return;
    ev.preventDefault();
    const kind = form.getAttribute('data-form');
    const fd = new FormData(form);

    if (kind === 'setup') {
      const name = String(fd.get('name') || '').trim().slice(0, 40);
      const bd = String(fd.get('birthDate') || '').trim();
      if (!validBirthDate(bd)) {
        toast('Enter a valid date of birth (1900–' + T.YEAR + ') to continue.');
        const inp = form.querySelector('input[name="birthDate"]');
        if (inp) inp.focus();
        return;
      }
      const currency = String(fd.get('currency') || '').trim().slice(0, 6) || '₹';
      const locale = fd.get('locale') === 'en-US' ? 'en-US' : 'en-IN';
      const template = String(fd.get('template') || 'starter');
      const fresh = T.makeDefaultState({ starter: template !== 'blank', birthDate: bd, onboarded: true });
      fresh.setup.name = name;
      fresh.setup.birthDate = bd;
      fresh.setup.currency = currency;
      fresh.setup.locale = locale;
      fresh.setup.showAstro = true;
      fresh.setup.onboarded = true;
      T.state = fresh;
      T.deriveFromState();
      persist();
      T.ui.activePillar = 'wealth';
      T.ui.rulesFilter = 'all';
      T.ui.cosmosFilter = 'all';
      T.ui.calendarMonth = '2027-01';
      T.ui.selectedDate = '2027-01-01';
      navigate('command');
      toast('You are set up — everything is editable in Customise.');
      return;
    }

    if (kind === 'add-rule') {
      const text = String(fd.get('text') || '').trim();
      if (!text) { toast('Write the rule first.'); return; }
      if (T.state.rules.length >= 60) { toast('60 rules is the limit — remove one first.'); return; }
      T.state.rules.push({ id: T.uid('rule'), text: text.slice(0, 180), note: '', status: 'idle', fieldNote: '' });
      persist();
      render({ keepScroll: true });
      toast('Rule added');
      const again = $('form[data-form="add-rule"] input[name="text"]');
      if (again) again.focus();
      return;
    }

    if (kind === 'add-habit') {
      const label = String(fd.get('label') || '').trim();
      const pillar = String(fd.get('pillar') || 'wealth');
      if (!label) { toast('Name the weekly rep first.'); return; }
      if (T.state.habitDefs.length >= 12) { toast('12 weekly reps is the limit — remove one first.'); return; }
      T.state.habitDefs.push({
        id: T.uid('habit'),
        pillar: T.PILLAR_ORDER.indexOf(pillar) !== -1 ? pillar : 'wealth',
        label: label.slice(0, 70),
        sub: '',
      });
      persist();
      render({ keepScroll: true });
      toast('Weekly rep added');
      const again = $('form[data-form="add-habit"] input[name="label"]');
      if (again) again.focus();
      return;
    }

    if (kind === 'add-ms') {
      const title = String(fd.get('title') || '').trim();
      const date = String(fd.get('date') || '').trim();
      if (!title) { toast('Give the milestone a title first.'); return; }
      const pillarKey = form.getAttribute('data-pillar');
      T.state.pillars[pillarKey].milestones.push({
        id: T.uid('ms'),
        title: title,
        date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : T.YEAR_END,
        done: false,
      });
      persist();
      render({ keepScroll: true });
      toast('Milestone added');
      const again = $('form[data-form="add-ms"] input[name="title"]');
      if (again) again.focus();
      return;
    }

    if (kind === 'add-event') {
      const title = String(fd.get('title') || '').trim();
      const pillar = String(fd.get('pillar') || 'personal');
      const date = form.getAttribute('data-date');
      if (!title) { toast('Give the date a title first.'); return; }
      T.state.events.push({
        id: T.uid('ev'),
        date: date,
        title: title,
        pillar: ['wealth', 'health', 'job', 'personal'].indexOf(pillar) !== -1 ? pillar : 'personal',
      });
      persist();
      render({ keepScroll: true });
      toast('Added to ' + T.fmtDayMonth(date));
    }
  });

  // ---------------------------------------------------------------------------
  // Backup export / import
  // ---------------------------------------------------------------------------
  function exportData() {
    try {
      const payload = {
        app: T.APP_NAME,
        version: 1,
        exportedAt: new Date().toISOString(),
        state: T.state,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'build-year-2027-backup-' + T.todayISO() + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      toast('Backup downloaded — keep it somewhere safe.');
    } catch (e) {
      toast('Could not export in this browser. Try a different browser.');
    }
  }

  const importFile = $('#importFile');
  if (importFile) {
    importFile.addEventListener('change', function () {
      const file = importFile.files && importFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(String(reader.result));
          const raw = parsed && parsed.state ? parsed.state : parsed;
          if (!raw || typeof raw !== 'object' || (!raw.pillars && !raw.rules && !raw.habits && !raw.setup)) {
            throw new Error('Unrecognised backup file');
          }
          T.state = T.normalizeState(raw);
          if (!T.state.setup.onboarded && !T.validISODate(T.state.setup.birthDate)) {
            throw new Error('Backup has no birth date');
          }
          if (!T.state.setup.onboarded) { T.state.setup.onboarded = true; }
          T.deriveFromState();
          persist();
          render({ scrollTo: 0 });
          toast('Backup imported — welcome back.');
        } catch (e) {
          toast('That file could not be read as a Build Year backup.');
        }
      };
      reader.onerror = function () { toast('Could not read that file.'); };
      reader.readAsText(file);
    });
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------
  function boot() {
    renderNav();
    const initial = window.location.hash.replace(/^#\/?/, '') || 'command';
    T.ui.view = NAV_IDS.indexOf(initial) === -1 ? 'command' : initial;
    render({ scrollTo: 0 });
    stampSaved();
    document.body.classList.add('is-ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
