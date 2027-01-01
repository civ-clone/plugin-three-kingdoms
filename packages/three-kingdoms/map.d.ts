import { FixedMap } from '@civ-clone/core-scenario';
/**
 * How a place becomes a tile: 4 tiles to a degree both ways, from 98°E at the west edge and 42°N at the
 *  north. A tile is some 25 km across.
 */
export declare const PROJECTION: {
    west: number;
    north: number;
    tilesPerDegree: number;
};
/** The tile a longitude (degrees east) and a latitude (degrees north) fall in. */
export declare const tileAt: (longitude: number, latitude: number) => {
    x: number;
    y: number;
};
/**
 * The cities the scenario opens with: where each stood, and the tile it is on. That is the tile its place falls
 *  in, or the one beside it where a river runs through that one.
 */
export declare const sites: {
    Xuchang: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Luoyang: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Chenliu: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Xiapi: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Wancheng: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Ye: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Nanpi: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Jinyang: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Ji: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Linzi: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Chengdu: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Nanzheng: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Jiangzhou: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Langzhong: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Baidi: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Jianye: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Wuxian: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Shanyin: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Chaisang: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
    Nanchang: {
        longitude: number;
        latitude: number;
        x: number;
        y: number;
    };
};
/**
 * China at the end of the Han: 100 by 84 square tiles with an edge on every side, from 98°E to 123°E and
 *  from 21°N to 42°N. It is drawn from geography, by hand, and is approximate: the coast is the modern
 *  one, simplified, the Yellow River follows its Eastern Han course, and nothing is truer than a tile or two.
 *  tools/china.js is the description it is made from, and says more.
 *
 * Rivers are the terrain River, one tile wide, each running to the sea, a lake or another river, and each tile of
 *  one sharing a side with the next.
 *
 * Its `id` is what a world records and a save keeps: a map that differs in any tile takes another.
 */
export declare const map: FixedMap;
export default map;
