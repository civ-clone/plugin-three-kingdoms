// One game of the scenario on Civilization's real rules, played by computer players with no renderer: for
//  `play.test.ts`, which runs each as a process of its own, since plugins can't be unloaded.
//
//   play <file> <turns>   a new game, played for <turns> turns, then saved to <file>
//   load <file> <turns>   that save loaded, and played for <turns> more turns
//
// The last line it prints is what it saw, as JSON.
//
// It does what a host does, in outline: the plugins of the set `three-kingdoms` are imported in the order of their
//  names, then the engine is started with four seats, each a computer player's. It isn't web-renderer's worker, which
//  does more (its own worker rules, seats from the page's setup, away kits), so what passes here still has to be
//  played there.
import { dirname, join } from 'path';
import { existsSync, readFileSync, writeFileSync, writeSync } from 'fs';

// Before any engine module is evaluated: every game is the same game.
let seed = Number(process.env.THREE_KINGDOMS_SEED ?? 1) >>> 0;

Math.random = (): number => {
  seed = (seed + 0x6d2b79f5) >>> 0;

  let t = seed;

  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Problem = { turn: number; kind: string; message: string; stack: string };

const [mode, file, turnsAsked] = process.argv.slice(2),
  TURNS = Number(turnsAsked ?? 40),
  ROOT = join(__dirname, '..', '..', '..', '..'),
  // The plugins web-renderer's set `civ1` names (`civ-clone.sets.civ1.plugins` in its `package.json`), which the set
  //  `three-kingdoms` extends, and the scenario's own.
  NAMED = [
    '@civ-clone/base-civilization-barbarian',
    '@civ-clone/base-strategy-victory',
    '@civ-clone/base-unit-action-automate',
    '@civ-clone/base-unit-action-build-route',
    '@civ-clone/base-unit-action-establish-embassy',
    '@civ-clone/base-unit-action-explore',
    '@civ-clone/base-unit-action-steal-technology',
    '@civ-clone/civ1-barbarians',
    '@civ-clone/civ1-city',
    '@civ-clone/civ1-city-disaster',
    '@civ-clone/civ1-city-happiness',
    '@civ-clone/civ1-city-improvement',
    '@civ-clone/civ1-civilization',
    '@civ-clone/civ1-difficulty',
    '@civ-clone/civ1-diplomacy',
    '@civ-clone/civ1-game',
    '@civ-clone/civ1-game-end',
    '@civ-clone/civ1-game-year',
    '@civ-clone/civ1-goody-hut',
    '@civ-clone/civ1-government',
    '@civ-clone/civ1-player',
    '@civ-clone/civ1-power',
    '@civ-clone/civ1-science',
    '@civ-clone/civ1-score',
    '@civ-clone/civ1-spaceship',
    '@civ-clone/civ1-trade-rate',
    '@civ-clone/civ1-treasury',
    '@civ-clone/civ1-unit',
    '@civ-clone/civ1-wonder',
    '@civ-clone/civ1-world',
    '@civ-clone/core-save-game',
    '@civ-clone/simple-ai-client',
    '@civ-clone/simple-world-generator',
    '@civ-clone/simple-world-path',
    '@civ-clone/three-kingdoms-china',
  ];

// What web-renderer leaves out of every set (`civ-clone.excludes`): tools that are reached through dependencies.
const EXCLUDED = [
  '@civ-clone/civ1-asset-extractor',
  '@civ-clone/civ1-tileset-pixelart',
  '@civ-clone/civ2-asset-extractor',
];

// The set's plugins, as web-renderer's `tools/lib/pluginSets.js` finds them: those named and every `@civ-clone`
//  package any of them depends on (`dependencies` and `peerDependencies`, but for `civ-clone.importsOnly`), however
//  indirectly, that has an entry point. Each is found from the package that depends on it.
const found = new Map<string, { directory: string; version: string }>(),
  visited = new Set<string>(),
  queue: [string, string][] = NAMED.map((name) => [name, ROOT]);

while (queue.length > 0) {
  const [name, from] = queue.shift()!;

  if (
    visited.has(name) ||
    !name.startsWith('@civ-clone/') ||
    EXCLUDED.includes(name)
  ) {
    continue;
  }

  visited.add(name);

  const directory = dirname(
      require.resolve(`${name}/package.json`, { paths: [from] })
    ),
    details = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')),
    importsOnly: string[] = details['civ-clone']?.importsOnly ?? [];

  if (
    'ui' in (details['civ-clone'] ?? {}) ||
    name.startsWith('@civ-clone/ui-')
  ) {
    continue;
  }

  if (
    existsSync(
      join(
        directory,
        typeof details.main === 'string' ? details.main : 'index.js'
      )
    )
  ) {
    found.set(name, { directory, version: details.version });
  }

  Object.keys({ ...details.dependencies, ...details.peerDependencies })
    .filter((dependency) => !importsOnly.includes(dependency))
    .forEach((dependency) => queue.push([dependency, directory]));
}

const bare = (name: string): string => name.replace(/^@[^/]+\//, ''),
  plugins = [...found.keys()].sort((a, b) =>
    bare(a) < bare(b) ? -1 : bare(a) > bare(b) ? 1 : 0
  ),
  manifest = Object.fromEntries(
    plugins.map((name) => [name, found.get(name)!.version])
  ),
  problems: Problem[] = [];

let turn = (): number => 0;

const problem = (kind: string, error: unknown): void => {
  problems.push({
    turn: turn(),
    kind,
    message: String((error as Error)?.message ?? error).slice(0, 400),
    stack: String((error as Error)?.stack ?? '')
      .split('\n')
      .slice(1, 6)
      .map((line) => line.trim().replace(/\(.*node_modules\//, '('))
      .join(' | '),
  });
};

// Nothing is thrown away: what the engine says went wrong is the finding.
console.error = (...args: unknown[]): void =>
  problem(
    'console.error',
    args.find((value) => value instanceof Error) ?? args.map(String).join(' ')
  );
console.warn = (...args: unknown[]): void =>
  problem('console.warn', args.map(String).join(' '));
process.on('uncaughtException', (error) => problem('uncaughtException', error));
process.on('unhandledRejection', (error) =>
  problem('unhandledRejection', error)
);

const loadFailures: string[] = [];

plugins.forEach((name): void => {
  try {
    require(found.get(name)!.directory);
  } catch (error) {
    loadFailures.push(`${name}: ${(error as Error).message}`);
  }
});

// Everything below is required only now, after the plugins, as a host's own modules are: each resolves to the one
//  copy the plugins use.
/* eslint-disable @typescript-eslint/no-var-requires */
const { defaultGame } = require('@civ-clone/core-game/defaultGame'),
  { instance: engine } = require('@civ-clone/core-engine/Engine'),
  { registerClasses } = require('@civ-clone/core-save-game/registerClasses'),
  { save } = require('@civ-clone/core-save-game/save'),
  { hydrate } = require('@civ-clone/core-save-game/hydrate'),
  { typeNameOf } = require('@civ-clone/core-data-object/DataObject'),
  { mechanicsOf } = require('../../register'),
  { treatyLevel } = require('@civ-clone/base-diplomacy/lib/treatyLevel'),
  Player = require('@civ-clone/core-player/Player').default,
  City = require('@civ-clone/core-city/City').default,
  Client = require('@civ-clone/core-client/Client').default,
  SimpleAIClient =
    require('@civ-clone/simple-ai-client/SimpleAIClient').default,
  BarbarianClient =
    require('@civ-clone/simple-ai-client/BarbarianClient').default,
  isBarbarian =
    require('@civ-clone/base-civilization-barbarian/isBarbarian').default,
  Barbarian =
    require('@civ-clone/base-civilization-barbarian/Barbarian').default,
  { Attila } = require('@civ-clone/base-civilization-barbarian/Leaders'),
  { Gold } = require('@civ-clone/civ1-treasury/Yields'),
  {
    playerObjectives,
    playerObjectivesOf,
  } = require('@civ-clone/core-objective'),
  {
    LandmarkDiscovered,
    landmarks,
    playerLandmarksOf,
  } = require('@civ-clone/core-landmark'),
  Effect = require('@civ-clone/core-rule/Effect').default,
  { diplomacyDependencies } = require('../../registerGlue'),
  { scenario } = require('../../scenario'),
  OwnImprovements = require('../../CityImprovements'),
  Units = require('../../Units'),
  {
    CIV1_IMPROVEMENTS_KEPT,
    UNITS,
    CIV1_ROAD_ON_RIVER,
    ROAD_ON_RIVER,
  } = require('../../registerContent');

// The engine rolls its own dice, seeded from the clock as it is loaded. A game loaded from a save goes on with that
//  game's.
defaultGame.rng.restore(Number(process.env.THREE_KINGDOMS_SEED ?? 1) >>> 0, 0);

const game = defaultGame,
  named = (value: unknown): string =>
    value ? typeNameOf((value as object).constructor) : '',
  civilizationOf = (player: any): string => {
    try {
      return typeNameOf(player.civilization().sourceClass());
    } catch {
      return '?';
    }
  };

turn = (): number => game.turn.value();

// The classes a save can name that are in no registry, as a host registers them: diplomacy's records and the
//  barbarians. web-renderer's worker does this in `worker-client/diplomacy.ts` and `barbarians.ts`.
const registerHostClasses = (): void => {
  const diplomacy = [
    ...Object.values(require('@civ-clone/library-diplomacy/Declarations')),
    ...Object.values(require('@civ-clone/library-diplomacy/Proposals')),
    ...Object.values(require('@civ-clone/library-diplomacy/Interactions')),
    ...Object.values(require('@civ-clone/civ1-diplomacy/Records')),
    require('@civ-clone/base-unit-action-steal-technology/AdvanceStolen')
      .default,
    require('@civ-clone/base-unit-action-establish-embassy/Embassy').default,
    require('@civ-clone/library-city/Yields').Gold,
    require('@civ-clone/base-diplomacy/Records/LastContactRecord').default,
    require('@civ-clone/base-diplomacy/Offer').default,
    require('@civ-clone/base-diplomacy/OpenedTalks').default,
    require('@civ-clone/base-diplomacy/Records/PatienceRecord').default,
    require('@civ-clone/base-diplomacy/Dialogues/AdvanceTaken').default,
    require('@civ-clone/base-diplomacy-interaction-contact/Sighting').default,
    require('@civ-clone/base-diplomacy/TemporaryEmbassy').default,
    Barbarian,
    Attila,
  ].filter((Class) => typeof Class === 'function');

  [...new Set(diplomacy)].forEach((Class): void => {
    try {
      game.classes.register(Class);
    } catch {
      // Registered already, by a registry or twice here under two names.
    }
  });
};

// A person's seat, for the rules that ask whether a person plays (`isHuman`: a client that isn't a computer
//  player's): `THREE_KINGDOMS_PERSON` names the power, and its turns are taken for it by a computer player's client,
//  which the game's registry never sees.
const PERSON = process.env.THREE_KINGDOMS_PERSON ?? null;

class StandIn extends Client {
  private _plays: any;

  constructor(player: any) {
    super(player);

    this._plays = new SimpleAIClient(player);
  }

  chooseFromList(meta: any): Promise<any> {
    return this._plays.chooseFromList(meta);
  }

  takeTurn(): Promise<any> {
    return this._plays.takeTurn();
  }
}

const clientFor = (player: any): any =>
  !isBarbarian(player) && PERSON !== null && civilizationOf(player) === PERSON
    ? new StandIn(player)
    : new (isBarbarian(player) ? BarbarianClient : SimpleAIClient)(player);

// The game as it stands, in an order that doesn't depend on how it was come by: the same for a game played here and
//  for that game loaded.
const snapshot = (): any => {
  const players = game.players.entries() as any[],
    [anyCity] = game.cities.entries(),
    world = anyCity?.tile().map() ?? null,
    result = game.gameResult.get();

  return {
    turn: game.turn.value(),
    year: game.year.value(),
    result:
      result === null
        ? null
        : {
            reason: result.reason(),
            winner: result.winner() ? civilizationOf(result.winner()) : null,
            turn: result.turn(),
          },
    world:
      world === null
        ? null
        : {
            generatorId: world.generatorId(),
            width: world.width(),
            height: world.height(),
            wraps: [world.wrapsX(), world.wrapsY()],
            // A corner, the corner across from it, a west tile, a north tile and an inland one.
            neighbours: [
              [0, 0],
              [world.width() - 1, world.height() - 1],
              [0, world.height() >> 1],
              [world.width() >> 1, 0],
              [world.width() >> 1, world.height() >> 1],
            ].map(([x, y]) => world.get(x, y).getNeighbours().length),
          },
    goodyHuts: game.goodyHuts.entries().length,
    // Every record of an objective the game holds, a defeated player's included.
    objectiveRecords: game
      .extension(playerObjectives)
      .entries()
      .map((record: any) => [record.objective(), record.status()]),
    // How many landmarks are defined in the game, and how many keys of a player's data are `landmarks`.
    landmarks: landmarks(game).length,
    // What the officers, the allies, the armies and the Emperor are up to.
    mechanics: {
      officers: mechanicsOf(game)
        .officers.registry()
        .entries()
        .map((officer: any) => [
          officer.officer(),
          officer.player() && civilizationOf(officer.player()),
          officer.captor() && civilizationOf(officer.captor()),
          mechanicsOf(game).officers.stateOf(officer),
          officer.loyalty(),
        ]),
      notes: mechanicsOf(game)
        .alliances.notes()
        .entries()
        .map((note: any) => [
          note.kind(),
          civilizationOf(note.from()),
          civilizationOf(note.to()),
          note.turn(),
        ]),
      depots: mechanicsOf(game)
        .supply.depots()
        .map((depot: any) => [
          depot.tile().x(),
          depot.tile().y(),
          civilizationOf(depot.player()),
        ]),
      short: (game.units.entries() as any[])
        .map((unit) => [unit.id(), mechanicsOf(game).supply.turnsShort(unit)])
        .filter(([, turns]) => turns > 0),
      emperor: mechanicsOf(game)
        .tokens.registry()
        .entries()
        .map((held: any) => [
          held.token(),
          held.city()?.name() ?? null,
          held.player() && civilizationOf(held.player()),
        ]),
    },
    landmarkKeys: game.additionalData
      .getByType(Player)
      .filter((additionalData: any) => additionalData.key() === 'landmarks')
      .length,
    wonders: game.wonders.entries().map(named),
    governments: game.availableGovernments
      .entries()
      .map((Government: any) => Government.name)
      .sort(),
    // What a host warns of when it loads a save: a rule set naming a rule that isn't registered, and the like.
    ruleSetProblems: game.ruleSets.validate(),
    // How much of the world each player has seen.
    seen: players.map(
      (player) => game.playerWorlds.getByPlayer(player).entries().length
    ),
    players: players.map((player) => ({
      civilization: civilizationOf(player),
      leader: named(player.civilization().leader()),
      barbarian: isBarbarian(player),
      gold: game.playerTreasuries.getByPlayerAndType(player, Gold).value(),
      // What the player's client is sent of their objectives: each step, how it stands and when it was done.
      objectives: playerObjectivesOf(player, game).map(
        ({ id, status, completedTurn, progress, condition }: any) => ({
          id,
          status,
          completedTurn,
          progress,
          // Which cities it is about, by id, and what the page is told each is called.
          condition,
        })
      ),
      // What the player's client is sent of the map's landmarks: each one they have seen a tile of, with those
      //  tiles and no others.
      landmarks: playerLandmarksOf(player).map(({ id, kind, tiles }: any) => [
        id,
        kind,
        tiles.map(({ x, y }: any) => `${x},${y}`).join(' '),
      ]),
      government: named(game.playerGovernments.getByPlayer(player).current()),
      advances: game.playerResearch
        .getByPlayer(player)
        .complete()
        .map(named)
        .sort(),
      cities: game.cities
        .getByPlayer(player)
        .map((city: any) => ({
          name: city.name(),
          at: [city.tile().x(), city.tile().y()],
          size: game.cityGrowth.getByCity(city).size(),
          trade: yieldOf(city, 'Trade'),
          research: yieldOf(city, 'Research'),
          improvements: game.cityImprovements.getByCity(city).map(named).sort(),
        }))
        .sort((a: any, b: any) => (a.name < b.name ? -1 : 1)),
      units: game.units
        .getByPlayer(player)
        .map(
          (unit: any) => `${named(unit)}@${unit.tile().x()},${unit.tile().y()}`
        )
        .sort(),
    })),
    relations: players.flatMap((player, index) =>
      players
        .slice(index + 1)
        .map((other) => [
          civilizationOf(player),
          civilizationOf(other),
          treatyLevel(diplomacyDependencies(game), player, other),
        ])
    ),
  };
};

const out: any = {
    mode,
    plugins: plugins.length,
    loadFailures,
    over: [] as any[],
    builtKinds: {} as { [kind: string]: number },
    founded: [] as string[],
  },
  // The scenario's, and not its chapters' own as well.
  ownUnits = UNITS.map(([UnitType]: [any]) => UnitType.name),
  allowedImprovements = [
    ...Object.keys(OwnImprovements),
    ...CIV1_IMPROVEMENTS_KEPT.map((Improvement: any) => Improvement.name),
  ];

// Every landmark a player comes upon, as core-landmark says so: who, which, and on which turn.
out.discovered = [] as [string, string, number][];
game.rules.register(
  new LandmarkDiscovered(
    new Effect((player: any, landmark: any): void => {
      out.discovered.push([
        civilizationOf(player),
        landmark.id,
        game.turn.value(),
      ]);
    })
  )
);

// What the plugins left in the game's registries, before anyone is seated.
out.registries = {
  civilizations: game.civilizations.entries().map(typeNameOf).sort(),
  advances: game.advances.entries().map(typeNameOf).sort(),
  buildItems: game.availableCityBuildItems.entries().map(typeNameOf).sort(),
};

// Migrants that stand where they stood a turn ago with nothing in hand (no road, irrigation or mine being built):
//  how many turns running, for each, and the longest any stood so.
const standing = new Map<any, { at: any; turns: number }>();

// What a city makes of one kind of yield a turn.
const yieldOf = (city: any, kind: string): number =>
  Math.round(
    city
      .yields()
      .filter((cityYield: any) => named(cityYield) === kind)
      .reduce((total: number, cityYield: any) => total + cityYield.value(), 0) *
      100
  ) / 100;

out.researchByTurn = {} as { [turn: number]: number[] };
out.citiesByTurn = {} as { [turn: number]: number[] };
out.goldByTurn = {} as { [turn: number]: number[] };
out.taxesByTurn = {} as { [turn: number]: number[] };
out.advancesByTurn = {} as { [turn: number]: number[] };
out.migrants = { longestIdle: 0, idleOverThree: 0 };
// How long each turn took, in milliseconds, and the most memory the process held, in megabytes.
out.turnMs = [] as number[];
out.peakMb = 0;
out.unitsByTurn = {} as { [turn: number]: number };

let turnBegan = Date.now();

const watchMigrants = (): void => {
  (game.units.entries() as any[])
    .filter((unit) => named(unit) === 'Migrants' && !unit.destroyed())
    .forEach((unit): void => {
      const seen = standing.get(unit),
        working = Boolean(unit.busy());

      if (seen === undefined || seen.at !== unit.tile() || working) {
        standing.set(unit, { at: unit.tile(), turns: 0 });

        return;
      }

      seen.turns++;

      if (seen.turns === 4) {
        out.migrants.idleOverThree++;
      }

      out.migrants.longestIdle = Math.max(out.migrants.longestIdle, seen.turns);
    });
};

// What the rules make of the scenario's numbers, asked of the game as it stands at the end: what each thing costs a
//  city, what each unit is, what research costs, and what the scenario's buildings do in each city that has one.
const facts = (): any => {
  const BuildItem = require('@civ-clone/core-city-build/BuildItem').default,
    AdvanceBase = require('@civ-clone/core-science/Advance').default,
    civ1Units = require('@civ-clone/civ1-unit/buildOrder').default,
    civ1Improvements =
      require('@civ-clone/civ1-city-improvement/buildOrder').default,
    ResearchCost = require('@civ-clone/core-science/Rules/Cost').default,
    RateMultiplier =
      require('@civ-clone/civ1-science/Rules/Research/RateMultiplier').default,
    CatchUp = require('@civ-clone/civ1-science/Rules/Research/CatchUp').default,
    {
      Unhappiness,
      CityImprovementContent,
    } = require('@civ-clone/civ1-city-happiness/Yields'),
    {
      growthLimits,
    } = require('@civ-clone/civ1-city-improvement/lib/growthLimit'),
    { Road } = require('@civ-clone/civ1-world/TileImprovements'),
    [city] = game.cities.entries(),
    sum = (yields: any[], Type: any): number =>
      yields
        .filter((cityYield) => cityYield instanceof Type)
        .reduce((total, cityYield) => total + cityYield.value(), 0);

  if (!city) {
    return null;
  }

  const player = city.player(),
    research = game.playerResearch.getByPlayer(player),
    rivers = (city.tile().map().entries() as any[]).filter(
      (tile) =>
        named(tile.terrain()) === 'River' &&
        !game.tileImprovements
          .getByTile(tile)
          .some((improvement: any) => improvement instanceof Road)
    );

  return {
    costs: Object.fromEntries(
      (game.availableCityBuildItems.entries() as any[]).map((Item) => [
        typeNameOf(Item),
        new BuildItem(Item, city, game.rules).cost().value(),
      ])
    ),
    units: Object.fromEntries(
      UNITS.map(([UnitType]: [any]) => {
        const unit = new UnitType(null, player, city.tile(), game.rules);

        return [
          UnitType.name,
          [
            unit.attack().value(),
            unit.defence().value(),
            unit.movement().value(),
            ...(typeof unit.capacity === 'function'
              ? [unit.capacity().value()]
              : []),
          ],
        ];
      })
    ),
    research: {
      known: research.complete().length,
      rateMultiplier: game.rules.process(RateMultiplier, research),
      catchUp: game.rules.process(CatchUp, research),
      nextCosts: game.rules.process(
        ResearchCost,
        game.advances.entries()[0],
        research
      ),
    },
    // Entries about anything a game no longer has: an advance, or something a city could build.
    requirementsAboutCut: (game.requirements.entries() as any[])
      .filter((entry) =>
        [entry.subject, ...entry.targets].some(
          (thing: any) =>
            typeof thing === 'function' &&
            ((Object.prototype.isPrototypeOf.call(AdvanceBase, thing) &&
              !game.advances.entries().includes(thing)) ||
              ([...civ1Units, ...civ1Improvements].includes(thing) &&
                !game.availableCityBuildItems.entries().includes(thing)))
        )
      )
      .map((entry) => entry.id),
    // Civilization's table of size caps, which is every game's, and its rule that reads it, which isn't in this one.
    growthLimits: growthLimits.length,
    sizeCapRules: game.rules
      .entries()
      .filter((rule: any) =>
        rule.descriptions().some(({ type }: any) => type === 'size_limit')
      ).length,
    // A city smaller than 12 grown to that size by hand, with no Aqueduct: it stays there. Not simply the first
    //  city, which has sometimes grown past 12 by itself by the end of the game.
    grownTo: ((): number => {
      const growth = (game.cities.entries() as any[])
        .filter((other) => !other.destroyed())
        .map((other) => game.cityGrowth.getByCity(other))
        .find((other: any) => other.size() < 12);

      while (growth.size() < 12) {
        growth.grow();
      }

      return growth.size();
    })(),
    firstBuildDefender:
      game.rules.getById('three-kingdoms:city/created/first-build-defender') !==
      null,
    // Whether the rule made from the scenario's entry lets a road be built on each River tile that has none.
    roadOnRiver: rivers.map((tile) =>
      game.requirements
        .rulesFor(ROAD_ON_RIVER)
        .some((rule: any) => rule.validate(tile, Road, player))
    ),
    civ1RoadOnRiver: game.requirements.getById(CIV1_ROAD_ON_RIVER) !== null,
    cities: (game.cities.entries() as any[]).map((other) => {
      const yields = other.yields(),
        improvements = game.cityImprovements.getByCity(other).map(named);

      return {
        name: other.name(),
        size: game.cityGrowth.getByCity(other).size(),
        improvements,
        unhappy: sum(yields, Unhappiness),
        content: sum(yields, CityImprovementContent),
      };
    }),
  };
};

let started = false,
  turnsPlayed = 0,
  finished = false;

// What a test has happen in the game, through the engine's own rules (`THREE_KINGDOMS_SCRIPT`, as JSON): each step
//  at the start of its turn, in the order given.
// - `{ turn, take: 'Ye', by: 'Wei' }`: the city on the tile where the scenario opens `take` is captured by `by`, as
//    `City#capture` has it, with everything Civilization's rules do to a captured city.
// - `{ turn, destroy: 'Ye', by: 'Shu' }`: that city is destroyed, as `City#destroy` has it.
// - `{ turn, found: 'Ye', by: 'Hebei', name: 'Ye' }`: `by` founds a city called `name` on that tile, where none
//    stands. With `at: { x, y }` it is on that tile instead, and called `name`, or `found` without one.
// - `{ turn, raise: 'TowerShip', count: 3, by: 'Wu' }`: that many of one of the scenario's units, at a city of `by`'s.
//    They are made and not built: `builders` says which of its cities could build one.
// - `{ turn, defeat: 'Wei', by: 'Hebei' }`: every city of the power is captured by `by`, and its units are destroyed.
// What each did is told in `script`: the city's size before and after, whether it still stands, the person's gold
//  before and after, and how each of their objectives stands.
type Step = {
  turn: number;
  by: string;
  take?: string;
  destroy?: string;
  found?: string;
  at?: { x: number; y: number };
  name?: string;
  defeat?: string;
  raise?: string;
  count?: number;
};

const SCRIPT: Step[] = JSON.parse(process.env.THREE_KINGDOMS_SCRIPT ?? '[]'),
  playerOf = (who: string): any =>
    (game.players.entries() as any[]).find(
      (player) => civilizationOf(player) === who
    ),
  goldOf = (who: string | null): number | null => {
    const player = who === null ? undefined : playerOf(who);

    return player === undefined
      ? null
      : game.playerTreasuries.getByPlayerAndType(player, Gold).value();
  },
  cityOn = (name: string): any => {
    const { at } = scenario.seats
      .flatMap((seat: any) => seat.cities)
      .find((city: any) => city.name === name);

    return (game.cities.entries() as any[]).find(
      (city) =>
        !city.destroyed() &&
        city.tile().x() === at.x &&
        city.tile().y() === at.y
    );
  },
  sizeOf = (city: any): number => game.cityGrowth.getByCity(city).size();

out.script = [] as any[];

const runScript = (): void =>
  SCRIPT.filter(({ turn: at }) => at === game.turn.value()).forEach(
    (step): void => {
      const by = playerOf(step.by),
        told: any = { ...step, gold: [goldOf(PERSON)] };

      if (step.take !== undefined) {
        const city = cityOn(step.take);

        told.city = city.id();
        told.from = civilizationOf(city.player());
        told.size = [sizeOf(city)];
        city.capture(by);
        told.size.push(sizeOf(city));
        told.destroyed = city.destroyed();
        told.holder = civilizationOf(city.player());
      }

      if (step.destroy !== undefined) {
        const city = cityOn(step.destroy);

        told.city = city.id();
        city.destroy(by);
        told.destroyed = city.destroyed();
        told.standing = cityOn(step.destroy) !== undefined;
      }

      if (step.found !== undefined) {
        const { at } =
            step.at !== undefined
              ? { at: step.at }
              : scenario.seats
                  .flatMap((seat: any) => seat.cities)
                  .find((city: any) => city.name === step.found),
          [anyCity] = game.cities.entries(),
          city = new City(
            by,
            anyCity.tile().map().get(at.x, at.y),
            step.name ?? step.found,
            game.rules,
            game.workedTiles
          );

        told.city = city.id();
        told.registered = game.cities.entries().includes(city);
        told.holder = civilizationOf(city.player());
      }

      if (step.raise !== undefined) {
        const [home] = game.cities.getByPlayer(by) as any[];

        for (let made = 0; made < (step.count ?? 1); made++) {
          // Registered by the engine's own rule for a unit made.
          new (Units as any)[step.raise](home, by, home.tile(), game.rules);
        }

        told.builders = (game.cities.getByPlayer(by) as any[])
          .filter((city) =>
            game.cityBuilds
              .getByCity(city)
              .available()
              .some((item: any) => item.item() === (Units as any)[step.raise!])
          )
          .map((city) => city.name());
        told.owned = (game.units.getByPlayer(by) as any[]).filter(
          (unit) => named(unit) === step.raise
        ).length;
      }

      if (step.defeat !== undefined) {
        const defeated = playerOf(step.defeat);

        (game.cities.getByPlayer(defeated) as any[])
          .filter((city) => !city.destroyed())
          .forEach((city) => city.capture(by));
        (game.units.getByPlayer(defeated) as any[])
          .filter((unit) => !unit.destroyed())
          .forEach((unit) => unit.destroy(by));
        told.stillPlaying = game.players.entries().includes(defeated);
      }

      told.gold.push(goldOf(PERSON));
      told.objectives =
        PERSON === null || playerOf(PERSON) === undefined
          ? null
          : playerObjectivesOf(playerOf(PERSON), game).map(
              ({ status, completedTurn }: any) => [status, completedTurn]
            );
      out.script.push(told);
    }
  );

const writeSave = (): void => {
  const saved = snapshot(),
    written = save(game, {
      name: 'three-kingdoms',
      describeClient: (client: unknown) => ({
        kind: 'ai',
        module: named(client),
      }),
    });

  writeFileSync(file!, JSON.stringify({ file: written, saved }));
  out.saved = { bytes: JSON.stringify(written).length };
};

const finish = (more: any = {}): void => {
  if (finished) {
    return;
  }

  finished = true;

  let last: any = null;

  try {
    last = snapshot();
  } catch (error) {
    problem('snapshot', error);
  }

  try {
    out.facts = facts();
  } catch (error) {
    problem('facts', error);
  }

  // Anything in play that isn't the scenario's: a unit of Civilization's, or a building it took off the list.
  out.strangers =
    last === null
      ? null
      : [
          ...new Set(
            last.players.flatMap((player: any) => [
              ...player.units
                .map((unit: string) => unit.split('@')[0])
                .filter((unit: string) => !ownUnits.includes(unit)),
              ...player.cities
                .flatMap((city: any) => city.improvements)
                .filter(
                  (improvement: string) =>
                    !allowedImprovements.includes(improvement)
                ),
            ])
          ),
        ];

  // Written here and now, in as many pieces as it takes, and only then left: a pipe takes 64 KB at a time on some
  //  systems, what is printed is more, and `process.stdout.write` would leave the rest unwritten at the exit.
  const printed = Buffer.from(
    `\n${JSON.stringify({ ...out, ...more, last, turnsPlayed, problems })}\n`
  );

  for (let written = 0; written < printed.length; ) {
    try {
      written += writeSync(1, printed, written);
    } catch (error) {
      // The pipe is full until the test has read some of it.
      if ((error as NodeJS.ErrnoException).code !== 'EAGAIN') {
        throw error;
      }
    }
  }

  process.exit(0);
};

engine.on('game:over', (result: any): void => {
  out.over.push({
    reason: result.reason(),
    winner: result.winner() ? civilizationOf(result.winner()) : null,
    turn: game.turn.value(),
    year: game.year.value(),
  });

  // Told once whatever else hears of the ending has. Nothing in the engine stops a game that is over: that is its
  //  host's to do, and here it is done by leaving, with the game saved as it ended if that was asked for
  //  (`THREE_KINGDOMS_SAVE_AT_END`).
  setTimeout((): void => {
    try {
      if (mode === 'play' && process.env.THREE_KINGDOMS_SAVE_AT_END) {
        writeSave();
      }
    } catch (error) {
      problem('save', error);
    }

    finish();
  }, 50);
});

engine.on('city:created', (city: any): void => {
  if (started) {
    out.founded.push(`${civilizationOf(city.player())}: ${city.name()}`);
  }
});

engine.on('unit:created', (unit: any): void => {
  if (started) {
    out.builtKinds[named(unit)] = (out.builtKinds[named(unit)] ?? 0) + 1;
  }
});

engine.on('city-improvement:created', (improvement: any): void => {
  if (started) {
    out.builtKinds[named(improvement)] =
      (out.builtKinds[named(improvement)] ?? 0) + 1;
  }
});

engine.on('player:spawned', (player: any): void => {
  if (game.clients.getBy('player', player).length === 0) {
    game.clients.register(clientFor(player));
  }
});

// Each turn's start: the first of a new game is where the opening is looked at, and the one after the last asked for
//  is where the game is saved, or left.
engine.on('turn:start', (): void => {
  try {
    if (mode === 'play' && !started) {
      out.opening = snapshot();
    }

    if (started) {
      out.turnMs.push(Date.now() - turnBegan);
    }

    turnBegan = Date.now();
    out.peakMb = Math.max(
      out.peakMb,
      Math.round(process.memoryUsage().rss / 1048576)
    );
    out.unitsByTurn[game.turn.value()] = game.units.entries().length;
    started = true;

    watchMigrants();
    out.researchByTurn[game.turn.value()] = game.players
      .entries()
      .map((player: any) =>
        game.cities
          .getByPlayer(player)
          .reduce(
            (total: number, city: any) => total + yieldOf(city, 'Research'),
            0
          )
      );
    game.players.entries().forEach((player: any, index: number): void => {
      const known = new Set(
        game.playerResearch.getByPlayer(player).complete().map(named)
      );

      known.delete('FutureTechnology');
      out.advancesByTurn[game.turn.value()] ??= [];
      out.advancesByTurn[game.turn.value()][index] = known.size;
    });
    out.citiesByTurn[game.turn.value()] = game.players
      .entries()
      .map((player: any) => game.cities.getByPlayer(player).length);
    out.goldByTurn[game.turn.value()] = game.players
      .entries()
      .map((player: any) =>
        game.playerTreasuries.getByPlayerAndType(player, Gold).value()
      );
    // What each player's cities make in taxes this turn, before anything is paid for.
    out.taxesByTurn[game.turn.value()] = game.players
      .entries()
      .map((player: any) =>
        Math.round(
          game.cities
            .getByPlayer(player)
            .reduce(
              (total: number, city: any) => total + yieldOf(city, 'GoldYield'),
              0
            )
        )
      );

    if (turnsPlayed === TURNS) {
      if (mode === 'play') {
        writeSave();
      }

      finish();
    }

    runScript();

    turnsPlayed++;
  } catch (error) {
    problem('turn:start', error);
    finish();
  }
});

// A game that stops moving is told as it stands.
setTimeout(
  (): void => finish({ timedOut: true }),
  Number(process.env.THREE_KINGDOMS_TIMEOUT ?? 300000)
);

if (loadFailures.length > 0) {
  finish();
} else if (mode === 'play') {
  engine.on('engine:start', (): void => {
    engine.registerPlugins(manifest);
    registerClasses(game);
    registerHostClasses();

    const [, , Level] = game.availableDifficulties.sorted();

    if (Level) {
      game.difficulty.set(Level);
    }

    // The seats, as a host seats them: each a player with its civilization and leader set, and a computer player's
    //  client, registered before the player is.
    scenario.seats
      .slice(
        0,
        Number(process.env.THREE_KINGDOMS_SEATS ?? scenario.seats.length)
      )
      .forEach(({ civilization, leaders }: any): void => {
        const player = new Player(),
          seated = new civilization(game.attributes, game.cityNames);

        player.setCivilization(seated);
        seated.setLeader(new leaders[0](game.traits));

        game.clients.register(clientFor(player));
        game.players.register(player);
      });
  });

  engine.setOption('players', scenario.seats.length);
  // Asked for, and ignored: the world is the scenario's map.
  engine.setOption('width', 60);
  engine.setOption('height', 40);

  engine.start();
  engine.emit('plugins:load:end');
} else {
  try {
    const { file: written, saved } = JSON.parse(readFileSync(file!, 'utf8'));

    registerClasses(game);
    registerHostClasses();
    engine.registerPlugins(manifest);

    hydrate(written, game);

    game.players
      .entries()
      .forEach((player: any) => game.clients.register(clientFor(player)));

    engine.emit('game:loaded', written.meta);

    out.loaded = snapshot();
    out.sameAsSaved = JSON.stringify(out.loaded) === JSON.stringify(saved);

    if (!out.sameAsSaved) {
      out.savedWas = saved;
    }

    // A game that had ended is looked at and left, as a host shows its ending and plays no more of it.
    if (game.gameResult.get() !== null) {
      out.loadedOver = true;
      finish();
    }

    // Resumed as a host resumes it: the turn handed back to whoever was taking it, or started.
    const [current] = game.currentPlayers.entries();

    started = true;

    if (!current) {
      engine.emit('turn:start', game.turn.value());
    } else {
      game.clients
        .getByPlayer(current)
        .takeTurn()
        .catch((error: Error) => problem('takeTurn', error))
        .finally((): void => engine.emit('player:turn-end', current));
    }
  } catch (error) {
    problem('load', error);
    finish();
  }
}
