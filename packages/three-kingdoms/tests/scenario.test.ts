import {
  CAPITAL_SIZE,
  CITY_SIZE,
  FIRST_YEAR,
  HOME_REGIONS,
  HOME_SEEN,
  LAST_YEAR,
  ROADS_PER_CITY,
  TURNS_PER_YEAR,
  WHOLE_MAP_SEEN,
  homeRegion,
  scenario,
} from '../scenario';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import {
  assertScenario,
  checkMap,
  checkScenario,
  yearOf,
} from '@civ-clone/core-scenario';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import River from '@civ-clone/base-terrain-river/River';
import Terrain from '@civ-clone/core-terrain/Terrain';
import { UNITS } from '../registerContent';
import deltaE from './lib/deltaE';
import { execFileSync } from 'child_process';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { expect } from 'chai';
import map, { PROJECTION, sites, tileAt } from '../map';
import roster from '../roster';

const rows = map.terrain
    .split('\n')
    .map((row) => row.trim())
    .filter((row) => row !== ''),
  terrainAt = (x: number, y: number): typeof Terrain | undefined =>
    map.legend[rows[y]?.[x] ?? ''],
  // The tiles a city can work: two away, less the corners.
  around = (x: number, y: number): [number, number][] =>
    [-2, -1, 0, 1, 2].flatMap((dy) =>
      [-2, -1, 0, 1, 2]
        .filter((dx) => Math.abs(dx) + Math.abs(dy) < 4)
        .map((dx): [number, number] => [x + dx, y + dy])
    ),
  cities = scenario.seats.flatMap(({ civilization, cities = [] }) =>
    cities.map((city) => ({ ...city, civilization }))
  );

describe('three-kingdoms: the description', (): void => {
  it('is one core-scenario takes', (): void => {
    expect(checkScenario(scenario)).to.eql([]);
    expect((): void => assertScenario(scenario)).to.not.throw();
  });

  it('has four seats, each a civilization of its own that a person may play', (): void => {
    expect(scenario.seats.map(({ civilization }) => civilization.name)).to.eql([
      'Wei',
      'Hebei',
      'Shu',
      'Wu',
    ]);

    scenario.seats.forEach(({ civilization, leaders, choosable }): void => {
      expect(choosable, civilization.name).to.equal(true);
      expect(leaders, civilization.name).to.have.lengthOf(1);
      expect(leaders[0]!.civilization(), civilization.name).to.equal(
        civilization
      );
    });
  });

  it('is declared to the host as it is: the same seats in the same order, and the same grid', (): void => {
    // What the host's Scenarios menu reads, before any of this package is loaded.
    const declared = JSON.parse(
      readFileSync(
        resolve(__dirname, '../../setting-china/package.json'),
        'utf8'
      )
    )['civ-clone'].set;

    expect(declared.id).to.equal(scenario.id);
    expect(declared.scenario).to.eql({
      seats: scenario.seats.map(({ civilization, leaders, choosable }) => ({
        civilization: typeNameOf(civilization),
        leader: typeNameOf(leaders[0]!),
        choosable: choosable === true,
      })),
      topologyId: map.topologyId,
    });
  });

  it('opens each seat with five cities, its capital the largest and with a Palace, and with units, gold and three advances', (): void => {
    scenario.seats.forEach(
      ({ civilization, start, cities = [], units = [], advances, gold }) => {
        const [capital, ...others] = cities;

        expect(cities, civilization.name).to.have.lengthOf(5);
        expect(capital!.capital, civilization.name).to.equal(true);
        expect(capital!.at, civilization.name).to.eql(start);
        expect(capital!.size, civilization.name).to.equal(CAPITAL_SIZE);
        expect(capital!.improvements, civilization.name).to.eql([Palace]);
        others.forEach((city) => {
          expect(city.capital, city.name).to.not.equal(true);
          expect(city.size, city.name).to.equal(CITY_SIZE);
          expect(city.improvements, city.name).to.equal(undefined);
        });
        expect([CAPITAL_SIZE, CITY_SIZE]).to.eql([4, 3]);
        // Three Halberdiers and Migrants in the capital, and a Halberdier in each other city.
        cities.forEach(({ name, at }, index) =>
          expect(
            units
              .filter((unit) => unit.at.x === at.x && unit.at.y === at.y)
              .map(({ type, count = 1 }) => `${count} ${type.name}`),
            name
          ).to.eql(
            index === 0 ? ['3 Halberdier', '1 Migrants'] : ['1 Halberdier']
          )
        );
        expect(
          units.reduce((sum, { count = 1 }) => sum + count, 0),
          civilization.name
        ).to.equal(8);
        // Every unit stands in one of its seat's cities, so none is a ship at sea or a soldier in it.
        units.forEach(({ at }) =>
          expect(
            cities.some((city) => city.at.x === at.x && city.at.y === at.y),
            civilization.name
          ).to.equal(true)
        );
        // Nothing it couldn't build itself: each kind needs no advance, or one the seat opens with.
        units.forEach(({ type }) => {
          const [, , , , , needed] = UNITS.find(
            ([UnitType]) => UnitType === (type as unknown)
          )!;

          expect(
            needed === null || advances!.includes(needed),
            `${civilization.name}: ${type.name}`
          ).to.equal(true);
        });
        expect(advances, civilization.name).to.have.lengthOf(3);
        expect(gold, civilization.name).to.equal(150);
      }
    );
  });

  it('has everyone met, Wei and Hebei at war and every other pair at peace', (): void => {
    const treaties = (scenario.relations ?? []).map(
      ({ between: [one, other], treaty }) =>
        `${one.name}-${other.name}: ${treaty}`
    );

    expect(treaties).to.have.members([
      // Yuan Shao marched on Cao Cao: whoever starts a war has no allies come to help.
      'Hebei-Wei: war',
      'Wei-Shu: peace',
      'Wei-Wu: peace',
      'Hebei-Shu: peace',
      'Hebei-Wu: peace',
      'Shu-Wu: peace',
    ]);
  });

  it('counts two turns a year from 200, and ends with 280, on turn 161', (): void => {
    expect([FIRST_YEAR, TURNS_PER_YEAR, LAST_YEAR]).to.eql([200, 2, 280]);
    expect(scenario.calendar).to.eql({
      firstYear: 200,
      yearsPerTurn: 0.5,
      lastYear: 280,
    });
    expect(yearOf(scenario.calendar!, 1)).to.equal(200);
    expect(yearOf(scenario.calendar!, 2)).to.equal(200.5);
    expect(yearOf(scenario.calendar!, 3)).to.equal(201);
    expect(yearOf(scenario.calendar!, 161)).to.equal(280);
  });
});

