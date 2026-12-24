import {
  FIRST_YEAR,
  LAST_YEAR,
  ROADS_PER_CITY,
  WHOLE_MAP_SEEN,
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
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import River from '@civ-clone/base-terrain-river/River';
import Terrain from '@civ-clone/core-terrain/Terrain';
import { UNITS } from '../registerContent';
import deltaE from './lib/deltaE';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { expect } from 'chai';
import map from '../map';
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
      readFileSync(resolve(__dirname, '../package.json'), 'utf8')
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

  it('opens each seat with its capital at size 3 with a Palace, a second city, units, gold and three advances', (): void => {
    scenario.seats.forEach(
      ({ civilization, start, cities = [], units = [], advances, gold }) => {
        const [capital, second] = cities;

        expect(cities, civilization.name).to.have.lengthOf(2);
        expect(capital!.capital, civilization.name).to.equal(true);
        expect(capital!.at, civilization.name).to.eql(start);
        expect(capital!.size, civilization.name).to.equal(3);
        expect(capital!.improvements, civilization.name).to.eql([Palace]);
        expect(second!.capital, civilization.name).to.not.equal(true);
        expect(
          units.reduce((sum, { count = 1 }) => sum + count, 0),
          civilization.name
        ).to.equal(5);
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
      'Wei-Hebei: war',
      'Wei-Shu: peace',
      'Wei-Wu: peace',
      'Hebei-Shu: peace',
      'Hebei-Wu: peace',
      'Shu-Wu: peace',
    ]);
  });

  it('counts a year a turn from 200, and ends with 280', (): void => {
    expect([FIRST_YEAR, LAST_YEAR]).to.eql([200, 280]);
    expect(scenario.calendar).to.eql({
      firstYear: 200,
      yearsPerTurn: 1,
      lastYear: 280,
    });
    expect(yearOf(scenario.calendar!, 1)).to.equal(200);
    expect(yearOf(scenario.calendar!, 81)).to.equal(280);
  });
});

