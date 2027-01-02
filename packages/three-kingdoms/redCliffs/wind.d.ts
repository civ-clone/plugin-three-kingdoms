import { Wind } from '@civ-clone/base-fire-attack';
/** A north-west wind, which blows all winter, and the south-east wind Cao Cao's people had been told not to expect. */
export declare const NORTH_WEST: Wind, SOUTH_EAST: Wind;
/**
 * The turns the south-east wind blows on, the first and the last of each spell: early in January 209, in the middle of
 *  February and late in March. There are three, so that whoever isn't ready for one has another.
 */
export declare const SPELLS: readonly [number, number][];
/** Where the wind blows to on a turn. */
export declare const windOn: (turn: number) => Wind;
/** How many turns before the next spell starts, or `null` when one is blowing or there are no more. */
export declare const turnsToSouthEast: (turn: number) => number | null;
/** How many more turns the south-east wind blows for, this one counted, or `null` when it isn't blowing. */
export declare const turnsLeftOfSouthEast: (turn: number) => number | null;
