"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStory = exports.defineStory = exports.weiObjectives = exports.STORYLINES = exports.WEI_STEPS = exports.OBJECTIVE_RULES = exports.WEI_GROUP = void 0;
const core_objective_1 = require("@civ-clone/core-objective");
const Civilizations_1 = require("./Civilizations");
const core_scenario_1 = require("@civ-clone/core-scenario");
const Captured_1 = __importDefault(require("@civ-clone/core-city/Rules/Captured"));
const Created_1 = __importDefault(require("@civ-clone/core-city/Rules/Created"));
const Destroyed_1 = __importDefault(require("@civ-clone/core-city/Rules/Destroyed"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Yields_1 = require("@civ-clone/civ1-treasury/Yields");
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const Seated_1 = __importDefault(require("@civ-clone/civ1-player/Rules/Seated"));
const Transferred_1 = __importDefault(require("@civ-clone/core-city/Rules/Transferred"));
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
const scenario_1 = __importDefault(require("./scenario"));
/** The group Wei's storyline is assigned by, and what each of its ids begins with. */
exports.WEI_GROUP = 'three-kingdoms-wei';
/** The ids of the rules the storyline adds. */
exports.OBJECTIVE_RULES = {
    assign: 'three-kingdoms:players/seated/objectives',
    cityCreated: 'three-kingdoms:city/created/objectives',
    cityDestroyed: 'three-kingdoms:city/destroyed/objectives',
    cityCaptured: 'three-kingdoms:city/captured/objectives',
    cityTransferred: 'three-kingdoms:city/transferred/objectives',
};
/**
 * Wei's storyline, from the history of 200 to 208: five steps, each open once the one before is done. Its title and
 *  its story are the UI package's, by its id (`Objectives.<id>.title`, `.story` and `.completed`).
 *
 * - Guandu, 200 to 202: Yuan Shao came south with the greater army, and Cao Cao held him at the river until he
 *    died. Here: in 202 Xuchang, Luoyang and Chenliu are Wei's, or are no more.
 * - Ye, 204: Cao Cao took Yuan Shao's capital from his son Yuan Shang after a siege of six months.
 * - Nanpi, 205: he took the city from Yuan Tan, the eldest son, who died there.
 * - The north, 207: with Bing taken from Gao Gan and the Yuan brothers dead beyond the frontier, all that had been
 *    Yuan Shao's was Cao Cao's. Here: all five of Hebei's opening cities.
 * - South, 208: he marched for the Yangtze. Here: any one of Wu's opening cities, which he never took.
 *
 * A city is "taken" when Wei holds it or it has been destroyed (`orDestroyed`): under Civilization's rules a capture
 *  takes a citizen from a city and destroys one that has only one, and a step that waited for such a city to be held
 *  would wait for ever.
 *
 * The rewards are kept small. In the computer's hands Wei's cities make about 10 gold a turn in taxes as the game
 *  opens, 23 by turn 60 and 45 to 58 by the end, and a power keeps 100 to 350 in its treasury: each reward is a few
 *  turns' taxes when it is likely to be earned, and all five together are 500.
 */
exports.WEI_STEPS = [
    {
        id: `${exports.WEI_GROUP}-hold-the-river`,
        of: Civilizations_1.Wei,
        cities: ['Xuchang', 'Luoyang', 'Chenliu'],
        need: 'all',
        year: 202,
        gold: 50,
    },
    {
        id: `${exports.WEI_GROUP}-take-ye`,
        of: Civilizations_1.Hebei,
        cities: ['Ye'],
        need: 'all',
        gold: 75,
    },
    {
        id: `${exports.WEI_GROUP}-take-nanpi`,
        of: Civilizations_1.Hebei,
        cities: ['Nanpi'],
        need: 'all',
        gold: 75,
    },
    { id: `${exports.WEI_GROUP}-unite-the-north`, of: Civilizations_1.Hebei, need: 'all', gold: 150 },
    { id: `${exports.WEI_GROUP}-march-south`, of: Civilizations_1.Wu, need: 'any', gold: 150 },
];
/** Which civilization's player is set which group of objectives as the game opens. The other powers have none yet. */
exports.STORYLINES = [[Civilizations_1.Wei, exports.WEI_GROUP]];
/**
 * Wei's storyline as core-objective takes it, for the cities that are in `game`, or `null` while any city it names
 *  isn't there yet.
 *
 * A step names a city by its id, which is the city itself: not its name, which whoever holds it can change, and not
 *  its tile, where another city can be founded once it is destroyed. The id is read from the game
 *  (`cityIdAt`: the first city ever founded on the tile, which is the one the scenario placed), on the tile the
 *  scenario's own description puts the city on. So this can only be asked once the opening is placed, and the
 *  answer is a game's own: the same city has another id in another new game, and the same id after a save and a
 *  load.
 */
const weiObjectives = (game) => {
    var _a;
    const definitions = [];
    for (const [index, step] of exports.WEI_STEPS.entries()) {
        const opening = scenario_1.default.seats.find((seat) => seat.civilization === step.of).cities, conditions = [];
        for (const name of (_a = step.cities) !== null && _a !== void 0 ? _a : opening.map((city) => city.name)) {
            const placed = opening.find((city) => city.name === name);
            if (placed === undefined) {
                throw new TypeError(`${step.of.name} opens with no city called ${name}`);
            }
            const city = (0, core_objective_1.cityIdAt)(game, placed.at);
            if (city === null) {
                return null;
            }
            conditions.push({ type: 'city-held', city, orDestroyed: true });
        }
        if (step.year !== undefined) {
            conditions.push({ type: 'year-reached', year: step.year });
        }
        definitions.push({
            id: step.id,
            group: exports.WEI_GROUP,
            condition: conditions.length === 1
                ? conditions[0]
                : {
                    type: step.need === 'all' ? 'all-of' : 'any-of',
                    conditions,
                },
            ...(index === 0 ? {} : { requires: [exports.WEI_STEPS[index - 1].id] }),
            reward: { gold: step.gold },
        });
    }
    return definitions;
};
exports.weiObjectives = weiObjectives;
/**
 * Defines the storylines in `game`, from the cities that are in it, and says whether it did. It is called once the
 *  opening is placed in a new game, and again once a save has been loaded: a save holds each player's records and
 *  nothing of what a step asks, and the cities' ids are the save's. Until it is called on a loaded game, the records
 *  are kept as they are and nothing checks them.
 *
 * A host that loads a save into a game other than the one the plugin loaded into (core-save-game's `gameForLoad`)
 *  calls this itself, with that game, after hydrating.
 */
const defineStory = (game) => {
    const definitions = (0, exports.weiObjectives)(game);
    if (definitions === null) {
        return false;
    }
    (0, core_objective_1.defineObjectives)(game, ...definitions);
    return true;
};
exports.defineStory = defineStory;
/**
 * The storylines, into `game`: objectives registered with Civilization's gold, and the rules that define them, assign
 *  them and check them.
 *
 * No rule here keeps `game`: core-objective finds the game a player is in itself, so a rule processed for another
 *  game that shares these rules (one made to load a save into) reads that game. The one thing that does keep it is
 *  the listener for the game's own engine saying a save has been loaded, which has nothing else to tell it which game
 *  that was.
 */
const registerStory = (game) => {
    (0, core_objective_1.registerObjectives)(game, { gold: Yields_1.Gold });
    // A game made to load a save into shares the rules of the game it was made from: they are in it already.
    if (game.rules.getById(exports.OBJECTIVE_RULES.assign) !== null) {
        return;
    }
    // A save loaded into this game: its cities are in it now, with the ids they were saved with.
    game.engine.on('game:loaded', () => {
        try {
            (0, exports.defineStory)(game);
        }
        catch (error) {
            // A game that had another's storyline defined in it, with other cities: the records are left unchecked.
            if (!(error instanceof core_objective_1.ObjectiveError)) {
                throw error;
            }
            console.error(error);
        }
    });
    const check = (...players) => players.forEach((player) => {
        if (player) {
            (0, core_objective_1.evaluateObjectives)(player);
        }
    });
    game.rules.register(
    // Once everyone is seated, and after the opening is placed (`Low`), in a new game.
    //
    // A person who plays the power is set its storyline, and not the computer: a computer player does nothing about
    //  its objectives and would be paid for those that complete themselves, which the other powers aren't. Whether a
    //  person plays it is read from the player's client, as Civilization's own rules read it (`isHuman`): a host
    //  registers the client before the player. A loaded game assigns nothing: the records are in the save, and stay
    //  with the player.
    new Seated_1.default(exports.OBJECTIVE_RULES.assign, new Low_1.default(), new Effect_1.default((world, players) => {
        const playing = players
            .map((player) => (0, core_objective_1.gameOf)(player))
            .find((found) => found !== null);
        // With no opening placed (the game was refused) there are no cities to name, and nothing to set anyone.
        if (playing === undefined || !(0, exports.defineStory)(playing)) {
            return;
        }
        players.forEach((player) => {
            var _a;
            const civilization = (_a = (0, core_scenario_1.seatOf)(scenario_1.default, player)) === null || _a === void 0 ? void 0 : _a.civilization;
            if (!(0, isHuman_1.default)(player, playing.clients)) {
                return;
            }
            exports.STORYLINES.filter(([of]) => of === civilization).forEach(([, group]) => (0, core_objective_1.assignObjectives)(player, { group }));
        });
    })), 
    // A step is done on the turn its city changes hands, and not at the start of the player's next.
    new Created_1.default(exports.OBJECTIVE_RULES.cityCreated, new Effect_1.default((city) => check(city.player()))), 
    // A city destroyed is gone for whoever was to take it, whoever destroyed it.
    new Destroyed_1.default(exports.OBJECTIVE_RULES.cityDestroyed, new Effect_1.default((city) => { var _a, _b; return check(...((_b = (_a = (0, core_objective_1.gameOf)(city.player())) === null || _a === void 0 ? void 0 : _a.players.entries()) !== null && _b !== void 0 ? _b : [])); })), new Captured_1.default(exports.OBJECTIVE_RULES.cityCaptured, new Effect_1.default((city, by, from) => check(by, from))), new Transferred_1.default(exports.OBJECTIVE_RULES.cityTransferred, new Effect_1.default((city, to, from) => check(to, from))));
};
exports.registerStory = registerStory;
exports.default = exports.registerStory;
//# sourceMappingURL=objectives.js.map