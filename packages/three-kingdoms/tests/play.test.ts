import { ADVANCES, CIV1_IMPROVEMENTS_KEPT } from '../registerContent';
import { FIRST_YEAR, LAST_YEAR, scenario } from '../scenario';
import { LAST_YEAR_REASON, REFUSED_REASON } from '@civ-clone/core-scenario';
import { execFileSync } from 'child_process';
import { expect } from 'chai';
import { join } from 'path';
import { mkdtempSync } from 'fs';
import roster from '../roster';
import { tmpdir } from 'os';

// The scenario played on Civilization's real rules by four computer players, with no renderer (`lib/play.ts`): 45
//  turns and a save, then that save loaded in a fresh process and played to the last year. Each game is a process of
//  its own, as plugins can't be unloaded.

const SAVE_AFTER = 45,
  LAST_TURN = LAST_YEAR - FIRST_YEAR + 1,
  OWN_UNITS = ['Crossbowman', 'Halberdier', 'Lancer', 'Migrants', 'TowerShip'],
  OWN_IMPROVEMENTS = ['AncestralShrine', 'BeaconTower'],
  // base-diplomacy's `TreatyLevel`.
  WAR = 0,
  PEACE = 3,
  play = (
    seed: number,
    mode: 'play' | 'load',
    file: string,
    turns: number,
    env: { [name: string]: string } = {}
  ) => {
    const printed = execFileSync(
      process.execPath,
      [
        '-r',
        'ts-node/register/transpile-only',
        join(__dirname, 'lib', 'play.ts'),
        mode,
        file,
        String(turns),
      ],
      {
        encoding: 'utf8',
        env: { ...process.env, THREE_KINGDOMS_SEED: String(seed), ...env },
        maxBuffer: 64 * 1024 * 1024,
      }
    );

    return JSON.parse(printed.trim().split('\n').pop()!);
  },
  // A computer player's unit beside an edge asks for the tile beyond it, which the engine refuses and logs: known, and
  //  tracked in civ-clone/web-renderer#2354. Anything else thrown, warned of or logged as an error fails.
  unexpected = (problems: { kind: string; message: string; stack: string }[]) =>
    problems.filter(
      ({ kind, message, stack }) =>
        !(
          kind === 'console.error' &&
          /^World#get\(-?\d+, -?\d+\): there is no tile there/.test(message) &&
          /simple-ai-client/.test(stack)
        )
    );

