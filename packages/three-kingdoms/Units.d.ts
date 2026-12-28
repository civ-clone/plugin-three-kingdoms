import Fortifiable from '@civ-clone/base-unit-type-fortifiable/Fortifiable';
import NavalTransport from '@civ-clone/base-unit-type-naval-transport/NavalTransport';
import Worker from '@civ-clone/base-unit-type-worker/Worker';
/** Households moved to new land: they found cities and work the land. */
export declare class Migrants extends Worker {
}
/** Infantry with the dagger-axe halberd: cheap, and best behind walls. */
export declare class Halberdier extends Fortifiable {
}
/** Infantry with the crossbow: they hit hard and stand badly. */
export declare class Crossbowman extends Fortifiable {
}
/** Horsemen with the lance: fast, and the strongest in attack. */
export declare class Lancer extends Fortifiable {
}
/** A tower ship, the decked warship of the great rivers: it carries troops. */
export declare class TowerShip extends NavalTransport {
}
