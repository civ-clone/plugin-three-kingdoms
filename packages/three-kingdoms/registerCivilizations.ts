import Attribute from '@civ-clone/core-civilization/Attribute';
import CityName from '@civ-clone/core-civilization/CityName';
import Game from '@civ-clone/core-game/Game';
import roster from './roster';
import { keepOnlyContent } from '@civ-clone/core-scenario';

/**
 * The scenario's four civilizations, with their leaders, attributes, city names and the leaders' traits, and no
 *  others: Civilization's own are taken out, and stay known to a save. The barbarians register themselves when they
 *  first appear, so they need nothing kept.
 *
 * With every civilization seated none is left over, so a civil war finds nobody to be the rebels and a defeated
 *  power can't come back.
 */
export const registerCivilizations = (game: Game): void => {
  roster.forEach(({ civilization, leaders, attributes, cityNames }): void => {
    game.civilizations.register(civilization);
    game.leaders.register(...leaders.map(([LeaderType]) => LeaderType));

    Object.entries(attributes).forEach(([name, value]) =>
      game.attributes.register(new Attribute(civilization, name, value))
    );

    cityNames.forEach((name, index) =>
      game.cityNames.register(new CityName(name, civilization, index === 0))
    );

    leaders.forEach(([LeaderType, traits]) =>
      traits.forEach((TraitType) =>
        game.traits.register(new TraitType(LeaderType))
      )
    );
  });

  keepOnlyContent(
    game,
    game.civilizations,
    roster.map(({ civilization }) => civilization)
  );
};

export default registerCivilizations;
