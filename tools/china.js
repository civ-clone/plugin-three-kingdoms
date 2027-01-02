// China at the end of the Han, as `make-map.js` reads it: everything here is a longitude and a latitude, in degrees
//  east and north, and the generator turns it into tiles.
//
// It is drawn from geography as I know it, by hand and from memory, and it is approximate: the coast is the modern
//  one, simplified (the Han coast lay further inland in the Bohai and north of the Yangtze), the Yellow River follows
//  its Eastern Han course to the sea north of the Shandong hills, and every line is good to a tile or two (a tile is
//  a quarter of a degree, some 25 km) and no better. It is traced from no map, and from no game's.
//
// Terrains are the letters of the map's legend: D desert, F forest, G grassland, H hills, J jungle, M mountains,
//  O ocean, P plains, R river. A `mix` is how much of each a region has, most open first: the generator lays them in
//  patches, in that order.

/** The land of the map, west to east and north to south. A quarter of a degree a tile makes it 100 by 84. */
const bounds = { west: 98, east: 123, north: 42, south: 21, tilesPerDegree: 4 };

/**
 * Land, as polygons. The mainland's runs down the coast from Liaodong to the Gulf of Tonkin, and is closed round the
 *  outside of the map's west and north.
 */
const land = [
  [
    [124, 43],
    // Liaodong: its south coast, the tip at Lüshun, and Liaodong Bay.
    [124, 39.85],
    [123.4, 39.75],
    [122.8, 39.5],
    [122.2, 39.15],
    [121.7, 38.95],
    [121.15, 38.75],
    [121.3, 39.3],
    [121.6, 39.8],
    [122.15, 40.4],
    [122.0, 40.85],
    [121.3, 40.95],
    [120.85, 40.65],
    [120.2, 40.3],
    [119.7, 39.95],
    // The Bohai's west shore, past the mouths of the rivers of Hebei.
    [119.25, 39.35],
    [118.6, 39.1],
    [117.85, 39.1],
    [117.7, 38.6],
    [117.95, 38.2],
    [118.6, 37.95],
    // Laizhou Bay and round the Shandong peninsula.
    [118.95, 37.55],
    [119.2, 37.15],
    [119.75, 37.15],
    [120.2, 37.6],
    [120.75, 37.85],
    [121.4, 37.6],
    [122.1, 37.55],
    [122.6, 37.4],
    [122.45, 36.9],
    [121.6, 36.7],
    [120.9, 36.4],
    [120.4, 36.05],
    [119.95, 35.75],
    [119.5, 35.35],
    [119.25, 34.8],
    // The flat coast between the Huai and the Yangtze.
    [119.95, 34.3],
    [120.3, 33.6],
    [120.75, 32.9],
    [121.3, 32.3],
    [121.9, 31.85],
    // The Yangtze's mouth, Hangzhou Bay, and the cape at Ningbo.
    [121.35, 31.6],
    [121.95, 31.0],
    [121.4, 30.75],
    [120.9, 30.45],
    [120.35, 30.3],
    [120.9, 30.1],
    [121.4, 30.1],
    [121.8, 29.95],
    [122.1, 29.85],
    // Zhejiang and Fujian: a drowned coast, drawn straight.
    [121.9, 29.45],
    [121.55, 29.15],
    [121.65, 28.7],
    [121.3, 28.3],
    [120.95, 27.95],
    [120.6, 27.5],
    [120.25, 27.1],
    [119.9, 26.6],
    [119.7, 26.05],
    [119.4, 25.5],
    [118.95, 24.9],
    [118.2, 24.45],
    [117.6, 23.9],
    [116.8, 23.35],
    // Guangdong, the Pearl River's mouth, and the Leizhou peninsula, which runs off the map.
    [116.2, 22.95],
    [115.4, 22.75],
    [114.6, 22.65],
    [114.2, 22.3],
    [113.85, 22.55],
    [113.6, 22.9],
    [113.5, 22.2],
    [113.0, 21.9],
    [112.0, 21.75],
    [111.0, 21.45],
    // The Leizhou peninsula, cut short: it runs on south of the map, where the Gulf of Tonkin joins the sea round
    //  it. Here the sea passes it along the map's south edge, so that the gulf is no lake.
    [110.5, 21.3],
    // The Gulf of Tonkin's north shore, to the Red River's delta.
    [109.75, 21.45],
    [109.2, 21.6],
    [108.6, 21.75],
    [108.0, 21.55],
    [107.4, 21.3],
    [106.8, 20.9],
    [106.6, 20.4],
    [97, 20],
    [97, 43],
  ],
  // Taiwan: Yizhou, which Sun Quan sent a fleet to in 230.
  [
    [121.5, 25.3],
    [122.0, 25.0],
    [121.65, 24.0],
    [121.35, 23.0],
    [120.85, 21.9],
    [120.6, 22.4],
    [120.1, 23.1],
    [120.25, 23.9],
    [120.85, 24.7],
    [121.0, 25.05],
  ],
];

/** The great lakes, as ellipses: where its centre is, and how far it reaches east-west and north-south. */
const lakes = [
  { name: 'Dongting', at: [112.85, 29.15], reach: [0.3, 0.3] },
  { name: 'Poyang', at: [116.4, 29.25], reach: [0.25, 0.45] },
  { name: 'Tai', at: [120.2, 31.2], reach: [0.3, 0.3] },
  { name: 'Chao', at: [117.55, 31.6], reach: [0.15, 0.1] },
  { name: 'Qinghai', at: [100.2, 36.9], reach: [0.5, 0.25] },
];

