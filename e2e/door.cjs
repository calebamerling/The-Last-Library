// Readers and burnt pages, played through in a real browser: a wrong guess, a right one, a returned book, a page restored on request.
const { chromium } = require('playwright'); const assert = require('assert');
const url = process.env.URL || 'http://localhost:4173/';
async function run(b, name, viewport) {
  const ctx = await b.newContext({ viewport }), p = await ctx.newPage(), errors = []; const look = require('./lib/look.cjs')(p); p.setDefaultTimeout(6000);
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const get = f => p.evaluate(f), esc = () => p.keyboard.press('Escape'), open = t => p.click(`#tabs [data-act="go:${t}"]`);
  await p.goto(url + '?test'); await p.click('[data-act="jump:day4"]'); await p.waitForTimeout(400); if (await get(() => document.getElementById('dlg').open)) await esc(); if (await p.$('[data-act=begin]')) await p.click('[data-act=begin]');
  await get(() => { library.s.readers = { visit: null, loan: null, next: 0, helped: 0, notes: {} }; library.s.charred = { words: {}, made: {}, last: [], pages: {}, done: {}, ink: {}, pin: '', from: library.s.stats.totalTime - 86400 }; });
  await open('desk'); await p.click('[data-act=door]');
  const want = await get(() => library.s.readers.visit.want), bad = await get(() => library.s.readers.visit.shown.find(x => x !== library.s.readers.visit.want));
  assert.equal(await p.getAttribute('dialog [data-act=lend]', 'aria-disabled'), 'true', 'nothing is lent before you choose');
  await p.click(`[data-act="lendpick:${bad}"]`); await p.waitForSelector('.peek'); await p.click('dialog [data-act=lend]'); await p.waitForSelector('.hint'); await p.waitForSelector('.remark');
  assert.equal(await p.getAttribute(`[data-act="lendpick:${want}"]`, 'aria-disabled'), 'true', 'they wait for a book first'); await esc();
  await p.waitForSelector('.caller-strip.waiting'); await get(() => { library.s.stats.booksEver++; }); await p.waitForSelector('.caller-strip:not(.waiting)');
  await p.click('[data-act=door]'); await p.click(`[data-act="lendpick:${want}"]`); await p.click('dialog [data-act=lend]'); await p.waitForSelector('dialog >> text=That’s the one'); await p.click('dialog [data-act=cancel]'); await p.waitForSelector('.lent');
  await p.reload(); assert.equal(await get(() => library.s.readers.loan.want), want, 'a loan survives a reload');
  await get(() => { library.s.stats.totalTime += 1300; }); await p.waitForSelector('.toast >> text=In the margin'); await open('shelves'); await look(`shelf:${want}`); if (!await p.$('.margin')) await p.click(`[data-k="${want}"] [data-act="read:${want}"]`); await p.waitForSelector('.margin');
  // the fire gives three words the first time
  await get(() => { const s = library.s; s.desk.books = 20; s.desk.clock = 900; }); await open('desk'); await p.click('[data-act=burn]'); const k = await p.$('[data-act^="keep:"]:not([aria-disabled=true])'); if (k) await k.click(); await p.click('[data-act=ignite]'); await p.waitForTimeout(600); await esc();
  await p.waitForSelector('.from-ash .scrap'); assert.equal(await p.locator('.from-ash .scrap').count(), 3); await p.click('dialog .big');
  // somebody wants a burnt page: one gap by hand, the rest at once, and it goes out of the door
  await get(() => { const s = library.s; s.charred.words = { patient: 1, fire: 1, moth: 1, salt: 0 }; s.readers.visit = { want: 'patient fire', shown: [], wrong: [], wait: 0, who: 1 }; library.draw(); });
  await open('desk'); await p.click('[data-act=door]'); await p.click('[data-act=towords]'); assert.equal(await p.locator('.leaf3').count(), 3); assert.equal(await p.locator('.leaf3.on').getAttribute('data-k'), 'patient fire');
  await p.click('.leaf3 [data-act="pinpage:quiet bell"]'); await p.waitForSelector('.leaf3.on[data-k="quiet bell"]'); await p.click('[data-act="gap:fire:patient fire"]'); await p.waitForSelector('.leaf3[data-k="patient fire"] .putback'); assert.equal(await get(() => library.s.charred.words.fire), 0);
  await p.reload(); await look('pages'); await p.waitForSelector('.leaf3[data-k="patient fire"] .putback'); await p.click('[data-act=fillall]'); await p.waitForSelector('.whole3 [data-k="patient fire"]'); await p.click('.whole3 [data-act="read:patient fire"]'); assert.match(await p.textContent('.whole3 blockquote'), /quite patient, and was somebody/);
  assert.deepEqual(await get(() => library.s.charred.pages), { 'moth moon': ['moth'] }); assert.equal(await p.getAttribute('[data-act=fillall]', 'aria-disabled'), 'true'); assert.equal(await p.locator('.leaf3').count(), 3);
  if (await p.$('[data-act=begin]')) await p.click('[data-act=begin]'); await open('desk'); await p.waitForSelector('.lent .tome'); await open('shelves'); await look('pages');
  await get(() => { const c = library.s.charred; for (const w of ['fire', 'moon', 'bell', 'soup', 'river', 'clock', 'door', 'key', 'salt', 'chair', 'ladder', 'moth', 'patient', 'late', 'hungry', 'second', 'borrowed', 'quiet', 'forgotten', 'small', 'honest', 'brave', 'drowned', 'burning']) c.words[w] = 12; library.draw(); });
  await p.click('[data-act=fillall]'); await p.waitForFunction(() => document.querySelectorAll('.whole3 .card').length === 24); assert.equal(await p.locator('.leaf3').count(), 0); await p.click('[data-act="inkpage:patient fire"]'); await p.waitForSelector('.whole3 >> text=Inked once');
  assert(await get(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll'); assert.deepEqual(errors, []); console.log('ok', name); await ctx.close();
}
(async () => { const b = await chromium.launch(); try { await Promise.all([run(b, 'phone', { width: 360, height: 740 }), run(b, 'computer', { width: 1280, height: 860 })]); } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
