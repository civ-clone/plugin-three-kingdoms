import type { ToldWind } from './told';
import { say } from './names';

// What a Fire Boat's card says of the wind, and of what it would do if it were lit where it is.

/** `From the south-east, for 3 more turns`, or `From the north-west. It turns in 5 turns`. */
export const windText = ({ from, left, until }: ToldWind): string =>
  from === null
    ? say('wind.calm')
    : left !== null
    ? say('wind.lasts', { count: left, way: say(`supply.way.${from}`) })
    : until !== null
    ? say('wind.turns', { count: until, way: say(`supply.way.${from}`) })
    : say('wind.from', { way: say(`supply.way.${from}`) });

/** How many tiles of the enemy's ships are downwind of it, or that there is nothing there to burn. */
export const fireText = ({ reaches }: ToldWind): string =>
  reaches === 0 ? say('wind.nothing') : say('wind.reaches', { count: reaches });
