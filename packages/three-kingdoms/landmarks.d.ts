import { LandmarkDefinition } from '@civ-clone/core-landmark';
import Game from '@civ-clone/core-game/Game';
/** What every landmark's id begins with. */
export declare const LANDMARK_PREFIX = 'three-kingdoms-';
/** The id of the rule that defines the landmarks once everyone is seated. */
export declare const LANDMARK_RULES: {
  define: string;
};
/** What a landmark can be here: core-landmark takes any word, and these are the ones the map has. */
export declare const LANDMARK_KINDS: string[];
/** Landmarks as `tools/make-map.js` writes them, as core-landmark takes them. */
export declare const landmarksOf: (
  data: readonly {
    id: string;
    kind: string;
    tiles: string;
  }[]
) => LandmarkDefinition[];
/**
 * The map's landmarks: its great rivers, ranges, plateaus, plains, basins, lakes and seas, each an id, a kind and
 *  the tiles it covers. `tools/make-map.js` works the tiles out from the map it makes (`landmarkData.ts`, which is
 *  committed and not edited by hand), and `tools/china.js` says what each is made of.
 *
 * They have no names here: `ui-three-kingdoms` words each by its id (`Landmarks.<id>.name`).
 *
 * A tile can be in several: the tiles where the Yellow River crosses the North China Plain are in both.
 */
export declare const LANDMARKS: LandmarkDefinition[];
/** A map's landmarks, and how big the map is. */
export type Landmarks = {
  landmarks: LandmarkDefinition[];
  width: number;
  height: number;
};
/** China's. */
export declare const CHINA_LANDMARKS: Landmarks;
/**
 * Defines the map's landmarks in `game`. It is called once everyone is seated in a new game, and again once a save
 *  has been loaded: core-landmark saves nothing, as a scenario's landmarks are the same every time. Calling it again
 *  in a game that has them does nothing.
 *
 * A host that loads a save into a game the plugin was never added to (`register`) calls this itself, with that
 *  game, after hydrating.
 */
export declare const defineMapLandmarks: (game: Game) => void;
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
export declare const registerLandmarks: (
  game: Game,
  landmarks?: Landmarks
) => void;
export default registerLandmarks;
