import { FixedMap } from '@civ-clone/core-scenario';
/**
 * How a place becomes a tile: 8 tiles to a degree both ways, from 110°E at the west edge and 33.5°N at the
 *  north. A tile is some 12 km across.
 */
export declare const PROJECTION: {
  west: number;
  north: number;
  tilesPerDegree: number;
};
/** The tile a longitude (degrees east) and a latitude (degrees north) fall in. */
export declare const tileAt: (
  longitude: number,
  latitude: number
) => {
  x: number;
  y: number;
};
/**
 * The cities the chapter opens with: where each stood, and the tile it is on. That is the tile its place falls
 *  in, or the one beside it where a river runs through that one.
 */
export declare const sites: {
  Wancheng: {
    longitude: number;
    latitude: number;
    x: number;
    y: number;
  };
  Xiangyang: {
    longitude: number;
    latitude: number;
    x: number;
    y: number;
  };
  Jiangling: {
    longitude: number;
    latitude: number;
    x: number;
    y: number;
  };
  Linyuan: {
    longitude: number;
    latitude: number;
    x: number;
    y: number;
  };
  Linxiang: {
    longitude: number;
    latitude: number;
    x: number;
    y: number;
  };
  Quanling: {
    longitude: number;
    latitude: number;
    x: number;
    y: number;
  };
  Chenxian: {
    longitude: number;
    latitude: number;
    x: number;
    y: number;
  };
  Xiakou: {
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
 * Jing province and the middle Yangtze in 208: 60 by 66 square tiles with an edge on every side, from 110°E to 117.5°E and
 *  from 25.25°N to 33.5°N. It is drawn from geography, by hand, and is approximate.
 *  The Yangtze, the Han below Xiangyang and the Xiang below Linxiang are Ocean: a ship sails them, and an army needs
 *  one to cross.
 *  tools/jing.js is the description it is made from, and says more.
 *
 * Rivers are the terrain River, one tile wide, each running to the sea, a lake or another river, and each tile of
 *  one sharing a side with the next.
 *
 * Its `id` is what a world records and a save keeps: a map that differs in any tile takes another.
 */
export declare const map: FixedMap;
export default map;
