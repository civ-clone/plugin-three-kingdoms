"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SOUTHERN_COMMANDERIES = exports.FANKOU = exports.FACING_WULIN = exports.SOUTH_BANK = exports.SHIPS_ON_A_TILE = exports.CAMP = exports.MOORINGS = exports.JIANGLING_ROADS = exports.HANJIN = exports.BRIDGE = exports.HORSEMEN = exports.ROAD = exports.at = void 0;
const map_1 = require("./map");
/** The tile of one of the chapter's towns. */
const at = (site) => ({
    x: map_1.sites[site].x,
    y: map_1.sites[site].y,
});
exports.at = at;
const tiles = (...places) => places.map(([x, y]) => ({ x, y }));
/** Where Liu Bei's people are as Cao Cao's horsemen come up with them: east of the Long Slope, short of the Han. */
exports.ROAD = tiles([17, 19], [17, 20], [18, 20], [18, 21]);
/** Where the horsemen after them are. */
exports.HORSEMEN = { x: 16, y: 14 };
/** The bridge on the Zhang river, which Zhang Fei held. */
exports.BRIDGE = { x: 15, y: 20 };
/** Where Guan Yu's ships wait on the Han. */
exports.HANJIN = tiles([20, 19], [21, 20]);
/** Where Cao Cao's ships come from, by Jiangling, and go back to. */
exports.JIANGLING_ROADS = tiles([16, 26], [17, 26], [18, 27], [17, 27]);
/** Wulin, on the north bank: where the ships lie chained two to a tile, and where the army camps behind them. */
exports.MOORINGS = tiles([30, 27], [29, 28], [31, 26], [28, 29], [27, 30]), exports.CAMP = tiles([29, 27], [28, 28], [30, 26], [28, 27]);
/** How many ships lie on each tile of the moorings. */
exports.SHIPS_ON_A_TILE = 2;
/** The south bank below the Red Cliffs, where the army lands if nobody stops it. */
exports.SOUTH_BANK = tiles([34, 28], [34, 27], [33, 28], [33, 29]);
/** Where Sun Quan's ships face them from, upwind of nobody's fire. */
exports.FACING_WULIN = tiles([34, 25], [35, 25], [34, 24], [35, 24]);
/** Fankou, where the fire boats are made ready. */
exports.FANKOU = tiles([38, 24], [39, 24]);
/** What the chapter is won with: the four commanderies south of the Yangtze. */
exports.SOUTHERN_COMMANDERIES = [
    (0, exports.at)('Linyuan'),
    (0, exports.at)('Linxiang'),
    (0, exports.at)('Quanling'),
    (0, exports.at)('Chenxian'),
];
//# sourceMappingURL=places.js.map