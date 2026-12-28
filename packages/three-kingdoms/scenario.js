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
exports.scenario = exports.HOME_SEEN_WITHIN = exports.WHOLE_MAP_SEEN = exports.ROADS_PER_CITY = exports.CITY_SIZE = exports.CAPITAL_SIZE = exports.LAST_YEAR = exports.TURNS_PER_YEAR = exports.FIRST_YEAR = void 0;
const Advances_1 = require("@civ-clone/civ1-science/Advances");
const Leaders_1 = require("./Leaders");
const Units_1 = require("./Units");
const Civilizations_1 = require("./Civilizations");
const Desert_1 = __importDefault(require("@civ-clone/base-terrain-desert/Desert"));
const Forest_1 = __importDefault(require("@civ-clone/base-terrain-forest/Forest"));
const Grassland_1 = __importDefault(require("@civ-clone/base-terrain-grassland/Grassland"));
const Hills_1 = __importDefault(require("@civ-clone/base-terrain-hills/Hills"));
const Jungle_1 = __importDefault(require("@civ-clone/base-terrain-jungle/Jungle"));
const Mountains_1 = __importDefault(require("@civ-clone/base-terrain-mountains/Mountains"));
const CityImprovements_1 = require("@civ-clone/civ1-city-improvement/CityImprovements");
const Plains_1 = __importDefault(require("@civ-clone/base-terrain-plains/Plains"));
const River_1 = __importDefault(require("@civ-clone/base-terrain-river/River"));
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
const map_1 = __importStar(require("./map"));
/** The first year, how many turns a year has, and the year the game ends with. */
exports.FIRST_YEAR = 200, exports.TURNS_PER_YEAR = 2, exports.LAST_YEAR = 280;
/** How many citizens a capital opens with, and every other city. */
exports.CAPITAL_SIZE = 3, exports.CITY_SIZE = 2;
const at = (site) => ({ x: map_1.sites[site].x, y: map_1.sites[site].y });
// What every seat opens with: its capital with a Palace, its other cities, a garrison in each, Migrants to found
//  one more, and gold. Each also knows one advance the others don't.
const opening = (capital, others, advance) => ({
    choosable: true,
    start: at(capital),
    cities: [
        {
            name: capital,
            at: at(capital),
            capital: true,
            size: exports.CAPITAL_SIZE,
            improvements: [CityImprovements_1.Palace],
        },
        ...others.map((name) => ({ name, at: at(name), size: exports.CITY_SIZE })),
    ],
    units: [
        { type: Units_1.Halberdier, at: at(capital), count: 3 },
        { type: Units_1.Migrants, at: at(capital) },
        ...others.map((name) => ({ type: Units_1.Halberdier, at: at(name) })),
    ],
    advances: [Advances_1.Alphabet, Advances_1.BronzeWorking, advance],
    gold: 150,
});
/** How many of each opening city's tiles have a road as the game opens. */
exports.ROADS_PER_CITY = 3;
/**
 * Whether everyone opens having seen the whole map (the glue reads it). `false` leaves the map dark but for each
 *  power's own country: see `HOME_SEEN_WITHIN`.
 */
exports.WHOLE_MAP_SEEN = false;
/**
 * How much each power has seen as the game opens: every tile within this many of one of its opening cities, its
 *  own country and whatever of a neighbour's lies that near. Chenliu and Ye are five tiles apart, so Wei and Hebei,
 *  who open at war, each open having seen that city of the other's. A computer player knows of no city site on land it hasn't seen, and a garrison sees one tile, so
 *  with nothing seen its Migrants wander. Zero leaves each power with only what its cities and units see.
 */
exports.HOME_SEEN_WITHIN = 6;
const rows = map_1.default.terrain.trim().split(/\s+/), terrainAt = (x, y) => { var _a, _b; return map_1.default.legend[(_b = (_a = rows[y]) === null || _a === void 0 ? void 0 : _a[x]) !== null && _b !== void 0 ? _b : '']; }, 
// What a road costs to lay across each terrain, for choosing where one runs: through open country and over the
//  passes, as roads do.
ROAD_COSTS = new Map([
    [Grassland_1.default, 2],
    [Plains_1.default, 2],
    [River_1.default, 3],
    [Desert_1.default, 3],
    [Forest_1.default, 4],
    [Hills_1.default, 4],
    [Jungle_1.default, 4],
    [Mountains_1.default, 8],
]), 
/**
 * The roads there as the game opens. Trade comes from river, sea and roads, and research from trade: each opening
 *  city has a road on up to `ROADS_PER_CITY` of the Grassland or Plains tiles beside it, where a road adds one
 *  trade: the first there are, reading from the north-west, and fewer where rivers and hills leave fewer.
 *  And each power's cities are joined to its capital by road, the cheapest way over the land: the nearest city
 *  first, then each of the rest to the nearest tile of the roads already laid.
 */
