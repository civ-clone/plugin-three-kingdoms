#!/usr/bin/env node
// Makes the scenario's map, `packages/three-kingdoms/map.ts`, from the description in `china.js`. The game never
//  runs this: its output is committed, and a test makes it again and compares.
//
//   node tools/make-map.js            writes map.ts
//   node tools/make-map.js --stdout   prints what it would write
//   node tools/make-map.js --print [step] [names]   prints the map as text, every tile or every `step`th, with
//                                                   the cities on it as *, and those named (a,b,c) as @
//
// The same description always makes the same map: nothing here is random. Texture comes from a hash of the tile.
'use strict';

const { writeFileSync } = require('fs');
const { join } = require('path');
const {
  bounds,
  land,
  lakes,
  climate,
  regions,
  rivers,
  cities,
} = require('./china');

const ID = 'three-kingdoms-china-1',
  TARGET = join(__dirname, '..', 'packages', 'three-kingdoms', 'map.ts'),
  { west, east, north, south, tilesPerDegree } = bounds,
  WIDTH = Math.round((east - west) * tilesPerDegree),
  HEIGHT = Math.round((north - south) * tilesPerDegree),
  OPEN = ['G', 'P'],
  TERRAINS = {
    D: ['Desert', '@civ-clone/base-terrain-desert/Desert'],
    F: ['Forest', '@civ-clone/base-terrain-forest/Forest'],
    G: ['Grassland', '@civ-clone/base-terrain-grassland/Grassland'],
    H: ['Hills', '@civ-clone/base-terrain-hills/Hills'],
    J: ['Jungle', '@civ-clone/base-terrain-jungle/Jungle'],
    M: ['Mountains', '@civ-clone/base-terrain-mountains/Mountains'],
    O: ['Ocean', '@civ-clone/base-terrain-ocean/Ocean'],
    P: ['Plains', '@civ-clone/base-terrain-plains/Plains'],
    R: ['River', '@civ-clone/base-terrain-river/River'],
  };

// A place in tiles, not yet rounded: `x` from the west edge and `y` from the north.
const inTiles = ([longitude, latitude]) => [
    (longitude - west) * tilesPerDegree,
    (north - latitude) * tilesPerDegree,
  ],
  tileOf = (place) => inTiles(place).map(Math.floor),
  // The middle of a tile, as a place.
  placeOf = (x, y) => [
    west + (x + 0.5) / tilesPerDegree,
    north - (y + 0.5) / tilesPerDegree,
  ],
  onMap = (x, y) => x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT,
  each = (visit) => {
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        visit(x, y);
      }
    }
  },
  neighbours = (x, y) =>
    [-1, 0, 1]
      .flatMap((dy) => [-1, 0, 1].map((dx) => [x + dx, y + dy]))
      .filter(
        ([nearX, nearY]) => (nearX !== x || nearY !== y) && onMap(nearX, nearY)
      ),
  // The four tiles that share a side with one.
  beside = (x, y) =>
    [
      [x, y - 1],
      [x + 1, y],
      [x, y + 1],
      [x - 1, y],
    ].filter(([nearX, nearY]) => onMap(nearX, nearY)),
  inside = ([px, py], polygon) => {
    let within = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i],
        [xj, yj] = polygon[j];

      if (
        yi > py !== yj > py &&
        px < ((xj - xi) * (py - yi)) / (yj - yi) + xi
      ) {
        within = !within;
      }
    }

    return within;
  },
  // How far a point is from a path, both in tiles.
  distanceToPath = ([px, py], path) =>
    Math.min(
      ...path.slice(1).map(([bx, by], index) => {
        const [ax, ay] = path[index],
          lengthSquared = (bx - ax) ** 2 + (by - ay) ** 2,
          along =
            lengthSquared === 0
              ? 0
              : Math.max(
                  0,
                  Math.min(
                    1,
                    ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) /
                      lengthSquared
                  )
                );

        return Math.hypot(
          px - (ax + along * (bx - ax)),
          py - (ay + along * (by - ay))
        );
      })
    ),
  // A number from 0 to 1 for a tile, always the same.
  hash = (x, y, salt = 0) => {
    let h =
      (Math.imul(x + 374761393, 668265263) ^
        Math.imul(y + 1274126177, 2246822519) ^
        Math.imul(salt + 1, 3266489917)) >>>
      0;

    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;

    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  },
  // The same, smoothed: it changes over `scale` tiles, so that like lies beside like.
  smooth = (x, y, scale) => {
    const gx = x / scale,
      gy = y / scale,
      x0 = Math.floor(gx),
      y0 = Math.floor(gy),
      fx = gx - x0,
      fy = gy - y0,
      ease = (t) => t * t * (3 - 2 * t),
      mix = (a, b, t) => a + (b - a) * t;

    return mix(
      mix(hash(x0, y0, 7), hash(x0 + 1, y0, 7), ease(fx)),
      mix(hash(x0, y0 + 1, 7), hash(x0 + 1, y0 + 1, 7), ease(fx)),
      ease(fy)
    );
  };

