"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OFFICERS = exports.ENVOY = void 0;
const Civilizations_1 = require("../Civilizations");
const places_1 = require("./places");
/** Who goes to Sun Quan for an alliance. */
exports.ENVOY = 'zhuge-liang';
const person = (id, [command, governance, guile, loyalty], post) => ({
    id,
    command,
    governance,
    guile,
    loyalty,
    ...(post === undefined ? {} : { at: post }),
});
/**
 * Who serves whom in October 208, and where. The skills are `officerRoster.ts`'s where somebody is in both, and my own
 *  reading of each one's record where not. Huang Zhong and Wei Yan are at Linxiang, as the novel has it, and Cao Cao's
 *  only in name: both are soon Liu Bei's.
 */
exports.OFFICERS = [
    [
        Civilizations_1.Shu,
        [
            person('guan-yu', [9, 5, 5, 100], places_1.HANJIN[0]),
            person('zhang-fei', [9, 3, 4, 100], places_1.BRIDGE),
            person('zhao-yun', [9, 5, 6, 95], places_1.ROAD[0]),
            person(exports.ENVOY, [3, 10, 10, 100], (0, places_1.at)('Xiakou')),
            person('mi-zhu', [1, 7, 5, 95]),
        ],
    ],
    [
        Civilizations_1.Wei,
        [
            person('cao-chun', [8, 4, 4, 95], places_1.HORSEMEN),
            person('cao-ren', [8, 6, 5, 95], (0, places_1.at)('Jiangling')),
            person('xu-huang', [8, 4, 5, 75], (0, places_1.at)('Xiangyang')),
            person('jia-xu', [3, 6, 10, 75], (0, places_1.at)('Wancheng')),
            person('huang-zhong', [9, 4, 4, 35], (0, places_1.at)('Linxiang')),
            person('wei-yan', [8, 4, 5, 30]),
        ],
    ],
    [
        Civilizations_1.Wu,
        [
            person('zhou-yu', [9, 7, 9, 95], (0, places_1.at)('Chaisang')),
            person('lu-su', [4, 8, 9, 85], (0, places_1.at)('Nanchang')),
            person('cheng-pu', [7, 5, 5, 90]),
            person('huang-gai', [7, 6, 6, 90]),
            person('gan-ning', [8, 3, 5, 80]),
        ],
    ],
];
exports.default = exports.OFFICERS;
//# sourceMappingURL=officers.js.map