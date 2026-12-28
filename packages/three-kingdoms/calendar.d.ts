import { Calendar } from '@civ-clone/core-scenario';
import Game from '@civ-clone/core-game/Game';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * The map the scenario's first version was played on, 40 tiles by 30, by its id (`World#generatorId()`): a save made
 *  then names it.
 */
export declare const FIRST_MAP_ID = "three-kingdoms-test-map";
/** The calendar that went with it: a year a turn, so 280 came with turn 81. */
export declare const FIRST_CALENDAR: Calendar;
/**
 * The calendar `game` runs on: the scenario's, or the first map's for a game that was saved on it. Such a game is
 *  played out as it was begun, a year a turn, and doesn't find itself decades back with 80 turns added.
 */
export declare const calendarOf: (game: Game) => Calendar;
/**
 * The year of a turn, and the game's end in its last year, in place of core-scenario's two rules and by their ids:
 *  those read the scenario's one calendar, and these the calendar of the game (`calendarOf`). The game ends as
 *  core-scenario ends it, with no winner and for `LAST_YEAR_REASON`.
 */
export declare const calendarRules: (game: Game) => Rule[];
export default calendarRules;
