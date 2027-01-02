// What every room is made of.
import type { GameState } from '../core/types';
import type { View } from './views';

export interface Place { /** the whole picture, if it isn't a board with things on it */ stage?: (s: GameState, v: View) => string; /** the picture */ art: (s: GameState) => string; /** things standing in it */ things: (s: GameState, v: View) => string; /** what opens beside it: how wide, and what's in it */ panel: (s: GameState, v: View, key: string, id: string) => [width: 'slim' | 'wide', html: string] | null; /** how far across the thing that's open stands, so the picture can move over for the panel */ x?: (key: string, id: string, s: GameState) => number }
export const bar = (p: number) => `<span class="bar"><i style="width:${(Math.max(0, Math.min(1, p)) * 100).toFixed(1)}%"></i></span>`;
export const at = (x: number, y: number, w: number) => `left:${Math.round(x - w / 2)}px;top:${Math.round(y)}px;width:${Math.round(w)}px`;
/** A name, a small line under it, and a number. */
export const plate = (name: string, small = '', n = '') => `<span class="plate"><b>${name}</b>${n ? `<i class="n">${n}</i>` : ''}${small ? `<small>${small}</small>` : ''}</span>`;
/** Something that stands in a room: its foot is at `foot`, and its sign hangs under it. */
export const thing = (v: View, key: string, x: number, foot: number, w: number, h: number, art: string, sign: string, say: string, ready = false, cls = '') => `<button class="thing ${cls} ${v.look === key || v.look?.split(':')[0] === key ? 'open' : ''} ${ready ? 'ready' : ''}" data-k="${key}" data-act="look:${key}" style="${at(x, foot - h, w)}" aria-label="${say}"><span class="body" style="height:${h}px">${art}</span>${sign}</button>`;
