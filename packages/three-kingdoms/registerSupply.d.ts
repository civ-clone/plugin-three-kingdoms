import { Supply, SupplyNumbers } from '@civ-clone/base-supply';
import { Alliances } from '@civ-clone/base-alliance';
import Game from '@civ-clone/core-game/Game';
import Tile from '@civ-clone/core-world/Tile';
/** What carrying grain on to `tile` costs: half by road or river, and twice as much over hills and mountains. */
export declare const stepCost: (game: Game) => (tile: Tile) => number | null;
/** The scenario's supply lines: base-supply's rules, cut by whoever a player is at war with. */
export declare const registerSupply: (
  game: Game,
  alliances: Alliances,
  numbers?: Partial<SupplyNumbers>
) => Supply;
export default registerSupply;
