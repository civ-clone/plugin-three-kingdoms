import { Gold } from '@civ-clone/civ1-treasury/Yields';
import {
  HeldToken,
  HeldTokens,
  heldTokenRules,
} from '@civ-clone/base-held-token';
import { LoyaltyChange, Officer } from '@civ-clone/base-officer';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Low from '@civ-clone/core-rule/Priorities/Low';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import { Research } from '@civ-clone/civ1-science/Yields';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import World from '@civ-clone/core-world/World';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { Position } from '@civ-clone/core-scenario';
import { sites } from './map';

/** The Emperor Xian's id. */
export const EMPEROR = 'emperor';

/** What the city the court is in makes besides, of gold and of research: half as much again. */
export const COURT = 0.5;

/** How many turns there must be between moving him and moving him again. */
export const MOVE_EVERY = 5;

/**
 * The Emperor, whom Cao Cao brought to Xuchang in 196. Whoever holds him rules in his name: their officers grow a
 *  little more loyal each turn, past what they'd otherwise be content with, and the city he is in gains by the court.
 *
 * `at` is where he is as the game opens: nowhere, with `null`, in a game played out of his sight.
 */
export const registerEmperor = (
  game: Game,
  at: Position | null = sites.Xuchang
): HeldTokens => {
  const tokens = new HeldTokens(game, {
    moveEvery: MOVE_EVERY,
    automatic: (player: Player): boolean => !isHuman(player, game.clients),
    keepsIn: (player: Player): City | null =>
      game.cities
        .getByPlayer(player)
        .find((city) =>
          game.cityImprovements
            .getByCity(city)
            .some((improvement) => improvement instanceof Palace)
        ) ?? null,
  });

  game.classes.register(HeldToken as any);
  game.rules.register(
    ...heldTokenRules(tokens, 'three-kingdoms'),
    new LoyaltyChange(
      'three-kingdoms:officer/loyalty/emperor',
      new Criterion(
        (officer: Officer): boolean =>
          officer.captor() === null &&
          officer.player() !== null &&
          tokens.holderOf(EMPEROR) === officer.player()
      ),
      new Effect((): number => 1)
    ),
    new YieldModifier(
      'three-kingdoms:city/yield-modifier/court',
      new Criterion(
        (city: City): boolean => tokens.registry().getByCity(city).length > 0
      ),
      new Effect((city: City, _: Yield[], base: Yield[]): Yield[] =>
        [Gold, Research].map(
          (YieldType): Yield =>
            new YieldType(
              Math.floor(
                base
                  .filter((made) => made instanceof YieldType)
                  .reduce((total, made) => total + made.value(), 0) * COURT
              ),
              'Court'
            )
        )
      )
    ),
    new Seated(
      'three-kingdoms:players/seated/emperor',
      new Low(),
      new Effect((world: World): void => {
        const city =
          at === null ? null : game.cities.getByTile(world.get(at.x, at.y));

        if (city !== null) {
          tokens.add(EMPEROR, city);
        }
      })
    )
  );

  return tokens;
};

export default registerEmperor;
