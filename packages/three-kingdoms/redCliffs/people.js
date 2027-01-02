"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.peopleRules = exports.takeIn = exports.onTheRoad = exports.BROUGHT = exports.ROOM = exports.PEOPLE_SAFE = void 0;
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Yields_1 = require("@civ-clone/civ1-treasury/Yields");
const scenario_1 = require("./scenario");
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const Moved_1 = __importDefault(require("@civ-clone/core-unit/Rules/Moved"));
const Units_1 = require("../Units");
const TurnStart_1 = __importDefault(require("@civ-clone/core-player/Rules/TurnStart"));
/** The engine event for people come to safety: `(player, city, settled)`, `settled` if the town had room for them. */
exports.PEOPLE_SAFE = 'red-cliffs:people-safe';
/** As many citizens as a town takes in: more of them than this, and what they brought with them is its gold. */
exports.ROOM = 6, exports.BROUGHT = 25;
/** Those of `player`'s people still on the road. */
const onTheRoad = (game, player) => game.units
    .getByPlayer(player)
    .filter((unit) => unit instanceof Units_1.Refugees && !unit.destroyed());
exports.onTheRoad = onTheRoad;
/** Takes in everyone who has come to one of `player`'s towns, by land or in a ship, telling `safe` of each. */
const takeIn = (game, player, safe) => (0, exports.onTheRoad)(game, player).forEach((people) => {
    const city = game.cities.getByTile(people.tile());
    if (city === null || city.destroyed() || city.player() !== player) {
        return;
    }
    const growth = game.cityGrowth.getByCity(city), settled = growth.size() < exports.ROOM;
    if (settled) {
        const stored = growth.progress().value();
        // Grown by the rules, so each has somewhere to work, and keeping the food it had: they ate none of it.
        growth.grow();
        growth.progress().set(stored, scenario_1.ID);
    }
    else {
        game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold).add(exports.BROUGHT);
    }
    game.engine.emit(exports.PEOPLE_SAFE, player, city, settled);
    // Counted as safe before they are off the road: between the two they'd be neither, and the last three groups of all
    //  would be one too few.
    safe(player);
    people.destroy();
});
exports.takeIn = takeIn;
/** Everyone who comes to a town is taken in: as soon as they do, or the ship they are in does. */
const peopleRules = (game, safe) => [
    new Moved_1.default(`${scenario_1.ID}:unit/moved/people-taken-in`, new Low_1.default(), new Effect_1.default((unit) => (0, exports.takeIn)(game, unit.player(), safe))),
    new TurnStart_1.default(`${scenario_1.ID}:player/turn-start/people-taken-in`, new Effect_1.default((player) => (0, exports.takeIn)(game, player, safe))),
];
exports.peopleRules = peopleRules;
//# sourceMappingURL=people.js.map