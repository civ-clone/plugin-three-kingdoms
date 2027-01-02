import { ARMY_CROSSES, ID, SHIPS, SHIPS_TO_BURN } from './scenario';
import {
  CAMP,
  FACING_WULIN,
  JIANGLING_ROADS,
  MOORINGS,
  SHIPS_ON_A_TILE,
  SOUTH_BANK,
  at,
} from './places';
import { Lancer, Refugees, TowerShip } from '../Units';
import { Order, registerOrders } from '@civ-clone/base-battle';
import { Shu, Wei, Wu } from '../Civilizations';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Move from '@civ-clone/base-unit-action-move/Move';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Player from '@civ-clone/core-player/Player';
import { Position } from '@civ-clone/core-scenario';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { hasAlly, playerOf } from './alliance';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { onTheRoad } from './people';
import { shipsLost } from './story';

/** The engine event for Cao Cao's army come over the river: `(player, units)`. */
export const ARMY_CROSSED = 'red-cliffs:army-crossed';

/** How long Cao Cao's horsemen are after Liu Bei's people, and how far from one they'll go for them. */
export const CHASED_UNTIL = 9,
  CHASED_FROM = 9;

const apart = (a: Tile, b: Tile): number =>
  Math.max(Math.abs(a.x() - b.x()), Math.abs(a.y() - b.y()));

const isOn = (tile: Tile, places: readonly Position[]): boolean =>
  places.some(({ x, y }) => tile.x() === x && tile.y() === y);

/** Whether Cao Cao has lost too many ships to go on. */
export const isBroken = (game: Game): boolean =>
  shipsLost(game) >= SHIPS_TO_BURN;

// The first of `places` with room on it for a ship, or where this one already is: each goes to its own, in order.
const berth = (
  game: Game,
  unit: Unit,
  places: readonly Position[],
  room: number
): Tile | null => {
  const here = unit.tile();

  // One that has only come past a full one goes on.
  if (isOn(here, places) && game.units.getByTile(here).length <= room) {
    return here;
  }

  return (
    places
      .map(({ x, y }): Tile => here.map().get(x, y))
      .find((tile: Tile): boolean => {
        const there = game.units.getByTile(tile);

        return (
          there.length < room &&
          there.every(
            (other: Unit): boolean => other.player() === unit.player()
          )
        );
      }) ?? null
  );
};

const hold = (odds: number, dig: boolean = false): Order => ({
    type: 'hold',
    odds,
    dig,
  }),
  // More than certain: it fights nobody.
  NEVER = 1.01;

const weiOrder = (game: Game, unit: Unit): Order => {
  const turn = game.turn.value(),
    here = unit.tile(),
    tile = ({ x, y }: Position): Tile => here.map().get(x, y),
    broken = isBroken(game);

  if (unit instanceof TowerShip) {
    const to = berth(
      game,
      unit,
      broken ? JIANGLING_ROADS : MOORINGS,
      broken ? SHIPS : SHIPS_ON_A_TILE
    );

    return to === null
      ? // Somebody else is at the moorings.
        hold(0.5)
      : to === here
      ? // Chained together there they go for nobody, so a boat can wait beside them for the wind.
        hold(broken ? 0.5 : NEVER)
      : broken
      ? { type: 'withdraw', to }
      : { type: 'advance', to, odds: NEVER };
  }

  if (game.cities.getByTile(here) !== null) {
    return hold(0.6, true);
  }

  if (unit instanceof Lancer && turn < CHASED_UNTIL) {
    const shu = playerOf(game, Shu),
      [nearest] = (shu === undefined ? [] : onTheRoad(game, shu))
        .filter((people: Unit): boolean => people.tile().isLand())
        .map((people: Unit): [Tile, number] => [
          people.tile(),
          apart(here, people.tile()),
        ])
        .sort(([, a], [, b]): number => a - b);

    return nearest !== undefined && nearest[1] <= CHASED_FROM
      ? { type: 'advance', to: nearest[0], odds: 0.4 }
      : hold(0.5);
  }

  // Over the river, or in the camp for it. Everyone else goes back to Jiangling.
  if (!broken && here.isLand() && crossed(here)) {
    return { type: 'advance', to: tile(at('Xiakou')), odds: 0.35 };
  }

  if (!broken && isOn(here, CAMP)) {
    return hold(0.5, true);
  }

  return crossed(here)
    ? hold(0.5)
    : { type: 'withdraw', to: tile(at('Jiangling')) };
};

