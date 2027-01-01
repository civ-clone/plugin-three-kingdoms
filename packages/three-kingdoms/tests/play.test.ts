import {
  ADVANCES,
  CIV1_IMPROVEMENTS_KEPT,
  IMPROVEMENTS,
  RESEARCH_RATE_MULTIPLIER,
  TOWER_SHIP_CAPACITY,
  UNITS,
} from '../registerContent';
import { LANDMARKS } from '../landmarks';
import { OFFICERS } from '../officerRoster';
import { SWITCHED_OFF } from '../registerGlue';
import { SHU_STEPS, WEI_STEPS, WU_STEPS } from '../objectives';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import {
  FIRST_YEAR,
  HOME_REGIONS,
  LAST_YEAR,
  TURNS_PER_YEAR,
  scenario,
} from '../scenario';
import { LAST_YEAR_REASON, REFUSED_REASON } from '@civ-clone/core-scenario';
import { execFileSync } from 'child_process';
import { expect } from 'chai';
import { join } from 'path';
import { mkdtempSync } from 'fs';
import roster from '../roster';
import { tmpdir } from 'os';

// The scenario played on Civilization's real rules by four computer players, with no renderer (`lib/play.ts`): 41
//  turns and a save, then that save loaded in a fresh process and played to the last year. Each game is a process of
//  its own, as plugins can't be unloaded.

