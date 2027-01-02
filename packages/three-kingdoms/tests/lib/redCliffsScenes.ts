// Situations of the chapter that a game played well never comes to, each set up as a new game opens and looked at there and
//  then: `RED_CLIFFS_SCENE` has `playChapter.ts` run one and report what it returns.
import { FireBoat, Halberdier, TowerShip } from '../../Units';
import { orderFor, crossTheRiver } from '../../redCliffs/orders';
import { CAMP, MOORINGS, SHIPS_ON_A_TILE } from '../../redCliffs/places';
import { FollowOrders } from '@civ-clone/base-battle';
import Game from '@civ-clone/core-game/Game';
import Move from '@civ-clone/base-unit-action-move/Move';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { PEOPLE_TO_SAVE } from '../../redCliffs/scenario';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { onTheRoad } from '../../redCliffs/people';
import { playerObjectivesOf } from '@civ-clone/core-objective';

const typeOf = (unit: object): string => unit.constructor.name,
  make = (
    Type: unknown,
    game: Game,
    player: Player,
    { x, y }: { x: number; y: number }
  ): Unit => new (Type as any)(null, player, world(game).get(x, y), game.rules),
  world = (game: Game) => game.cities.entries()[0]!.tile().map(),
  // Everything of `player`'s does what it is told for a turn.
  follow = (game: Game, player: Player, units: Unit[]): void => {
    const orders = new FollowOrders(game, (unit: Unit) => orderFor(game, unit));

    game.rules.process(TurnStart, player);
    units.forEach((unit: Unit): void => {
      for (
        let tries = 0;
        tries < 5 &&
        !unit.destroyed() &&
        unit.active() &&
        unit.moves().value() > 0;
        tries++
      ) {
        orders.attempt({ value: () => unit } as any);
      }
    });
  };

export const SCENES: { [name: string]: (game: Game) => unknown } = {
  /** All but as many of the people as are needed are lost, and the rest come to Xiakou one after another. */
  'the-last-of-the-people': (game) => {
    const [shu, wei] = game.players.entries() as Player[],
      home: Tile = game.cities.getByPlayer(shu!)[0]!.tile(),
      step = () =>
        playerObjectivesOf(shu!, game).map(({ status, progress }) => [
          status,
          progress.current,
        ])[0];

    onTheRoad(game, shu!)
      .slice(PEOPLE_TO_SAVE)
      .forEach((people: Unit): void => people.destroy(wei!));

    return onTheRoad(game, shu!).map((people: Unit) => {
      const from = people.tile();

      people.setTile(home);
      game.rules.process(
        Moved,
        people,
        new Move(from, home, people, game.rules)
      );

      return [...step()!, people.destroyed()];
    });
  },
  /** Fire Boats wait beside Cao Cao's ships, for as long as the wind is warned of before it turns. */
  'boats-beside-the-ships': (game) => {
    const [shu, wei] = game.players.entries() as Player[],
      ships = MOORINGS.flatMap((place) =>
        Array.from({ length: SHIPS_ON_A_TILE }, () =>
          make(TowerShip, game, wei!, place)
        )
      ),
      boats = [
        { x: 31, y: 28 },
        { x: 30, y: 29 },
        { x: 32, y: 27 },
      ].map((place) => make(FireBoat, game, shu!, place));

    for (let turn = 0; turn < 4; turn++) {
      follow(game, wei!, ships);
    }

    return [ships, boats].map(
      (units) => units.filter((unit) => !unit.destroyed()).length
    );
  },
  /** The army digs in at its camp and then crosses. */
  'dug-in-and-crossed': (game) => {
    const wei = game.players.entries()[1] as Player,
      army = CAMP.map((place) => make(Halberdier, game, wei, place)),
      dug = () =>
        army.flatMap((unit) =>
          game.unitImprovements.getByUnit(unit).map(typeOf)
        );

    // It takes them until their next turn.
    follow(game, wei, army);
    game.turn.increment();
    game.rules.process(TurnStart, wei);

    const before = dug();

    crossTheRiver(game, wei);

    return { before, after: dug() };
  },
};

export default SCENES;
