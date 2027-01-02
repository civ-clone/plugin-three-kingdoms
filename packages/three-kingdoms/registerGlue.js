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
exports.registerGlue = exports.CHINA_OPENING = exports.OPENING_RULE = exports.diplomacyDependencies = exports.SWITCHED_OFF = void 0;
const core_scenario_1 = require("@civ-clone/core-scenario");
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Yields_1 = require("@civ-clone/civ1-treasury/Yields");
const RuleIds_1 = require("@civ-clone/civ1-city-disaster/RuleIds");
const RuleIds_2 = require("@civ-clone/civ1-wonder/RuleIds");
const RuleIds_3 = require("@civ-clone/civ1-barbarians/RuleIds");
const RuleIds_4 = require("@civ-clone/civ1-goody-hut/RuleIds");
const RuleIds_5 = require("@civ-clone/civ1-player/RuleIds");
const Seated_1 = __importDefault(require("@civ-clone/civ1-player/Rules/Seated"));
const makeContact_1 = __importDefault(require("@civ-clone/base-diplomacy-interaction-contact/makeContact"));
const scenario_1 = __importStar(require("./scenario"));
/**
 * The rules of Civilization's that the scenario switches off, by id. `disableById` throws for an id that isn't
 *  registered, so a rule renamed in Civilization's packages stops the plugin loading, and isn't left running.
 */
exports.SWITCHED_OFF = [
    // Help for the poorer starts: a second Settlers and advances at random.
    RuleIds_5.START_HANDICAP_RULE,
    // Every player's first Settlers. The description lists every unit a seat opens with.
    'civ1-player:player/spawn/settlers',
    // Goody huts: the rule that gives the world its huts. A hut gives Civilization's own units, an advance or a city,
    //  by a rule with no id (civ-clone/web-renderer#2356): with no huts, none of that happens. Huts at random are a
    //  rule of civ1-enhanced's, which this set isn't built on.
    RuleIds_4.PATTERNED_HUTS_RULE,
    // The barbarians, who arrive as Civilization's own units: from the sea, near a city, and out of a hut.
    'civ1-barbarians:turn/start/sea-landing',
    RuleIds_3.LAND_UPRISING_RULE,
    'civ1-barbarians:goody-hut/barbarians/horde',
    // Disasters a city is spared by a building it can no longer build: plague and fire by an Aqueduct, a volcano by a
    //  Temple, pirates by Barracks. Flood (City Walls), famine (a Granary) and earthquake stay.
    RuleIds_1.PLAGUE_RULE,
    RuleIds_1.VOLCANO_RULE,
    RuleIds_1.FIRE_RULE,
    RuleIds_1.PIRATES_RULE,
    // Unrest that plunders a city with more unhappy citizens than happy ones, and tells its player the citizens demand
    //  a Temple. Unhappiness still costs what it costs: a city in disorder makes nothing.
    RuleIds_1.DISCONTENT_RULE,
    // A computer player that is destroyed coming back with Civilization's Settlers, as a power with no seat.
    'civ1-game-end:player/defeated/respawn',
    // A computer player's city being given a Wonder it didn't build: there are no Wonders here.
    RuleIds_2.COMPUTER_WONDER_RULE,
];
/** What base-diplomacy's functions are given: the game's own registries. */
const diplomacyDependencies = (game) => ({
    cityRegistry: game.cities,
    clientRegistry: game.clients,
    interactionRegistry: game.interactions,
    landMassRegistry: game.landMasses,
    playerGovernmentRegistry: game.playerGovernments,
    playerRegistry: game.players,
    playerWorldRegistry: game.playerWorlds,
    playerResearchRegistry: game.playerResearch,
    playerTreasuryRegistry: game.playerTreasuries,
    ruleRegistry: game.rules,
    traitRegistry: game.traits,
    turn: game.turn,
    unitRegistry: game.units,
});
exports.diplomacyDependencies = diplomacyDependencies;
/** The id of the rule that places the opening position. */
exports.OPENING_RULE = 'three-kingdoms:players/seated/opening';
/** China in 200: the whole country, from `scenario`. */
exports.CHINA_OPENING = {
    scenario: scenario_1.default,
    seen: scenario_1.WHOLE_MAP_SEEN ? null : scenario_1.HOME_REGIONS,
    switchedOff: exports.SWITCHED_OFF,
};
/**
 * The scenario tied to Civilization's rules: its map, start tiles and calendar (core-scenario's rules), Civilization's
 *  random start switched off, and the opening position placed once everyone is seated.
 *
 * A bad description throws here, as the plugin loads.
 */
const registerGlue = (game, { scenario, seen, switchedOff } = exports.CHINA_OPENING) => {
    const rules = game.rules;
    rules.register(...(0, core_scenario_1.scenarioRules)(scenario, game));
    switchedOff.forEach((id) => rules.disableById(id));
    const diplomacy = () => (0, exports.diplomacyDependencies)(game), glue = {
        makeContact: (player, other) => {
            (0, makeContact_1.default)(game.interactions, player, other, rules, game.turn);
        },
        makeTreaty: (treaty, player, other) => ({
            war: declareWar_1.declareWar,
            peace: declareWar_1.makePeace,
            ceasefire: declareWar_1.makeCeasefire,
            alliance: declareWar_1.makeAlliance,
        }[treaty](diplomacy(), player, other)),
        setGold: (player, gold) => {
            game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold).set(gold);
        },
    };
    rules.register(new Seated_1.default(exports.OPENING_RULE, new Effect_1.default((world, players) => {
        try {
            (0, core_scenario_1.placeOpening)(scenario, game, world, players, glue);
            // What everyone opens having seen, as a unit's sight would show it: the whole map, or each power's own
            //  country, a neighbour's city included where it stands near enough.
            players.forEach((player) => {
                var _a;
                const [playerWorld] = game.playerWorlds.getBy('player', player), seat = (0, core_scenario_1.seatOf)(scenario, player);
                if (playerWorld === undefined || seat === undefined) {
                    return;
                }
                const unseen = (seen === null
                    ? world.entries()
                    : ((_a = seen.get(seat.civilization)) !== null && _a !== void 0 ? _a : []).map(({ x, y }) => world.get(x, y))).filter((tile) => !playerWorld.includes(tile));
                unseen.forEach((tile) => tile.clearYieldCache(player));
                playerWorld.register(...unseen);
            });
        }
        catch (error) {
            // Whatever was thrown, and whether or not anything was placed: nobody has Civilization's first Settlers, so
            //  the game can't be played. It is ended first, for the reason `scenario-refused`, as Civilization's hook
            //  has no catch and would start the game all the same (civ-clone/web-renderer#2357).
            (0, core_scenario_1.endRefused)(game);
            if (!(error instanceof core_scenario_1.ScenarioError)) {
                throw error;
            }
            console.error(error);
        }
    })));
};
exports.registerGlue = registerGlue;
exports.default = exports.registerGlue;
//# sourceMappingURL=registerGlue.js.map