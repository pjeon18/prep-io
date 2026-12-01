# Prep.io V7 revamp plan (draft for Paul, 2026-11-30)

Paul's brief: Prep.io is old, looks AI-made, and doesn't match Pick Up or
Harvard Pathways. Take inspiration from Mobbin. This is a craft and UX
revamp. The product (D20: live rooms, Q&A with upvotes, follow, remind,
apply, go live) stays unless Paul says otherwise.

Visual board with before shots and references: `docs/revamp/plan.html`.

## 1. Audit: why V6 reads as dated and AI-made

| # | What | Why it reads that way | Pick Up / Pathways do instead |
|---|---|---|---|
| A1 | It is a responsive website: LinkedIn-style top nav, 1280px column, phone view is the same page squeezed. | Reads as a landing-page template, not a product. | Both are phone apps inside a device on a grey stage, with a demo panel beside (Pick Up). |
| A2 | Faceless flat "corporate" busts in pastel rooms for every host and viewer. | The single biggest AI/stock tell. Every live card looks the same. Nobody is actually there. | Pick Up uses no fake people (initials, map, data). Pathways uses real photographs. |
| A3 | Warm cream page `#fbfaf6`. | Paul rejected cream as AI-looking on 2026-10-05. | Pick Up: canvas `#F6F6F7`, white cards, ink `#111112`. |
| A4 | Hierarchy is only type size: big headline, grey sentence, green pill, repeated on every page. Companies page header is a pastel gradient band with a letter tile. | Template rhythm. The pages feel empty rather than calm (home has a 1,000px blank band). | Pick Up: one coloured hero per screen (Cobalt flare), quiet white cards below, big number over small total. |
| A5 | Live room puts the video in a rounded card with a dark caption pill, questions in a side column, Ask in a textarea. | Webinar layout. Nothing about it says "live". | Real live apps go full-bleed: host strip on top, chat fading over the bottom, one input pill. |
| A6 | Upcoming page: blurred picture, a "Starts in" card with mid-roll digits. | Placeholder look. The one action (Remind me) sits in a floating box. | Partiful / X Spaces: date first, host, one big Remind button, add to calendar. |
| A7 | Go live: big grey placeholder title, two choice cards, checkbox list, illustration preview. | Form, not a camera. | Yubo / Azar: the camera is the screen; title typed on top; one Go live button. |
| A8 | No onboarding, no profile for a host, no host summary worth looking at. | Missing the screens that make it feel like an app someone uses. | Pick Up has onboarding, setup, live, arrived. |
| A9 | No watch mode. | Paul's three-deliverable rule (watch, try, film). | Pick Up: "Skip to the next moment", jump list, lock-the-phone. |

What works and should stay: the sim (honest counts, Q&A loop, host takes
the top question), plain sentence-case copy, red only for LIVE, the
verified badge, forest green (Paul liked it), the 3-2-1 go-live countdown,
rolling counts.

## 2. Mobbin references, by screen (mechanism, not palette)

- **Live room:** Substack Live, Whatnot, Twitch, Weverse. Full-bleed video;
  host avatar + name + one Follow pill at the top left, LIVE + count + close
  at the top right; chat lines fade upward over the bottom third; a single
  "Ask a question" pill plus one or two round buttons along the bottom.
  Weverse shows the light alternative: video on top, white conversation below.
- **Questions:** Particle News Q&A sheet. A sheet with a grabber over the
  video; each question is bold, "Asked by" + avatar under it, an upvote chip
  on the right that fills when you vote; the input floats at the bottom.
- **Raise hand (if Paul brings it back):** Clubhouse. A banner confirms
  "You raised your hand"; the hand button sits apart from chat.
- **Home:** Fanatics Live (one large live hero with a single "Watch live"
  button), YouTube Live (Live now list with count under the title),
  Behance Live (schedule row first, then sections). Finite sections, no feed.
- **Upcoming session:** Partiful (date and time as the headline, "Reminder
  set" state, hosts as a row of faces), X Spaces (reminder sheet: Set
  reminder, Add to calendar, Share).