/** Land nothing below paints, by latitude: the first whose `south` the tile is north of. */
const climate = [
  // The north: open, dry farmland.
  { south: 35.5, mix: { P: 55, G: 35, F: 5, H: 5 } },
  // Between the Yellow River and the Huai.
  { south: 33, mix: { G: 45, P: 45, F: 5, H: 5 } },
  // The Yangtze's country.
  { south: 29, mix: { G: 50, P: 10, F: 22, H: 18 } },
  // South of it: hills and forest.
  { south: 25, mix: { G: 32, F: 33, H: 28, J: 7 } },
  // The far south.
  { south: -90, mix: { G: 20, J: 35, F: 20, H: 25 } },
];

/**
 * What is painted over that, in this order, each over the last: `area` is a polygon, and `line` a path with a width
 *  in tiles, for a mountain range or a valley.
 */
const regions = [
  // The north and north-west: steppe, and the deserts beyond the passes.
  {
    name: 'the Mongolian steppe',
    area: [
      [104, 43],
      [124, 43],
      [124, 41.6],
      [119.5, 41.2],
      [115.5, 40.9],
      [111.5, 40.9],
      [107, 41.2],
      [104, 41.5],
    ],
    mix: { P: 55, G: 15, D: 15, H: 15 },
  },
  {
    name: 'the Gobi, the Badain Jaran and the Tengger',
    area: [
      [97, 43],
      [107.3, 43],
      [107, 40.9],
      [106, 39.6],
      [105.6, 38.4],
      [104.7, 37.5],
      [103.4, 37.7],
      [101.5, 39.0],
      [99.5, 39.9],
      [97, 40.6],
    ],
    mix: { D: 78, P: 10, H: 12 },
  },
  {
    name: 'the Loess Plateau',
    area: [
      [103.2, 37.4],
      [105.6, 38.4],
      [106.2, 37.4],
      [108, 37.9],
      [110.6, 39.4],
      [111.3, 39.4],
      [111.2, 37],
      [110.7, 35.3],
      [109.5, 35.0],
      [106.5, 34.9],
      [104.5, 34.6],
      [103, 35.3],
    ],
    mix: { P: 30, G: 12, H: 53, M: 5 },
  },
  {
    name: 'the Ordos, inside the Yellow River’s bend',
    area: [
      [107.2, 40.5],
      [110.6, 40.3],
      [110.9, 39.4],
      [109.6, 38.3],
      [108, 37.9],
      [106.9, 38.3],
      [106.9, 39.3],
    ],
    mix: { D: 60, P: 28, H: 12 },
  },
  {
    name: 'Shanxi, between the Yellow River and the Taihang',
    area: [
      [110.7, 35.3],
      [111.2, 37],
      [111.3, 39.4],
      [111.6, 40.6],
      [114.4, 40.7],
      [114.2, 38.2],
      [113.8, 36.6],
      [113.3, 35.2],
      [112.2, 35.0],
    ],
    mix: { P: 28, G: 14, H: 46, F: 6, M: 6 },
  },
  {
    name: 'the hills of Liaoxi and Rehe',
    area: [
      [115.5, 40.9],
      [119.5, 41.2],
      [124, 41.6],
      [124, 43],
      [121.2, 43],
      [121.2, 41.2],
      [119.8, 40.2],
      [117.5, 40.3],
      [115.5, 40.4],
    ],
    mix: { P: 22, G: 10, H: 40, F: 20, M: 8 },
  },
  {
    name: 'the Liao plain and Liaodong',
    area: [
      [121.4, 43],
      [124, 43],
      [124, 40.6],
      [122.3, 40.5],
      [121.4, 41.1],
    ],
    mix: { P: 50, G: 30, F: 10, H: 10 },
  },
  {
    name: 'the hills of Liaodong',
    area: [
      [124, 40.9],
      [124, 39.8],
      [121.2, 38.8],
      [121.7, 39.9],
      [122.6, 40.5],
    ],
    mix: { G: 20, P: 15, H: 40, F: 25 },
  },

  // The west: the Tibetan plateau's edge, and the highlands of the south-west.
  {
    name: 'the Tibetan plateau',
    area: [
      [97, 39],
      [99.5, 39.3],
      [101.8, 38.0],
      [103.1, 37.1],
      [103, 35.6],
      [103.6, 34.6],
      [104.6, 33.6],
      [104.9, 32.6],
      [103.9, 31.9],
      [103.3, 31.0],
      [103, 30.0],
      [102.9, 28.8],
      [103.4, 27.8],
      [102.4, 27.0],
      [100.6, 26.6],
      [99.6, 25.3],
      [97, 25],
    ],
    mix: { P: 4, H: 21, M: 75 },
  },
  {
    name: 'Qinghai Lake’s grasslands and the Huangshui valley',
    area: [
      [99.3, 37.4],
      [101.2, 37.3],
      [103, 36.6],
      [103, 36.0],
      [101.2, 36.2],
      [99.4, 36.4],
    ],
    mix: { P: 45, G: 15, H: 30, M: 10 },
  },
  {
    name: 'the Hexi Corridor',
    line: [
      [97.5, 39.9],
      [98.6, 39.7],
      [100.4, 39.0],
      [101.9, 38.3],
      [102.7, 37.9],
      [103.6, 37.3],
    ],
    width: 2,
    mix: { P: 60, G: 15, D: 25 },
  },
  {
    name: 'the Yunnan-Guizhou plateau',
    area: [
      [97, 25],
      [99.6, 25.3],
      [100.6, 26.6],
      [102.4, 27.0],
      [103.4, 27.8],
      [104.6, 28.4],
      [106.5, 28.4],
      [108.6, 28.9],
      [109.6, 27.4],
      [109.2, 25.6],
      [107.4, 24.8],
      [105.6, 24.2],
      [104.2, 23.3],
      [102, 22.6],
      [100, 22.4],
      [97, 23],
    ],
    mix: { G: 14, P: 4, F: 22, H: 42, M: 18 },
  },
  {
    name: 'the jungle of the far south-west',
    area: [
      [97, 23.4],
      [100, 22.8],
      [102, 23.0],
      [104.2, 23.3],
      [105.6, 22.6],
      [106.6, 20],
      [97, 20],
    ],
    mix: { G: 8, J: 55, H: 25, M: 12 },
  },

  // The basins and plains where the powers stand.
  {
    name: 'the Sichuan basin',
    area: [
      [103.5, 31.4],
      [104.4, 32.1],
      [105.8, 32.3],
      [107.3, 31.9],
      [108.3, 31.0],
      [108.1, 30.0],
      [107.1, 29.2],
      [105.7, 28.6],
      [104.4, 28.6],
      [103.6, 29.3],
      [103.3, 30.4],
    ],
    mix: { G: 50, P: 22, F: 8, H: 20 },
  },
  {
    name: 'the Chengdu plain',
    area: [
      [103.6, 31.3],
      [104.6, 31.4],
      [105.0, 30.6],
      [104.4, 29.8],
      [103.6, 30.0],
    ],
    mix: { G: 75, P: 25 },
  },
  {
    name: 'the North China plain',
    area: [
      [113.4, 35.0],
      [114.0, 36.4],
      [114.5, 38.2],
      [115.0, 39.4],
      [116.0, 40.2],
      [117.6, 40.2],
      [119.6, 39.9],
      [117.6, 38.4],
      [118.9, 37.6],
      [117.4, 36.9],
      [116.6, 35.6],
      [117.4, 34.6],
      [118.6, 34.6],
      [119.3, 34.7],
      [120.3, 33.6],
      [118.8, 32.9],
      [116.4, 32.6],
      [114.4, 32.6],
      [113.4, 33.2],
      [112.8, 34.4],
    ],
    mix: { P: 50, G: 44, F: 6 },
  },
  {
    name: 'the Nanyang basin',
    area: [
      [111.8, 33.3],
      [113.1, 33.3],
      [113.2, 32.5],
      [112.5, 32.0],
      [111.7, 32.4],
    ],
    mix: { G: 50, P: 40, F: 10 },
  },
  {
    name: 'the Jianghan plain',
    area: [
      [111.7, 31.0],
      [113.2, 31.6],
      [114.6, 31.2],
      [114.9, 30.1],
      [113.5, 29.5],
      [111.8, 29.7],
    ],
    mix: { G: 68, P: 14, F: 18 },
  },
  {
    name: 'the Hunan basin',
    area: [
      [111.4, 29.6],
      [113.5, 29.5],
      [113.6, 27.2],
      [112.9, 26.3],
      [111.5, 26.4],
      [111.2, 28],
    ],
    mix: { G: 48, P: 6, F: 26, H: 20 },
  },
  {
    name: 'the Jiangxi basin',
    area: [
      [114.9, 29.6],
      [117, 29.7],
      [117.3, 28.1],
      [116, 26.5],
      [114.7, 26.7],
      [114.6, 28.4],
    ],
    mix: { G: 48, P: 6, F: 26, H: 20 },
  },
  {
    name: 'the lower Yangtze and the plain round Lake Tai',
    area: [
      [117.6, 31.0],
      [118.2, 32.7],
      [120.6, 33.0],
      [122, 32],
      [122, 30.7],
      [120.4, 30.2],
      [119.4, 30.8],
      [118.4, 30.7],
    ],
    mix: { G: 68, P: 16, F: 10, H: 6 },
  },
  {
    name: 'the hills of Zhejiang and Fujian',
    area: [
      [119.4, 30.6],
      [120.3, 30.1],
      [122.2, 29.9],
      [121, 27.8],
      [119.8, 25.9],
      [118.2, 24.3],
      [116.8, 23.2],
      [116.2, 24.6],
      [117.2, 26.4],
      [118.2, 28.2],
      [118.2, 29.6],
    ],
    mix: { G: 20, F: 34, H: 36, M: 10 },
  },
  {
    name: 'the Ningshao plain, south of Hangzhou Bay',
    area: [
      [120.0, 30.35],
      [121.9, 30.1],
      [121.8, 29.6],
      [120.6, 29.3],
      [120.0, 29.6],
    ],
    mix: { G: 70, P: 10, F: 10, H: 10 },
  },
  {
    name: 'Lingnan',
    area: [
      [107.4, 24.8],
      [109.2, 25.4],
      [112, 24.9],
      [115, 24.6],
      [116.4, 24.4],
      [116.9, 23.3],
      [114, 22],
      [110, 20],
      [106.6, 20],
      [105.6, 22.6],
      [105.6, 24.2],
    ],
    mix: { G: 22, J: 32, F: 18, H: 28 },
  },
  {
    name: 'the Pearl River’s delta',
    area: [
      [112.5, 23.6],
      [114.1, 23.5],
      [114.0, 22.3],
      [112.8, 22.0],
    ],
    mix: { G: 65, J: 25, F: 10 },
  },
  {
    name: 'Taiwan',
    area: [
      [121.6, 25.4],
      [122.2, 25],
      [121.5, 22.8],
      [120.8, 21.8],
      [120, 23],
      [120.8, 25],
    ],
    mix: { G: 20, J: 25, H: 25, M: 30 },
  },
  {
    name: 'the hills of Shandong',
    area: [
      [116.9, 36.6],
      [118.5, 36.7],
      [119.2, 35.9],
      [118.6, 35.0],
      [117.6, 34.8],
      [116.9, 35.4],
    ],
    mix: { P: 22, G: 10, F: 10, H: 48, M: 10 },
  },
  {
    name: 'the hills of the Shandong peninsula',
    area: [
      [120.2, 37.7],
      [122.6, 37.5],
      [122.5, 36.8],
      [120.6, 36.3],
      [119.9, 36.9],
    ],
    mix: { P: 28, G: 22, H: 42, F: 8 },
  },

  // The ranges.
  {
    name: 'the Qilian mountains',
    line: [
      [97.2, 39.2],
      [99.2, 38.6],
      [101, 37.8],
      [102.6, 37.2],
    ],
    width: 3,
    mix: { H: 25, M: 75 },
  },
  {
    name: 'the Helan mountains',
    line: [
      [105.8, 38.3],
      [106.2, 39.3],
    ],
    width: 1,
    mix: { H: 40, M: 60 },
  },
  {
    name: 'the Yin mountains',
    line: [
      [106.6, 41.1],
      [108.6, 41.2],
      [110.6, 41.0],
      [112.6, 41.1],
    ],
    width: 1.6,
    mix: { H: 50, M: 50 },
  },
  {
    name: 'the Liupan mountains',
    line: [
      [106.2, 36.4],
      [106.3, 35.0],
    ],
    width: 1.4,
    mix: { H: 50, M: 50 },
  },
  {
    name: 'the Qinling',
    line: [
      [104.4, 34.2],
      [106, 34.0],
      [107.5, 33.85],
      [109, 33.85],
      [110.4, 34.05],
      [111.4, 33.95],
      [112.3, 33.75],
    ],
    width: 3,
    mix: { H: 30, M: 70 },
  },
  {
    name: 'the Daba mountains, and on to the Gorges and the Wuling',
    line: [
      [105.3, 32.75],
      [107, 32.45],
      [108.5, 32.05],
      [109.7, 31.65],
      [110.7, 31.45],
      [110.6, 30.5],
      [109.9, 29.6],
      [110.2, 28.7],
    ],
    width: 3,
    mix: { F: 8, H: 42, M: 50 },
  },
  {
    name: 'the Xuefeng mountains',
    line: [
      [110.5, 28.4],
      [110.5, 27.2],
      [110.1, 26.3],
    ],
    width: 2,
    mix: { F: 10, H: 60, M: 30 },
  },
  {
    name: 'the Lüliang mountains',
    line: [
      [111.2, 36.3],
      [111.4, 37.6],
      [111.7, 38.8],
    ],
    width: 2,
    mix: { H: 55, M: 45 },
  },
  {
    name: 'the Taihang mountains',
    line: [
      [112.6, 35.15],
      [113.4, 35.5],
      [113.7, 36.2],
      [113.9, 37.2],
      [114.0, 38.2],
      [114.5, 39.2],
      [115.4, 40.0],
    ],
    width: 2.4,
    mix: { H: 40, M: 60 },
  },
  {
    name: 'the Yan mountains',
    line: [
      [115.4, 40.4],
      [117.2, 40.6],
      [118.8, 40.5],
      [119.6, 40.3],
    ],
    width: 2,
    mix: { F: 10, H: 45, M: 45 },
  },
  {
    name: 'Mount Tai and the Yimeng hills',
    line: [
      [117.1, 36.25],
      [118.0, 36.0],
      [118.5, 35.6],
    ],
    width: 1.4,
    mix: { H: 55, M: 45 },
  },
  {
    name: 'the Tongbai and Dabie mountains',
    line: [
      [113.0, 32.45],
      [114.0, 31.95],
      [115.2, 31.35],
      [116.2, 30.95],
      [116.8, 30.75],
    ],
    width: 2,
    mix: { F: 12, H: 50, M: 38 },
  },
  {
    name: 'the Mufu and Jiuling hills',
    line: [
      [113.8, 29.2],
      [114.8, 28.9],
      [115.3, 28.8],
    ],
    width: 1.6,
    mix: { F: 20, H: 60, M: 20 },
  },
  {
    name: 'the Luoxiao mountains',
    line: [
      [114.0, 28.4],
      [113.9, 27.4],
      [114.1, 26.3],
    ],
    width: 1.6,
    mix: { F: 20, H: 55, M: 25 },
  },
  {
    name: 'the Huangshan and Tianmu hills',
    line: [
      [117.6, 30.2],
      [118.4, 30.1],
      [119.3, 30.3],
    ],
    width: 1.6,
    mix: { F: 25, H: 50, M: 25 },
  },
  {
    name: 'the Wuyi mountains',
    line: [
      [119.2, 28.7],
      [118.3, 27.9],
      [117.5, 27.0],
      [116.9, 26.0],
      [116.3, 25.0],
    ],
    width: 2.6,
    mix: { F: 15, H: 40, M: 45 },
  },
  {
    name: 'the Nanling',
    line: [
      [110.2, 25.9],
      [111.4, 25.3],
      [112.8, 25.2],
      [114.0, 25.3],
      [115.4, 24.9],
    ],
    width: 2.6,
    mix: { F: 20, H: 45, M: 35 },
  },

  // The valleys the ranges leave.
  {
    name: 'Guanzhong, the Wei’s valley',
    line: [
      [107.0, 34.4],
      [108.2, 34.4],
      [109.4, 34.55],
      [110.2, 34.7],
    ],
    width: 2,
    mix: { G: 50, P: 50 },
  },
  {
    name: 'the Hanzhong basin',
    line: [
      [106.6, 33.15],
      [107.7, 33.1],
    ],
    width: 2,
    mix: { G: 70, P: 30 },
  },
  {
    name: 'the Fen’s valley',
    line: [
      [112.6, 38.2],
      [112.5, 37.6],
      [111.9, 36.9],
      [111.5, 36.0],
      [111.2, 35.6],
      [110.7, 35.5],
    ],
    width: 2,
    mix: { P: 60, G: 40 },
  },
  {
    name: 'the Taiyuan basin, round Jinyang',
    area: [
      [111.95, 38.15],
      [113.0, 38.15],
      [113.0, 37.3],
      [111.95, 37.3],
    ],
    mix: { P: 60, G: 40 },
  },
  {
    name: 'the Luo’s valley, round Luoyang',
    line: [
      [111.8, 34.5],
      [112.9, 34.75],
    ],
    width: 2,
    mix: { P: 50, G: 50 },
  },
];

