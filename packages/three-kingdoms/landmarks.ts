import { LandmarkDefinition, defineLandmarks } from '@civ-clone/core-landmark';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import LANDMARK_DATA from './landmarkData';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import World from '@civ-clone/core-world/World';
import map from './map';

/** What every landmark's id begins with. */
export const LANDMARK_PREFIX = 'three-kingdoms-';

/** The id of the rule that defines the landmarks once everyone is seated. */
export const LANDMARK_RULES = {
  define: 'three-kingdoms:players/seated/landmarks',
};

/** What a landmark can be here: core-landmark takes any word, and these are the ones the map has. */
export const LANDMARK_KINDS = [
  'river',
  'mountain-range',
  'plateau',
  'plain',
  'basin',
  'marsh',
  'lake',
  'sea',
  'gulf',
];

/** Landmarks as `tools/make-map.js` writes them, as core-landmark takes them. */
export const landmarksOf = (
  data: readonly { id: string; kind: string; tiles: string }[]
): LandmarkDefinition[] =>
  data.map(
    ({ id, kind, tiles }): LandmarkDefinition => ({
      id,
      kind,
      tiles: tiles
        .trim()
        .split(/\s+/)
        .map((tile: string) => {
          const [x, y] = tile.split(',').map(Number);

          return { x: x!, y: y! };
        }),
    })
  );

/**
 * The map's landmarks: its great rivers, ranges, plateaus, plains, basins, lakes and seas, each an id, a kind and
 *  the tiles it covers. `tools/make-map.js` works the tiles out from the map it makes (`landmarkData.ts`, which is
 *  committed and not edited by hand), and `tools/china.js` says what each is made of.
 *
 * They have no names here: `ui-three-kingdoms` words each by its id (`Landmarks.<id>.name`).
 *
 * A tile can be in several: the tiles where the Yellow River crosses the North China Plain are in both.
 */
export const LANDMARKS: LandmarkDefinition[] = landmarksOf(LANDMARK_DATA);

/** A map's landmarks, and how big the map is. */
export type Landmarks = {
  landmarks: LandmarkDefinition[];
  width: number;
  height: number;
};

/** China's. */
export const CHINA_LANDMARKS: Landmarks = {
  landmarks: LANDMARKS,
  width: map.width,
  height: map.height,
};

// Which a game has, of those the landmarks were added to.
const landmarksIn = new WeakMap<Game, Landmarks>();

/**
 * Defines the map's landmarks in `game`. It is called once everyone is seated in a new game, and again once a save
 *  has been loaded: core-landmark saves nothing, as a scenario's landmarks are the same every time. Calling it again
 *  in a game that has them does nothing.
 *
 * A host that loads a save into a game the plugin was never added to (`register`) calls this itself, with that
 *  game, after hydrating.
 */
export const defineMapLandmarks = (game: Game): void => {
  const { landmarks, width, height } = landmarksIn.get(game) ?? CHINA_LANDMARKS;

  defineLandmarks(game, landmarks, { width, height });
};

// The games the landmarks were added to, held weakly, for the rule and the listener to find the one they are for.
let games: WeakRef<Game>[] = [];

const added = (): Game[] =>
  games
    .map((held: WeakRef<Game>): Game | undefined => held.deref())
    .filter((game: Game | undefined): game is Game => game !== undefined);

/**
 * The game `players` are in, of those the landmarks were added to (`registerLandmarks`), or `null`: the last added
 *  that has any of them.
 */
const gameOf = (players: Player[]): Game | null =>
  added()
    .reverse()
    .find((game: Game): boolean =>
      players.some((player: Player): boolean => game.players.includes(player))
    ) ?? null;

/**
 * The landmarks, into `game`: the rule that defines them in a new game, and the listener that defines them in a
 *  loaded one. They are everyone's, whoever plays and whether a person or the computer: each player's data has, as
 *  its `landmarks` key, those they have seen a tile of, with only the tiles they have seen (core-landmark's
 *  `playerLandmarksOf`).
 *
 * Neither keeps a game. A game made to load a save into (core-save-game's `gameForLoad`) shares the rules and the
 *  engine of the game it was made from, so the rule asks which game the players are in, and the listener defines
 *  them in every game of that engine's that has players by then, of those this was called with: call it with such
 *  a game too, as `register` does.
 */
export const registerLandmarks = (
  game: Game,
  landmarks: Landmarks = CHINA_LANDMARKS
): void => {
  landmarksIn.set(game, landmarks);

  // This game, once, and without those that are gone.
  games = [
    ...games.filter((held: WeakRef<Game>): boolean => {
      const other = held.deref();

      return other !== undefined && other !== game;
    }),
    new WeakRef(game),
  ];

  // A game made to load a save into shares the rules of the game it was made from: they are in it already.
  if (game.rules.getById(LANDMARK_RULES.define) !== null) {
    return;
  }

  // A save loaded into this game, or into another that shares its engine.
  const engine = game.engine;

  engine.on('game:loaded', (): void =>
    added()
      .filter(
        (loaded: Game): boolean =>
          loaded.engine === engine && loaded.players.entries().length > 0
      )
      .forEach(defineMapLandmarks)
  );

  game.rules.register(
    // Once everyone is seated, and after the opening is placed (`Low`): each power has seen its own country by
    //  then, so the landmarks in it are in its data from the first turn, and are not "discovered". core-landmark's
    //  `LandmarkDiscovered` is processed for a landmark only when a player first sees a tile of one they had seen
    //  nothing of, which is as they explore.
    //
    // They are defined whether or not the opening was placed: they are the map's, and need nothing of the game.
    new Seated(
      LANDMARK_RULES.define,
      new Low(),
      new Effect((world: World, players: Player[]): void => {
        const playing = gameOf(players);

        if (playing !== null) {
          defineMapLandmarks(playing);
        }
      })
    )
  );
};

export default registerLandmarks;
