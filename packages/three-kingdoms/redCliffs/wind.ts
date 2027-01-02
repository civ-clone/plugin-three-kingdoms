import { Wind } from '@civ-clone/base-fire-attack';

/** A north-west wind, which blows all winter, and the south-east wind Cao Cao's people had been told not to expect. */
export const NORTH_WEST: Wind = 'se',
  SOUTH_EAST: Wind = 'nw';

/**
 * The turns the south-east wind blows on, the first and the last of each spell: early in January 209, in the middle of
 *  February and late in March. There are three, so that whoever isn't ready for one has another.
 */
export const SPELLS: readonly [number, number][] = [
  [20, 23],
  [28, 31],
  [36, 39],
];

/** Where the wind blows to on a turn. */
export const windOn = (turn: number): Wind =>
  SPELLS.some(([first, last]) => turn >= first && turn <= last)
    ? SOUTH_EAST
    : NORTH_WEST;

/** How many turns before the next spell starts, or `null` when one is blowing or there are no more. */
export const turnsToSouthEast = (turn: number): number | null => {
  const next = SPELLS.find(([first]) => first > turn);

  return windOn(turn) === SOUTH_EAST || next === undefined
    ? null
    : next[0] - turn;
};

/** How many more turns the south-east wind blows for, this one counted, or `null` when it isn't blowing. */
export const turnsLeftOfSouthEast = (turn: number): number | null => {
  const now = SPELLS.find(([first, last]) => turn >= first && turn <= last);

  return now === undefined ? null : now[1] - turn + 1;
};
