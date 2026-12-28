import {
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  HorsebackRiding,
  MapMaking,
  Masonry,
} from '@civ-clone/civ1-science/Advances';
import { CaoCao, LiuBei, SunQuan, YuanShao } from './Leaders';
import { Halberdier, Migrants } from './Units';
import { Hebei, Shu, Wei, Wu } from './Civilizations';
import { Position, Scenario, Seat } from '@civ-clone/core-scenario';
import Advance from '@civ-clone/core-science/Advance';
import Desert from '@civ-clone/base-terrain-desert/Desert';
import Forest from '@civ-clone/base-terrain-forest/Forest';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Jungle from '@civ-clone/base-terrain-jungle/Jungle';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import River from '@civ-clone/base-terrain-river/River';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import map, { sites } from './map';

/** The first year, how many turns a year has, and the year the game ends with. */
export const FIRST_YEAR = 200,
  TURNS_PER_YEAR = 2,
  LAST_YEAR = 280;

/** How many citizens a capital opens with, and every other city. */
export const CAPITAL_SIZE = 3,
  CITY_SIZE = 2;

type Site = keyof typeof sites;

const at = (site: Site): Position => ({ x: sites[site].x, y: sites[site].y });

// What every seat opens with: its capital with a Palace, its other cities, a garrison in each, Migrants to found
//  one more, and gold. Each also knows one advance the others don't.
const opening = (
  capital: Site,
  others: Site[],
  advance: typeof Advance
): Pick<
  Seat,
  'choosable' | 'start' | 'cities' | 'units' | 'advances' | 'gold'
> => ({
  choosable: true,
  start: at(capital),
  cities: [
    {
      name: capital,
      at: at(capital),
      capital: true,
      size: CAPITAL_SIZE,
      improvements: [Palace],
    },
    ...others.map((name) => ({ name, at: at(name), size: CITY_SIZE })),
  ],
  units: [
    { type: Halberdier, at: at(capital), count: 3 },
    { type: Migrants, at: at(capital) },
    ...others.map((name) => ({ type: Halberdier, at: at(name) })),
  ],
  advances: [Alphabet, BronzeWorking, advance],
  gold: 150,
});

/** How many of each opening city's tiles have a road as the game opens. */
export const ROADS_PER_CITY = 3;

/**
 * Whether everyone opens having seen the whole map (the glue reads it). `false` leaves the map dark but for each
 *  power's own country: see `HOME_SEEN_WITHIN`.
 */
export const WHOLE_MAP_SEEN = false;

/**
 * How much each power has seen as the game opens: every tile within this many of one of its opening cities, its
 *  own country and whatever of a neighbour's lies that near. Chenliu and Ye are five tiles apart, so Wei and Hebei,
 *  who open at war, each open having seen that city of the other's. A computer player knows of no city site on land it hasn't seen, and a garrison sees one tile, so
 *  with nothing seen its Migrants wander. Zero leaves each power with only what its cities and units see.
 */
export const HOME_SEEN_WITHIN = 6;

const rows = map.terrain.trim().split(/\s+/),
  terrainAt = (x: number, y: number): unknown => map.legend[rows[y]?.[x] ?? ''],
  // What a road costs to lay across each terrain, for choosing where one runs: through open country and over the
  //  passes, as roads do.
  ROAD_COSTS = new Map<unknown, number>([
    [Grassland, 2],
    [Plains, 2],
    [River, 3],
    [Desert, 3],
    [Forest, 4],
    [Hills, 4],
    [Jungle, 4],
    [Mountains, 8],
  ]),
  /**
   * The roads there as the game opens. Trade comes from river, sea and roads, and research from trade: each opening
   *  city has a road on up to `ROADS_PER_CITY` of the Grassland or Plains tiles beside it, where a road adds one
   *  trade: the first there are, reading from the north-west, and fewer where rivers and hills leave fewer.
   *  And each power's cities are joined to its capital by road, the cheapest way over the land: the nearest city
   *  first, then each of the rest to the nearest tile of the roads already laid.
   */
  openingRoads = (seats: Position[][]): Position[] => {
    const roads = new Map<number, Position>(),
      index = (x: number, y: number): number => x + y * map.width,
      lay = (x: number, y: number): void =>
        void roads.set(index(x, y), { x, y });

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
          return;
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
    });

    return [...roads.values()];
  };

/**
 * The scenario: four powers on the map of China, each with five cities where they stood, in 200, the year Cao Cao
 *  and Yuan Shao fought for the north at Guandu and Sun Quan succeeded his brother. Wei and Hebei open at war across
 *  the Yellow River, and everyone else is at peace with everyone. Two turns are a year, and it ends with 280, the
 *  year Wu fell.
 *
 * History is telescoped. The powers carry the names of the states their founders' successors proclaimed between 220
 *  and 229. Cao Cao's cities and Yuan Shao's are what each held in 200, and Sun Quan's what he inherited that year,
 *  but with his capital at Jianye, which he moved to in 211. Liu Bei has what he held from 214 to 219: in 200 he was
 *  a guest in Yuan Shao's camp, and the west was Liu Zhang's and Zhang Lu's. The lands between them, which were
 *  other warlords', stand empty.
 */
export const scenario: Scenario = {
  id: 'three-kingdoms',
  map,
  seats: [
    {
      civilization: Wei,
      leaders: [CaoCao],
      ...opening(
        'Xuchang',
        ['Luoyang', 'Chenliu', 'Xiapi', 'Wancheng'],
        CeremonialBurial
      ),
    },
    {
      civilization: Hebei,
      leaders: [YuanShao],
      ...opening('Ye', ['Nanpi', 'Jinyang', 'Ji', 'Linzi'], HorsebackRiding),
    },
    {
      civilization: Shu,
      leaders: [LiuBei],
      ...opening(
        'Chengdu',
        ['Nanzheng', 'Jiangzhou', 'Langzhong', 'Baidi'],
        Masonry
      ),
    },
    {
      civilization: Wu,
      leaders: [SunQuan],
      ...opening(
        'Jianye',
        ['Wuxian', 'Shanyin', 'Chaisang', 'Nanchang'],
        MapMaking
      ),
    },
  ],
  // Everyone has met. In Civilization two who have met with no treaty are at war, so every pair has one.
  relations: [
    { between: [Wei, Hebei], treaty: 'war' },
    { between: [Wei, Shu], treaty: 'peace' },
    { between: [Wei, Wu], treaty: 'peace' },
    { between: [Hebei, Shu], treaty: 'peace' },
    { between: [Hebei, Wu], treaty: 'peace' },
    { between: [Shu, Wu], treaty: 'peace' },
  ],
  calendar: {
    firstYear: FIRST_YEAR,
    yearsPerTurn: 1 / TURNS_PER_YEAR,
    lastYear: LAST_YEAR,
  },
};

scenario.tileImprovements = openingRoads(
  scenario.seats.map(({ cities }) => cities!.map(({ at }) => at))
).map((position) => ({ position, improvements: [Road] }));

export default scenario;
