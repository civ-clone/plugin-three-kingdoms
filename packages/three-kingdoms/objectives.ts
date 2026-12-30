import {
  ObjectiveCondition,
  ObjectiveDefinition,
  assignObjectives,
  cityIdAt,
  defineObjectives,
  evaluateObjectives,
  gameOf,
  registerObjectives,
} from '@civ-clone/core-objective';
import { Hebei, Shu, Wei, Wu } from './Civilizations';
import { Seat, seatOf } from '@civ-clone/core-scenario';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Gold } from '@civ-clone/civ1-treasury/Yields';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import World from '@civ-clone/core-world/World';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import scenario from './scenario';

/** The group each power's storyline is assigned by, and what each of its ids begins with. */
export const WEI_GROUP = 'three-kingdoms-wei',
  HEBEI_GROUP = 'three-kingdoms-hebei',
  SHU_GROUP = 'three-kingdoms-shu',
  WU_GROUP = 'three-kingdoms-wu';

/** The ids of the rules the storylines add. */
export const OBJECTIVE_RULES = {
  assign: 'three-kingdoms:players/seated/objectives',
  cityCreated: 'three-kingdoms:city/created/objectives',
  cityDestroyed: 'three-kingdoms:city/destroyed/objectives',
  cityCaptured: 'three-kingdoms:city/captured/objectives',
  cityTransferred: 'three-kingdoms:city/transferred/objectives',
};

/** One step of a storyline, before its cities are in a game: what it asks, and what it gives. */
export type Step = {
  id: string;
  gold: number;
} & (
  | {
      /** The power whose opening cities the step names. */
      of: Seat['civilization'];
      /** Their names as the scenario opens them: all of that power's, if not given. */
      cities?: string[];
      /** Whether every one of them is wanted (`all`), or any one (`any`). */
      need: 'all' | 'any';
      /** The year the step waits for, if it waits for one. */
      year?: number;
    }
  /** How many cities the player is to have, wherever they are. */
  | { own: number }
  /** How many of one of the scenario's units the player is to have at once, by its class's name. */
  | { unit: 'Crossbowman' | 'TowerShip'; count: number }
);

/**
 * Wei's storyline, from the history of 200 to 208: five steps, each open once the one before is done. Its title and
 *  its story are the UI package's, by its id (`Objectives.<id>.title`, `.story` and `.completed`).
 *
 * - Guandu, 200 to 202: Yuan Shao came south with the greater army, and Cao Cao held him at the river until he
 *    died. Here: in 202 Xuchang, Luoyang and Chenliu are Wei's, or are no more.
 * - Ye, 204: Cao Cao took Yuan Shao's capital from his son Yuan Shang after a siege of six months.
 * - Nanpi, 205: he took the city from Yuan Tan, the eldest son, who died there.
 * - The north, 207: with Bing taken from Gao Gan and the Yuan brothers dead beyond the frontier, all that had been
 *    Yuan Shao's was Cao Cao's. Here: all five of Hebei's opening cities.
 * - South, 208: he marched for the Yangtze. Here: any one of Wu's opening cities, which he never took.
 *
 * A city is "taken" when Wei holds it or it has been destroyed (`orDestroyed`): under Civilization's rules a capture
 *  takes a citizen from a city and destroys one that has only one, and a step that waited for such a city to be held
 *  would wait for ever.
 *
 * The rewards are kept small. In the computer's hands Wei's cities make about 10 gold a turn in taxes as the game
 *  opens, 23 by turn 60 and 45 to 58 by the end, and a power keeps 100 to 350 in its treasury: each reward is a few
 *  turns' taxes when it is likely to be earned, and all five together are 500.
 */
export const WEI_STEPS: Step[] = [
  {
    id: `${WEI_GROUP}-hold-the-river`,
    of: Wei,
    cities: ['Xuchang', 'Luoyang', 'Chenliu'],
    need: 'all',
    year: 202,
    gold: 50,
  },
  {
    id: `${WEI_GROUP}-take-ye`,
    of: Hebei,
    cities: ['Ye'],
    need: 'all',
    gold: 75,
  },
  {
    id: `${WEI_GROUP}-take-nanpi`,
    of: Hebei,
    cities: ['Nanpi'],
    need: 'all',
    gold: 75,
  },
  { id: `${WEI_GROUP}-unite-the-north`, of: Hebei, need: 'all', gold: 150 },
  { id: `${WEI_GROUP}-march-south`, of: Wu, need: 'any', gold: 150 },
];

