"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Hebei = exports.Wu = exports.Shu = exports.Wei = void 0;
const Civilization_1 = __importDefault(require("@civ-clone/core-civilization/Civilization"));
// The four powers of the scenario. Saves, seats and translations go by these class names, so none may be a name any
//  other package of a game has: `Chinese` is base-civilization-chinese's.
/** Cao Cao's power on the central plain, the later state of Wei. */
class Wei extends Civilization_1.default {
}
exports.Wei = Wei;
/** Liu Bei's power in the west, the later state of Shu Han. */
class Shu extends Civilization_1.default {
}
exports.Shu = Shu;
/** The Sun family's power south of the Yangtze, the later state of Wu. */
class Wu extends Civilization_1.default {
}
exports.Wu = Wu;
/** Yuan Shao's power north of the Yellow River. */
class Hebei extends Civilization_1.default {
}
exports.Hebei = Hebei;
//# sourceMappingURL=Civilizations.js.map