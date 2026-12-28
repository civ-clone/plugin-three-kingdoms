import * as Civilizations from '../Civilizations';
import {
  LANDMARKS,
  LANDMARK_KINDS,
  LANDMARK_PREFIX,
  LANDMARK_RULES,
  defineMapLandmarks,
  registerLandmarks,
} from '../landmarks';
import {
  LANDMARK_ID,
  LandmarkDefinition,
  LandmarkTile,
  checkDefinitions,
  landmarkById,
  landmarks,
  landmarksAt,
  playerLandmarksOf,
} from '@civ-clone/core-landmark';
import scenario, { HOME_REGIONS } from '../scenario';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { Seat } from '@civ-clone/core-scenario';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import World from '@civ-clone/core-world/World';
import { execFileSync } from 'child_process';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { readFileSync } from 'fs';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { resolve } from 'path';
import { save } from '@civ-clone/core-save-game/save';
import { sites } from '../map';

const { Hebei, Shu, Wei, Wu } = Civilizations,
  { map } = scenario,
  rows = map.terrain.trim().split(/\s+/),
  letterAt = ({ x, y }: LandmarkTile): string => rows[y]![x]!,
  key = ({ x, y }: LandmarkTile): string => `${x},${y}`,
  named = (name: string): LandmarkDefinition => {
    const landmark = LANDMARKS.find(
      ({ id }) => id === `${LANDMARK_PREFIX}${name}`
    );

    expect(landmark, name).to.not.equal(undefined);

    return landmark!;
  },
  ofKind = (...kinds: string[]): LandmarkDefinition[] =>
    LANDMARKS.filter(({ kind }) => kinds.includes(kind)),
  // Whether two tiles share a side.
  beside = (a: LandmarkTile, b: LandmarkTile): boolean =>
    Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1,
  touches = (a: LandmarkDefinition, b: LandmarkDefinition): boolean =>
    a.tiles.some((tile) => b.tiles.some((other) => beside(tile, other))),
  shares = (a: LandmarkDefinition, b: LandmarkDefinition): number => {
    const tiles = new Set(a.tiles.map(key));

    return b.tiles.filter((tile) => tiles.has(key(tile))).length;
  },
  // The names of those a tile is in, without what every id begins with.
  at = ({ x, y }: LandmarkTile): string[] =>
    LANDMARKS.filter(({ tiles }) =>
      tiles.some((tile) => tile.x === x && tile.y === y)
    ).map(({ id }) => id.slice(LANDMARK_PREFIX.length)),
  // Tiles as core-landmark is given what a player has seen: anything walked through whose tiles say where they are.
  seenTiles = (tiles: LandmarkTile[]) => ({
    forEach: (visit: (tile: { x(): number; y(): number }) => void): void =>
      tiles.forEach(({ x, y }) => visit({ x: () => x, y: () => y })),
  }),
  // What a power is sent of the landmarks having seen only its own country, as it has when the game opens.
  knownAtTheStart = (
    civilization: Seat['civilization']
  ): { [id: string]: number } => {
    const seen = new Set(HOME_REGIONS.get(civilization)!.map(key));

    return Object.fromEntries(
      LANDMARKS.map(({ id, tiles }): [string, number] => [
        id.slice(LANDMARK_PREFIX.length),
        tiles.filter((tile) => seen.has(key(tile))).length,
      ]).filter(([, count]) => count > 0)
    );
  };

/** A game with the landmarks' rule and listener and nothing else, which a save can be made of and loaded into. */
const newGame = (): Game => {
  const game = new Game();

  registerLandmarks(game);

  game.engine.registerPlugins({ '@civ-clone/three-kingdoms': 'test' });
  registerClasses(game);
  game.classes.register(...(Object.values(Civilizations) as any[]));

  return game;
};

/** The four powers seated in a game, with nothing placed. */
const seated = (game: Game = newGame()) => {
  const players = scenario.seats.map(({ civilization }): Player => {
    const player = new Player(game.rules);

    player.setCivilization(new civilization(game.attributes, game.cityNames));
    game.players.register(player);

    return player;
  });

  game.rules.process(Seated, null as unknown as World, players);

  return { game, players };
};

