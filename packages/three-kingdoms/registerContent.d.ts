import Advance from '@civ-clone/core-science/Advance';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Game from '@civ-clone/core-game/Game';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * The advances left to research: ten of Civilization's that matter in the period, and Future Technology, so that
 *  research has somewhere to go once they are known. The rest are taken out. Civilization's classes are kept as they
 *  are: an advance can't be given another name for one game.
 */
export declare const ADVANCES: (typeof Advance)[];
/** With so few advances, each costs this many times what Civilization asks. */
export declare const RESEARCH_COST_MULTIPLIER = 3;
/** The buildings of Civilization's that a city can still build: they need only advances that are kept. */
export declare const CIV1_IMPROVEMENTS_KEPT: (typeof CityImprovement)[];
/** Each unit of the scenario's own: attack, defence, moves, what it costs and the advance a city needs to build it. */
export declare const UNITS: [
  typeof Unit,
  number,
  number,
  number,
  number,
  typeof Advance | null
][];
/** How many land units a Tower Ship carries. */
export declare const TOWER_SHIP_CAPACITY = 3;
/**
 * Each building of the scenario's own: what it costs, the gold it costs a turn, how many unhappy citizens it makes
 *  content, the advance a city needs to build it, and how much a computer player wants it.
 */
export declare const IMPROVEMENTS: [
  typeof CityImprovement,
  number,
  number,
  number,
  typeof Advance,
  number
][];
/**
 * Civilization's content replaced by the scenario's: the advances cut to `ADVANCES` and made dearer, the scenario's
 *  units and buildings with their rules, a strategy that has computer players build Migrants, and everything of
 *  Civilization's but `CIV1_IMPROVEMENTS_KEPT` taken off what a city can build. What is taken out stays known to a
 *  save (core-scenario's `keepOnlyContent` and `removeContent`).
 *
 * It needs Civilization's rules loaded first: it replaces one of them and reads what they registered.
 */
export declare const registerContent: (game: Game) => void;
export default registerContent;
