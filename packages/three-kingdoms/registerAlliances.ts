import {
  AllianceNote,
  AllianceOptions,
  Alliances,
  Betrayed,
  allianceRules,
} from '@civ-clone/base-alliance';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Officers } from '@civ-clone/base-officer';
import Player from '@civ-clone/core-player/Player';
import { diplomacyDependencies } from './registerGlue';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';

/** What going to war with an ally costs in the loyalty of everyone who serves whoever did it. */
export const BETRAYAL = -15;

/** The scenario's alliances: base-alliance's rules, with officers who think less of a lord who breaks his word. */
export const registerAlliances = (
  game: Game,
  officers: Officers,
  options: Pick<AllianceOptions, 'numbers' | 'willing'> = {}
): Alliances => {
  const alliances = new Alliances(game, diplomacyDependencies(game), {
    ...options,
    automatic: (player: Player): boolean => !isHuman(player, game.clients),
    mayAlly: (player: Player): boolean => !isBarbarian(player),
  });

  game.classes.register(AllianceNote as any);
  game.rules.register(
    ...allianceRules(alliances, 'three-kingdoms'),
    new Betrayed(
      'three-kingdoms:alliance/betrayed/loyalty',
      new Effect((by: Player): void =>
        officers
          .registry()
          .getByPlayer(by)
          .forEach((officer): void =>
            officer.setLoyalty(officer.loyalty() + BETRAYAL)
          )
      )
    )
  );

  return alliances;
};

export default registerAlliances;
