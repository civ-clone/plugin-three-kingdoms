import type { Off, ToldWhyCutOff, Way } from './told';
import type Game from '@civ-clone/core-game/Game';
import type Player from '@civ-clone/core-player/Player';
import type { Supply } from '@civ-clone/base-supply';
import type Tile from '@civ-clone/core-world/Tile';
import type Unit from '@civ-clone/core-unit/Unit';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

// Clockwise from east, as `atan2` counts them with south down the page.
const WAYS: Way[] = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];

/** How far `to` is from `from`, the short way round the world, and which way. */
export const offFrom = (from: Tile, to: Tile): Off => {
  const topology = from.map().topology(),
    at = [from.x(), from.y(), to.x(), to.y()] as const,
    // Only a square grid's own ways are the compass's.
    step = topology.id() === 'square' ? topology.logicalDelta(...at) : null;

  return {
    tiles: topology.steps(...at),
    way:
      step === null
        ? null
        : WAYS[
            (Math.round(Math.atan2(step[1], step[0]) / (Math.PI / 4)) + 8) % 8
          ]!,
  };
};

// Whose what is on `at` that `player`'s supply can't pass. Others may be there who aren't in its way, such as an ally with
//  an enemy's army at their depot.
const enemyOn = (
  game: Game,
  supply: Supply,
  player: Player,
  at: Tile
): { kind: 'army' | 'city' | 'depot'; civilization: string; city: string } => {
  const city = game.cities.getByTile(at),
    isEnemy = (other?: Player): other is Player =>
      other !== undefined && supply.isEnemy(player, other),
    army = game.units
      .getByTile(at)
      .find((unit) => unit.attack().value() > 0 && isEnemy(unit.player()))
      ?.player(),
    depot = supply.depotAt(at)?.player(),
    [kind, holder] = isEnemy(city?.player())
      ? (['city', city!.player()] as const)
      : army !== undefined
      ? (['army', army] as const)
      : (['depot', depot] as const);

  return {
    kind,
    civilization:
      holder === undefined
        ? ''
        : typeNameOf(holder.civilization().sourceClass()),
    city: kind === 'city' ? city!.name() : '',
  };
};

/**
 * Why `unit` is cut off, as its own player is told it. An enemy on a tile they've never seen is counted, and no more
 *  said of it than that they're there: that something cuts the line is no secret, as the line is on their map, but who and where is.
 */
export const whyCutOff = (
  game: Game,
  supply: Supply,
  unit: Unit
): ToldWhyCutOff => {
  const tile = unit.tile(),
    player = unit.player(),
    why = supply.why(unit),
    off = (to: Tile | null): Off | null =>
      to === null ? null : offFrom(tile, to);

  if (why === null) {
    return {
      reason: tile.isLand() ? 'fed' : 'sea',
      enemy: null,
      more: 0,
      unseen: false,
      nearest: null,
      depot: null,
    };
  }

  const seen = game.playerWorlds.getByPlayer(player),
    known = why.blockers.filter((at) => seen.getByTile(at) !== null);

  return {
    reason: why.reason,
    enemy:
      known.length === 0
        ? null
        : {
            ...offFrom(tile, known[0]!),
            ...enemyOn(game, supply, player, known[0]!),
          },
    more: Math.max(0, known.length - 1),
    unseen: known.length < why.blockers.length,
    nearest: off(why.nearest),
    depot: off(why.depot),
  };
};

export default whyCutOff;
