// One chapter played on Civilization's real rules with no renderer, for `play.test.ts` and by hand. Each game is a process
//  of its own, since plugins can't be unloaded.
//
//   play <file> [turns]   a new game, played to its end or for that many turns, then saved to <file>
//   load <file> [turns]   that save loaded, and played on
//
// `RED_CLIFFS_PERSON` says how the person's side plays: `autopilot` (the default), `idle`, which only ends its
//  turns, or `computer`. `RED_CLIFFS_SEED` is which game it is. The last line it prints is what it saw, as JSON.
//
// It does what a host does, in outline: the plugins are imported in the order of their names, then the engine is
//  started with the chapter's seats. It isn't web-renderer's worker, which does more, so what passes here still has to
//  be played there.
import { dirname, join } from 'path';
import { existsSync, readFileSync, writeFileSync, writeSync } from 'fs';

// Before any engine module is evaluated: the rolls follow from the seed. How a game goes needn't be the same twice for all
//  that, as the players' turns wait on timers.
let seed = Number(process.env.RED_CLIFFS_SEED ?? 1) >>> 0;

Math.random = (): number => {
  seed = (seed + 0x6d2b79f5) >>> 0;

  let t = seed;

  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Problem = { turn: number; kind: string; message: string; stack: string };

const [mode, file, turnsAsked] = process.argv.slice(2),
  TURNS = Number(turnsAsked ?? 90),
  ROOT = join(__dirname, '..', '..', '..', '..'),
  // The plugins web-renderer's set `civ1` names, which a chapter's set extends, and the chapters' shared package.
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
    '@civ-clone/three-kingdoms-red-cliffs',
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

let underWay = false;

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
process.on('uncaughtException', (error) => {
  problem('uncaughtException', error);

  // Before a game is under way there is nothing left to go on with, and nobody to say so.
  if (!underWay) {
    process.stderr.write(`${error.stack ?? error}\n`);
    process.exit(1);
  }
});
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
  Player = require('@civ-clone/core-player/Player').default,
  Client = require('@civ-clone/core-client/Client').default,
  SimpleAIClient =
    require('@civ-clone/simple-ai-client/SimpleAIClient').default,
  Barbarian =
    require('@civ-clone/base-civilization-barbarian/Barbarian').default,
  { Attila } = require('@civ-clone/base-civilization-barbarian/Leaders'),
  { playerObjectivesOf } = require('@civ-clone/core-objective'),
  { RED_CLIFFS } = require('../../redCliffs/setting'),
  { beforeTurn, registerAutopilot } = require('./redCliffsPilot');

const game = defaultGame,
  { scenario } = RED_CLIFFS.opening,
  chapterId = scenario.id,
  PERSON = process.env.RED_CLIFFS_PERSON ?? 'autopilot',
  named = (value: unknown): string =>
    value ? typeNameOf((value as object).constructor) : '',
  civilizationOf = (player: any): string =>
    typeNameOf(player.civilization().sourceClass()),
  isPerson = (player: any): boolean => civilizationOf(player) === 'Shu';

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

// The person's client, which the rules that ask whether a person plays find (`isHuman`): its turns are taken for it.
class StandIn extends Client {
  private _plays: any;

  constructor(player: any) {
    super(player);

    this._plays = new SimpleAIClient(player);
  }

  chooseFromList(meta: any): Promise<any> {
    return this._plays.chooseFromList(meta);
  }

  async takeTurn(): Promise<any> {
    if (PERSON === 'idle') {
      return;
    }

    beforeTurn(game, this.player());

    return this._plays.takeTurn();
  }
}

if (PERSON === 'autopilot') {
  registerAutopilot(game, isPerson);
}

const clientFor = (player: any): any =>
  PERSON !== 'computer' && isPerson(player)
    ? new StandIn(player)
    : new SimpleAIClient(player);

// The game as it stands, the same for a game played here and for that game loaded.
const snapshot = (): any => {
  const result = game.gameResult.get();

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
    ruleSetProblems: game.ruleSets.validate(),
    players: game.players.entries().map((player: any) => ({
      civilization: civilizationOf(player),
      leader: named(player.civilization().leader()),
      seen: game.playerWorlds.getByPlayer(player).entries().length,
      objectives: playerObjectivesOf(player, game).map(
        ({ id, status, completedTurn, progress }: any) => ({
          id: id.replace(`${scenario.id}-`, ''),
          status,
          completedTurn,
          progress,
        })
      ),
      cities: game.cities
        .getByPlayer(player)
        .map((city: any) => city.name())
        .sort(),
      units: game.units
        .getByPlayer(player)
        .map(
          (unit: any) =>
            `${named(unit)}@${unit.tile().x()},${unit.tile().y()}:${
              unit.hitPoints()[0]
            }`
        )
        .sort(),
    })),
  };
};

