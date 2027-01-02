import { Position } from '@civ-clone/core-scenario';
import { sites } from './map';

/** The tile of one of the chapter's towns. */
export const at = (site: keyof typeof sites): Position => ({
  x: sites[site].x,
  y: sites[site].y,
});

const tiles = (...places: [number, number][]): Position[] =>
  places.map(([x, y]) => ({ x, y }));

/** Where Liu Bei's people are as Cao Cao's horsemen come up with them: east of the Long Slope, short of the Han. */
export const ROAD = tiles([17, 19], [17, 20], [18, 20], [18, 21]);

/** Where the horsemen after them are. */
export const HORSEMEN: Position = { x: 16, y: 14 };

/** The bridge on the Zhang river, which Zhang Fei held. */
export const BRIDGE: Position = { x: 15, y: 20 };

/** Where Guan Yu's ships wait on the Han. */
export const HANJIN = tiles([20, 19], [21, 20]);

/** Where Cao Cao's ships come from, by Jiangling, and go back to. */
export const JIANGLING_ROADS = tiles([16, 26], [17, 26], [18, 27], [17, 27]);

/** Wulin, on the north bank: where the ships lie chained two to a tile, and where the army camps behind them. */
export const MOORINGS = tiles([30, 27], [29, 28], [31, 26], [28, 29], [27, 30]),
  CAMP = tiles([29, 27], [28, 28], [30, 26], [28, 27]);

/** How many ships lie on each tile of the moorings. */
export const SHIPS_ON_A_TILE = 2;

/** The south bank below the Red Cliffs, where the army lands if nobody stops it. */
export const SOUTH_BANK = tiles([34, 28], [34, 27], [33, 28], [33, 29]);

/** Where Sun Quan's ships face them from, upwind of nobody's fire. */
export const FACING_WULIN = tiles([34, 25], [35, 25], [34, 24], [35, 24]);

/** Fankou, where the fire boats are made ready. */
export const FANKOU = tiles([38, 24], [39, 24]);

/** What the chapter is won with: the four commanderies south of the Yangtze. */
export const SOUTHERN_COMMANDERIES = [
  at('Linyuan'),
  at('Linxiang'),
  at('Quanling'),
  at('Chenxian'),
];
