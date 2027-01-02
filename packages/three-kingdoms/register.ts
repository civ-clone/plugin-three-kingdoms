import { AllianceOptions, Alliances } from '@civ-clone/base-alliance';
import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { HeldTokens } from '@civ-clone/base-held-token';
import { Officers } from '@civ-clone/base-officer';
import { OFFICERS, OfficerRoster } from './officerRoster';
import { Position } from '@civ-clone/core-scenario';
import { Supply, SupplyNumbers } from '@civ-clone/base-supply';
import registerCivilizations from './registerCivilizations';
import registerContent from './registerContent';
import registerGlue, { CHINA_OPENING, Opening } from './registerGlue';
import registerLandmarks, { CHINA_LANDMARKS, Landmarks } from './landmarks';
import { sites } from './map';
import registerAlliances from './registerAlliances';
import registerEmperor from './registerEmperor';
import registerOfficers from './registerOfficers';
import registerSupply from './registerSupply';
import registerStory from './objectives';

/** What runs a game's officers, alliances, supply and Emperor: for a page to ask, and to do what a person orders. */
export type Mechanics = {
  alliances: Alliances;
  officers: Officers;
  supply: Supply;
  tokens: HeldTokens;
};

const registered = new WeakMap<Game, string>(),
  mechanics = new WeakMap<Game, Mechanics>();

/** `game`'s, once the scenario is registered in it. */
export const mechanicsOf = (game: Game = defaultGame): Mechanics => {
  const found = mechanics.get(game);

  if (found === undefined) {
    throw new TypeError('The Three Kingdoms is not registered in this game.');
  }

  return found;
};

/**
 * A game of the Three Kingdoms: where and when it is played, and what of the scenario's it has. Everything else is every
 *  such game's: the powers, units, buildings and advances, and the rules for officers, alliances, supply and the Emperor.
 */
export type Setting = {
  id: string;
  opening: Opening;
  officers: OfficerRoster;
  /** Where the Emperor is as it opens, or `null` if he is nowhere in it. */
  emperor: Position | null;
  landmarks: Landmarks;
  alliances?: (game: Game) => Pick<AllianceOptions, 'numbers' | 'willing'>;
  supply?: Partial<SupplyNumbers>;
  /** What the setting changes of the content every game has, before anything is placed. */
  content?: (game: Game) => void;
  /** What it asks of whoever plays it, and the rules of its own. */
  story: (game: Game, mechanics: Mechanics) => void;
};

/** The whole of China from 200 to 280: the scenario `three-kingdoms`. */
export const CHINA: Setting = {
  id: 'three-kingdoms',
  opening: CHINA_OPENING,
  officers: OFFICERS,
  emperor: sites.Xuchang,
  landmarks: CHINA_LANDMARKS,
  story: registerStory,
};

/**
 * Everything `setting` puts into `game`, once: its civilizations in place of Civilization's, its content in place
 *  of Civilization's, the glue that puts its map and opening position in place, its officers, alliances,
 *  supply lines and Emperor, its storylines, and the map's landmarks. Civilization's rules must be loaded first, as a
 *  set that extends `civ1` has them. A game has one setting.
 */
export const register = (
  game: Game = defaultGame,
  setting: Setting = CHINA
): void => {
  const already = registered.get(game);

  if (already === setting.id) {
    return;
  }

  if (already !== undefined) {
    throw new Error(
      `A game has one setting of the Three Kingdoms: it has ${already}, and ${setting.id} was asked for.`
    );
  }

  registered.set(game, setting.id);

  registerCivilizations(game);
  registerContent(game);
  setting.content?.(game);
  registerGlue(game, setting.opening);

  const officers = registerOfficers(game, setting.officers),
    alliances = registerAlliances(game, officers, setting.alliances?.(game)),
    supply = registerSupply(game, alliances, setting.supply),
    tokens = registerEmperor(game, setting.emperor),
    own = { alliances, officers, supply, tokens };

  mechanics.set(game, own);

  setting.story(game, own);
  registerLandmarks(game, setting.landmarks);
};

export default register;