/**
 * The rivers, each from its source, or where it comes onto the map, to its mouth: the sea, a lake, or a point on a
 *  river listed before it. A river is one tile wide and one unbroken run of tiles, each sharing a side with another
 *  of its own, and the generator refuses one that isn't, or that doesn't reach the sea. Its mouth is the last of
 *  its tiles: beside the sea or a lake, or a tile of the river it joins.
 *
 * The Yangtze runs past Dongting Lake, beside it, as a river of its own, and not through it: the lake is the Xiang's
 *  and the Yuan's mouth, and no part of the Yangtze's course.
 */
const rivers = [
  {
    name: 'the Yellow River',
    path: [
      [100.0, 35.3],
      [101.4, 36.0],
      [102.6, 35.9],
      [103.4, 36.1],
      [103.8, 36.05],
      [104.6, 36.7],
      [105.2, 37.5],
      [106.3, 38.5],
      [106.8, 39.3],
      [107.0, 40.3],
      // The great bend: east under the Yin mountains, then south between Shaanxi and Shanxi.
      [107.6, 40.8],
      [108.8, 40.75],
      [109.9, 40.55],
      [111.2, 40.3],
      [111.2, 39.4],
      [110.9, 38.4],
      [110.7, 37.5],
      [110.45, 36.2],
      [110.6, 35.55],
      [110.3, 34.65],
      // East past Luoyang, and from Xingyang north-east to the Bohai, as it ran from 70 until the eleventh century.
      [111.2, 34.8],
      [112.45, 34.9],
      [113.05, 34.9],
      [113.5, 34.95],
      [114.4, 35.4],
      [115.0, 35.8],
      [115.9, 36.4],
      [116.8, 36.95],
      [117.7, 37.4],
      [118.4, 37.7],
      [119.2, 38.1],
    ],
  },
  {
    name: 'the Luo, past Luoyang',
    path: [
      [110.9, 34.15],
      [111.9, 34.4],
      [112.5, 34.45],
      [113.05, 34.9],
    ],
  },
  {
    name: 'the Huangshui',
    path: [
      [100.9, 36.9],
      [101.8, 36.6],
      [102.8, 36.3],
      [103.4, 36.1],
    ],
  },
  {
    name: 'the Wei',
    path: [
      [104.6, 35.0],
      [105.7, 34.6],
      [107.15, 34.4],
      [108.7, 34.4],
      [109.0, 34.45],
      [109.6, 34.55],
      [110.3, 34.65],
    ],
  },
  {
    name: 'the Jing',
    path: [
      [106.6, 35.6],
      [107.6, 35.2],
      [108.4, 34.8],
      [109.0, 34.45],
    ],
  },
  {
    name: 'the Fen',
    path: [
      [112.1, 38.7],
      [112.5, 38.0],
      [112.3, 37.4],
      [111.9, 37.0],
      [111.6, 36.1],
      [111.3, 35.6],
      [110.6, 35.55],
    ],
  },
  {
    name: 'the Hutuo',
    path: [
      [113.2, 38.9],
      [113.6, 38.4],
      [114.6, 38.15],
      [115.8, 38.2],
      [116.8, 38.2],
      [117.4, 38.5],
      [118.2, 38.7],
    ],
  },
  {
    // North-east across the plain, apart from the Yellow River, to join the Hutuo near Nanpi.
    name: 'the Zhang, past Ye',
    path: [
      [113.3, 36.9],
      [113.8, 36.45],
      [114.4, 36.4],
      [115.1, 36.8],
      [115.8, 37.4],
      [116.4, 37.9],
      [116.8, 38.2],
    ],
  },
  {
    name: 'the Sanggan, past Ji',
    path: [
      [112.9, 39.6],
      [114.0, 40.1],
      [115.3, 40.2],
      [115.9, 39.95],
      [116.4, 39.7],
      [117.1, 39.3],
      [118.2, 38.95],
    ],
  },
  {
    name: 'the Luan',
    path: [
      [117.0, 41.6],
      [117.8, 40.9],
      [118.6, 40.2],
      [119.0, 39.6],
      [119.4, 39.0],
    ],
  },
  {
    name: 'the Liao',
    path: [
      [123.4, 42.3],
      [122.8, 41.6],
      [122.2, 41.1],
      [121.8, 40.6],
    ],
  },
  {
    name: 'the Zi, past Linzi',
    path: [
      [118.0, 36.3],
      [118.4, 36.8],
      [118.6, 37.2],
      [119.3, 37.6],
    ],
  },
  {
    name: 'the Huai',
    path: [
      [113.3, 32.4],
      [114.1, 32.3],
      [115.4, 32.45],
      [116.5, 32.55],
      [116.9, 32.65],
      [117.4, 32.95],
      [118.5, 33.0],
      [119.0, 33.55],
      [119.7, 33.9],
      [120.6, 34.2],
    ],
  },
  {
    name: 'the Ying, past Xuchang',
    path: [
      [113.0, 34.45],
      [113.5, 34.15],
      [113.9, 33.9],
      [114.65, 33.6],
      [115.8, 32.9],
      [116.5, 32.55],
    ],
  },
  {
    name: 'the Si, past Pengcheng and Xiapi',
    path: [
      [117.3, 35.7],
      [116.9, 35.0],
      [117.2, 34.3],
      [118.0, 34.2],
      [118.6, 33.85],
      [119.0, 33.55],
    ],
  },
  {
    name: 'the Bian and the Sui, from Chenliu',
    path: [
      [114.2, 34.65],
      [114.7, 34.65],
      [115.6, 34.4],
      [116.5, 34.2],
      [117.2, 34.3],
    ],
  },
  {
    name: 'the Yangtze',
    path: [
      // The Jinsha, round its bends in the mountains of the south-west.
      [98.9, 29.6],
      [99.4, 27.8],
      [100.2, 26.9],
      [101.7, 26.5],
      [102.9, 26.4],
      [103.3, 27.5],
      [103.9, 28.4],
      [104.6, 28.8],
      [105.45, 28.9],
      [106.55, 29.55],
      [107.4, 29.75],
      [108.4, 30.8],
      // The Gorges.
      [109.5, 31.0],
      [110.0, 31.05],
      [110.7, 30.95],
      [111.3, 30.7],
      [112.2, 30.3],
      [112.9, 29.8],
      [113.15, 29.5],
      [113.7, 29.9],
      [114.3, 30.55],
      [114.9, 30.4],
      [115.3, 30.0],
      [116.0, 29.8],
      [116.4, 29.8],
      [117.05, 30.5],
      [117.8, 30.95],
      [118.35, 31.4],
      [118.7, 32.15],
      [119.45, 32.2],
      [120.3, 31.95],
      [121.3, 31.7],
      [122.4, 31.5],
    ],
  },
  {
    name: 'the Min, past Chengdu',
    path: [
      [103.6, 32.3],
      [103.6, 31.0],
      [103.9, 30.5],
      [103.75, 29.55],
      [104.6, 28.8],
    ],
  },
  {
    name: 'the Jialing',
    path: [
      [106.0, 33.6],
      [105.85, 32.4],
      [106.0, 31.55],
      [106.1, 30.8],
      [106.3, 30.0],
      [106.55, 29.55],
    ],
  },
  {
    name: 'the Wu',
    path: [
      [105.8, 26.9],
      [107.2, 27.6],
      [108.3, 28.6],
      [107.9, 29.2],
      [107.4, 29.75],
    ],
  },
  {
    name: 'the Han',
    path: [
      [106.3, 33.2],
      [107.0, 33.1],
      [108.0, 32.9],
      [109.0, 32.7],
      [110.0, 32.85],
      [110.8, 32.85],
      [111.5, 32.55],
      [112.15, 32.05],
      [112.3, 31.6],
      [112.6, 30.9],
      [113.4, 30.4],
      [114.3, 30.55],
    ],
  },
  {
    name: 'the Bai, past Wancheng',
    path: [
      [112.3, 33.6],
      [112.55, 33.05],
      [112.4, 32.5],
      [112.15, 32.05],
    ],
  },
  {
    name: 'the Xiang',
    path: [
      [110.9, 25.5],
      [111.6, 26.2],
      [112.6, 26.9],
      [112.9, 27.8],
      [112.95, 28.3],
      [112.85, 29.15],
    ],
  },
  {
    name: 'the Yuan',
    path: [
      [109.4, 27.0],
      [110.0, 27.9],
      [110.9, 28.6],
      [111.7, 29.0],
      [112.85, 29.15],
    ],
  },
  {
    name: 'the Gan',
    path: [
      [114.95, 25.3],
      [114.95, 25.85],
      [115.0, 27.1],
      [115.8, 28.6],
      [116.4, 29.1],
    ],
  },
  {
    name: 'the Qiantang',
    path: [
      [118.3, 29.3],
      [118.9, 29.0],
      [119.5, 29.2],
      [119.7, 29.8],
      [120.2, 30.2],
      [121.0, 30.35],
    ],
  },
  {
    name: 'the Min of Fujian',
    path: [
      [117.6, 26.8],
      [118.2, 26.65],
      [119.3, 26.05],
      [120.2, 26.1],
    ],
  },
  {
    name: 'the Pearl River’s western branch, the Xi',
    path: [
      [105.4, 25.0],
      [106.2, 25.1],
      [107.5, 24.6],
      [108.9, 23.8],
      [110.1, 23.4],
      [111.3, 23.5],
      [112.45, 23.05],
      [113.0, 23.1],
      [113.3, 22.9],
      [113.9, 22.2],
    ],
  },
  {
    name: 'the Yu, past Nanning',
    path: [
      [107.0, 22.6],
      [108.35, 22.8],
      [109.3, 23.0],
      [110.1, 23.4],
    ],
  },
  {
    name: 'the Gui, from Guilin',
    path: [
      [110.4, 25.6],
      [110.5, 24.8],
      [111.3, 23.5],
    ],
  },
  {
    name: 'the Bei',
    path: [
      [113.6, 25.0],
      [113.5, 24.3],
      [113.05, 23.7],
      [113.0, 23.1],
    ],
  },
];

