import Game from '@civ-clone/core-game/Game';
/**
 * The scenario's four civilizations, with their leaders, attributes, city names and the leaders' traits, and no
 *  others: Civilization's own are taken out, and stay known to a save. The barbarians register themselves when they
 *  first appear, so they need nothing kept.
 *
 * With every civilization seated none is left over, so a civil war finds nobody to be the rebels and a defeated
 *  power can't come back.
 */
export declare const registerCivilizations: (game: Game) => void;
export default registerCivilizations;
