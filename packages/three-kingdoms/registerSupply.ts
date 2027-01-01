import {
  Depot,
  Shortage,
  Supply,
  SupplyStrategy,
  supplyRules,
} from '@civ-clone/base-supply';
import { Hills, Mountains, River } from '@civ-clone/civ1-world/Terrains';
import { Alliances } from '@civ-clone/base-alliance';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-rule/Priority';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import Strategy from '@civ-clone/core-strategy/Strategy';
import StrategyPriority from '@civ-clone/core-strategy/Rules/Priority';
import Tile from '@civ-clone/core-world/Tile';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';

/** What carrying grain on to `tile` costs: half by road or river, and twice as much over hills and mountains. */
export const stepCost =
  (game: Game) =>
  (tile: Tile): number | null =>
    !tile.isLand()
      ? null
      : tile.terrain() instanceof River ||
        game.tileImprovements
          .getByTile(tile)
          .some((improvement) => improvement instanceof Road)
      ? 0.5
      : tile.terrain() instanceof Hills || tile.terrain() instanceof Mountains
      ? 2
      : 1;

/** The scenario's supply lines: base-supply's rules, cut by whoever a player is at war with. */
export const registerSupply = (game: Game, alliances: Alliances): Supply => {
  const supply = new Supply(game, {
    isEnemy: (player: Player, other: Player): boolean =>
      alliances.atWar(player, other),
    // An ally's cities and depots feed an army as its own do.
    shares: (player: Player, other: Player): boolean =>
      alliances.allied(player, other),
    stepCost: stepCost(game),
    automatic: (player: Player): boolean => !isHuman(player, game.clients),
  });

  game.classes.register(Depot as any, Shortage as any);
  game.rules.register(
    ...supplyRules(game, supply, 'three-kingdoms'),
    new StrategyPriority(
      'three-kingdoms:strategy/priority/supply',
      new Criterion(
        (action: PlayerAction, strategy: Strategy): boolean =>
          strategy instanceof SupplyStrategy
      ),
      new Effect((): Priority => new Priority(0))
    )
  );
  game.strategies.register(new SupplyStrategy(game, supply));

  return supply;
};

export default registerSupply;
