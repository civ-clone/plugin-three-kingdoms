import {
  ARMY_CROSSED,
  isBroken,
} from '@civ-clone/three-kingdoms/redCliffs/orders';
import { ARRIVED_EVENT } from '@civ-clone/core-scenario';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import type { Contribution } from '@civ-clone/ui-worker-client/contributions';
import City from '@civ-clone/core-city/City';
import type { Fire } from '@civ-clone/base-fire-attack';
import Notification from '@civ-clone/ui-protocol/Notification';
import { PEOPLE_SAFE } from '@civ-clone/three-kingdoms/redCliffs/people';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import type { ToldWind } from './told';
import Unit from '@civ-clone/core-unit/Unit';
import { comesFrom } from '@civ-clone/base-fire-attack';
import { hasAlly } from '@civ-clone/three-kingdoms/redCliffs/alliance';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { fireIn } from '@civ-clone/three-kingdoms/redCliffs/setting';
import {
  turnsLeftOfSouthEast,
  turnsToSouthEast,
} from '@civ-clone/three-kingdoms/redCliffs/wind';

// What the page is sent of Red Cliffs, the campaign's chapter for 208, where that is the game: the wind, what a fire
//  did, and what comes down the river. In any other game of the Three Kingdoms none of this happens.

const game = defaultGame;

/** How many turns before the wind turns it is told of: as long as a boat takes to come up from Fankou, and one more. */
export const WARNED = 4;

/** What comes in the chapter, by its id, as `ThreeKingdoms.RedCliffs` in the texts has it. */
export const ARRIVALS: readonly string[] = ['fleet', 'army', 'fire-boats'];

const notice = (name: string, data: object = {}): Notification =>
  new Notification(`ThreeKingdoms.RedCliffs.${name}`, data, true);

/** What is said of the wind on `turn`, if anything: that it is about to turn, or that it has. */
export const windNotice = (turn: number): Notification | null => {
  const left = turnsLeftOfSouthEast(turn),
    wasSouthEast = turnsLeftOfSouthEast(turn - 1) !== null,
    until = turnsToSouthEast(turn);

  // With the fleet gone there is nothing left to burn.
  return isBroken(game)
    ? null
    : left !== null
    ? wasSouthEast
      ? null
      : notice('wind-south-east', { count: left })
    : wasSouthEast
    ? // Said with when it comes round again, which may be as near as the warning is given.
      until === null
      ? notice('wind-north-west')
      : notice('wind-north-west', { context: 'for', count: until })
    : until === WARNED
    ? notice('wind-soon', { count: WARNED })
    : null;
};

// The wind, if it is already where a fire wants it: whoever has only now been given boats wasn't told as it turned.
const windNow = (): object => {
  const left = turnsLeftOfSouthEast(game.turn.value());

  return left === null ? {} : { context: 'wind', count: left };
};

/** The wind as a boat's card has it, and how many tiles of an enemy's ships are downwind of it. */
export const windFor = (fire: Fire, unit: Unit, turn: number): ToldWind => {
  const wind = fire.wind(turn);

  return {
    from: wind === null ? null : comesFrom(wind),
    left: turnsLeftOfSouthEast(turn),
    reaches: fire.targets(unit).length,
    until: turnsToSouthEast(turn),
  };
};

/** The chapter's notices. */
export const redCliffsNotifications: NonNullable<
  Contribution['notifications']
> = [
  [
    PEOPLE_SAFE,
    (ctx, player: Player, city: City, settled: boolean) =>
      ctx.view.owns(player)
        ? notice('people-safe', {
            city: city.name(),
            ...(settled ? {} : { context: 'full' }),
          })
        : null,
  ],
  [
    ARRIVED_EVENT,
    (ctx, player: Player, id: string, [unit]: Unit[]) =>
      fireIn(game) !== null &&
      ARRIVALS.includes(id) &&
      // The boats are for whoever has them to send; the rest is too much to hide.
      (id !== 'fire-boats' || ctx.view.owns(player))
        ? notice(id, {
            ...(ctx.view.owns(player) && unit !== undefined ? { unit } : {}),
            ...(id === 'fire-boats' ? windNow() : {}),
          })
        : null,
  ],
  [ARMY_CROSSED, (ctx) => notice('army-crossed')],
  [
    'player:turn-start',
    (ctx, player: Player | null) =>
      fireIn(game) !== null &&
      player !== null &&
      ctx.view.owns(player) &&
      // Until Sun Quan's people are in it nobody has thought of a fire.
      hasAlly(game, player)
        ? windNotice(game.turn.value())
        : null,
  ],
  [
    'fire:out',
    (ctx, by: Player, units: Unit[], tiles: Tile[]) =>
      ctx.view.owns(by)
        ? units.length === 0
          ? notice('fire-out')
          : notice('fire-burnt', {
              count: units.length,
              // Ours among them are nothing to be glad of.
              ...(units.some((unit) => ctx.view.owns(unit.player()))
                ? { context: 'ours' }
                : {}),
              tiles: tiles.length,
            })
        : null,
  ],
];

game.additionalData.register(
  new AdditionalData(Unit, 'wind', (unit: Unit): ToldWind | null => {
    const fire = fireIn(game);

    return fire !== null && fire.lights(unit) && !unit.destroyed()
      ? windFor(fire, unit, game.turn.value())
      : null;
  })
);
