"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.mechanicsOf = void 0;
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const registerCivilizations_1 = __importDefault(require("./registerCivilizations"));
const registerContent_1 = __importDefault(require("./registerContent"));
const registerGlue_1 = __importDefault(require("./registerGlue"));
const landmarks_1 = __importDefault(require("./landmarks"));
const registerAlliances_1 = __importDefault(require("./registerAlliances"));
const registerEmperor_1 = __importDefault(require("./registerEmperor"));
const registerOfficers_1 = __importDefault(require("./registerOfficers"));
const registerSupply_1 = __importDefault(require("./registerSupply"));
const objectives_1 = __importDefault(require("./objectives"));
const registered = new WeakSet(), mechanics = new WeakMap();
/** `game`'s, once the scenario is registered in it. */
const mechanicsOf = (game = defaultGame_1.defaultGame) => {
    const found = mechanics.get(game);
    if (found === undefined) {
        throw new TypeError('The Three Kingdoms is not registered in this game.');
    }
    return found;
};
exports.mechanicsOf = mechanicsOf;
/**
 * Everything the scenario puts into `game`, once: its civilizations in place of Civilization's, its content in place
 *  of Civilization's, the glue that puts its map and opening position in place, its officers, alliances,
 *  supply lines and Emperor, its storylines, and the map's landmarks. Civilization's rules must be loaded first, as the set `three-kingdoms` has them.
 */
const register = (game = defaultGame_1.defaultGame) => {
    if (registered.has(game)) {
        return;
    }
    registered.add(game);
    (0, registerCivilizations_1.default)(game);
    (0, registerContent_1.default)(game);
    (0, registerGlue_1.default)(game);
    const officers = (0, registerOfficers_1.default)(game), alliances = (0, registerAlliances_1.default)(game, officers), supply = (0, registerSupply_1.default)(game, alliances), tokens = (0, registerEmperor_1.default)(game);
    mechanics.set(game, { alliances, officers, supply, tokens });
    (0, objectives_1.default)(game);
    (0, landmarks_1.default)(game);
};
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=register.js.map