/**
 * The cities the scenario opens with, where they stood (or where the city that stands there now does). Each is put
 *  on the tile its place falls in, or on the one beside it when that is a river's, and its tile is cleared: Grassland
 *  or Plains. `on` names what it stood on or by, and the generator refuses a city that ends up more than two tiles
 *  from it.
 */
const cities = [
  // Wei: what Cao Cao held in 200.
  { name: 'Xuchang', at: [113.8, 34.0], on: 'the Ying, past Xuchang' },
  { name: 'Luoyang', at: [112.45, 34.65], on: 'the Luo, past Luoyang' },
  {
    name: 'Chenliu',
    at: [114.5, 34.75],
    on: 'the Bian and the Sui, from Chenliu',
  },
  { name: 'Xiapi', at: [118.0, 34.3], on: 'the Si, past Pengcheng and Xiapi' },
  { name: 'Wancheng', at: [112.5, 33.0], on: 'the Bai, past Wancheng' },
  // Hebei: Yuan Shao's four provinces, Ji, Bing, You and Qing.
  { name: 'Ye', at: [114.35, 36.3], on: 'the Zhang, past Ye' },
  { name: 'Nanpi', at: [116.7, 38.05], on: 'the Hutuo' },
  { name: 'Jinyang', at: [112.55, 37.85], on: 'the Fen' },
  { name: 'Ji', at: [116.4, 39.9], on: 'the Sanggan, past Ji' },
  { name: 'Linzi', at: [118.3, 36.85], on: 'the Zi, past Linzi' },
  // Shu: what Liu Bei held by 219.
  { name: 'Chengdu', at: [104.07, 30.67], on: 'the Min, past Chengdu' },
  { name: 'Nanzheng', at: [107.03, 33.07], on: 'the Han' },
  { name: 'Jiangzhou', at: [106.55, 29.56], on: 'the Yangtze' },
  { name: 'Langzhong', at: [105.97, 31.58], on: 'the Jialing' },
  { name: 'Baidi', at: [109.5, 31.05], on: 'the Yangtze' },
  // Wu: what Sun Quan inherited in 200.
  { name: 'Jianye', at: [118.78, 32.05], on: 'the Yangtze' },
  { name: 'Wuxian', at: [120.6, 31.3], on: 'Tai' },
  { name: 'Shanyin', at: [120.58, 30.0], on: 'the sea' },
  { name: 'Chaisang', at: [116.0, 29.7], on: 'the Yangtze' },
  { name: 'Nanchang', at: [115.9, 28.68], on: 'the Gan' },
];

