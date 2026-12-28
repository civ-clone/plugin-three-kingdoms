import {
  ADVANCES,
  CIV1_IMPROVEMENTS_KEPT,
  IMPROVEMENTS,
  RESEARCH_RATE_MULTIPLIER,
  TOWER_SHIP_CAPACITY,
  UNITS,
} from '../registerContent';
import { FIRST_MAP_ID } from '../calendar';
import { SWITCHED_OFF } from '../registerGlue';
import { WEI_OBJECTIVES } from '../objectives';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import {
  FIRST_YEAR,
  HOME_SEEN_WITHIN,
  LAST_YEAR,
  TURNS_PER_YEAR,
  scenario,
} from '../scenario';
import { LAST_YEAR_REASON, REFUSED_REASON } from '@civ-clone/core-scenario';
import { execFileSync } from 'child_process';
import { expect } from 'chai';
import { gunzipSync } from 'zlib';
import { join } from 'path';
import { mkdtempSync, readFileSync, writeFileSync } from 'fs';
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
  // How many tiles each seat opens having seen: those within `HOME_SEEN_WITHIN` of one of its cities, which is
  //  further than its cities and units see.
  HOME = scenario.seats.map(({ cities }) => {
    let tiles = 0;

    for (let y = 0; y < scenario.map.height; y++) {
      for (let x = 0; x < scenario.map.width; x++) {
        if (
          cities!.some(
            ({ at }) =>
              Math.max(Math.abs(at.x - x), Math.abs(at.y - y)) <=
              HOME_SEEN_WITHIN
          )
        ) {
          tiles++;
        }
      }
    }

    return tiles;
  }),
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
        generatorId: 'three-kingdoms-china-1',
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
        // What it was given, and at most a first turn's taxes.
        expect(player.gold, who).to.be.within(150, 160);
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

    it('sets Wei its storyline as the game opens and nobody else any, has the line held in 202, and keeps every step as it stood through the save and to the end', (): void => {
      const objectivesOf = (snapshot: any, who: string): any[] =>
          snapshot.players.find(({ civilization }: any) => civilization === who)
            .objectives,
        ids = WEI_OBJECTIVES.map(({ id }) => id);

      expect(
        objectivesOf(played.opening, 'Wei').map(({ id, status }: any) => [
          id,
          status,
        ])
      ).to.eql(ids.map((id, index) => [id, index === 0 ? 'active' : 'locked']));
      ['Hebei', 'Shu', 'Wu'].forEach((who): void =>
        [played.opening, played.last, loaded.loaded, loaded.last].forEach(
          (snapshot) => expect(objectivesOf(snapshot, who), who).to.eql([])
        )
      );

      // The first step: Wei's three border cities still its own in 202, which is turn 5.
      expect(objectivesOf(played.last, 'Wei')[0]).to.deep.include({
        status: 'complete',
        completedTurn: 1 + 2 * TURNS_PER_YEAR,
      });
      expect(objectivesOf(loaded.loaded, 'Wei')).to.eql(
        objectivesOf(played.last, 'Wei')
      );

      // To the end: what was done stays done, on the turn it was done, and no step is done before the one it needs.
      const before = objectivesOf(played.last, 'Wei'),
        after = objectivesOf(loaded.last, 'Wei');

      expect(after.map(({ id }: any) => id)).to.eql(ids);
      after.forEach(({ status, completedTurn }: any, index: number): void => {
        expect(status).to.be.oneOf(['locked', 'active', 'complete']);

        if (before[index].status === 'complete') {
          expect([status, completedTurn]).to.eql([
            'complete',
            before[index].completedTurn,
          ]);
        }

        if (index > 0 && after[index - 1].status !== 'complete') {
          expect(status).to.equal('locked');
        }
      });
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

describe('three-kingdoms: a save made before the storyline’s first step is done', function (): void {
  this.timeout(2 * PROCESS_TIMEOUT + 90000);

  let played: any, loaded: any;

  before((): void => {
    const file = join(
      mkdtempSync(join(tmpdir(), 'three-kingdoms-')),
      'save.json'
    );

    // Saved in 201, and played on past 202 in a fresh process.
    played = play(1, 'play', file, 2);
    loaded = play(1, 'load', file, 4);
  });

  it('has the step done after the load, on the turn 202 opens, with its reward', (): void => {
    const wei = (snapshot: any): any =>
        snapshot.players.find(
          ({ civilization }: any) => civilization === 'Wei'
        ),
      [first] = WEI_OBJECTIVES,
      turn = 1 + 2 * TURNS_PER_YEAR;

    expect(played.last.turn).to.be.lessThan(turn);
    expect(wei(played.last).objectives[0].status).to.equal('active');
    expect(loaded.sameAsSaved).to.equal(true);
    expect(wei(loaded.loaded).objectives[0].status).to.equal('active');

    expect(loaded.last.turn).to.be.greaterThan(turn);
    expect(wei(loaded.last).objectives[0]).to.deep.include({
      id: first.id,
      status: 'complete',
      completedTurn: turn,
    });
    expect(wei(loaded.last).objectives[1].status).to.equal('active');
    // Paid as that turn starts: the treasury is up by the reward and a turn's taxes, which are about 9.
    expect(
      loaded.goldByTurn[turn][0] - loaded.goldByTurn[turn - 1][0]
    ).to.be.within(first.reward!.gold!, first.reward!.gold! + 20);
    expect(unexpected(loaded.problems)).to.eql([]);
  });
});

describe('three-kingdoms: a save made on the first map', function (): void {
  this.timeout(PROCESS_TIMEOUT + 60000);

  // Made by the scenario as it first was (40 tiles by 30, a year a turn), after 60 turns: turn 61, in 260.
  const FIXTURE = join(__dirname, 'fixtures', 'first-map-turn-61.json.gz');

  let loaded: any, saved: any;

  before((): void => {
    const file = join(
        mkdtempSync(join(tmpdir(), 'three-kingdoms-')),
        'save.json'
      ),
      written = gunzipSync(readFileSync(FIXTURE)).toString('utf8');

    ({ saved } = JSON.parse(written));
    writeFileSync(file, written);

    loaded = play(1, 'load', file, 40);
  });

  it('loads as the game it was, in the year it was saved in', (): void => {
    expect(loaded.loadFailures).to.eql([]);
    expect([saved.turn, saved.year]).to.eql([61, 260]);
    expect([loaded.loaded.turn, loaded.loaded.year]).to.eql([61, 260]);
    expect(loaded.loaded.world).to.deep.include({
      generatorId: FIRST_MAP_ID,
      width: 40,
      height: 30,
    });
    expect(
      loaded.loaded.players.map(({ civilization, gold, cities }: any) => ({
        civilization,
        gold,
        cities: cities.map(({ name }: any) => name),
      }))
    ).to.eql(saved.players);
    expect(loaded.loaded.ruleSetProblems).to.eql([]);
  });

  it('has no storyline, as it was begun before there was one', (): void => {
    [loaded.loaded, loaded.last].forEach((snapshot) =>
      snapshot.players.forEach(({ civilization, objectives }: any) =>
        expect(objectives, civilization).to.eql([])
      )
    );
  });

  it('plays on a year a turn, and ends in 280 with its 81st turn', (): void => {
    expect(loaded.timedOut).to.equal(undefined);
    expect(unexpected(loaded.problems)).to.eql([]);
    expect(loaded.over).to.eql([
      { reason: LAST_YEAR_REASON, winner: null, turn: 81, year: LAST_YEAR },
    ]);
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
