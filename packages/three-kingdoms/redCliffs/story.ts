import { ENVOY } from './officers';
import {
  FLEET,
  ID,
  LOST_REASON,
  PEOPLE_TO_SAVE,
  SHIPS,
  SHIPS_TO_BURN,
  WON_REASON,
  scenario,
} from './scenario';
import {
  ObjectiveCompleted,
  ObjectiveConditionType,
  ObjectiveDefinition,
  PlayerObjective,
  advanceObjective,
  assignObjectives,
  defineObjectives,
  evaluateObjectives,
  gameOf,
  playerObjectivesOf,
  registerConditionType,
  registerObjectives,
} from '@civ-clone/core-objective';
import { Position, arrivalsCome, seatOf } from '@civ-clone/core-scenario';
import { SOUTHERN_COMMANDERIES, at } from './places';
import { Alliances } from '@civ-clone/base-alliance';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Gold } from '@civ-clone/civ1-treasury/Yields';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { Officers } from '@civ-clone/base-officer';
import Player from '@civ-clone/core-player/Player';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import { TowerShip } from '../Units';
import Unit from '@civ-clone/core-unit/Unit';
import { Wei } from '../Civilizations';
import World from '@civ-clone/core-world/World';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { onTheRoad, peopleRules } from './people';
import { playerOf, winOver } from './alliance';

/** The chapter's four steps, by id. */
export const STEPS = {
  people: `${ID}-bring-the-people`,
  envoy: `${ID}-win-sun-quan`,
  fire: `${ID}-burn-the-fleet`,
  south: `${ID}-take-the-south`,
};

/** The condition types of the chapter's own. */
export const ENVOY_AT = 'three-kingdoms:envoy-at',
  FLEET_LOST = 'three-kingdoms:fleet-lost',
  HOLDS_PLACES = 'three-kingdoms:holds-places',
  NOTHING_LEFT = 'three-kingdoms:nothing-left';

/** How many ships of `player`'s are afloat. */
export const shipsOf = (game: Game, player: Player | undefined): Unit[] =>
  player === undefined
    ? []
    : game.units
        .getByPlayer(player)
        .filter(
          (unit: Unit): boolean =>
            unit instanceof TowerShip && !unit.destroyed()
        );

const isPlace = (place: any): place is Position =>
  [place?.x, place?.y].every((value) => Number.isInteger(value) && value >= 0);

/** How many of Cao Cao's ships are gone, of those that came: none before they do. */
export const shipsLost = (game: Game): number =>
  game.extension(arrivalsCome).has(FLEET)
    ? Math.max(0, SHIPS - shipsOf(game, playerOf(game, Wei)).length)
    : 0;

const conditionTypes = (officers: Officers): ObjectiveConditionType[] => [
  {
    name: ENVOY_AT,
    parameters: ['officer', 'x', 'y'],
    check: ({ officer, x, y }) =>
      typeof officer === 'string' && isPlace({ x, y })
        ? []
        : ['needs `officer`, an officer’s id, and `x` and `y`, a tile’s'],
    evaluate: ({ officer: id, x, y }, { player }) => {
      const serving = officers
          .registry()
          .getByPlayer(player)
          .filter((one) => one.captor() === null),
        named = serving.filter((one) => one.officer() === id);

      return {
        // Anyone else may go if that one is dead, taken or gone over.
        current: Number(
          (named.length > 0 ? named : serving).some((one): boolean => {
            const tile = officers.tileOf(one);

            return (
              tile !== null &&
              Math.abs(tile.x() - (x as number)) <= 1 &&
              Math.abs(tile.y() - (y as number)) <= 1
            );
          })
        ),
        target: 1,
      };
    },
  },
  {
    name: FLEET_LOST,
    parameters: ['count'],
    check: ({ count }) =>
      Number.isInteger(count) && (count as number) > 0
        ? []
        : ['needs `count`, a whole number above nought'],
    evaluate: ({ count }, { game }) => ({
      current: Math.min(shipsLost(game), count as number),
      target: count as number,
    }),
  },
  {
    name: HOLDS_PLACES,
    parameters: ['places'],
    check: ({ places }) =>
      Array.isArray(places) && places.length > 0 && places.every(isPlace)
        ? []
        : ['needs `places`, a list of `{ x, y }`'],
    evaluate: ({ places }, { game, player }) => ({
      current: (places as Position[]).filter(({ x, y }) =>
        game.cities
          .getByPlayer(player)
          .some(
            (city: City): boolean =>
              !city.destroyed() &&
              city.tile().x() === x &&
              city.tile().y() === y
          )
      ).length,
      target: (places as Position[]).length,
    }),
  },
  {
    // No town left; or, while there are people to bring in (`people`), too few on the road and in safety together.
    name: NOTHING_LEFT,
    parameters: ['people', 'objective'],
    check: ({ people, objective }) =>
      (people === undefined) === (objective === undefined)
        ? []
        : ['needs both of `people` and `objective`, or neither'],
    evaluate: ({ people, objective }, { game, player }) => ({
      current: Number(
        game.cities
          .getByPlayer(player)
          .every((city: City): boolean => city.destroyed()) ||
          (people !== undefined &&
            onTheRoad(game, player).length +
              (playerObjectivesOf(player, game).find(
                ({ id }) => id === objective
              )?.progress.current ?? 0) <
              (people as number))
      ),
      target: 1,
    }),
  },
];

