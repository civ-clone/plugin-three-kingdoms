import { Scenario } from '@civ-clone/core-scenario';
/** The first year, how many turns a year has, and the year the game ends with. */
export declare const FIRST_YEAR = 200,
  TURNS_PER_YEAR = 2,
  LAST_YEAR = 280;
/** How many citizens a capital opens with, and every other city. */
export declare const CAPITAL_SIZE = 3,
  CITY_SIZE = 2;
/** How many of each opening city's tiles have a road as the game opens. */
export declare const ROADS_PER_CITY = 3;
/**
 * Whether everyone opens having seen the whole map (the glue reads it). `false` leaves the map dark but for each
 *  power's own country: see `HOME_SEEN_WITHIN`.
 */
export declare const WHOLE_MAP_SEEN = false;
/**
 * How much each power has seen as the game opens: every tile within this many of one of its opening cities, its
 *  own country and whatever of a neighbour's lies that near. Chenliu and Ye are five tiles apart, so Wei and Hebei,
 *  who open at war, each open having seen that city of the other's. A computer player knows of no city site on land it hasn't seen, and a garrison sees one tile, so
 *  with nothing seen its Migrants wander. Zero leaves each power with only what its cities and units see.
 */
export declare const HOME_SEEN_WITHIN = 6;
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
export default scenario;
