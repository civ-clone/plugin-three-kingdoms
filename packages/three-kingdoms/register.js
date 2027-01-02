"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.CHINA = exports.mechanicsOf = void 0;
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const officerRoster_1 = require("./officerRoster");
const registerCivilizations_1 = __importDefault(require("./registerCivilizations"));
const registerContent_1 = __importDefault(require("./registerContent"));
const registerGlue_1 = __importStar(require("./registerGlue"));
const landmarks_1 = __importStar(require("./landmarks"));
const map_1 = require("./map");
const registerAlliances_1 = __importDefault(require("./registerAlliances"));
const registerEmperor_1 = __importDefault(require("./registerEmperor"));
const registerOfficers_1 = __importDefault(require("./registerOfficers"));
const registerSupply_1 = __importDefault(require("./registerSupply"));
const objectives_1 = __importDefault(require("./objectives"));
const registered = new WeakMap(), mechanics = new WeakMap();
/** `game`'s, once the scenario is registered in it. */
const mechanicsOf = (game = defaultGame_1.defaultGame) => {
    const found = mechanics.get(game);
    if (found === undefined) {
        throw new TypeError('The Three Kingdoms is not registered in this game.');
    }
    return found;
};
exports.mechanicsOf = mechanicsOf;
/** The whole of China from 200 to 280: the scenario `three-kingdoms`. */
exports.CHINA = {
    id: 'three-kingdoms',
    opening: registerGlue_1.CHINA_OPENING,
    officers: officerRoster_1.OFFICERS,
    emperor: map_1.sites.Xuchang,
    landmarks: landmarks_1.CHINA_LANDMARKS,
    story: objectives_1.default,
};
/**
 * Everything `setting` puts into `game`, once: its civilizations in place of Civilization's, its content in place
 *  of Civilization's, the glue that puts its map and opening position in place, its officers, alliances,
 *  supply lines and Emperor, its storylines, and the map's landmarks. Civilization's rules must be loaded first, as a
 *  set that extends `civ1` has them. A game has one setting.
 */
const register = (game = defaultGame_1.defaultGame, setting = exports.CHINA) => {
    var _a, _b;
    const already = registered.get(game);
    if (already === setting.id) {
        return;
    }
    if (already !== undefined) {
        throw new Error(`A game has one setting of the Three Kingdoms: it has ${already}, and ${setting.id} was asked for.`);
    }
    registered.set(game, setting.id);
    (0, registerCivilizations_1.default)(game);
    (0, registerContent_1.default)(game);
    (_a = setting.content) === null || _a === void 0 ? void 0 : _a.call(setting, game);
    (0, registerGlue_1.default)(game, setting.opening);
    const officers = (0, registerOfficers_1.default)(game, setting.officers), alliances = (0, registerAlliances_1.default)(game, officers, (_b = setting.alliances) === null || _b === void 0 ? void 0 : _b.call(setting, game)), supply = (0, registerSupply_1.default)(game, alliances, setting.supply), tokens = (0, registerEmperor_1.default)(game, setting.emperor), own = { alliances, officers, supply, tokens };
    mechanics.set(game, own);
    setting.story(game, own);
    (0, landmarks_1.default)(game, setting.landmarks);
};
exports.register = register;
exports.default = exports.register;
//# sourceMappingURL=register.js.map