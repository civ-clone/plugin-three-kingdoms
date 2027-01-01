import { Alliances } from '@civ-clone/base-alliance';
import Game from '@civ-clone/core-game/Game';
import { HeldTokens } from '@civ-clone/base-held-token';
import { Officers } from '@civ-clone/base-officer';
import { Supply } from '@civ-clone/base-supply';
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
 * Everything the scenario puts into `game`, once: its civilizations in place of Civilization's, its content in place
 *  of Civilization's, the glue that puts its map and opening position in place, its officers, alliances,
 *  supply lines and Emperor, its storylines, and the map's landmarks. Civilization's rules must be loaded first, as the set `three-kingdoms` has them.
 */
export declare const register: (game?: Game) => void;
export default register;
