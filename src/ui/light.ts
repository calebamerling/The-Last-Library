// Light for the painted rooms. It's part of the picture, so it costs nothing once it's drawn.
const X0 = -700, W = 2840, Y0 = -500, H = 1900;
export interface Pool { x: number; y: number; r: number; c?: string; a?: number }
/** Darkness laid over a picture, with light let through it: pools cut into the dark, then a little colour on top. */
export function dusk(id: string, dark: string, pools: Pool[], glows: Pool[] = []): string {
  const all = [...pools, ...glows], ball = (p: Pool, i: number) => `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="url(#${id}${i})" opacity="${p.a ?? 1}" style="mix-blend-mode:screen"/>`;
  return `<defs>${all.map((p, i) => `<radialGradient id="${id}${i}"><stop stop-color="${p.c ?? '#fff1d0'}"/><stop offset=".35" stop-color="${p.c ?? '#fff1d0'}" stop-opacity=".62"/><stop offset=".7" stop-color="${p.c ?? '#fff1d0'}" stop-opacity=".18"/><stop offset="1" stop-color="${p.c ?? '#fff1d0'}" stop-opacity="0"/></radialGradient>`).join('')}</defs>
  <g style="mix-blend-mode:multiply"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="${dark}"/>${pools.map(ball).join('')}</g><g style="mix-blend-mode:screen">${glows.map((p, i) => ball(p, pools.length + i)).join('')}</g>`;
}
