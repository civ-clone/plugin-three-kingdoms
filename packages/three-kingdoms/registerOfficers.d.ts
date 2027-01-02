import { Officers } from '@civ-clone/base-officer';
import Game from '@civ-clone/core-game/Game';
import { OfficerRoster } from './officerRoster';
/** The id of the rule that brings everyone's officers in, once the opening position is placed. */
export declare const OFFICERS_RULE = 'three-kingdoms:players/seated/officers';
/** The scenario's officers: base-officer's rules with the scenario's people, its money and its capitals. */
export declare const registerOfficers: (
  game: Game,
  roster?: OfficerRoster
) => Officers;
export default registerOfficers;
