import {
  Crossbowman,
  FireBoat,
  Halberdier,
  Lancer,
  Refugees,
  TowerShip,
} from '../../Units';
import {
  HANJIN,
  MOORINGS,
  SOUTHERN_COMMANDERIES,
  at,
} from '../../redCliffs/places';
import { Order, registerOrders, stepsTo } from '@civ-clone/base-battle';
import { STEPS, hasDone } from '../../redCliffs/story';
import { SOUTH_EAST, windOn } from '../../redCliffs/wind';
import Embark from '@civ-clone/base-unit-action-embark/Embark';
import Game from '@civ-clone/core-game/Game';
import { LightFire } from '@civ-clone/base-fire-attack';
import Player from '@civ-clone/core-player/Player';
import { Position } from '@civ-clone/core-scenario';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { fireIn } from '../../redCliffs/setting';
import { mechanicsOf } from '../../register';

// Somebody to play Liu Bei when nobody is there: no better than somebody who has read what is asked and goes about it
//  plainly. For telling whether the chapter can be won.

const LANDING = { x: 20, y: 20 },
  BY_CHAISANG = { x: 47, y: 30 },
  OFF_XIAKOU = { x: 35, y: 25 },
  OFF_LINXIANG = { x: 23, y: 42 },
  WAITING = { x: 34, y: 25 };

const apart = (a: Tile, b: Tile): number =>
    Math.max(Math.abs(a.x() - b.x()), Math.abs(a.y() - b.y())),
  is = (tile: Tile, { x, y }: Position): boolean =>
    tile.x() === x && tile.y() === y,
  hold = (odds: number, dig = false): Order => ({ type: 'hold', odds, dig });

const cargo = (game: Game, ship: Unit): Unit[] =>
    game.transports
      .getByTransport(ship as any)
      .map((manifest: any) => manifest.unit()),
  embark = (unit: Unit): void => {
    const [action] = unit
      .tile()
      .getNeighbours()
      .flatMap((tile) =>
        unit.actions(tile).filter((one) => one instanceof Embark)
      );

    if (action !== undefined) {
      unit.action(action);
    }
  },
  // As far as it goes this turn, and no orders for the rest of it.
  walk = (unit: Unit, to: Tile): void => {
    const steps = stepsTo(
      to,
      (tile: Tile): boolean => tile.isWater() || tile === unit.tile()
    );

    for (let count = 0; count < 9 && unit.tile() !== to; count++) {
      const from = unit.tile(),
        [next] = from
          .getNeighbours()
          .filter((tile) => (steps.get(tile) ?? 999) < (steps.get(from) ?? 999))
          .flatMap((tile) =>
            unit
              .actions(tile)
              .filter((action) => action.constructor.name === 'Move')
          );

      if (next === undefined || unit.moves().value() <= 0) {
        return;
      }

      unit.action(next);

      if (unit.tile() === from) {
        return;
      }
    }
  };

