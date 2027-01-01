import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerCivilizations from './registerCivilizations';
import registerContent from './registerContent';
import registerGlue from './registerGlue';
import registerLandmarks from './landmarks';
import registerAlliances from './registerAlliances';
import registerEmperor from './registerEmperor';
import registerOfficers from './registerOfficers';
import registerSupply from './registerSupply';
import registerStory from './objectives';

const registered = new WeakSet<Game>();

/**
 * Everything the scenario puts into `game`, once: its civilizations in place of Civilization's, its content in place
 *  of Civilization's, the glue that puts its map and opening position in place, its storylines, and the map's landmarks. Civilization's rules must be
 *  loaded first, as the set `three-kingdoms` has them.
 */
export const register = (game: Game = defaultGame): void => {
  if (registered.has(game)) {
    return;
  }

  registered.add(game);

  registerCivilizations(game);
  registerContent(game);
  registerGlue(game);
  if (process.env.NO_MECHANICS === undefined) {
    const officers = registerOfficers(game);

    registerSupply(game, registerAlliances(game, officers));
    registerEmperor(game);
  }
  registerStory(game);
  registerLandmarks(game);
};

export default register;