- **Host and company profile:** Twitch (banner, avatar, Follow + bell, tabs
  Home/Videos/Schedule), TradingView (plain stats row, Following/Message).
  We keep "no DMs", so only Follow + notifications.
- **Go live:** Yubo (the camera fills the screen, "Add a title" typed at the
  top, one Go live button), Azar (cover + title card).
- **Host summary:** Azar (big numbers in a grid: duration, viewers, new
  followers), Shopee "Live ended". Light version, no gamified tiers.
- **Onboarding:** Glassdoor (one question per screen, a progress bar, a
  grid of fields, button disabled until a choice), Coursera Career (role
  chips grouped by field).

## 3. Proposed system

- **Form:** a phone app (390×844) in a device on a grey stage at desktop,
  full screen at phone width. Beside the phone: a panel with Watch / Try,
  "Skip to the next moment", and a jump list (Pick Up's demo panel).
- **Colour:** white cards on `#F6F6F7`, ink `#111112`, greys `#52525B` /
  `#8A8A93`, hairline `#ECECEF`. Forest green `#0F5C3B` stays the one accent
  (primary buttons, selection, verified), used as a deep "forest flare" on
  the one hero per screen, the way Pick Up uses Cobalt. Red `#E5484D` only for
  LIVE. Mint goes.
- **Type:** Geist (same as Pick Up) or keep Figtree. Title 34/600, big
  numbers 64–76, body 16–17, nothing smaller than 13 for meta.
- **Surfaces:** cards radius 24 with Pick Up's soft shadow, pill buttons 56px,
  floating pill tab bar with a separate round Go live button.
- **People:** real faces (see decision D-B).
- **Motion:** Pick Up's grammar: press .96, arrive rise 12px on the pop ease,
  card-to-screen grow, sheets on a spring, digits roll. Live dot breathes. No
  loops otherwise. Reduced motion turns it off.

## 4. Screen list

1. Welcome + onboarding (3 steps: fields, companies to follow, notifications)
2. Live (home): live hero, Starting soon timeline, Live now list, Recordings
3. Live room: full-bleed video, top strip, caption line, chat over video,
   bottom bar (Ask pill, Questions with count, Follow)
4. Questions sheet: Answering now pinned, Top / New, upvote chips, your
   question highlighted, Answered
5. Upcoming session: date headline, host, Remind me, Add to calendar, countdown
6. Recording: video, questions as chapters, open roles
7. Host profile (new): face, verified line, Follow + bell, Upcoming / Recordings
8. Schedule: week strip (Pick Up's) and a timeline of the day
9. Companies (A to Z list) and Company (Sessions / Jobs / People)
10. Go live: camera screen with title typed on it, Recruiter / In the job,
    roles to pin, Go live, 3-2-1
11. Host console: same room from the host side, question queue to pick from
12. Live ended summary
13. Search sheet

Tour: one script drives the real store (Pick Up / ISO pattern) through
onboarding → home → join a room → ask → upvote → answered → follow →
remind → go live → summary, with a visible finger and one caption per step.
Try mode: nothing auto-plays. Film: later, reusing the tour.

## 5. Decisions for Paul

- **D-A Form.** Phone app in a device frame (recommended) vs keep the
  responsive website and restyle it.
- **D-B People.** Real people on video (recommended: short muted talking-head
  loops from Pexels, free licence, about 10–20 MB total; needs your OK to
  download) vs real still photos vs keep illustrations, redrawn. Caveat:
  real faces next to real company names (Goldman, Stripe) make the fake
  recruiters look like real employees. Fictional companies avoid that; your call.
- **D-C Accent.** Keep forest green (recommended) vs a new colour.
- **D-D Scope.** Keep D20's product (Q&A, no money) vs bring back raise hand
  and paid breakouts / tips, which the portfolio framing mentions but the
  current prototype removed.
- **D-E Copy.** The app needs no marketing copy. If the welcome screen gets a
  line under the logo, it's yours to write; until then it shows only the logo
  and the buttons.
