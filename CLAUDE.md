# CLAUDE.md — Prep

> **This document is a guide, not a lock.** When a decision here is superseded,
> edit this file as part of the change and say what changed. The product
> principles are the exception: raise a change rather than making it alone.

Prep (formerly Prep.io; the repo, folder and URL keep `prep-io`) is a
**high-fidelity front-end prototype** of a live video platform
where **recruiters and employees host live sessions** and **people applying to
jobs** watch, chat, and ask questions. Everything is mocked. The current version
is V7 (CONCEPT D22, 2026-11-30): V5's product (D20) rebuilt as a phone app to
the Pick Up standard, with real people on video and a self-playing tour.

## Paul's standing direction for this project (D20)

- Clean, corporate, **happy**. Model it on LinkedIn, with Instagram/Duolingo
  friendliness. **Never a dark theme** (the live room's camera is full-bleed
  video, which is content, not a theme).
- The bar is Pick Up (`../pickup/prototype`) and Harvard Pathways: a real
  phone app, grey canvas, white cards, one accent. No cream.
- No AI tells: no slogans or punchy one-liners, no monospace small-caps labels,
  no "·"-joined metadata strings, no gimmick mechanics (the old "hot seat" is
  banned). Use plain sentence-case product language.
- Video/film: one thing in focus per shot, slow when it should be, no pop-ups.

## Docs

`docs/CONCEPT.md` is the decision log (D1–D24). D19, the dark "On Air" version,
was rejected; D20 set the product and D22 the current look. The V7 audit,
Mobbin references and before/after shots are in `docs/revamp/`. `docs/PREP_PRD.md` predates both, so D20 wins on
scope and look.

## Positioning (Paul, D24)

For people looking for jobs: connect directly with a professional in real time
for recruiting advice and feedback. For professionals: build a professional
following and brand. Paul writes the marketing copy; don't draft taglines.

## Principles (short form)

1. **Honest liveness.** Every viewer count, chat line, question, and vote comes
   from `lib/sim.ts`. Never hardcode a live number.
2. **Verified means verified.** A green badge for verified hosts; unverified hosts
   get a plain note ("hasn't verified their employer yet").
3. **No feed, no ranking of people.** Home is finite; companies are alphabetical.
4. **No DMs.** Public chat and Q&A only.
5. Nothing is for sale in the prototype.

## Architecture

React 18 + TS + Vite + Tailwind (utilities only) + Zustand + Framer Motion.
Font: Figtree. No router: the app is a phone.

- `App.tsx`: the grey stage, the device (an iPhone 16 Pro frame: metal band,
  side buttons, bezel, Dynamic Island, home indicator; CONCEPT D23), the three tabs (Live, Schedule,
  Companies) side by side with a floating pill tab bar and a round Go live
  button, and pushed screens as layers. A card can pass its rect so the next
  screen grows out of it (clip-path inset); everything else slides in.
- `store/nav.ts`: the in-phone stack (`push`, `pop`, `swap`, `reset`,
  `say` for toasts, `rectOf`). `window.prepNav` in dev.
- `store/useStore.ts`: the data store. Persists name, role (seeker / pro),
  pro (company, title, work email, verified), resume, myFollowers, mySessions,
  onboarded, fields, reminders, savedRoles, following (key `prep-io-v7`).
  `window.prepStore` in dev.
- `lib/sim.ts`: viewer counts, the room engine (captions, chat, questions,
  upvotes, the host taking the top question), and the Go-live engine.
- `data/seed.ts`: 8 companies, 14 hosts (one unverified), 7 live, 8 scheduled,
  6 recorded sessions.
- `ui/kit.tsx`: `Press` (the one home for tap physics), `PressCard` (a card
  that holds its own buttons), `Face`, `HostMedia` (video for live hosts,
  still otherwise), `Live`, `Watching`, `Roll`, `FollowPill`, `RemindButton`,
  `BellToggle`, `Sheet`, `Chips`, `StatusBar`, `Back`, `Toast`, motion presets.
- `screens/`: `Onboarding` (welcome, then two doors: job seeker = fields,
  follow, notify; professional = profile, verify; `gate` when a job seeker
  taps Go live), `Channel` (a host's followers and past sessions), `Home`, `Room` (+ questions
  and roles sheets), `Session` (upcoming / recording), `Host`, `Companies` +
  `Company`, `Schedule`, `GoLive` (camera setup, 3-2-1, console, summary),
  `You`, `Search`.
- `tour/`: `tour.ts` (the Watch script: a finger taps real elements found by
  `data-tour`, types into real fields; `stage()` puts the app in a known
  state), `Finger.tsx`, `DemoPanel.tsx` (Watch / Try / jump list).
- `ui/Resume.tsx`: the resume thumbnail and the page shown while a host reviews it.
- `ui/AppIcon.tsx`: the coffee-mug app icon (also `public/favicon.svg`).
- `public/logos/`: real company marks used by `Logo` in `ui/kit.tsx`; sources in `CREDITS.md`.
- `public/hosts/`: the host footage. See `CREDITS.md` there.

Tokens live in `styles/app.css`: canvas `#f6f6f7`, card `#fff`, ink
`#111112`, ink-2 `#52525b`, ink-3 `#8a8a93`, line `#ececef`, forest `#0f5c3b`
(actions, selection, verified), live `#e5484d` (LIVE only). Motion follows
Pick Up: press .96, arrivals rise 12px on the pop ease, springs for nav and
sheets, digits roll.

## Launch film

Not rebuilt for V7. `launch/film.tsx` (V6) still imports its old components
from `launch/v6/`. A V7 film should reuse the tour's finger and steps.

`launch/film.tsx` (V6) is a 32s, 1920×1080 composition in which every frame is a pure
function of `t`. Preview it at `/launch/` (`?t=12` to jump). Render with the dev
server running: `node launch/render.mjs http://localhost:<port> 60`, which writes
`launch/prep-io-launch.mp4`. It uses `launch/shots/home-v6.png` (a 2× capture of
the real home page, featured room = Rebecca Stein's Goldman session). The
room scene is that same session so the dive lands on the same person.
Recapture after home changes and keep the two in sync.

## Commands

`npm install` · `npm run dev` (`?tour` starts Watch mode; the panel beside the
phone has the demo controls) · `npm run build`

## Gotchas

- `postcss.config.js` and `tailwind.config.js` use absolute paths. The preview
  harness can start Vite from the parent folder, and relative Tailwind paths
  then produce an unstyled page. PostCSS config is cached per server process, so
  restart the server after editing either file.
- The Claude browser pane runs occluded. Take screenshots with headless
  Playwright (`../iso-prototype/node_modules/playwright`). In dev,
  `window.prepTour.stage([...routes], opts)` lands on any screen.
- A room's cleanup only stops the sim if that room is still the one running;
  a new room can mount before the old one finishes animating out.
- Tour targets are `data-tour` attributes. Rename one and the tour stops with
  "The tour lost its place"; run it headless after UI changes.
- Always give `useEffect` a braced body. Newer Chrome returns a promise from
  `scrollTo` and friends, and an expression body hands it to React as the
  cleanup, which crashes the app on start (fixed 2026-12-01, 8ec714d).
  `index.html` shows any startup error on screen with the stack.
- Don't run the film render in parallel with other headless tests; it
  crashed once from contention.
