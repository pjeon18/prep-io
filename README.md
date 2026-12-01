# Prep.io

Live sessions with recruiters and employees. Join a room, ask the host a
question, upvote the ones you want answered, follow companies, set reminders,
and save the jobs they pin.

This is a front-end prototype of a phone app. Everything is mocked: the
audience is simulated, and hosts are stock footage with made-up names
(credits in [`public/hosts/CREDITS.md`](public/hosts/CREDITS.md)).

**Docs:** [`docs/CONCEPT.md`](docs/CONCEPT.md) (decision log; the current
version is D22) · [`VALIDATION.md`](VALIDATION.md) ·
[`docs/revamp/`](docs/revamp/) (the V7 audit, references and before/after)

## Run

```bash
npm install
npm run dev
npm run build
```

Open the dev URL. Beside the phone, **Watch** plays the tour (a finger drives
the real app through the whole loop) and **Try** lets you use it, with a list
of screens to jump to. Add `?tour` to the URL to start the tour straight away,
including on a phone.

## Try it

1. Get started: pick fields, follow a few companies, turn on notifications.
2. Tap the first live card to join Hannah Novak's room.
3. Open Questions, ask something, upvote another question, and watch the host
   pick yours up.
4. Open Schedule and set a reminder.
5. Tap the round button to go live as a host, answer the top question, and end.

## Launch film

The film in `/launch/` is still the V6 one; see `CLAUDE.md`.
