import Game from '@civ-clone/core-game/Game';
/**
 * Everything the scenario puts into `game`, once: its civilizations in place of Civilization's, its content in place
 *  of Civilization's, the glue that puts its map and opening position in place, its storylines, and the map's landmarks. Civilization's rules must be
 *  loaded first, as the set `three-kingdoms` has them.
 */
export declare const register: (game?: Game) => void;
export default register;
