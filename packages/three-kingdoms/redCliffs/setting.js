"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RED_CLIFFS = exports.fireIn = exports.CHAPTER_SWITCHED_OFF = void 0;
const base_fire_attack_1 = require("@civ-clone/base-fire-attack");
const Units_1 = require("../Units");
const officers_1 = require("./officers");
const scenario_1 = require("./scenario");
const story_1 = require("./story");
const Civilizations_1 = require("../Civilizations");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const landmarkData_1 = __importDefault(require("./landmarkData"));
const MayNegotiate_1 = __importDefault(require("@civ-clone/library-diplomacy/Rules/Player/MayNegotiate"));
const registerGlue_1 = require("../registerGlue");
const landmarks_1 = require("../landmarks");
const map_1 = __importDefault(require("./map"));
const content_1 = __importDefault(require("./content"));
const orders_1 = __importDefault(require("./orders"));
const wind_1 = require("./wind");
/**
 * The rules of Civilization's that the chapter switches off besides the scenario's: how it ends is its objectives' to
 *  say, no town grows or starves in ten months, and one that is taken is the same town after it.
 */
exports.CHAPTER_SWITCHED_OFF = [
    ...registerGlue_1.SWITCHED_OFF,
    'civ1-player:unit/destroyed/defeat-when-no-cities',
    'civ1-player:city/lost/defeat-when-last-city',
    'civ1-game-end:turn/end/conquest',
    'civ1-city:city/food-storage/grow',
    'civ1-city:city/food-exhausted/shrink',
    'civ1-city:city/captured/shrink',
    'civ1-city:unit/defeated/shrink-defended-city',
    'civ1-game-end:city/captured/civil-war',
    // One ship of those at anchor is one ship, and a soldier who stands in front of a crowd doesn't fall for all of it.
    'civ1-unit:unit/defeated/destroy-stack',
];
const fires = new WeakMap();
/** The fires that can be lit in `game`, and its wind, for a page to ask: `null` in a game that isn't the chapter. */
const fireIn = (game) => { var _a; return (_a = fires.get(game)) !== null && _a !== void 0 ? _a : null; };
exports.fireIn = fireIn;
const registerFire = (game, { alliances }) => {
    const fire = new base_fire_attack_1.Fire(game, {
        lights: (unit) => unit instanceof Units_1.FireBoat,
        // Chained together, and full of men who were sick of the water: nobody got one clear.
        catches: (unit) => unit instanceof Units_1.TowerShip ? 0.9 : unit instanceof Units_1.FireBoat ? 1 : 0,
        wind: wind_1.windOn,
        // Along the chains it goes nearly as well as down the wind.
        spreads: [1, 0.9, 0.8, 0.4, 0.1],
        isEnemy: (player, other) => alliances.atWar(player, other),
    });
    fires.set(game, fire);
    game.rules.register(...(0, base_fire_attack_1.fireRules)(game, fire, scenario_1.ID));
};
/** Red Cliffs, the campaign's chapter for 208. */
exports.RED_CLIFFS = {
    id: scenario_1.ID,
    opening: { scenario: scenario_1.scenario, seen: null, switchedOff: exports.CHAPTER_SWITCHED_OFF },
    officers: officers_1.OFFICERS,
    // At Xu, a long way behind the army.
    emperor: null,
    landmarks: {
        landmarks: (0, landmarks_1.landmarksOf)(landmarkData_1.default),
        width: map_1.default.width,
        height: map_1.default.height,
    },
    // Sun Quan hears nobody but Liu Bei, and not before his envoy has come; Cao Cao needs no friends. And nobody thinks
    //  better of it in the middle of the war.
    alliances: (game) => ({
        willing: (player, other) => [player, other].every((one) => [Civilizations_1.Shu, Civilizations_1.Wu].some((side) => one.civilization() instanceof side)) &&
            [player, other].some((one) => (0, story_1.hasDone)(game, one, story_1.STEPS.envoy)),
        numbers: { asks: 0, leaves: 0 },
    }),
    // A month's grain, which takes an army to the next town.
    supply: { carried: 6 },
    content: content_1.default,
    story: (game, mechanics) => {
        (0, story_1.registerChapterStory)(game, mechanics);
        registerFire(game, mechanics);
        (0, orders_1.default)(game);
        // Nobody talks: what was to be said was said by then, and an alliance has its own way.
        game.rules.register(new MayNegotiate_1.default(`${scenario_1.ID}:player/may-negotiate/no`, new Effect_1.default(() => false)));
    },
};
exports.default = exports.RED_CLIFFS;
//# sourceMappingURL=setting.js.map