/**
 * The seas, each as an area: the generator names every tile of the open sea inside one, and refuses a tile in two.
 *  The lines between them are those drawn in China. The Bohai ends at the strait between Liaodong's tip and the Shandong
 *  peninsula, the Yellow Sea at the Yangtze's mouth, and the East China Sea, which takes in the strait between
 *  Fujian and Taiwan, at a line from where Fujian meets Guangdong to Taiwan's south cape. The Gulf of Tonkin is what
 *  lies west of the Leizhou peninsula. The water east and south of Taiwan is the open ocean, and has no name here.
 */
const seas = [
  {
    name: 'the Bohai',
    area: [
      [117, 41.5],
      [122.6, 41.5],
      [122.6, 40.2],
      [121.2, 38.9],
      [120.8, 37.7],
      [120.8, 36.9],
      [117, 36.9],
    ],
  },
  {
    name: 'the Yellow Sea',
    area: [
      [121.2, 38.9],
      [122.6, 40.2],
      [124.5, 40.5],
      [124.5, 31.7],
      [118, 31.7],
      [118, 36.9],
      [120.8, 36.9],
      [120.8, 37.7],
    ],
  },
  {
    name: 'the East China Sea',
    area: [
      [117.1, 31.7],
      [124.5, 31.7],
      [124.5, 25.0],
      [122.0, 25.0],
      [121.4, 23.5],
      [120.85, 21.9],
      [117.1, 23.4],
    ],
  },
  {
    name: 'the South China Sea',
    area: [
      [117.1, 23.4],
      [120.85, 21.9],
      [120.85, 20.5],
      [110.45, 20.5],
      [110.45, 22.5],
      [114, 23.6],
    ],
  },
  {
    name: 'the Gulf of Tonkin',
    area: [
      [105, 22.5],
      [110.45, 22.5],
      [110.45, 20.5],
      [105, 20.5],
    ],
  },
];

