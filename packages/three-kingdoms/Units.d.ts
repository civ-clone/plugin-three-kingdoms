import Fortifiable from '@civ-clone/base-unit-type-fortifiable/Fortifiable';
import Land from '@civ-clone/base-unit-type-land/Land';
import Naval from '@civ-clone/base-unit-type-naval/Naval';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import Worker from '@civ-clone/base-unit-type-worker/Worker';
/** Households moved to new land: they found cities and work the land. */
export declare class Migrants extends Worker {}
/** Infantry with the dagger-axe halberd: cheap, and best behind walls. */
export declare class Halberdier extends Fortifiable {}
/** Infantry with the crossbow: they hit hard and stand badly. */
export declare class Crossbowman extends Fortifiable {}
/** Horsemen with the lance: fast, and the strongest in attack. */
export declare class Lancer extends Fortifiable {}
/** A tower ship, the decked warship of the great rivers: it carries troops. */
export declare class TowerShip extends NavalTransport {}
/** People on the road with what they can carry: they fight nobody, and are safe once they come to a city of their own. */
export declare class Refugees extends Land {}
/** A boat piled with reeds and oil, to be set alight and sent at ships at anchor. */
export declare class FireBoat extends Naval {}
