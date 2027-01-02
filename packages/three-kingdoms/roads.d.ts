import { FixedMap, Position } from '@civ-clone/core-scenario';
/** How many of each opening city's tiles have a road as the game opens. */
export declare const ROADS_PER_CITY = 3;
/**
 * The roads there as the game opens. Trade comes from river, sea and roads, and research from trade: each opening
 *  city has a road on up to `ROADS_PER_CITY` of the Grassland or Plains tiles beside it, where a road adds one
 *  trade: the first there are, reading from the north-west, and fewer where rivers and hills leave fewer.
 *  And each power's cities are joined to its capital by road, the cheapest way over the land: the nearest city
 *  first, then each of the rest to the nearest tile of the roads already laid.
 */
export declare const openingRoads: (
  map: FixedMap,
  seats: Position[][],
  spines?: Position[][]
) => Position[];