const out: any = {
  chapter: chapterId,
  mode,
  loadFailures,
  byTurn: [] as any[],
  told: [] as any[],
  turnMs: [] as number[],
};

const LETTERS: { [name: string]: string } = {
    Refugees: 'r',
    FireBoat: 'F',
    TowerShip: 'T',
    Lancer: 'L',
    Halberdier: 'H',
    Crossbowman: 'C',
  },
  // The field, a letter a tile: terrain, or who is on it (`!` for a leader).
  draw = (): string => {
    const world = game.units.entries()[0]?.tile().map();

    return Array.from({ length: scenario.map.height }, (_, y) =>
      Array.from({ length: scenario.map.width }, (_, x) => {
        const tile = world.get(x, y),
          [unit] = game.units.getByTile(tile),
          city = game.cities.getByTile(tile);

        return unit
          ? LETTERS[named(unit)] ?? '!'
          : city
          ? '@'
          : { Grassland: '.', Plains: '.', River: '~', Ocean: ' ' }[
              named(tile.terrain())
            ] ??
            named(tile.terrain())[0]!
              .toLowerCase()
              .replace('h', '^')
              .replace('f', '%')
              .replace('s', ',');
      }).join('')
    ).join('\n');
  };

let started = false,
  finished = false,
  turnsPlayed = 0,
  turnBegan = Date.now();

const writeSave = (): void => {
  const saved = snapshot(),
    written = save(game, {
      name: chapterId,
      describeClient: (client: unknown) => ({
        kind: 'ai',
        module: named(client),
      }),
    });

  writeFileSync(file!, JSON.stringify({ file: written, saved }));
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

engine.on('game:over', (): void => {
  setTimeout((): void => finish(), 20);
});

[
  'alliance:made',
  'alliance:joined-war',
  'scenario:arrived',
  'fire:out',
  'red-cliffs:people-safe',
  'red-cliffs:army-crossed',
  'city:captured',
].forEach((event): void => {
  engine.on(event, (...args: any[]): void => {
    out.told.push([
      turn(),
      event,
      ...args.map((value) =>
        Array.isArray(value)
          ? value.length
          : typeof value?.name === 'function'
          ? value.name()
          : ''
      ),
    ]);
  });
});

engine.on('turn:start', (): void => {
  try {
    if (!started) {
      out.opening = snapshot();
    } else {
      out.turnMs.push(Date.now() - turnBegan);
    }

    started = true;
    turnBegan = Date.now();
    out.byTurn.push([
      game.turn.value(),
      ...game.players
        .entries()
        .map((player: any) => game.units.getByPlayer(player).length),
    ]);

    if (process.env.RED_CLIFFS_SCENE) {
      finish({
        scene:
          require('./redCliffsScenes').SCENES[process.env.RED_CLIFFS_SCENE](
            game
          ),
      });
    }

    if (process.env.RED_CLIFFS_DRAW) {
      writeSync(2, `\n${game.turn.value()}\n${draw()}\n`);
    }

    if (turnsPlayed === TURNS) {
      if (mode === 'play') {
        writeSave();
      }

      finish();
    }

    turnsPlayed++;
  } catch (error) {
    problem('turn:start', error);
    finish();
  }
});

// The engine rolls its own dice, seeded from the clock as it is loaded. A loaded game goes on with its own.
game.rng.restore(Number(process.env.RED_CLIFFS_SEED ?? 1) >>> 0, 0);

underWay = true;

// A game that stops moving is told as it stands.
setTimeout((): void => finish({ timedOut: true }), 120000);

if (loadFailures.length > 0) {
  finish();
} else if (mode === 'play') {
  engine.on('engine:start', (): void => {
    engine.registerPlugins(manifest);
    registerClasses(game);
    registerHostClasses();

    const Level =
      game.availableDifficulties.sorted()[
        Number(process.env.RED_CLIFFS_LEVEL ?? 2)
      ];

    game.difficulty.set(Level);

    scenario.seats.forEach(({ civilization, leaders }: any): void => {
      const player = new Player(),
        seated = new civilization(game.attributes, game.cityNames);

      player.setCivilization(seated);
      seated.setLeader(new leaders[0](game.traits));

      game.clients.register(clientFor(player));
      game.players.register(player);
    });
  });

  engine.setOption('players', scenario.seats.length);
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

    started = true;

    const [current] = game.currentPlayers.entries();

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
