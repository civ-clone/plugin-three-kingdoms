import { Position, Scenario } from '@civ-clone/core-scenario';
/** The first year, how many turns a year has, and the year the game ends with. */
export declare const FIRST_YEAR = 200,
  TURNS_PER_YEAR = 2,
  LAST_YEAR = 280;
/**
 * How many citizens a capital opens with, and every other city. A capture takes a citizen from the city, and destroys
 *  a city that has only one: at these sizes a city can change hands twice and still stand.
 */
export declare const CAPITAL_SIZE = 4,
  CITY_SIZE = 3;
/** How many of each opening city's tiles have a road as the game opens. */
export declare const ROADS_PER_CITY = 3;
/**
 * Whether everyone opens having seen the whole map (the glue reads it). `false` leaves the map dark but for each
 *  power's own country: see `HOME_SEEN`.
 */
export declare const WHOLE_MAP_SEEN = false;
/**
 * How much each power has seen as the game opens: its own country, which is the land round its opening cities and
 *  along the roads that join them (`homeRegion`). A computer player knows of no city site on land it hasn't seen,
 *  and a garrison sees one tile, so with nothing seen its Migrants wander.
 *
 * - `city` and `road` are how far from a city, and from a road joining two of them, a tile can be and still be
 *    seen, in tiles as the crow flies.
 * - `fade` is how many tiles the edge wavers over: everything nearer than the reach less `fade` is seen, and beyond
 *    that it depends on the tile.
 *
 * Chenliu and Ye are five tiles apart, so Wei and Hebei, who open at war, each open having seen that city of the
 *  other's.
 */
export declare const HOME_SEEN: {
  city: number;
  road: number;
  fade: number;
};
/**
 * The tiles a power has seen as the game opens, given its opening cities and the tiles of the roads between them.
 *
 * - **Round, and joined up.** A tile is seen if it is near enough to a city or to a road between two of the
 *    power's cities (`HOME_SEEN`), measured as the crow flies, so the country is one piece and not a square round
 *    each city with dark land between them.
 * - **A ragged edge.** How near is near enough wavers from tile to tile over the last `HOME_SEEN.fade` tiles, by a
 *    pattern that depends only on where the tile is. It is the same in every game, and nothing is random.
 * - **No holes.** Unseen land that the power's seen land closes in on every side is seen too.
 *
 * Sea counts as land does.
 */
export declare const homeRegion: (
  cities: Position[],
  roads?: Position[]
) => Position[];
/**
 * The scenario: four powers on the map of China, each with five cities where they stood, in 200, the year Cao Cao
 *  and Yuan Shao fought for the north at Guandu and Sun Quan succeeded his brother. Wei and Hebei open at war across
 *  the Yellow River, and everyone else is at peace with everyone. Two turns are a year, and it ends with 280, the
 *  year Wu fell.
 *
 * History is telescoped. The powers carry the names of the states their founders' successors proclaimed between 220
 *  and 229. Cao Cao's cities and Yuan Shao's are what each held in 200, and Sun Quan's what he inherited that year,
 *  but with his capital at Jianye, which he moved to in 211. Liu Bei has what he held from 214 to 219: in 200 he was
 *  a guest in Yuan Shao's camp, and the west was Liu Zhang's and Zhang Lu's. The lands between them, which were
 *  other warlords', stand empty.
 */
export declare const scenario: Scenario;
/** What each power has seen as the game opens, by its civilization: see `homeRegion`. */
export declare const HOME_REGIONS: Map<
  typeof import('@civ-clone/core-civilization/Civilization').Civilization,
  Position[]
>;
export default scenario;
