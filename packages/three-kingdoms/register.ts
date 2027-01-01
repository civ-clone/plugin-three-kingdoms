import { Alliances } from '@civ-clone/base-alliance';
import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { HeldTokens } from '@civ-clone/base-held-token';
import { Officers } from '@civ-clone/base-officer';
import { Supply } from '@civ-clone/base-supply';
import registerCivilizations from './registerCivilizations';
import registerContent from './registerContent';
import registerGlue from './registerGlue';
import registerLandmarks from './landmarks';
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

const registered = new WeakSet<Game>(),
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
 * Everything the scenario puts into `game`, once: its civilizations in place of Civilization's, its content in place
 *  of Civilization's, the glue that puts its map and opening position in place, its officers, alliances,
 *  supply lines and Emperor, its storylines, and the map's landmarks. Civilization's rules must be loaded first, as the set `three-kingdoms` has them.
 */
export const register = (game: Game = defaultGame): void => {
  if (registered.has(game)) {
    return;
  }

  registered.add(game);

  registerCivilizations(game);
  registerContent(game);
  registerGlue(game);

  const officers = registerOfficers(game),
    alliances = registerAlliances(game, officers),
    supply = registerSupply(game, alliances),
    tokens = registerEmperor(game);

  mechanics.set(game, { alliances, officers, supply, tokens });

  registerStory(game);
  registerLandmarks(game);
};

export default register;
