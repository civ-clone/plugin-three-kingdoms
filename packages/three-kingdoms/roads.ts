import { FixedMap, Position } from '@civ-clone/core-scenario';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Forest from '@civ-clone/base-terrain-forest/Forest';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Jungle from '@civ-clone/base-terrain-jungle/Jungle';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import River from '@civ-clone/base-terrain-river/River';
import Swamp from '@civ-clone/base-terrain-swamp/Swamp';

/** How many of each opening city's tiles have a road as the game opens. */
export const ROADS_PER_CITY = 3;

// What a road costs to lay across each terrain, for choosing where one runs: through open country and over the
//  passes, as roads do.
const ROAD_COSTS = new Map<unknown, number>([
  [Grassland, 2],
  [Plains, 2],
  [River, 3],
  [Desert, 3],
  [Forest, 4],
  [Hills, 4],
  [Jungle, 4],
  [Mountains, 8],
  [Swamp, 5],
]);

/**
 * The roads there as the game opens. Trade comes from river, sea and roads, and research from trade: each opening
 *  city has a road on up to `ROADS_PER_CITY` of the Grassland or Plains tiles beside it, where a road adds one
 *  trade: the first there are, reading from the north-west, and fewer where rivers and hills leave fewer.
 *  And each power's cities are joined to its capital by road, the cheapest way over the land: the nearest city
 *  first, then each of the rest to the nearest tile of the roads already laid.
 */
export const openingRoads = (
  map: FixedMap,
  seats: Position[][],
  spines: Position[][] = []
): Position[] => {
  const rows = map.terrain.trim().split(/\s+/),
    terrainAt = (x: number, y: number): unknown =>
      map.legend[rows[y]?.[x] ?? ''],
    roads = new Map<number, Position>(),
    index = (x: number, y: number): number => x + y * map.width,
    lay = (x: number, y: number): void => void roads.set(index(x, y), { x, y });

  seats.forEach((cities): void => {
    cities.forEach(({ x, y }): void =>
      [-1, 0, 1]
        .flatMap((dy) =>
          [-1, 0, 1].map((dx): [number, number] => [x + dx, y + dy])
        )
        .filter(
          ([nearX, nearY]) =>
            (nearX !== x || nearY !== y) &&
            [Grassland, Plains].includes(terrainAt(nearX, nearY) as any)
        )
        .slice(0, ROADS_PER_CITY)
        .forEach(([nearX, nearY]) => lay(nearX, nearY))
    );

    const [capital, ...rest] = cities,
      joined: Position[] = [capital!],
      apart = new Set(rest);

    while (apart.size > 0) {
      // The cheapest way from what is joined to every tile, a cost at a time.
      const cost = new Map<number, number>(),
        from = new Map<number, number>(),
        queue: number[][] = [joined.map(({ x, y }) => index(x, y))];

      queue[0]!.forEach((tile) => cost.set(tile, 0));

      let reached: Position | undefined;

      for (let spent = 0; spent < queue.length && !reached; spent++) {
        for (const tile of queue[spent] ?? []) {
          if (cost.get(tile) !== spent) {
            continue;
          }

          const x = tile % map.width,
            y = (tile - x) / map.width;

          reached = [...apart].find((city) => city.x === x && city.y === y);

          if (reached) {
            break;
          }

          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const step = ROAD_COSTS.get(terrainAt(x + dx, y + dy));

              if (
                step === undefined ||
                x + dx < 0 ||
                x + dx >= map.width ||
                (cost.get(index(x + dx, y + dy)) ?? Infinity) <= spent + step
              ) {
                continue;
              }

              cost.set(index(x + dx, y + dy), spent + step);
              from.set(index(x + dx, y + dy), tile);
              (queue[spent + step] ??= []).push(index(x + dx, y + dy));
            }
          }
        }
      }

      if (!reached) {
        // No way by land: `checkScenario` has no word for it, and a test does.
        break;
      }

      apart.delete(reached);

      for (
        let tile: number | undefined = index(reached.x, reached.y);
        tile !== undefined;
        tile = from.get(tile)
      ) {
        const x = tile % map.width,
          y = (tile - x) / map.width;

        joined.push({ x, y });

        if (!cities.some((city) => city.x === x && city.y === y)) {
          lay(x, y);
        }
      }
    }

    // The cities and every tile of the ways between them: what the power's own country is drawn round.
    spines.push(joined);
  });

  return [...roads.values()];
};
