# Build Year — The 2027 Build Tracker

A **customisable, birthday-anchored** operating system for **2027**: three builds, your own rules, one year — with an optional astrological layer (retrogrades, stations, eclipses, moon phases, void-of-course Moon) calculated for 2027 and shown in **IST**.

> **Set your birth date. Make it yours.** This is the generic edition of the tracker: you enter your own date of birth (any day, month or year), choose whether to start from the 27-rule starter template or from a blank page, and edit every rule, build, milestone, weekly rep, phase name and season plan.

It is a standalone static site — no build step, no server, no dependencies. Works straight from `file://`.

![Command view](docs/preview-command.png)

## A separate tracker

This is a **new, independent repository** — the personalised `build-tracker-2027` (fixed to a 9 August birthday) is left exactly as it was. Same design language, same astro engine, but everything here follows **your** birth date and **your** edits.

## What's inside

| View | What it does |
| --- | --- |
| **Setup** (first run) | Enter your name (optional), date of birth (required), currency prefix, number format, and pick **Use the starter template** or **Start blank**. Shows a live preview of your 2027 birthday and Sun sign as you pick. |
| **01 Command** | Countdown to 2027 / through the year, Rule of the Day from your own list, today's sky briefing (if the astro layer is on), weekly reps, build progress, next up and your birthday banner. |
| **02 The Code** | Your rules. Mark each as *not yet / working / living*, attach a field note, mark one rule as **lived today**. Filter by status; add up to 60 rules in Customise. |
| **03 Three Builds** | Each build has a label, headline, accent colour, definition of done, a north-star metric with live progress and unit, editable milestones (add, tick, retitle, redate, delete) and a season plan keyed to your phases. |
| **04 Year Map** | A 2027 calendar with moon phase, moon sign, retrograde dots, eclipse flags, stations and your own dates on each day. Click any day for its full briefing: day tone, sky chips, retrograde stack, guidance, void-of-course Moon, rule of the day, and your plan with a form to add events. Monthly brief and intention per month. |
| **05 Cosmos** | The astro desk: Mercury's three retrograde cycles with shadow dates, a full-year retrograde Gantt chart (8 planets, your birthday line, eclipse ticks), the five eclipses, the one-page version, the **Birthday Portal** for your own Sun sign and birthday, the retrograde playbook, mid-month planetary positions and a filterable sky log. |
| **06 Review** | Year in numbers (self-calculating), four quarterly debriefs, a letter to your future self, and backup / import / print / reset. |
| **07 Customise** | One place for everything: profile and birth date, the astro on/off switch, phase names and one-line intentions, rules editor (add, edit, reorder, delete), builds editor (labels, headlines, accents, goal, unit, season plans), weekly-reps editor (add, edit, reassign to a build, delete), and template controls. |

It also works as a **phone app**: below 1080px the sidebar becomes a sticky top bar with scrollable tabs.

<p>
  <img src="docs/preview-calendar.png" alt="Year Map: 2027 calendar with the day panel" width="49%">
  <img src="docs/preview-birthday.png" alt="Cosmos: eclipses and the Birthday Portal" width="49%">
</p>
<p>
  <img src="docs/preview-setup.png" alt="First-run setup" width="49%">
  <img src="docs/preview-customise.png" alt="Customise view" width="49%">
</p>

## Open it

- **Double-click `index.html`**, or
- **Live (GitHub Pages):** <https://sambit-biomedeng.github.io/build-tracker-2027-custom/> once Pages is enabled, or
- Serve the folder locally: `python3 -m http.server 8000` and visit `http://localhost:8000`.

Everything is bundled: the fonts (Instrument Serif, Manrope, JetBrains Mono — latin subset, SIL Open Font License) are embedded in `assets/fonts/fonts.css`, so it looks right offline with no Google Fonts request.

## How your birth date shapes the year

Everything is derived from your date of birth and the 2027 calendar — change it any time in **Customise → Profile & birthday** and the whole tracker recalculates.

- **Your birthday in 2027:** your day/month carried into 2027. A **29 February** birthday is marked on **28 February** in 2027 (2027 is not a leap year).
- **Age:** you turn `2027 − birth year` on your birthday. Before your birthday the tracker says you are one younger; after it, it says your new age. Daily panels show your age on that date.
- **Birthday-anchored phases** (1 to 4 phases depending on where your birthday falls):
  - **Birthday Reset** = the **18 days ending on your birthday** — the 17 days before it plus the day itself (clamped to start on 1 January if it would begin in the previous year).
  - **Foundation** = 1 January → 31 March, when there is room before the birthday reset; otherwise 1 January → the day before the reset starts. (If the reset starts on 1 January, there is no foundation phase.)
  - **Momentum** = 1 April → the day before the reset starts, included only when that gives at least 14 days (reset starts on or after 15 April).
  - **Leap & Land** = the day after your birthday → 31 December (omitted when your birthday is 31 December).
  - Phase **names** and **one-line intentions** are editable in Customise; the **date ranges** always follow your birthday.
  - Worked examples: **14 March** → Foundation 1 Jan–24 Feb · Birthday Reset 25 Feb–14 Mar · Leap & Land 15 Mar–31 Dec. **9 August** → Foundation 1 Jan–31 Mar · Momentum 1 Apr–22 Jul · Birthday Reset 23 Jul–9 Aug · Leap & Land 10 Aug–31 Dec. **31 December** → Foundation 1 Jan–31 Mar · Momentum 1 Apr–13 Dec · Birthday Reset 14 Dec–31 Dec (no final phase). **1 January** → Birthday Reset 1 Jan · Leap & Land 2 Jan–31 Dec. **18 January** → Birthday Reset 1 Jan–18 Jan · Leap & Land 19 Jan–31 Dec.