/** What is done before anyone is given their orders: into the ships and out of them, who goes as envoy, and the fire. */
export const beforeTurn = (game: Game, player: Player): void => {
  const own = (): Unit[] =>
      game.units.getByPlayer(player).filter((unit) => !unit.destroyed()),
    world = own()[0]?.tile().map(),
    { officers } = mechanicsOf(game);

  if (world === undefined) {
    return;
  }

  const tile = ({ x, y }: Position): Tile => world.get(x, y),
    done = (step: string): boolean => hasDone(game, player, step),
    xiakou = tile(at('Xiakou'));

  // Somebody has to take the towns of the south, and the crossbow is what takes them.
  const build = game.cityBuilds.getByCity(game.cities.getByTile(xiakou)!);

  if (build && build.building()?.item() !== (Crossbowman as any)) {
    build.build(Crossbowman as any);
  }

  own()
    .filter(
      (unit) =>
        unit instanceof Refugees &&
        unit.tile().isLand() &&
        !game.transports.hasUnit(unit)
    )
    .forEach(embark);

  if (done(STEPS.people) && !done(STEPS.envoy)) {
    const zhuge = officers.registry().named('zhuge-liang'),
      ship = own().find(
        (unit) => unit instanceof TowerShip && unit.tile() === xiakou
      );

    if (zhuge !== null && zhuge.city() !== null && ship !== undefined) {
      officers.post(zhuge, ship);
    }
  }

  if (windOn(game.turn.value()) === SOUTH_EAST) {
    const fire = fireIn(game)!,
      boats = own().filter((unit) => unit instanceof FireBoat);

    boats.forEach((boat): void => {
      const moored = MOORINGS.map(tile).filter((one) =>
          game.units.getByTile(one).some((unit) => unit.player() !== player)
        ),
        [target] = moored
          .flatMap((one) => one.getNeighbours())
          .filter(
            (one) =>
              one.isWater() &&
              game.units.getByTile(one).length === 0 &&
              moored.some(
                (ship) =>
                  ship.x() - one.x() <= 0 &&
                  ship.y() - one.y() <= 0 &&
                  apart(one, ship) === 1 &&
                  one.x() !== ship.x()
              )
          )
          .sort((a, b) => apart(boat.tile(), a) - apart(boat.tile(), b));

      if (target === undefined) {
        return;
      }

      if (fire.targets(boat).length === 0) {
        walk(boat, target);
      }

      const light = boat.actions().find((one) => one instanceof LightFire);

      if (light !== undefined) {
        boat.action(light);
      }
    });
  }

  if (!done(STEPS.fire)) {
    return;
  }

  own()
    .filter(
      (unit) =>
        unit.tile() === xiakou &&
        unit.attack().value() > 0 &&
        !(unit instanceof TowerShip)
    )
    .sort((a, b) => b.attack().value() - a.attack().value())
    .slice(0, -1)
    .forEach((unit): void => {
      unit.setBusy();
      unit.setActive(true);
      embark(unit);
    });
  own()
    .filter(
      (unit) => game.transports.hasUnit(unit) && is(unit.tile(), OFF_LINXIANG)
    )
    .forEach((unit): void => {
      unit.setBusy();
      unit.setActive(true);
    });
};

const orderFor = (game: Game, unit: Unit): Order => {
  const here = unit.tile(),
    turn = game.turn.value(),
    player = unit.player(),
    tile = ({ x, y }: Position): Tile => here.map().get(x, y),
    done = (step: string): boolean => hasDone(game, player, step),
    go = (to: Position, odds = 1.01): Order => ({
      type: 'advance',
      to: tile(to),
      odds,
    });

  if (unit instanceof Refugees) {
    return go(LANDING);
  }

  if (unit instanceof FireBoat) {
    return go(WAITING);
  }

  if (unit instanceof TowerShip) {
    const aboard = cargo(game, unit).length,
      left = game.units
        .getByPlayer(player)
        .some((other) => other instanceof Refugees && other.tile().isLand());

    if (HANJIN.some((place) => is(here, place))) {
      return aboard > 2 || turn > 7 || !left ? go(at('Xiakou')) : hold(1.01);
    }

    if (!done(STEPS.fire) && here.y() < 25 && here.x() < 36) {
      return go(at('Xiakou'));
    }

    if (
      mechanicsOf(game).officers.inCharge(unit)?.officer() === 'zhuge-liang'
    ) {
      return go(BY_CHAISANG);
    }

    if (done(STEPS.fire)) {
      const wanted = game.units
        .getByTile(tile(at('Xiakou')))
        .filter(
          (other) => other.attack().value() > 0 && !(other instanceof TowerShip)
        ).length;

      // There and back until there is only a guard left to fetch.
      return aboard > 0
        ? aboard > 2 || here.y() > 26 || wanted < 2
          ? is(here, OFF_LINXIANG)
            ? hold(1.01)
            : go(OFF_LINXIANG)
          : hold(1.01)
        : wanted > 1 && !is(here, OFF_XIAKOU)
        ? go(OFF_XIAKOU)
        : hold(1.01);
    }

    return hold(1.01);
  }

  if (done(STEPS.fire) && here.y() > 35) {
    const next = SOUTHERN_COMMANDERIES.map(tile)
      .filter((one) => game.cities.getByTile(one)?.player() !== player)
      .sort((a, b) => apart(here, a) - apart(here, b))[0];

    return next === undefined
      ? hold(0.5)
      : { type: 'advance', to: next, odds: 0.4 };
  }

  return hold(
    unit instanceof Halberdier ? 0.7 : 0.55,
    !(unit instanceof Lancer)
  );
};

/** Has a stand-in for the person play by the pilot. */
export const registerAutopilot = (
  game: Game,
  plays: (player: Player) => boolean
): void =>
  registerOrders(game, 'pilot', (unit): Order | null =>
    plays(unit.player()) ? orderFor(game, unit) : null
  );
