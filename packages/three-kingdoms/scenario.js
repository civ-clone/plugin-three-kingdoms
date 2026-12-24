"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scenario = exports.WHOLE_MAP_SEEN = exports.JOINED_WITHIN = exports.ROADS_PER_CITY = exports.LAST_YEAR = exports.FIRST_YEAR = void 0;
const Advances_1 = require("@civ-clone/civ1-science/Advances");
const Leaders_1 = require("./Leaders");
const Units_1 = require("./Units");
const Civilizations_1 = require("./Civilizations");
const Grassland_1 = __importDefault(require("@civ-clone/base-terrain-grassland/Grassland"));
const Mountains_1 = __importDefault(require("@civ-clone/base-terrain-mountains/Mountains"));
const Ocean_1 = __importDefault(require("@civ-clone/base-terrain-ocean/Ocean"));
const CityImprovements_1 = require("@civ-clone/civ1-city-improvement/CityImprovements");
const Plains_1 = __importDefault(require("@civ-clone/base-terrain-plains/Plains"));
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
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
/** How many of each opening city's tiles have a road as the game opens, and how near two cities are to be joined. */
exports.ROADS_PER_CITY = 3, exports.JOINED_WITHIN = 6;
/**
 * Whether everyone opens having seen the whole map (the glue reads it). The lie of the land was no secret, and a
 *  computer player knows of no city site on land it hasn't seen: without this its Migrants wander for twenty turns
 *  before they found a city. `false` leaves each power with what its cities and units see.
 */
exports.WHOLE_MAP_SEEN = true;
const rows = map_1.default.terrain.trim().split(/\s+/), terrainAt = (x, y) => { var _a, _b; return map_1.default.legend[(_b = (_a = rows[y]) === null || _a === void 0 ? void 0 : _a[x]) !== null && _b !== void 0 ? _b : '']; }, 
/**
 * The roads there as the game opens. Trade comes from river, sea and roads, and research from trade: each opening
 *  city has a road on the nearest `ROADS_PER_CITY` Grassland or Plains tiles it works, where a road adds one trade,
 *  and a power's two cities are joined by one where they are within `JOINED_WITHIN` tiles of each other.
 */
openingRoads = (pairs) => {
    const roads = new Map(), lay = (x, y) => void roads.set(`${x},${y}`, { x, y });
    pairs.forEach(([capital, second]) => {
        [capital, second].forEach(({ x, y }) => [-1, 0, 1]
            .flatMap((dy) => [-1, 0, 1].map((dx) => [x + dx, y + dy]))
            .filter(([nearX, nearY]) => (nearX !== x || nearY !== y) &&
            [Grassland_1.default, Plains_1.default].includes(terrainAt(nearX, nearY)))
            .slice(0, exports.ROADS_PER_CITY)
            .forEach(([nearX, nearY]) => lay(nearX, nearY)));
        const steps = Math.max(Math.abs(second.x - capital.x), Math.abs(second.y - capital.y));
        if (steps > exports.JOINED_WITHIN) {
            return;
        }
        for (let step = 1; step < steps; step++) {
            const x = Math.round(capital.x + ((second.x - capital.x) * step) / steps), y = Math.round(capital.y + ((second.y - capital.y) * step) / steps);
            if (![Mountains_1.default, Ocean_1.default, undefined].includes(terrainAt(x, y))) {
                lay(x, y);
            }
        }
    });
    return [...roads.values()];
};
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
exports.scenario.tileImprovements = openingRoads(exports.scenario.seats.map(({ cities }) => [
    cities[0].at,
    cities[1].at,
])).map((position) => ({ position, improvements: [TileImprovements_1.Road] }));
exports.default = exports.scenario;
//# sourceMappingURL=scenario.js.map