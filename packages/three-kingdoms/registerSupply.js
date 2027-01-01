"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSupply = exports.stepCost = void 0;
const base_supply_1 = require("@civ-clone/base-supply");
const Terrains_1 = require("@civ-clone/civ1-world/Terrains");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
const Priority_2 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const registerGlue_1 = require("./registerGlue");
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
const treatyLevel_1 = __importDefault(require("@civ-clone/base-diplomacy/lib/treatyLevel"));
/** What carrying grain on to `tile` costs: half by road or river, and twice as much over hills and mountains. */
const stepCost = (game) => (tile) => !tile.isLand()
    ? null
    : tile.terrain() instanceof Terrains_1.River ||
        game.tileImprovements
            .getByTile(tile)
            .some((improvement) => improvement instanceof TileImprovements_1.Road)
        ? 0.5
        : tile.terrain() instanceof Terrains_1.Hills || tile.terrain() instanceof Terrains_1.Mountains
            ? 2
            : 1;
exports.stepCost = stepCost;
/** The scenario's supply lines: base-supply's rules, cut by whoever a player is at war with. */
const registerSupply = (game) => {
    const supply = new base_supply_1.Supply(game, {
        isEnemy: (player, other) => (0, treatyLevel_1.default)((0, registerGlue_1.diplomacyDependencies)(game), player, other) === 0,
        stepCost: (0, exports.stepCost)(game),
        automatic: (player) => !(0, isHuman_1.default)(player, game.clients),
    });
    game.classes.register(base_supply_1.Depot, base_supply_1.Shortage);
    game.rules.register(...(0, base_supply_1.supplyRules)(game, supply, 'three-kingdoms'), new Priority_2.default('three-kingdoms:strategy/priority/supply', new Criterion_1.default((action, strategy) => strategy instanceof base_supply_1.SupplyStrategy), new Effect_1.default(() => new Priority_1.default(0))));
    game.strategies.register(new base_supply_1.SupplyStrategy(game, supply));
    return supply;
};
exports.registerSupply = registerSupply;
exports.default = exports.registerSupply;
//# sourceMappingURL=registerSupply.js.map