describe('three-kingdoms: the map’s landmarks', (): void => {
  it('are what tools/make-map.js makes of tools/china.js, from the map it makes', (): void => {
    expect(
      execFileSync(
        process.execPath,
        [
          resolve(__dirname, '../../../tools/make-map.js'),
          '--stdout',
          'landmarks',
        ],
        { encoding: 'utf8' }
      )
    ).to.equal(readFileSync(resolve(__dirname, '../landmarkData.ts'), 'utf8'));
  });

  it('are ones core-landmark takes for a world of 100 by 84, each under an id of the scenario’s own', (): void => {
    expect([map.width, map.height]).to.eql([100, 84]);
    expect(
      checkDefinitions(LANDMARKS, { width: map.width, height: map.height })
    ).to.eql([]);
    // And not for a world a tile narrower or shorter: the east and south edges are reached.
    expect(
      checkDefinitions(LANDMARKS, { width: map.width - 1, height: map.height })
    ).to.not.eql([]);
    expect(
      checkDefinitions(LANDMARKS, { width: map.width, height: map.height - 1 })
    ).to.not.eql([]);

    expect(LANDMARKS).to.have.lengthOf(45);
    expect(new Set(LANDMARKS.map(({ id }) => id)).size).to.equal(
      LANDMARKS.length
    );

    LANDMARKS.forEach(({ id, kind, tiles }): void => {
      expect(id).to.match(LANDMARK_ID);
      expect(id).to.match(/^three-kingdoms-[a-z]+(-[a-z]+)*$/);
      expect(LANDMARK_KINDS, id).to.include(kind);
      expect(tiles, id).to.not.be.empty;
      // No tile twice.
      expect(new Set(tiles.map(key)).size, id).to.equal(tiles.length);
    });
  });

  it('has several of every kind: rivers, ranges, plateaus, plains and basins, lakes and seas', (): void => {
    const count = (kind: string): number => ofKind(kind).length;

    expect(LANDMARK_KINDS.map((kind) => [kind, count(kind)])).to.eql([
      ['river', 17],
      ['mountain-range', 8],
      ['plateau', 3],
      ['plain', 4],
      ['basin', 3],
      ['lake', 5],
      ['sea', 4],
      ['gulf', 1],
    ]);
  });

  it('has every tile of a river on River, in one piece or, where the map broke it, in two a tile apart', (): void => {
    // The pieces a river's tiles make, joined across their sides, and how many tiles each has.
    const pieces = (tiles: LandmarkTile[]): LandmarkTile[][] => {
        const left = [...tiles],
          found: LandmarkTile[][] = [];

        while (left.length > 0) {
          const piece = [left.shift()!];

          for (const tile of piece) {
            for (let index = left.length - 1; index >= 0; index--) {
              if (beside(tile, left[index]!)) {
                piece.push(...left.splice(index, 1));
              }
            }
          }

          found.push(piece);
        }

        return found;
      },
      broken: { [id: string]: number[] } = {};

    ofKind('river').forEach(({ id, tiles }): void => {
      tiles.forEach((tile) => expect(letterAt(tile), id).to.equal('R'));
      expect(tiles.length, id).to.be.at.least(10);

      const found = pieces(tiles);

      if (found.length > 1) {
        broken[id.slice(LANDMARK_PREFIX.length)] = found.map(
          (piece) => piece.length
        );
      }

      // No piece is further from the rest than the one tile that was taken out between them: two steps.
      found.forEach((piece, index): void => {
        if (found.length === 1) {
          return;
        }

        expect(
          piece.some((tile) =>
            found.some(
              (other, otherIndex) =>
                otherIndex !== index &&
                other.some(
                  (near) =>
                    Math.abs(tile.x - near.x) + Math.abs(tile.y - near.y) === 2
                )
            )
          ),
          id
        ).to.equal(true);
      });
    });

    // A landmark is the river as the map draws it, and the map draws nine of the seventeen with a tile missing:
    //  where a river made a block of four River tiles with itself or another, the generator made one of them land
    //  again, and where the Yangtze meets Dongting Lake it runs through the lake. The map is not changed here, as a
    //  map that differs in any tile takes a new id.
    expect(broken).to.eql({
      'yellow-river': [108, 34],
      'jing-river': [13, 2],
      'zhang-river': [21, 2],
      'huai-river': [27, 6],
      'ying-river': [19, 2],
      'si-river': [7, 12],
      'yangtze-river': [95, 52],
      'min-river': [17, 1],
      'jialing-river': [19, 1],
    });
  });

  it('has every tile of a sea, a gulf or a lake on water, and no tile of water in two of them', (): void => {
    const waters = ofKind('sea', 'gulf', 'lake'),
      all = waters.flatMap(({ tiles }) => tiles);

    all.forEach((tile) => expect(letterAt(tile), key(tile)).to.equal('O'));
    expect(new Set(all.map(key)).size).to.equal(all.length);

    // Nearly all the map's water has a name: what hasn't is the ocean east and south of Taiwan.
    const water = rows.join('').split('O').length - 1,
      unnamed = rows.flatMap((row, y) =>
        [...row]
          .map((letter, x) => ({ x, y, letter }))
          .filter(
            ({ x, y, letter }) => letter === 'O' && at({ x, y }).length === 0
          )
      );

    expect(all.length + unnamed.length).to.equal(water);
    expect(unnamed.length).to.be.within(1, 120);
    unnamed.forEach(({ x, y }) => {
      expect(x, `${x},${y}`).to.be.at.least(91);
      expect(y, `${x},${y}`).to.be.at.least(67);
    });
  });

  it('has only Hills and Mountains in a range, and no water in a plateau, a plain or a basin', (): void => {
    ofKind('mountain-range').forEach(({ id, tiles }): void => {
      tiles.forEach((tile) => expect('HM', id).to.include(letterAt(tile)));
      expect(tiles.length, id).to.be.at.least(20);
      // And mountains among them.
      expect(tiles.map(letterAt), id).to.include('M');
    });

    ofKind('plateau', 'plain', 'basin').forEach(({ id, tiles }): void => {
      tiles.forEach((tile) => expect(letterAt(tile), id).to.not.equal('O'));
      expect(tiles.length, id).to.be.at.least(10);
    });

    // A plain is mostly open land and the rivers that cross it, and the high plateau is not.
    const open = ({ tiles }: LandmarkDefinition): number =>
      tiles.filter((tile) => 'GPR'.includes(letterAt(tile))).length /
      tiles.length;

    ofKind('plain', 'basin').forEach((landmark) =>
      expect(open(landmark), landmark.id).to.be.above(0.5)
    );
    expect(open(named('tibetan-plateau'))).to.be.below(0.2);
  });

  it('puts each where it is: the cities on their rivers and plains, and the rivers running to their seas', (): void => {
    const near = (
      city: keyof typeof sites,
      name: string,
      reach: number = 1
    ): void =>
      expect(
        named(name).tiles.some(
          ({ x, y }) =>
            Math.abs(x - sites[city].x) <= reach &&
            Math.abs(y - sites[city].y) <= reach
        ),
        `${String(city)} by ${name}`
      ).to.equal(true);

    // What a city stands in, and beside.
    expect(at(sites.Xuchang)).to.eql(['north-china-plain']);
    expect(at(sites.Ye)).to.eql(['north-china-plain']);
    expect(at(sites.Chengdu)).to.eql(['sichuan-basin']);
    expect(at(sites.Wancheng)).to.eql(['nanyang-basin']);
    near('Xuchang', 'ying-river');
    near('Luoyang', 'luo-river');
    near('Luoyang', 'yellow-river', 2);
    near('Ye', 'zhang-river');
    near('Jinyang', 'fen-river');
    near('Nanpi', 'hutuo-river');
    near('Xiapi', 'si-river');
    near('Chengdu', 'min-river');
    near('Langzhong', 'jialing-river');
    near('Nanzheng', 'han-river');
    near('Nanzheng', 'hanzhong-basin');
    near('Jiangzhou', 'yangtze-river');
    near('Baidi', 'yangtze-river');
    near('Jianye', 'yangtze-river');
    near('Chaisang', 'yangtze-river');
    near('Chaisang', 'poyang-lake', 2);
    near('Nanchang', 'gan-river');
    near('Wuxian', 'tai-lake', 2);

    // Where each river ends.
    [
      ['yellow-river', 'bohai-sea'],
      ['hutuo-river', 'bohai-sea'],
      ['huai-river', 'yellow-sea'],
      ['yangtze-river', 'east-china-sea'],
      ['pearl-river', 'south-china-sea'],
      ['xiang-river', 'dongting-lake'],
      ['gan-river', 'poyang-lake'],
    ].forEach(([river, water]) => {
      const [mouth] = named(river!).tiles.slice(-1);

      expect(
        named(water!).tiles.some((tile) => beside(tile, mouth!)),
        `${river}`
      ).to.equal(true);
    });
    // A river that joins another shares the tile they meet on, or ends beside it.
    [
      ['wei-river', 'yellow-river'],
      ['jing-river', 'wei-river'],
      ['luo-river', 'yellow-river'],
      ['fen-river', 'yellow-river'],
      ['zhang-river', 'hutuo-river'],
      ['ying-river', 'huai-river'],
      ['si-river', 'huai-river'],
      ['min-river', 'yangtze-river'],
      ['jialing-river', 'yangtze-river'],
    ].forEach(([river, into]) =>
      expect(
        shares(named(river!), named(into!)) > 0 ||
          touches(named(river!), named(into!)),
        `${river}`
      ).to.equal(true)
    );

    // The Han stops a tile short of the Yangtze on this map: where the two ran side by side, the generator made
    //  the tile between them land again, so that no four River tiles make a block. A landmark is the river as it is
    //  drawn, so the Han's ends there too, one tile of plain from the Yangtze's.
    const [mouth] = named('han-river').tiles.slice(-1);

    expect(shares(named('han-river'), named('yangtze-river'))).to.equal(0);
    expect(
      named('yangtze-river').tiles.some(
        ({ x, y }) => Math.abs(x - mouth!.x) + Math.abs(y - mouth!.y) === 2
      )
    ).to.equal(true);

    // A tile can be in several: the Yellow River crosses the North China Plain and the Loess Plateau, the Wei runs
    //  down the Guanzhong plain, and the Yangtze through the Sichuan Basin and the Jianghan plain.
    expect(
      shares(named('yellow-river'), named('north-china-plain'))
    ).to.be.above(20);
    expect(shares(named('yellow-river'), named('loess-plateau'))).to.be.above(
      10
    );
    expect(shares(named('wei-river'), named('guanzhong-plain'))).to.be.above(5);
    expect(shares(named('yangtze-river'), named('sichuan-basin'))).to.be.above(
      5
    );

    // The ranges lie between what they part: the Qinling north of the Hanzhong basin and south of Guanzhong, and
    //  the Taihang west of Ye.
    const middle = (name: string, axis: 'x' | 'y'): number =>
      named(name).tiles.reduce((sum, tile) => sum + tile[axis], 0) /
      named(name).tiles.length;

    expect(middle('qinling-mountains', 'y'))
      .to.be.above(middle('guanzhong-plain', 'y'))
      .and.below(middle('hanzhong-basin', 'y'));
    expect(middle('daba-mountains', 'y')).to.be.above(
      middle('hanzhong-basin', 'y')
    );
    expect(middle('taihang-mountains', 'x')).to.be.below(sites.Ye.x);
    expect(middle('bohai-sea', 'y')).to.be.below(middle('yellow-sea', 'y'));
    expect(middle('yellow-sea', 'y')).to.be.below(
      middle('east-china-sea', 'y')
    );
    expect(middle('east-china-sea', 'y')).to.be.below(
      middle('south-china-sea', 'y')
    );
    expect(middle('gulf-of-tonkin', 'x')).to.be.below(
      middle('south-china-sea', 'x')
    );
  });

  describe('what each power knows of them as the game opens', (): void => {
    it('is what lies in its own country, with only the tiles of it that are', (): void => {
      // Each landmark a power has seen any of, and how many of its tiles.
      expect(knownAtTheStart(Wei)).to.eql({
        'yellow-river': 28,
        'luo-river': 10,
        'fen-river': 2,
        'zhang-river': 2,
        'huai-river': 16,
        'ying-river': 12,
        'si-river': 19,
        'han-river': 12,
        'qinling-mountains': 16,
        'taihang-mountains': 17,
        'dabie-mountains': 5,
        'north-china-plain': 241,
        'nanyang-basin': 21,
        'yellow-sea': 3,
      });
      expect(knownAtTheStart(Hebei)).to.eql({
        'yellow-river': 38,
        'fen-river': 14,
        'zhang-river': 23,
        'hutuo-river': 18,
        'si-river': 3,
        'taihang-mountains': 31,
        'yan-mountains': 20,
        'loess-plateau': 9,
        'north-china-plain': 260,
        'bohai-sea': 20,
      });
      expect(knownAtTheStart(Shu)).to.eql({
        'wei-river': 3,
        'yangtze-river': 36,
        'min-river': 15,
        'jialing-river': 20,
        'han-river': 18,
        'qinling-mountains': 24,
        'daba-mountains': 55,
        'tibetan-plateau': 31,
        'guanzhong-plain': 3,
        'hanzhong-basin': 12,
        'sichuan-basin': 217,
      });
      expect(knownAtTheStart(Wu)).to.eql({
        'huai-river': 8,
        'yangtze-river': 40,
        'gan-river': 10,
        'dabie-mountains': 10,
        'north-china-plain': 15,
        'jianghan-plain': 2,
        'poyang-lake': 6,
        'chao-lake': 1,
        'tai-lake': 4,
        'yellow-sea': 10,
        'east-china-sea': 31,
      });
    });

    it('has the two at war both know the Yellow River between them, and nobody know all of a great river', (): void => {
      const whole = (name: string): number => named(name).tiles.length;

      [Wei, Hebei].forEach((civilization) =>
        expect(knownAtTheStart(civilization)['yellow-river']).to.be.within(
          20,
          whole('yellow-river') / 2
        )
      );
      [Shu, Wu].forEach((civilization) => {
        expect(knownAtTheStart(civilization)['yellow-river']).to.equal(
          undefined
        );
        expect(knownAtTheStart(civilization)['yangtze-river']).to.be.within(
          20,
          whole('yangtze-river') / 2
        );
      });
      // Shu has no coast and knows no sea, and nobody knows the far south.
      expect(
        Object.keys(knownAtTheStart(Shu)).filter((name) =>
          /sea|gulf/.test(name)
        )
      ).to.eql([]);
      scenario.seats.forEach(({ civilization }) =>
        ['pearl-river', 'nanling-mountains', 'south-china-sea'].forEach(
          (name) =>
            expect(knownAtTheStart(civilization)[name], name).to.equal(
              undefined
            )
        )
      );
    });

    it('is what core-landmark sends a player who has seen that much, and nothing to one who has seen nothing', (): void => {
      const { game, players } = seated();

      scenario.seats.forEach(({ civilization }, index): void => {
        const home = HOME_REGIONS.get(civilization)!,
          inHome = new Set(home.map(key)),
          sent = playerLandmarksOf(players[index]!, {
            game,
            seen: seenTiles(home),
          });

        expect(
          Object.fromEntries(
            sent.map(({ id, tiles }) => [
              id.slice(LANDMARK_PREFIX.length),
              tiles.length,
            ])
          )
        ).to.eql(knownAtTheStart(civilization));
        sent.forEach(({ id, kind, tiles }) => {
          expect(kind).to.equal(landmarkById(game, id)!.kind);
          tiles.forEach((tile) =>
            expect(inHome.has(key(tile)), `${id} at ${key(tile)}`).to.equal(
              true
            )
          );
        });

        // With no world of their own in this small game, they have seen nothing.
        expect(playerLandmarksOf(players[index]!, { game })).to.eql([]);
      });
    });
  });

  describe('in a game', (): void => {
    it('are not defined as the plugin loads, and are once everyone is seated, for every player', (): void => {
      const game = newGame();

      expect(game.rules.getById(LANDMARK_RULES.define)).to.not.equal(null);
      expect(landmarks(game)).to.eql([]);

      seated(game);

      expect(landmarks(game).map((landmark) => landmark.definition())).to.eql(
        LANDMARKS
      );
      expect(
        game.additionalData
          .getByType(Player)
          .filter((additionalData) => additionalData.key() === 'landmarks')
      ).to.have.lengthOf(1);
      expect(landmarksAt(game, sites.Xuchang).map(({ id }) => id)).to.eql([
        'three-kingdoms-north-china-plain',
      ]);
    });

    it('can be defined again, and added to a game twice, with nothing changed', (): void => {
      const { game } = seated();

      defineMapLandmarks(game);
      registerLandmarks(game);
      seated(game);

      expect(landmarks(game)).to.have.lengthOf(LANDMARKS.length);
      expect(
        game.rules
          .entries()
          .filter((rule) => rule.id() === LANDMARK_RULES.define)
      ).to.have.lengthOf(1);
    });

    it('are each game’s own: a second game has none until its own players are seated', (): void => {
      const first = newGame(),
        second = newGame();

      seated(first);

      expect(landmarks(first)).to.have.lengthOf(LANDMARKS.length);
      expect(landmarks(second)).to.eql([]);

      seated(second);

      expect(landmarks(second)).to.have.lengthOf(LANDMARKS.length);
    });

    it('are defined in the right game where two share their rules and their engine, seated or loaded', (): void => {
      const first = newGame(),
        second = gameForLoad(first);

      // As the plugin's `register` is called with a game made to load into.
      registerLandmarks(second);

      expect(second.rules).to.equal(first.rules);
      expect(second.engine).to.equal(first.engine);

      seated(second);

      expect(landmarks(second)).to.have.lengthOf(LANDMARKS.length);
      expect(landmarks(first)).to.eql([]);

      // And a save loaded into such a game: the one with players in it has them, and the other still has none.
      const { game } = seated(),
        loaded = gameForLoad(game),
        empty = gameForLoad(game);

      registerLandmarks(loaded);
      registerLandmarks(empty);
      hydrate(
        JSON.parse(JSON.stringify(save(game, { name: 'test', createdAt: 0 }))),
        loaded
      );

      expect(landmarks(loaded)).to.eql([]);

      loaded.engine.emit('game:loaded', {});

      expect(landmarks(loaded)).to.have.lengthOf(LANDMARKS.length);
      expect(landmarks(empty)).to.eql([]);
    });

    it('are no part of a save, and are defined again once one is loaded', (): void => {
      const { game } = seated(),
        written = JSON.parse(
          JSON.stringify(save(game, { name: 'test', createdAt: 0 }))
        ),
        loaded = newGame();

      expect(JSON.stringify(written)).to.not.include('three-kingdoms-yellow');

      hydrate(written, loaded);

      expect(landmarks(loaded)).to.eql([]);

      // As a host says a save is loaded.
      loaded.engine.emit('game:loaded', {});

      expect(landmarks(loaded).map((landmark) => landmark.definition())).to.eql(
        LANDMARKS
      );

      // A loaded player is sent what they were, for what they have seen.
      const [wei] = loaded.players.entries(),
        seen = seenTiles(HOME_REGIONS.get(Wei)!);

      expect(playerLandmarksOf(wei!, { game: loaded, seen })).to.eql(
        playerLandmarksOf(game.players.entries()[0]!, { game, seen })
      );
    });
  });
});
