"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scenario = exports.LAST_YEAR = exports.FIRST_YEAR = void 0;
const Advances_1 = require("@civ-clone/civ1-science/Advances");
const Leaders_1 = require("./Leaders");
const Units_1 = require("./Units");
const Civilizations_1 = require("./Civilizations");
const CityImprovements_1 = require("@civ-clone/civ1-city-improvement/CityImprovements");
const map_1 = __importDefault(require("./map"));
/** The first year, a turn a year, and the year the game ends with. */
exports.FIRST_YEAR = 200, exports.LAST_YEAR = 280;
// What every seat opens with: its capital at size 3 with a Palace, a second city, a garrison in each, Migrants to
//  found a third, and gold. Each also knows one advance the others don't.
const opening = (capital, at, second, secondAt, advance) => ({
    choosable: true,
    start: at,
    cities: [
        { name: capital, at, capital: true, size: 3, improvements: [CityImprovements_1.Palace] },
        { name: second, at: secondAt },
    ],
    units: [
        { type: Units_1.Halberdier, at, count: 3 },
        { type: Units_1.Migrants, at },
        { type: Units_1.Halberdier, at: secondAt },
    ],
    advances: [Advances_1.Alphabet, Advances_1.BronzeWorking, advance],
    gold: 150,
});
/**
 * The scenario: four powers on the placeholder map, each with two cities, in 200, the year Cao Cao and Yuan Shao
 *  fought for the north at Guandu and Sun Quan succeeded his brother. Wei and Hebei open at war across the Yellow
 *  River, and everyone else is at peace with everyone. It ends with 280, the year Wu fell.
 *
 * History is telescoped: the powers carry the names of the states their founders' successors proclaimed between 220
 *  and 229, and Liu Bei holds the west fourteen years early.
 */
exports.scenario = {
    id: 'three-kingdoms',
    map: map_1.default,
    seats: [
        {
            civilization: Civilizations_1.Wei,
            leaders: [Leaders_1.CaoCao],
            ...opening('Xuchang', { x: 21, y: 12 }, 'Luoyang', { x: 15, y: 11 }, Advances_1.CeremonialBurial),
        },
        {
            civilization: Civilizations_1.Hebei,
            leaders: [Leaders_1.YuanShao],
            ...opening('Ye', { x: 20, y: 6 }, 'Nanpi', { x: 29, y: 5 }, Advances_1.HorsebackRiding),
        },
        {
            civilization: Civilizations_1.Shu,
            leaders: [Leaders_1.LiuBei],
            ...opening('Chengdu', { x: 7, y: 18 }, 'Nanzheng', { x: 10, y: 15 }, Advances_1.Masonry),
        },
        {
            civilization: Civilizations_1.Wu,
            leaders: [Leaders_1.SunQuan],
            ...opening('Jianye', { x: 31, y: 20 }, 'Chaisang', { x: 23, y: 21 }, Advances_1.MapMaking),
        },
    ],
    // Everyone has met. In Civilization two who have met with no treaty are at war, so every pair has one.
    relations: [
        { between: [Civilizations_1.Wei, Civilizations_1.Hebei], treaty: 'war' },
        { between: [Civilizations_1.Wei, Civilizations_1.Shu], treaty: 'peace' },
        { between: [Civilizations_1.Wei, Civilizations_1.Wu], treaty: 'peace' },
        { between: [Civilizations_1.Hebei, Civilizations_1.Shu], treaty: 'peace' },
        { between: [Civilizations_1.Hebei, Civilizations_1.Wu], treaty: 'peace' },
        { between: [Civilizations_1.Shu, Civilizations_1.Wu], treaty: 'peace' },
    ],
    calendar: { firstYear: exports.FIRST_YEAR, yearsPerTurn: 1, lastYear: exports.LAST_YEAR },
};
exports.default = exports.scenario;
//# sourceMappingURL=scenario.js.map