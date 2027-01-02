"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerChapterContent = exports.GARRISON = exports.FIRE_BOAT_MOVES = exports.FIRE_BOAT_COST = void 0;
const Units_1 = require("../Units");
const core_scenario_1 = require("@civ-clone/core-scenario");
const Build_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Build"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Advances_1 = require("@civ-clone/civ1-science/Advances");
const scenario_1 = require("./scenario");
const CityImprovements_1 = require("@civ-clone/civ1-city-improvement/CityImprovements");
const Action_1 = __importDefault(require("@civ-clone/core-player/Rules/Action"));
const Unit_1 = __importDefault(require("@civ-clone/core-unit/Unit"));
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const playerActions_1 = require("@civ-clone/base-city-lifecycle/lib/playerActions");
const places_1 = require("./places");
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
const scenario_2 = require("./scenario");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const alliance_1 = require("./alliance");
/** What a Fire Boat costs, and how far it goes in a turn: as far as the ships it is sent at. */
exports.FIRE_BOAT_COST = 20, exports.FIRE_BOAT_MOVES = 3;
/**
 * How many units a computer player's city keeps in it before it has no use for another. A commandery of the south only
 *  ever has those it began with, as they cared little whose they were and went over one after another.
 */
exports.GARRISON = 3;
const garrisonOf = (city) => places_1.SOUTHERN_COMMANDERIES.some(({ x, y }) => city.tile().x() === x && city.tile().y() === y)
    ? 0
    : exports.GARRISON;
const CHOOSE_PRODUCTION = 'civ1-city:player/action/choose-production';
// Civilization asks what a city with nothing in hand is to make, whether or not it can make anything, and the turn can't
//  end until it is answered: only those that can are asked about.
const askOnlyCitiesThatCanBuild = (game) => {
    const asks = (player) => (0, playerActions_1.chooseProductionActions)(player, game.cities, game.cityBuilds).filter((action) => action.value().available().length > 0);
    if (game.rules.getById(CHOOSE_PRODUCTION) === null) {
        throw new Error(`Red Cliffs needs Civilization's rules loaded first: no rule is registered as ${CHOOSE_PRODUCTION}.`);
    }
    game.rules.replace(CHOOSE_PRODUCTION, new Action_1.default(CHOOSE_PRODUCTION, new Criterion_1.default((player) => asks(player).length > 0), new Effect_1.default(asks)));
};
/**
 * What the chapter changes of the scenario's content: nobody moves house in a war, so there are no Migrants to build, and
 *  the people on the road found no city; everything is known that there is to know; and there are boats to burn.
 */
const registerChapterContent = (game) => {
    (0, core_scenario_1.keepOnlyContent)(game, game.civilizations, scenario_2.scenario.seats.map(({ civilization }) => civilization));
    (0, core_scenario_1.keepOnlyContent)(game, game.advances, game.advances.entries().filter((Known) => Known !== Advances_1.FutureTechnology));
    (0, core_scenario_1.removeContent)(game, game.availableCityBuildItems, [Units_1.Migrants]);
    // No city makes people to put on the road, so they have no cost, but a save must know what they are.
    game.classes.register(Units_1.Refugees);
    game.availableCityBuildItems.register(Units_1.FireBoat);
    game.rules.register(...(0, Yield_1.unitYield)(Units_1.Refugees, 0, 1, 1), ...(0, Yield_1.unitYield)(Units_1.FireBoat, 0, 1, exports.FIRE_BOAT_MOVES), ...(0, BuildCost_1.buildCost)(Units_1.FireBoat, exports.FIRE_BOAT_COST, `${scenario_1.ID}:city/build-cost`), 
    // Huang Gai's idea, so there are none until Sun Quan's people are in it; and a computer player wouldn't know what to
    //  do with one.
    new Build_1.default(`${scenario_1.ID}:city/build/fire-boats-of-an-ally`, new Criterion_1.default((city, BuildItem) => BuildItem === Units_1.FireBoat), new Effect_1.default((city) => new Criterion_1.default(() => (0, isHuman_1.default)(city.player(), game.clients) &&
        (0, alliance_1.hasAlly)(game, city.player())))), 
    // Nobody moves his capital in the middle of it: a computer player with nothing else left to make would be asked about
    //  that one for ever, and never answer.
    new Build_1.default(`${scenario_1.ID}:city/build/no-palace`, new Criterion_1.default((city, BuildItem) => BuildItem === CityImprovements_1.Palace), new Effect_1.default(() => new Criterion_1.default(() => false))), 
    // A computer player's army is the one the chapter gives it, and what it makes is to hold its towns: no more ships
    //  than were burned, and no town that grows stronger all the time nobody comes to it.
    new Build_1.default(`${scenario_1.ID}:city/build/garrisons`, new Criterion_1.default((city, BuildItem) => (BuildItem === null || BuildItem === void 0 ? void 0 : BuildItem.prototype) instanceof Unit_1.default), new Effect_1.default((city, BuildItem) => new Criterion_1.default(() => (0, isHuman_1.default)(city.player(), game.clients) ||
        (BuildItem !== Units_1.TowerShip &&
            game.units
                .getByTile(city.tile())
                .filter((unit) => !(unit instanceof Units_1.TowerShip))
                .length < garrisonOf(city))))));
    askOnlyCitiesThatCanBuild(game);
};
exports.registerChapterContent = registerChapterContent;
exports.default = exports.registerChapterContent;
//# sourceMappingURL=content.js.map