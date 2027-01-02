"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FireBoat = exports.Refugees = exports.TowerShip = exports.Lancer = exports.Crossbowman = exports.Halberdier = exports.Migrants = void 0;
const Fortifiable_1 = __importDefault(require("@civ-clone/base-unit-type-fortifiable/Fortifiable"));
const Land_1 = __importDefault(require("@civ-clone/base-unit-type-land/Land"));
const Naval_1 = __importDefault(require("@civ-clone/base-unit-type-naval/Naval"));
const NavalTransport_1 = __importDefault(require("@civ-clone/base-unit-type-naval-transport/NavalTransport"));
const Worker_1 = __importDefault(require("@civ-clone/base-unit-type-worker/Worker"));
// The scenario's own units. Class names are what saves, sprites and translations go by, so none is a name another
//  package of a game has: `Settlers`, `Spearman`, `Horseman` and `Knight` are Civilization's, and `Cavalry` and
//  `Pikeman` are taken elsewhere.
/** Households moved to new land: they found cities and work the land. */
class Migrants extends Worker_1.default {
}
exports.Migrants = Migrants;
/** Infantry with the dagger-axe halberd: cheap, and best behind walls. */
class Halberdier extends Fortifiable_1.default {
}
exports.Halberdier = Halberdier;
/** Infantry with the crossbow: they hit hard and stand badly. */
class Crossbowman extends Fortifiable_1.default {
}
exports.Crossbowman = Crossbowman;
/** Horsemen with the lance: fast, and the strongest in attack. */
class Lancer extends Fortifiable_1.default {
}
exports.Lancer = Lancer;
/** A tower ship, the decked warship of the great rivers: it carries troops. */
class TowerShip extends NavalTransport_1.default {
}
exports.TowerShip = TowerShip;
/** People on the road with what they can carry: they fight nobody, and are safe once they come to a city of their own. */
class Refugees extends Land_1.default {
}
exports.Refugees = Refugees;
/** A boat piled with reeds and oil, to be set alight and sent at ships at anchor. */
class FireBoat extends Naval_1.default {
}
exports.FireBoat = FireBoat;
//# sourceMappingURL=Units.js.map