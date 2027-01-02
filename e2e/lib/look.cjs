/** Opens something in a room you look into. On a small screen everything's already on the page, so there it does nothing. */
module.exports = p => key => p.evaluate(k => { if (!document.body.classList.contains('inplace') || library.view.look === k) return; const b = document.querySelector(`.board [data-act="look:${k}"]`); if (b) b.click(); else { library.view.look = k; library.draw(); } }, key);