/**
 * Hebei's storyline: the war Yuan Shao began in 200, as he meant it to go. The history is of what he set out to do and
 *  didn't, so what is said once a step is done tells how it went for him.
 *
 * - Chenliu, 200: he crossed the Yellow River with the greater army, and was stopped at Guandu, west of the city.
 * - Xuchang: the Emperor was there, in Cao Cao's hands. Xu You urged a dash for it while Cao Cao was at Guandu, and
 *    Yuan Shao wouldn't.
 * - Luoyang: the capital Dong Zhuo burned in 190, when Yuan Shao led the league against him.
 * - The Central Plains: all five of Wei's opening cities.
 * - Jianye: the south, which was Sun Quan's from that year.
 *
 * Its rewards are Wei's, as its cities make what Wei's do.
 */
export const HEBEI_STEPS: Step[] = [
  {
    id: `${HEBEI_GROUP}-take-chenliu`,
    of: Wei,
    cities: ['Chenliu'],
    need: 'all',
    gold: 50,
  },
  {
    id: `${HEBEI_GROUP}-take-xuchang`,
    of: Wei,
    cities: ['Xuchang'],
    need: 'all',
    gold: 75,
  },
  {
    id: `${HEBEI_GROUP}-take-luoyang`,
    of: Wei,
    cities: ['Luoyang'],
    need: 'all',
    gold: 75,
  },
  {
    id: `${HEBEI_GROUP}-win-the-central-plains`,
    of: Wei,
    need: 'all',
    gold: 150,
  },
  {
    id: `${HEBEI_GROUP}-take-jianye`,
    of: Wu,
    cities: ['Jianye'],
    need: 'all',
    gold: 150,
  },
];

/**
 * Shu's storyline, from the plan Zhuge Liang gave Liu Bei in 207: hold the west, keep the peace with Sun Quan, and
 *  when the time comes strike north, at Wan and Luoyang. Liu Bei opens with the west in his hands, some years early
 *  (see `scenario`), so the story starts with what he did once he had it, and its dates are brought forward too.
 *
 * - The west: seven cities, two more than it opens with, on land nobody holds. In the computer's hands Shu has seven
 *    by about 206.
 * - Hanzhong: in 210 Nanzheng is Shu's, or is no more. Liu Bei fought Cao Cao for it from 217 to 219.
 * - Crossbowmen: four. Zhuge Liang is remembered for improving the crossbow. They need Iron Working, which Shu
 *    doesn't open with.
 * - Wancheng: the first half of the blow. Guan Yu got as far as Fancheng, south of it, in 219.
 * - Luoyang: the second. Zhuge Liang marched north five times from 228 to 234 and never came near it.
 *
 * Shu's cities and Wu's make about half what Wei's and Hebei's do in taxes, 4 to 12 gold a turn up to 225, so the
 *  five rewards of each are 350 together and not 500.
 */
export const SHU_STEPS: Step[] = [
  { id: `${SHU_GROUP}-settle-the-west`, own: 7, gold: 40 },
  {
    id: `${SHU_GROUP}-hold-hanzhong`,
    of: Shu,
    cities: ['Nanzheng'],
    need: 'all',
    year: 210,
    gold: 50,
  },
  {
    id: `${SHU_GROUP}-raise-the-crossbows`,
    unit: 'Crossbowman',
    count: 4,
    gold: 60,
  },
  {
    id: `${SHU_GROUP}-take-wancheng`,
    of: Wei,
    cities: ['Wancheng'],
    need: 'all',
    gold: 100,
  },
  {
    id: `${SHU_GROUP}-take-luoyang`,
    of: Wei,
    cities: ['Luoyang'],
    need: 'all',
    gold: 100,
  },
];

