import Civilization from '@civ-clone/core-civilization/Civilization';

// The four powers of the scenario. Saves, seats and translations go by these class names, so none may be a name any
//  other package of a game has: `Chinese` is base-civilization-chinese's.

/** Cao Cao's power on the central plain, the later state of Wei. */
export class Wei extends Civilization {}

/** Liu Bei's power in the west, the later state of Shu Han. */
export class Shu extends Civilization {}

/** The Sun family's power south of the Yangtze, the later state of Wu. */
export class Wu extends Civilization {}

/** Yuan Shao's power north of the Yellow River. */
export class Hebei extends Civilization {}
