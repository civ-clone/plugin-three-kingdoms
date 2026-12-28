import { ObjectiveDefinition } from '@civ-clone/core-objective';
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
/** One step of a storyline, before its cities are in a game: whose cities it is about, and which of them. */
export type Step = {
  id: string;
  /** The power whose opening cities the step names. */
  of: Seat['civilization'];
  /** Their names as the scenario opens them: all of that power's, if not given. */
  cities?: string[];
  /** Whether every one of them is wanted (`all`), or any one (`any`). */
  need: 'all' | 'any';
  /** The year the step waits for, if it waits for one. */
  year?: number;
  gold: number;
};
/**
 * Wei's storyline, from the history of 200 to 208: five steps, each open once the one before is done. Its title and
 *  its story are the UI package's, by its id (`Objectives.<id>.title`, `.story` and `.completed`).
 *
 * - Guandu, 200 to 202: Yuan Shao came south with the greater army, and Cao Cao held him at the river until he
 *    died. Here: in 202 Xuchang, Luoyang and Chenliu are Wei's, or are no more.
 * - Ye, 204: Cao Cao took Yuan Shao's capital from his son Yuan Shang after a siege of six months.
 * - Nanpi, 205: he took the city from Yuan Tan, the eldest son, who died there.
 * - The north, 207: with Bing taken from Gao Gan and the Yuan brothers dead beyond the frontier, all that had been
 *    Yuan Shao's was Cao Cao's. Here: all five of Hebei's opening cities.
 * - South, 208: he marched for the Yangtze. Here: any one of Wu's opening cities, which he never took.
 *
 * A city is "taken" when Wei holds it or it has been destroyed (`orDestroyed`): under Civilization's rules a capture
 *  takes a citizen from a city and destroys one that has only one, and a step that waited for such a city to be held
 *  would wait for ever.
 *
 * The rewards are kept small. In the computer's hands Wei's cities make about 10 gold a turn in taxes as the game
 *  opens, 23 by turn 60 and 45 to 58 by the end, and a power keeps 100 to 350 in its treasury: each reward is a few
 *  turns' taxes when it is likely to be earned, and all five together are 500.
 */
export declare const WEI_STEPS: Step[];
/** Which civilization's player is set which group of objectives as the game opens. The other powers have none yet. */
export declare const STORYLINES: [Seat['civilization'], string][];
/**
 * Wei's storyline as core-objective takes it, for the cities that are in `game`, or `null` while any city it names
 *  isn't there yet.
 *
 * A step names a city by its id, which is the city itself: not its name, which whoever holds it can change, and not
 *  its tile, where another city can be founded once it is destroyed. The id is read from the game
 *  (`cityIdAt`: the first city ever founded on the tile, which is the one the scenario placed), on the tile the
 *  scenario's own description puts the city on. So this can only be asked once the opening is placed, and the
 *  answer is a game's own: the same city has another id in another new game, and the same id after a save and a
 *  load.
 */
export declare const weiObjectives: (
  game: Game
) => ObjectiveDefinition[] | null;
/**
 * Defines the storylines in `game`, from the cities that are in it, and says whether it did. It is called once the
 *  opening is placed in a new game, and again once a save has been loaded: a save holds each player's records and
 *  nothing of what a step asks, and the cities' ids are the save's. Until it is called on a loaded game, the records
 *  are kept as they are and nothing checks them.
 *
 * A host that loads a save into a game other than the one the plugin loaded into (core-save-game's `gameForLoad`)
 *  calls this itself, with that game, after hydrating.
 */
export declare const defineStory: (game: Game) => boolean;
/**
 * The storylines, into `game`: objectives registered with Civilization's gold, and the rules that define them, assign
 *  them and check them.
 *
 * No rule here keeps `game`: core-objective finds the game a player is in itself, so a rule processed for another
 *  game that shares these rules (one made to load a save into) reads that game. The one thing that does keep it is
 *  the listener for the game's own engine saying a save has been loaded, which has nothing else to tell it which game
 *  that was.
 */
export declare const registerStory: (game: Game) => void;
export default registerStory;
