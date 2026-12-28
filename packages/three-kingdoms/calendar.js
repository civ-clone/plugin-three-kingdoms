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
exports.calendarRules = exports.calendarOf = exports.FIRST_CALENDAR = exports.FIRST_MAP_ID = void 0;
const core_scenario_1 = require("@civ-clone/core-scenario");
const scenario_1 = __importStar(require("./scenario"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const End_1 = __importDefault(require("@civ-clone/core-turn-based-game/Rules/End"));
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const Year_1 = __importDefault(require("@civ-clone/core-game-year/Rules/Year"));
const endGame_1 = __importDefault(require("@civ-clone/core-turn-based-game/lib/endGame"));
/**
 * The map the scenario's first version was played on, 40 tiles by 30, by its id (`World#generatorId()`): a save made
 *  then names it.
 */
exports.FIRST_MAP_ID = 'three-kingdoms-test-map';
/** The calendar that went with it: a year a turn, so 280 came with turn 81. */
exports.FIRST_CALENDAR = {
    firstYear: scenario_1.FIRST_YEAR,
    yearsPerTurn: 1,
    lastYear: scenario_1.LAST_YEAR,
};
// The world a game is played on, once anything stands on it. A game holds no world of its own to ask.
const worldOf = (game) => {
    var _a;
    const [city] = game.cities.entries();
    if (city !== undefined) {
        return city.tile().map();
    }
    const [unit] = game.units.entries();
    return (_a = unit === null || unit === void 0 ? void 0 : unit.tile().map()) !== null && _a !== void 0 ? _a : null;
};
/**
 * The calendar `game` runs on: the scenario's, or the first map's for a game that was saved on it. Such a game is
 *  played out as it was begun, a year a turn, and doesn't find itself decades back with 80 turns added.
 */
const calendarOf = (game) => {
    var _a;
    return ((_a = worldOf(game)) === null || _a === void 0 ? void 0 : _a.generatorId()) === exports.FIRST_MAP_ID
        ? exports.FIRST_CALENDAR
        : scenario_1.default.calendar;
};
exports.calendarOf = calendarOf;
/**
 * The year of a turn, and the game's end in its last year, in place of core-scenario's two rules and by their ids:
 *  those read the scenario's one calendar, and these the calendar of the game (`calendarOf`). The game ends as
 *  core-scenario ends it, with no winner and for `LAST_YEAR_REASON`.
 */
const calendarRules = (game) => {
    const ids = (0, core_scenario_1.scenarioRuleIds)(scenario_1.default.id);
    return [
        new Year_1.default(ids.year, new High_1.default(), new Effect_1.default((turn) => (0, core_scenario_1.yearOf)((0, exports.calendarOf)(game), turn))),
        new End_1.default(ids.lastYear, new Criterion_1.default((turn) => game.year.value(turn.value()) >= (0, exports.calendarOf)(game).lastYear), new Effect_1.default((turn) => {
            (0, endGame_1.default)(core_scenario_1.LAST_YEAR_REASON, null, game.gameResult, game.rules, turn);
        })),
    ];
};
exports.calendarRules = calendarRules;
exports.default = exports.calendarRules;
//# sourceMappingURL=calendar.js.map