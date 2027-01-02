// Plays the built game in a real browser. Start `npm run preview` first, or set URL.
const { chromium } = require('playwright'); const assert = require('assert');
const url = process.env.URL || 'http://localhost:4173/';
async function play(browser, name, options) {
  const ctx = await browser.newContext(options), p = await ctx.newPage(), errors = []; const look = require('./lib/look.cjs')(p); p.setDefaultTimeout(6000);
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url + '?test');
  // one page, one button
  assert.equal(await p.locator('button:visible:not(#test button):not(#menu)').count(), 1, 'only the write button shows at the start');
  for (let i = 0; i < 5; i++) await p.click('#write');
  assert.equal(await p.evaluate(() => library.s.desk.totalWords.toNumber()), 1, 'five presses make a word');
  await p.waitForTimeout(200); assert.equal(await p.textContent('.p-ink'), 'The fi', 'the page shows the real story, one letter for each press');
  // holding keeps pressing, and letting go stops
  const n0 = await p.evaluate(() => library.s.desk.presses); await p.hover('#write'); await p.mouse.down(); await p.waitForTimeout(1500); await p.mouse.up();
  const n1 = await p.evaluate(() => library.s.desk.presses); assert(n1 - n0 >= 4, 'holding presses'); await p.waitForTimeout(500);
  assert.equal(await p.evaluate(() => library.s.desk.presses), n1, 'letting go stops');
  for (let i = 0; i < 90; i++) await p.keyboard.press('Space');
  await p.click('[data-act="hire:quill"]'); assert.equal(await p.evaluate(() => library.s.desk.helpers.quill), 1); await p.waitForSelector('#next .goal');
  // speed to a full shelf
  await p.evaluate(() => { const d = library.s.desk; d.helpers.quill = 40; d.helpers.typesetter = 25; d.helpers.scribe = 10; }); await p.click('[data-act="speed:60"]');
  await p.waitForFunction(() => library.s.desk.books >= 6, null, { timeout: 30000 }); await p.click('[data-act="speed:1"]');
  await p.click('[data-act="candle:books"]'); assert.equal(await p.evaluate(() => library.s.desk.candle), 'books');
  // the quill may poke past the paper, but the page must never slide sideways
  assert.equal(await p.evaluate(() => { const q = document.querySelector('.quill'), was = q.style.transform; q.style.transform = `translate(${innerWidth}px, 80px)`; scrollTo(90, 0); const x = scrollX; scrollTo(0, 0); q.style.transform = was; return x; }), 0, 'the desk does not slide sideways');
  await p.click('[data-act=burn]'); await p.click('[data-act="keep:ordinary_fire"]'); await p.click('[data-act=ignite]'); await p.waitForTimeout(700); await p.keyboard.press('Escape');
  await p.click('dialog [data-act=cancel]'); await look('shelf:ordinary_fire'); await p.click('[data-act="pick:ordinary_fire"]');
  assert.deepEqual(await p.evaluate(() => library.s.shelves.slots), [{ a: 'ordinary_fire' }]);
  // arranging survives a reload
  await p.reload(); await p.waitForSelector('[data-act=begin]'); assert.equal(await p.evaluate(() => library.s.phase), 'shelving');
  await p.click('[data-act=begin]'); assert.equal(await p.evaluate(() => library.s.phase), 'writing');
  // export, wipe, import; nonsense is refused
  await p.click('#menu'); await p.click('[data-act=copy]'); const code = await p.inputValue('#code'); assert(code.length > 500);
  await p.fill('#code', code.slice(0, 300)); await p.click('[data-act=check]'); assert.match(await p.textContent('#codenote'), /missing/);
  await p.click('dialog [data-act=cancel]'); await p.click('[data-act=fresh]'); assert.equal(await p.evaluate(() => library.s.shelves.burns), 0);
  await p.click('#menu'); await p.fill('#code', code); await p.click('[data-act=check]'); await p.click('[data-act=load]'); assert.equal(await p.evaluate(() => library.s.shelves.burns), 1);
  // the real save was never touched
  assert.equal(await p.evaluate(() => localStorage.getItem('last-library:main')), null);
  // a second tab takes over
  const p2 = await ctx.newPage(); await p2.goto(url + '?test'); await p.waitForSelector('text=Open somewhere else'); await p2.close();
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
  assert.deepEqual(errors, []); console.log('ok', name); await ctx.close();
}
(async () => { const b = await chromium.launch(); try { await Promise.all([play(b, 'phone', { viewport: { width: 390, height: 844 }, hasTouch: true }), play(b, 'computer', { viewport: { width: 1280, height: 860 } })]); } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
