/* 2027 Build Tracker — static sky content and the editable starter template. */
(function () {
  'use strict';

  const T = (window.T27 = window.T27 || {});

  T.APP_NAME = '2027 Build Tracker';
  T.APP_TAGLINE = 'The 2027 Build Tracker';

  T.NAV = [
    { id: 'command', num: '01', label: 'Command' },
    { id: 'rules', num: '02', label: 'The Code' },
    { id: 'builds', num: '03', label: 'Three Builds' },
    { id: 'calendar', num: '04', label: 'Year Map' },
    { id: 'cosmos', num: '05', label: 'Cosmos' },
    { id: 'review', num: '06', label: 'Review' },
    { id: 'customise', num: '07', label: 'Customise' },
  ];

  T.STATUS_LABEL = { idle: 'Not yet', working: 'Working', living: 'Living it' };

  T.PILLAR_ORDER = ['wealth', 'health', 'job'];

  T.DEFAULT_META = {
    wealth: { label: 'Wealth', short: 'Wealth', title: 'Build a boring money engine.', accent: 'gold' },
    health: { label: 'Health', short: 'Health', title: 'Build a body that carries the ambition.', accent: 'lime' },
    job: { label: 'Job Switch', short: 'Job', title: 'Change the job from strength, not frustration.', accent: 'coral' },
  };

  T.ACCENTS = ['gold', 'lime', 'coral', 'blue'];

  // Phases are anchored to the user's birthday in core.js; these are the names and notes.
  T.PHASE_DEFS = {
    foundation: { name: 'Foundation', tag: 'Set the baseline · build in private' },
    momentum: { name: 'Momentum', tag: 'Apply, train, invest · use prime windows' },
    birthday: { name: 'Birthday Reset', tag: 'Review, celebrate, reset' },
    leap: { name: 'Leap & Land', tag: 'Convert, sign, land' },
  };

  // Starter code: 27 editable rules that ship as the example template.
  T.STARTER_RULES = [
    { text: 'Never negotiate with your own laziness.', note: 'The alarm is not a suggestion. Do the first five minutes before your mind opens negotiations.' },
    { text: "Don't announce every plan.", note: 'Share outcomes, not intentions. Let the work get loud before you do.' },
    { text: 'Be consistent even when nobody notices.', note: 'Track the rep, not the applause. Boring weeks are where the compounding lives.' },
    { text: 'Never stop learning.', note: 'One book, course or teardown at a time. Apply it within seven days or it does not count.' },
    { text: 'Take care of your body.', note: 'Strength, sleep, sunlight, check-ups. The body is the asset every other goal runs on.' },
    { text: 'Build skills that the world values.', note: 'Audit your calendar against the market. Double down on skills people pay for.' },
    { text: "Don't compare your timeline with others.", note: "Run your own race. Someone else's highlight reel is not your benchmark." },
    { text: 'Keep your finances organised.', note: 'Know your net worth, cashflow and next move. One dashboard, reviewed monthly.' },
    { text: 'Travel whenever you can responsibly afford it.', note: 'Plan it, fund it, then go. A trip is a line item, not an emergency.' },
    { text: 'Learn to be comfortable alone.', note: 'Take yourself on dates, eat alone without a screen, sit with your own thoughts.' },
    { text: "Don't chase validation.", note: 'Do the work because it compounds, not because it performs. Likes are not a scoreboard.' },
    { text: 'Keep your word.', note: 'Under-promise, then over-deliver. Especially to yourself.' },
    { text: 'Respect your family and genuine relationships.', note: "Be present when you're with them. Call back. Show up before you need something." },
    { text: 'Develop a strong professional identity.', note: "Know what you're known for, and get receipts: a portfolio, a track record, a point of view." },
    { text: 'Protect your privacy.', note: 'Not everything is content. Guard your plans, your numbers and your peace.' },
    { text: 'Speak less impulsively and think more deeply.', note: 'Pause before the reply. Ask a better question. Let silence do some of the work.' },
    { text: 'Do difficult things voluntarily.', note: 'Choose one hard thing a week before life chooses it for you: a cold start, a hard conversation, a heavy set.' },
    { text: "Don't let temporary setbacks define you.", note: 'A bad week is data, not identity. Reset at the next meal, workout or morning.' },
    { text: 'Build things instead of only consuming content.', note: 'Ship something small: a tool, a prototype, a memo, a post that costs you real thought.' },
    { text: 'Stay humble when you succeed.', note: 'Credit the team, keep the routine, and remember how much was luck.' },
    { text: "Don't confuse expensive things with a successful life.", note: "Buy for utility and joy, not for a story you want strangers to believe." },
    { text: 'Make time for creativity.', note: 'Protect a weekly block with no KPI. Play, write, make, explore.' },
    { text: 'Choose your circle carefully.', note: 'Spend more time with people who raise your standards and keep your secrets.' },
    { text: 'Keep exploring unfamiliar places and ideas.', note: 'Say yes to one unfamiliar thing a month. Curiosity is a competitive advantage.' },
    { text: 'Be reliable under pressure.', note: 'Breathe, prioritise, communicate. Be the person who brings calm to the room.' },
    { text: 'Measure progress, not perfection.', note: 'Review the trend, not the wobble. Perfect is a delay tactic.' },
    { text: 'Become someone your 18-year-old self would admire.', note: "Zoom out. Would he recognise the man you're becoming — and be proud of how you got there?" },
  ];

  // Starter builds. Everything here is editable; season plans are keyed by phase id
  // so they follow the birthday wherever it lands in the year.
  T.STARTER_PILLARS = {
    wealth: {
      goal: 'Build a boring, automated money engine: know my numbers, keep six months of expenses liquid, invest consistently, and let compounding do the heavy lifting.',
      northStar: { label: 'Net worth', start: 0, current: 0, target: 1000000, unit: '₹' },
      milestones: [
        { id: 'w1', title: 'Money dashboard live: net worth, cashflow, goals', date: '2027-01-06', done: false },
        { id: 'w2', title: 'Emergency fund: 6 months of expenses, parked and liquid', date: '2027-03-24', done: false },
        { id: 'w3', title: 'Automate investing on salary day', date: '2027-04-20', done: false },
        { id: 'w4', title: 'Mid-year money review + build the raise case', date: '2027-07-11', done: false },
        { id: 'w5', title: 'Birthday money audit: fees, insurance, subscriptions', date: '2027-08-15', done: false },
        { id: 'w6', title: 'Tax + investment review; set 2028 targets', date: '2027-12-05', done: false },
      ],
      plan: {
        foundation: 'Build the dashboard. Automate the basics. Cut one leak. No hot tips, no hero trades while Mars and Mercury are retrograde.',
        momentum: 'Raise the savings rate or income. Max tax-advantaged accounts first. Review every expense above your "worth questioning" line.',
        birthday: 'Audit fees, insurance and goals before the birthday. Celebrate what is already compounding — quietly.',
        leap: 'Negotiate the new offer with numbers, not vibes. Finish tax planning before Saturn stations direct (24 Dec). Set 2028 targets.',
      },
    },
    health: {
      goal: 'Build a body and routine that can carry a demanding career and a long life: strong, rested, mobile and consistent.',
      northStar: { label: 'Strength sessions per week', start: 0, current: 0, target: 4, unit: 'sessions / week' },
      milestones: [
        { id: 'h1', title: 'Annual physical, bloodwork and dental check booked', date: '2027-01-18', done: false },
        { id: 'h2', title: '4-week movement reset: 3 strength + 2 cardio a week', date: '2027-02-28', done: false },
        { id: 'h3', title: '8-week strength block complete (4 sessions a week)', date: '2027-05-05', done: false },
        { id: 'h4', title: 'Sleep 7+ hours on 5 nights a week for 6 weeks', date: '2027-06-30', done: false },
        { id: 'h5', title: 'Birthday benchmark: body composition, 5k or strength test', date: '2027-08-07', done: false },
        { id: 'h6', title: '12-week finish-strong block complete', date: '2027-12-05', done: false },
      ],
      plan: {
        foundation: 'Baseline bloodwork and habits. Move daily, lift twice, walk after meals. No heroic diets, no punishing January.',
        momentum: 'Run the 8-week strength block. Add two cardio sessions. Protect sleep like a meeting you cannot move.',
        birthday: 'Benchmark the body: photos, measurements, a 5k or a strength test. Celebrate what it can do, not just how it looks.',
        leap: 'Start a 12-week block. Keep training through the job-change stress — it is your pressure valve, not another task.',
      },
    },
    job: {
      goal: "Move into a role that pays fairly, builds valuable skills and fits the life I'm building — from a position of preparation, not desperation.",
      northStar: { label: 'Target-role applications sent', start: 0, current: 0, target: 60, unit: 'applications' },
      milestones: [
        { id: 'j1', title: 'CV, LinkedIn and portfolio: final cut', date: '2027-03-24', done: false },
        { id: 'j2', title: 'Target list: 25 companies + 10 dream roles', date: '2027-03-28', done: false },
        { id: 'j3', title: 'Skill sprint: one portfolio project or certification', date: '2027-04-30', done: false },
        { id: 'j4', title: '30 applications + 5 referral conversations', date: '2027-05-25', done: false },
        { id: 'j5', title: 'Interview loop ready: 6 mock interviews + story bank', date: '2027-07-25', done: false },
        { id: 'j6', title: 'Offer reviewed, signed; resignation handed in with grace', date: '2027-09-10', done: false },
        { id: 'j7', title: 'Start the new role (or lock a signed offer + start date)', date: '2027-12-01', done: false },
      ],
      plan: {
        foundation: 'Do not quit on impulse. Rewrite the CV and story while Mercury and Mars retrograde. Build the target list and one market-valued skill.',
        momentum: 'Apply in the prime windows (16 Apr–25 May especially). Use referrals. Track conversations. Interview before you feel ready.',
        birthday: 'Keep major launches out of eclipse season (2 Aug total solar eclipse; 17 Aug lunar eclipse) and the days around your birthday. Review interview feedback, sharpen the pitch, rest. Jupiter enters Virgo on 26 Jul: make the case concrete.',
        leap: 'Convert interviews into offers. Read every contract twice; negotiate in writing; resign with grace. Aim to sign 21 Aug–12 Sep or 14 Nov–12 Dec; protect the downside.',
      },
    },
  };

  T.STARTER_HABITS = [
    { id: 'save', pillar: 'wealth', label: 'Saved or invested first', sub: 'Pay the future before you pay the month.' },
    { id: 'track', pillar: 'wealth', label: 'Tracked every spend', sub: 'A three-minute money check-in.' },
    { id: 'train', pillar: 'health', label: '4 training sessions', sub: 'Strength + cardio; done counts.' },
    { id: 'sleep', pillar: 'health', label: '7+ hours × 5 nights', sub: 'Recovery is part of the programme.' },
    { id: 'skill', pillar: 'job', label: '2 deep career sessions', sub: 'Skill, portfolio or interview prep.' },
    { id: 'apply', pillar: 'job', label: '1 application or real conversation', sub: 'A referral chat counts.' },
  ];

  T.QUARTERS = [
    { id: 'q1', code: 'Q1', name: 'Foundation', dates: '1 Jan – 31 Mar', start: '2027-01-01', end: '2027-03-31', theme: 'Install the systems. Mars is retrograde until 1 Apr and Mercury until 3 Mar, so this quarter is for building, reviewing and preparing — not forcing.' },
    { id: 'q2', code: 'Q2', name: 'Momentum', dates: '1 Apr – 30 Jun', start: '2027-04-01', end: '2027-06-30', theme: 'The gate opens: Mars direct 1 Apr, Jupiter direct 13 Apr, then Mercury shadow returns 26 May. Apply, train, invest — then rework in June.' },
    { id: 'q3', code: 'Q3', name: 'The Reset Quarter', dates: '1 Jul – 30 Sep', start: '2027-07-01', end: '2027-09-30', theme: 'Mercury clears 5 Jul, eclipse season runs late Jul–mid Aug, and Saturn stations retrograde on 9 Aug. Review, celebrate, reset; then leap in the 21 Aug–12 Sep window.' },
    { id: 'q4', code: 'Q4', name: 'Leap & Land', dates: '1 Oct – 31 Dec', start: '2027-10-01', end: '2027-12-31', theme: 'Protect the offer. Mercury is retrograde 7–28 Oct: read contracts twice and negotiate in writing. Then sign in the 14 Nov–12 Dec window and finish the year strong.' },
  ];

  // Retrograde playbook. House view: a retrograde is a review season, not a curse.
  T.PLAYBOOK = {
    me: {
      name: 'Mercury', glyph: '☿', tagline: 'Papers, plans, tech, travel',
      good: 'Editing, revising, reconnecting, backing up, researching and finishing the half-done.',
      care: 'Final contracts, launches, big tech purchases and tight travel connections. Read twice; press send once.',
      tail: 'Retrograde is a lousy excuse and a good reminder to add a review step. Keep living; add buffers.',
    },
    ve: {
      name: 'Venus', glyph: '♀', tagline: 'Money, love, beauty, values',
      good: 'Nothing special to work around: move with normal due diligence.',
      care: 'Major luxury purchases, engagements or cosmetic procedures — not because Venus is retrograde in 2027, simply because they deserve thought.',
      tail: 'Venus is direct all year. The next retrograde is May–Jun 2028.',
    },
    ma: {
      name: 'Mars', glyph: '♂', tagline: 'Drive, energy, conflict, initiative',
      good: 'Reworking training form, strategy and stalled projects. Steady effort beats heroic pushes.',
      care: 'Forcing launches, pushing through exhaustion and elective procedures if avoidable. Keep training; lower the ego.',
      tail: 'Mars turns direct on 1 Apr in Leo. Energy returns gradually, not all at once.',
    },
    ju: {
      name: 'Jupiter', glyph: '♃', tagline: 'Growth, opportunity, belief, luck',
      good: 'Reviewing growth plans, study, finishing existing projects and reconnecting with mentors.',
      care: 'Assuming more is automatically better; overcommitting. Consolidate before you expand.',
      tail: 'Stations direct 13 Apr at 17°00′ Leo. Growth turns outward again in spring — pitch, apply and expand without overcommitting.',
    },
    sa: {
      name: 'Saturn', glyph: '♄', tagline: 'Structure, commitment, career, time',
      good: 'Reviewing structures, budgets, contracts and commitments. Finish what you already started.',
      care: 'Launching long-term structures without a stress test; ignoring fatigue or acting out of fear.',
      tail: 'Stations retrograde on 9 Aug at 23:36 IST and turns direct on 24 Dec. Treat its station days as review days, not launch days.',
    },
    ur: {
      name: 'Uranus', glyph: '♅', tagline: 'Systems, networks, sudden change',
      good: 'Reviewing tech, workflows and networks; running small experiments out of sight.',
      care: 'Impulsive pivots, dramatic exits and quitting on a spike of frustration. Do not burn bridges.',
      tail: 'Direct 8 Feb, then retrograde again from 15 Sep. Keep big decisions evidence-based.',
    },
    ne: {
      name: 'Neptune', glyph: '♆', tagline: 'Imagination, meaning, fog',
      good: 'Art, reflection, rest and clarifying the vision. Write things down instead of trusting the vibe.',
      care: 'Vague contracts, fuzzy assumptions and people who promise more than they specify.',
      tail: 'A slow background theme. Not a reason to pause your year.',
    },
    pl: {
      name: 'Pluto', glyph: '♇', tagline: 'Power, patterns, deep change',
      good: 'Inner work; auditing power patterns, shared money and what you are outgrowing.',
      care: 'Power struggles, obsessive control and making negotiations personal.',
      tail: 'Generational and slow. Keep it in the background except where a contract touches shared resources.',
    },
  };

  T.MERCURY_THEMES = [
    'Pisces → Aquarius · Money, boundaries and team systems. Redo the budget, insurance, subscriptions and workflows; get the dream out of your head and into a plan. Do not finalise a launch or a big purchase without a second pair of eyes.',
    'Cancer → Gemini · Career story and interviews. Rewrite the CV, tighten your stories, reconnect with people who knew your work. Excellent for editing and reconnecting; avoid signing the final offer or launching the portfolio in this window if you can shift it.',
    'Scorpio → Libra · Contracts, negotiation and shared money. Read the fine print on offers, bonuses, notice periods and investment fees. Renegotiate; do not sign on the first pass. If the offer is real, aim to close in the prime window after mid-November.',
  ];

  // Guidance used in the day briefing.
  T.RX_GUIDE = {
    me: { good: 'Editing, reviewing, renegotiating, backing up', care: 'Final contracts, launches, big tech buys, tight connections' },
    ve: { good: 'Revisiting money and relationship values; buying slowly', care: 'Major luxury purchases, engagements, cosmetic procedures' },
    ma: { good: 'Reworking form, strategy and stalled projects', care: 'Forcing launches, pushing through exhaustion, elective procedures' },
    ju: { good: 'Study, review growth plans, finish what is started', care: 'Overcommitting or assuming more is automatically better' },
    sa: { good: 'Review structures, budgets, commitments and contracts', care: 'New long-term structures without a stress test' },
    ur: { good: 'Review tech, systems and networks; experiment quietly', care: 'Impulsive pivots or dramatic exits' },
    ne: { good: 'Art, reflection, rest, clarifying the vision', care: 'Vague contracts or fuzzy assumptions' },
    pl: { good: 'Inner work; audit power patterns and shared resources', care: 'Power struggles and obsessive control' },
  };

  // Generic, sky-only month briefs for 2027 (no birthdate or career assumptions baked in).
  T.MONTH_THEMES = {
    '2027-01': { title: 'Foundation, not fireworks.', text: "Start quiet and build the baseline. Mars stations retrograde on 10 Jan and Mercury's shadow begins on 26 Jan. January rewards systems, not announcements." },
    '2027-02': { title: 'Slow the launch, sharpen the plan.', text: 'Mercury is retrograde 9 Feb–3 Mar and eclipses land on 6 Feb (annular solar) and 21 Feb (penumbral lunar). Use the month to rework plans, admin and paperwork. Keep 4–12 Feb light: no launches, no big purchases, no tight travel.' },
    '2027-03': { title: 'Review ends. Momentum begins.', text: 'Mercury turns direct on 3 Mar and clears its shadow on 23 Mar. Finish drafts, lock plans, and start acting in the prime window from 24 Mar.' },
    '2027-04': { title: 'The gate opens.', text: 'Mars turns direct on 1 Apr and Jupiter stations direct on 13 Apr. This is the month to apply, pitch, ask, start a strength block and automate investing. Prime windows: 4–10 Apr and 16 Apr–5 May.' },
    '2027-05': { title: 'Apply, train, ask.', text: 'The cleanest run of the spring: Mercury is direct and out of shadow until 26 May, with prime windows 1–5 May and 11–25 May. Send applications, hold referral conversations, finish an 8-week block. Slow outer-planet retrogrades are not a reason to pause.' },
    '2027-06': { title: 'Rework, do not launch.', text: 'Mercury is retrograde 10 Jun–5 Jul in Cancer and Gemini. Rewrite, rehearse, reconnect and back up your systems. Protect sleep; move final signings and launches out of this window if they can move.' },
    '2027-07': { title: 'Finish the story. Enter the portal.', text: 'Mercury turns direct on 5 Jul and clears its shadow on 19 Jul. Use the prime window 22–29 Jul to finish applications; Jupiter enters Virgo on 26 Jul and the Sun enters Leo on 23 Jul. Make room for your birthday reset late in the month.' },
    '2027-08': { title: 'The hinge.', text: 'A total solar eclipse in Leo on 2 Aug opens the month, Saturn stations retrograde on 9 Aug (23:36 IST), and a penumbral lunar eclipse follows on 17 Aug. Keep 1–11 Aug light for review and reset — not launches. Prime windows resume 21 Aug.' },
    '2027-09': { title: 'Leap, with receipts.', text: 'Mercury is direct and out of shadow until 17 Sep; the prime window 21 Aug–12 Sep is a clean stretch to convert conversations into signed deals. Uranus stations retrograde on 15 Sep: keep decisions evidence-based, not dramatic.' },
    '2027-10': { title: 'Negotiate, read twice.', text: 'Mercury is retrograde 7–28 Oct in Scorpio and Libra, right in the middle of offer and notice-period season. Read contracts twice, negotiate in writing, and use the retrograde to improve the deal rather than rush it. Pluto turns direct on 18 Oct.' },
    '2027-11': { title: 'Close the deal.', text: 'Mercury clears its shadow on 13 Nov, opening a 29-day prime window through 12 Dec. If an offer or start date is still open, this is the window to sign and lock it. Saturn and Neptune are still retrograde: keep terms concrete and put everything in writing.' },
    '2027-12': { title: 'Land the year.', text: 'Finish strong: Neptune turns direct on 15 Dec, Saturn turns direct on 24 Dec, and the last prime windows run 18–21 Dec and 27–31 Dec. Complete your blocks, do the money review, write the quarterly review and set next year\'s targets from evidence.' },
  };

  // Sun-sign flavour text used in the generic Birthday Portal.
  T.SIGN_TRAITS = {
    Aries: 'cardinal fire · initiative, courage, the first move',
    Taurus: 'fixed earth · steadiness, senses, building slowly',
    Gemini: 'mutable air · curiosity, words, variety',
    Cancer: 'cardinal water · care, memory, home',
    Leo: 'fixed fire · warmth, creativity, visible courage',
    Virgo: 'mutable earth · craft, precision, useful service',
    Libra: 'cardinal air · balance, relationship, fairness',
    Scorpio: 'fixed water · depth, intensity, transformation',
    Sagittarius: 'mutable fire · exploration, meaning, candour',
    Capricorn: 'cardinal earth · structure, ambition, time',
    Aquarius: 'fixed air · systems, independence, the future',
    Pisces: 'mutable water · imagination, empathy, dissolution',
  };

  T.MOON_PHASE_MEANING = {
    'New Moon': 'A blank page: set intentions and plant seeds quietly.',
    'Waxing Crescent': 'The first push: choose one direction and take small, visible steps.',
    'First Quarter': 'The crisis of action: decide and move, but choose the direction first.',
    'Waxing Gibbous': 'Refine and adjust: momentum is building — edit before you present.',
    'Full Moon': 'Illumination and completion: something comes to a head; see it clearly.',
    'Waning Gibbous': 'Share and integrate: distribute what you have learned and let it land.',
    'Last Quarter': 'Release: clear what has served its purpose and make room.',
    'Waning Crescent': 'Rest and compost: slow down, reflect and prepare for the next cycle.',
  };

  T.ASPECT_LABEL = { 0: 'conjunct', 120: 'trine', 180: 'opposite', 90: 'square' };
  T.ASPECT_TAG = { 0: 'CONJUNCTION', 120: 'TRINE', 180: 'OPPOSITION', 90: 'SQUARE' };

  T.TRANSIT_COPY = {
    ju: {
      conj: 'A visibility and opportunity window. Ask, apply, pitch and say yes to growth that fits your values.',
      trine: 'Study, mentors and expansion come more easily. Use this stretch to learn and widen your circle.',
      opp: 'Growth arrives through other people. Say yes selectively; don\'t overcommit to every open door.',
      square: 'Appetite for more, with a risk of overcommitting. Expand one thing at a time.',
    },
    sa: {
      conj: 'A serious commitment point. Choose the structure you actually want; drop what you are only tolerating.',
      trine: 'Structure feels supportive. Lock plans, budgets and routines while discipline comes more easily.',
      opp: 'Commitments and relationships ask for an honest audit. Renegotiate what feels one-sided.',
      square: 'Pressure to build discipline. Cut what is unsustainable and keep the load honest.',
    },
  };
})();