openingRoads = (seats) => {
    const roads = new Map(), index = (x, y) => x + y * map_1.default.width, lay = (x, y) => void roads.set(index(x, y), { x, y });
    seats.forEach((cities) => {
        var _a, _b, _c;
        var _d;
        cities.forEach(({ x, y }) => [-1, 0, 1]
            .flatMap((dy) => [-1, 0, 1].map((dx) => [x + dx, y + dy]))
            .filter(([nearX, nearY]) => (nearX !== x || nearY !== y) &&
            [Grassland_1.default, Plains_1.default].includes(terrainAt(nearX, nearY)))
            .slice(0, exports.ROADS_PER_CITY)
            .forEach(([nearX, nearY]) => lay(nearX, nearY)));
        const [capital, ...rest] = cities, joined = [capital], apart = new Set(rest);
        while (apart.size > 0) {
            // The cheapest way from what is joined to every tile, a cost at a time.
            const cost = new Map(), from = new Map(), queue = [joined.map(({ x, y }) => index(x, y))];
            queue[0].forEach((tile) => cost.set(tile, 0));
            let reached;
            for (let spent = 0; spent < queue.length && !reached; spent++) {
                for (const tile of (_a = queue[spent]) !== null && _a !== void 0 ? _a : []) {
                    if (cost.get(tile) !== spent) {
                        continue;
                    }
                    const x = tile % map_1.default.width, y = (tile - x) / map_1.default.width;
                    reached = [...apart].find((city) => city.x === x && city.y === y);
                    if (reached) {
                        break;
                    }
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            const step = ROAD_COSTS.get(terrainAt(x + dx, y + dy));
                            if (step === undefined ||
                                x + dx < 0 ||
                                x + dx >= map_1.default.width ||
                                ((_b = cost.get(index(x + dx, y + dy))) !== null && _b !== void 0 ? _b : Infinity) <= spent + step) {
                                continue;
                            }
                            cost.set(index(x + dx, y + dy), spent + step);
                            from.set(index(x + dx, y + dy), tile);
                            ((_c = queue[_d = spent + step]) !== null && _c !== void 0 ? _c : (queue[_d] = [])).push(index(x + dx, y + dy));
                        }
                    }
                }
            }
            if (!reached) {
                // No way by land: `checkScenario` has no word for it, and a test does.
                return;
            }
            apart.delete(reached);
            for (let tile = index(reached.x, reached.y); tile !== undefined; tile = from.get(tile)) {
                const x = tile % map_1.default.width, y = (tile - x) / map_1.default.width;
                joined.push({ x, y });
                if (!cities.some((city) => city.x === x && city.y === y)) {
                    lay(x, y);
                }
            }
        }
    });
    return [...roads.values()];
};
/**
 * The scenario: four powers on the map of China, each with five cities where they stood, in 200, the year Cao Cao
 *  and Yuan Shao fought for the north at Guandu and Sun Quan succeeded his brother. Wei and Hebei open at war across
 *  the Yellow River, and everyone else is at peace with everyone. Two turns are a year, and it ends with 280, the
 *  year Wu fell.
 *
 * History is telescoped. The powers carry the names of the states their founders' successors proclaimed between 220
 *  and 229. Cao Cao's cities and Yuan Shao's are what each held in 200, and Sun Quan's what he inherited that year,
 *  but with his capital at Jianye, which he moved to in 211. Liu Bei has what he held from 214 to 219: in 200 he was
 *  a guest in Yuan Shao's camp, and the west was Liu Zhang's and Zhang Lu's. The lands between them, which were
 *  other warlords', stand empty.
 */
exports.scenario = {
    id: 'three-kingdoms',
    map: map_1.default,
    seats: [
        {
            civilization: Civilizations_1.Wei,
            leaders: [Leaders_1.CaoCao],
            ...opening('Xuchang', ['Luoyang', 'Chenliu', 'Xiapi', 'Wancheng'], Advances_1.CeremonialBurial),
        },
        {
            civilization: Civilizations_1.Hebei,
            leaders: [Leaders_1.YuanShao],
            ...opening('Ye', ['Nanpi', 'Jinyang', 'Ji', 'Linzi'], Advances_1.HorsebackRiding),
        },
        {
            civilization: Civilizations_1.Shu,
            leaders: [Leaders_1.LiuBei],
            ...opening('Chengdu', ['Nanzheng', 'Jiangzhou', 'Langzhong', 'Baidi'], Advances_1.Masonry),
        },
        {
            civilization: Civilizations_1.Wu,
            leaders: [Leaders_1.SunQuan],
            ...opening('Jianye', ['Wuxian', 'Shanyin', 'Chaisang', 'Nanchang'], Advances_1.MapMaking),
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
    calendar: {
        firstYear: exports.FIRST_YEAR,
        yearsPerTurn: 1 / exports.TURNS_PER_YEAR,
        lastYear: exports.LAST_YEAR,
    },
};
exports.scenario.tileImprovements = openingRoads(exports.scenario.seats.map(({ cities }) => cities.map(({ at }) => at))).map((position) => ({ position, improvements: [TileImprovements_1.Road] }));
exports.default = exports.scenario;
//# sourceMappingURL=scenario.js.map