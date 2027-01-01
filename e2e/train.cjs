// The night train in a real browser: light the lamps, choose a ticket, ride, arrive, and use what it taught you.
const { chromium } = require('playwright'); const assert = require('assert');
const url = process.env.URL || 'http://localhost:4173/';
async function run(b, name, viewport) {
  const ctx = await b.newContext({ viewport }), p = await ctx.newPage(), errors = []; p.setDefaultTimeout(8000);
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const get = (f, a) => p.evaluate(f, a), esc = async () => { if (await get(() => document.getElementById('dlg').open)) await p.keyboard.press('Escape'); };
  await p.goto(url + '?test'); await p.click('[data-act="jump:day20"]'); await p.waitForTimeout(500); await esc(); if (await p.$('[data-act=begin]')) await p.click('[data-act=begin]');
  await get(() => { const s = library.s; s.author.ended = false; s.stats.reveal.town = true; s.wing.unwrites = 1; s.rail.eraUnwrites = 1; s.readers.helped = 0; for (const id in s.shelves.owned) s.shelves.owned[id].edition = 1; s.town.light = 100; s.town.plots = ['mill', 'inn', null, null, null, null, null, null]; s.town.levels = { mill: 2, inn: 1 }; });
  await p.click('#tabs [data-act="go:town"]'); await p.waitForSelector('.station'); await get(() => { document.querySelector('.street').scrollLeft = 0; }); await p.click('.station'); await p.waitForSelector('.signs'); assert.equal(await p.$('[data-act=board]'), null, 'not yet');
  await get(() => { const s = library.s; s.readers.helped = 30; s.town.levels = { mill: 10, inn: 10 }; s.shelves.slots = s.shelves.slots.map((_, i) => ({ a: Object.keys(s.shelves.owned)[i] })); for (const id in s.shelves.owned) s.shelves.owned[id].edition = 5; s.rail.offer = ['phoenix', 'cat', 'twin_fire']; });
  await p.waitForSelector('.engine'); await p.click('[data-act=board]'); assert.equal(await p.$$eval('.ticket', e => e.length), 3); assert.equal(await p.getAttribute('[data-act=depart]', 'aria-disabled'), 'true');
  const before = await get(() => Object.keys(library.s.shelves.owned).length); await p.click('[data-act="ticket:cat"]'); await p.click('[data-act=depart]:not([aria-disabled])'); await p.waitForSelector('.ride .loco'); await p.waitForSelector('dialog.arrive', { timeout: 15000 });
  assert.match(await p.textContent('dialog.arrive h2'), /Harbour/); await p.click('[data-act=cancel]'); assert.deepEqual(await get(() => library.s.rail.powers), ['cat']); assert.equal(await get(() => Object.keys(library.s.shelves.owned).length), before); await p.waitForSelector('.at-harbour .water'); await p.waitForSelector('.postcard');
  await p.reload(); assert.equal(await get(() => library.s.rail.trips), 1, 'saved');
  // the other powers, from their own controls
  await get(() => { library.s.rail.powers = ['cat', 'phoenix', 'twin_fire', 'blank', 'understudy_library', 'runaways', 'two_desks']; library.s.rail.runaways = ['miser']; if (library.s.phase !== 'shelving') library.s.phase = 'shelving'; });
  await p.click('#tabs [data-act="go:shelves"]'); await p.waitForSelector('.carried'); for (let i = 0; i < 2; i++) { const pick = await p.$('.card [data-act^="pick:"]'); if (pick) await pick.click(); }
  for (const seat of ['phoenix', 'blank', 'next0', 'next1']) { await p.click(`[data-act="chair:${seat}"]`); await p.click(`[data-act^="sit:${seat}:"]`); } const r = await get(() => library.s.rail); assert(r.phoenix && r.blank && r.next[0] && r.next[1] && r.next[0] !== r.next[1]); await p.click('[data-act="dismiss:miser"]'); assert.deepEqual(await get(() => library.s.rail.runaways), []);
  await p.click('[data-act=begin]'); await p.waitForSelector('.outlook'); await get(() => { library.s.desk.books = 30; }); await p.waitForSelector('[data-act=half]'); await p.waitForTimeout(700); const was = await get(() => library.s.rail.cat.slot); await p.click('[data-act=tempt]'); await p.waitForTimeout(150); assert.equal(await p.$('[data-act=tempt]'), null); assert.equal(typeof was, 'number');
  await p.click('[data-act=half]'); await p.waitForSelector('#dlg[open]'); const keep = await p.$('[data-act^="keep:"]:not([aria-disabled=true])'); if (keep) await keep.click(); await p.click('[data-act=halfgo]:not([aria-disabled=true])'); await p.waitForTimeout(200); assert.equal(await get(() => library.s.phase), 'writing'); assert.equal(await p.$('[data-act=half]'), null); await p.waitForSelector('.chip.two');
  // a letter
  await get(() => { library.s.rail.postAt = 0; }); await p.waitForSelector('.toast.letter'); await p.click('#tabs [data-act="go:town"]'); await p.waitForSelector('.wrote p:not(.sub)');
  assert(await get(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll'); assert.deepEqual(errors, []); console.log('ok', name); await ctx.close();
}
(async () => { const b = await chromium.launch(); try { await Promise.all([run(b, 'phone', { width: 360, height: 740 }), run(b, 'computer', { width: 1280, height: 860 })]); } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
