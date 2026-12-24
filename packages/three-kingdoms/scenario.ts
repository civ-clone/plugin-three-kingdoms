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
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import map from './map';

/** The first year, a turn a year, and the year the game ends with. */
export const FIRST_YEAR = 200,
  LAST_YEAR = 280;

// What every seat opens with: its capital at size 3 with a Palace, a second city, a garrison in each, Migrants to
//  found a third, and gold. Each also knows one advance the others don't.
const opening = (
  capital: string,
  at: Position,
  second: string,
  secondAt: Position,
  advance: typeof Advance
): Pick<
  Seat,
  'choosable' | 'start' | 'cities' | 'units' | 'advances' | 'gold'
> => ({
  choosable: true,
  start: at,
  cities: [
    { name: capital, at, capital: true, size: 3, improvements: [Palace] },
    { name: second, at: secondAt },
  ],
  units: [
    { type: Halberdier, at, count: 3 },
    { type: Migrants, at },
    { type: Halberdier, at: secondAt },
  ],
  advances: [Alphabet, BronzeWorking, advance],
  gold: 150,
});

/** How many of each opening city's tiles have a road as the game opens, and how near two cities are to be joined. */
export const ROADS_PER_CITY = 3,
  JOINED_WITHIN = 6;

/**
 * Whether everyone opens having seen the whole map (the glue reads it). The lie of the land was no secret, and a
 *  computer player knows of no city site on land it hasn't seen: without this its Migrants wander for twenty turns
 *  before they found a city. `false` leaves each power with what its cities and units see.
 */
export const WHOLE_MAP_SEEN = true;

const rows = map.terrain.trim().split(/\s+/),
  terrainAt = (x: number, y: number): unknown => map.legend[rows[y]?.[x] ?? ''],
  /**
   * The roads there as the game opens. Trade comes from river, sea and roads, and research from trade: each opening
   *  city has a road on the nearest `ROADS_PER_CITY` Grassland or Plains tiles it works, where a road adds one trade,
   *  and a power's two cities are joined by one where they are within `JOINED_WITHIN` tiles of each other.
   */
  openingRoads = (pairs: [Position, Position][]): Position[] => {
    const roads = new Map<string, Position>(),
      lay = (x: number, y: number): void =>
        void roads.set(`${x},${y}`, { x, y });

    pairs.forEach(([capital, second]): void => {
      [capital, second].forEach(({ x, y }): void =>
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

      const steps = Math.max(
        Math.abs(second.x - capital.x),
        Math.abs(second.y - capital.y)
      );

      if (steps > JOINED_WITHIN) {
        return;
      }

      for (let step = 1; step < steps; step++) {
        const x = Math.round(
            capital.x + ((second.x - capital.x) * step) / steps
          ),
          y = Math.round(capital.y + ((second.y - capital.y) * step) / steps);

        if (![Mountains, Ocean, undefined].includes(terrainAt(x, y) as any)) {
          lay(x, y);
        }
      }
    });

    return [...roads.values()];
  };

/**
 * The scenario: four powers on the placeholder map, each with two cities, in 200, the year Cao Cao and Yuan Shao
 *  fought for the north at Guandu and Sun Quan succeeded his brother. Wei and Hebei open at war across the Yellow
 *  River, and everyone else is at peace with everyone. It ends with 280, the year Wu fell.
 *
 * History is telescoped: the powers carry the names of the states their founders' successors proclaimed between 220
 *  and 229, and Liu Bei holds the west fourteen years early.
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
        { x: 21, y: 12 },
        'Luoyang',
        { x: 15, y: 11 },
        CeremonialBurial
      ),
    },
    {
      civilization: Hebei,
      leaders: [YuanShao],
      ...opening(
        'Ye',
        { x: 20, y: 6 },
        'Nanpi',
        { x: 29, y: 5 },
        HorsebackRiding
      ),
    },
    {
      civilization: Shu,
      leaders: [LiuBei],
      ...opening(
        'Chengdu',
        { x: 7, y: 18 },
        'Nanzheng',
        { x: 10, y: 15 },
        Masonry
      ),
    },
    {
      civilization: Wu,
      leaders: [SunQuan],
      ...opening(
        'Jianye',
        { x: 31, y: 20 },
        'Chaisang',
        { x: 23, y: 21 },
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
  calendar: { firstYear: FIRST_YEAR, yearsPerTurn: 1, lastYear: LAST_YEAR },
};

scenario.tileImprovements = openingRoads(
  scenario.seats.map(({ cities }): [Position, Position] => [
    cities![0]!.at,
    cities![1]!.at,
  ])
).map((position) => ({ position, improvements: [Road] }));

export default scenario;
