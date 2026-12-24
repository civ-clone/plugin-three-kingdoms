import { Scenario } from '@civ-clone/core-scenario';
/** The first year, a turn a year, and the year the game ends with. */
export declare const FIRST_YEAR = 200,
  LAST_YEAR = 280;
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
