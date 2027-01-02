import { Position, Scenario, Seat } from '@civ-clone/core-scenario';
import Dependencies from '@civ-clone/base-diplomacy/lib/Dependencies';
import Game from '@civ-clone/core-game/Game';
/**
 * The rules of Civilization's that the scenario switches off, by id. `disableById` throws for an id that isn't
 *  registered, so a rule renamed in Civilization's packages stops the plugin loading, and isn't left running.
 */
export declare const SWITCHED_OFF: string[];
/** What base-diplomacy's functions are given: the game's own registries. */
export declare const diplomacyDependencies: (game: Game) => Dependencies;
/** The id of the rule that places the opening position. */
export declare const OPENING_RULE = 'three-kingdoms:players/seated/opening';
/** Where and when a game is played, and what its rules leave out of Civilization's. */
export type Opening = {
  scenario: Scenario;
  /** What each power has seen as the game opens, by its civilization, or `null` when everyone has seen it all. */
  seen: Map<Seat['civilization'], Position[]> | null;
  /** The rules of Civilization's that are switched off, by id. */
  switchedOff: readonly string[];
};
/** China in 200: the whole country, from `scenario`. */
export declare const CHINA_OPENING: Opening;
/**
 * The scenario tied to Civilization's rules: its map, start tiles and calendar (core-scenario's rules), Civilization's
 *  random start switched off, and the opening position placed once everyone is seated.
 *
 * A bad description throws here, as the plugin loads.
 */
export declare const registerGlue: (
  game: Game,
  { scenario, seen, switchedOff }?: Opening
) => void;
export default registerGlue;
