import { FireBoat, Migrants, Refugees, TowerShip } from '../Units';
import { keepOnlyContent, removeContent } from '@civ-clone/core-scenario';
import Build from '@civ-clone/core-city-build/Rules/Build';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { FutureTechnology } from '@civ-clone/civ1-science/Advances';
import Game from '@civ-clone/core-game/Game';
import { ID } from './scenario';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import PlayerActionRule from '@civ-clone/core-player/Rules/Action';
import Unit from '@civ-clone/core-unit/Unit';
import { buildCost } from '@civ-clone/core-city-build/Rules/BuildCost';
import { chooseProductionActions } from '@civ-clone/base-city-lifecycle/lib/playerActions';
import { SOUTHERN_COMMANDERIES } from './places';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { scenario } from './scenario';
import { unitYield } from '@civ-clone/core-unit/Rules/Yield';
import { hasAlly } from './alliance';

/** What a Fire Boat costs, and how far it goes in a turn: as far as the ships it is sent at. */
export const FIRE_BOAT_COST = 20,
  FIRE_BOAT_MOVES = 3;

/**
 * How many units a computer player's city keeps in it before it has no use for another. A commandery of the south only
 *  ever has those it began with, as they cared little whose they were and went over one after another.
 */
export const GARRISON = 3;

const garrisonOf = (city: City): number =>
  SOUTHERN_COMMANDERIES.some(
    ({ x, y }) => city.tile().x() === x && city.tile().y() === y
  )
    ? 0
    : GARRISON;

const CHOOSE_PRODUCTION = 'civ1-city:player/action/choose-production';

// Civilization asks what a city with nothing in hand is to make, whether or not it can make anything, and the turn can't
//  end until it is answered: only those that can are asked about.
const askOnlyCitiesThatCanBuild = (game: Game): void => {
  const asks = (player: Player) =>
    chooseProductionActions(player, game.cities, game.cityBuilds).filter(
      (action) => action.value().available().length > 0
    );

  if (game.rules.getById(CHOOSE_PRODUCTION) === null) {
    throw new Error(
      `Red Cliffs needs Civilization's rules loaded first: no rule is registered as ${CHOOSE_PRODUCTION}.`
    );
  }

  game.rules.replace(
    CHOOSE_PRODUCTION,
    new PlayerActionRule(
      CHOOSE_PRODUCTION,
      new Criterion((player: Player): boolean => asks(player).length > 0),
      new Effect(asks)
    )
  );
};

/**
 * What the chapter changes of the scenario's content: nobody moves house in a war, so there are no Migrants to build, and
 *  the people on the road found no city; everything is known that there is to know; and there are boats to burn.
 */
export const registerChapterContent = (game: Game): void => {
  keepOnlyContent(
    game,
    game.civilizations,
    scenario.seats.map(({ civilization }) => civilization)
  );
  keepOnlyContent(
    game,
    game.advances,
    game.advances.entries().filter((Known) => Known !== FutureTechnology)
  );
  removeContent(game, game.availableCityBuildItems, [Migrants as any]);

  // No city makes people to put on the road, so they have no cost, but a save must know what they are.
  game.classes.register(Refugees as any);
  game.availableCityBuildItems.register(FireBoat as any);
  game.rules.register(
    ...unitYield(Refugees as unknown as typeof Unit, 0, 1, 1),
    ...unitYield(FireBoat as unknown as typeof Unit, 0, 1, FIRE_BOAT_MOVES),
    ...buildCost(FireBoat as any, FIRE_BOAT_COST, `${ID}:city/build-cost`),
    // Huang Gai's idea, so there are none until Sun Quan's people are in it; and a computer player wouldn't know what to
    //  do with one.
    new Build(
      `${ID}:city/build/fire-boats-of-an-ally`,
      new Criterion(
        (city: unknown, BuildItem: unknown): boolean => BuildItem === FireBoat
      ),
      new Effect(
        (city: City): Criterion =>
          new Criterion(
            (): boolean =>
              isHuman(city.player(), game.clients) &&
              hasAlly(game, city.player())
          )
      )
    ),
    // Nobody moves his capital in the middle of it: a computer player with nothing else left to make would be asked about
    //  that one for ever, and never answer.
    new Build(
      `${ID}:city/build/no-palace`,
      new Criterion(
        (city: unknown, BuildItem: unknown): boolean => BuildItem === Palace
      ),
      new Effect((): Criterion => new Criterion((): boolean => false))
    ),
    // A computer player's army is the one the chapter gives it, and what it makes is to hold its towns: no more ships
    //  than were burned, and no town that grows stronger all the time nobody comes to it.
    new Build(
      `${ID}:city/build/garrisons`,
      new Criterion(
        (city: unknown, BuildItem: any): boolean =>
          BuildItem?.prototype instanceof Unit
      ),
      new Effect(
        (city: City, BuildItem: unknown): Criterion =>
          new Criterion(
            (): boolean =>
              isHuman(city.player(), game.clients) ||
              (BuildItem !== TowerShip &&
                game.units
                  .getByTile(city.tile())
                  .filter((unit: Unit): boolean => !(unit instanceof TowerShip))
                  .length < garrisonOf(city))
          )
      )
    )
  );

  askOnlyCitiesThatCanBuild(game);
};

export default registerChapterContent;
