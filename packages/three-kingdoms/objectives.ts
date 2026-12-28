import {
  ObjectiveCondition,
  ObjectiveDefinition,
  assignObjectives,
  defineObjectives,
  evaluateObjectives,
  registerObjectives,
} from '@civ-clone/core-objective';
import { Position, Seat, seatOf } from '@civ-clone/core-scenario';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Gold } from '@civ-clone/civ1-treasury/Yields';
import { Hebei, Wei, Wu } from './Civilizations';
import Player from '@civ-clone/core-player/Player';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import World from '@civ-clone/core-world/World';
import scenario from './scenario';

/** The group Wei's storyline is assigned by, and what each of its ids begins with. */
export const WEI_GROUP = 'three-kingdoms-wei';

/** The ids of the rules the storyline adds. */
export const OBJECTIVE_RULES = {
  assign: 'three-kingdoms:players/seated/objectives',
  cityCreated: 'three-kingdoms:city/created/objectives',
  cityCaptured: 'three-kingdoms:city/captured/objectives',
  cityTransferred: 'three-kingdoms:city/transferred/objectives',
};

// A seat of the scenario's by its civilization, and its opening cities: a condition names a city by its tile, and
//  the tile is read from the description, so a city that moves on the map moves here.
const seatFor = (civilization: Seat['civilization']): Seat =>
    scenario.seats.find((seat) => seat.civilization === civilization)!,
  tileOf = (civilization: Seat['civilization'], name: string): Position => {
    const city = seatFor(civilization).cities!.find(
      (candidate) => candidate.name === name
    );

    if (city === undefined) {
      throw new TypeError(
        `${civilization.name} opens with no city called ${name}`
      );
    }

    return { x: city.at.x, y: city.at.y };
  },
  held = (
    civilization: Seat['civilization'],
    name: string
  ): ObjectiveCondition => ({
    type: 'city-held',
    at: tileOf(civilization, name),
  }),
  everyCityOf = (civilization: Seat['civilization']): ObjectiveCondition[] =>
    seatFor(civilization).cities!.map(({ name }) => held(civilization, name));

/**
 * Wei's storyline, from the history of 200 to 208: five steps, each open once the one before is done. What each
 *  asks is plain data the engine checks; its title and its story are the UI package's, by its id
 *  (`Objectives.<id>.title`, `.story` and `.completed`).
 *
 * - Guandu, 200 to 202: Yuan Shao came south with the greater army, and Cao Cao held him at the river until he
 *    died. Here: still hold Xuchang, Luoyang and Chenliu in 202.
 * - Ye, 204: Cao Cao took Yuan Shao's capital from his son Yuan Shang after a siege of six months.
 * - Nanpi, 205: he took the city from Yuan Tan, the eldest son, who died there.
 * - The north, 207: with Bing taken from Gao Gan and the Yuan brothers dead beyond the frontier, all that had been
 *    Yuan Shao's was Cao Cao's. Here: hold all five of Hebei's opening cities.
 * - South, 208: he marched for the Yangtze. Here: hold any one of Wu's opening cities, which he never did.
 *
 * The rewards are kept small. In the computer's hands Wei's cities make about 9 gold a turn in taxes as the game
 *  opens, 23 by turn 60 and 45 to 58 by the end, and a power keeps 100 to 350 in its treasury: each reward is a few
 *  turns' taxes when it is likely to be earned, and all five together are 500.
 */
export const WEI_OBJECTIVES: ObjectiveDefinition[] = [
  {
    id: `${WEI_GROUP}-hold-the-river`,
    group: WEI_GROUP,
    condition: {
      type: 'all-of',
      conditions: [
        held(Wei, 'Xuchang'),
        held(Wei, 'Luoyang'),
        held(Wei, 'Chenliu'),
        { type: 'year-reached', year: 202 },
      ],
    },
    reward: { gold: 50 },
  },
  {
    id: `${WEI_GROUP}-take-ye`,
    group: WEI_GROUP,
    condition: held(Hebei, 'Ye'),
    requires: [`${WEI_GROUP}-hold-the-river`],
    reward: { gold: 75 },
  },
  {
    id: `${WEI_GROUP}-take-nanpi`,
    group: WEI_GROUP,
    condition: held(Hebei, 'Nanpi'),
    requires: [`${WEI_GROUP}-take-ye`],
    reward: { gold: 75 },
  },
  {
    id: `${WEI_GROUP}-unite-the-north`,
    group: WEI_GROUP,
    condition: { type: 'all-of', conditions: everyCityOf(Hebei) },
    requires: [`${WEI_GROUP}-take-nanpi`],
    reward: { gold: 150 },
  },
  {
    id: `${WEI_GROUP}-march-south`,
    group: WEI_GROUP,
    condition: { type: 'any-of', conditions: everyCityOf(Wu) },
    requires: [`${WEI_GROUP}-unite-the-north`],
    reward: { gold: 150 },
  },
];

/** Which civilization's player is set which group of objectives as the game opens. The other powers have none yet. */
export const STORYLINES: [Seat['civilization'], string][] = [[Wei, WEI_GROUP]];

/**
 * The storylines, into `game`: objectives registered with Civilization's gold, the definitions, and the rules that
 *  assign them and check them.
 *
 * The definitions go in as the plugin loads, for a new game and for one a save is loaded into alike: a save holds
 *  each player's records and nothing of what an objective asks. The records are made once everyone is seated, which
 *  only a new game does.
 *
 * No rule here keeps `game`: core-objective finds the game a player is in itself, so a rule processed for another
 *  game that shares these rules (one made to load a save into) reads that game.
 */
export const registerStory = (game: Game): void => {
  registerObjectives(game, { gold: Gold });
  defineObjectives(game, ...WEI_OBJECTIVES);

  // A game made to load a save into shares the rules of the game it was made from: they are in it already.
  if (game.rules.getById(OBJECTIVE_RULES.assign) !== null) {
    return;
  }

  const check = (...players: (Player | null | undefined)[]): void =>
    players.forEach((player): void => {
      if (player) {
        evaluateObjectives(player);
      }
    });

  game.rules.register(
    // Whoever plays the power, a person or the computer: a computer player does nothing about its objectives, and
    //  completes them all the same.
    new Seated(
      OBJECTIVE_RULES.assign,
      new Effect((world: World, players: Player[]): void =>
        players.forEach((player: Player): void => {
          const civilization = seatOf(scenario, player)?.civilization;

          STORYLINES.filter(([of]) => of === civilization).forEach(
            ([, group]) => assignObjectives(player, { group })
          );
        })
      )
    ),
    // A step is done on the turn its city changes hands, and not at the start of the player's next.
    new Created(
      OBJECTIVE_RULES.cityCreated,
      new Effect((city: City): void => check(city.player()))
    ),
    new Captured(
      OBJECTIVE_RULES.cityCaptured,
      new Effect((city: City, by: Player, from: Player): void =>
        check(by, from)
      )
    ),
    new Transferred(
      OBJECTIVE_RULES.cityTransferred,
      new Effect((city: City, to: Player, from: Player): void =>
        check(to, from)
      )
    )
  );
};

export default registerStory;