// Every tile joined to `from` by tiles `through` allows, corner to corner or side to side, or only across `sides`.
const joinedTo = (
    from: [number, number][],
    through: (x: number, y: number) => boolean,
    sides = false
  ): Set<string> => {
    const reached = new Set(from.map(([x, y]) => `${x},${y}`)),
      queue = [...from];

    while (queue.length > 0) {
      const [x, y] = queue.pop()!;

      [-1, 0, 1].forEach((dy) =>
        [-1, 0, 1].forEach((dx) => {
          const [nearX, nearY] = [x + dx, y + dy];

          if (
            !(sides && dx !== 0 && dy !== 0) &&
            terrainAt(nearX, nearY) !== undefined &&
            !reached.has(`${nearX},${nearY}`) &&
            through(nearX, nearY)
          ) {
            reached.add(`${nearX},${nearY}`);
            queue.push([nearX, nearY]);
          }
        })
      );
    }

    return reached;
  },
  tiles = rows.flatMap((row, y) =>
    [...row].map((letter, x) => ({ letter, x, y }))
  ),
  // The open sea: the Ocean joined to the map's east edge, which no lake is.
  sea = joinedTo(
    rows
      .map((row, y): [number, number] => [map.width - 1, y])
      .filter(([x, y]) => terrainAt(x, y) === Ocean),
    (x, y) => terrainAt(x, y) === Ocean
  );

