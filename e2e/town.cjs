// The street outside, in a real browser: walk out, build, improve, rearrange between fires, and watch it unfold.
const { chromium } = require('playwright'); const assert = require('assert');
const url = process.env.URL || 'http://localhost:4173/';
async function run(b, name, viewport, hasTouch) {
  const ctx = await b.newContext({ viewport, hasTouch }), p = await ctx.newPage(), errors = []; p.setDefaultTimeout(6000);
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const get = (f, a) => p.evaluate(f, a), esc = async () => { if (await get(() => document.getElementById('dlg').open)) await p.keyboard.press('Escape'); };
  await p.goto(url + '?test'); await p.click('[data-act="jump:day4"]'); await p.waitForTimeout(500); await esc(); if (await p.$('[data-act=begin]')) await p.click('[data-act=begin]');
  await get(() => { library.s.shelves.burns = Math.max(5, library.s.shelves.burns); library.s.shelves.slots[0] = { a: Object.keys(library.s.shelves.owned)[0] }; library.s.town = { light: 0, total: 0, plots: Array(8).fill(null), levels: {}, seen: 0 }; });
  await p.waitForSelector('#tabs [data-act="go:town"]');
  if (hasTouch) { // swipe right from the desk
    await get(() => { const t = x => new Touch({ identifier: 1, target: document.body, clientX: x, clientY: 300 }); document.body.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [t(100)], changedTouches: [t(100)] })); document.body.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [t(260)] })); });
  } else await p.click('#tabs [data-act="go:town"]');
  await p.waitForSelector('.street'); await p.waitForTimeout(300); assert(await get(() => { const e = document.querySelector('.street'); return e.scrollLeft > 0 || e.scrollWidth <= e.clientWidth; }), 'starts by the library');
  await p.waitForSelector('.home svg'); await get(() => { library.s.town.light = 30; });
  await p.click('[data-act="plot:0"]'); await p.click('[data-act="build:mill"]'); await p.waitForSelector('.plot.sel .body svg'); assert.equal(await get(() => library.s.town.light < 30), true);
  assert.equal(await p.getAttribute('[data-act="raise:mill"]', 'aria-disabled'), 'true'); await get(() => { library.s.town.light = 5000; }); await p.click('[data-act="raise:mill"]:not([aria-disabled])'); assert.equal(await get(() => library.s.town.levels.mill), 2);
  await p.click('[data-act="plot:1"]'); await p.click('[data-act="build:bindery"]'); await p.waitForSelector('.moods .good');
  // moving is for between fires
  await p.click('[data-act="plot:2"]'); assert.equal(await get(() => library.s.town.plots[1]), 'bindery');
  await get(() => { library.s.phase = 'shelving'; library.view.plot = null; }); await p.waitForSelector('.home.draft'); await p.waitForTimeout(200); await p.click('[data-act="plot:1"]'); await p.waitForSelector('.plot.target'); await p.click('[data-act="plot:2"]'); assert.deepEqual(await get(() => library.s.town.plots.slice(0, 3)), ['mill', null, 'bindery']);
  await p.click('#tabs [data-act="go:shelves"]'); await p.click('[data-act=begin]'); await p.click('.chips [data-act="go:town"]'); await p.waitForSelector('.home:not(.draft)'); assert(await get(() => document.getElementById('room').classList.contains('unfold')), 'the street unfolds');
  assert(await get(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll'); await p.reload(); assert.equal(await get(() => library.s.town.plots[2]), 'bindery');
  await p.click('#tabs [data-act="go:town"]'); await p.click('.libhouse'); await p.waitForSelector('#write:visible'); assert.equal(await p.$('.chips [data-act="go:town"]'), null, 'no nagging once seen');
  assert.deepEqual(errors, []); console.log('ok', name); await ctx.close();
}
(async () => { const b = await chromium.launch(); try { await Promise.all([run(b, 'phone', { width: 360, height: 740 }, true), run(b, 'computer', { width: 1280, height: 860 }, false)]); } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