const ending = {
  failsWhen: { type: NOTHING_LEFT },
  failureEndsGame: { reason: LOST_REASON },
};

/**
 * What is asked of Liu Bei, each once the one before is done.
 *
 * - The people who followed him out of Xinye are brought to Xiakou by way of the Han. Not all can be saved.
 * - Zhuge Liang goes down the river to Chaisang, and Sun Quan throws in with them.
 * - Cao Cao's ships lie chained together at Wulin, and burn when the wind is from the south-east.
 * - And the south is there for the taking. With it he has somewhere to stand, which is where the Three Kingdoms begin.
 */
export const OBJECTIVES: ObjectiveDefinition[] = [
  {
    id: STEPS.people,
    group: ID,
    condition: { type: 'counted', count: PEOPLE_TO_SAVE },
    ...ending,
    failsWhen: {
      type: NOTHING_LEFT,
      people: PEOPLE_TO_SAVE,
      objective: STEPS.people,
    },
  },
  {
    id: STEPS.envoy,
    group: ID,
    condition: { type: ENVOY_AT, officer: ENVOY, ...at('Chaisang') },
    requires: [STEPS.people],
    ...ending,
  },
  {
    id: STEPS.fire,
    group: ID,
    condition: { type: FLEET_LOST, count: SHIPS_TO_BURN },
    requires: [STEPS.envoy],
    ...ending,
  },
  {
    id: STEPS.south,
    group: ID,
    condition: { type: HOLDS_PLACES, places: SOUTHERN_COMMANDERIES },
    requires: [STEPS.fire],
    ...ending,
    endsGame: { reason: WON_REASON },
  },
];

/** Whether `player` has done `step`. */
export const hasDone = (game: Game, player: Player, step: string): boolean =>
  playerObjectivesOf(player, game).some(
    ({ id, status }) => id === step && status === 'complete'
  );

/** The chapter's objectives, and what comes of them, into `game`. */
export const registerChapterStory = (
  game: Game,
  { alliances, officers }: { alliances: Alliances; officers: Officers }
): void => {
  const check = (...players: (Player | null | undefined)[]): void =>
      players.forEach((player): void => {
        if (player && gameOf(player) !== null) {
          evaluateObjectives(player);
        }
      }),
    everyone = (player: Player): void =>
      check(...(gameOf(player)?.players.entries() ?? []));

  registerObjectives(game, { gold: Gold });
  registerConditionType(game, conditionTypes(officers));
  defineObjectives(game, ...OBJECTIVES);

  game.rules.register(
    ...(peopleRules(game, (player: Player): void => {
      advanceObjective(player, STEPS.people);
    }) as any[]),
    new Seated(
      `${ID}:players/seated/objectives`,
      new Low(),
      new Effect((world: World, players: Player[]): void =>
        players.forEach((player: Player): void => {
          const playing = gameOf(player);

          if (
            playing !== null &&
            playing.gameResult.get() === null &&
            seatOf(scenario, player)?.choosable &&
            isHuman(player, playing.clients)
          ) {
            assignObjectives(player, { group: ID });
          }
        })
      )
    ),
    new ObjectiveCompleted(
      `${ID}:objective/completed/alliance`,
      new Effect(
        (
          done: PlayerObjective,
          definition: ObjectiveDefinition,
          playing: Game
        ): void => {
          if (definition.id === STEPS.envoy) {
            winOver(playing, alliances);
          }
        }
      )
    ),
    new Destroyed(
      `${ID}:unit/destroyed/objectives`,
      new Low(),
      new Effect((unit: Unit): void => everyone(unit.player()))
    ),
    new Moved(
      `${ID}:unit/moved/objectives`,
      new Low(),
      new Effect((unit: Unit): void => check(unit.player()))
    ),
    new Captured(
      `${ID}:city/captured/objectives`,
      new Low(),
      new Effect((city: City, by: Player, from: Player): void =>
        check(by, from)
      )
    )
  );
};

export default registerChapterStory;
