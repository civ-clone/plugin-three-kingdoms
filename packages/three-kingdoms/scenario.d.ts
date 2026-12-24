import { Scenario } from '@civ-clone/core-scenario';
/** The first year, a turn a year, and the year the game ends with. */
export declare const FIRST_YEAR = 200,
  LAST_YEAR = 280;
/** How many of each opening city's tiles have a road as the game opens, and how near two cities are to be joined. */
export declare const ROADS_PER_CITY = 3,
  JOINED_WITHIN = 6;
/**
 * Whether everyone opens having seen the whole map (the glue reads it). The lie of the land was no secret, and a
 *  computer player knows of no city site on land it hasn't seen: without this its Migrants wander for twenty turns
 *  before they found a city. `false` leaves each power with what its cities and units see.
 */
export declare const WHOLE_MAP_SEEN = true;
/**
 * The scenario: four powers on the placeholder map, each with two cities, in 200, the year Cao Cao and Yuan Shao
 *  fought for the north at Guandu and Sun Quan succeeded his brother. Wei and Hebei open at war across the Yellow
 *  River, and everyone else is at peace with everyone. It ends with 280, the year Wu fell.
 *
 * History is telescoped: the powers carry the names of the states their founders' successors proclaimed between 220
 *  and 229, and Liu Bei holds the west fourteen years early.
 */
export declare const scenario: Scenario;
export default scenario;
