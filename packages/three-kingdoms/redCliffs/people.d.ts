import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** The engine event for people come to safety: `(player, city, settled)`, `settled` if the town had room for them. */
export declare const PEOPLE_SAFE = 'red-cliffs:people-safe';
/** As many citizens as a town takes in: more of them than this, and what they brought with them is its gold. */
export declare const ROOM = 6,
  BROUGHT = 25;
/** Those of `player`'s people still on the road. */
export declare const onTheRoad: (game: Game, player: Player) => Unit[];
/** Takes in everyone who has come to one of `player`'s towns, by land or in a ship, telling `safe` of each. */
export declare const takeIn: (
  game: Game,
  player: Player,
  safe: (player: Player) => void
) => void;
/** Everyone who comes to a town is taken in: as soon as they do, or the ship they are in does. */
export declare const peopleRules: (
  game: Game,
  safe: (player: Player) => void
) => Rule[];