// An odd number of turns, so that the save is made in the second half of a year: 220.5.
const SAVE_AFTER = 41,
  // What `lib/play.ts` gives a game before it reports it as stalled. A whole game takes a minute or two.
  PROCESS_TIMEOUT = 300000,
  LAST_TURN = (LAST_YEAR - FIRST_YEAR) * TURNS_PER_YEAR + 1,
  TILES = scenario.map.width * scenario.map.height,
  // How many tiles each seat opens having seen: its own country, which is further than its cities and units see.
  HOME = scenario.seats.map(
    ({ civilization }) => HOME_REGIONS.get(civilization)!.length
  ),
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
        // A game that stops moving reports itself after five minutes (`THREE_KINGDOMS_TIMEOUT`), and a test fails on
        //  its `timedOut`. One that can't even do that is stopped here.
        timeout: PROCESS_TIMEOUT + 30000,
      }
    );

    return JSON.parse(printed.trim().split('\n').pop()!);
  },
  migrantsLeft = (game: any): number =>
    game.last.players.reduce(
      (sum: number, { units }: any) =>
        sum +
        units.filter((unit: string) => unit.startsWith('Migrants@')).length,
      0
    ),
  citiesHeld = (game: any): number =>
    game.last.players.reduce(
      (sum: number, { cities }: any) => sum + cities.length,
      0
    ),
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
    // Two processes a seed, each stopped before this: CI gives the whole job 20 minutes.
    this.timeout(2 * PROCESS_TIMEOUT + 90000);

    const file = join(
      mkdtempSync(join(tmpdir(), 'three-kingdoms-')),
      'save.json'
    );

    let played: any, loaded: any;

    before((): void => {
      played = play(seed, 'play', file, SAVE_AFTER);
      loaded = play(seed, 'load', file, LAST_TURN);
    });

    it('opens with everyone’s officers in their posts and the Emperor in Xuchang, and plays on with them', (): void => {
      const { officers, emperor } = played.opening.mechanics,
        { officers: after, depots } = loaded.last.mechanics;

      expect(
        ['Wei', 'Hebei', 'Shu', 'Wu'].map(
          (civilization) =>
            officers.filter(([, lord]: string[]) => lord === civilization)
              .length
        )
      ).to.eql(
        ['Wei', 'Hebei', 'Shu', 'Wu'].map(
          (civilization) =>
            OFFICERS.find(
              ([CivilizationType]) => CivilizationType.name === civilization
            )![1].length
        )
      );
      expect(
        officers.every(([, , , state]: string[]) => state === 'posted')
      ).to.equal(true);
      expect(emperor).to.eql([['emperor', 'Xuchang', 'Wei']]);
      expect(after).to.not.be.empty;
      expect(depots).to.not.be.empty;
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
        ADVANCES.map((Advance) => typeNameOf(Advance)).sort()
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
        generatorId: 'three-kingdoms-china-2',
        width: 100,
        height: 84,
        wraps: [false, false],
        // A corner, the corner across from it, a west tile, a north tile and an inland one.
        neighbours: [3, 3, 5, 5, 8],
      });
      expect(played.opening.goodyHuts).to.equal(0);
    });

    it('places the opening as described, in 200', (): void => {
      expect([played.opening.turn, played.opening.year]).to.eql([1, 200]);
      expect(played.opening.players).to.have.lengthOf(4);

      scenario.seats.forEach((seat, index): void => {
        const player = played.opening.players[index],
          who = seat.civilization.name;

        expect(player.civilization).to.equal(who);
        expect(player.leader, who).to.equal(seat.leaders[0]!.name);
        expect(player.government, who).to.equal('Despotism');
        expect(player.advances, who).to.eql(
          seat.advances!.map((Advance) => typeNameOf(Advance)).sort()
        );
        // What it was given, and at most a first turn's taxes: more where there are governors and the Emperor's court.
        expect(player.gold, who).to.be.within(150, 165);
        expect(
          player.cities.map(({ trade, research, ...city }: any) => city),
          who
        ).to.eql(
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

    it('sets the computer no storyline, Wei included, and pays it nothing for one', (): void => {
      [played.opening, played.last, loaded.loaded, loaded.last].forEach(
        (snapshot) => {
          snapshot.players.forEach(({ civilization, objectives }: any) =>
            expect(objectives, civilization).to.eql([])
          );
          expect(snapshot.objectiveRecords).to.eql([]);
        }
      );
    });

    it(`plays ${SAVE_AFTER} turns with nothing going wrong, and nothing of Civilization's entering play`, (): void => {
      expect(played.timedOut).to.equal(undefined);
      expect(unexpected(played.problems)).to.eql([]);
      expect(played.turnsPlayed).to.equal(SAVE_AFTER);
      expect([played.last.turn, played.last.year]).to.eql([
        SAVE_AFTER + 1,
        FIRST_YEAR + SAVE_AFTER / TURNS_PER_YEAR,
      ]);
      // Every other turn is the second half of a year.
      expect(played.last.year % 1).to.equal(0.5);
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

    it('has every computer player found a sixth city within 20 turns and at least eight by the save, each named from its own list, then and after the reload', (): void => {
      expect(played.founded.length).to.be.at.least(16);
      // Every power opens with five cities: in my games each had eleven to thirteen by turn 40.
      expect(Math.min(...played.citiesByTurn[20])).to.be.at.least(6);
      expect(Math.min(...played.citiesByTurn[SAVE_AFTER])).to.be.at.least(8);
      expect(
        played.citiesByTurn[SAVE_AFTER].reduce(
          (sum: number, cities: number) => sum + cities,
          0
        )
      ).to.be.at.least(38);
      // A power that runs out of names has its cities numbered ("City #1"): none does, in a whole game.
      expect(loaded.founded.length).to.be.at.least(10);
      [...played.founded, ...loaded.founded].forEach(
        (founded: string): void => {
          const [who, name] = founded.split(': ');

          expect(
            roster.find(({ civilization }) => civilization.name === who)
              ?.cityNames,
            founded
          ).to.include(name);
        }
      );
    });

    it('has at least half the Migrants made by the save found a city, no more than one left for every two cities, and at most five stand idle', (): void => {
      // Made: built, and the one each power opens with. Left: alive at the end, working the land or on the way to
      //  a site. Idle: stood more than three turns running with nothing in hand. Over seeds 1 to 3, several times
      //  each, 57% to 65% of 46 to 51 had founded a city, 17 to 20 were left among 48 or 49 cities, and none to four
      //  had stood idle. Migrants made with no site to go to, or that can't find theirs, break these.
      const made = (played.builtKinds.Migrants ?? 0) + scenario.seats.length;

      expect(made).to.be.within(30, 65);
      expect(played.founded.length / made).to.be.at.least(0.5);
      expect(migrantsLeft(played) / citiesHeld(played)).to.be.at.most(0.5);
      expect(played.migrants.idleOverThree).to.be.at.most(5);
    });

    it('has at least a third of the Migrants built after the reload found a city, and fewer left than three for every four cities', (): void => {
      // The land fills in these 120 turns, so more are left to work it: over seeds 1 to 3, 47% to 69% of 49 to 107
      //  founded a city, and 17 to 51 were left among 83 to 91 cities. How many stand idle isn't held to a number
      //  here: once the land is full a few do, one for 72 turns in my games, and the count of them (2 to 14) says
      //  little. Migrants built in numbers with no site to go to break the two shares.
      const built = loaded.builtKinds.Migrants ?? 0;

      expect(built).to.be.within(20, 160);
      expect(loaded.founded.length / built).to.be.at.least(1 / 3);
      expect(migrantsLeft(loaded) / citiesHeld(loaded)).to.be.at.most(0.75);
    });

    it('has the computer players build the scenario’s buildings', (): void => {
      expect(
        (played.builtKinds.BeaconTower ?? 0) +
          (played.builtKinds.AncestralShrine ?? 0)
      ).to.be.at.least(1);
    });

    it('saves, and loads in a fresh process as the game it was', (): void => {
      expect(played.saved.bytes).to.be.greaterThan(1000);
      expect(loaded.loadFailures).to.eql([]);
      expect(
        loaded.sameAsSaved,
        JSON.stringify(loaded.savedWas ?? null)
      ).to.equal(true);
    });

    it('lets the computer players learn most of the eleven advances by 280, and none of them all in the first quarter of the game', (): void => {
      const known: number[] = loaded.advancesByTurn[LAST_TURN];

      // Three of them are known from the start. No two runs of a game are quite the same, so these leave room.
      expect(known).to.have.lengthOf(4);
      known.forEach((advances) => expect(advances).to.be.at.least(8));
      expect(Math.max(...known)).to.be.at.least(ADVANCES.length - 2);
      // Monarchy is the one government to change to.
      loaded.last.players.forEach(({ government }: any) =>
        expect(['Despotism', 'Monarchy', 'Anarchy']).to.include(government)
      );
      // And not at once: nobody knows them all, or all but one, 40 turns in.
      played.advancesByTurn[40].forEach((advances: number) =>
        expect(advances).to.be.below(ADVANCES.length - 2)
      );
    });

    it('charges for research by the scenario’s rate, with no catching up', (): void => {
      const { known, rateMultiplier, catchUp, nextCosts } =
        loaded.facts.research;

      expect(rateMultiplier).to.eql([RESEARCH_RATE_MULTIPLIER]);
      expect(catchUp).to.eql([false]);
      // A computer player's rate on the third level of difficulty is 12 an advance gained in play, and one more.
      //  Civilization would double it from AD, and add up to 6 to the rate.
      expect(nextCosts).to.eql([
        Math.round((known - 3 + 1) * 12 * RESEARCH_RATE_MULTIPLIER),
      ]);
    });

    it('gives each unit and building its numbers', (): void => {
      const { costs, units } = loaded.facts,
        // What a computer player pays against the listed cost, read off one of Civilization's: a Granary is 60.
        factor = costs.Granary / 60;

      UNITS.forEach(([UnitType, attack, defence, moves, cost]) => {
        expect(units[UnitType.name].slice(0, 3), UnitType.name).to.eql([
          attack,
          defence,
          moves,
        ]);
        expect(costs[UnitType.name], UnitType.name).to.be.closeTo(
          cost * factor,
          0.5
        );
      });
      expect(units.TowerShip[3]).to.equal(TOWER_SHIP_CAPACITY);
      IMPROVEMENTS.forEach(([Improvement, cost]) =>
        expect(costs[Improvement.name], Improvement.name).to.be.closeTo(
          cost * factor,
          0.5
        )
      );
    });

    it('has the Beacon Tower and the Ancestral Shrine make citizens content, and never more than are unhappy', (): void => {
      const worth = (improvements: string[]): number =>
          IMPROVEMENTS.filter(([Improvement]) =>
            improvements.includes(Improvement.name)
          ).reduce((sum, [, , , content]) => sum + content, 0),
        cities: any[] = [...played.facts.cities, ...loaded.facts.cities];

      cities.forEach(({ name, improvements, content }) => {
        expect(Math.abs(content), name).to.be.at.most(worth(improvements));
      });
      // Somewhere one did something, and a city with neither has nobody made content by a building.
      expect(cities.some(({ content }) => Math.abs(content) > 0)).to.equal(
        true
      );
    });

    it('lets a road be built on any River, cities grow past ten, and a person’s new city start on Halberdiers', (): void => {
      expect(loaded.facts.roadOnRiver).to.not.be.empty;
      expect(loaded.facts.roadOnRiver).to.not.include(false);
      expect(loaded.facts.civ1RoadOnRiver).to.equal(false);
      // Civilization's own table is untouched, for a game of Civilization in the same process.
      expect(loaded.facts.growthLimits).to.equal(1);
      expect(loaded.facts.sizeCapRules).to.equal(0);
      expect(loaded.facts.grownTo).to.equal(12);
      // The rule is there; no person plays here, so it is not seen to act.
      expect(loaded.facts.firstBuildDefender).to.equal(true);
    });

    it('opens with each power having seen six tiles round its own cities and no more, and keeps what each has seen through a save', (): void => {
      expect(played.opening.seen).to.eql(HOME);
      HOME.forEach((tiles) => expect(tiles).to.be.within(400, TILES / 8));
      // By the save each has seen more, and far from all of it.
      played.last.seen.forEach((tiles: number, index: number) =>
        expect(tiles).to.be.within(HOME[index]! + 1, TILES / 2)
      );
      expect(loaded.loaded.seen).to.eql(played.last.seen);
    });

    it('opens with the map’s landmarks defined, and each power sent those of its own country with only the tiles it has seen', (): void => {
      expect(LANDMARKS).to.have.lengthOf(45);
      expect(played.opening.landmarks).to.equal(LANDMARKS.length);
      // One key of a player's data is `landmarks`, which is how a host sends them.
      expect(played.opening.landmarkKeys).to.equal(1);

      scenario.seats.forEach(({ civilization }, index): void => {
        const home = new Set(
            HOME_REGIONS.get(civilization)!.map(({ x, y }) => `${x},${y}`)
          ),
          sent = played.opening.players[index];

        expect(sent.civilization).to.equal(civilization.name);
        // Every landmark with a tile in the power's own country, in the order they are defined, each with those
        //  tiles and no others: nothing of what lies beyond.
        expect(sent.landmarks).to.eql(
          LANDMARKS.map(({ id, kind, tiles }) => [
            id,
            kind,
            tiles
              .map(({ x, y }) => `${x},${y}`)
              .filter((tile) => home.has(tile))
              .join(' '),
          ]).filter(([, , tiles]) => tiles !== '')
        );
        expect(sent.landmarks.length, sent.civilization).to.be.within(8, 16);
      });

      const known = (civilization: string): string[] =>
        played.opening.players
          .find((player: any) => player.civilization === civilization)
          .landmarks.map(([id]: [string]) => id);

      // Wei and Hebei, at war across it, both know the Yellow River, and neither of the others does.
      expect(known('Wei')).to.include('three-kingdoms-yellow-river');
      expect(known('Hebei')).to.include('three-kingdoms-yellow-river');
      expect(known('Shu')).to.not.include('three-kingdoms-yellow-river');
      expect(known('Wu')).to.not.include('three-kingdoms-yellow-river');
      expect(known('Shu')).to.include('three-kingdoms-sichuan-basin');
      expect(known('Wu')).to.include('three-kingdoms-yangtze-river');
    });

    it('has each power come upon more landmarks as it explores, each once and none it opened knowing, and keeps what each knows through a save', (): void => {
      const idsOf = (snapshot: any, civilization: string): string[] =>
          snapshot.players
            .find((player: any) => player.civilization === civilization)
            .landmarks.map(([id]: [string]) => id),
        tilesOf = (snapshot: any, civilization: string): number =>
          snapshot.players
            .find((player: any) => player.civilization === civilization)
            .landmarks.reduce(
              (sum: number, [, , tiles]: [string, string, string]) =>
                sum + tiles.split(' ').length,
              0
            ),
        found = (game: any, civilization: string): string[] =>
          game.discovered
            .filter(([by]: [string]) => by === civilization)
            .map(([, id]: [string, string]) => id);

      scenario.seats.forEach(({ civilization: { name } }): void => {
        // In the new game: what it opened knowing was never "discovered", and what it knows at the save is that
        //  and what it came upon since.
        expect(new Set(found(played, name)).size, name).to.equal(
          found(played, name).length
        );
        expect(
          found(played, name).filter((id) =>
            idsOf(played.opening, name).includes(id)
          ),
          name
        ).to.eql([]);
        expect(idsOf(played.last, name), name).to.have.members([
          ...idsOf(played.opening, name),
          ...found(played, name),
        ]);
        expect(tilesOf(played.last, name), name).to.be.above(
          tilesOf(played.opening, name)
        );

        // Loaded: the same landmarks and the same tiles of each, with nothing come upon again.
        expect(
          loaded.loaded.players.find(
            (player: any) => player.civilization === name
          ).landmarks,
          name
        ).to.eql(
          played.last.players.find(
            (player: any) => player.civilization === name
          ).landmarks
        );
        expect(new Set(found(loaded, name)).size, name).to.equal(
          found(loaded, name).length
        );
        expect(
          found(loaded, name).filter((id) =>
            idsOf(loaded.loaded, name).includes(id)
          ),
          name
        ).to.eql([]);
        expect(idsOf(loaded.last, name), name).to.have.members([
          ...idsOf(loaded.loaded, name),
          ...found(loaded, name),
        ]);
      });

      expect(played.discovered.length).to.be.above(0);
      expect(loaded.loaded.landmarks).to.equal(LANDMARKS.length);
      expect(loaded.loaded.landmarkKeys).to.equal(1);
      expect(loaded.last.landmarks).to.equal(LANDMARKS.length);
    });

    it('opens with every capital on a river or the sea, making trade and some research from its first turn', (): void => {
      scenario.seats.forEach((seat, index): void => {
        const capital = played.opening.players[index].cities.find(
          ({ name }: any) => name === seat.cities![0]!.name
        );

        expect(capital.trade, capital.name).to.be.at.least(2);
        expect(capital.research, capital.name).to.be.at.least(1);
      });
      // And every power is researching something by turn 20.
      played.researchByTurn[20].forEach((research: number) =>
        expect(research).to.be.at.least(1)
      );
    });

    it('gives nobody a Wonder, and keeps only what is the scenario’s in what each thing needs and leads to', (): void => {
      expect(loaded.last.wonders).to.eql([]);
      expect(loaded.facts.requirementsAboutCut).to.eql([]);
    });

    it('keeps three governments, and loads its save with nothing for a host to warn of', (): void => {
      [played.opening, played.last, loaded.last].forEach((snapshot: any) => {
        expect(snapshot.governments).to.eql([
          'Anarchy',
          'Despotism',
          'Monarchy',
        ]);
        expect(snapshot.ruleSetProblems).to.eql([]);
      });
      expect(
        loaded.problems.filter(({ kind }: any) => kind === 'console.warn')
      ).to.eql([]);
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

// Wei played by a person, as the rules that ask see it (`THREE_KINGDOMS_PERSON`: its turns are still taken by a
//  computer player), with cities changing hands by `City#capture` at the start of the turns named, under every rule
//  Civilization has for a captured city: it loses a citizen, and one with a single citizen is destroyed.
describe('three-kingdoms: Wei’s storyline on Civilization’s rules', function (): void {
  this.timeout(2 * PROCESS_TIMEOUT + 90000);

  const PERSON = { THREE_KINGDOMS_PERSON: 'Wei' },
    [HOLD, YE, NANPI, NORTH, SOUTH] = WEI_STEPS,
    wei = (snapshot: any): any =>
      snapshot.players.find(({ civilization }: any) => civilization === 'Wei'),
    statuses = (objectives: any[]): string[] =>
      objectives.map(([status]: [string]) => status),
    step = (game: any, turn: number, take: string, by: string): any =>
      game.script.find(
        (told: any) =>
          told.turn === turn && told.take === take && told.by === by
      );

  let played: any, loaded: any;

  before((): void => {
    const file = join(
      mkdtempSync(join(tmpdir(), 'three-kingdoms-')),
      'save.json'
    );

    played = play(1, 'play', file, 9, {
      ...PERSON,
      THREE_KINGDOMS_SCRIPT: JSON.stringify([
        // Hebei takes Chenliu before 202, so the line isn't held when 202 comes (turn 5).
        { turn: 3, take: 'Chenliu', by: 'Hebei' },
        // Nanpi changes hands twice while its step is still locked, which leaves it with one citizen.
        { turn: 4, take: 'Nanpi', by: 'Wei' },
        { turn: 4, take: 'Nanpi', by: 'Hebei' },
        // Chenliu retaken: the first step.
        { turn: 6, take: 'Chenliu', by: 'Wei' },
        // Ye: the second.
        { turn: 7, take: 'Ye', by: 'Wei' },
        // Nanpi, with its one citizen, is destroyed in the taking: the third.
        { turn: 8, take: 'Nanpi', by: 'Wei' },
      ]),
    });
    // Saved in the middle of the chain, and played on in a fresh process.
    loaded = play(1, 'load', file, 6, {
      ...PERSON,
      THREE_KINGDOMS_SCRIPT: JSON.stringify([
        { turn: 11, take: 'Jinyang', by: 'Wei' },
        { turn: 11, take: 'Ji', by: 'Wei' },
        { turn: 12, take: 'Linzi', by: 'Wei' },
        { turn: 13, take: 'Chaisang', by: 'Wei' },
      ]),
    });
  });

  it('is set to the person playing Wei as the game opens, and to nobody else', (): void => {
    expect(
      wei(played.opening).objectives.map(({ id, status }: any) => [id, status])
    ).to.eql(
      WEI_STEPS.map(({ id }, index) => [id, index === 0 ? 'active' : 'locked'])
    );
    played.opening.players
      .filter(({ civilization }: any) => civilization !== 'Wei')
      .forEach(({ civilization, objectives }: any) =>
        expect(objectives, civilization).to.eql([])
      );
    expect(unexpected(played.problems)).to.eql([]);
    expect(unexpected(loaded.problems)).to.eql([]);
  });

  it('does not have the line held in 202 with Chenliu lost, and has it held on the turn Chenliu is retaken', (): void => {
    const lost = step(played, 3, 'Chenliu', 'Hebei'),
      retaken = step(played, 6, 'Chenliu', 'Wei');

    // A capture takes a citizen each time.
    expect([lost.from, lost.size, lost.destroyed]).to.eql([
      'Wei',
      [3, 2],
      false,
    ]);
    expect(statuses(lost.objectives)[0]).to.equal('active');
    // 202 came and went (turn 5) with the step still open.
    expect(statuses(step(played, 4, 'Nanpi', 'Hebei').objectives)[0]).to.equal(
      'active'
    );

    expect([retaken.size, retaken.holder]).to.eql([[2, 1], 'Wei']);
    expect(retaken.objectives[0]).to.eql(['complete', 6]);
    expect(retaken.gold[1] - retaken.gold[0]).to.be.at.least(HOLD.gold);
  });

  it('has Ye taken on the turn Wei captures it, the city a citizen smaller, with the reward', (): void => {
    const taken = step(played, 7, 'Ye', 'Wei');

    expect(taken.from).to.equal('Hebei');
    expect(taken.size[1]).to.equal(taken.size[0] - 1);
    expect(taken.size[1]).to.be.at.least(1);
    expect([taken.destroyed, taken.holder]).to.eql([false, 'Wei']);
    expect(taken.objectives.slice(0, 3)).to.eql([
      ['complete', 6],
      ['complete', 7],
      ['active', null],
    ]);
    expect(taken.gold[1] - taken.gold[0]).to.be.at.least(YE.gold);
  });

  it('pays nothing for a city taken while its step is locked, and moves on when a city of one citizen is destroyed in the taking', (): void => {
    const early = step(played, 4, 'Nanpi', 'Wei'),
      razed = step(played, 8, 'Nanpi', 'Wei');

    expect(statuses(early.objectives)).to.eql([
      'active',
      'locked',
      'locked',
      'locked',
      'locked',
    ]);
    // What a captured city yields in plunder, and no reward.
    expect(early.gold[1] - early.gold[0]).to.be.lessThan(NANPI.gold);

    expect([razed.size, razed.destroyed]).to.eql([[1, 0], true]);
    expect(razed.objectives.slice(0, 4)).to.eql([
      ['complete', 6],
      ['complete', 7],
      ['complete', 8],
      ['active', null],
    ]);
    expect(razed.gold[1] - razed.gold[0]).to.be.at.least(NANPI.gold);
    // Nothing stands at Nanpi afterwards.
    played.last.players.forEach(({ cities }: any) =>
      expect(cities.map(({ name }: any) => name)).to.not.include('Nanpi')
    );
  });

  it('loads in the middle of the chain as it was, and goes on to the end, each step once and in order', (): void => {
    expect(loaded.loadFailures).to.eql([]);
    expect(
      loaded.sameAsSaved,
      JSON.stringify(loaded.savedWas ?? null)
    ).to.equal(true);
    expect(wei(loaded.loaded).objectives).to.eql(wei(played.last).objectives);
    expect(
      wei(loaded.loaded).objectives.map(({ status }: any) => status)
    ).to.eql(['complete', 'complete', 'complete', 'active', 'locked']);

    // Four of Hebei's five aren't the north.
    const ji = step(loaded, 11, 'Ji', 'Wei'),
      linzi = step(loaded, 12, 'Linzi', 'Wei'),
      chaisang = step(loaded, 13, 'Chaisang', 'Wei');

    expect(ji.objectives[3]).to.eql(['active', null]);
    expect(ji.gold[1] - ji.gold[0]).to.be.lessThan(NORTH.gold);
    expect(linzi.objectives.slice(3)).to.eql([
      ['complete', 12],
      ['active', null],
    ]);
    expect(linzi.gold[1] - linzi.gold[0]).to.be.at.least(NORTH.gold);
    expect(chaisang.from).to.equal('Wu');
    expect(chaisang.objectives[4]).to.eql(['complete', 13]);
    expect(chaisang.gold[1] - chaisang.gold[0]).to.be.at.least(SOUTH.gold);

    // At the end every step is done, on the turn it was done, and there is one record of each.
    expect(loaded.last.turn).to.be.greaterThan(13);
    expect(
      wei(loaded.last).objectives.map(({ id, status, completedTurn }: any) => [
        id,
        status,
        completedTurn,
      ])
    ).to.eql(
      WEI_STEPS.map(({ id }, index) => [
        id,
        'complete',
        [6, 7, 8, 12, 13][index],
      ])
    );
    expect(loaded.last.objectiveRecords).to.eql(
      WEI_STEPS.map(({ id }) => [id, 'complete'])
    );
  });
});

// Shu's and Wu's played by a person: the two that ask for cities founded and units raised, as well as cities taken.
describe('three-kingdoms: the storylines that ask for cities and units, on Civilization’s rules', function (): void {
  this.timeout(2 * PROCESS_TIMEOUT + 90000);

  const file = (): string =>
      join(mkdtempSync(join(tmpdir(), 'three-kingdoms-')), 'save.json'),
    // Two cities, the second on turn 8. The computer builds no Migrants for a power it plays in a person's place.
    settle = (by: string, ...sites: { x: number; y: number }[]) =>
      sites.map((at, index) => ({
        turn: 7 + index,
        found: `${by} ${index + 1}`,
        at,
        by,
      })),
    done = (played: any, civilization: string): [string, number | null][] =>
      played.last.players
        .find((player: any) => player.civilization === civilization)
        .objectives.map(({ id, completedTurn }: any) => [id, completedTurn]);

  it('has Shu settle, hold Hanzhong, raise its Crossbowmen and take Wancheng and Luoyang', (): void => {
    const played = play(1, 'play', file(), 25, {
        THREE_KINGDOMS_PERSON: 'Shu',
        THREE_KINGDOMS_SCRIPT: JSON.stringify([
          ...settle('Shu', { x: 28, y: 47 }, { x: 27, y: 50 }),
          { turn: 22, raise: 'Crossbowman', count: 4, by: 'Shu' },
          { turn: 24, take: 'Wancheng', by: 'Shu' },
          { turn: 24, take: 'Luoyang', by: 'Shu' },
        ]),
      }),
      steps = done(played, 'Shu');

    expect(unexpected(played.problems)).to.eql([]);
    expect(steps.map(([id]) => id)).to.eql(SHU_STEPS.map(({ id }) => id));
    // The seventh city, then 210 itself, and the units on the turn they are there as Shu's begins.
    expect(steps.map(([, turn]) => turn)).to.eql([8, 21, 22, 24, 24]);
  });

  it('has Wu settle, hold the Yangtze, build its fleet and take Baidi and Xiapi', (): void => {
    const played = play(1, 'play', file(), 25, {
        THREE_KINGDOMS_PERSON: 'Wu',
        THREE_KINGDOMS_SCRIPT: JSON.stringify([
          ...settle('Wu', { x: 79, y: 44 }, { x: 86, y: 44 }),
          { turn: 21, raise: 'TowerShip', count: 3, by: 'Wu' },
          { turn: 23, take: 'Baidi', by: 'Wu' },
          { turn: 23, take: 'Xiapi', by: 'Wu' },
        ]),
      }),
      steps = done(played, 'Wu');

    expect(unexpected(played.problems)).to.eql([]);
    expect(steps.map(([id]) => id)).to.eql(WU_STEPS.map(({ id }) => id));
    // The seventh city, 208 itself, and the ships.
    expect(steps.map(([, turn]) => turn)).to.eql([8, 17, 21, 23, 23]);
    // Its cities on the sea and on the lakes can each build one, as the step's text says, and no other it opens with.
    expect(
      played.script
        .find(({ raise }: any) => raise === 'TowerShip')
        .builders.filter((name: string) => !name.startsWith('Wu '))
        .sort()
    ).to.eql(['Chaisang', 'Shanyin', 'Wuxian']);
  });
});

describe('three-kingdoms: a city of the storyline destroyed, and another founded where it stood', function (): void {
  this.timeout(2 * PROCESS_TIMEOUT + 90000);

  const PERSON = { THREE_KINGDOMS_PERSON: 'Wei' },
    wei = (snapshot: any): any =>
      snapshot.players.find(({ civilization }: any) => civilization === 'Wei');

  let played: any, loaded: any;

  before((): void => {
    const file = join(
      mkdtempSync(join(tmpdir(), 'three-kingdoms-')),
      'save.json'
    );

    played = play(1, 'play', file, 7, {
      ...PERSON,
      THREE_KINGDOMS_SCRIPT: JSON.stringify([
        // Ye is destroyed while its step is still locked, and Hebei founds a city on its tile and calls it Ye.
        { turn: 3, destroy: 'Ye', by: 'Hebei' },
        { turn: 3, found: 'Ye', by: 'Hebei', name: 'Ye' },
        // After 202 has opened (turn 5), Wei takes the new city.
        { turn: 6, take: 'Ye', by: 'Wei' },
      ]),
    });
    loaded = play(1, 'load', file, 2, PERSON);
  });

  it('has the step done for the Ye that is gone, as soon as it opens, and the new city is not Ye', (): void => {
    const [destroyed, founded, taken] = played.script,
      [, ye] = wei(played.last).objectives;

    expect([destroyed.destroyed, destroyed.standing]).to.eql([true, false]);
    expect([founded.registered, founded.holder]).to.eql([true, 'Hebei']);
    expect(founded.city).to.not.equal(destroyed.city);
    // Locked still, with the line not yet held.
    expect(founded.objectives.slice(0, 2)).to.eql([
      ['active', null],
      ['locked', null],
    ]);

    // The step names the city that was placed, which is gone, and is told its name.
    expect(ye.condition).to.eql({
      type: 'city-held',
      city: destroyed.city,
      orDestroyed: true,
      name: 'Ye',
    });
    // Done with the first step, on turn 5, while Hebei held the city called Ye that stands there.
    expect([ye.status, ye.completedTurn]).to.eql(['complete', 5]);

    // Taking the new city is taking another city: nothing is done by it, and nothing paid but its plunder.
    expect([taken.city, taken.from, taken.holder]).to.eql([
      founded.city,
      'Hebei',
      'Wei',
    ]);
    expect(taken.objectives.slice(0, 3)).to.eql([
      ['complete', 5],
      ['complete', 5],
      ['active', null],
    ]);
    expect(taken.gold[1] - taken.gold[0]).to.be.lessThan(WEI_STEPS[1]!.gold);
    expect(unexpected(played.problems)).to.eql([]);
  });

  it('names the same cities after a save and a load', (): void => {
    expect(loaded.loadFailures).to.eql([]);
    expect(unexpected(loaded.problems)).to.eql([]);
    expect(
      loaded.sameAsSaved,
      JSON.stringify(loaded.savedWas ?? null)
    ).to.equal(true);
    [loaded.loaded, loaded.last].forEach((snapshot) =>
      expect(
        wei(snapshot).objectives.map(({ condition }: any) => condition)
      ).to.eql(
        wei(played.last).objectives.map(({ condition }: any) => condition)
      )
    );
    expect(wei(loaded.last).objectives[1].condition.city).to.equal(
      played.script[0].city
    );
  });
});

describe('three-kingdoms: a person’s Wei destroyed in the middle of its storyline', function (): void {
  this.timeout(2 * PROCESS_TIMEOUT + 90000);

  const PERSON = { THREE_KINGDOMS_PERSON: 'Wei' };

  let played: any, loaded: any;

  before((): void => {
    const file = join(
      mkdtempSync(join(tmpdir(), 'three-kingdoms-')),
      'save.json'
    );

    played = play(1, 'play', file, 9, {
      ...PERSON,
      // Saved as it ends: Civilization ends the game when the person's power is destroyed.
      THREE_KINGDOMS_SAVE_AT_END: '1',
      THREE_KINGDOMS_SCRIPT: JSON.stringify([
        { turn: 6, take: 'Ye', by: 'Wei' },
        { turn: 7, defeat: 'Wei', by: 'Hebei' },
      ]),
    });
    loaded = play(1, 'load', file, 2, PERSON);
  });

  it('ends the game with two steps done, and nothing going wrong', (): void => {
    const [taken, defeated] = played.script;

    expect(taken.objectives.slice(0, 3)).to.eql([
      ['complete', 5],
      ['complete', 6],
      ['active', null],
    ]);
    expect(defeated.stillPlaying).to.equal(false);
    expect(played.over).to.have.lengthOf(1);
    expect([played.over[0].reason, played.over[0].turn]).to.eql([
      'destroyed',
      7,
    ]);
    expect(unexpected(played.problems)).to.eql([]);
    expect(
      played.last.players.map(({ civilization }: any) => civilization)
    ).to.not.include('Wei');
    // The records outlive their player.
    expect(played.last.objectiveRecords).to.eql([
      [WEI_STEPS[0].id, 'complete'],
      [WEI_STEPS[1].id, 'complete'],
      [WEI_STEPS[2].id, 'active'],
      [WEI_STEPS[3].id, 'locked'],
      [WEI_STEPS[4].id, 'locked'],
    ]);
  });

  it('saves and loads as it ended, with nothing going wrong', (): void => {
    expect(played.saved.bytes).to.be.greaterThan(1000);
    expect(loaded.loadFailures).to.eql([]);
    expect(unexpected(loaded.problems)).to.eql([]);
    expect(loaded.timedOut).to.equal(undefined);
    expect(loaded.loadedOver).to.equal(true);
    expect(
      loaded.sameAsSaved,
      JSON.stringify(loaded.savedWas ?? null)
    ).to.equal(true);
    expect(loaded.loaded.result.reason).to.equal('destroyed');
    expect(loaded.loaded.objectiveRecords).to.eql(played.last.objectiveRecords);
  });
});

describe('three-kingdoms: a game with a seat nobody was given', function (): void {
  this.timeout(PROCESS_TIMEOUT + 60000);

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

describe('three-kingdoms: what is switched off in Civilization', (): void => {
  it('is the random start, the huts, the barbarians, the disasters only a building that is gone would avert, and what would bring Civilization’s own back', (): void => {
    expect(SWITCHED_OFF).to.have.members([
      'civ1-player:players/seated/start-handicap',
      'civ1-player:player/spawn/settlers',
      'civ1-goody-hut:world/built/patterned-huts',
      'civ1-barbarians:turn/start/sea-landing',
      'civ1-barbarians:turn/start/land-uprising',
      'civ1-barbarians:goody-hut/barbarians/horde',
      'civ1-city-disaster:city/disaster/plague',
      'civ1-city-disaster:city/disaster/volcano',
      'civ1-city-disaster:city/disaster/fire',
      'civ1-city-disaster:city/disaster/pirates',
      'civ1-city-disaster:city/disaster/discontent',
      'civ1-game-end:player/defeated/respawn',
      'civ1-wonder:turn/start/computer-wonder',
    ]);
  });
});
