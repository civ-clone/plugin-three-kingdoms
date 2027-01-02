// Jing province and the middle Yangtze in 208, as `make-map.js` reads it, for the chapter Red Cliffs: the country
//  from Cao Cao's road south at Wancheng to the four commanderies beyond the lakes, and down the river to Sun Quan at
//  Chaisang. Everything is a longitude and a latitude in degrees, as in `china.js`, and drawn the same way: by hand,
//  from geography as I know it, and from no map and no game's. It is twice as close, so a tile is some 12 km.
//
// The great rivers are wide enough here to fight on. The Yangtze, the Han below Xiangyang and the Xiang below Linxiang
//  are Ocean (`waterways`), which a ship sails and an army can't cross without one. The rest are River.
//
// The lakes were another shape: Dongting was smaller than it became and Poyang hardly there, and the marsh of Yunmeng
//  lay between Jiangling and Xiakou. The marsh is here, and the lakes are near enough what they are now.

const bounds = {
  west: 110,
  east: 117.5,
  north: 33.5,
  south: 25.25,
  tilesPerDegree: 8,
};

// All of it is land until the water is put in.
const land = [
  [
    [109, 34.5],
    [118.5, 34.5],
    [118.5, 24],
    [109, 24],
  ],
];

const lakes = [
  { name: 'Dongting', at: [112.8, 29.1], reach: [0.42, 0.24] },
  { name: 'Poyang', at: [116.3, 29.15], reach: [0.27, 0.42] },
];

const climate = [
  { south: 32.2, mix: { P: 6, G: 3, H: 1 } },
  { south: 30.9, mix: { G: 4, P: 3, F: 2, H: 2 } },
  { south: 29, mix: { G: 6, P: 2, F: 2, H: 1 } },
  { south: 26.5, mix: { G: 3, F: 4, H: 3 } },
  { south: 20, mix: { F: 4, H: 4, G: 1, J: 1 } },
];

const regions = [
  // The plains.
  {
    name: 'the Nanyang basin',
    area: [
      [111.6, 33.3],
      [113, 33.3],
      [113, 32.2],
      [111.6, 32.2],
    ],
    mix: { P: 7, G: 3 },
  },
  {
    name: 'the Jianghan plain',
    area: [
      [111.7, 31.0],
      [112.4, 31.3],
      [113.6, 31.1],
      [114.3, 30.7],
      [114.2, 30.0],
      [113.3, 29.5],
      [112.2, 29.6],
      [111.7, 30.2],
    ],
    mix: { G: 7, P: 3, F: 1 },
  },
  {
    name: 'the marsh of Yunmeng',
    area: [
      [112.55, 30.35],
      [113.3, 30.45],
      [113.75, 30.3],
      [113.45, 29.95],
      [112.9, 29.9],
      [112.55, 30.0],
    ],
    mix: { G: 3, S: 5 },
  },
  {
    name: 'the Dongting plain',
    area: [
      [111.6, 29.6],
      [113.1, 29.5],
      [113.2, 28.5],
      [112.2, 28.4],
      [111.6, 28.8],
    ],
    mix: { G: 8, S: 1, P: 1 },
  },
  {
    name: 'the Poyang plain',
    area: [
      [115.5, 29.5],
      [117.1, 29.6],
      [117, 28.4],
      [115.6, 28.3],
    ],
    mix: { G: 7, P: 2, F: 1 },
  },
  {
    name: 'the Xiang valley',
    line: [
      [113, 28.3],
      [112.95, 27.5],
      [112.5, 26.9],
      [111.7, 26.3],
      [111.2, 25.9],
    ],
    width: 7,
    mix: { G: 6, P: 1, F: 2, H: 1 },
  },
  {
    name: 'the Lei valley',
    line: [
      [112.6, 26.9],
      [112.9, 26.3],
      [113.0, 25.7],
    ],
    width: 5,
    mix: { G: 5, F: 3, H: 2 },
  },
  {
    name: 'the Gan valley',
    line: [
      [115.9, 28.6],
      [115.3, 27.7],
      [115, 27],
      [114.9, 25.8],
    ],
    width: 6,
    mix: { G: 6, F: 3, H: 1 },
  },
  // The high ground.
  {
    name: 'the Wu Mountains',
    area: [
      [109.5, 33],
      [110.9, 32.6],
      [111.3, 31.6],
      [111.15, 30.9],
      [111.0, 30.2],
      [110.6, 29.6],
      [109.5, 29.4],
    ],
    mix: { H: 3, M: 7 },
  },
  {
    name: 'the Jing Mountains',
    area: [
      [110.9, 32.1],
      [111.7, 31.8],
      [111.75, 31.2],
      [111.1, 31.0],
    ],
    mix: { F: 2, H: 5, M: 3 },
  },
  {
    name: 'the Dahong Mountains',
    line: [
      [112.9, 31.7],
      [113.3, 31.4],
    ],
    width: 4.5,
    mix: { F: 1, H: 6, M: 2 },
  },
  {
    name: 'the Tongbai Mountains',
    line: [
      [113.2, 32.5],
      [113.9, 32.0],
    ],
    width: 3.5,
    mix: { H: 6, M: 3 },
  },
  {
    name: 'the Dabie Mountains',
    line: [
      [114.2, 31.75],
      [115.3, 31.35],
      [116.2, 31.0],
      [116.5, 30.8],
    ],
    width: 6,
    mix: { F: 1, H: 4, M: 6 },
  },
  {
    name: 'the Mufu Mountains',
    line: [
      [113.8, 29.15],
      [114.5, 29.2],
      [115.2, 29.35],
    ],
    width: 4,
    mix: { F: 2, H: 5, M: 3 },
  },
  {
    name: 'the Jiuling Mountains',
    line: [
      [114.1, 28.5],
      [115.0, 28.8],
    ],
    width: 3.5,
    mix: { F: 2, H: 5, M: 3 },
  },
  {
    name: 'the Luoxiao Mountains',
    line: [
      [114.0, 28.2],
      [113.9, 27.2],
      [114.0, 26.2],
      [113.8, 25.6],
    ],
    width: 4.5,
    mix: { F: 1, H: 4, M: 6 },
  },
  {
    name: 'the Xuefeng Mountains',
    line: [
      [111.3, 28.5],
      [110.7, 27.7],
      [110.3, 26.8],
    ],
    width: 7,
    mix: { F: 1, H: 4, M: 6 },
  },
  {
    name: 'the Nanling',
    line: [
      [109.8, 25.9],
      [111.2, 25.3],
      [112.6, 25.25],
      [114.0, 25.3],
      [115.4, 25.2],
    ],
    width: 4,
    mix: { F: 1, H: 3, M: 7 },
  },
];