- **Sun sign and degree:** on your 2027 birthday the app reads the Sun (and Moon phase/sign) from the 2027 ephemeris at 12:00 IST and uses that in the sidebar, hero, day panel and Birthday Portal. Dates outside the ephemeris window fall back to a standard Sun-sign lookup without a degree.
- **Birthday Portal transits:** it finds the closest eclipse(s) to your birthday, the nearest planetary station with its distance in days, eclipses on your Sun-sign axis, and any **Jupiter or Saturn** conjunction / trine / opposition / square to your birthday Sun within **1.5°** during 2027 (from the daily positions). If there is no close outer-planet contact, it says so plainly.

> You can switch the **astrological layer off** in Customise (or in the setup step). The countdown, ages, phases, rules, builds, milestones, weekly reps, calendar dates, reviews and letter all keep working — you get a plain, secular 2027 planner.

## Make it yours

| What | Where | Limits / notes |
| --- | --- | --- |
| Name, birth date, currency prefix, number format, astro layer | **Customise → Profile & birthday** | Date must be 1900–2027. Currency is the prefix for the Wealth metric and the money format uses the chosen locale. |
| Rule wording, note, order | **Customise → The Code** | 1–60 rules. Each rule has a text (180 chars) and note (300 chars). Add from the form; reorder with ↑ ↓; delete with confirmation. |
| Rule status and field note | **The Code** | Status *not yet / working / living* and a private field note per rule. |
| Rule lived today | **Command**, **The Code** or any day panel | One tick per calendar day. |
| Phase names and intentions | **Customise → Year phases** | The dates stay birthday-anchored. |
| Build labels, short labels, headlines, accent colours, goals | **Customise → Three builds** | The three build keys (`wealth`, `health`, `job`) stay fixed so plans, habits, events and colours stay linked. |
| North-star metric name, start, current, target, unit | **Three Builds** (and name/unit in Customise) | Progress is `(current − start) / (target − start)`, clamped 0–100%. Wealth uses your currency prefix instead of a unit. |
| Season plans per build | **Customise → Three builds** | One text field per current phase; displayed in **Three Builds**. |
| Milestones | **Three Builds** | Add, tick done, edit title, change target date, delete. |
| Weekly reps | **Customise → Weekly reps** | 0–12 habits; each has a label, short note and a build. Tick them weekly on **Command**. |
| Calendar events and monthly intentions | **Year Map** day panel and month brief | Events have a title and a category (a build or Personal). |
| Quarterly reviews and year letter | **Review** | Auto-saved as you type. |
| Starter template / blank start | **Setup**, or **Customise → Template & data** | *Load starter template* replaces rules, builds, weekly reps, season plans, phase names and ticked habits; your profile, calendar dates, reviews and letter stay. *Clear rules, builds & reps* blanks content but keeps your profile and records. |

### The starter template

The starter is an **editable example**, not a prescription:

- **27 example rules** — one-line operating principles with short practice notes (editable, reorderable, removable; the tracker calls them "The 27 Rules" only while there are exactly 27).
- **Three starter builds** — Wealth (north star: net worth, target ₹10,00,000), Health (strength sessions per week, target 4), Job Switch (target-role applications sent, target 60) — each with example milestones and season plans.
- **Six weekly reps** — save/invest first, track every spend, four training sessions, 7+ hours × 5 nights, two career sessions, one application or real conversation.
- Starting **blank** gives you only your profile, phases and the calendar; add your own rules, builds, milestones and weekly reps whenever you like.

## Your data stays on your device

- Everything is saved in `localStorage` under the key **`build-year-2027-v1`**. Nothing is sent anywhere; there is no analytics and no backend.
- Clearing site data, using another browser, or opening the file on another computer will **not** carry your data across.
- Use **Review → Export backup (JSON)** to download `build-year-2027-backup-YYYY-MM-DD.json`, and **Import backup** to restore it. Import replaces what is currently in the tracker.
- **Reset everything** clears your profile and content after a confirmation and returns you to the setup screen. Export a backup first.
- Unknown or malformed backups are rejected with a message; imports are normalised and bounded (60 rules, 12 weekly reps, valid dates only).

## The astrology, honestly

