"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStory = exports.STORYLINES = exports.WEI_OBJECTIVES = exports.OBJECTIVE_RULES = exports.WEI_GROUP = void 0;
const core_objective_1 = require("@civ-clone/core-objective");
const core_scenario_1 = require("@civ-clone/core-scenario");
const Captured_1 = __importDefault(require("@civ-clone/core-city/Rules/Captured"));
const Created_1 = __importDefault(require("@civ-clone/core-city/Rules/Created"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Yields_1 = require("@civ-clone/civ1-treasury/Yields");
const Civilizations_1 = require("./Civilizations");
const Seated_1 = __importDefault(require("@civ-clone/civ1-player/Rules/Seated"));
const Transferred_1 = __importDefault(require("@civ-clone/core-city/Rules/Transferred"));
const scenario_1 = __importDefault(require("./scenario"));
/** The group Wei's storyline is assigned by, and what each of its ids begins with. */
exports.WEI_GROUP = 'three-kingdoms-wei';
/** The ids of the rules the storyline adds. */
exports.OBJECTIVE_RULES = {
    assign: 'three-kingdoms:players/seated/objectives',
    cityCreated: 'three-kingdoms:city/created/objectives',
    cityCaptured: 'three-kingdoms:city/captured/objectives',
    cityTransferred: 'three-kingdoms:city/transferred/objectives',
};
// A seat of the scenario's by its civilization, and its opening cities: a condition names a city by its tile, and
//  the tile is read from the description, so a city that moves on the map moves here.
const seatFor = (civilization) => scenario_1.default.seats.find((seat) => seat.civilization === civilization), tileOf = (civilization, name) => {
    const city = seatFor(civilization).cities.find((candidate) => candidate.name === name);
    if (city === undefined) {
        throw new TypeError(`${civilization.name} opens with no city called ${name}`);
    }
    return { x: city.at.x, y: city.at.y };
}, held = (civilization, name) => ({
    type: 'city-held',
    at: tileOf(civilization, name),
}), everyCityOf = (civilization) => seatFor(civilization).cities.map(({ name }) => held(civilization, name));
/**
 * Wei's storyline, from the history of 200 to 208: five steps, each open once the one before is done. What each
 *  asks is plain data the engine checks; its title and its story are the UI package's, by its id
 *  (`Objectives.<id>.title`, `.story` and `.completed`).
 *
 * - Guandu, 200 to 202: Yuan Shao came south with the greater army, and Cao Cao held him at the river until he
 *    died. Here: still hold Xuchang, Luoyang and Chenliu in 202.
 * - Ye, 204: Cao Cao took Yuan Shao's capital from his son Yuan Shang after a siege of six months.
 * - Nanpi, 205: he took the city from Yuan Tan, the eldest son, who died there.
 * - The north, 207: with Bing taken from Gao Gan and the Yuan brothers dead beyond the frontier, all that had been
 *    Yuan Shao's was Cao Cao's. Here: hold all five of Hebei's opening cities.
 * - South, 208: he marched for the Yangtze. Here: hold any one of Wu's opening cities, which he never did.
 *
 * The rewards are kept small. In the computer's hands Wei's cities make about 9 gold a turn in taxes as the game
 *  opens, 23 by turn 60 and 45 to 58 by the end, and a power keeps 100 to 350 in its treasury: each reward is a few
 *  turns' taxes when it is likely to be earned, and all five together are 500.
 */
exports.WEI_OBJECTIVES = [
    {
        id: `${exports.WEI_GROUP}-hold-the-river`,
        group: exports.WEI_GROUP,
        condition: {
            type: 'all-of',
            conditions: [
                held(Civilizations_1.Wei, 'Xuchang'),
                held(Civilizations_1.Wei, 'Luoyang'),
                held(Civilizations_1.Wei, 'Chenliu'),
                { type: 'year-reached', year: 202 },
            ],
        },
        reward: { gold: 50 },
    },
    {
        id: `${exports.WEI_GROUP}-take-ye`,
        group: exports.WEI_GROUP,
        condition: held(Civilizations_1.Hebei, 'Ye'),
        requires: [`${exports.WEI_GROUP}-hold-the-river`],
        reward: { gold: 75 },
    },
    {
        id: `${exports.WEI_GROUP}-take-nanpi`,
        group: exports.WEI_GROUP,
        condition: held(Civilizations_1.Hebei, 'Nanpi'),
        requires: [`${exports.WEI_GROUP}-take-ye`],
        reward: { gold: 75 },
    },
    {
        id: `${exports.WEI_GROUP}-unite-the-north`,
        group: exports.WEI_GROUP,
        condition: { type: 'all-of', conditions: everyCityOf(Civilizations_1.Hebei) },
        requires: [`${exports.WEI_GROUP}-take-nanpi`],
        reward: { gold: 150 },
    },
    {
        id: `${exports.WEI_GROUP}-march-south`,
        group: exports.WEI_GROUP,
        condition: { type: 'any-of', conditions: everyCityOf(Civilizations_1.Wu) },
        requires: [`${exports.WEI_GROUP}-unite-the-north`],
        reward: { gold: 150 },
    },
];
/** Which civilization's player is set which group of objectives as the game opens. The other powers have none yet. */
exports.STORYLINES = [[Civilizations_1.Wei, exports.WEI_GROUP]];
/**
 * The storylines, into `game`: objectives registered with Civilization's gold, the definitions, and the rules that
 *  assign them and check them.
 *
 * The definitions go in as the plugin loads, for a new game and for one a save is loaded into alike: a save holds
 *  each player's records and nothing of what an objective asks. The records are made once everyone is seated, which
 *  only a new game does.
 *
 * No rule here keeps `game`: core-objective finds the game a player is in itself, so a rule processed for another
 *  game that shares these rules (one made to load a save into) reads that game.
 */
const registerStory = (game) => {
    (0, core_objective_1.registerObjectives)(game, { gold: Yields_1.Gold });
    (0, core_objective_1.defineObjectives)(game, ...exports.WEI_OBJECTIVES);
    // A game made to load a save into shares the rules of the game it was made from: they are in it already.
    if (game.rules.getById(exports.OBJECTIVE_RULES.assign) !== null) {
        return;
    }
    const check = (...players) => players.forEach((player) => {
        if (player) {
            (0, core_objective_1.evaluateObjectives)(player);
        }
    });
    game.rules.register(
    // Whoever plays the power, a person or the computer: a computer player does nothing about its objectives, and
    //  completes them all the same.
    new Seated_1.default(exports.OBJECTIVE_RULES.assign, new Effect_1.default((world, players) => players.forEach((player) => {
        var _a;
        const civilization = (_a = (0, core_scenario_1.seatOf)(scenario_1.default, player)) === null || _a === void 0 ? void 0 : _a.civilization;
        exports.STORYLINES.filter(([of]) => of === civilization).forEach(([, group]) => (0, core_objective_1.assignObjectives)(player, { group }));
    }))), 
    // A step is done on the turn its city changes hands, and not at the start of the player's next.
    new Created_1.default(exports.OBJECTIVE_RULES.cityCreated, new Effect_1.default((city) => check(city.player()))), new Captured_1.default(exports.OBJECTIVE_RULES.cityCaptured, new Effect_1.default((city, by, from) => check(by, from))), new Transferred_1.default(exports.OBJECTIVE_RULES.cityTransferred, new Effect_1.default((city, to, from) => check(to, from))));
};
exports.registerStory = registerStory;
exports.default = exports.registerStory;
//# sourceMappingURL=objectives.js.map