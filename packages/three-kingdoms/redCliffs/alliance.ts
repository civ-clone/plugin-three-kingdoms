import { ARRIVED_EVENT, landingFor } from '@civ-clone/core-scenario';
import { Shu, Wei, Wu } from '../Civilizations';
import { Alliances } from '@civ-clone/base-alliance';
import Civilization from '@civ-clone/core-civilization/Civilization';
import { FANKOU } from './places';
import { FireBoat } from '../Units';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { diplomacyDependencies } from '../registerGlue';
import { makePeace } from '@civ-clone/base-diplomacy/lib/declareWar';
import { mechanicsOf } from '../register';

/** How many Fire Boats Huang Gai has made ready. */
export const FIRE_BOATS = 4;

/** Their arrival, by its id, for `ARRIVED_EVENT`. */
export const FIRE_BOATS_ARRIVE = 'fire-boats';

/** Whoever plays `civilization`, or `undefined` if they are out of the game. */
export const playerOf = (
  game: Game,
  civilization: typeof Civilization
): Player | undefined =>
  game.players
    .entries()
    .find((player) => player.civilization() instanceof civilization);

/** Whether `player` has an ally, which here is each other for Liu Bei and Sun Quan. */
export const hasAlly = (game: Game, player: Player): boolean =>
  mechanicsOf(game).alliances.alliesOf(player).length > 0;

/**
 * Sun Quan is won over: he and Liu Bei are allies, he goes to war with Cao Cao, and boats filled with reeds and oil are
 *  Liu Bei's to send. Had they come to blows before this, they make it up first.
 */
export const winOver = (game: Game, alliances: Alliances): void => {
  const [shu, wei, wu] = [Shu, Wei, Wu].map((civilization) =>
    playerOf(game, civilization)
  );

  if (shu === undefined) {
    return;
  }

  if (wu !== undefined) {
    if (alliances.atWar(shu, wu)) {
      makePeace(diplomacyDependencies(game), shu, wu);
    }

    alliances.bind(shu, wu);

    if (wei !== undefined) {
      alliances.joinWar(wu, shu, wei);
    }
  }

  const world = game.cities.entries()[0]?.tile().map();

  if (world === undefined) {
    return;
  }

  const boats = Array.from({ length: FIRE_BOATS }, (_, index) =>
    landingFor(
      game,
      shu,
      world.get(
        FANKOU[index % FANKOU.length]!.x,
        FANKOU[index % FANKOU.length]!.y
      ),
      'water'
    )
  )
    .filter((tile) => tile !== null)
    .map(
      (tile) => new (FireBoat as any)(null, shu, tile, game.rules) as FireBoat
    );

  game.engine.emit(ARRIVED_EVENT, shu, FIRE_BOATS_ARRIVE, boats);
};
