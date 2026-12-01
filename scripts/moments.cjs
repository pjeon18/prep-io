// Records short phone clips and stills of the real prototype for the portfolio case study.
// Usage (dev server running):  node scripts/moments.cjs <url> <outDir> [only]
// → <moment>.mp4 + <moment>.webp (poster), plus stills/<name>.webp. Screen only, 390x844 at 2x.
// Every moment drives the real app through window.prepTour (dev only) and real data-tour elements.
const path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process')
const { chromium } = require(path.resolve(__dirname, '../../iso-prototype/node_modules/playwright'))
const URL_ = process.argv[2] || 'http://localhost:5699/'
const OUT = process.argv[3] || path.join(__dirname, '../moments'); fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true })
const ONLY = process.argv[4]
const sleep = ms => new Promise(r => setTimeout(r, ms))

async function rec(p, name, run) {
  const cdp = await p.context().newCDPSession(p), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prep-moment-')), frames = []
  cdp.on('Page.screencastFrame', f => {
    const file = path.join(dir, `f${String(frames.length).padStart(6, '0')}.jpg`)
    fs.writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ file, t: f.metadata.timestamp })
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
  })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 })
  await sleep(300); await run()
  await cdp.send('Page.stopScreencast'); await sleep(200); await cdp.detach()
  const list = frames.map((f, i) => `file '${f.file}'\nduration ${(((frames[i + 1] || f).t - f.t) || 1 / 30).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`
  fs.writeFileSync(path.join(dir, 'list.txt'), list)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'),
    '-vf', 'fps=30,scale=520:1126:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(OUT, name + '.mp4')])
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-sseof', '-0.4', '-i', path.join(OUT, name + '.mp4'), '-frames:v', '1', path.join(dir, 'poster.png')])
  execFileSync('cwebp', ['-quiet', '-q', '82', path.join(dir, 'poster.png'), '-o', path.join(OUT, name + '.webp')])
  fs.rmSync(dir, { recursive: true, force: true })
  console.log(name, frames.length, 'frames')
}

;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  const errs = []; p.on('pageerror', e => errs.push(e.message))
  await p.goto(URL_); await p.waitForFunction(() => window.prepTour, null, { timeout: 20000 }); await sleep(1200)
  const sel = s => `.screen ${s.startsWith('[') || s.startsWith('.') ? s : `[data-tour="${s}"]`}`
  const find = (s, ms = 15000) => p.waitForFunction(q => { const e = document.querySelector(q); return e && e.getBoundingClientRect().width > 0 }, sel(s), { timeout: ms })
  const tap = async (s, after = 700) => { await find(s); await p.evaluate(q => { const e = document.querySelector(q); e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); setTimeout(() => e.click(), 250) }, sel(s)); await sleep(250 + after) }
  const type = async (s, text) => {
    await find(s)
    await p.evaluate(q => document.querySelector(q).focus(), sel(s))
    for (let i = 1; i <= text.length; i++) {
      await p.evaluate(([q, v]) => { const el = document.querySelector(q); const d = Object.getOwnPropertyDescriptor(el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value'); d.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })) }, [sel(s), text.slice(0, i)])
      await sleep(text[i - 1] === ' ' ? 60 : 38)
    }
    await sleep(350); await p.evaluate(q => document.querySelector(q).blur(), sel(s))
  }
  const stage = (routes, opts) => p.evaluate(([r, o]) => window.prepTour.stage(r, o), [routes, opts || {}])
  const still = async name => { await p.screenshot({ path: path.join(OUT, 'stills', name + '.png') }); execFileSync('cwebp', ['-quiet', '-q', '84', path.join(OUT, 'stills', name + '.png'), '-o', path.join(OUT, 'stills', name + '.webp')]); fs.rmSync(path.join(OUT, 'stills', name + '.png')) }
  const want = n => !ONLY || ONLY.split(',').includes(n)

  if (want('home')) {
    await stage([], { tab: 'live' }); await sleep(2500)
    await still('home')
    await rec(p, 'home', async () => {
      await sleep(2200)
      await p.evaluate(() => { const s = [...document.querySelectorAll('.screen .scroll')].find(e => e.getBoundingClientRect().left >= 0 && e.getBoundingClientRect().left < 50); s.scrollTo({ top: 520, behavior: 'smooth' }) })
      await sleep(2600)
      await p.evaluate(() => { const s = [...document.querySelectorAll('.screen .scroll')].find(e => e.getBoundingClientRect().left >= 0 && e.getBoundingClientRect().left < 50); s.scrollTo({ top: 0, behavior: 'smooth' }) })
      await sleep(1600)
      await tap('[data-tour^="hero-"]', 4200)
    })
    await still('room')
  }

  if (want('ask')) {
    await stage([{ name: 'room', id: 'stripe-resumes' }]); await sleep(10000)
    await rec(p, 'ask', async () => {
      await sleep(900); await tap('questions', 900)
      await tap('attach-resume', 500)
      await type('ask-input', 'Can you look at my resume before I apply?')
      await tap('ask-send', 1100)
      await tap('[data-tour^="vote-"]:not([data-tour="vote-mine"])', 1400)
    })
    await still('questions')
    await tap('.scrim', 600)
    await p.evaluate(() => window.prepTour.debugAnswerMine())
    // the host finishes the current answer first; start the clip just before the resume comes up
    await p.waitForFunction(() => /reviewing your resume/.test(document.querySelector('.screen [data-tour="answering"]')?.textContent || ''), null, { timeout: 60000 })
    await rec(p, 'review', async () => { await sleep(8500) })
    await still('review')
    await sleep(3500)
  }

  if (want('doors')) {
    await stage([{ name: 'welcome' }], { onboarded: false, fresh: true }); await sleep(1800)
    await rec(p, 'doors', async () => {
      await sleep(900); await tap('get-started', 1100)
      await still('role')
      await tap('role-pro', 900)
      await tap('pro-co-stripe', 400)
      await type('pro-title', 'Software Engineer')
      await tap('continue', 1000)
      await tap('send-code', 900)
      await tap('pro-autofill', 700)
      await still('verify')
      await tap('verify', 2400)
    })
  }

  if (want('golive')) {
    await stage([{ name: 'golive' }], { pro: true }); await sleep(2200)
    await rec(p, 'golive', async () => {
      await sleep(700); await type('golive-title', 'Intern applications, open Q&A')
      await tap('go', 3600)
      await find('answer-top', 20000); await sleep(900)
      await tap('answer-top', 3200)
      await tap('answered', 600)
      await find('new-followers', 25000); await sleep(1800)
    })
    await still('console')
    await rec(p, 'channel', async () => {
      await tap('end', 500); await tap('end-confirm', 2600)
      await still('summary')
      await tap('summary-channel', 3200)
    })
    await still('channel')
  }

  if (want('recording')) {
    await stage([{ name: 'session', id: 'stripe-intern-rec' }]); await sleep(2500)
    await p.evaluate(() => { const s = document.querySelector('.screen .layer:last-child .scroll') || [...document.querySelectorAll('.screen .scroll')].at(-1); s.scrollTo({ top: 430 }) }); await sleep(900)
    await still('recording')
  }

  console.log(errs.length ? 'ERRORS ' + errs.join(' ; ') : 'no errors')
  await b.close()
})().catch(e => { console.error(e); process.exit(1) })
