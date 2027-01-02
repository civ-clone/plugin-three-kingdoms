"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAlliances = exports.BETRAYAL = void 0;
const base_alliance_1 = require("@civ-clone/base-alliance");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const registerGlue_1 = require("./registerGlue");
const isBarbarian_1 = __importDefault(require("@civ-clone/base-civilization-barbarian/isBarbarian"));
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
/** What going to war with an ally costs in the loyalty of everyone who serves whoever did it. */
exports.BETRAYAL = -15;
/** The scenario's alliances: base-alliance's rules, with officers who think less of a lord who breaks his word. */
const registerAlliances = (game, officers, options = {}) => {
    const alliances = new base_alliance_1.Alliances(game, (0, registerGlue_1.diplomacyDependencies)(game), {
        ...options,
        automatic: (player) => !(0, isHuman_1.default)(player, game.clients),
        mayAlly: (player) => !(0, isBarbarian_1.default)(player),
    });
    game.classes.register(base_alliance_1.AllianceNote);
    game.rules.register(...(0, base_alliance_1.allianceRules)(alliances, 'three-kingdoms'), new base_alliance_1.Betrayed('three-kingdoms:alliance/betrayed/loyalty', new Effect_1.default((by) => officers
        .registry()
        .getByPlayer(by)
        .forEach((officer) => officer.setLoyalty(officer.loyalty() + exports.BETRAYAL)))));
    return alliances;
};
exports.registerAlliances = registerAlliances;
exports.default = exports.registerAlliances;
//# sourceMappingURL=registerAlliances.js.map