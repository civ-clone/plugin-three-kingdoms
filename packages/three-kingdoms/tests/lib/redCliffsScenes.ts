// Situations of the chapter that a game played well never comes to, each set up as a new game opens and looked at there and
//  then: `RED_CLIFFS_SCENE` has `playChapter.ts` run one and report what it returns.
import { FireBoat, Halberdier, TowerShip } from '../../Units';
import { orderFor, crossTheRiver } from '../../redCliffs/orders';
import { CAMP, MOORINGS, SHIPS_ON_A_TILE } from '../../redCliffs/places';
import { FollowOrders } from '@civ-clone/base-battle';
import Game from '@civ-clone/core-game/Game';
import Move from '@civ-clone/base-unit-action-move/Move';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { PEOPLE_TO_SAVE, SHIPS, SHIPS_TO_BURN } from '../../redCliffs/scenario';
import { ArrivalCome, arrivalsCome } from '@civ-clone/core-scenario';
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

    const army = CAMP.map((place) => make(Halberdier, game, wei!, place));

    for (let turn = 0; turn < 4; turn++) {
      follow(game, wei!, [...ships, ...army]);
      game.turn.increment();
    }

    return [ships, boats].map(
      (units) => units.filter((unit) => !unit.destroyed()).length
    );
  },
  /** Liu Bei's own ships take every mooring before Cao Cao's come to them. */
  'no-room-at-the-moorings': (game) => {
    const [shu, wei] = game.players.entries() as Player[];

    MOORINGS.forEach((place) => make(TowerShip, game, shu!, place));

    return orderFor(game, make(TowerShip, game, wei!, { x: 18, y: 27 }));
  },
  /** The army is dug in at its camp as the fleet burns. */
  'the-fleet-burnt': (game) => {
    const wei = game.players.entries()[1] as Player,
      army = CAMP.map((place) => make(Halberdier, game, wei, place)),
      ships = Array.from({ length: SHIPS }, () =>
        make(TowerShip, game, wei, MOORINGS[0]!)
      ),
      inCamp = () =>
        army.filter((unit) =>
          CAMP.some(
            ({ x, y }) => unit.tile().x() === x && unit.tile().y() === y
          )
        ).length,
      days = (turns: number): void => {
        for (let turn = 0; turn < turns; turn++) {
          follow(game, wei, army);
          game.turn.increment();
        }
      };

    game.extension(arrivalsCome).register(new ArrivalCome('fleet'));
    days(3);

    const before = inCamp();

    ships
      .slice(0, SHIPS_TO_BURN)
      .forEach((ship) => ship.destroy(game.players.entries()[0] as Player));
    days(5);

    return { before, after: inCamp() };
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
