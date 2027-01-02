// The other rooms: each is one picture that fits the window, everything in it can be pressed, and what you press opens beside it.
const { chromium } = require('playwright'), assert = require('assert'); const url = process.env.URL || 'http://localhost:4173/';
/** room: [what must be there, what each of these opens] */
const ROOMS = { pets: [['.beast', '.egghome', '.sign'], { 'pet:mouse': '.petcard', 'pet:toad': '.petcard', eggs: '.nest .lump', fuse: '.fusing' }] };
const set = () => { const s = library.s; document.getElementById('test').style.display = document.getElementById('toasts').style.display = 'none'; if (s.phase !== 'writing') document.querySelector('[data-act=begin]')?.click(); s.characters.fireHold = true;
  for (const k of ['quill', 'garden', 'pets', 'shelves', 'characters', 'wing', 'town']) s.stats.reveal[k] = true; for (const [i, id] of ['octopus', 'mouse', 'crab', 'moth', 'worm', 'fox', 'snail', 'owl'].entries()) s.pets.met[id] ??= { xp: 300 * 3 ** i, taste: '' }; s.pets.out = 'octopus'; s.pets.more = ['mouse', 'crab']; s.pets.eggs = [{ id: 'toad', warm: 100, need: 9e4 }]; s.rail.trips = Math.max(1, s.rail.trips); dispatchEvent(new Event('resize')); library.draw(); };
async function run(b, w, h) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(), errors = [], name = `${w}x${h}`; p.setDefaultTimeout(7000); p.on('pageerror', e => errors.push(String(e.stack))); p.on('console', m => m.type() === 'error' && errors.push(m.text())); const get = (f, a) => p.evaluate(f, a);
  await p.goto(url + '?test'); await get(() => document.querySelector('[data-act="jump:day20"]').click()); await p.waitForTimeout(500); if (await get(() => document.getElementById('dlg').open)) await p.keyboard.press('Escape'); await get(set);
  for (const [tab, [needs, opens]] of Object.entries(ROOMS)) {
    await p.click(`#tabs [data-act="go:${tab}"]`); await p.waitForTimeout(650); const at = `${name} ${tab}`;
    const bad = await get(needs => { const out = []; for (const q of [...needs, '#write', '.hire', '.sock']) if (!document.querySelector(q)) out.push(`${q}: missing`); for (const e of document.querySelectorAll('.board button, #write, .hire, .sock, .burn')) { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y), n = `${e.className} ${e.dataset.k ?? ''}`; if (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < 50) out.push(`${n}: off the screen ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); if (hit !== e && !e.contains(hit)) out.push(`${n}: covered by ${hit?.className}`); }
      for (const e of document.querySelectorAll('.plate b')) { if (e.scrollWidth > e.clientWidth + 1) out.push(`“${e.textContent}” doesn’t fit`); const z = parseFloat(getComputedStyle(e).fontSize) * document.querySelector('.board').getBoundingClientRect().width / 1440; if (z < 11.4) out.push(`“${e.textContent}” is ${z.toFixed(1)}px`); } return out; }, needs); assert.equal([...new Set(bad)].join('; '), '', at);
    assert(await get(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), `${at}: nothing to scroll`);
    for (const [key, shows] of Object.entries(opens)) {
      await p.click(`.board [data-act="look:${key}"]`); await p.waitForSelector(`.look ${shows}`); await get(() => Promise.all(document.querySelector('.look').getAnimations().map(a => a.finished)));
      const r = await get(() => { const l = document.querySelector('.look'), r = l.getBoundingClientRect(), d = document.getElementById('desk').getBoundingClientRect(); return { in: r.left >= 0 && r.right <= innerWidth && r.top >= 50 && r.bottom <= d.top + 1, wide: l.scrollWidth <= l.clientWidth + 1 }; }); assert.deepEqual(r, { in: true, wide: true }, `${at}: ${key}`); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('.look')); await p.waitForTimeout(480);
    }
    const first = Object.keys(opens)[0]; await p.click(`.board [data-act="look:${first}"]`); await p.click('.look .shut'); assert(!await p.$('.look'), `${at}: the cross closes it`);
  }
  await p.click('#tabs [data-act="go:desk"]'); assert(await get(() => !document.querySelector('.look') && !document.body.classList.contains('inplace'))); assert.deepEqual(errors, []); await p.close(); return name;
}
module.exports = { ROOMS };
(async () => { const b = await chromium.launch(); try { for (const set of [[[1440, 900], [1200, 700]], [[1366, 650], [1920, 950]], [[1280, 1024], [2560, 1300]]]) console.log('ok', (await Promise.all(set.map(([w, h]) => run(b, w, h)))).join(', ')); } finally { await b.close(); } })().catch(e => { console.error(e); process.exit(1); });
