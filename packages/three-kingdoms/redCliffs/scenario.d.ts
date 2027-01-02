import { Scenario } from '@civ-clone/core-scenario';
/** Begins the id of every rule and objective of the chapter, and is the id of its set. */
export declare const ID = 'three-kingdoms-red-cliffs';
/** Why the chapter ends when all it asks is done, and when it can't be any more. */
export declare const WON_REASON = 'three-kingdoms-red-cliffs-won',
  LOST_REASON = 'three-kingdoms-red-cliffs-lost';
/** How many days a turn is, and when Cao Cao's ships come down from Jiangling, his army after them, and across. */
export declare const DAYS_PER_TURN = 5,
  FLEET_SAILS = 8,
  ARMY_CAMPS = 14,
  ARMY_CROSSES = 32;
/** The fleet's arrival, by its id. */
export declare const FLEET = 'fleet';
/** How many ships Cao Cao has, and how many of them he can lose and still think of crossing. */
export declare const SHIPS = 10,
  SHIPS_TO_BURN = 6;
/** How many of Liu Bei's people there are on the road, and how many have to be brought to safety. */
export declare const PEOPLE = 8,
  PEOPLE_TO_SAVE = 3;
/**
 * Red Cliffs, from October 208 to the autumn of 209. Cao Cao has Jing province from Liu Biao's son without a fight, and
 *  his horsemen are on the heels of Liu Bei, who has a crowd of people with him and is making for the Han, where Guan Yu
 *  has the ships. From there it is down to Xiakou, and to Sun Quan for an alliance; then the fire on the river; then,
 *  while the others fight over Jiangling, the four commanderies of the south.
 *
 * History is followed, and the novel where it says more. Two things are bent. The four commanderies had gone over to
 *  Cao Cao in name, and here he has a few soldiers in each. And Xiakou was held by Liu Biao's other son, Liu Qi, who was
 *  Liu Bei's friend: it is Liu Bei's.
 */
export declare const scenario: Scenario;
export default scenario;
