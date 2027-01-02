// Opens the sample saves, looks at every later room, and plays the three big resets in a real browser.
const { chromium } = require('playwright'); const assert = require('assert'); const fs = require('fs');
const url = process.env.URL || 'http://localhost:4173/'; fs.mkdirSync('.shots', { recursive: true });
async function run(b, name, viewport) {
  const ctx = await b.newContext({ viewport }), p = await ctx.newPage(), errors = []; const look = require('./lib/look.cjs')(p); p.setDefaultTimeout(6000);
  p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url + '?test');
  const shot = async n => { await p.waitForTimeout(150); await p.screenshot({ path: `.shots/${name}-${n}.png`, fullPage: true }); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `no sideways scroll on ${n}`); };
  const jump = async d => { await p.click(`[data-act="jump:${d}"]`); await p.waitForTimeout(400); if (await p.evaluate(() => document.getElementById('dlg').open)) await p.keyboard.press('Escape'); };
  const open = t => p.click(`#tabs [data-act="go:${t}"]`);
  await jump('day4'); await open('shelves'); await shot('d4-shelves');
  await p.evaluate(() => { const s = library.s, sh = s.shelves; sh.eraAsh = sh.totalAsh.times(1e30).plus(1e30); sh.deep = 60; sh.eraBooks = 99; sh.eraLongest = 9e9; for (let i = 0; i < 30; i++) sh.pairs['p' + i] ??= i; });
  const before = await p.evaluate(() => library.s.characters.forgets);
  await look('forget'); await p.click('[data-act=forgetask]'); await p.click('[data-act^="meet:"]'); await shot('forget'); await p.click('dialog [data-act=forget]'); await p.waitForSelector('text=The library forgets'); await p.click('dialog [data-act=cancel]');
  assert.equal(await p.evaluate(() => library.s.characters.forgets), before + 1);
  await open('characters'); if (await p.$('.board')) await look('job:writing'); else await p.click('[data-act^="person:"]'); await p.waitForTimeout(500); assert(await p.evaluate(() => document.querySelector('#room h3, #room h4').getBoundingClientRect().top >= document.querySelector('.top').getBoundingClientRect().bottom), 'the heading stays clear of the top bar'); await p.click('[data-act^="seat:writing:"]'); assert(await p.evaluate(() => library.s.characters.jobs.writing)); await shot('first-characters');
  await jump('day20'); await open('characters'); await shot('characters'); await open('wing'); await shot('wing'); await open('desk'); await shot('d20-desk');
  await p.evaluate(() => { const c = library.s.characters; c.eraForgets = 20; c.eraMemories = c.eraMemories.plus(1e6); for (const o of Object.values(library.s.shelves.owned)) o.edition = 5; });
  await open('characters'); await look('unwrite'); await p.click('[data-act=unwriteask]'); await p.click('dialog [data-act=unwrite]'); await p.waitForSelector('dialog >> text=Unwritten'); await p.click('dialog [data-act=cancel]');
  await look('curse:debts'); await p.click('[data-act^="curse:"]'); await p.waitForTimeout(150); assert.equal(await p.evaluate(() => library.s.wing.open.length), 1);
  await p.evaluate(() => { const s = library.s; s.wing.unwrites = 9; s.rail.trips = 3; for (let i = 0; i < 16; i++) s.story.clues.push('x' + i); for (const id of ['debts', 'blind_codex', 'hymnal', 'hourglass', 'one_street', 'diary', 'primer', 'long_goodbye', 'almanac', 'unopened']) s.wing.beaten[id] = true; });
  await look('last'); await p.click('[data-act=lastask]'); for (let i = 0; i < 400 && !(await p.$('#lastkey[data-act=ending]')); i++) await p.click('#lastkey'); await shot('last'); await p.click('#lastkey[data-act=ending]'); await p.click('dialog [data-act=cancel]');
  await look('clauses'); await p.click('[data-act="clause:candles_out"]'); await p.click('[data-act="clause:helpers_quick"]'); await shot('author'); await open('shelves'); await p.click('[data-act=begin]'); assert.equal(await p.evaluate(() => library.s.phase), 'writing');
  await p.reload(); assert.equal(await p.evaluate(() => library.s.author.decree.length), 2);
  await jump('day30'); for (const t of ['desk', 'shelves', 'author']) { await open(t); await shot('d30-' + t); }
  assert.deepEqual(errors, []); console.log('ok', name); await ctx.close();
}
(async () => { const b = await chromium.launch(); try { await Promise.all([run(b, 'phone', { width: 390, height: 844 }), run(b, 'computer', { width: 1280, height: 860 })]); } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
