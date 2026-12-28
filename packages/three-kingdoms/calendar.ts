import {
  Calendar,
  LAST_YEAR_REASON,
  scenarioRuleIds,
  yearOf,
} from '@civ-clone/core-scenario';
import scenario, { FIRST_YEAR, LAST_YEAR } from './scenario';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import Game from '@civ-clone/core-game/Game';
import High from '@civ-clone/core-rule/Priorities/High';
import Rule from '@civ-clone/core-rule/Rule';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import World from '@civ-clone/core-world/World';
import Year from '@civ-clone/core-game-year/Rules/Year';
import endGame from '@civ-clone/core-turn-based-game/lib/endGame';

/**
 * The map the scenario's first version was played on, 40 tiles by 30, by its id (`World#generatorId()`): a save made
 *  then names it.
 */
export const FIRST_MAP_ID = 'three-kingdoms-test-map';

/** The calendar that went with it: a year a turn, so 280 came with turn 81. */
export const FIRST_CALENDAR: Calendar = {
  firstYear: FIRST_YEAR,
  yearsPerTurn: 1,
  lastYear: LAST_YEAR,
};

// The world a game is played on, once anything stands on it. A game holds no world of its own to ask.
const worldOf = (game: Game): World | null => {
  const [city] = game.cities.entries();

  if (city !== undefined) {
    return city.tile().map();
  }

  const [unit] = game.units.entries();

  return unit?.tile().map() ?? null;
};

/**
 * The calendar `game` runs on: the scenario's, or the first map's for a game that was saved on it. Such a game is
 *  played out as it was begun, a year a turn, and doesn't find itself decades back with 80 turns added.
 */
export const calendarOf = (game: Game): Calendar =>
  worldOf(game)?.generatorId() === FIRST_MAP_ID
    ? FIRST_CALENDAR
    : scenario.calendar!;

/**
 * The year of a turn, and the game's end in its last year, in place of core-scenario's two rules and by their ids:
 *  those read the scenario's one calendar, and these the calendar of the game (`calendarOf`). The game ends as
 *  core-scenario ends it, with no winner and for `LAST_YEAR_REASON`.
 */
export const calendarRules = (game: Game): Rule[] => {
  const ids = scenarioRuleIds(scenario.id);

  return [
    new Year(
      ids.year,
      new High(),
      new Effect((turn: number): number => yearOf(calendarOf(game), turn))
    ),
    new End(
      ids.lastYear,
      new Criterion(
        (turn: Turn): boolean =>
          game.year.value(turn.value()) >= calendarOf(game).lastYear!
      ),
      new Effect((turn: Turn): void => {
        endGame(LAST_YEAR_REASON, null, game.gameResult, game.rules, turn);
      })
    ),
  ];
};

export default calendarRules;
