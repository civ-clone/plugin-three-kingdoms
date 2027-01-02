import Game from '@civ-clone/core-game/Game';
/** What a Fire Boat costs, and how far it goes in a turn: as far as the ships it is sent at. */
export declare const FIRE_BOAT_COST = 20,
  FIRE_BOAT_MOVES = 3;
/**
 * How many units a computer player's city keeps in it before it has no use for another. A commandery of the south only
 *  ever has those it began with, as they cared little whose they were and went over one after another.
 */
export declare const GARRISON = 3;
/**
 * What the chapter changes of the scenario's content: nobody moves house in a war, so there are no Migrants to build, and
 *  the people on the road found no city; everything is known that there is to know; and there are boats to burn.
 */
export declare const registerChapterContent: (game: Game) => void;
export default registerChapterContent;
