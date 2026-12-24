import Advance from '@civ-clone/core-science/Advance';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Game from '@civ-clone/core-game/Game';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * The advances left to research: eleven of Civilization's that matter in the period, each of which leads to something
 *  here, and Future Technology, so that research has somewhere to go once they are known. The rest are taken out.
 *  Civilization's classes are kept as they are: an advance can't be given another name for one game.
 *
 * Alphabet leads to Map Making and the Code of Laws; Bronze Working to Halberdiers, Currency and Iron Working;
 *  Ceremonial Burial to the Ancestral Shrine; the Code of Laws, with Ceremonial Burial, to Monarchy, the one
 *  government to change to; Currency to the Marketplace; Horseback Riding to Lancers; Iron Working to Crossbowmen; Map
 *  Making to the Tower Ship; Masonry to City Walls and the Beacon Tower; and Pottery to the Granary.
 */
export declare const ADVANCES: (typeof Advance)[];
/**
 * Takes `ids` out of every rule set that names them. A rule set that names a rule which isn't there is a problem a
 *  host warns of when it loads a save, and Civilization's set of units going obsolete names a rule for every unit.
 *  A set may be declared more than once, and what the registry gives for it then is a sealed sum of them, so each
 *  declaration is changed, and a set left with nothing is taken out.
 */
export declare const dropFromRuleSets: (
  ruleSets: Pick<
    Game['ruleSets'],
    'entries' | 'declarations' | 'unregister' | 'get'
  >,
  ids: string[]
) => void;
/** What Civilization's rule that stops a city at size 10 without an Aqueduct describes itself as. */
export declare const SIZE_LIMIT_DESCRIPTION = 'size_limit';
/** The governments kept: the two Civilization opens with, and the one to change to. */
export declare const GOVERNMENTS: unknown[];
/**
 * What the rate of research costs is multiplied by. Civilization doubles it from AD and raises it again when the
 *  leader is ahead of schedule: both rules are replaced, as a game that opens in 200 would pay both from its first
 *  turn. An advance costs the advances gained in play, plus one, times the rate, times this.
 */
export declare const RESEARCH_RATE_MULTIPLIER = 1.5;
/** Civilization's way to build a road on a River, which needs Bridge Building, and the scenario's, which needs nothing. */
export declare const CIV1_ROAD_ON_RIVER =
    'civ1-world:tile-improvement/available/bridge/Road',
  ROAD_ON_RIVER = 'three-kingdoms:tile-improvement/available/Road/River';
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
 * Civilization's content replaced by the scenario's: the advances cut to `ADVANCES` and their cost set, the scenario's
 *  units and buildings with their rules, a strategy that has computer players build Migrants, and everything of
 *  Civilization's but `CIV1_IMPROVEMENTS_KEPT` taken off what a city can build. What is taken out stays known to a
 *  save (core-scenario's `keepOnlyContent` and `removeContent`).
 *
 * It needs Civilization's rules loaded first: it replaces two of them and reads what they registered.
 */
export declare const registerContent: (game: Game) => void;
export default registerContent;
