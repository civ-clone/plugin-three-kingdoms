import { Setting } from '../register';
import { Fire } from '@civ-clone/base-fire-attack';
import Game from '@civ-clone/core-game/Game';
/**
 * The rules of Civilization's that the chapter switches off besides the scenario's: how it ends is its objectives' to
 *  say, no town grows or starves in ten months, and one that is taken is the same town after it.
 */
export declare const CHAPTER_SWITCHED_OFF: string[];
/** The fires that can be lit in `game`, and its wind, for a page to ask: `null` in a game that isn't the chapter. */
export declare const fireIn: (game: Game) => Fire | null;
/** Red Cliffs, the campaign's chapter for 208. */
export declare const RED_CLIFFS: Setting;
export default RED_CLIFFS;