/**
 * Wu's storyline, from Sun Quan's first thirty years.
 *
 * - The south: seven cities, two more than it opens with. He succeeded his brother in 200 at eighteen, with only
 *    part of the country south of the Yangtze obeying him.
 * - The Yangtze, 208: when that year comes Jianye and Chaisang are Wu's, or are no more. It is the year of the Red
 *    Cliffs, and Chaisang is where he was when he resolved to fight.
 * - The fleet: three Tower Ships at once, for which Wu opens knowing Map Making. Of its opening cities only Shanyin is
 *    on the sea: Wuxian and Chaisang build them too, for the lakes they stand on. The step comes after the one with a
 *    date, which would otherwise have passed before most players had the ships, and be done before it was read.
 * - Baidi: the mouth of the gorges. In 219 he took Jing from Guan Yu, and in 222 his general Lu Xun beat Liu Bei back
 *    to Baidi and left it at that.
 * - Xiapi: the chief city of Xu, which he thought of taking in 219. Lü Meng told him it could be taken and not held.
 */
export const WU_STEPS: Step[] = [
  { id: `${WU_GROUP}-settle-the-south`, own: 7, gold: 40 },
  {
    id: `${WU_GROUP}-hold-the-yangtze`,
    of: Wu,
    cities: ['Jianye', 'Chaisang'],
    need: 'all',
    year: 208,
    gold: 50,
  },
  {
    id: `${WU_GROUP}-build-the-fleet`,
    unit: 'TowerShip',
    count: 3,
    gold: 60,
  },
  {
    id: `${WU_GROUP}-take-baidi`,
    of: Shu,
    cities: ['Baidi'],
    need: 'all',
    gold: 100,
  },
  {
    id: `${WU_GROUP}-take-xiapi`,
    of: Wei,
    cities: ['Xiapi'],
    need: 'all',
    gold: 100,
  },
];

/** A power's storyline: whose player is set it, the group it is assigned by, and its steps in order. */
export type Storyline = {
  civilization: Seat['civilization'];
  group: string;
  steps: Step[];
};

/** Every storyline: one for each of the four powers. */
export const STORYLINES: Storyline[] = [
  { civilization: Wei, group: WEI_GROUP, steps: WEI_STEPS },
  { civilization: Hebei, group: HEBEI_GROUP, steps: HEBEI_STEPS },
  { civilization: Shu, group: SHU_GROUP, steps: SHU_STEPS },
  { civilization: Wu, group: WU_GROUP, steps: WU_STEPS },
];

// What a step asks, as core-objective takes it, or `null` while a city it names isn't in `game` yet.
const conditionOf = (game: Game, step: Step): ObjectiveCondition | null => {
  if ('own' in step) {
    return { type: 'cities-owned', count: step.own };
  }

  if ('unit' in step) {
    return { type: 'units-owned', unit: step.unit, count: step.count };
  }

  const opening = scenario.seats.find((seat) => seat.civilization === step.of)!
      .cities!,
    conditions: ObjectiveCondition[] = [];

  for (const name of step.cities ?? opening.map((city) => city.name)) {
    const placed = opening.find((city) => city.name === name);

    if (placed === undefined) {
      throw new TypeError(`${step.of.name} opens with no city called ${name}`);
    }

    const city = cityIdAt(game, placed.at);

    if (city === null) {
      return null;
    }

    conditions.push({ type: 'city-held', city, orDestroyed: true });
  }

  if (step.year !== undefined) {
    conditions.push({ type: 'year-reached', year: step.year });
  }

  return conditions.length === 1
    ? conditions[0]!
    : { type: step.need === 'all' ? 'all-of' : 'any-of', conditions };
};

/**
 * A storyline as core-objective takes it, for the cities that are in `game`, or `null` while any city it names isn't
 *  there yet.
 *
 * A step names a city by its id, which is the city itself: not its name, which whoever holds it can change, and not
 *  its tile, where another city can be founded once it is destroyed. The id is read from the game
 *  (`cityIdAt`: the first city ever founded on the tile, which is the one the scenario placed), on the tile the
 *  scenario's own description puts the city on. So this can only be asked once the opening is placed, and the
 *  answer is a game's own: the same city has another id in another new game, and the same id after a save and a
 *  load.
 */