describe('three-kingdoms: the map', (): void => {
  it('is 100 by 84 square tiles with an edge on every side, under an id of its own', (): void => {
    expect(checkMap(map)).to.eql([]);
    expect(map.id).to.equal('three-kingdoms-china-2');
    expect([map.topologyId, map.width, map.height]).to.eql(['square', 100, 84]);
    expect(map.wrap).to.eql({ x: false, y: false });
    expect(rows).to.have.lengthOf(84);
    rows.forEach((row, y) => {
      expect(row, `row ${y}`).to.have.lengthOf(100);
      expect(row, `row ${y}`).to.match(/^[DFGHJMOPR]+$/);
    });
    expect(Object.keys(map.legend).sort().join('')).to.equal('DFGHJMOPR');
  });

  it('is what tools/make-map.js makes of tools/china.js', function (): void {
    // A process of its own, which a busy machine can take more than mocha's two seconds over.
    this.timeout(30000);

    expect(
      execFileSync(
        process.execPath,
        [resolve(__dirname, '../../../tools/make-map.js'), '--stdout'],
        { encoding: 'utf8' }
      )
    ).to.equal(readFileSync(resolve(__dirname, '../map.ts'), 'utf8'));
  });

  it('covers 98°E to 123°E and 21°N to 42°N, four tiles to a degree', (): void => {
    expect(PROJECTION).to.eql({ west: 98, north: 42, tilesPerDegree: 4 });
    expect(tileAt(98, 42)).to.eql({ x: 0, y: 0 });
    expect(tileAt(122.99, 21.01)).to.eql({ x: 99, y: 83 });
    // Luoyang.
    expect(tileAt(112.45, 34.65)).to.eql({ x: 57, y: 29 });
  });

  it('has the sea to the east and south-east and none on its west or north, and more land than sea', (): void => {
    rows.forEach((row, y) =>
      expect(terrainAt(0, y), `row ${y}`).to.not.equal(Ocean)
    );
    [...rows[0]!].forEach((letter, x) =>
      expect(letter, `column ${x}`).to.not.equal('O')
    );
    // The Yellow Sea, the East China Sea and the South China Sea, each at the east edge.
    [
      [122.9, 36],
      [122.9, 30],
      [122.9, 22],
      [116, 21.5],
    ].forEach(([longitude, latitude]) => {
      const { x, y } = tileAt(longitude!, latitude!);

      expect(sea.has(`${x},${y}`), `${longitude}°E ${latitude}°N`).to.equal(
        true
      );
    });
    // And places that are land: the Sichuan basin, the Ordos, the Shandong peninsula, Taiwan.
    [
      [105, 30.5],
      [108.5, 39],
      [121, 37.2],
      [121, 23.8],
    ].forEach(([longitude, latitude]) => {
      const { x, y } = tileAt(longitude!, latitude!);

      expect(terrainAt(x, y), `${longitude}°E ${latitude}°N`).to.not.equal(
        Ocean
      );
    });

    const land = tiles.filter(({ letter }) => letter !== 'O').length;

    expect(land / tiles.length).to.be.within(0.8, 0.9);
  });

  it('has one sea: every Ocean tile is joined to it but those of the five lakes', (): void => {
    const lakes = [
        ['Dongting', 112.85, 29.15],
        ['Poyang', 116.4, 29.25],
        ['Tai', 120.2, 31.2],
        ['Chao', 117.55, 31.6],
        ['Qinghai', 100.2, 36.9],
      ].map(([name, longitude, latitude]) => {
        const { x, y } = tileAt(longitude as number, latitude as number);

        expect(terrainAt(x, y), name as string).to.equal(Ocean);
        expect(sea.has(`${x},${y}`), name as string).to.equal(false);

        return joinedTo(
          [[x, y]],
          (nearX, nearY) => terrainAt(nearX, nearY) === Ocean
        );
      }),
      inland = tiles.filter(
        ({ letter, x, y }) => letter === 'O' && !sea.has(`${x},${y}`)
      );

    // The Gulf of Tonkin is the sea's, though the Leizhou peninsula all but closes it at the map's south edge.
    const gulf = tileAt(108.5, 21.2);

    expect(sea.has(`${gulf.x},${gulf.y}`)).to.equal(true);
    inland.forEach(({ x, y }) =>
      expect(
        lakes.some((lake) => lake.has(`${x},${y}`)),
        `the water at ${x},${y}`
      ).to.equal(true)
    );
    expect(inland.length).to.be.within(10, 40);
    lakes.forEach((lake) => expect(lake.size).to.be.at.most(12));
  });

  it('has mountains in the west, desert in the north-west, open land on the northern plain and jungle in the far south', (): void => {
    const share = (
      letters: string,
      [west, south, east, north]: [number, number, number, number]
    ): number => {
      const from = tileAt(west, north),
        to = tileAt(east, south),
        within = tiles.filter(
          ({ x, y, letter }) =>
            x >= from.x &&
            x <= to.x &&
            y >= from.y &&
            y <= to.y &&
            letter !== 'O'
        );

      return (
        within.filter(({ letter }) => letters.includes(letter)).length /
        within.length
      );
    };

    // The Tibetan plateau's edge, the Gobi, the North China plain, the Sichuan basin, Lingnan.
    expect(share('MH', [98, 28, 102, 35])).to.be.at.least(0.85);
    expect(share('D', [99, 40, 106, 42])).to.be.at.least(0.6);
    expect(share('GPR', [114.5, 33, 117, 38])).to.be.at.least(0.85);
    expect(share('GPR', [104, 29.5, 107, 31.5])).to.be.at.least(0.6);
    expect(share('J', [107, 21.5, 112, 23.5])).to.be.at.least(0.2);
    expect(share('J', [98, 30, 123, 42])).to.equal(0);
  });

  it('has rivers one tile wide, every one of them running to the sea, by way of another river or a lake if not its own', (): void => {
    // Joined across a side, and not a corner: that is how River is drawn joined to River, and to the sea.
    const rivers = tiles.filter(({ letter }) => letter === 'R'),
      wet = joinedTo(
        [...sea].map((tile) => tile.split(',').map(Number) as [number, number]),
        (x, y) => ([Ocean, River] as unknown[]).includes(terrainAt(x, y)),
        true
      );

    expect(rivers.length).to.be.within(600, 1000);
    rivers.forEach(({ x, y }) =>
      expect(wet.has(`${x},${y}`), `the river at ${x},${y}`).to.equal(true)
    );
    // No four River tiles in a block.
    rivers.forEach(({ x, y }) =>
      expect(
        [
          [x + 1, y],
          [x, y + 1],
          [x + 1, y + 1],
        ].every(([nearX, nearY]) => terrainAt(nearX!, nearY!) === River),
        `the rivers at ${x},${y}`
      ).to.equal(false)
    );
    // The Yellow River at Luoyang's crossing and at the top of its great bend, the Yangtze in the Gorges and at its
    //  mouth, the Wei, the Han, the Huai, the Xiang and the Gan: each within a tile of where it runs.
    [
      [112.45, 34.9],
      [108.8, 40.75],
      [110.0, 31.05],
      [121.0, 31.75],
      [108.7, 34.4],
      [112.15, 32.05],
      [117.4, 32.95],
      [112.95, 28.3],
      [115.0, 27.1],
    ].forEach(([longitude, latitude]) => {
      const { x, y } = tileAt(longitude!, latitude!);

      expect(
        rivers.some(
          (river) => Math.max(Math.abs(river.x - x), Math.abs(river.y - y)) <= 1
        ),
        `${longitude}°E ${latitude}°N`
      ).to.equal(true);
    });
  });

  it('puts every opening city where it stood: on the tile its place falls in, or the next', (): void => {
    expect(Object.keys(sites)).to.have.members(cities.map(({ name }) => name));

    cities.forEach(({ name, at }) => {
      const site = sites[name as keyof typeof sites],
        exact = tileAt(site.longitude, site.latitude);

      expect(at, name).to.eql({ x: site.x, y: site.y });
      expect(
        Math.max(Math.abs(exact.x - at.x), Math.abs(exact.y - at.y)),
        name
      ).to.be.at.most(1);
    });

    // A few, by where they are: Ye north of the Yellow River and Xuchang south of it, Chengdu far to the west,
    //  Jianye on the lower Yangtze, east of Chaisang.
    expect(sites.Ye.y).to.be.below(sites.Xuchang.y);
    expect(sites.Ji.y).to.be.below(sites.Ye.y);
    expect(sites.Chengdu.x).to.be.below(sites.Nanzheng.x);
    expect(sites.Nanzheng.x).to.be.below(sites.Luoyang.x);
    expect(sites.Chaisang.x).to.be.below(sites.Jianye.x);
    expect(sites.Jianye.y).to.be.above(sites.Xuchang.y);
  });

  it('puts every city on grassland or plains, with at least 15 land tiles to work, and a capital with at least 15 of them open', (): void => {
    cities.forEach(({ name, at, capital }) => {
      const land = around(at.x, at.y)
          .map(([x, y]) => terrainAt(x, y))
          .filter((terrain) => terrain !== undefined && terrain !== Ocean),
        open = land.filter((terrain) =>
          ([Grassland, Plains, River] as unknown[]).includes(terrain)
        );

      expect([Grassland, Plains], name).to.include(terrainAt(at.x, at.y));
      expect(land.length, name).to.be.at.least(15);
      expect(open.length, name).to.be.at.least(capital ? 15 : 8);
    });
  });

  it('gives every power room: at least 90 tiles of open land within six of its capital, the least no less than 60% of the most', (): void => {
    const room = scenario.seats.map(
      ({ start }) =>
        tiles.filter(
          ({ letter, x, y }) =>
            'GPR'.includes(letter) &&
            Math.max(Math.abs(x - start.x), Math.abs(y - start.y)) <= 6
        ).length
    );

    room.forEach((open, index) =>
      expect(open, scenario.seats[index]!.civilization.name).to.be.at.least(90)
    );
    expect(Math.min(...room) / Math.max(...room)).to.be.at.least(0.6);
  });

  it('joins each power’s cities by land, and every power to the others', (): void => {
    const mainland = joinedTo(
      [[scenario.seats[0]!.start.x, scenario.seats[0]!.start.y]],
      (x, y) => terrainAt(x, y) !== Ocean
    );

    cities.forEach(({ name, at }) =>
      expect(mainland.has(`${at.x},${at.y}`), name).to.equal(true)
    );

    // And without climbing a mountain: from each capital to each of its own cities, and from Wei's to every other
    //  capital, through the passes.
    scenario.seats.forEach(({ civilization, start, cities = [] }) => {
      const lowland = joinedTo(
        [[start.x, start.y]],
        (x, y) => !([Ocean, Mountains] as unknown[]).includes(terrainAt(x, y))
      );

      [
        ...cities,
        ...(civilization.name === 'Wei'
          ? scenario.seats.map(({ cities }) => cities![0]!)
          : []),
      ].forEach(({ name, at }) =>
        expect(
          lowland.has(`${at.x},${at.y}`),
          `${civilization.name} to ${name}`
        ).to.equal(true)
      );
    });

    // Taiwan is land, and no part of the mainland.
    const taiwan = tileAt(121, 23.8);

    expect(mainland.has(`${taiwan.x},${taiwan.y}`)).to.equal(false);
  });

  it('has Wu and Hebei on the sea, a place for a port that is Wei’s to take, and none for Shu', (): void => {
    const distance = (
        one: { x: number; y: number },
        other: { x: number; y: number }
      ): number =>
        Math.max(Math.abs(one.x - other.x), Math.abs(one.y - other.y)),
      byTheSea = ({ x, y }: { x: number; y: number }): boolean =>
        around(x, y).some(
          ([nearX, nearY]) =>
            distance({ x, y }, { x: nearX, y: nearY }) === 1 &&
            sea.has(`${nearX},${nearY}`)
        ),
      ports = tiles.filter(
        ({ letter, x, y }) =>
          'GP'.includes(letter) &&
          byTheSea({ x, y }) &&
          // A computer player founds no city within four tiles of another.
          cities.every(({ at }) => distance(at, { x, y }) > 4)
      ),
      nearest = (tile: { x: number; y: number }): string[] => {
        const least = Math.min(...cities.map(({ at }) => distance(at, tile)));

        return [
          ...new Set(
            cities
              .filter(({ at }) => distance(at, tile) === least)
              .map(({ civilization }) => civilization.name)
          ),
        ];
      },
      worksTheSea = (name: string): boolean =>
        scenario.seats
          .find(({ civilization }) => civilization.name === name)!
          .cities!.some(({ at }) =>
            around(at.x, at.y).some(([x, y]) => sea.has(`${x},${y}`))
          );

    expect(worksTheSea('Wu')).to.equal(true);
    expect(byTheSea(sites.Shanyin)).to.equal(true);
    // Wuxian and Chaisang stand on water that isn't the sea: a storyline's text tells Wu so.
    [sites.Wuxian, sites.Chaisang].forEach((site): void => {
      expect(byTheSea(site)).to.equal(false);
      expect(
        [-1, 0, 1].some((dy) =>
          [-1, 0, 1].some(
            (dx) => terrainAt(site.x + dx, site.y + dy) === (Ocean as any)
          )
        )
      ).to.equal(true);
    });
    expect(worksTheSea('Shu')).to.equal(false);
    ['Wei', 'Hebei'].forEach(
      (name) =>
        expect(
          ports.filter((tile) => nearest(tile).join() === name),
          name
        ).to.not.be.empty
    );
    // The nearest coast to Shu is the Gulf of Tonkin, across the highlands of the south-west.
    expect(
      ports.filter((tile) =>
        scenario.seats[2]!.cities!.some(({ at }) => distance(at, tile) <= 20)
      )
    ).to.be.empty;
  });

  it('opens with a road on three Grassland or Plains tiles beside every city that has three, and every power’s cities joined by road', (): void => {
    const roads = scenario.tileImprovements!,
      road = new Set(roads.map(({ position: { x, y } }) => `${x},${y}`));

    roads.forEach(({ position: { x, y }, improvements }) => {
      expect(improvements).to.eql([Road]);
      expect(terrainAt(x, y), `the road at ${x},${y}`).to.not.equal(Ocean);
    });
    expect(road.size).to.equal(roads.length);
    // Some 35 tiles a power: enough to join five cities, and not a network.
    expect(roads.length).to.be.within(100, 180);

    scenario.seats.forEach(({ civilization, start, cities }) => {
      cities!.forEach(({ name, at }) => {
        const beside = tiles.filter(
          ({ letter, x, y }) =>
            'GP'.includes(letter) &&
            Math.max(Math.abs(x - at.x), Math.abs(y - at.y)) === 1
        );

        expect(
          beside.filter(({ x, y }) => road.has(`${x},${y}`)).length,
          name
        ).to.be.at.least(Math.min(ROADS_PER_CITY, beside.length));
        // No road under a city: founding one lays its own.
        expect(road.has(`${at.x},${at.y}`), name).to.equal(false);
      });

      const byRoad = joinedTo(
        [[start.x, start.y]],
        (x, y) =>
          road.has(`${x},${y}`) ||
          cities!.some(({ at }) => at.x === x && at.y === y)
      );

      cities!.forEach(({ name, at }) =>
        expect(
          byRoad.has(`${at.x},${at.y}`),
          `${civilization.name} to ${name}`
        ).to.equal(true)
      );
    });
  });

  describe('what each power has seen as the game opens', (): void => {
    const regions = scenario.seats.map(({ civilization, cities }) => {
      const region = HOME_REGIONS.get(civilization)!,
        seen = new Set(region.map(({ x, y }) => `${x},${y}`));

      return {
        name: civilization.name,
        cities: cities!.map(({ at }) => at),
        region,
        has: (x: number, y: number): boolean => seen.has(`${x},${y}`),
      };
    });

    it('is its own country and not the whole map: 450 to 600 tiles of 8,400', (): void => {
      expect(WHOLE_MAP_SEEN).to.equal(false);
      expect(HOME_SEEN).to.eql({ city: 8, road: 5.5, fade: 3 });
      expect(regions).to.have.lengthOf(4);
      regions.forEach(({ name, region }) => {
        expect(region.length, name).to.be.within(450, 600);
        // Each tile once, and on the map.
        expect(new Set(region.map(({ x, y }) => `${x},${y}`)).size).to.equal(
          region.length
        );
        region.forEach(({ x, y }) => {
          expect(x).to.be.within(0, map.width - 1);
          expect(y).to.be.within(0, map.height - 1);
        });
      });
    });

    it('takes in everything near a city, and nothing far from every city and road', (): void => {
      regions.forEach(({ name, cities, has }) => {
        for (let y = 0; y < map.height; y++) {
          for (let x = 0; x < map.width; x++) {
            const from = Math.min(
              ...cities.map((city) => Math.hypot(city.x - x, city.y - y))
            );

            if (from <= HOME_SEEN.city - HOME_SEEN.fade) {
              expect(has(x, y), `${name} ${x},${y}`).to.equal(true);
            }
          }
        }
      });
    });

    it('is one piece that joins the power’s cities, with no unseen land closed in by it', function (): void {
      this.timeout(30000);

      regions.forEach(({ name, cities, region, has }) => {
        // From the capital over seen tiles, to every tile of it.
        const reached = new Set<string>([`${cities[0]!.x},${cities[0]!.y}`]),
          queue = [cities[0]!];

        while (queue.length > 0) {
          const { x, y } = queue.pop()!;

          around(x, y).forEach(([nextX, nextY]) => {
            if (has(nextX, nextY) && !reached.has(`${nextX},${nextY}`)) {
              reached.add(`${nextX},${nextY}`);
              queue.push({ x: nextX, y: nextY });
            }
          });
        }

        expect(reached.size, name).to.equal(region.length);
        cities.forEach(({ x, y }) =>
          expect(reached.has(`${x},${y}`), name).to.equal(true)
        );

        // From the map's edge over unseen tiles, to every unseen tile.
        const open = new Set<string>(),
          edge: [number, number][] = [];

        for (let y = 0; y < map.height; y++) {
          for (let x = 0; x < map.width; x++) {
            if (
              (x === 0 ||
                y === 0 ||
                x === map.width - 1 ||
                y === map.height - 1) &&
              !has(x, y)
            ) {
              open.add(`${x},${y}`);
              edge.push([x, y]);
            }
          }
        }

        while (edge.length > 0) {
          const [x, y] = edge.pop()!;

          around(x, y).forEach(([nextX, nextY]) => {
            if (
              nextX >= 0 &&
              nextY >= 0 &&
              nextX < map.width &&
              nextY < map.height &&
              !has(nextX, nextY) &&
              !open.has(`${nextX},${nextY}`)
            ) {
              open.add(`${nextX},${nextY}`);
              edge.push([nextX, nextY]);
            }
          });
        }

        expect(open.size + region.length, name).to.equal(
          map.width * map.height
        );
      });
    });

    it('has a ragged edge: no rectangle, no long straight side, and no ring round a city', (): void => {
      regions.forEach(({ name, cities, region, has }) => {
        const xs = region.map(({ x }) => x),
          ys = region.map(({ y }) => y),
          [left, right, top, bottom] = [
            Math.min(...xs),
            Math.max(...xs),
            Math.min(...ys),
            Math.max(...ys),
          ],
          // Where each row starts and ends.
          starts: number[] = [],
          ends: number[] = [];

        for (let y = top; y <= bottom; y++) {
          const row = region.filter((tile) => tile.y === y).map(({ x }) => x);

          starts.push(Math.min(...row));
          ends.push(Math.max(...row));
        }

        // It fills well under its bounding box.
        expect(
          region.length / ((right - left + 1) * (bottom - top + 1)),
          name
        ).to.be.below(0.75);
        // No side runs straight for long: at most six rows start, or end, in the same column running.
        [starts, ends].forEach((side) => {
          let run = 1,
            longest = 1;

          side.forEach((at, index) => {
            // The map's own edge is straight, and what is seen may run along it.
            run =
              index > 0 &&
              side[index - 1] === at &&
              at !== 0 &&
              at !== map.width - 1
                ? run + 1
                : 1;
            longest = Math.max(longest, run);
          });

          expect(longest, name).to.be.at.most(6);
          expect(new Set(side).size, name).to.be.at.least(5);
        });

        // Tiles as far from a city as each other aren't all seen or all unseen out at the edge: the edge wavers.
        const ring = (radius: number): boolean[] => {
          const tiles: boolean[] = [];

          for (let y = 0; y < map.height; y++) {
            for (let x = 0; x < map.width; x++) {
              const from = Math.min(
                ...cities.map((city) => Math.hypot(city.x - x, city.y - y))
              );

              if (from > radius - 0.5 && from <= radius + 0.5) {
                tiles.push(has(x, y));
              }
            }
          }

          return tiles;
        };

        expect(ring(HOME_SEEN.city - 1), name)
          .to.include(true)
          .and.to.include(false);
      });
    });

    it('is the same every time it is worked out, and by nothing random', (): void => {
      const random = Math.random;

      Math.random = (): number => {
        throw new Error('Math.random was asked');
      };

      try {
        regions.forEach(({ name, cities, region }) => {
          const again = homeRegion(cities);

          expect(again, name).to.eql(homeRegion(cities));
          // With its roads it is what the scenario has, and without them it is less.
          expect(again.length, name).to.be.at.most(region.length);
        });
      } finally {
        Math.random = random;
      }

      // Pinned: a change to the shape is one someone meant.
      expect(regions.map(({ region }) => region.length)).to.eql([
        493, 577, 569, 477,
      ]);
    });

    it('shows Wei and Hebei, who open at war, each other’s nearest city', (): void => {
      const [wei, hebei] = regions,
        chenliu = sites.Chenliu,
        ye = sites.Ye;

      expect(wei!.has(ye.x, ye.y)).to.equal(true);
      expect(hebei!.has(chenliu.x, chenliu.y)).to.equal(true);
    });
  });

  it('puts every capital within reach of at least four tiles of river or sea, where trade comes from, and every other city of two', (): void => {
    cities.forEach(({ name, at, capital }) =>
      expect(
        around(at.x, at.y).filter(([x, y]) =>
          ([River, Ocean] as unknown[]).includes(terrainAt(x, y))
        ).length,
        name
      ).to.be.at.least(capital ? 4 : 2)
    );
  });

  it('keeps the cities at least three tiles apart, and no nearer than two to an edge', (): void => {
    cities.forEach(({ name, at }, index) => {
      expect(at.x, name).to.be.within(2, map.width - 3);
      expect(at.y, name).to.be.within(2, map.height - 3);

      cities
        .slice(index + 1)
        .forEach((other) =>
          expect(
            Math.max(Math.abs(at.x - other.at.x), Math.abs(at.y - other.at.y)),
            `${name} and ${other.name}`
          ).to.be.at.least(3)
        );
    });
  });
});

