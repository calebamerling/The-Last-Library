const svg = (d: string, extra = '') => `<svg viewBox="0 0 32 32" aria-hidden="true" ${extra}>${d}</svg>`;
export const ICON: Record<string, string> = {
  quill: svg('<path class="f" d="M27 3C15 4 8 11 7 22l3 1C20 22 27 15 27 3Z"/><path d="M4 29 21 10M12 19l6-1M15 15l5-1"/>'),
  typesetter: svg('<path class="f" d="M7 12h18v16H7z"/><path d="M7 12 11 6h18l-4 6M25 28l4-6V6M12 24l4-9 4 9M13.500 21h5"/>'),
  scribe: svg('<path class="f" d="M7 4h14l5 5v19H7z"/><path d="M21 4v5h5M11 14h11M11 18h11M11 22h7"/>'),
  binder: svg('<path class="f" d="M6 6h16a4 4 0 0 1 4 4v18H10a4 4 0 0 1-4-4z"/><path d="M6 24a4 4 0 0 1 4-4h16M11 6v14M15 11h7"/>'),
  flame: '<svg viewBox="0 0 24 40" aria-hidden="true" class="flame"><path fill="#e8772e" d="M12 1c1 7 8 10 8 18a8 8 0 0 1-16 0C4 13 10 10 12 1Z"/><path fill="#ffd98a" d="M12 10c1 5 4 6 4 10a4 4 0 0 1-8 0c0-4 3-5 4-10Z"/></svg>',
  candle: '<svg viewBox="0 0 24 52" aria-hidden="true" class="candle"><path class="fl o" d="M12 1c1 6 6 8 6 14a6 6 0 0 1-12 0C6 10 11 8 12 1Z"/><path class="fl i" d="M12 9c1 3 3 4 3 7a3 3 0 0 1-6 0c0-3 2-4 3-7Z"/><path stroke="#3a2418" stroke-width="1.500" d="M12 21v5"/><path fill="#f3e6c8" d="M7 26c2-2 8-2 10 0v22H7z"/><path fill="#d9c49a" d="M13 25.500c2 0 3 .2 4 .9V48h-4z"/><path fill="#8a5a2b" d="M3 47h18l-2 4H5z"/></svg>',
  pin: svg('<path class="f" d="m19 3 10 10-5 1-5 5-1 6-11-11 6-1 5-5z"/><path d="M12 20 4 28"/>'),
  menu: svg('<path d="M5 9h22M5 16h22M5 23h22"/>'),
};