const generate = () => {
  const grid = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('O')),
    get = (x, y) => (onMap(x, y) ? grid[y][x] : undefined),
    // Each tile's place in the order of roughness, from 0 to 1: every part of the range is as common as every other,
    //  so a mix's shares come out as written.
    roughness = (() => {
      const values = [];

      each((x, y) =>
        values.push([
          0.65 * smooth(x, y, 2.5) + 0.35 * hash(x, y),
          x + y * WIDTH,
        ])
      );
      values.sort(([a, ai], [b, bi]) => a - b || ai - bi);

      const ranks = new Float64Array(WIDTH * HEIGHT);

      values.forEach(([, index], rank) => {
        ranks[index] = rank / values.length;
      });

      return (x, y) => ranks[x + y * WIDTH];
    })(),
    pick = (mix, x, y) => {
      const entries = Object.entries(mix),
        total = entries.reduce((sum, [, share]) => sum + share, 0);

      let upTo = 0;

      for (const [letter, share] of entries) {
        upTo += share / total;

        if (roughness(x, y) < upTo) {
          return letter;
        }
      }

      return entries[entries.length - 1][0];
    };

  // Land and sea, and what the land is by its latitude.
  each((x, y) => {
    const place = placeOf(x, y);

    if (land.some((polygon) => inside(place, polygon))) {
      grid[y][x] = pick(
        climate.find(({ south }) => place[1] >= south).mix,
        x,
        y
      );
    }
  });

  // The regions, each over the last.
  regions.forEach(({ area, line, width, mix }) => {
    const path = line?.map(inTiles);

    each((x, y) => {
      if (grid[y][x] === 'O') {
        return;
      }

      if (
        area !== undefined
          ? inside(placeOf(x, y), area)
          : distanceToPath([x + 0.5, y + 0.5], path) <= width / 2
      ) {
        grid[y][x] = pick(mix, x, y);
      }
    });
  });

  // The lakes.
  const lakeTiles = new Map();

  lakes.forEach(({ name, at: [longitude, latitude], reach: [rx, ry] }) => {
    const tiles = [],
      [centreX, centreY] = tileOf([longitude, latitude]);

    each((x, y) => {
      const [tileLongitude, tileLatitude] = placeOf(x, y);

      if (
        grid[y][x] !== 'O' &&
        ((x === centreX && y === centreY) ||
          ((tileLongitude - longitude) / rx) ** 2 +
            ((tileLatitude - latitude) / ry) ** 2 <=
            1)
      ) {
        tiles.push([x, y]);
      }
    });

    tiles.forEach(([x, y]) => {
      grid[y][x] = 'O';
    });
    lakeTiles.set(name, tiles);
  });

  // The rivers: a line of tiles from each point to the next, each sharing a side with the last, on land only.
  const under = new Map(),
    riverTiles = new Map(),
    key = (x, y) => `${x},${y}`;

  rivers.forEach(({ name, path }) => {
    const tiles = [],
      points = path.map(tileOf);

    points.slice(1).forEach(([toX, toY], index) => {
      let [x, y] = points[index];

      const dx = Math.abs(toX - x),
        dy = Math.abs(toY - y),
        stepX = x < toX ? 1 : -1,
        stepY = y < toY ? 1 : -1;

      let error = dx - dy;

      // A step east or west, or north or south, and never both: River joins River across a side, not a corner.
      for (let steps = dx + dy; steps >= 0; steps--) {
        tiles.push([x, y]);

        if (error > 0 || (error === 0 && dx >= dy)) {
          x += stepX;
          error -= 2 * dy;
        } else {
          y += stepY;
          error += 2 * dx;
        }
      }
    });

    riverTiles.set(
      name,
      tiles.filter(([x, y]) => {
        if (!onMap(x, y) || grid[y][x] === 'O') {
          return false;
        }

        if (grid[y][x] !== 'R') {
          under.set(key(x, y), grid[y][x]);
          grid[y][x] = 'R';
        }

        return true;
      })
    );
  });

  // The open sea: every Ocean tile joined to the map's east edge. Then all the water that reaches it, through
  //  rivers and lakes. Joined across a side: that is how River is drawn joined to River, and to the sea.
  const flood = (from, through) => {
      const reached = new Set(from.map(([x, y]) => key(x, y))),
        queue = [...from];

      while (queue.length > 0) {
        const [x, y] = queue.pop();

        beside(x, y).forEach(([nearX, nearY]) => {
          if (
            through.includes(grid[nearY][nearX]) &&
            !reached.has(key(nearX, nearY))
          ) {
            reached.add(key(nearX, nearY));
            queue.push([nearX, nearY]);
          }
        });
      }

      return reached;
    },
    eastEdge = Array.from({ length: HEIGHT }, (_, y) => [WIDTH - 1, y]).filter(
      ([x, y]) => grid[y][x] === 'O'
    ),
    sea = flood(eastEdge, ['O']),
    strandedRivers = () => {
      const wet = flood(eastEdge, ['O', 'R']),
        stranded = [];

      each((x, y) => {
        if (grid[y][x] === 'R' && !wet.has(key(x, y))) {
          stranded.push([x, y]);
        }
      });

      return stranded;
    },
    namesAt = (x, y) =>
      [...riverTiles.entries()]
        .filter(([, tiles]) =>
          tiles.some(([tileX, tileY]) => tileX === x && tileY === y)
        )
        .map(([name]) => name);

  const stranded = strandedRivers();

  if (stranded.length > 0) {
    throw new Error(
      `These rivers don't reach the sea: ${[
        ...new Set(stranded.flatMap(([x, y]) => namesAt(x, y))),
      ].join(', ')} (at ${stranded.slice(0, 6).map(String).join(' ')})`
    );
  }

  // A river is one tile wide: where four River tiles make a block, one of them goes back to what it was, if every
  //  river still reaches the sea without it.
  const block = () => {
    for (let y = 0; y < HEIGHT - 1; y++) {
      for (let x = 0; x < WIDTH - 1; x++) {
        const tiles = [
          [x, y],
          [x + 1, y],
          [x, y + 1],
          [x + 1, y + 1],
        ];

        if (tiles.every(([tileX, tileY]) => grid[tileY][tileX] === 'R')) {
          return tiles;
        }
      }
    }

    return null;
  };

  for (let tiles = block(); tiles !== null; tiles = block()) {
    const spare = tiles.find(([x, y]) => {
      grid[y][x] = under.get(key(x, y));

      if (strandedRivers().length === 0) {
        return true;
      }

      grid[y][x] = 'R';

      return false;
    });

    if (spare === undefined) {
      throw new Error(`The rivers at ${tiles[0]} are four tiles in a block`);
    }

    riverTiles.forEach((tilesOf, name) =>
      riverTiles.set(
        name,
        tilesOf.filter(([x, y]) => x !== spare[0] || y !== spare[1])
      )
    );
  }

  // The cities: each on its tile, or beside it where that is a river's, on open land.
  const distance = ([ax, ay], [bx, by]) =>
      Math.max(Math.abs(ax - bx), Math.abs(ay - by)),
    // Whether a city at one tile works the other: two away, less the corners.
    works = ([ax, ay], [bx, by]) =>
      Math.abs(ax - bx) <= 2 &&
      Math.abs(ay - by) <= 2 &&
      Math.abs(ax - bx) + Math.abs(ay - by) < 4,
    sites = [];

  cities.forEach(({ name, at, on }) => {
    const [exactX, exactY] = inTiles(at),
      [x, y] = [tileOf(at), ...neighbours(...tileOf(at))]
        .filter(([nearX, nearY]) => !['O', 'R'].includes(get(nearX, nearY)))
        .sort(
          ([ax, ay], [bx, by]) =>
            Math.hypot(ax + 0.5 - exactX, ay + 0.5 - exactY) -
            Math.hypot(bx + 0.5 - exactX, by + 0.5 - exactY)
        )[0] ?? [undefined, undefined];

    if (x === undefined) {
      throw new Error(`${name} has no land to stand on`);
    }

    if (x < 2 || y < 2 || x > WIDTH - 3 || y > HEIGHT - 3) {
      throw new Error(`${name} is within two tiles of the map's edge`);
    }

    const near = sites.find((site) => distance([site.x, site.y], [x, y]) < 3);

    if (near !== undefined) {
      throw new Error(`${name} is within three tiles of ${near.name}`);
    }

    if (!OPEN.includes(grid[y][x])) {
      grid[y][x] = at[1] >= 33 ? 'P' : 'G';
    }

    const water =
      on === 'the sea'
        ? [...sea].map((tile) => tile.split(',').map(Number))
        : riverTiles.get(on) ?? lakeTiles.get(on);

    if (water === undefined) {
      throw new Error(`${name} is on ${on}, which is no river or lake here`);
    }

    if (!water.some((tile) => works([x, y], tile))) {
      throw new Error(`${name} is out of reach of ${on}`);
    }

    sites.push({ name, longitude: at[0], latitude: at[1], x, y });
  });

  return { rows: grid.map((row) => row.join('')), sites };
};