[1, 2].forEach((seed): void => {
  describe(`three-kingdoms: a game on Civilization's rules (seed ${seed})`, function (): void {
    this.timeout(600000);

    const file = join(
      mkdtempSync(join(tmpdir(), 'three-kingdoms-')),
      'save.json'
    );

    let played: any, loaded: any;

    before((): void => {
      played = play(seed, 'play', file, SAVE_AFTER);
      loaded = play(seed, 'load', file, LAST_TURN);
    });

    it('loads every plugin of the set, and leaves only the scenario’s content in the game', (): void => {
      expect(played.loadFailures).to.eql([]);
      expect(played.plugins).to.be.greaterThan(150);
      expect(played.registries.civilizations).to.eql([
        'Hebei',
        'Shu',
        'Wei',
        'Wu',
      ]);
      expect(played.registries.advances).to.eql(
        ADVANCES.map((Advance) => Advance.name).sort()
      );
      expect(played.registries.buildItems).to.eql(
        [
          ...OWN_UNITS,
          ...OWN_IMPROVEMENTS,
          ...CIV1_IMPROVEMENTS_KEPT.map((Improvement) => Improvement.name),
        ].sort()
      );
    });

    it('makes the world from the map, with its edges and no huts, whatever size was asked for', (): void => {
      expect(played.opening.world).to.eql({
        generatorId: 'three-kingdoms-test-map',
        width: 40,
        height: 30,
        wraps: [false, false],
        // A corner, the corner across from it, a west tile, a north tile and an inland one.
        neighbours: [3, 3, 5, 5, 8],
      });
      expect(played.opening.goodyHuts).to.equal(0);
    });

    it('places the opening as described, in 190', (): void => {
      expect([played.opening.turn, played.opening.year]).to.eql([1, 190]);
      expect(played.opening.players).to.have.lengthOf(4);

      scenario.seats.forEach((seat, index): void => {
        const player = played.opening.players[index],
          who = seat.civilization.name;

        expect(player.civilization).to.equal(who);
        expect(player.leader, who).to.equal(seat.leaders[0]!.name);
        expect(player.government, who).to.equal('Despotism');
        expect(player.advances, who).to.eql(
          seat.advances!.map((Advance) => Advance.name).sort()
        );
        // What it was given, and at most a first turn's taxes.
        expect(player.gold, who).to.be.within(150, 160);
        expect(player.cities, who).to.eql(
          seat
            .cities!.map(({ name, at, size = 1, improvements = [] }) => ({
              name,
              at: [at.x, at.y],
              size,
              improvements: improvements.map((Improvement) => Improvement.name),
            }))
            .sort((a, b) => (a.name < b.name ? -1 : 1))
        );
        expect(player.units, who).to.eql(
          seat
            .units!.flatMap(({ type, at, count = 1 }) =>
              Array.from(
                { length: count },
                () => `${type.name}@${at.x},${at.y}`
              )
            )
            .sort()
        );
      });

      expect(played.opening.relations).to.eql([
        ['Wei', 'Hebei', WAR],
        ['Wei', 'Shu', PEACE],
        ['Wei', 'Wu', PEACE],
        ['Hebei', 'Shu', PEACE],
        ['Hebei', 'Wu', PEACE],
        ['Shu', 'Wu', PEACE],
      ]);
    });

    it(`plays ${SAVE_AFTER} turns with nothing going wrong, and nothing of Civilization's entering play`, (): void => {
      expect(played.timedOut).to.equal(undefined);
      expect(unexpected(played.problems)).to.eql([]);
      expect(played.turnsPlayed).to.equal(SAVE_AFTER);
      expect([played.last.turn, played.last.year]).to.eql([
        SAVE_AFTER + 1,
        FIRST_YEAR + SAVE_AFTER,
      ]);
      expect(played.over).to.eql([]);
      expect(played.strangers).to.eql([]);
      expect(played.last.goodyHuts).to.equal(0);
      expect(
        played.last.players.filter(({ barbarian }: any) => barbarian)
      ).to.eql([]);
      Object.keys(played.builtKinds).forEach((kind) =>
        expect([
          ...OWN_UNITS,
          ...OWN_IMPROVEMENTS,
          ...CIV1_IMPROVEMENTS_KEPT.map((Improvement) => Improvement.name),
        ]).to.include(kind)
      );
    });

    it('has the computer players build Migrants and found cities with them, and build the scenario’s buildings', (): void => {
      expect(played.builtKinds.Migrants ?? 0).to.be.at.least(2);
      expect(played.founded.length).to.be.at.least(2);
      expect(
        (played.builtKinds.BeaconTower ?? 0) +
          (played.builtKinds.AncestralShrine ?? 0)
      ).to.be.at.least(1);
      // New cities take names from their own civilization's list.
      played.founded.forEach((founded: string): void => {
        const [who, name] = founded.split(': ');

        expect(
          roster.find(({ civilization }) => civilization.name === who)
            ?.cityNames,
          founded
        ).to.include(name);
      });
    });

    it('saves, and loads in a fresh process as the game it was', (): void => {
      expect(played.saved.bytes).to.be.greaterThan(1000);
      expect(loaded.loadFailures).to.eql([]);
      expect(
        loaded.sameAsSaved,
        JSON.stringify(loaded.savedWas ?? null)
      ).to.equal(true);
    });

    it(`plays on from the save to ${LAST_YEAR}, where the game ends with no winner`, (): void => {
      expect(loaded.timedOut).to.equal(undefined);
      expect(unexpected(loaded.problems)).to.eql([]);
      expect(loaded.strangers).to.eql([]);
      expect(loaded.over).to.have.lengthOf(1);
      expect(loaded.over[0].reason).to.equal(LAST_YEAR_REASON);
      expect(loaded.over[0].year).to.equal(LAST_YEAR);
      expect(loaded.over[0].winner).to.equal(null);
    });
  });
});

describe('three-kingdoms: a game with a seat nobody was given', function (): void {
  this.timeout(600000);

  let played: any;

  before((): void => {
    played = play(
      1,
      'play',
      join(mkdtempSync(join(tmpdir(), 'three-kingdoms-')), 'save.json'),
      3,
      { THREE_KINGDOMS_SEATS: '3' }
    );
  });

  it('is ended before its first turn as refused, with nothing placed and the reason logged', (): void => {
    expect(played.over).to.have.lengthOf(1);
    expect(played.over[0].reason).to.equal(REFUSED_REASON);
    expect(played.over[0].turn).to.equal(0);
    expect(played.over[0].winner).to.equal(null);
    expect(played.problems).to.have.lengthOf(1);
    expect(played.problems[0].kind).to.equal('console.error');
    expect(played.problems[0].message).to.match(
      /Wu has a seat, and no player has that civilization/
    );
    played.last.players.forEach(({ civilization, cities, units }: any) =>
      expect([cities, units], civilization).to.eql([[], []])
    );
  });
});
