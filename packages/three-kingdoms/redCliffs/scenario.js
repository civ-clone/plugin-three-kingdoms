"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scenario = exports.PEOPLE_TO_SAVE = exports.PEOPLE = exports.SHIPS_TO_BURN = exports.SHIPS = exports.FLEET = exports.ARMY_CROSSES = exports.ARMY_CAMPS = exports.FLEET_SAILS = exports.DAYS_PER_TURN = exports.LOST_REASON = exports.WON_REASON = exports.ID = void 0;
const Advances_1 = require("@civ-clone/civ1-science/Advances");
const places_1 = require("./places");
const Leaders_1 = require("../Leaders");
const Units_1 = require("../Units");
const core_scenario_1 = require("@civ-clone/core-scenario");
const Civilizations_1 = require("../Civilizations");
const Governments_1 = require("@civ-clone/civ1-government/Governments");
const CityImprovements_1 = require("@civ-clone/civ1-city-improvement/CityImprovements");
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
const map_1 = __importDefault(require("./map"));
const roads_1 = require("../roads");
/** Begins the id of every rule and objective of the chapter, and is the id of its set. */
exports.ID = 'three-kingdoms-red-cliffs';
/** Why the chapter ends when all it asks is done, and when it can't be any more. */
exports.WON_REASON = `${exports.ID}-won`, exports.LOST_REASON = `${exports.ID}-lost`;
/** How many days a turn is, and when Cao Cao's ships come down from Jiangling, his army after them, and across. */
exports.DAYS_PER_TURN = 5, exports.FLEET_SAILS = 8, exports.ARMY_CAMPS = 14, exports.ARMY_CROSSES = 32;
/** The fleet's arrival, by its id. */
exports.FLEET = 'fleet';
/** How many ships Cao Cao has, and how many of them he can lose and still think of crossing. */
exports.SHIPS = 10, exports.SHIPS_TO_BURN = 6;
/** How many of Liu Bei's people there are on the road, and how many have to be brought to safety. */
exports.PEOPLE = 8, exports.PEOPLE_TO_SAVE = 3;
// Nothing is discovered in a year.
const KNOWN = [
    Advances_1.Alphabet,
    Advances_1.BronzeWorking,
    Advances_1.CeremonialBurial,
    Advances_1.CodeOfLaws,
    Advances_1.Currency,
    Advances_1.HorsebackRiding,
    Advances_1.IronWorking,
    Advances_1.MapMaking,
    Advances_1.Masonry,
    Advances_1.Monarchy,
    Advances_1.Pottery,
];
/**
 * Red Cliffs, from October 208 to the autumn of 209. Cao Cao has Jing province from Liu Biao's son without a fight, and
 *  his horsemen are on the heels of Liu Bei, who has a crowd of people with him and is making for the Han, where Guan Yu
 *  has the ships. From there it is down to Xiakou, and to Sun Quan for an alliance; then the fire on the river; then,
 *  while the others fight over Jiangling, the four commanderies of the south.
 *
 * History is followed, and the novel where it says more. Two things are bent. The four commanderies had gone over to
 *  Cao Cao in name, and here he has a few soldiers in each. And Xiakou was held by Liu Biao's other son, Liu Qi, who was
 *  Liu Bei's friend: it is Liu Bei's.
 */
