import { AllianceOptions, Alliances } from '@civ-clone/base-alliance';
import Game from '@civ-clone/core-game/Game';
import { Officers } from '@civ-clone/base-officer';
/** What going to war with an ally costs in the loyalty of everyone who serves whoever did it. */
export declare const BETRAYAL = -15;
/** The scenario's alliances: base-alliance's rules, with officers who think less of a lord who breaks his word. */
export declare const registerAlliances: (
  game: Game,
  officers: Officers,
  options?: Pick<AllianceOptions, 'numbers' | 'willing'>
) => Alliances;
export default registerAlliances;