/** The rivers a fleet can sail, painted as Ocean: each a line of tiles that share a side with the next, or two (`wide`). */
const waterways = [
  {
    name: 'the Yangtze through the gorges',
    path: [
      [110.0, 31.05],
      [110.7, 30.95],
      [111.2, 30.6],
      [111.55, 30.3],
    ],
  },
  {
    // Two tiles across from here on, or a fleet at anchor would close it to everyone else.
    name: 'the Yangtze',
    wide: true,
    path: [
      [111.55, 30.3],
      [112.2, 30.2],
      [112.45, 29.8],
      [112.9, 29.75],
      [113.1, 29.5],
      [113.45, 29.85],
      [113.75, 30.0],
      [114.05, 30.3],
      [114.3, 30.6],
      [114.8, 30.55],
      [115.05, 30.2],
      [115.5, 29.9],
      [116.0, 29.8],
      [116.5, 29.9],
      [117.0, 30.4],
      [117.45, 30.6],
    ],
  },
  {
    name: 'the Han',
    path: [
      [112.1, 32.1],
      [112.35, 31.7],
      [112.6, 31.25],
      [112.65, 30.9],
      [112.95, 30.65],
      [113.5, 30.65],
      [114.0, 30.7],
      [114.25, 30.6],
    ],
  },
  {
    name: 'the mouth of Dongting',
    path: [
      [113.0, 29.2],
      [113.1, 29.5],
    ],
  },
  {
    name: 'the mouth of Poyang',
    path: [
      [116.25, 29.5],
      [116.2, 29.8],
    ],
  },
  {
    name: 'the Xiang',
    path: [
      [112.95, 27.9],
      [112.9, 28.5],
      [112.9, 29.0],
    ],
  },
];

