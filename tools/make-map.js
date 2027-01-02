#!/usr/bin/env node
// Makes the scenario's map, `packages/three-kingdoms/map.ts`, and its landmarks, `landmarkData.ts` beside it, from
//  the description in `china.js`. The game never runs this: its output is committed, and a test makes both again and
//  compares. With `--of jing` before anything else, it makes the map of the chapter Red Cliffs instead, in
//  `packages/three-kingdoms/redCliffs/`, from `jing.js`.
//
//   node tools/make-map.js            writes map.ts and landmarkData.ts
//   node tools/make-map.js --stdout   prints what it would write as map.ts
//   node tools/make-map.js --stdout landmarks   prints what it would write as landmarkData.ts
//   node tools/make-map.js --landmarks   lists the landmarks: each one's id, its kind and how many tiles it has
//   node tools/make-map.js --print [step] [names]   prints the map as text, every tile or every `step`th, with
//                                                   the cities on it as *, and those named (a,b,c) as @
//
// The same description always makes the same map: nothing here is random. Texture comes from a hash of the tile.
'use strict';

const { writeFileSync } = require('fs');
const { join } = require('path');
const [, , of, which] = process.argv,
  ARGUMENTS = process.argv.slice(of === '--of' ? 4 : 2);
const {
  id: ID,
  directory,
  from: FROM,
  tileSize,
  citiesAre,
  about,
  drawn,
  bounds,
  land,
  lakes,
  climate,
  regions,
  waterways = [],
  rivers,
  cities,
  seas,
  landmarks,
} = of === '--of' && which === 'jing' ? require('./jing') : require('./china');

