import { ObjectiveDefinition } from '@civ-clone/core-objective';
import { Alliances } from '@civ-clone/base-alliance';
import Game from '@civ-clone/core-game/Game';
import { Officers } from '@civ-clone/base-officer';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/** The chapter's four steps, by id. */
export declare const STEPS: {
  people: string;
  envoy: string;
  fire: string;
  south: string;
};
/** The condition types of the chapter's own. */
export declare const ENVOY_AT = 'three-kingdoms:envoy-at',
  FLEET_LOST = 'three-kingdoms:fleet-lost',
  HOLDS_PLACES = 'three-kingdoms:holds-places',
  NOTHING_LEFT = 'three-kingdoms:nothing-left';
/** How many ships of `player`'s are afloat. */
export declare const shipsOf: (
  game: Game,
  player: Player | undefined
) => Unit[];
/** How many of Cao Cao's ships are gone, of those that came: none before they do. */
export declare const shipsLost: (game: Game) => number;
/**
 * What is asked of Liu Bei, each once the one before is done.
 *
 * - The people who followed him out of Xinye are brought to Xiakou by way of the Han. Not all can be saved.
 * - Zhuge Liang goes down the river to Chaisang, and Sun Quan throws in with them.
 * - Cao Cao's ships lie chained together at Wulin, and burn when the wind is from the south-east.
 * - And the south is there for the taking. With it he has somewhere to stand, which is where the Three Kingdoms begin.
 */
export declare const OBJECTIVES: ObjectiveDefinition[];
/** Whether `player` has done `step`. */
export declare const hasDone: (
  game: Game,
  player: Player,
  step: string
) => boolean;
/** The chapter's objectives, and what comes of them, into `game`. */
export declare const registerChapterStory: (
  game: Game,
  {
    alliances,
    officers,
  }: {
    alliances: Alliances;
    officers: Officers;
  }
) => void;
export default registerChapterStory;