exports.scenario = {
    id: exports.ID,
    map: map_1.default,
    calendar: {
        firstYear: (0, core_scenario_1.yearOfDate)({ year: 208, month: 10, day: 1 }),
        yearsPerTurn: (0, core_scenario_1.daysPerTurn)(exports.DAYS_PER_TURN, 208),
        lastYear: (0, core_scenario_1.yearOfDate)({ year: 209, month: 9, day: 30 }),
        lastYearReason: exports.LOST_REASON,
    },
    seats: [
        {
            civilization: Civilizations_1.Shu,
            leaders: [Leaders_1.LiuBei],
            choosable: true,
            start: (0, places_1.at)('Xiakou'),
            government: Governments_1.Monarchy,
            advances: KNOWN,
            gold: 100,
            cities: [
                {
                    name: 'Xiakou',
                    at: (0, places_1.at)('Xiakou'),
                    capital: true,
                    size: 4,
                    improvements: [CityImprovements_1.Palace],
                },
            ],
            units: [
                { type: Units_1.Halberdier, at: (0, places_1.at)('Xiakou'), count: 3 },
                { type: Units_1.Crossbowman, at: (0, places_1.at)('Xiakou'), count: 3 },
                { type: Units_1.Lancer, at: (0, places_1.at)('Xiakou') },
                { type: Units_1.TowerShip, at: (0, places_1.at)('Xiakou') },
                ...places_1.HANJIN.map((place, index) => ({
                    type: Units_1.TowerShip,
                    at: place,
                    count: index === 0 ? 2 : 1,
                })),
                { type: Units_1.Halberdier, at: places_1.BRIDGE, count: 2 },
                { type: Units_1.Lancer, at: places_1.ROAD[0] },
                ...places_1.ROAD.map((place) => ({
                    type: Units_1.Refugees,
                    at: place,
                    count: exports.PEOPLE / places_1.ROAD.length,
                })),
            ],
        },
        {
            civilization: Civilizations_1.Wei,
            leaders: [Leaders_1.CaoCao],
            choosable: false,
            start: (0, places_1.at)('Xiangyang'),
            government: Governments_1.Monarchy,
            advances: KNOWN,
            gold: 200,
            cities: [
                {
                    name: 'Xiangyang',
                    at: (0, places_1.at)('Xiangyang'),
                    capital: true,
                    size: 5,
                    improvements: [CityImprovements_1.Palace],
                },
                { name: 'Wancheng', at: (0, places_1.at)('Wancheng'), size: 4 },
                { name: 'Jiangling', at: (0, places_1.at)('Jiangling'), size: 5 },
                { name: 'Linyuan', at: (0, places_1.at)('Linyuan'), size: 2 },
                { name: 'Linxiang', at: (0, places_1.at)('Linxiang'), size: 3 },
                { name: 'Quanling', at: (0, places_1.at)('Quanling'), size: 2 },
                { name: 'Chenxian', at: (0, places_1.at)('Chenxian'), size: 2 },
            ],
            units: [
                { type: Units_1.Halberdier, at: (0, places_1.at)('Xiangyang'), count: 3 },
                { type: Units_1.Crossbowman, at: (0, places_1.at)('Xiangyang'), count: 2 },
                { type: Units_1.Halberdier, at: (0, places_1.at)('Wancheng'), count: 2 },
                { type: Units_1.Halberdier, at: (0, places_1.at)('Jiangling'), count: 3 },
                { type: Units_1.Crossbowman, at: (0, places_1.at)('Jiangling'), count: 2 },
                // Cao Cao's own horsemen, who covered three hundred li, nearly eighty miles, in a day and a night to catch them.
                { type: Units_1.Lancer, at: places_1.HORSEMEN, count: 5 },
                ...['Linyuan', 'Linxiang'].flatMap((town) => [
                    { type: Units_1.Halberdier, at: (0, places_1.at)(town) },
                    { type: Units_1.Crossbowman, at: (0, places_1.at)(town) },
                ]),
                // The two far ones went over almost without a blow.
                { type: Units_1.Halberdier, at: (0, places_1.at)('Quanling') },
                { type: Units_1.Halberdier, at: (0, places_1.at)('Chenxian') },
            ],
        },
        {
            civilization: Civilizations_1.Wu,
            leaders: [Leaders_1.SunQuan],
            choosable: false,
            start: (0, places_1.at)('Chaisang'),
            government: Governments_1.Monarchy,
            advances: KNOWN,
            gold: 200,
            cities: [
                {
                    name: 'Chaisang',
                    at: (0, places_1.at)('Chaisang'),
                    capital: true,
                    size: 5,
                    improvements: [CityImprovements_1.Palace],
                },
                { name: 'Nanchang', at: (0, places_1.at)('Nanchang'), size: 4 },
            ],
            units: [
                { type: Units_1.Halberdier, at: (0, places_1.at)('Chaisang'), count: 3 },
                { type: Units_1.Crossbowman, at: (0, places_1.at)('Chaisang'), count: 2 },
                { type: Units_1.TowerShip, at: (0, places_1.at)('Chaisang'), count: 4 },
                { type: Units_1.Halberdier, at: (0, places_1.at)('Nanchang'), count: 2 },
            ],
        },
    ],
    relations: [
        { between: [Civilizations_1.Shu, Civilizations_1.Wei], treaty: 'war' },
        { between: [Civilizations_1.Shu, Civilizations_1.Wu], treaty: 'peace' },
        { between: [Civilizations_1.Wei, Civilizations_1.Wu], treaty: 'peace' },
    ],
    arrivals: [
        {
            id: exports.FLEET,
            civilization: Civilizations_1.Wei,
            turn: exports.FLEET_SAILS,
            units: places_1.JIANGLING_ROADS.slice(0, 2).map((place) => ({
                type: Units_1.TowerShip,
                at: place,
                count: exports.SHIPS / 2,
            })),
        },
        {
            id: 'army',
            civilization: Civilizations_1.Wei,
            turn: exports.ARMY_CAMPS,
            units: places_1.CAMP.flatMap((place) => [
                { type: Units_1.Halberdier, at: place },
                { type: Units_1.Crossbowman, at: place },
            ]),
        },
    ],
    tileImprovements: (0, roads_1.openingRoads)(map_1.default, [
        // Cao Cao's road south, down the Long Slope to Jiangling; and the one that joins the southern commanderies.
        [(0, places_1.at)('Xiangyang'), (0, places_1.at)('Wancheng'), places_1.BRIDGE, (0, places_1.at)('Jiangling')],
        [(0, places_1.at)('Linxiang'), (0, places_1.at)('Linyuan'), (0, places_1.at)('Quanling'), (0, places_1.at)('Chenxian')],
        [(0, places_1.at)('Xiakou')],
        [(0, places_1.at)('Chaisang'), (0, places_1.at)('Nanchang')],
    ]).map((position) => ({ position, improvements: [TileImprovements_1.Road] })),
};
exports.default = exports.scenario;
//# sourceMappingURL=scenario.js.map