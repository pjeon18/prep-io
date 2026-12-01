# VALIDATION.md — Prep.io V7 (D22)

Checked 2026-12-01 with headless Chromium (Playwright) against the dev
server at 1440×900 (1×) and 390×844 (3×). `npx tsc -b --force` is clean and
`npm run build` passes. No console errors or warnings on any screen or during
the tour, at either size. Before and after captures are in `docs/revamp/`.

- **Screens render as intended at both sizes:** welcome, onboarding (fields,
  companies, notifications), Live (home), live room, questions sheet, the
  answering moment, upcoming session, recording, host page, Companies,
  company page, Schedule, Go live setup, 3-2-1, host console, end summary,
  You, search.
- **Desktop vs phone:** at 1440 the app sits in a device beside the demo
  panel; at 390 it fills the screen, the panel is hidden, and Watch captions
  show over the app. The page never scrolls sideways (the app scrolls inside
  its own layers).
- **Tour (Watch):** all 17 steps complete in about 100 s at both sizes, from
  a clean state: onboarding, join a room, ask, upvote, the host answers your
  question, follow, leave, schedule, set a reminder, go live, answer the top
  question, end, summary. Every tap is a real click on a `data-tour` element;
  typing goes into the real fields. Try mode plays nothing; the jump list
  lands on each screen.
- **Q&A loop:** asking adds your question with 1 vote, marked as yours; you
  can't upvote your own. Upvoting turns the chip green and adds a vote. The
  host takes the top question (or yours, from the demo panel); it pins above
  the captions under "<host> is answering", the caption reads it aloud, and
  it moves to Answered.
- **Honest liveness:** viewer counts, chat, questions and votes come only
  from `lib/sim.ts`. The Go-live audience starts from 0. Room state isn't
  persisted. Switching from one room straight to another keeps the new
  room's state (the old room's cleanup no longer stops the new one).
- **Verified vs unverified:** the green badge shows wherever a verified host
  appears; Rui Tanaka's page shows "hasn't verified their employer yet".
- **No feed, no ranking:** Home is finite (four live cards, starting soon,
  the rest of live, recordings); companies are A to Z.
- **Motion:** tabs and chips slide on springs, cards press to .96, live cards
  grow into the room, sheets drag to close, counts roll. Reduced motion turns
  off CSS animation, and Framer's `MotionConfig reducedMotion="user"` drops
  movement from springs.

2026-12-01 follow-up: Paul hit a crash on start in Chrome 157 ("n is not a
function"). Cause: an effect returned `scrollTo`'s promise. Reproduced by
making scroll methods return a promise in headless Chromium; after the fix
the live site and the full tour run clean under that patch. A startup error
now shows on screen instead of a blank page.

2026-12-01, two audiences (D24): the 21-step tour runs clean at 1440 and 390
(about 113 s): job-seeker onboarding, a question with the resume attached and
reviewed on screen, the Go live gate, professional profile and work-email
verification, going live with followers counting up, the follower-led summary,
and the channel. Real company logos render on every company surface; Go live
shows your own camera, not a host's. Followers, like every live number, come
from `lib/sim.ts`; a new professional starts at zero.

Not verified: physical devices, Safari and Firefox, and the deployed build
(not pushed). The launch film is still V6.
