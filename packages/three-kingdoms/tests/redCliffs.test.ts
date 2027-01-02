import {
  BRIDGE,
  CAMP,
  FACING_WULIN,
  FANKOU,
  HANJIN,
  HORSEMEN,
  JIANGLING_ROADS,
  MOORINGS,
  ROAD,
  SHIPS_ON_A_TILE,
  SOUTHERN_COMMANDERIES,
  SOUTH_BANK,
} from '../redCliffs/places';
import {
  ARMY_CAMPS,
  ARMY_CROSSES,
  DAYS_PER_TURN,
  FLEET_SAILS,
  PEOPLE,
  PEOPLE_TO_SAVE,
  SHIPS,
  SHIPS_TO_BURN,
  scenario,
} from '../redCliffs/scenario';
import { CHINA, register } from '../register';
import {
  NORTH_WEST,
  SOUTH_EAST,
  SPELLS,
  turnsToSouthEast,
  windOn,
} from '../redCliffs/wind';
import { LANDMARKS, LANDMARK_KINDS } from '../landmarks';
import { Refugees, TowerShip } from '../Units';
import { execFileSync } from 'child_process';
import { expect } from 'chai';
import Game from '@civ-clone/core-game/Game';
import { OFFICERS } from '../redCliffs/officers';
import { Position } from '@civ-clone/core-scenario';
import { RED_CLIFFS } from '../redCliffs/setting';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { settingOf } from '../index';

const { map } = scenario,
  rows = map.terrain
    .trim()
    .split('\n')
    .map((row) => row.trim()),
  isWater = ({ x, y }: Position): boolean => rows[y]![x] === 'O',
  apart = (a: Position, b: Position): number =>
    Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)),
  tool = (...args: string[]): string =>
    execFileSync(
      process.execPath,
      [
        resolve(__dirname, '../../../tools/make-map.js'),
        '--of',
        'jing',
        '--stdout',
        ...args,
      ],
      { encoding: 'utf8' }
    );

describe('red-cliffs: the map', function (): void {
  this.timeout(30000);

  it('is what tools/make-map.js makes of tools/jing.js, and so are its landmarks', (): void => {
    expect(tool()).to.equal(
      readFileSync(resolve(__dirname, '../redCliffs/map.ts'), 'utf8')
    );
    expect(tool('landmarks')).to.equal(
      readFileSync(resolve(__dirname, '../redCliffs/landmarkData.ts'), 'utf8')
    );
  });

  it('is 60 by 66, ends at its edges, and has ships on water and soldiers on land', (): void => {
    expect([map.width, map.height]).to.eql([60, 66]);
    expect(map.wrap).to.eql({ x: false, y: false });
    [
      ...HANJIN,
      ...JIANGLING_ROADS,
      ...MOORINGS,
      ...FACING_WULIN,
      ...FANKOU,
    ].forEach((place) =>
      expect(isWater(place), `${place.x},${place.y}`).to.equal(true)
    );
    [BRIDGE, HORSEMEN, ...ROAD, ...CAMP, ...SOUTH_BANK].forEach((place) =>
      expect(isWater(place), `${place.x},${place.y}`).to.equal(false)
    );
  });

  it('names its landmarks with kinds the page knows', (): void => {
    const { landmarks } = RED_CLIFFS.landmarks,
      ids = landmarks.map(({ id }) => id);

    expect(ids).to.have.length.above(12);
    expect(new Set(ids).size).to.equal(ids.length);
    landmarks.forEach(({ id, kind }) =>
      expect(LANDMARK_KINDS, id).to.include(kind)
    );
    // A river is the same river on both maps.
    expect(
      ids.filter((id) => LANDMARKS.some((one) => one.id === id))
    ).to.have.length.above(7);
  });
});

