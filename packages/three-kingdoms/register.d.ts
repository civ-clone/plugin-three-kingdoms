import { AllianceOptions, Alliances } from '@civ-clone/base-alliance';
import Game from '@civ-clone/core-game/Game';
import { HeldTokens } from '@civ-clone/base-held-token';
import { Officers } from '@civ-clone/base-officer';
import { OfficerRoster } from './officerRoster';
import { Position } from '@civ-clone/core-scenario';
import { Supply, SupplyNumbers } from '@civ-clone/base-supply';
import { Opening } from './registerGlue';
import { Landmarks } from './landmarks';
/** What runs a game's officers, alliances, supply and Emperor: for a page to ask, and to do what a person orders. */
export type Mechanics = {
  alliances: Alliances;
  officers: Officers;
  supply: Supply;
  tokens: HeldTokens;
};
/** `game`'s, once the scenario is registered in it. */
export declare const mechanicsOf: (game?: Game) => Mechanics;
/**
 * A game of the Three Kingdoms: where and when it is played, and what of the scenario's it has. Everything else is every
 *  such game's: the powers, units, buildings and advances, and the rules for officers, alliances, supply and the Emperor.
 */
export type Setting = {
  id: string;
  opening: Opening;
  officers: OfficerRoster;
  /** Where the Emperor is as it opens, or `null` if he is nowhere in it. */
  emperor: Position | null;
  landmarks: Landmarks;
  alliances?: (game: Game) => Pick<AllianceOptions, 'numbers' | 'willing'>;
  supply?: Partial<SupplyNumbers>;
  /** What the setting changes of the content every game has, before anything is placed. */
  content?: (game: Game) => void;
  /** What it asks of whoever plays it, and the rules of its own. */
  story: (game: Game, mechanics: Mechanics) => void;
};
/** The whole of China from 200 to 280: the scenario `three-kingdoms`. */
export declare const CHINA: Setting;
/**
 * Everything `setting` puts into `game`, once: its civilizations in place of Civilization's, its content in place
 *  of Civilization's, the glue that puts its map and opening position in place, its officers, alliances,
 *  supply lines and Emperor, its storylines, and the map's landmarks. Civilization's rules must be loaded first, as a
 *  set that extends `civ1` has them. A game has one setting.
 */
export declare const register: (game?: Game, setting?: Setting) => void;
export default register;
