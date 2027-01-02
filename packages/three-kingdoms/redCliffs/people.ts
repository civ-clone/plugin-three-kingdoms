import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Gold } from '@civ-clone/civ1-treasury/Yields';
import { ID } from './scenario';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Player from '@civ-clone/core-player/Player';
import { Refugees } from '../Units';
import Rule from '@civ-clone/core-rule/Rule';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';

/** The engine event for people come to safety: `(player, city, settled)`, `settled` if the town had room for them. */
export const PEOPLE_SAFE = 'red-cliffs:people-safe';

/** As many citizens as a town takes in: more of them than this, and what they brought with them is its gold. */
export const ROOM = 6,
  BROUGHT = 25;

/** Those of `player`'s people still on the road. */
export const onTheRoad = (game: Game, player: Player): Unit[] =>
  game.units
    .getByPlayer(player)
    .filter(
      (unit: Unit): boolean => unit instanceof Refugees && !unit.destroyed()
    );

/** Takes in everyone who has come to one of `player`'s towns, by land or in a ship, telling `safe` of each. */
export const takeIn = (
  game: Game,
  player: Player,
  safe: (player: Player) => void
): void =>
  onTheRoad(game, player).forEach((people: Unit): void => {
    const city: City | null = game.cities.getByTile(people.tile());

    if (city === null || city.destroyed() || city.player() !== player) {
      return;
    }

    const growth = game.cityGrowth.getByCity(city),
      settled = growth.size() < ROOM;

    if (settled) {
      const stored = growth.progress().value();

      // Grown by the rules, so each has somewhere to work, and keeping the food it had: they ate none of it.
      growth.grow();
      growth.progress().set(stored, ID);
    } else {
      game.playerTreasuries.getByPlayerAndType(player, Gold).add(BROUGHT);
    }

    game.engine.emit(PEOPLE_SAFE, player, city, settled);
    // Counted as safe before they are off the road: between the two they'd be neither, and the last three groups of all
    //  would be one too few.
    safe(player);
    people.destroy();
  });

/** Everyone who comes to a town is taken in: as soon as they do, or the ship they are in does. */
export const peopleRules = (
  game: Game,
  safe: (player: Player) => void
): Rule[] => [
  new Moved(
    `${ID}:unit/moved/people-taken-in`,
    new Low(),
    new Effect((unit: Unit): void => takeIn(game, unit.player(), safe))
  ),
  new TurnStart(
    `${ID}:player/turn-start/people-taken-in`,
    new Effect((player: Player): void => takeIn(game, player, safe))
  ),
];
