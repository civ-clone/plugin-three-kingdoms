"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCivilizations = void 0;
const Attribute_1 = __importDefault(require("@civ-clone/core-civilization/Attribute"));
const CityName_1 = __importDefault(require("@civ-clone/core-civilization/CityName"));
const roster_1 = __importDefault(require("./roster"));
const core_scenario_1 = require("@civ-clone/core-scenario");
/**
 * The scenario's four civilizations, with their leaders, attributes, city names and the leaders' traits, and no
 *  others: Civilization's own are taken out, and stay known to a save. The barbarians register themselves when they
 *  first appear, so they need nothing kept.
 *
 * With every civilization seated none is left over, so a civil war finds nobody to be the rebels and a defeated
 *  power can't come back.
 */
const registerCivilizations = (game) => {
    roster_1.default.forEach(({ civilization, leaders, attributes, cityNames }) => {
        game.civilizations.register(civilization);
        game.leaders.register(...leaders.map(([LeaderType]) => LeaderType));
        Object.entries(attributes).forEach(([name, value]) => game.attributes.register(new Attribute_1.default(civilization, name, value)));
        cityNames.forEach((name, index) => game.cityNames.register(new CityName_1.default(name, civilization, index === 0)));
        leaders.forEach(([LeaderType, traits]) => traits.forEach((TraitType) => game.traits.register(new TraitType(LeaderType))));
    });
    (0, core_scenario_1.keepOnlyContent)(game, game.civilizations, roster_1.default.map(({ civilization }) => civilization));
};
exports.registerCivilizations = registerCivilizations;
exports.default = exports.registerCivilizations;
//# sourceMappingURL=registerCivilizations.js.map