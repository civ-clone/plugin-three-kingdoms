"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.winOver = exports.hasAlly = exports.playerOf = exports.FIRE_BOATS_ARRIVE = exports.FIRE_BOATS = void 0;
const core_scenario_1 = require("@civ-clone/core-scenario");
const Civilizations_1 = require("../Civilizations");
const places_1 = require("./places");
const Units_1 = require("../Units");
const registerGlue_1 = require("../registerGlue");
const declareWar_1 = require("@civ-clone/base-diplomacy/lib/declareWar");
const register_1 = require("../register");
/** How many Fire Boats Huang Gai has made ready. */
exports.FIRE_BOATS = 4;
/** Their arrival, by its id, for `ARRIVED_EVENT`. */
exports.FIRE_BOATS_ARRIVE = 'fire-boats';
/** Whoever plays `civilization`, or `undefined` if they are out of the game. */
const playerOf = (game, civilization) => game.players
    .entries()
    .find((player) => player.civilization() instanceof civilization);
exports.playerOf = playerOf;
/** Whether `player` has an ally, which here is each other for Liu Bei and Sun Quan. */
const hasAlly = (game, player) => (0, register_1.mechanicsOf)(game).alliances.alliesOf(player).length > 0;
exports.hasAlly = hasAlly;
/**
 * Sun Quan is won over: he and Liu Bei are allies, he goes to war with Cao Cao, and boats filled with reeds and oil are
 *  Liu Bei's to send. Had they come to blows before this, they make it up first.
 */
const winOver = (game, alliances) => {
    var _a;
    const [shu, wei, wu] = [Civilizations_1.Shu, Civilizations_1.Wei, Civilizations_1.Wu].map((civilization) => (0, exports.playerOf)(game, civilization));
    if (shu === undefined) {
        return;
    }
    if (wu !== undefined) {
        if (alliances.atWar(shu, wu)) {
            (0, declareWar_1.makePeace)((0, registerGlue_1.diplomacyDependencies)(game), shu, wu);
        }
        alliances.bind(shu, wu);
        if (wei !== undefined) {
            alliances.joinWar(wu, shu, wei);
        }
    }
    const world = (_a = game.cities.entries()[0]) === null || _a === void 0 ? void 0 : _a.tile().map();
    if (world === undefined) {
        return;
    }
    const boats = Array.from({ length: exports.FIRE_BOATS }, (_, index) => (0, core_scenario_1.landingFor)(game, shu, world.get(places_1.FANKOU[index % places_1.FANKOU.length].x, places_1.FANKOU[index % places_1.FANKOU.length].y), 'water'))
        .filter((tile) => tile !== null)
        .map((tile) => new Units_1.FireBoat(null, shu, tile, game.rules));
    game.engine.emit(core_scenario_1.ARRIVED_EVENT, shu, exports.FIRE_BOATS_ARRIVE, boats);
};
exports.winOver = winOver;
//# sourceMappingURL=alliance.js.map