/**
 * The landmarks: the parts of the map that have a name a player is shown (@civ-clone/core-landmark). Each is made
 *  of what is described above, by its `name` there, and the generator works out its tiles from the finished map:
 *
 * - `rivers`: the tiles each river is drawn on, from source to mouth. Where a river joins another, the tile they
 *    meet on is in both.
 * - `regions`, for a `mountain-range`: the Hills and Mountains tiles those regions painted last. For a `plateau`,
 *    a `plain` or a `basin`: every land tile they painted last, whatever is on it now, so a river that crosses a
 *    plain is in both.
 * - `within` keeps only the tiles inside an area, where one region here is more than one thing on the ground.
 * - `lakes` and `seas`: their tiles.
 *
 * An `id` is lower-case words joined by hyphens: the generator puts `three-kingdoms-` before it, and
 *  ui-three-kingdoms words its name by it (`Landmarks.<id>.name`). The names above are notes for whoever draws the
 *  map, and no player sees them.
 *
 * These are the ones a general of the year 200 would have known, and a reader now can find in an atlas. They carry
 *  the names an English reader knows them by, though several are later than the period: the Yellow River was
 *  simply He, "the River", and the Yangtze Jiang; the Pearl River's main stream, the Xi, was the Yu; the Nanling
 *  were the Five Ranges; Poyang Lake was the smaller Pengli Marsh, Qinghai Lake the Western Sea, and the East and
 *  South China Seas the Eastern and Southern Seas, the Yellow Sea being part of the Eastern; "Sichuan" is a Song name for what was Ba and Shu, "Ordos" a
 *  Mongol one for the land inside the Yellow River's bend, "Tibetan" one for the Qiang's high country, and "Tonkin"
 *  is fifteenth-century, for the gulf off Jiaozhi. The Bohai, the Qinling, the Taihang, the Qilian, Guanzhong,
 *  Hanzhong, Hexi and most of the rivers are called what they were then. "Loess Plateau", "North China Plain" and
 *  "Jianghan Plain" are a geographer's names, of no period.
 *
 * The country between the ranges that is a power's and not a place (Hebei, Jiangdong, Lingnan) is left out, as are
 *  the smaller rivers and hills: a map with every name on it can't be read.
 */