const DIRECTORY = join(
    __dirname,
    '..',
    'packages',
    'three-kingdoms',
    directory
  ),
  TARGET = join(DIRECTORY, 'map.ts'),
  LANDMARKS_TARGET = join(DIRECTORY, 'landmarkData.ts'),
  // What every landmark's id begins with, and what one must look like (core-landmark's `LANDMARK_ID`).
  LANDMARK_PREFIX = 'three-kingdoms-',
  LANDMARK_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/,
  // What a landmark of each kind is made of, and which of its tiles are kept: see `landmarks` in china.js.
  LANDMARK_KINDS = {
    river: { from: 'rivers' },
    'mountain-range': { from: 'regions', terrains: ['H', 'M'] },
    plateau: { from: 'regions' },
    plain: { from: 'regions' },
    marsh: { from: 'regions', terrains: ['S'] },
    basin: { from: 'regions' },
    lake: { from: 'lakes' },
    sea: { from: 'seas' },
    gulf: { from: 'seas' },
  },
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
    S: ['Swamp', '@civ-clone/base-terrain-swamp/Swamp'],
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
    // The region that painted each tile last, by its name, for the landmarks: nothing of the map is read from it.
    paintedBy = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(null)),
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
  regions.forEach(({ name, area, line, width, mix }) => {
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
        paintedBy[y][x] = name;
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

  // The tiles of a line from each point to the next, each sharing a side with the last.
  const tilesAlong = (path) => {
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

    return tiles;
  };

  // The rivers a ship sails, which are Ocean: the lakes they run through or past are joined to them.
  const waterwayTiles = new Map();

  waterways.forEach(({ name, path, wide = false }) => {
    const tiles = tilesAlong(path)
      .flatMap(([x, y]) =>
        wide
          ? [
              [x, y],
              [x + 1, y],
              [x, y + 1],
              [x + 1, y + 1],
            ]
          : [[x, y]]
      )
      .filter(
        ([x, y], index, all) =>
          onMap(x, y) &&
          all.findIndex((other) => other[0] === x && other[1] === y) === index
      );

    tiles.forEach(([x, y]) => {
      grid[y][x] = 'O';
    });
    waterwayTiles.set(name, tiles);
  });

  // The rivers: a line of tiles from each point to the next, each sharing a side with the last, on land only.
  const under = new Map(),
    riverTiles = new Map(),
    key = (x, y) => `${x},${y}`;

  rivers.forEach(({ name, path }) => {
    const tiles = tilesAlong(path);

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
    leaving = rivers.filter(({ leaves }) => leaves).map(({ name }) => name),
    eastEdge = Array.from({ length: HEIGHT }, (_, y) => [WIDTH - 1, y]).filter(
      ([x, y]) =>
        grid[y][x] === 'O' ||
        // A river that runs on out of the map reaches the sea beyond it.
        leaving.some((name) =>
          riverTiles
            .get(name)
            .some(([tileX, tileY]) => tileX === x && tileY === y)
        )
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

  // Each river's tiles once, in the order it runs: where two stretches of its line meet, the tile was listed twice.
  riverTiles.forEach((tilesOf, name) => {
    const listed = new Set();

    riverTiles.set(
      name,
      tilesOf.filter(
        ([x, y]) => !listed.has(key(x, y)) && listed.add(key(x, y))
      )
    );
  });

  // What is wrong with a river's course, or nothing. A river is one run of tiles from its source to its mouth, each
  //  sharing a side with another of its own, so that it is drawn unbroken and its name can be written along it. Its
  //  mouth, the last of its tiles, is beside the sea or a lake, or is a tile of a river listed before it, which is
  //  the river it joins.
  const names = rivers.map(({ name }) => name),
    broken = (name, courses = riverTiles, strict = false) => {
      const tiles = courses.get(name);

      if (tiles.length === 0) {
        return 'has no tile on the map';
      }

      const left = new Set(tiles.map(([x, y]) => key(x, y))),
        queue = [tiles[0]];

      left.delete(key(...tiles[0]));

      while (queue.length > 0) {
        beside(...queue.pop()).forEach(([nearX, nearY]) => {
          if (left.delete(key(nearX, nearY))) {
            queue.push([nearX, nearY]);
          }
        });
      }

      if (left.size > 0) {
        return `is in pieces: ${[...left][0]} is cut off from its source`;
      }

      // Once its course has been walked (`strict`), it is a way along them too: each tile beside the one before.
      const jump = strict
        ? tiles.findIndex(
            ([x, y], index) =>
              index > 0 &&
              Math.abs(x - tiles[index - 1][0]) +
                Math.abs(y - tiles[index - 1][1]) !==
                1
          )
        : -1;

      if (jump !== -1) {
        return `doesn't run from ${tiles[jump - 1]} to ${tiles[jump]}`;
      }

      const [mouthX, mouthY] = tiles[tiles.length - 1],
        earlier = names.slice(0, names.indexOf(name));

      return (leaving.includes(name) && mouthX === WIDTH - 1) ||
        beside(mouthX, mouthY).some(([x, y]) => grid[y][x] === 'O') ||
        earlier.some((other) =>
          courses.get(other).some(([x, y]) => x === mouthX && y === mouthY)
        )
        ? null
        : `ends at ${mouthX},${mouthY}, which is beside no sea or lake and on no river listed before it`;
    },
    refuseBroken = (strict = false) =>
      names.forEach((name) => {
        const problem = broken(name, riverTiles, strict);

        if (problem !== null) {
          throw new Error(`${name} ${problem}`);
        }
      });

  refuseBroken();

  // A river is one tile wide: where four River tiles make a block, one of them goes back to what it was. Which one
  //  is the first, reading from the north-west, that leaves every river whole (`broken`) and reaching the sea.
  //
  // A river that ran through the tile goes through the one across the block from it instead, which is River
  //  already and beside both of the others: so where two rivers come together side by side, one of them moves over
  //  onto the other's tile, and that tile is where they join. Failing that the tile is simply dropped from the
  //  river, which is enough where it was a corner the river had no need to turn.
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
    const [[left, top]] = tiles,
      without = ([x, y], across) => {
        const courses = new Map(
          [...riverTiles].map(([name, tilesOf]) => [
            name,
            tilesOf
              .map((tile) =>
                tile[0] === x && tile[1] === y ? across ?? null : tile
              )
              .filter(
                (tile, index, all) =>
                  tile !== null &&
                  all.findIndex(
                    (other) =>
                      other !== null &&
                      other[0] === tile[0] &&
                      other[1] === tile[1]
                  ) === index
              ),
          ])
        );

        grid[y][x] = under.get(key(x, y));

        if (
          names.every((name) => broken(name, courses) === null) &&
          strandedRivers().length === 0
        ) {
          return courses;
        }

        grid[y][x] = 'R';

        return null;
      };

    let courses = null;

    for (const [x, y] of tiles) {
      // The tile across the block: the other column and the other row.
      const across = [2 * left + 1 - x, 2 * top + 1 - y];

      courses = without([x, y], across) ?? without([x, y]);

      if (courses !== null) {
        break;
      }
    }

    if (courses === null) {
      throw new Error(`The rivers at ${tiles[0]} are four tiles in a block`);
    }

    courses.forEach((tilesOf, name) => riverTiles.set(name, tilesOf));
  }

  refuseBroken();

  // Each river's course, as a way along its own tiles: every tile beside the one before it, from its source to its
  //  mouth, and no tile off to one side. Moving a river over a tile can leave it a corner it no longer turns, and a
  //  river that joins another was drawn on along it to the point its line ends at. So each is walked, in the order
  //  they are listed: the shortest way through its own tiles from its source to its mouth if that is beside the
  //  sea or a lake, and otherwise to the first tile it comes to of a river already walked, which is where it joins.
  //  A River tile that is then on no river's way goes back to what it was.
  names.forEach((name, index) => {
    const tiles = riverTiles.get(name),
      own = new Set(tiles.map(([x, y]) => key(x, y))),
      joined = new Set(
        names
          .slice(0, index)
          .flatMap((other) => riverTiles.get(other).map(([x, y]) => key(x, y)))
      ),
      [lastX, lastY] = tiles[tiles.length - 1],
      toWater =
        (leaving.includes(name) && lastX === WIDTH - 1) ||
        beside(lastX, lastY).some(([x, y]) => grid[y][x] === 'O'),
      reached = ([x, y]) =>
        toWater ? x === lastX && y === lastY : joined.has(key(x, y)),
      from = new Map([[key(...tiles[0]), null]]),
      queue = [tiles[0]];

    let mouth = null;

    while (queue.length > 0 && mouth === null) {
      const tile = queue.shift();

      if (reached(tile)) {
        mouth = tile;

        break;
      }

      beside(...tile).forEach(([nearX, nearY]) => {
        if (own.has(key(nearX, nearY)) && !from.has(key(nearX, nearY))) {
          from.set(key(nearX, nearY), tile);
          queue.push([nearX, nearY]);
        }
      });
    }

    if (mouth === null) {
      throw new Error(`${name} has no way along its own tiles to its mouth`);
    }

    const course = [];

    for (let tile = mouth; tile !== null; tile = from.get(key(...tile))) {
      course.unshift(tile);
    }

    riverTiles.set(name, course);
  });

  const onACourse = new Set(
    [...riverTiles.values()].flatMap((tiles) =>
      tiles.map(([x, y]) => key(x, y))
    )
  );

  each((x, y) => {
    if (grid[y][x] === 'R' && !onACourse.has(key(x, y))) {
      grid[y][x] = under.get(key(x, y));
    }
  });

  refuseBroken(true);

  if (strandedRivers().length > 0 || block() !== null) {
    throw new Error('The rivers were broken as their courses were walked');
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
        : riverTiles.get(on) ?? waterwayTiles.get(on) ?? lakeTiles.get(on);

    if (water === undefined) {
      throw new Error(`${name} is on ${on}, which is no river or lake here`);
    }

    if (!water.some((tile) => works([x, y], tile))) {
      throw new Error(`${name} is out of reach of ${on}`);
    }

    sites.push({ name, longitude: at[0], latitude: at[1], x, y });
  });

  // The landmarks, read from the map as it now is: nothing above is changed by them.
  const tilesOfRegions = (names) => {
      const tiles = [];

      each((x, y) => {
        if (names.includes(paintedBy[y][x]) && grid[y][x] !== 'O') {
          tiles.push([x, y]);
        }
      });

      return tiles;
    },
    tilesOfSea = (area) =>
      [...sea]
        .map((tile) => tile.split(',').map(Number))
        .filter(([x, y]) => inside(placeOf(x, y), area))
        .sort(([ax, ay], [bx, by]) => ay - by || ax - bx),
    sources = {
      rivers: {
        names: [...rivers, ...waterways].map(({ name }) => name),
        tiles: (names) =>
          names.flatMap(
            (name) => riverTiles.get(name) ?? waterwayTiles.get(name)
          ),
      },
      regions: {
        names: regions.map(({ name }) => name),
        tiles: tilesOfRegions,
      },
      lakes: {
        names: lakes.map(({ name }) => name),
        tiles: (names) => names.flatMap((name) => lakeTiles.get(name)),
      },
      seas: {
        names: seas.map(({ name }) => name),
        tiles: (names) =>
          names.flatMap((name) =>
            tilesOfSea(seas.find((entry) => entry.name === name).area)
          ),
      },
    },
    made = landmarks.map(({ id, kind, within, ...of }) => {
      const how = LANDMARK_KINDS[kind];

      if (!LANDMARK_ID.test(id)) {
        throw new Error(
          `The landmark ${id} needs an id of lower-case words joined by hyphens`
        );
      }

      if (how === undefined) {
        throw new Error(`The landmark ${id} is a ${kind}, which is no kind`);
      }

      const names = of[how.from];

      if (
        Object.keys(of).join() !== how.from ||
        !Array.isArray(names) ||
        names.length === 0
      ) {
        throw new Error(
          `The landmark ${id} is a ${kind}, so it is made of \`${how.from}\` and nothing else`
        );
      }

      const unknown = names.filter(
        (name) => !sources[how.from].names.includes(name)
      );

      if (unknown.length > 0) {
        throw new Error(
          `The landmark ${id} is made of ${unknown.join(
            ', '
          )}, which is none of the ${how.from} here`
        );
      }

      // Each tile once, in the order it is come to: a river from its source to its mouth, and the rest row by row.
      const seen = new Set(),
        tiles = sources[how.from]
          .tiles(names)
          .filter(
            ([x, y]) =>
              (how.terrains === undefined ||
                how.terrains.includes(grid[y][x])) &&
              (within === undefined || inside(placeOf(x, y), within)) &&
              !seen.has(key(x, y)) &&
              seen.add(key(x, y))
          );

      if (tiles.length === 0) {
        throw new Error(`The landmark ${id} has no tile on the map`);
      }

      return { id: `${LANDMARK_PREFIX}${id}`, kind, tiles };
    }),
    twice = made
      .map(({ id }) => id)
      .filter((id, index, ids) => ids.indexOf(id) !== index),
    // A tile of water is in one sea or one lake. Land is otherwise: a river crosses a plain, and joins another.
    waters = new Map();

  if (twice.length > 0) {
    throw new Error(`These landmarks are listed twice: ${twice.join(', ')}`);
  }

  made
    .filter(({ kind }) => ['sea', 'gulf', 'lake'].includes(kind))
    .forEach(({ id, tiles }) =>
      tiles.forEach(([x, y]) => {
        if (waters.has(key(x, y))) {
          throw new Error(
            `The tile ${x},${y} is in both ${waters.get(key(x, y))} and ${id}`
          );
        }

        waters.set(key(x, y), id);
      })
    );

  return { rows: grid.map((row) => row.join('')), sites, landmarks: made };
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

  return `// Made by tools/make-map.js from tools/${FROM}: change those and run \`npm run map\`, not this.
${imports.join('\n')}

/**
 * How a place becomes a tile: ${tilesPerDegree} tiles to a degree both ways, from ${west}°E at the west edge and ${north}°N at the
 *  north. A tile is ${tileSize}.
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
 * ${citiesAre}: where each stood, and the tile it is on. That is the tile its place falls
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
 * ${about}: ${WIDTH} by ${HEIGHT} square tiles with an edge on every side, from ${west}°E to ${east}°E and
 *  from ${south}°N to ${north}°N. ${drawn}
 *  tools/${FROM} is the description it is made from, and says more.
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

// What is written as landmarkData.ts: each landmark's tiles as text, a tile as `x,y`, so that a landmark is a few
//  lines to read and not a thousand.
const landmarkSource = ({
  landmarks: made,
}) => `// Made by tools/make-map.js from tools/${FROM}: change those and run \`npm run map\`, not this.

/**
 * The map's landmarks (\`map.ts\`), as the generator found them on it: each one's id, its kind, and its tiles as
 *  text, each tile its column and its row from nought (\`x,y\`). \`landmarks.ts\` reads them. A river's tiles run
 *  from its source to its mouth, and everything else's row by row from the north-west.
 *
 * tools/${FROM} says what each is made of, and why these and by these names.
 */
export const LANDMARK_DATA: { id: string; kind: string; tiles: string }[] = [
${made
  .map(({ id, kind, tiles }) => {
    const lines = [];

    for (let from = 0; from < tiles.length; from += 16) {
      lines.push(
        tiles
          .slice(from, from + 16)
          .map(([x, y]) => `${x},${y}`)
          .join(' ')
      );
    }

    return `  {
    id: '${id}',
    kind: '${kind}',
    tiles: \`
${lines.map((line) => `      ${line}`).join('\n')}
    \`,
  },`;
  })
  .join('\n')}
];

export default LANDMARK_DATA;
`;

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

module.exports = {
  generate,
  source,
  landmarkSource,
  print,
  TARGET,
  LANDMARKS_TARGET,
};

if (require.main === module) {
  const made = generate(),
    [flag, value, capitals] = ARGUMENTS;

  if (flag === '--print') {
    process.stdout.write(
      `${print(made, Number(value ?? 1), (capitals ?? '').split(','))}\n`
    );
  } else if (flag === '--landmarks') {
    process.stdout.write(
      `${made.landmarks
        .map(({ id, kind, tiles }) => `${id}\t${kind}\t${tiles.length}`)
        .join('\n')}\n`
    );
  } else if (flag === '--stdout') {
    process.stdout.write(
      value === 'landmarks' ? landmarkSource(made) : source(made)
    );
  } else {
    writeFileSync(TARGET, source(made));
    writeFileSync(LANDMARKS_TARGET, landmarkSource(made));
  }
}
