"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerSupply = exports.stepCost = void 0;
const base_supply_1 = require("@civ-clone/base-supply");
const Terrains_1 = require("@civ-clone/civ1-world/Terrains");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const DeclaredWar_1 = __importDefault(require("@civ-clone/base-diplomacy/Rules/DeclaredWar"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
const Priority_2 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const TermCarriedOut_1 = __importDefault(require("@civ-clone/core-deal/Rules/TermCarriedOut"));
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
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
const registerSupply = (game, alliances, numbers = {}) => {
    const supply = new base_supply_1.Supply(game, {
        numbers,
        // Not by one that has quietly dropped its peace, until it strikes: a line cut for no reason would give it away.
        isEnemy: (player, other) => alliances.atWar(player, other) &&
            !alliances.hidesWar(other, player) &&
            !alliances.hidesWar(player, other),
        // An ally's cities and depots feed an army as its own do.
        shares: (player, other) => alliances.allied(player, other),
        stepCost: (0, exports.stepCost)(game),
        automatic: (player) => !(0, isHuman_1.default)(player, game.clients),
    });
    game.classes.register(base_supply_1.Depot, base_supply_1.Shortage);
    game.rules.register(...(0, base_supply_1.supplyRules)(game, supply, 'three-kingdoms'), new Priority_2.default('three-kingdoms:strategy/priority/supply', new Criterion_1.default((action, strategy) => strategy instanceof base_supply_1.SupplyStrategy), new Effect_1.default(() => new Priority_1.default(0))));
    game.strategies.register(new base_supply_1.SupplyStrategy(game, supply));
    // Who is an enemy, and who feeds whom, isn't what it was. A peace is always a term of a deal.
    const changed = () => supply.changed();
    game.rules.register(new TermCarriedOut_1.default('three-kingdoms:deal/term-carried-out/supply', new Low_1.default(), new Effect_1.default(changed)), new DeclaredWar_1.default('three-kingdoms:diplomacy/declared-war/supply', new Low_1.default(), new Effect_1.default(changed)));
    ['alliance:made', 'alliance:ended'].forEach((event) => game.engine.on(event, changed));
    return supply;
};
exports.registerSupply = registerSupply;
exports.default = exports.registerSupply;
//# sourceMappingURL=registerSupply.js.map