describe('red-cliffs: the description', (): void => {
  it('is declared to the host as it is, and as a chapter of the campaign', (): void => {
    const read = (name: string) =>
        JSON.parse(
          readFileSync(
            resolve(__dirname, '../..', name, 'package.json'),
            'utf8'
          )
        )['civ-clone'],
      { set } = read('setting-red-cliffs'),
      { campaign } = read('three-kingdoms');

    expect(set.id).to.equal(scenario.id);
    expect(set.scenario).to.eql({
      listed: false,
      seats: scenario.seats.map(({ civilization, leaders, choosable }) => ({
        civilization: civilization.name,
        leader: leaders[0]!.name,
        choosable: choosable === true,
      })),
      topologyId: map.topologyId,
    });
    expect(campaign.chapters).to.eql([
      { id: 'red-cliffs', set: scenario.id, seat: 'Shu' },
    ]);
  });

  it('is one of the settings of the library, which registers one a game', (): void => {
    expect(settingOf(scenario.id)).to.equal(RED_CLIFFS);
    expect(settingOf('three-kingdoms')).to.equal(CHINA);
    expect((): unknown => settingOf('no-such-setting')).to.throw(
      /no-such-setting/
    );
    expect((): unknown => register(new Game(), RED_CLIFFS)).to.throw();
  });

  it('has the people on the road, near enough to the ships and with the horsemen near enough to them', (): void => {
    const [shu, wei] = scenario.seats,
      people = shu!.units!.filter(({ type }) => type === (Refugees as any)),
      ships = shu!.units!.filter(({ type }) => type === (TowerShip as any));

    expect(people.reduce((sum, { count = 1 }) => sum + count, 0)).to.equal(
      PEOPLE
    );
    expect(PEOPLE_TO_SAVE).to.be.below(PEOPLE);
    ROAD.forEach((place) => {
      expect(
        Math.min(...HANJIN.map((ship) => apart(place, ship)))
      ).to.be.at.most(4);
      expect(apart(place, HORSEMEN)).to.be.within(4, 9);
    });
    // Three to a ship, and not all in one.
    expect(ships.filter(({ at }) => HANJIN.includes(at)).length).to.be.at.least(
      2
    );
    expect(wei!.units!.some(({ at }) => at === HORSEMEN)).to.equal(true);
  });

  it('has as many ships come as there is room for at Wulin, before the army, before the wind, before the crossing', (): void => {
    expect(MOORINGS.length * SHIPS_ON_A_TILE).to.equal(SHIPS);
    expect(SHIPS_TO_BURN).to.be.below(SHIPS);
    expect(FLEET_SAILS).to.be.below(ARMY_CAMPS);
    expect(ARMY_CAMPS).to.be.below(SPELLS[0]![0]);
    expect(SPELLS[1]![1]).to.be.below(ARMY_CROSSES);
    // Each lies next to another: chained.
    MOORINGS.forEach((place) =>
      expect(
        MOORINGS.some((other) => other !== place && apart(place, other) === 1)
      ).to.equal(true)
    );
    expect(DAYS_PER_TURN).to.equal(5);
  });

  it('has the south to win in Cao Cao’s hands', (): void => {
    SOUTHERN_COMMANDERIES.forEach((place) =>
      expect(
        scenario.seats[1]!.cities!.some(
          ({ at }) => at.x === place.x && at.y === place.y
        )
      ).to.equal(true)
    );
  });

  it('puts every officer where somebody is for them to lead, or in a town', (): void => {
    const ids = OFFICERS.flatMap(([, officers]) =>
      officers.map(({ id }: any) => id)
    );

    expect(new Set(ids).size).to.equal(ids.length);
    ['liu-bei', 'cao-cao', 'sun-quan'].forEach((id) =>
      expect(ids).to.not.include(id)
    );
    ['zhuge-liang', 'guan-yu', 'zhang-fei', 'zhao-yun', 'zhou-yu'].forEach(
      (id) => expect(ids, id).to.include(id)
    );
  });
});

describe('red-cliffs: the wind', (): void => {
  it('is from the north-west all winter but for three spells from the south-east', (): void => {
    const turns = Array.from({ length: 74 }, (_, index) => index + 1);

    expect(
      turns.filter((turn) => windOn(turn) === SOUTH_EAST)
    ).to.have.lengthOf(
      SPELLS.reduce((sum, [first, last]) => sum + last - first + 1, 0)
    );
    expect(windOn(1)).to.equal(NORTH_WEST);
    SPELLS.forEach(([first, last]) => {
      expect(windOn(first - 1)).to.equal(NORTH_WEST);
      expect(windOn(first)).to.equal(SOUTH_EAST);
      expect(windOn(last)).to.equal(SOUTH_EAST);
      expect(windOn(last + 1)).to.equal(NORTH_WEST);
    });
  });

  it('can be told of ahead', (): void => {
    const [[first, last], [second]] = SPELLS as any;

    expect(turnsToSouthEast(first - 3)).to.equal(3);
    expect(turnsToSouthEast(first)).to.equal(null);
    expect(turnsToSouthEast(last + 1)).to.equal(second - last - 1);
    expect(turnsToSouthEast(70)).to.equal(null);
  });
});
