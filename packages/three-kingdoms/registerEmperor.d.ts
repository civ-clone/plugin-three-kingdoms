import { HeldTokens } from '@civ-clone/base-held-token';
import Game from '@civ-clone/core-game/Game';
import { Position } from '@civ-clone/core-scenario';
/** The Emperor Xian's id. */
export declare const EMPEROR = 'emperor';
/** What the city the court is in makes besides, of gold and of research: half as much again. */
export declare const COURT = 0.5;
/** How many turns there must be between moving him and moving him again. */
export declare const MOVE_EVERY = 5;
/**
 * The Emperor, whom Cao Cao brought to Xuchang in 196. Whoever holds him rules in his name: their officers grow a
 *  little more loyal each turn, past what they'd otherwise be content with, and the city he is in gains by the court.
 *
 * `at` is where he is as the game opens: nowhere, with `null`, in a game played out of his sight.
 */
export declare const registerEmperor: (
  game: Game,
  at?: Position | null
) => HeldTokens;
export default registerEmperor;
