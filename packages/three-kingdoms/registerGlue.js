"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerGlue = exports.OPENING_RULE = exports.diplomacyDependencies = exports.SWITCHED_OFF = void 0;
const core_scenario_1 = require("@civ-clone/core-scenario");
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Yields_1 = require("@civ-clone/civ1-treasury/Yields");
const RuleIds_1 = require("@civ-clone/civ1-barbarians/RuleIds");
const RuleIds_2 = require("@civ-clone/civ1-goody-hut/RuleIds");
const RuleIds_3 = require("@civ-clone/civ1-player/RuleIds");
const Seated_1 = __importDefault(require("@civ-clone/civ1-player/Rules/Seated"));
const makeContact_1 = __importDefault(require("@civ-clone/base-diplomacy-interaction-contact/makeContact"));
const scenario_1 = __importDefault(require("./scenario"));
/**
 * The rules of Civilization's that the scenario switches off, by id. `disableById` throws for an id that isn't
 *  registered, so a rule renamed in Civilization's packages stops the plugin loading, and isn't left running.
 */
exports.SWITCHED_OFF = [
    // Help for the poorer starts: a second Settlers and advances at random.
    RuleIds_3.START_HANDICAP_RULE,
    // Every player's first Settlers. The description lists every unit a seat opens with.
    'civ1-player:player/spawn/settlers',
    // Goody huts: the rule that gives the world its huts. A hut gives Civilization's own units, an advance or a city,
    //  by a rule with no id (civ-clone/web-renderer#2356): with no huts, none of that happens. Huts at random are a
    //  rule of civ1-enhanced's, which this set isn't built on.
    RuleIds_2.PATTERNED_HUTS_RULE,
    // The barbarians, who arrive as Civilization's own units: from the sea, near a city, and out of a hut.
    'civ1-barbarians:turn/start/sea-landing',
    RuleIds_1.LAND_UPRISING_RULE,
    'civ1-barbarians:goody-hut/barbarians/horde',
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
/**
 * The scenario tied to Civilization's rules: its map, start tiles and calendar (core-scenario's rules), Civilization's
 *  random start switched off, and the opening position placed once everyone is seated.
 *
 * A bad description throws here, as the plugin loads.
 */
const registerGlue = (game) => {
    const rules = game.rules;
    rules.register(...(0, core_scenario_1.scenarioRules)(scenario_1.default, game));
    exports.SWITCHED_OFF.forEach((id) => rules.disableById(id));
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
            (0, core_scenario_1.placeOpening)(scenario_1.default, game, world, players, glue);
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