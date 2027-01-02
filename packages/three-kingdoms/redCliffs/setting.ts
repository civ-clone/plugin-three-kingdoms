import { Mechanics, Setting } from '../register';
import { Fire, fireRules } from '@civ-clone/base-fire-attack';
import { FireBoat, TowerShip } from '../Units';
import { OFFICERS } from './officers';
import { ID, scenario } from './scenario';
import { STEPS, hasDone, registerChapterStory } from './story';
import { Shu, Wu } from '../Civilizations';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import LANDMARK_DATA from './landmarkData';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import Player from '@civ-clone/core-player/Player';
import { SWITCHED_OFF } from '../registerGlue';
import Unit from '@civ-clone/core-unit/Unit';
import { landmarksOf } from '../landmarks';
import map from './map';
import registerChapterContent from './content';
import registerChapterOrders from './orders';
import { windOn } from './wind';

/**
 * The rules of Civilization's that the chapter switches off besides the scenario's: how it ends is its objectives' to
 *  say, no town grows or starves in ten months, and one that is taken is the same town after it.
 */
export const CHAPTER_SWITCHED_OFF: string[] = [
  ...SWITCHED_OFF,
  'civ1-player:unit/destroyed/defeat-when-no-cities',
  'civ1-player:city/lost/defeat-when-last-city',
  'civ1-game-end:turn/end/conquest',
  'civ1-city:city/food-storage/grow',
  'civ1-city:city/food-exhausted/shrink',
  'civ1-city:city/captured/shrink',
  'civ1-city:unit/defeated/shrink-defended-city',
  'civ1-game-end:city/captured/civil-war',
  // One ship of those at anchor is one ship, and a soldier who stands in front of a crowd doesn't fall for all of it.
  'civ1-unit:unit/defeated/destroy-stack',
];

const fires = new WeakMap<Game, Fire>();

/** The fires that can be lit in `game`, and its wind, for a page to ask: `null` in a game that isn't the chapter. */
export const fireIn = (game: Game): Fire | null => fires.get(game) ?? null;

const registerFire = (game: Game, { alliances }: Mechanics): void => {
  const fire = new Fire(game, {
    lights: (unit: Unit): boolean => unit instanceof FireBoat,
    // Chained together, and full of men who were sick of the water: nobody got one clear.
    catches: (unit: Unit): number =>
      unit instanceof TowerShip ? 0.9 : unit instanceof FireBoat ? 1 : 0,
    wind: windOn,
    // Along the chains it goes nearly as well as down the wind.
    spreads: [1, 0.9, 0.8, 0.4, 0.1],
    isEnemy: (player: Player, other: Player): boolean =>
      alliances.atWar(player, other),
  });

  fires.set(game, fire);
  game.rules.register(...(fireRules(game, fire, ID) as any[]));
};

/** Red Cliffs, the campaign's chapter for 208. */
export const RED_CLIFFS: Setting = {
  id: ID,
  opening: { scenario, seen: null, switchedOff: CHAPTER_SWITCHED_OFF },
  officers: OFFICERS,
  // At Xu, a long way behind the army.
  emperor: null,
  landmarks: {
    landmarks: landmarksOf(LANDMARK_DATA),
    width: map.width,
    height: map.height,
  },
  // Sun Quan hears nobody but Liu Bei, and not before his envoy has come; Cao Cao needs no friends. And nobody thinks
  //  better of it in the middle of the war.
  alliances: (game: Game) => ({
    willing: (player: Player, other: Player): boolean =>
      [player, other].every((one) =>
        [Shu, Wu].some((side) => one.civilization() instanceof side)
      ) &&
      [player, other].some((one): boolean => hasDone(game, one, STEPS.envoy)),
    numbers: { asks: 0, leaves: 0 },
  }),
  // A month's grain, which takes an army to the next town.
  supply: { carried: 6 },
  content: registerChapterContent,
  story: (game: Game, mechanics: Mechanics): void => {
    registerChapterStory(game, mechanics);
    registerFire(game, mechanics);
    registerChapterOrders(game);

    // Nobody talks: what was to be said was said by then, and an alliance has its own way.
    game.rules.register(
      new MayNegotiate(
        `${ID}:player/may-negotiate/no`,
        new Effect((): boolean => false)
      )
    );
  },
};

export default RED_CLIFFS;
