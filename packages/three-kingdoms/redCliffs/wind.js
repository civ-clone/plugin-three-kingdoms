"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.turnsLeftOfSouthEast = exports.turnsToSouthEast = exports.windOn = exports.SPELLS = exports.SOUTH_EAST = exports.NORTH_WEST = void 0;
/** A north-west wind, which blows all winter, and the south-east wind Cao Cao's people had been told not to expect. */
exports.NORTH_WEST = 'se', exports.SOUTH_EAST = 'nw';
/**
 * The turns the south-east wind blows on, the first and the last of each spell: early in January 209, in the middle of
 *  February and late in March. There are three, so that whoever isn't ready for one has another.
 */
exports.SPELLS = [
    [20, 23],
    [28, 31],
    [36, 39],
];
/** Where the wind blows to on a turn. */
const windOn = (turn) => exports.SPELLS.some(([first, last]) => turn >= first && turn <= last)
    ? exports.SOUTH_EAST
    : exports.NORTH_WEST;
exports.windOn = windOn;
/** How many turns before the next spell starts, or `null` when one is blowing or there are no more. */
const turnsToSouthEast = (turn) => {
    const next = exports.SPELLS.find(([first]) => first > turn);
    return (0, exports.windOn)(turn) === exports.SOUTH_EAST || next === undefined
        ? null
        : next[0] - turn;
};
exports.turnsToSouthEast = turnsToSouthEast;
/** How many more turns the south-east wind blows for, this one counted, or `null` when it isn't blowing. */
const turnsLeftOfSouthEast = (turn) => {
    const now = exports.SPELLS.find(([first, last]) => turn >= first && turn <= last);
    return now === undefined ? null : now[1] - turn + 1;
};
exports.turnsLeftOfSouthEast = turnsLeftOfSouthEast;
//# sourceMappingURL=wind.js.map