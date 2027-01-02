"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.openingRoads = exports.ROADS_PER_CITY = void 0;
const Desert_1 = __importDefault(require("@civ-clone/base-terrain-desert/Desert"));
const Forest_1 = __importDefault(require("@civ-clone/base-terrain-forest/Forest"));
const Grassland_1 = __importDefault(require("@civ-clone/base-terrain-grassland/Grassland"));
const Hills_1 = __importDefault(require("@civ-clone/base-terrain-hills/Hills"));
const Jungle_1 = __importDefault(require("@civ-clone/base-terrain-jungle/Jungle"));
const Mountains_1 = __importDefault(require("@civ-clone/base-terrain-mountains/Mountains"));
const Plains_1 = __importDefault(require("@civ-clone/base-terrain-plains/Plains"));
const River_1 = __importDefault(require("@civ-clone/base-terrain-river/River"));
const Swamp_1 = __importDefault(require("@civ-clone/base-terrain-swamp/Swamp"));
/** How many of each opening city's tiles have a road as the game opens. */
exports.ROADS_PER_CITY = 3;
// What a road costs to lay across each terrain, for choosing where one runs: through open country and over the
//  passes, as roads do.
const ROAD_COSTS = new Map([
    [Grassland_1.default, 2],
    [Plains_1.default, 2],
    [River_1.default, 3],
    [Desert_1.default, 3],
    [Forest_1.default, 4],
    [Hills_1.default, 4],
    [Jungle_1.default, 4],
    [Mountains_1.default, 8],
    [Swamp_1.default, 5],
]);
/**
 * The roads there as the game opens. Trade comes from river, sea and roads, and research from trade: each opening
 *  city has a road on up to `ROADS_PER_CITY` of the Grassland or Plains tiles beside it, where a road adds one
 *  trade: the first there are, reading from the north-west, and fewer where rivers and hills leave fewer.
 *  And each power's cities are joined to its capital by road, the cheapest way over the land: the nearest city
 *  first, then each of the rest to the nearest tile of the roads already laid.
 */
const openingRoads = (map, seats, spines = []) => {
    const rows = map.terrain.trim().split(/\s+/), terrainAt = (x, y) => { var _a, _b; return map.legend[(_b = (_a = rows[y]) === null || _a === void 0 ? void 0 : _a[x]) !== null && _b !== void 0 ? _b : '']; }, roads = new Map(), index = (x, y) => x + y * map.width, lay = (x, y) => void roads.set(index(x, y), { x, y });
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
                    const x = tile % map.width, y = (tile - x) / map.width;
                    reached = [...apart].find((city) => city.x === x && city.y === y);
                    if (reached) {
                        break;
                    }
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            const step = ROAD_COSTS.get(terrainAt(x + dx, y + dy));
                            if (step === undefined ||
                                x + dx < 0 ||
                                x + dx >= map.width ||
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
                break;
            }
            apart.delete(reached);
            for (let tile = index(reached.x, reached.y); tile !== undefined; tile = from.get(tile)) {
                const x = tile % map.width, y = (tile - x) / map.width;
                joined.push({ x, y });
                if (!cities.some((city) => city.x === x && city.y === y)) {
                    lay(x, y);
                }
            }
        }
        // The cities and every tile of the ways between them: what the power's own country is drawn round.
        spines.push(joined);
    });
    return [...roads.values()];
};
exports.openingRoads = openingRoads;
//# sourceMappingURL=roads.js.map