This is a **reflective planning heuristic**, not a prediction or a command. *Necessary care never waits for a retrograde.* Astrology here is a calendar of attention — when to push, when to double-check, when to buffer — never an excuse to delay your life or skip a deadline.

- **Facts:** positions are calculated with the **Swiss Ephemeris** (`pyswisseph`), **geocentric**, **tropical** zodiac, for **Asia/Kolkata (IST, UTC+05:30)**, and cover **2027** (the daily table also covers Dec 2026–mid Jan 2028 so the pre-flight and wrap-up states can show the sky). Stations, direct stations, sign ingresses, lunations, eclipses (type, sign, degree), retrograde cycles, Mercury pre/post shadow windows and void-of-course Moon windows are all computed in `scripts/build_astro_data.py` → `astro-data.js`.
- **Day tone:** a day is **Review & buffer** if Mercury is retrograde, a key planet (Mercury, Venus, Mars, Jupiter, Saturn) stations within ±2 days, or an eclipse falls within ±3 days. It is **Proceed with checks** if Mercury is in its shadow, Mars or Venus is retrograde, or an outer planet stations within ±2 days. Otherwise it is a **Clear window**. (Slow outer-planet retrogrades are background weather, not a red flag.)
- **Prime windows** (for high-stakes, hard-to-reverse moves) are runs of at least two consecutive days when Mercury is direct and out of shadow, no eclipse is within 3 days and no planet stations within 2 days. A prime window can still overlap Mars retrograde, so read the day's briefing — the calendar shows both.
- **Birthday reading:** only your birth date is known (no birth time or city), so the Birthday Portal is a **Sun-sign reading**, not a full natal chart. It reads the Sun's sign and degree on your 2027 birthday from the ephemeris, plus the Moon phase/sign and the 2027 transits described above. House placements are not used.
- **Sky facts for 2027 (IST):**
  - Mercury retrograde: **9 Feb–3 Mar**, **10 Jun–5 Jul**, **7 Oct–28 Oct** (shadows: 26 Jan–13 Mar, 26 May–19 Jul, 24 Sep–13 Nov).
  - Mars retrograde **10 Jan–1 Apr**; Venus direct all year.
  - Jupiter retrogrades until **13 Apr** (direct at 17°00′ Leo); Saturn stations retrograde **9 Aug** at 23:36 in Aries 27°53′ and turns direct **24 Dec**.
  - Eclipses: **6 Feb** (annular solar, Aquarius), **21 Feb** (penumbral lunar), **18 Jul** (penumbral lunar), **2 Aug** (total solar, Leo 9°55′), **17 Aug** (penumbral lunar).

## Regenerating the astro data

`astro-data.js` is generated — don't hand-edit it.

```bash
python3 -m pip install pyswisseph
# download sepl_18.se1, semo_18.se1, seas_18.se1 from the Swiss Ephemeris into ./ephe
python3 scripts/build_astro_data.py --ephe ./ephe --out astro-data.js
```

The generator is deterministic for the same ephemeris files and covers the 2027 calendar year. Sources for cross-checking: [Cafe Astrology — Astrology of 2027](https://cafeastrology.com/astrology-of-2027.html) and [NASA Eclipse: Five Millennium Catalog — 2027](https://eclipse.gsfc.nasa.gov/OH/OH2027.html).

## Project structure

```
index.html                  App shell (sidebar, mobile bar, main view)
styles.css                  Design system + all views + setup/customise + responsive + print
astro-data.js               Generated 2027 sky data (window.ASTRO) — no personal data
assets/fonts/fonts.css      Self-hosted, base64-embedded fonts (offline)
js/
  content.js                Starter template: example rules, builds, habits, plans, sky copy
  core.js                   Editable state + profile/birthday derivation, phases, day tone, helpers
  components.js             Icons, moon SVG, chips, bars, sidebar birthday card
  views-dashboard.js        Command · The Code · Three Builds
  views-calendar.js         Year Map calendar, month brief, day panel
  views-cosmos.js           Cosmos desk, Gantt, eclipses, Birthday Portal, playbook, log
  views-review.js           Year in numbers, quarterly reviews, letter, backup card
  views-customise.js        First-run setup + the Customise view
  app.js                    Routing, events, persistence, export / import / reset
scripts/build_astro_data.py Swiss Ephemeris generator (sky data only)
docs/                       Preview screenshots used in this README
```

No frameworks, no bundler, no tracking. Plain scripts so it works straight from `file://`.

## Notes

- Dates are day-first (`9 Aug 2027`); times are 24-hour IST.
- The tracker is built around the 2027 calendar year. "Today" outside 2027 (for example in Dec 2026) shows a countdown / wrap-up state, and the Year Map's "Today" button falls back to 1 Jan or 31 Dec with a note.
- `T.STORAGE_KEY` is `build-year-2027-v1`; backups are named `build-year-2027-backup-YYYY-MM-DD.json`.
- Fonts are self-hosted subsets of Instrument Serif, Manrope and JetBrains Mono (SIL OFL). Swiss Ephemeris is used under its dual license (AGPL / commercial).
