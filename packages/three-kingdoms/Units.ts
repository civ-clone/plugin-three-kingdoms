import Fortifiable from '@civ-clone/base-unit-type-fortifiable/Fortifiable';
import Land from '@civ-clone/base-unit-type-land/Land';
import Naval from '@civ-clone/base-unit-type-naval/Naval';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import Worker from '@civ-clone/base-unit-type-worker/Worker';

// The scenario's own units. Class names are what saves, sprites and translations go by, so none is a name another
//  package of a game has: `Settlers`, `Spearman`, `Horseman` and `Knight` are Civilization's, and `Cavalry` and
//  `Pikeman` are taken elsewhere.

/** Households moved to new land: they found cities and work the land. */
export class Migrants extends Worker {}

/** Infantry with the dagger-axe halberd: cheap, and best behind walls. */
export class Halberdier extends Fortifiable {}

/** Infantry with the crossbow: they hit hard and stand badly. */
export class Crossbowman extends Fortifiable {}

/** Horsemen with the lance: fast, and the strongest in attack. */
export class Lancer extends Fortifiable {}

/** A tower ship, the decked warship of the great rivers: it carries troops. */
export class TowerShip extends NavalTransport {}

/** People on the road with what they can carry: they fight nobody, and are safe once they come to a city of their own. */
export class Refugees extends Land {}

/** A boat piled with reeds and oil, to be set alight and sent at ships at anchor. */
export class FireBoat extends Naval {}
