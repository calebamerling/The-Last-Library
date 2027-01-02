// Explanations in a real browser: hover, press and hold, the ? button, the guide, and a candle whose effect you can see.
const { chromium } = require('playwright'); const assert = require('assert');
const url = process.env.URL || 'http://localhost:4173/', shots = process.env.SHOTS;
async function run(b, name, options) {
  const touch = !!options.hasTouch, ctx = await b.newContext({ ...options, deviceScaleFactor: shots ? 2 : 1 }), p = await ctx.newPage(), errors = []; const look = require('./lib/look.cjs')(p); p.setDefaultTimeout(6000);
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const get = (f, a) => p.evaluate(f, a), tip = async re => { await p.waitForFunction(r => { const t = document.querySelector('#tip.on'); return t && new RegExp(r, 's').test(t.textContent); }, re.source); const r = await get(() => { const r = document.getElementById('tip').getBoundingClientRect(); return [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom]; }); assert(r.every(x => x >= 0), `${name} tip on screen ${r}`); }, snap = async n => { if (shots) { await p.waitForTimeout(300); await p.screenshot({ path: `${shots}/${name}-${n}.png` }); } };
  const press = sel => touch ? p.tap(sel) : p.click(sel);
  const hold = async sel => { const r = await p.locator(sel).first().boundingBox(), c = await ctx.newCDPSession(p), at = [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at }); await p.waitForTimeout(650); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  const point = async (sel, re) => { await p.locator(sel).first().evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150); if (touch) await hold(sel); else { await p.mouse.move(1, 1); await p.hover(sel); } await tip(re); };
  await p.goto(url + '?test'); assert(!await p.locator('#ask').isVisible(), 'nothing extra on the first page');
  await get(() => { const s = library.s, d = s.desk; d.helpers.quill = 12; d.helpers.typesetter = 6; d.helpers.scribe = 2; d.books = 3; d.vocab = 3; for (const k of ['words', 'quill', 'typesetter', 'candle', 'scribe', 'binder', 'burn', 'next']) s.stats.reveal[k] = true; document.getElementById('test').style.display = 'none'; });
  await p.waitForSelector('.toast.clue'); assert.match(await p.textContent('.toast.clue'), touch ? /hold/ : /mouse/); await get(() => { document.getElementById('toasts').style.display = 'none'; });
  await p.waitForTimeout(900); // the desk has just filled up, and is still moving
  // vocabulary, which started all this
  if (touch) { await p.tap('.chip[data-k=vocab]'); await tip(/faster, at everything.*Now×1\.6/); } else await point('.chip[data-k=vocab]', /faster, at everything.*Now×1\.6/); await snap('vocab');
  // the candle says what it would do, holding doesn't move it, and the timer stays when it's moved
  await point('[data-act="candle:books"]', /Without → with.*Next book.* → /); await snap('candle'); assert.equal(await get(() => library.s.desk.candle), null, 'explaining does not act');
  const secs = async () => { const t = await p.textContent('.row[data-k=books] .what small'), m = t.match(/next (?:in )?(?:(\d+)h ?)?(?:(\d+)m ?)?(?:(\d+)s)?/); assert(m && (m[1] || m[2] || m[3]), t); return (+(m[1] || 0) * 60 + +(m[2] || 0)) * 60 + +(m[3] || 0); };
  await get(() => { library.s.desk.book.done = library.s.desk.book.need.times(0); library.draw(); }); const was = await secs(); await press('[data-act="candle:books"]'); const now = await secs(); assert(now < was / 2 && now > 0, `${was}s to ${now}s`); assert.match(await p.textContent('.row[data-k=books] .what small'), /×3 by candlelight/); await snap('lit');
  await point('[data-act="hire:quill"]', /Every tenth.*You have12/); assert.equal(await get(() => library.s.desk.helpers.quill), 12);
  // the ? button: tap anything, and nothing happens but words
  await get(() => scrollTo(0, 0)); await press('#ask'); const n = await get(() => library.s.desk.presses); await press('#write'); await tip(/Each press/); assert.equal(await get(() => library.s.desk.presses), n); await snap('ask'); await press('#ask'); await press('#write'); assert.equal(await get(() => library.s.desk.presses), n + 1);
  // the guide shows what's been met and nothing else
  await press('#menu'); await press('[data-act=guide]'); await p.waitForSelector('#dlg summary:has-text("Vocabulary")'); const g = await p.textContent('#dlg'); assert.match(g, /Vocabulary/); assert(!/Whispers|Authority|Ash creatures|Lamplight/.test(g), 'no spoilers'); await press('summary:has-text("Vocabulary")'); await p.waitForSelector('details[open] dl'); await snap('guide'); await p.keyboard.press('Escape');
  // later rooms
  await get(() => document.querySelector('[data-act="jump:day20"]').click()); await p.waitForTimeout(700); await p.keyboard.press('Escape'); await press('#tabs [data-act="go:shelves"]'); await p.waitForTimeout(950); await look('shelf'); await point('.ed', /up to five/); await look('ash'); await point('h3[data-tip=ash]', /Spend it/); await press('#tabs [data-act="go:characters"]'); await p.waitForTimeout(950); await look('memories'); await point('h3[data-tip=memories]', /You have/);
  const all = await get(() => [...document.querySelectorAll('[data-tip]')].length); assert(all > 1);
  assert(await get(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll'); assert.deepEqual(errors, []); console.log('ok', name); await ctx.close();
}
(async () => { const b = await chromium.launch(); try { await Promise.all([run(b, 'phone', { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true }), run(b, 'computer', { viewport: { width: 1280, height: 860 } })]); } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
