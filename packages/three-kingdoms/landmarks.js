"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLandmarks = exports.defineMapLandmarks = exports.CHINA_LANDMARKS = exports.LANDMARKS = exports.landmarksOf = exports.LANDMARK_KINDS = exports.LANDMARK_RULES = exports.LANDMARK_PREFIX = void 0;
const core_landmark_1 = require("@civ-clone/core-landmark");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const landmarkData_1 = __importDefault(require("./landmarkData"));
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const Seated_1 = __importDefault(require("@civ-clone/civ1-player/Rules/Seated"));
const map_1 = __importDefault(require("./map"));
/** What every landmark's id begins with. */
exports.LANDMARK_PREFIX = 'three-kingdoms-';
/** The id of the rule that defines the landmarks once everyone is seated. */
exports.LANDMARK_RULES = {
    define: 'three-kingdoms:players/seated/landmarks',
};
/** What a landmark can be here: core-landmark takes any word, and these are the ones the map has. */
exports.LANDMARK_KINDS = [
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
const landmarksOf = (data) => data.map(({ id, kind, tiles }) => ({
    id,
    kind,
    tiles: tiles
        .trim()
        .split(/\s+/)
        .map((tile) => {
        const [x, y] = tile.split(',').map(Number);
        return { x: x, y: y };
    }),
}));
exports.landmarksOf = landmarksOf;
/**
 * The map's landmarks: its great rivers, ranges, plateaus, plains, basins, lakes and seas, each an id, a kind and
 *  the tiles it covers. `tools/make-map.js` works the tiles out from the map it makes (`landmarkData.ts`, which is
 *  committed and not edited by hand), and `tools/china.js` says what each is made of.
 *
 * They have no names here: `ui-three-kingdoms` words each by its id (`Landmarks.<id>.name`).
 *
 * A tile can be in several: the tiles where the Yellow River crosses the North China Plain are in both.
 */
exports.LANDMARKS = (0, exports.landmarksOf)(landmarkData_1.default);
/** China's. */
exports.CHINA_LANDMARKS = {
    landmarks: exports.LANDMARKS,
    width: map_1.default.width,
    height: map_1.default.height,
};
// Which a game has, of those the landmarks were added to.
const landmarksIn = new WeakMap();
/**
 * Defines the map's landmarks in `game`. It is called once everyone is seated in a new game, and again once a save
 *  has been loaded: core-landmark saves nothing, as a scenario's landmarks are the same every time. Calling it again
 *  in a game that has them does nothing.
 *
 * A host that loads a save into a game the plugin was never added to (`register`) calls this itself, with that
 *  game, after hydrating.
 */
const defineMapLandmarks = (game) => {
    var _a;
    const { landmarks, width, height } = (_a = landmarksIn.get(game)) !== null && _a !== void 0 ? _a : exports.CHINA_LANDMARKS;
    (0, core_landmark_1.defineLandmarks)(game, landmarks, { width, height });
};
exports.defineMapLandmarks = defineMapLandmarks;
// The games the landmarks were added to, held weakly, for the rule and the listener to find the one they are for.
let games = [];
const added = () => games
    .map((held) => held.deref())
    .filter((game) => game !== undefined);
/**
 * The game `players` are in, of those the landmarks were added to (`registerLandmarks`), or `null`: the last added
 *  that has any of them.
 */
const gameOf = (players) => {
    var _a;
    return (_a = added()
        .reverse()
        .find((game) => players.some((player) => game.players.includes(player)))) !== null && _a !== void 0 ? _a : null;
};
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
const registerLandmarks = (game, landmarks = exports.CHINA_LANDMARKS) => {
    landmarksIn.set(game, landmarks);
    // This game, once, and without those that are gone.
    games = [
        ...games.filter((held) => {
            const other = held.deref();
            return other !== undefined && other !== game;
        }),
        new WeakRef(game),
    ];
    // A game made to load a save into shares the rules of the game it was made from: they are in it already.
    if (game.rules.getById(exports.LANDMARK_RULES.define) !== null) {
        return;
    }
    // A save loaded into this game, or into another that shares its engine.
    const engine = game.engine;
    engine.on('game:loaded', () => added()
        .filter((loaded) => loaded.engine === engine && loaded.players.entries().length > 0)
        .forEach(exports.defineMapLandmarks));
    game.rules.register(
    // Once everyone is seated, and after the opening is placed (`Low`): each power has seen its own country by
    //  then, so the landmarks in it are in its data from the first turn, and are not "discovered". core-landmark's
    //  `LandmarkDiscovered` is processed for a landmark only when a player first sees a tile of one they had seen
    //  nothing of, which is as they explore.
    //
    // They are defined whether or not the opening was placed: they are the map's, and need nothing of the game.
    new Seated_1.default(exports.LANDMARK_RULES.define, new Low_1.default(), new Effect_1.default((world, players) => {
        const playing = gameOf(players);
        if (playing !== null) {
            (0, exports.defineMapLandmarks)(playing);
        }
    })));
};
exports.registerLandmarks = registerLandmarks;
exports.default = exports.registerLandmarks;
//# sourceMappingURL=landmarks.js.map