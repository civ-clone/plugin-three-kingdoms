import {
  ObjectiveConditionType,
  ObjectiveDefinition,
} from '@civ-clone/core-objective';
import { Seat } from '@civ-clone/core-scenario';
import Game from '@civ-clone/core-game/Game';
/** The group Wei's storyline is assigned by, and what each of its ids begins with. */
export declare const WEI_GROUP = 'three-kingdoms-wei';
/** The ids of the rules the storyline adds. */
export declare const OBJECTIVE_RULES: {
  assign: string;
  cityCreated: string;
  cityDestroyed: string;
  cityCaptured: string;
  cityTransferred: string;
};
/** The name of the scenario's own condition type: see `heldOrGone`. */
export declare const HELD_OR_GONE = 'three-kingdoms:held-or-gone';
/**
 * A city is the player's, or is no more: `{ type: 'three-kingdoms:held-or-gone', at: { x, y } }` is met when the
 *  player has the city on that tile, and also when no city stands there. While another player has a city there, it
 *  isn't met.
 *
 * core-objective's `city-held` is met only by the first, and under Civilization's rules a city can go for good: a
 *  capture takes a citizen from the city, and one with a single citizen is destroyed by it. A storyline that waited
 *  for such a city to be held would wait for ever. A city destroyed stays in the game's registry, marked
 *  (`City#destroyed()`), so those are passed over here, as core-objective passes them over.
 */
export declare const heldOrGone: ObjectiveConditionType;
/**
 * Wei's storyline, from the history of 200 to 208: five steps, each open once the one before is done. What each
 *  asks is plain data the engine checks; its title and its story are the UI package's, by its id
 *  (`Objectives.<id>.title`, `.story` and `.completed`).
 *
 * - Guandu, 200 to 202: Yuan Shao came south with the greater army, and Cao Cao held him at the river until he
 *    died. Here: in 202 nobody else holds Xuchang, Luoyang or Chenliu.
 * - Ye, 204: Cao Cao took Yuan Shao's capital from his son Yuan Shang after a siege of six months.
 * - Nanpi, 205: he took the city from Yuan Tan, the eldest son, who died there.
 * - The north, 207: with Bing taken from Gao Gan and the Yuan brothers dead beyond the frontier, all that had been
 *    Yuan Shao's was Cao Cao's. Here: all five of Hebei's opening cities.
 * - South, 208: he marched for the Yangtze. Here: any one of Wu's opening cities, which he never took.
 *
 * Every city in it is "held or gone" (`heldOrGone`): taken, or destroyed in the taking, and never in another's hands.
 *
 * The rewards are kept small. In the computer's hands Wei's cities make about 10 gold a turn in taxes as the game
 *  opens, 23 by turn 60 and 45 to 58 by the end, and a power keeps 100 to 350 in its treasury: each reward is a few
 *  turns' taxes when it is likely to be earned, and all five together are 500.
 */
export declare const WEI_OBJECTIVES: ObjectiveDefinition[];
/** Which civilization's player is set which group of objectives as the game opens. The other powers have none yet. */
export declare const STORYLINES: [Seat['civilization'], string][];
/**
 * The storylines, into `game`: objectives registered with Civilization's gold, the definitions, and the rules that
 *  assign them and check them.
 *
 * The definitions go in as the plugin loads, for a new game and for one a save is loaded into alike: a save holds
 *  each player's records and nothing of what an objective asks. The records are made once everyone is seated, which
 *  only a new game does.
 *
 * No rule here keeps `game`: core-objective finds the game a player is in itself, so a rule processed for another
 *  game that shares these rules (one made to load a save into) reads that game.
 */
export declare const registerStory: (game: Game) => void;
export default registerStory;
