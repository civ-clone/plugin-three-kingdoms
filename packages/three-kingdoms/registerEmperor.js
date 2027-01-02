"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerEmperor = exports.MOVE_EVERY = exports.COURT = exports.EMPEROR = void 0;
const Yields_1 = require("@civ-clone/civ1-treasury/Yields");
const base_held_token_1 = require("@civ-clone/base-held-token");
const base_officer_1 = require("@civ-clone/base-officer");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const CityImprovements_1 = require("@civ-clone/civ1-city-improvement/CityImprovements");
const Yields_2 = require("@civ-clone/civ1-science/Yields");
const Seated_1 = __importDefault(require("@civ-clone/civ1-player/Rules/Seated"));
const YieldModifier_1 = __importDefault(require("@civ-clone/core-city/Rules/YieldModifier"));
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
const map_1 = require("./map");
/** The Emperor Xian's id. */
exports.EMPEROR = 'emperor';
/** What the city the court is in makes besides, of gold and of research: half as much again. */
exports.COURT = 0.5;
/** How many turns there must be between moving him and moving him again. */
exports.MOVE_EVERY = 5;
/**
 * The Emperor, whom Cao Cao brought to Xuchang in 196. Whoever holds him rules in his name: their officers grow a
 *  little more loyal each turn, past what they'd otherwise be content with, and the city he is in gains by the court.
 *
 * `at` is where he is as the game opens: nowhere, with `null`, in a game played out of his sight.
 */
const registerEmperor = (game, at = map_1.sites.Xuchang) => {
    const tokens = new base_held_token_1.HeldTokens(game, {
        moveEvery: exports.MOVE_EVERY,
        automatic: (player) => !(0, isHuman_1.default)(player, game.clients),
        keepsIn: (player) => {
            var _a;
            return (_a = game.cities
                .getByPlayer(player)
                .find((city) => game.cityImprovements
                .getByCity(city)
                .some((improvement) => improvement instanceof CityImprovements_1.Palace))) !== null && _a !== void 0 ? _a : null;
        },
    });
    game.classes.register(base_held_token_1.HeldToken);
    game.rules.register(...(0, base_held_token_1.heldTokenRules)(tokens, 'three-kingdoms'), new base_officer_1.LoyaltyChange('three-kingdoms:officer/loyalty/emperor', new Criterion_1.default((officer) => officer.captor() === null &&
        officer.player() !== null &&
        tokens.holderOf(exports.EMPEROR) === officer.player()), new Effect_1.default(() => 1)), new YieldModifier_1.default('three-kingdoms:city/yield-modifier/court', new Criterion_1.default((city) => tokens.registry().getByCity(city).length > 0), new Effect_1.default((city, _, base) => [Yields_1.Gold, Yields_2.Research].map((YieldType) => new YieldType(Math.floor(base
        .filter((made) => made instanceof YieldType)
        .reduce((total, made) => total + made.value(), 0) * exports.COURT), 'Court')))), new Seated_1.default('three-kingdoms:players/seated/emperor', new Low_1.default(), new Effect_1.default((world) => {
        const city = at === null ? null : game.cities.getByTile(world.get(at.x, at.y));
        if (city !== null) {
            tokens.add(exports.EMPEROR, city);
        }
    })));
    return tokens;
};
exports.registerEmperor = registerEmperor;
exports.default = exports.registerEmperor;
//# sourceMappingURL=registerEmperor.js.map