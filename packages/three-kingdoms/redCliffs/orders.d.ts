import { Order } from '@civ-clone/base-battle';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** The engine event for Cao Cao's army come over the river: `(player, units)`. */
export declare const ARMY_CROSSED = 'red-cliffs:army-crossed';
/** How long Cao Cao's horsemen are after Liu Bei's people, and how far from one they'll go for them. */
export declare const CHASED_UNTIL = 9,
  CHASED_FROM = 9;
/** Whether Cao Cao has lost too many ships to go on. */
export declare const isBroken: (game: Game) => boolean;
/** What the computer's armies do in the chapter, turn by turn: worked out afresh each time, so a saved game goes on. */
export declare const orderFor: (game: Game, unit: Unit) => Order | null;
/** Cao Cao's army goes over the river in its ships, once it has waited long enough and has the ships for it. */
export declare const crossTheRiver: (game: Game, wei: Player) => void;
/** The army breaks camp, to go back to Jiangling: soldiers who have dug in are asked for no orders until they are roused. */
export declare const breakCamp: (game: Game, wei: Player) => void;
/** The chapter's orders, the crossing, and the camp broken if there is to be none, into `game`. */
export declare const registerChapterOrders: (game: Game) => void;
export default registerChapterOrders;
