import { Position } from '@civ-clone/core-scenario';
import { sites } from './map';
/** The tile of one of the chapter's towns. */
export declare const at: (site: keyof typeof sites) => Position;
/** Where Liu Bei's people are as Cao Cao's horsemen come up with them: east of the Long Slope, short of the Han. */
export declare const ROAD: Position[];
/** Where the horsemen after them are. */
export declare const HORSEMEN: Position;
/** The bridge on the Zhang river, which Zhang Fei held. */
export declare const BRIDGE: Position;
/** Where Guan Yu's ships wait on the Han. */
export declare const HANJIN: Position[];
/** Where Cao Cao's ships come from, by Jiangling, and go back to. */
export declare const JIANGLING_ROADS: Position[];
/** Wulin, on the north bank: where the ships lie chained two to a tile, and where the army camps behind them. */
export declare const MOORINGS: Position[], CAMP: Position[];
/** How many ships lie on each tile of the moorings. */
export declare const SHIPS_ON_A_TILE = 2;
/** The south bank below the Red Cliffs, where the army lands if nobody stops it. */
export declare const SOUTH_BANK: Position[];
/** Where Sun Quan's ships face them from, upwind of nobody's fire. */
export declare const FACING_WULIN: Position[];
/** Fankou, where the fire boats are made ready. */
export declare const FANKOU: Position[];
/** What the chapter is won with: the four commanderies south of the Yangtze. */
export declare const SOUTHERN_COMMANDERIES: Position[];