describe('three-kingdoms: the placeholder map', (): void => {
  it('is 40 by 30 square tiles with an edge on every side', (): void => {
    expect(checkMap(map)).to.eql([]);
    expect([map.topologyId, map.width, map.height]).to.eql(['square', 40, 30]);
    expect(map.wrap).to.eql({ x: false, y: false });
    expect(rows).to.have.lengthOf(30);
    rows.forEach((row, y) => expect(row, `row ${y}`).to.have.lengthOf(40));
  });

  it('has the sea down its east side and none on its west, and both rivers reaching the sea', (): void => {
    rows.forEach((row, y) => {
      expect(terrainAt(39, y), `row ${y}`).to.equal(Ocean);
      expect(terrainAt(0, y), `row ${y}`).to.not.equal(Ocean);
      expect(row.indexOf('O'), `row ${y}`).to.be.greaterThan(20);
      // The sea is one sea: once a row reaches it, the rest of the row is sea.
      expect(row.slice(row.indexOf('O')), `row ${y}`).to.match(/^O+$/);
    });

    // The Yellow River's mouth and the Yangtze's: river, then sea.
    expect(rows[7]).to.match(/RO+$/);
    expect(rows[19]).to.match(/RO+$/);
    expect(Object.values(map.legend)).to.include(River);
  });

  it('puts every city on grassland or plains, with at least 15 land tiles to work, most of them open', (): void => {
    cities.forEach(({ name, at }) => {
      const land = around(at.x, at.y)
          .map(([x, y]) => terrainAt(x, y))
          .filter((terrain) => terrain !== undefined && terrain !== Ocean),
        open = land.filter((terrain) =>
          ([Grassland, Plains, River] as unknown[]).includes(terrain)
        );

      expect([Grassland, Plains], name).to.include(terrainAt(at.x, at.y));
      expect(land.length, name).to.be.at.least(15);
      expect(open.length, name).to.be.at.least(11);
    });
  });

  it('gives every power room: at least 70 tiles of open land within six of its capital, the least no less than 40% of the most', (): void => {
    const room = scenario.seats.map(
      ({ start }) =>
        rows.flatMap((row, y) =>
          [...row].filter(
            (letter, x) =>
              'GPR'.includes(letter) &&
              Math.max(Math.abs(x - start.x), Math.abs(y - start.y)) <= 6
          )
        ).length
    );

    room.forEach((tiles, index) =>
      expect(tiles, scenario.seats[index]!.civilization.name).to.be.at.least(70)
    );
    expect(Math.min(...room) / Math.max(...room)).to.be.at.least(0.4);
  });

  it('has a place for a port that is Wei’s to take: on the coast, clear of every city, and nearest a city of Wei’s', (): void => {
    // Only Wu's cities open on the coast, and Hebei's Nanpi. Shu has none and no way to one: it has no navy. Wei's
    //  coast is the bay between the rivers.
    const distance = (
        one: { x: number; y: number },
        other: { x: number; y: number }
      ): number =>
        Math.max(Math.abs(one.x - other.x), Math.abs(one.y - other.y)),
      ports = rows.flatMap((row, y) =>
        [...row]
          .map((letter, x) => ({ letter, x, y }))
          .filter(
            ({ letter, x, y }) =>
              'GP'.includes(letter) &&
              around(x, y).some(
                ([nearX, nearY]) =>
                  distance({ x, y }, { x: nearX, y: nearY }) === 1 &&
                  terrainAt(nearX, nearY) === Ocean
              ) &&
              // A computer player founds no city within four tiles of another.
              cities.every(({ at }) => distance(at, { x, y }) > 4)
          )
      ),
      nearest = (tile: { x: number; y: number }): string[] => {
        const least = Math.min(...cities.map(({ at }) => distance(at, tile)));

        return cities
          .filter(({ at }) => distance(at, tile) === least)
          .map(({ civilization }) => civilization.name);
      };

    expect(ports.filter((tile) => nearest(tile).join() === 'Wei')).to.not.be
      .empty;
    expect(
      scenario.seats
        .find(({ civilization }) => civilization.name === 'Shu')!
        .cities!.some(({ at }) =>
          around(at.x, at.y).some(([x, y]) => terrainAt(x, y) === Ocean)
        )
    ).to.equal(false);
  });

  it('opens with a road on three Grassland or Plains tiles beside every city, and between two cities that are near', (): void => {
    const roads = scenario.tileImprovements!;

    roads.forEach(({ improvements }) => expect(improvements).to.eql([Road]));
    expect(
      new Set(roads.map(({ position: { x, y } }) => `${x},${y}`)).size
    ).to.equal(roads.length);

    scenario.seats.forEach(({ cities }) =>
      cities!.forEach(({ name, at }) =>
        expect(
          roads.filter(
            ({ position: { x, y } }) =>
              Math.max(Math.abs(x - at.x), Math.abs(y - at.y)) === 1 &&
              ([Grassland, Plains] as unknown[]).includes(terrainAt(x, y))
          ).length,
          name
        ).to.be.at.least(ROADS_PER_CITY)
      )
    );

    // Shu's two cities are three tiles apart: every tile between them has a road.
    const [chengdu, nanzheng] = scenario.seats[2]!.cities!;

    expect(
      roads.some(
        ({ position: { x, y } }) =>
          x > chengdu!.at.x && x < nanzheng!.at.x && y < chengdu!.at.y
      )
    ).to.equal(true);
    expect(WHOLE_MAP_SEEN).to.equal(true);
  });

  it('puts every capital within reach of at least two tiles of river or sea, where trade comes from', (): void => {
    scenario.seats.forEach(({ civilization, start }) =>
      expect(
        around(start.x, start.y).filter(([x, y]) =>
          ([River, Ocean] as unknown[]).includes(terrainAt(x, y))
        ).length,
        civilization.name
      ).to.be.at.least(2)
    );
  });

  it('keeps the cities at least three tiles apart, and no nearer than two to an edge', (): void => {
    cities.forEach(({ name, at }, index) => {
      expect(at.x, name).to.be.within(2, 37);
      expect(at.y, name).to.be.within(2, 27);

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
  it('are the four seated, each with a leader and at least 12 city names, its capital first', (): void => {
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
      expect(cityNames.length, civilization.name).to.be.at.least(12);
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
