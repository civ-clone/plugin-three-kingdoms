import { Alliances } from '@civ-clone/base-alliance';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/** How many Fire Boats Huang Gai has made ready. */
export declare const FIRE_BOATS = 4;
/** Their arrival, by its id, for `ARRIVED_EVENT`. */
export declare const FIRE_BOATS_ARRIVE = 'fire-boats';
/** Whoever plays `civilization`, or `undefined` if they are out of the game. */
export declare const playerOf: (
  game: Game,
  civilization: typeof Civilization
) => Player | undefined;
/** Whether `player` has an ally, which here is each other for Liu Bei and Sun Quan. */
export declare const hasAlly: (game: Game, player: Player) => boolean;
/**
 * Sun Quan is won over: he and Liu Bei are allies, he goes to war with Cao Cao, and boats filled with reeds and oil are
 *  Liu Bei's to send. Had they come to blows before this, they make it up first.
 */
export declare const winOver: (game: Game, alliances: Alliances) => void;
