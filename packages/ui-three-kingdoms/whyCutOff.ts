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
    step = topology.logicalDelta(...at);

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

/**
 * Why `unit` is cut off, as its own player is told it. An enemy on a tile they've never seen is counted, and no more
 *  said of it: that something cuts the line is no secret, as the line is on their map, but who and where is.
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
      nearest: null,
      depot: null,
    };
  }

  const seen = game.playerWorlds.getByPlayer(player),
    enemyAt = (at: Tile): { civilization: string; city: string | null } => {
      const city = game.cities.getByTile(at),
        holder: Player | undefined =
          city?.player() ??
          supply.depotAt(at)?.player() ??
          game.units.getByTile(at)[0]?.player();

      return {
        civilization:
          holder === undefined
            ? ''
            : typeNameOf(holder.civilization().sourceClass()),
        city: city?.name() ?? null,
      };
    },
    known = why.blockers.find((at) => seen?.getByTile(at) != null);

  return {
    reason: why.reason,
    enemy:
      known === undefined
        ? null
        : { ...offFrom(tile, known), ...enemyAt(known) },
    more: Math.max(0, why.blockers.length - 1),
    nearest: off(why.nearest),
    depot: off(why.depot),
  };
};

export default whyCutOff;