const source = ({ rows, sites }) => {
  const used = Object.keys(TERRAINS).filter((letter) =>
      rows.some((row) => row.includes(letter))
    ),
    imports = [
      ...used.map(
        (letter) =>
          `import ${TERRAINS[letter][0]} from '${TERRAINS[letter][1]}';`
      ),
      "import { FixedMap } from '@civ-clone/core-scenario';",
    ].sort((a, b) => {
      const from = (line) => line.split(" from '")[1];

      return from(a) < from(b) ? -1 : 1;
    }),
    tens = Array.from({ length: Math.ceil(WIDTH / 10) }, (_, ten) =>
      String(ten % 10).padEnd(10, ' ')
    )
      .join('')
      .slice(0, WIDTH)
      .trimEnd(),
    units = Array.from({ length: WIDTH }, (_, x) => x % 10).join('');

  return `// Made by tools/make-map.js from tools/china.js: change those and run \`npm run map\`, not this.
${imports.join('\n')}

/**
 * How a place becomes a tile: ${tilesPerDegree} tiles to a degree both ways, from ${west}°E at the west edge and ${north}°N at the
 *  north. A tile is some 25 km across.
 */
export const PROJECTION = {
  west: ${west},
  north: ${north},
  tilesPerDegree: ${tilesPerDegree},
};

/** The tile a longitude (degrees east) and a latitude (degrees north) fall in. */
export const tileAt = (
  longitude: number,
  latitude: number
): { x: number; y: number } => ({
  x: Math.floor((longitude - PROJECTION.west) * PROJECTION.tilesPerDegree),
  y: Math.floor((PROJECTION.north - latitude) * PROJECTION.tilesPerDegree),
});

/**
 * The cities the scenario opens with: where each stood, and the tile it is on. That is the tile its place falls
 *  in, or the one beside it where a river runs through that one.
 */
export const sites = {
${sites
  .map(
    ({ name, longitude, latitude, x, y }) =>
      `  ${name}: { longitude: ${longitude}, latitude: ${latitude}, x: ${x}, y: ${y} },`
  )
  .join('\n')}
};

/**
 * China at the end of the Han: ${WIDTH} by ${HEIGHT} square tiles with an edge on every side, from ${west}°E to ${east}°E and
 *  from ${south}°N to ${north}°N. It is drawn from geography, by hand, and is approximate: the coast is the modern
 *  one, simplified, the Yellow River follows its Eastern Han course, and nothing is truer than a tile or two.
 *  tools/china.js is the description it is made from, and says more.
 *
 * Rivers are the terrain River, one tile wide, each running to the sea, a lake or another river, and each tile of
 *  one sharing a side with the next.
 *
 * Its \`id\` is what a world records and a save keeps: a map that differs in any tile takes another.
 */
export const map: FixedMap = {
  id: '${ID}',
  topologyId: 'square',
  width: ${WIDTH},
  height: ${HEIGHT},
  wrap: { x: false, y: false },
  //        ${tens}
  //        ${units}
  terrain: \`
${rows.map((row) => `            ${row}`).join('\n')}
  \`,
  legend: {
${used.map((letter) => `    ${letter}: ${TERRAINS[letter][0]},`).join('\n')}
  },
};

export default map;
`;
};

// The map as text, every tile or every `step`th, with the cities marked.
const print = ({ rows, sites }, step = 1, capitals = []) =>
  rows
    .filter((_, y) => y % step === 0)
    .map((row, index) =>
      [...row]
        .filter((_, x) => x % step === 0)
        .map((letter, column) => {
          const site = sites.find(
            ({ x, y }) =>
              Math.floor(x / step) === column && Math.floor(y / step) === index
          );

          return site === undefined
            ? { O: ' ', G: '.', P: ',', R: '~', M: '^', H: 'n' }[letter] ??
                letter.toLowerCase()
            : capitals.includes(site.name)
            ? '@'
            : '*';
        })
        .join('')
    )
    .join('\n');

module.exports = { generate, source, print, TARGET };

if (require.main === module) {
  const made = generate(),
    [flag, value, capitals] = process.argv.slice(2);

  if (flag === '--print') {
    process.stdout.write(
      `${print(made, Number(value ?? 1), (capitals ?? '').split(','))}\n`
    );
  } else if (flag === '--stdout') {
    process.stdout.write(source(made));
  } else {
    writeFileSync(TARGET, source(made));
  }
}
