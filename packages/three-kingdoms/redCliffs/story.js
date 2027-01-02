"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerChapterStory = exports.hasDone = exports.OBJECTIVES = exports.shipsLost = exports.shipsOf = exports.NOTHING_LEFT = exports.HOLDS_PLACES = exports.FLEET_LOST = exports.ENVOY_AT = exports.STEPS = void 0;
const officers_1 = require("./officers");
const scenario_1 = require("./scenario");
const core_objective_1 = require("@civ-clone/core-objective");
const core_scenario_1 = require("@civ-clone/core-scenario");
const places_1 = require("./places");
const Captured_1 = __importDefault(require("@civ-clone/core-city/Rules/Captured"));
const Destroyed_1 = __importDefault(require("@civ-clone/core-unit/Rules/Destroyed"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Yields_1 = require("@civ-clone/civ1-treasury/Yields");
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const Moved_1 = __importDefault(require("@civ-clone/core-unit/Rules/Moved"));
const Seated_1 = __importDefault(require("@civ-clone/civ1-player/Rules/Seated"));
const Units_1 = require("../Units");
const Civilizations_1 = require("../Civilizations");
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
const people_1 = require("./people");
const alliance_1 = require("./alliance");
/** The chapter's four steps, by id. */
exports.STEPS = {
    people: `${scenario_1.ID}-bring-the-people`,
    envoy: `${scenario_1.ID}-win-sun-quan`,
    fire: `${scenario_1.ID}-burn-the-fleet`,
    south: `${scenario_1.ID}-take-the-south`,
};
/** The condition types of the chapter's own. */
exports.ENVOY_AT = 'three-kingdoms:envoy-at', exports.FLEET_LOST = 'three-kingdoms:fleet-lost', exports.HOLDS_PLACES = 'three-kingdoms:holds-places', exports.NOTHING_LEFT = 'three-kingdoms:nothing-left';
/** How many ships of `player`'s are afloat. */
const shipsOf = (game, player) => player === undefined
    ? []
    : game.units
        .getByPlayer(player)
        .filter((unit) => unit instanceof Units_1.TowerShip && !unit.destroyed());
exports.shipsOf = shipsOf;
const isPlace = (place) => [place === null || place === void 0 ? void 0 : place.x, place === null || place === void 0 ? void 0 : place.y].every((value) => Number.isInteger(value) && value >= 0);
/** How many of Cao Cao's ships are gone, of those that came: none before they do. */
const shipsLost = (game) => game.extension(core_scenario_1.arrivalsCome).has(scenario_1.FLEET)
    ? Math.max(0, scenario_1.SHIPS - (0, exports.shipsOf)(game, (0, alliance_1.playerOf)(game, Civilizations_1.Wei)).length)
    : 0;
exports.shipsLost = shipsLost;
const conditionTypes = (officers) => [
    {
        name: exports.ENVOY_AT,
        parameters: ['officer', 'x', 'y'],
        check: ({ officer, x, y }) => typeof officer === 'string' && isPlace({ x, y })
            ? []
            : ['needs `officer`, an officer’s id, and `x` and `y`, a tile’s'],
        evaluate: ({ officer: id, x, y }, { player }) => {
            const serving = officers
                .registry()
                .getByPlayer(player)
                .filter((one) => one.captor() === null), named = serving.filter((one) => one.officer() === id);
            return {
                // Anyone else may go if that one is dead, taken or gone over.
                current: Number((named.length > 0 ? named : serving).some((one) => {
                    const tile = officers.tileOf(one);
                    return (tile !== null &&
                        Math.abs(tile.x() - x) <= 1 &&
                        Math.abs(tile.y() - y) <= 1);
                })),
                target: 1,
            };
        },
    },
    {
        name: exports.FLEET_LOST,
        parameters: ['count'],
        check: ({ count }) => Number.isInteger(count) && count > 0
            ? []
            : ['needs `count`, a whole number above nought'],
        evaluate: ({ count }, { game }) => ({
            current: Math.min((0, exports.shipsLost)(game), count),
            target: count,
        }),
    },
    {
        name: exports.HOLDS_PLACES,
        parameters: ['places'],
        check: ({ places }) => Array.isArray(places) && places.length > 0 && places.every(isPlace)
            ? []
            : ['needs `places`, a list of `{ x, y }`'],
        evaluate: ({ places }, { game, player }) => ({
            current: places.filter(({ x, y }) => game.cities
                .getByPlayer(player)
                .some((city) => !city.destroyed() &&
                city.tile().x() === x &&
                city.tile().y() === y)).length,
            target: places.length,
        }),
    },
    {
        // No town left; or, while there are people to bring in (`people`), too few on the road and in safety together.
        name: exports.NOTHING_LEFT,
        parameters: ['people', 'objective'],
        check: ({ people, objective }) => (people === undefined) === (objective === undefined)
            ? []
            : ['needs both of `people` and `objective`, or neither'],
        evaluate: ({ people, objective }, { game, player }) => {
            var _a, _b;
            return ({
                current: Number(game.cities
                    .getByPlayer(player)
                    .every((city) => city.destroyed()) ||
                    (people !== undefined &&
                        (0, people_1.onTheRoad)(game, player).length +
                            ((_b = (_a = (0, core_objective_1.playerObjectivesOf)(player, game).find(({ id }) => id === objective)) === null || _a === void 0 ? void 0 : _a.progress.current) !== null && _b !== void 0 ? _b : 0) <
                            people)),
                target: 1,
            });
        },
    },
];
const ending = {
    failsWhen: { type: exports.NOTHING_LEFT },
    failureEndsGame: { reason: scenario_1.LOST_REASON },
};
/**
 * What is asked of Liu Bei, each once the one before is done.
 *
 * - The people who followed him out of Xinye are brought to Xiakou by way of the Han. Not all can be saved.
 * - Zhuge Liang goes down the river to Chaisang, and Sun Quan throws in with them.
 * - Cao Cao's ships lie chained together at Wulin, and burn when the wind is from the south-east.
 * - And the south is there for the taking. With it he has somewhere to stand, which is where the Three Kingdoms begin.
 */
exports.OBJECTIVES = [
    {
        id: exports.STEPS.people,
        group: scenario_1.ID,
        condition: { type: 'counted', count: scenario_1.PEOPLE_TO_SAVE },
        ...ending,
        failsWhen: {
            type: exports.NOTHING_LEFT,
            people: scenario_1.PEOPLE_TO_SAVE,
            objective: exports.STEPS.people,
        },
    },
    {
        id: exports.STEPS.envoy,
        group: scenario_1.ID,
        condition: { type: exports.ENVOY_AT, officer: officers_1.ENVOY, ...(0, places_1.at)('Chaisang') },
        requires: [exports.STEPS.people],
        ...ending,
    },
    {
        id: exports.STEPS.fire,
        group: scenario_1.ID,
        condition: { type: exports.FLEET_LOST, count: scenario_1.SHIPS_TO_BURN },
        requires: [exports.STEPS.envoy],
        ...ending,
    },
    {
        id: exports.STEPS.south,
        group: scenario_1.ID,
        condition: { type: exports.HOLDS_PLACES, places: places_1.SOUTHERN_COMMANDERIES },
        requires: [exports.STEPS.fire],
        ...ending,
        endsGame: { reason: scenario_1.WON_REASON },
    },
];
/** Whether `player` has done `step`. */
const hasDone = (game, player, step) => (0, core_objective_1.playerObjectivesOf)(player, game).some(({ id, status }) => id === step && status === 'complete');
exports.hasDone = hasDone;
/** The chapter's objectives, and what comes of them, into `game`. */
const registerChapterStory = (game, { alliances, officers }) => {
    const check = (...players) => players.forEach((player) => {
        if (player && (0, core_objective_1.gameOf)(player) !== null) {
            (0, core_objective_1.evaluateObjectives)(player);
        }
    }), everyone = (player) => { var _a, _b; return check(...((_b = (_a = (0, core_objective_1.gameOf)(player)) === null || _a === void 0 ? void 0 : _a.players.entries()) !== null && _b !== void 0 ? _b : [])); };
    (0, core_objective_1.registerObjectives)(game, { gold: Yields_1.Gold });
    (0, core_objective_1.registerConditionType)(game, conditionTypes(officers));
    (0, core_objective_1.defineObjectives)(game, ...exports.OBJECTIVES);
    game.rules.register(...(0, people_1.peopleRules)(game, (player) => {
        (0, core_objective_1.advanceObjective)(player, exports.STEPS.people);
    }), new Seated_1.default(`${scenario_1.ID}:players/seated/objectives`, new Low_1.default(), new Effect_1.default((world, players) => players.forEach((player) => {
        var _a;
        const playing = (0, core_objective_1.gameOf)(player);
        if (playing !== null &&
            playing.gameResult.get() === null &&
            ((_a = (0, core_scenario_1.seatOf)(scenario_1.scenario, player)) === null || _a === void 0 ? void 0 : _a.choosable) &&
            (0, isHuman_1.default)(player, playing.clients)) {
            (0, core_objective_1.assignObjectives)(player, { group: scenario_1.ID });
        }
    }))), new core_objective_1.ObjectiveCompleted(`${scenario_1.ID}:objective/completed/alliance`, new Effect_1.default((done, definition, playing) => {
        if (definition.id === exports.STEPS.envoy) {
            (0, alliance_1.winOver)(playing, alliances);
        }
    })), new Destroyed_1.default(`${scenario_1.ID}:unit/destroyed/objectives`, new Low_1.default(), new Effect_1.default((unit) => everyone(unit.player()))), new Moved_1.default(`${scenario_1.ID}:unit/moved/objectives`, new Low_1.default(), new Effect_1.default((unit) => check(unit.player()))), new Captured_1.default(`${scenario_1.ID}:city/captured/objectives`, new Low_1.default(), new Effect_1.default((city, by, from) => check(by, from))));
};
exports.registerChapterStory = registerChapterStory;
exports.default = exports.registerChapterStory;
//# sourceMappingURL=story.js.map