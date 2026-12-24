"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AncestralShrine = exports.BeaconTower = void 0;
const CityImprovement_1 = __importDefault(require("@civ-clone/core-city-improvement/CityImprovement"));
// The scenario's own buildings, beside those of Civilization's it keeps.
/** A tower whose fire or smoke passes a warning from city to city. */
class BeaconTower extends CityImprovement_1.default {
}
exports.BeaconTower = BeaconTower;
/** A shrine to a family's forebears. */
class AncestralShrine extends CityImprovement_1.default {
}
exports.AncestralShrine = AncestralShrine;
//# sourceMappingURL=CityImprovements.js.map