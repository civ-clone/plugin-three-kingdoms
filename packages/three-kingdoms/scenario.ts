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
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import { ROADS_PER_CITY, openingRoads } from './roads';
import map, { sites } from './map';

/** The first year, how many turns a year has, and the year the game ends with. */
export const FIRST_YEAR = 200,
  TURNS_PER_YEAR = 2,
  LAST_YEAR = 280;

/**
 * How many citizens a capital opens with, and every other city. A capture takes a citizen from the city, and destroys
 *  a city that has only one: at these sizes a city can change hands twice and still stand.
 */
export const CAPITAL_SIZE = 4,
  CITY_SIZE = 3;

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

/**
 * Whether everyone opens having seen the whole map (the glue reads it). `false` leaves the map dark but for each
 *  power's own country: see `HOME_SEEN`.
 */
export const WHOLE_MAP_SEEN = false;

/**
 * How much each power has seen as the game opens: its own country, which is the land round its opening cities and
 *  along the roads that join them (`homeRegion`). A computer player knows of no city site on land it hasn't seen,
 *  and a garrison sees one tile, so with nothing seen its Migrants wander.
 *
 * - `city` and `road` are how far from a city, and from a road joining two of them, a tile can be and still be
 *    seen, in tiles as the crow flies.
 * - `fade` is how many tiles the edge wavers over: everything nearer than the reach less `fade` is seen, and beyond
 *    that it depends on the tile.
 *
 * Chenliu and Ye are five tiles apart, so Wei and Hebei, who open at war, each open having seen that city of the
 *  other's.
 */
export const HOME_SEEN = { city: 8, road: 5.5, fade: 3 };

// A number from 0 to 1 for a point of a grid, the same every time: no game's dice are thrown for it.
const hashed = (x: number, y: number): number => {
    let value = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;

    value = Math.imul(value ^ (value >>> 13), 1274126177);

    return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
  },
  // The same, varying smoothly from tile to tile: the grid's points are `cell` tiles apart, and a tile between them
  //  takes of each by how near it is.
  smooth = (x: number, y: number, cell: number): number => {
    const left = Math.floor(x / cell),
      top = Math.floor(y / cell),
      ease = (value: number): number => value * value * (3 - 2 * value),
      across = ease(x / cell - left),
      down = ease(y / cell - top),
      mix = (from: number, to: number, by: number): number =>
        from + (to - from) * by;

    return mix(
      mix(hashed(left, top), hashed(left + 1, top), across),
      mix(hashed(left, top + 1), hashed(left + 1, top + 1), across),
      down
    );
  },
  // How ragged the edge of what is seen is at a tile, from 0 to 1: broad bays and headlands, and finer ones on them.
  ragged = (x: number, y: number): number =>
    (smooth(x, y, 4) + smooth(x + 40, y + 40, 2)) / 2;

/**
 * The tiles a power has seen as the game opens, given its opening cities and the tiles of the roads between them.
 *
 * - **Round, and joined up.** A tile is seen if it is near enough to a city or to a road between two of the
 *    power's cities (`HOME_SEEN`), measured as the crow flies, so the country is one piece and not a square round
 *    each city with dark land between them.
 * - **A ragged edge.** How near is near enough wavers from tile to tile over the last `HOME_SEEN.fade` tiles, by a
 *    pattern that depends only on where the tile is. It is the same in every game, and nothing is random.
 * - **No holes.** Unseen land that the power's seen land closes in on every side is seen too.
 *
 * Sea counts as land does.
 */
export const homeRegion = (
  cities: Position[],
  roads: Position[] = []
): Position[] => {
  const { width, height } = map,
    seen = new Uint8Array(width * height),
    nearest = (points: Position[], x: number, y: number): number =>
      points.reduce(
        (least, point) => Math.min(least, Math.hypot(point.x - x, point.y - y)),
        Infinity
      );

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const give = HOME_SEEN.fade * ragged(x, y);

      if (
        nearest(cities, x, y) <= HOME_SEEN.city - give ||
        nearest(roads, x, y) <= HOME_SEEN.road - give
      ) {
        seen[x + y * width] = 1;
      }
    }
  }

  // Whatever is unseen and can't be reached from the map's edge over unseen tiles is closed in. Tiles touch at their
  //  corners too, as a unit moves.
  const open = new Uint8Array(width * height),
    queue: number[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        (x === 0 || y === 0 || x === width - 1 || y === height - 1) &&
        !seen[x + y * width]
      ) {
        open[x + y * width] = 1;
        queue.push(x + y * width);
      }
    }
  }

  while (queue.length > 0) {
    const tile = queue.pop()!,
      x = tile % width,
      y = (tile - x) / width;

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const next = x + dx + (y + dy) * width;

        if (
          x + dx < 0 ||
          x + dx >= width ||
          y + dy < 0 ||
          y + dy >= height ||
          seen[next] ||
          open[next]
        ) {
          continue;
        }

        open[next] = 1;
        queue.push(next);
      }
    }
  }

  const region: Position[] = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (seen[x + y * width] || !open[x + y * width]) {
        region.push({ x, y });
      }
    }
  }

  return region;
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
    { between: [Hebei, Wei], treaty: 'war' },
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

const spines: Position[][] = [];

scenario.tileImprovements = openingRoads(
  map,
  scenario.seats.map(({ cities }) => cities!.map(({ at }) => at)),
  spines
).map((position) => ({ position, improvements: [Road] }));

export { ROADS_PER_CITY };

/** What each power has seen as the game opens, by its civilization: see `homeRegion`. */
export const HOME_REGIONS = new Map<Seat['civilization'], Position[]>(
  scenario.seats.map(({ civilization, cities }, index) => [
    civilization,
    homeRegion(
      cities!.map(({ at }) => at),
      spines[index]
    ),
  ])
);

export default scenario;