const rivers = [
  {
    name: 'the upper Han',
    path: [
      [110.0, 32.8],
      [110.8, 32.75],
      [111.5, 32.4],
      [111.95, 32.1],
      [112.1, 32.1],
    ],
  },
  {
    name: 'the Yu, past Wancheng',
    path: [
      [112.6, 33.4],
      [112.45, 32.9],
      [112.3, 32.5],
      [112.2, 32.1],
    ],
  },
  {
    name: 'the Zhang',
    path: [
      [111.5, 31.6],
      [111.9, 31.05],
      [111.95, 30.45],
    ],
  },
  {
    name: 'the Yun',
    path: [
      [113.3, 31.9],
      [113.65, 31.3],
      [113.7, 30.75],
    ],
  },
  {
    name: 'the upper Xiang',
    path: [
      [110.7, 25.5],
      [111.25, 25.95],
      [111.75, 26.35],
      [112.5, 26.85],
      [112.9, 27.4],
      [112.95, 27.85],
    ],
  },
  {
    name: 'the Lei',
    path: [
      [113.3, 25.75],
      [112.85, 26.0],
      [112.9, 26.45],
      [112.5, 26.85],
    ],
  },
  {
    name: 'the Zi',
    path: [
      [110.9, 26.9],
      [111.35, 27.6],
      [111.5, 28.2],
      [112.2, 28.55],
      [112.55, 28.95],
    ],
  },
  {
    name: 'the Yuan',
    path: [
      [110.0, 27.6],
      [110.3, 28.3],
      [110.9, 28.75],
      [111.6, 28.9],
      [112.45, 29.1],
    ],
  },
  {
    name: 'the Gan',
    path: [
      [114.8, 25.5],
      [114.95, 26.5],
      [115.15, 27.3],
      [115.6, 28.1],
      [116.0, 28.7],
      [116.2, 28.8],
    ],
  },
  {
    name: 'the Huai',
    // It runs on out of the map.
    leaves: true,
    path: [
      [113.5, 32.45],
      [114.3, 32.3],
      [115.4, 32.45],
      [116.5, 32.5],
      [117.45, 32.9],
    ],
  },
];

/** The places the chapter opens with a city on. */
const cities = [
  // Cao Cao's: the north, the strong places of Jing, and the four commanderies of the south.
  { name: 'Wancheng', at: [112.55, 33.0], on: 'the Yu, past Wancheng' },
  { name: 'Xiangyang', at: [112.1, 31.95], on: 'the Han' },
  { name: 'Jiangling', at: [112.2, 30.4], on: 'the Yangtze' },
  { name: 'Linyuan', at: [111.65, 29.05], on: 'the Yuan' },
  { name: 'Linxiang', at: [113.1, 28.2], on: 'the Xiang' },
  { name: 'Quanling', at: [111.6, 26.15], on: 'the upper Xiang' },
  { name: 'Chenxian', at: [113.05, 25.75], on: 'the Lei' },
  // Liu Qi's, where Liu Bei is taken in.
  { name: 'Xiakou', at: [114.4, 30.45], on: 'the Yangtze' },
  // Sun Quan's.
  { name: 'Chaisang', at: [115.95, 29.6], on: 'the Yangtze' },
  { name: 'Nanchang', at: [115.95, 28.55], on: 'the Gan' },
];

const seas = [];

const landmarks = [
  {
    id: 'yangtze-river',
    kind: 'river',
    rivers: ['the Yangtze through the gorges', 'the Yangtze'],
  },
  { id: 'han-river', kind: 'river', rivers: ['the upper Han', 'the Han'] },
  {
    id: 'xiang-river',
    kind: 'river',
    rivers: ['the upper Xiang', 'the Xiang'],
  },
  { id: 'gan-river', kind: 'river', rivers: ['the Gan'] },
  { id: 'huai-river', kind: 'river', rivers: ['the Huai'] },
  { id: 'dongting-lake', kind: 'lake', lakes: ['Dongting'] },
  { id: 'poyang-lake', kind: 'lake', lakes: ['Poyang'] },
  {
    id: 'dabie-mountains',
    kind: 'mountain-range',
    regions: ['the Dabie Mountains'],
  },
  { id: 'wu-mountains', kind: 'mountain-range', regions: ['the Wu Mountains'] },
  { id: 'nanling-mountains', kind: 'mountain-range', regions: ['the Nanling'] },
  {
    id: 'luoxiao-mountains',
    kind: 'mountain-range',
    regions: ['the Luoxiao Mountains'],
  },
  { id: 'nanyang-basin', kind: 'basin', regions: ['the Nanyang basin'] },
  { id: 'jianghan-plain', kind: 'plain', regions: ['the Jianghan plain'] },
  { id: 'yunmeng-marsh', kind: 'marsh', regions: ['the marsh of Yunmeng'] },
];

module.exports = {
  id: 'three-kingdoms-jing-1',
  directory: 'redCliffs',
  from: 'jing.js',
  bounds,
  land,
  lakes,
  climate,
  regions,
  waterways,
  rivers,
  cities,
  seas,
  landmarks,
  tileSize: 'some 12 km across',
  citiesAre: 'The cities the chapter opens with',
  about: `Jing province and the middle Yangtze in 208`,
  drawn: `It is drawn from geography, by hand, and is approximate.
 *  The Yangtze, the Han below Xiangyang and the Xiang below Linxiang are Ocean: a ship sails them, and an army needs
 *  one to cross.`,
};