describe('three-kingdoms: the civilizations', (): void => {
  it('are the four seated, each with a leader and at least 60 city names, enough for a whole game, its capital first', (): void => {
    expect(roster.map(({ civilization }) => civilization)).to.have.members(
      scenario.seats.map(({ civilization }) => civilization)
    );

    roster.forEach(({ civilization, leaders, cityNames }) => {
      const seat = scenario.seats.find(
        (candidate) => candidate.civilization === civilization
      )!;

      expect(
        leaders.map(([LeaderType]) => LeaderType),
        civilization.name
      ).to.eql(seat.leaders);
      // In my games a power founded up to 27 cities, and opens with five.
      expect(cityNames.length, civilization.name).to.be.at.least(60);
      expect(cityNames[0], civilization.name).to.equal(seat.cities![0]!.name);
      // The cities it opens with are its own names, so they are taken out of its pool as they are founded.
      seat.cities!.forEach(({ name }) =>
        expect(cityNames, civilization.name).to.include(name)
      );
    });
  });

  it('name no battlefield and none of the commanderies their cities were the seats of', (): void => {
    const names = roster.flatMap(({ cityNames }) => cityNames);

    [
      'Guandu',
      'Hanzhong',
      'Runan',
      'Yingchuan',
      'Julu',
      'Zhongshan',
      'Shangdang',
      'Beihai',
      'Changshan',
      'Hejian',
      'Kuaiji',
      'Wujun',
      'Lujiang',
      'Changsha',
      'Jiangxia',
      'Danyang',
      'Yuzhang',
      'Guiyang',
      'Lingling',
      'Nanhai',
      'Jianning',
      'Wudu',
      'Hanjia',
    ].forEach((name) => expect(names).to.not.include(name));
  });

  it('share no city name', (): void => {
    const names = roster.flatMap(({ cityNames }) =>
      cityNames.map((name) => name.toLowerCase())
    );

    expect(new Set(names).size).to.equal(names.length);
  });

  it('have fills at least 20 apart (CIEDE2000) from each other and from the barbarians’, so nobody is put in other colours', (): void => {
    // base-civilization-barbarian's fill.
    const BARBARIANS = '#8C8C8C',
      fills: [string, string][] = [
        ...roster.map(({ civilization, attributes }): [string, string] => [
          civilization.name,
          attributes.colors[0],
        ]),
        ['the barbarians', BARBARIANS],
      ];

    expect(deltaE('#000000', '#FFFFFF')).to.be.closeTo(100, 0.01);
    expect(deltaE('#2B4C9B', '#2B4C9B')).to.equal(0);

    fills.forEach(([name, fill], index) =>
      fills
        .slice(index + 1)
        .forEach(([otherName, otherFill]) =>
          expect(
            deltaE(fill, otherFill),
            `${name} and ${otherName}`
          ).to.be.at.least(20)
        )
    );
  });
});