export const storyObjectives = (
  game: Game,
  { group, steps }: Storyline
): ObjectiveDefinition[] | null => {
  const definitions: ObjectiveDefinition[] = [];

  for (const [index, step] of steps.entries()) {
    const condition = conditionOf(game, step);

    if (condition === null) {
      return null;
    }

    definitions.push({
      id: step.id,
      group,
      condition,
      ...(index === 0 ? {} : { requires: [steps[index - 1]!.id] }),
      reward: { gold: step.gold },
    });
  }

  return definitions;
};

/**
 * Defines the storylines in `game`, from the cities that are in it, and says whether it did. It is called once the
 *  opening is placed in a new game, and again once a save has been loaded: a save holds each player's records and
 *  nothing of what a step asks, and the cities' ids are the save's. Until it is called on a loaded game, the records
 *  are kept as they are and nothing checks them.
 *
 * A host that loads a save into a game other than the one the plugin loaded into (core-save-game's `gameForLoad`)
 *  calls this itself, with that game, after hydrating.
 */
export const defineStory = (game: Game): boolean => {
  const stories = STORYLINES.map((storyline) =>
    storyObjectives(game, storyline)
  );

  if (
    !stories.every((story): story is ObjectiveDefinition[] => story !== null)
  ) {
    return false;
  }

  defineObjectives(game, ...stories.flat());

  return true;
};

/**
 * The storylines, into `game`: objectives registered with Civilization's gold, and the rules that define them, assign
 *  them and check them.
 *
 * No rule here keeps `game`: core-objective finds the game a player is in itself, so a rule processed for another
 *  game that shares these rules (one made to load a save into) reads that game. The one thing that does keep it is
 *  the listener for the game's own engine saying a save has been loaded, which has nothing else to tell it which game
 *  that was.
 */
export const registerStory = (game: Game): void => {
  registerObjectives(game, { gold: Gold });

  // A game made to load a save into shares the rules of the game it was made from: they are in it already.
  if (game.rules.getById(OBJECTIVE_RULES.assign) !== null) {
    return;
  }

  // A save loaded into this game: its cities are in it now, with the ids they were saved with.
  game.engine.on('game:loaded', (): void => {
    defineStory(game);
  });

  const check = (...players: (Player | null | undefined)[]): void =>
    players.forEach((player): void => {
      if (player) {
        evaluateObjectives(player);
      }
    });

  game.rules.register(
    // Once everyone is seated, and after the opening is placed (`Low`), in a new game.
    //
    // A person who plays a power is set its storyline, and not the computer: a computer player does nothing about
    //  its objectives and would be paid for those that complete themselves. Whether a
    //  person plays it is read from the player's client, as Civilization's own rules read it (`isHuman`): a host
    //  registers the client before the player. A loaded game assigns nothing: the records are in the save, and stay
    //  with the player.
    new Seated(
      OBJECTIVE_RULES.assign,
      new Low(),
      new Effect((world: World, players: Player[]): void => {
        const playing = players
          .map((player: Player): Game | null => gameOf(player))
          .find((found): found is Game => found !== null);

        // With no opening placed (the game was refused) there are no cities to name, and nothing to set anyone.
        if (playing === undefined || !defineStory(playing)) {
          return;
        }

        players.forEach((player: Player): void => {
          const civilization = seatOf(scenario, player)?.civilization;

          if (!isHuman(player, playing.clients)) {
            return;
          }

          STORYLINES.filter(
            (storyline) => storyline.civilization === civilization
          ).forEach(({ group }) => assignObjectives(player, { group }));
        });
      })
    ),
    // A step is done on the turn its city changes hands, and not at the start of the player's next.
    new Created(
      OBJECTIVE_RULES.cityCreated,
      new Effect((city: City): void => check(city.player()))
    ),
    // A city destroyed is gone for whoever was to take it, whoever destroyed it.
    new Destroyed(
      OBJECTIVE_RULES.cityDestroyed,
      new Effect((city: City): void =>
        check(...(gameOf(city.player())?.players.entries() ?? []))
      )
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