const landmarks = [
  // The rivers of the north.
  { id: 'yellow-river', kind: 'river', rivers: ['the Yellow River'] },
  { id: 'wei-river', kind: 'river', rivers: ['the Wei'] },
  { id: 'jing-river', kind: 'river', rivers: ['the Jing'] },
  { id: 'luo-river', kind: 'river', rivers: ['the Luo, past Luoyang'] },
  { id: 'fen-river', kind: 'river', rivers: ['the Fen'] },
  { id: 'zhang-river', kind: 'river', rivers: ['the Zhang, past Ye'] },
  { id: 'hutuo-river', kind: 'river', rivers: ['the Hutuo'] },
  // Between the Yellow River and the Yangtze.
  { id: 'huai-river', kind: 'river', rivers: ['the Huai'] },
  { id: 'ying-river', kind: 'river', rivers: ['the Ying, past Xuchang'] },
  {
    id: 'si-river',
    kind: 'river',
    rivers: ['the Si, past Pengcheng and Xiapi'],
  },
  // The Yangtze and what runs into it, and the south.
  { id: 'yangtze-river', kind: 'river', rivers: ['the Yangtze'] },
  { id: 'min-river', kind: 'river', rivers: ['the Min, past Chengdu'] },
  { id: 'jialing-river', kind: 'river', rivers: ['the Jialing'] },
  { id: 'han-river', kind: 'river', rivers: ['the Han'] },
  { id: 'xiang-river', kind: 'river', rivers: ['the Xiang'] },
  { id: 'gan-river', kind: 'river', rivers: ['the Gan'] },
  {
    id: 'pearl-river',
    kind: 'river',
    rivers: ['the Pearl River’s western branch, the Xi'],
  },

  // The ranges.
  {
    id: 'qilian-mountains',
    kind: 'mountain-range',
    regions: ['the Qilian mountains'],
  },
  { id: 'qinling-mountains', kind: 'mountain-range', regions: ['the Qinling'] },
  {
    // The Daba alone: the same line runs on east and south through the Gorges and the Wuling.
    id: 'daba-mountains',
    kind: 'mountain-range',
    regions: ['the Daba mountains, and on to the Gorges and the Wuling'],
    within: [
      [104, 34],
      [110.2, 34],
      [110.2, 31.3],
      [104, 31.3],
    ],
  },
  {
    id: 'taihang-mountains',
    kind: 'mountain-range',
    regions: ['the Taihang mountains'],
  },
  {
    id: 'yan-mountains',
    kind: 'mountain-range',
    regions: ['the Yan mountains'],
  },
  {
    // With the Tongbai, which are its western end.
    id: 'dabie-mountains',
    kind: 'mountain-range',
    regions: ['the Tongbai and Dabie mountains'],
  },
  {
    id: 'wuyi-mountains',
    kind: 'mountain-range',
    regions: ['the Wuyi mountains'],
  },
  { id: 'nanling-mountains', kind: 'mountain-range', regions: ['the Nanling'] },

  // The high country.
  {
    // North of the Yangtze's great bend: the region runs on south as the ranges of western Yunnan.
    id: 'tibetan-plateau',
    kind: 'plateau',
    regions: [
      'the Tibetan plateau',
      'Qinghai Lake’s grasslands and the Huangshui valley',
    ],
    within: [
      [96, 40],
      [106, 40],
      [106, 27.5],
      [96, 27.5],
    ],
  },
  { id: 'loess-plateau', kind: 'plateau', regions: ['the Loess Plateau'] },
  {
    id: 'ordos-plateau',
    kind: 'plateau',
    regions: ['the Ordos, inside the Yellow River’s bend'],
  },

  // The plains and basins.
  { id: 'hexi-corridor', kind: 'plain', regions: ['the Hexi Corridor'] },
  {
    id: 'guanzhong-plain',
    kind: 'plain',
    regions: ['Guanzhong, the Wei’s valley'],
  },
  {
    id: 'north-china-plain',
    kind: 'plain',
    regions: ['the North China plain'],
  },
  { id: 'hanzhong-basin', kind: 'basin', regions: ['the Hanzhong basin'] },
  {
    id: 'sichuan-basin',
    kind: 'basin',
    regions: ['the Sichuan basin', 'the Chengdu plain'],
  },
  { id: 'nanyang-basin', kind: 'basin', regions: ['the Nanyang basin'] },
  { id: 'jianghan-plain', kind: 'plain', regions: ['the Jianghan plain'] },

  // The lakes.
  { id: 'qinghai-lake', kind: 'lake', lakes: ['Qinghai'] },
  { id: 'dongting-lake', kind: 'lake', lakes: ['Dongting'] },
  { id: 'poyang-lake', kind: 'lake', lakes: ['Poyang'] },
  { id: 'chao-lake', kind: 'lake', lakes: ['Chao'] },
  { id: 'tai-lake', kind: 'lake', lakes: ['Tai'] },

  // The seas.
  { id: 'bohai-sea', kind: 'sea', seas: ['the Bohai'] },
  { id: 'yellow-sea', kind: 'sea', seas: ['the Yellow Sea'] },
  { id: 'east-china-sea', kind: 'sea', seas: ['the East China Sea'] },
  { id: 'south-china-sea', kind: 'sea', seas: ['the South China Sea'] },
  { id: 'gulf-of-tonkin', kind: 'gulf', seas: ['the Gulf of Tonkin'] },
];

module.exports = {
  id: 'three-kingdoms-china-2',
  directory: '.',
  from: 'china.js',
  tileSize: 'some 25 km across',
  citiesAre: 'The cities the scenario opens with',
  about: 'China at the end of the Han',
  drawn: `It is drawn from geography, by hand, and is approximate: the coast is the modern
 *  one, simplified, the Yellow River follows its Eastern Han course, and nothing is truer than a tile or two.`,
  bounds,
  land,
  lakes,
  climate,
  regions,
  rivers,
  cities,
  seas,
  landmarks,
};
