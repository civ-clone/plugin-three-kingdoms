"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerOfficers = exports.OFFICERS_RULE = void 0;
const base_officer_1 = require("@civ-clone/base-officer");
const Yields_1 = require("@civ-clone/library-city/Yields");
const Yields_2 = require("@civ-clone/civ1-science/Yields");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Yields_3 = require("@civ-clone/civ1-treasury/Yields");
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const officerRoster_1 = require("./officerRoster");
const CityImprovements_1 = require("@civ-clone/civ1-city-improvement/CityImprovements");
const Seated_1 = __importDefault(require("@civ-clone/civ1-player/Rules/Seated"));
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
/** The id of the rule that brings everyone's officers in, once the opening position is placed. */
exports.OFFICERS_RULE = 'three-kingdoms:players/seated/officers';
/** The scenario's officers: base-officer's rules with the scenario's people, its money and its capitals. */
const registerOfficers = (game, roster = officerRoster_1.OFFICERS) => {
    const officers = new base_officer_1.Officers(game, {
        governs: [Yields_1.Production, Yields_3.Gold, Yields_2.Research],
        isCapital: (city) => game.cityImprovements
            .getByCity(city)
            .some((improvement) => improvement instanceof CityImprovements_1.Palace),
        pay: (player, gold) => {
            const treasury = game.playerTreasuries.getByPlayerAndType(player, Yields_3.Gold);
            if (treasury.value() < gold) {
                return false;
            }
            treasury.subtract(gold);
            return true;
        },
        // Half of what they have, and never a person's.
        spare: (player) => (0, isHuman_1.default)(player, game.clients)
            ? 0
            : game.playerTreasuries.getByPlayerAndType(player, Yields_3.Gold).value() / 2,
        automatic: (player) => !(0, isHuman_1.default)(player, game.clients),
    });
    game.classes.register(base_officer_1.Officer);
    game.rules.register(...(0, base_officer_1.officerRules)(game, officers, 'three-kingdoms'), new Seated_1.default(exports.OFFICERS_RULE, new Low_1.default(), new Effect_1.default((world, players) => players.forEach((player) => {
        var _a;
        const [, people = []] = (_a = roster.find(([CivilizationType]) => player.civilization() instanceof CivilizationType)) !== null && _a !== void 0 ? _a : [];
        people.forEach(({ at, ...definition }) => {
            const officer = officers.add(definition, player), city = at === undefined
                ? null
                : game.cities.getByTile(world.get(at.x, at.y)), [unit] = at === undefined || city !== null
                ? []
                : game.units
                    .getByTile(world.get(at.x, at.y))
                    .filter((other) => other.player() === player &&
                    officers.inCharge(other) === null), post = city !== null && city !== void 0 ? city : unit;
            // Straight to their post, as the story has them there: nobody is sent to the field from nowhere in play.
            if (post !== undefined && post.player() === player) {
                officer.setPost(post);
            }
        });
        // Each where they'd do best, for a person as for a computer player: a person moves them from there.
        officers.manage(player);
    }))));
    return officers;
};
exports.registerOfficers = registerOfficers;
exports.default = exports.registerOfficers;
//# sourceMappingURL=registerOfficers.js.map