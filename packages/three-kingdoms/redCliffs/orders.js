"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerChapterOrders = exports.breakCamp = exports.crossTheRiver = exports.orderFor = exports.isBroken = exports.CHASED_FROM = exports.CHASED_UNTIL = exports.ARMY_CROSSED = void 0;
const scenario_1 = require("./scenario");
const places_1 = require("./places");
const Units_1 = require("../Units");
const base_battle_1 = require("@civ-clone/base-battle");
const Civilizations_1 = require("../Civilizations");
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Move_1 = __importDefault(require("@civ-clone/base-unit-action-move/Move"));
const Moved_1 = __importDefault(require("@civ-clone/core-unit/Rules/Moved"));
const TurnStart_1 = __importDefault(require("@civ-clone/core-player/Rules/TurnStart"));
const alliance_1 = require("./alliance");
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
const people_1 = require("./people");
const story_1 = require("./story");
/** The engine event for Cao Cao's army come over the river: `(player, units)`. */
exports.ARMY_CROSSED = 'red-cliffs:army-crossed';
/** How long Cao Cao's horsemen are after Liu Bei's people, and how far from one they'll go for them. */
exports.CHASED_UNTIL = 9, exports.CHASED_FROM = 9;
const apart = (a, b) => Math.max(Math.abs(a.x() - b.x()), Math.abs(a.y() - b.y()));
const isOn = (tile, places) => places.some(({ x, y }) => tile.x() === x && tile.y() === y);
/** Whether Cao Cao has lost too many ships to go on. */
const isBroken = (game) => (0, story_1.shipsLost)(game) >= scenario_1.SHIPS_TO_BURN;
exports.isBroken = isBroken;
// The first of `places` with room on it for a ship, or where this one already is: each goes to its own, in order.
const berth = (game, unit, places, room) => {
    var _a;
    const here = unit.tile();
    // One that has only come past a full one goes on.
    if (isOn(here, places) && game.units.getByTile(here).length <= room) {
        return here;
    }
    return ((_a = places
        .map(({ x, y }) => here.map().get(x, y))
        .find((tile) => {
        const there = game.units.getByTile(tile);
        return (there.length < room &&
            there.every((other) => other.player() === unit.player()));
    })) !== null && _a !== void 0 ? _a : null);
};
const hold = (odds, dig = false) => ({
    type: 'hold',
    odds,
    dig,
}), 
// More than certain: it fights nobody.
NEVER = 1.01;
const weiOrder = (game, unit) => {
    const turn = game.turn.value(), here = unit.tile(), tile = ({ x, y }) => here.map().get(x, y), broken = (0, exports.isBroken)(game);
    if (unit instanceof Units_1.TowerShip) {
        const to = berth(game, unit, broken ? places_1.JIANGLING_ROADS : places_1.MOORINGS, broken ? scenario_1.SHIPS : places_1.SHIPS_ON_A_TILE);
        return to === null
            ? // Somebody else is at the moorings.
                hold(0.5)
            : to === here
                ? // Chained together there they go for nobody, so a boat can wait beside them for the wind.
                    hold(broken ? 0.5 : NEVER)
                : broken
                    ? { type: 'withdraw', to }
                    : { type: 'advance', to, odds: NEVER };
    }
    if (game.cities.getByTile(here) !== null) {
        return hold(0.6, true);
    }
    if (unit instanceof Units_1.Lancer && turn < exports.CHASED_UNTIL) {
        const shu = (0, alliance_1.playerOf)(game, Civilizations_1.Shu), [nearest] = (shu === undefined ? [] : (0, people_1.onTheRoad)(game, shu))
            .filter((people) => people.tile().isLand())
            .map((people) => [
            people.tile(),
            apart(here, people.tile()),
        ])
            .sort(([, a], [, b]) => a - b);
        return nearest !== undefined && nearest[1] <= exports.CHASED_FROM
            ? { type: 'advance', to: nearest[0], odds: 0.4 }
            : hold(0.5);
    }
    // Over the river, or in the camp for it. Everyone else goes back to Jiangling.
    if (!broken && here.isLand() && crossed(here)) {
        return { type: 'advance', to: tile((0, places_1.at)('Xiakou')), odds: 0.35 };
    }
    if (!broken && isOn(here, places_1.CAMP)) {
        return hold(0.5, true);
    }
    return crossed(here)
        ? hold(0.5)
        : { type: 'withdraw', to: tile((0, places_1.at)('Jiangling')) };
};
// South of the river and east of Dongting: where the army is once it has crossed.
const crossed = (tile) => tile.x() >= 32 && tile.y() >= 25 && tile.y() <= 34;
const wuOrder = (game, unit) => {
    const here = unit.tile();
    if (unit instanceof Units_1.TowerShip) {
        if (!(0, alliance_1.hasAlly)(game, unit.player())) {
            return hold(NEVER);
        }
        const to = berth(game, unit, (0, exports.isBroken)(game) ? places_1.JIANGLING_ROADS : places_1.FACING_WULIN, (0, exports.isBroken)(game) ? scenario_1.SHIPS : 1);
        return to === null || to === here
            ? hold(0.5)
            : { type: 'advance', to, odds: 0.55 };
    }
    return hold(0.6, true);
};
/** What the computer's armies do in the chapter, turn by turn: worked out afresh each time, so a saved game goes on. */
const orderFor = (game, unit) => {
    const player = unit.player();
    if ((0, isHuman_1.default)(player, game.clients) || unit instanceof Units_1.Refugees) {
        return null;
    }
    return player.civilization() instanceof Civilizations_1.Wei
        ? weiOrder(game, unit)
        : player.civilization() instanceof Civilizations_1.Wu
            ? wuOrder(game, unit)
            : null;
};
exports.orderFor = orderFor;
/** Cao Cao's army goes over the river in its ships, once it has waited long enough and has the ships for it. */
const crossTheRiver = (game, wei) => {
    const army = game.units
        .getByPlayer(wei)
        .filter((unit) => !unit.destroyed() && isOn(unit.tile(), places_1.CAMP)), banks = places_1.SOUTH_BANK.map(({ x, y }) => { var _a; return (_a = army[0]) === null || _a === void 0 ? void 0 : _a.tile().map().get(x, y); }).filter((tile) => tile !== undefined &&
        game.units
            .getByTile(tile)
            .every((other) => other.player() === wei));
    if (banks.length === 0) {
        return;
    }
    army.forEach((unit, index) => {
        const from = unit.tile(), to = banks[index % banks.length];
        // By the rules, so that what they had dug themselves into is left on the other side.
        unit.activate();
        unit.setTile(to);
        game.rules.process(Moved_1.default, unit, new Move_1.default(from, to, unit, game.rules));
    });
    game.engine.emit(exports.ARMY_CROSSED, wei, army);
};
exports.crossTheRiver = crossTheRiver;
/** The army breaks camp, to go back to Jiangling: soldiers who have dug in are asked for no orders until they are roused. */
const breakCamp = (game, wei) => game.units
    .getByPlayer(wei)
    .filter((unit) => !unit.destroyed() && isOn(unit.tile(), places_1.CAMP))
    .forEach((unit) => unit.activate());
exports.breakCamp = breakCamp;
/** The chapter's orders, the crossing, and the camp broken if there is to be none, into `game`. */
const registerChapterOrders = (game) => {
    (0, base_battle_1.registerOrders)(game, scenario_1.ID, (unit) => (0, exports.orderFor)(game, unit));
    game.rules.register(new TurnStart_1.default(`${scenario_1.ID}:player/turn-start/cross-the-river`, new Criterion_1.default((player) => player.civilization() instanceof Civilizations_1.Wei &&
        game.turn.value() >= scenario_1.ARMY_CROSSES &&
        !(0, exports.isBroken)(game)), new Effect_1.default((player) => (0, exports.crossTheRiver)(game, player))), new TurnStart_1.default(`${scenario_1.ID}:player/turn-start/break-camp`, new Criterion_1.default((player) => player.civilization() instanceof Civilizations_1.Wei && (0, exports.isBroken)(game)), new Effect_1.default((player) => (0, exports.breakCamp)(game, player))));
};
exports.registerChapterOrders = registerChapterOrders;
exports.default = exports.registerChapterOrders;
//# sourceMappingURL=orders.js.map