// South of the river and east of Dongting: where the army is once it has crossed.
const crossed = (tile: Tile): boolean =>
  tile.x() >= 32 && tile.y() >= 25 && tile.y() <= 34;

const wuOrder = (game: Game, unit: Unit): Order => {
  const here = unit.tile();

  if (unit instanceof TowerShip) {
    if (!hasAlly(game, unit.player())) {
      return hold(NEVER);
    }

    const to = berth(
      game,
      unit,
      isBroken(game) ? JIANGLING_ROADS : FACING_WULIN,
      isBroken(game) ? SHIPS : 1
    );

    return to === null || to === here
      ? hold(0.5)
      : { type: 'advance', to, odds: 0.55 };
  }

  return hold(0.6, true);
};

/** What the computer's armies do in the chapter, turn by turn: worked out afresh each time, so a saved game goes on. */
export const orderFor = (game: Game, unit: Unit): Order | null => {
  const player = unit.player();

  if (isHuman(player, game.clients) || unit instanceof Refugees) {
    return null;
  }

  return player.civilization() instanceof Wei
    ? weiOrder(game, unit)
    : player.civilization() instanceof Wu
    ? wuOrder(game, unit)
    : null;
};

/** Cao Cao's army goes over the river in its ships, once it has waited long enough and has the ships for it. */
export const crossTheRiver = (game: Game, wei: Player): void => {
  const army = game.units
      .getByPlayer(wei)
      .filter(
        (unit: Unit): boolean => !unit.destroyed() && isOn(unit.tile(), CAMP)
      ),
    banks = SOUTH_BANK.map(({ x, y }) =>
      army[0]?.tile().map().get(x, y)
    ).filter(
      (tile): tile is Tile =>
        tile !== undefined &&
        game.units
          .getByTile(tile)
          .every((other: Unit): boolean => other.player() === wei)
    );

  if (banks.length === 0) {
    return;
  }

  army.forEach((unit: Unit, index: number): void => {
    const from = unit.tile(),
      to = banks[index % banks.length]!;

    // By the rules, so that what they had dug themselves into is left on the other side.
    unit.activate();
    unit.setTile(to);
    game.rules.process(Moved, unit, new Move(from, to, unit, game.rules));
  });

  game.engine.emit(ARMY_CROSSED, wei, army);
};

/** The army breaks camp, to go back to Jiangling: soldiers who have dug in are asked for no orders until they are roused. */
export const breakCamp = (game: Game, wei: Player): void =>
  game.units
    .getByPlayer(wei)
    .filter(
      (unit: Unit): boolean => !unit.destroyed() && isOn(unit.tile(), CAMP)
    )
    .forEach((unit: Unit): void => unit.activate());

/** The chapter's orders, the crossing, and the camp broken if there is to be none, into `game`. */
export const registerChapterOrders = (game: Game): void => {
  registerOrders(game, ID, (unit: Unit): Order | null => orderFor(game, unit));

  game.rules.register(
    new TurnStart(
      `${ID}:player/turn-start/cross-the-river`,
      new Criterion(
        (player: Player): boolean =>
          player.civilization() instanceof Wei &&
          game.turn.value() >= ARMY_CROSSES &&
          !isBroken(game)
      ),
      new Effect((player: Player): void => crossTheRiver(game, player))
    ),
    new TurnStart(
      `${ID}:player/turn-start/break-camp`,
      new Criterion(
        (player: Player): boolean =>
          player.civilization() instanceof Wei && isBroken(game)
      ),
      new Effect((player: Player): void => breakCamp(game, player))
    )
  );
};

export default registerChapterOrders;
