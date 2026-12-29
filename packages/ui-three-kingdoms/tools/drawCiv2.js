// Draws the scenario's sprites for Civilization II's imported set, as its own are drawn, shaded with the grain its art
//  has (`shading.js`):
//  - the units, 64 by 48, each standing in the middle of its tile and reaching up out of it, the horse and the ship
//    heading right, and a corner left clear for the owner's shield (`page.ts` says where it goes);
//  - the two buildings, 36 by 20: as wide as the city screen shows a building's picture.
//  Original art, drawn here in code, MIT licensed with the package; nothing is taken from the game's. Run it with node
//  from anywhere; it writes `art/civ2`.
const fs = require('fs'),
  path = require('path');
const { Art } = require('./shading');
const out = path.join(__dirname, '..', 'art', 'civ2');
fs.mkdirSync(out, { recursive: true });
const f = (n) => path.join(out, n + '.png');
// Cloth: lit from the left, with folds down it.
const cloth =
  (folds, base = 0.78, fall = 0.55) =>
  (u, y) =>
    base - u * fall + Math.sin(u * Math.PI * 2 * folds + y * 0.06) * 0.2;
// Lamellar: rows of small iron plates, each row's lower edge in shade, lit from the left.
const lamellar =
  (base = 0.95, fall = 0.5) =>
  (u, y, x) =>
    base - u * fall - (y % 3 === 2 ? 0.3 : 0) - (x % 2 === 0 ? 0.06 : 0);
const SKIN = { a: '#f7cbaf', b: '#ebb38f', c: '#c76f2b', k: '#2b1b00' };
// An iron cap with cheek pieces and a red tuft, over a face looking right, its top left at `x`, `y`.
const cap = (a, x, y) =>
  a.rows(
    x,
    y,
    {
      ...SKIN,
      r: '#d70000',
      R: '#870000',
      l: '#f7f7f7',
      m: '#b7b7b7',
      M: '#7b7b7b',
      d: '#4b4b4b',
    },
    [
      '...rR...',
      '..lmmM..',
      '.llmmMM.',
      '.lmmmMMd',
      '.mMMMMdd',
      '.Maabbd.',
      '.Mabkbc.',
      '.daabbc.',
      '..abbc..',
    ]
  );

{
  // The Migrants: a man in a conical straw hat and a blue robe, pulling a hand cart with the household's sacks and
  //  chest on it.
  const a = new Art(64, 48);
  // the load: sacks, and a red chest with a bronze lock
  a.ell(17, 22, 5, 4.5, 'cream', (u, v) => 0.8 - u * 0.3 - v * 0.25, 0.06);
  a.ell(28, 23, 4.5, 4, 'cream', (u, v) => 0.7 - u * 0.3 - v * 0.25, 0.06);
  a.ell(22, 18.5, 5, 4, 'cream', (u, v) => 0.9 - u * 0.3 - v * 0.25, 0.06);
  a.poly(
    [
      [19, 21],
      [27, 21],
      [27, 27],
      [19, 27],
    ],
    'red',
    (u, y) => 0.95 - u * 0.5 - (y - 21) * 0.03,
    0.04
  );
  a.line(19, 21, 26, 21, ['#e70000', '#c70000']);
  a.px(22, 23, '#fbe700').px(23, 23, '#f3b707').px(22, 24, '#bf972f');
  // the bed, and the shafts
  a.poly(
    [
      [11, 27],
      [33, 27],
      [33, 30],
      [11, 30],
    ],
    'wood',
    (u, y) => (y === 27 ? 0.95 : 0.55) - u * 0.25,
    0.06
  );
  a.line(33, 27, 41, 25, ['#af8327', '#8b5f17']);
  a.line(33, 28, 41, 26, '#4b2b0b');
  // the wheel: its rim, spokes and hub
  a.ell(21, 33, 6.5, 6.5, 'wood', (u, v) => 0.5 - u * 0.3 - v * 0.3, 0.08);
  a.ell(21, 33, 4.6, 4.6, 'dark', () => 0.2, 0.1);
  [
    [-4, 0, 4, 0],
    [0, -4, 0, 4],
    [-3, -3, 3, 3],
    [-3, 3, 3, -3],
  ].forEach(([x1, y1, x2, y2]) =>
    a.line(21 + x1, 33 + y1, 21 + x2, 33 + y2, ['#9f731f', '#6b3f13'])
  );
  a.ell(21, 33, 1.5, 1.5, 'gold', (u, v) => 0.6 - u * 0.3 - v * 0.3, 0.03);
  // the man: legs, robe, sash and collar
  a.rows(35, 38, { a: '#fff3cf', b: '#c7b797', k: '#232323', d: '#434343' }, [
    '.ab..ab.',
    '.ab..ab.',
    '.ab..ab.',
    '.kkd.kkd',
    '.kkkdkkkd',
  ]);
  a.poly(
    [
      [36, 17],
      [42, 17],
      [44, 38],
      [34, 38],
    ],
    'blue',
    cloth(1.5, 0.95, 0.6),
    0.06
  );
  a.poly(
    [
      [36, 17],
      [38, 20],
      [41, 26],
      [43, 26],
      [43, 23],
      [41, 18],
    ],
    'blue',
    (u) => 0.9 - u * 0.5,
    0.05
  );
  a.line(37, 17, 40, 21, ['#fff3cf', '#c7b797']);
  a.line(40, 17, 40, 21, '#c7b797');
  a.line(35, 27, 43, 27, ['#af8327', '#8b5f17', '#6b3f13']);
  a.rows(41, 24, SKIN, ['ab', 'bc']);
  // his head, and the hat
  a.ell(
    39.5,
    13.5,
    2.8,
    3.2,
    'skin',
    (u, v) => 0.8 - u * 0.42 - v * 0.12,
    0.03
  );
  a.px(41, 13, '#2b1b00');
  a.poly(
    [
      [39.5, 5],
      [47, 12],
      [32, 12],
    ],
    'gold',
    (u) => 0.85 - u * 0.6,
    0.06
  );
  a.line(32, 12, 46, 12, ['#bf972f', '#9f731f', '#774717']);
  a.shadow(30, 42, 12, 2);
  a.standing();
  a.save(f('migrants'));
}
{
  // The Halberdier: iron lamellar over a red tunic, an iron cap, and the ji, a spear with a dagger-axe blade out of
  //  its side.
  const a = new Art(64, 48);
  // legs, boots, and the tunic's hem
  a.rows(
    27,
    34,
    { a: '#5367bf', b: '#37479f', c: '#232b87', k: '#232323', d: '#434343' },
    [
      'aab..abc',
      'aab..abc',
      'aab..abc',
      'aab..abc',
      'abc..abc',
      'kkk..kkk',
      'kkkd.kkkd',
      'kkkd.kkkd',
    ]
  );
  a.poly(
    [
      [26, 28],
      [37, 28],
      [38, 35],
      [25, 35],
    ],
    'red',
    cloth(2, 0.9, 0.6),
    0.05
  );
  // the sleeves: one arm down, one out to the shaft
  a.poly(
    [
      [26, 16],
      [28, 18],
      [26, 27],
      [23, 27],
      [23, 19],
    ],
    'red',
    (u) => 0.98 - u * 0.5,
    0.05
  );
  a.poly(
    [
      [36, 16],
      [42, 20],
      [42, 24],
      [36, 22],
    ],
    'red',
    (u) => 0.85 - u * 0.35,
    0.05
  );
  // the coat and its skirt
  a.poly(
    [
      [27, 15.5],
      [36, 15.5],
      [37, 26],
      [26, 26],
    ],
    'steel',
    lamellar(),
    0.03
  );
  a.poly(
    [
      [26, 27],
      [37, 27],
      [38, 32],
      [25, 32],
    ],
    'steel',
    lamellar(0.9),
    0.03
  );
  a.line(26, 26, 37, 26, ['#8b5f17', '#f3b707', '#6b3f13']);
  a.rows(23, 27, SKIN, ['ab', 'bc']);
  // the ji
  a.line(43, 6, 43, 43, ['#af8327', '#8b5f17', '#9f731f', '#6b3f13']);
  a.line(44, 7, 44, 43, '#2b1b00');
  a.poly(
    [
      [43.5, 0],
      [45.5, 6],
      [42, 6],
    ],
    'steel',
    (u) => 1 - u * 0.5,
    0.02
  );
  a.poly(
    [
      [44, 6],
      [52, 4],
      [50, 8],
      [44, 10],
    ],
    'steel',
    (u, y) => 1 - u * 0.2 - (y - 4) * 0.08,
    0.02
  );
  a.rows(41, 10, { r: '#d70000', R: '#870000' }, ['r..R', 'rR..', '.R..']);
  a.rows(42, 21, SKIN, ['ab', 'bc', 'bc']);
  cap(a, 28, 6);
  a.shadow(32, 43, 12, 2);
  a.standing();
  a.save(f('halberdier'));
}
{
  // The Crossbowman: a headcloth over a topknot, a green tunic, a quiver on his back, and a crossbow held level.
  const a = new Art(64, 48);
  // the quiver, and its bolts' fletchings
  a.poly(
    [
      [21, 15],
      [25, 16],
      [27, 27],
      [24, 28],
    ],
    'wood',
    (u) => 0.9 - u * 0.5,
    0.06
  );
  a.rows(19, 11, { w: '#ffffff', g: '#b7b7b7' }, [
    '.w.w.',
    'wgwg.',
    '.wgwg',
    '..g.g',
  ]);
  // legs, bound below the knee, and shoes
  a.rows(
    27,
    33,
    {
      a: '#fff3cf',
      b: '#c7b797',
      c: '#978367',
      t: '#6b3f13',
      k: '#232323',
      d: '#434343',
    },
    [
      'aab..abc',
      'aab..abc',
      'aab..abc',
      'ttt..ttt',
      'aab..abc',
      'abc..abc',
      'kkk..kkk',
      'kkkd.kkkd',
      'kkkd.kkkd',
    ]
  );
  // the tunic
  a.poly(
    [
      [27, 15.5],
      [35, 15.5],
      [38, 34],
      [24, 34],
    ],
    'green',
    cloth(2, 0.95, 0.6),
    0.06
  );
  a.line(25, 26, 37, 26, ['#af8327', '#8b5f17', '#f3b707', '#6b3f13']);
  // both arms out to the crossbow
  a.poly(
    [
      [28, 16],
      [35, 16],
      [43, 19],
      [43, 22],
      [34, 22],
      [28, 21],
    ],
    'green',
    (u, y) => 1 - u * 0.4 - (y - 16) * 0.05,
    0.05
  );
  // the head
  a.ell(31.5, 11, 3, 3.5, 'skin', (u, v) => 0.8 - u * 0.42 - v * 0.12, 0.03);
  a.rows(27, 4, { h: '#131313', H: '#333333', r: '#c70000', R: '#870000' }, [
    '...hH...',
    '..rrrR..',
    '.rrrrRR.',
    'hrrrRRRR',
    'hH......',
    'hH......',
  ]);
  a.px(33, 11, '#2b1b00');
  // the crossbow: its stock, the prod across its end, its string, and a bolt's head
  a.line(36, 20, 52, 20, ['#af8327', '#9f731f', '#8b5f17']);
  a.line(36, 21, 42, 21, '#4b2b0b');
  a.line(44, 21, 51, 21, '#4b2b0b');
  a.rows(49, 12, { t: '#6b3f13', T: '#3b2307', y: '#9f731f' }, [
    'y....',
    'tT...',
    '.tT..',
    '.ytT.',
    '..tT.',
    '..ytT',
    '...tT',
    '...tT',
    '...tT',
    '...tT',
    '...tT',
    '..ytT',
    '..tT.',
    '.ytT.',
    '.tT..',
    'tT...',
    'y....',
  ]);
  a.line(49, 14, 49, 19, '#fff3cf');
  a.line(49, 22, 49, 27, '#c7b797');
  a.line(54, 20, 56, 20, ['#f7f7f7', '#b7b7b7']);
  a.rows(42, 19, SKIN, ['ab', 'bc']);
  a.rows(35, 19, SKIN, ['ab', 'bc']);
  a.shadow(31, 43, 11, 2);
  a.standing();
  a.save(f('crossbowman'));
}
{
  // The Lancer: an armoured rider on a small dun horse, thick in the neck and short in the leg, a long lance with a red
  //  tassel.
  const a = new Art(64, 48);
  const coat = (u, v) => 0.72 - u * 0.2 - v * 0.38;
  // the tail, and the far legs
  a.poly(
    [
      [19, 23],
      [21, 24],
      [19, 34],
      [16, 33],
    ],
    'dark',
    (u) => 0.7 - u * 0.5,
    0.1
  );
  [
    [24, 30, 25, 39],
    [41, 30, 43, 39],
  ].forEach(([x1, y1, x2, y2]) =>
    a.poly(
      [
        [x1, y1],
        [x1 + 3, y1],
        [x2 + 2, y2],
        [x2, y2],
      ],
      'sand',
      () => 0.2,
      0.08
    )
  );
  // the body, the neck and the head
  a.ell(31, 26.5, 11.5, 5.5, 'sand', coat, 0.06);
  a.poly(
    [
      [37, 22],
      [44, 14],
      [48, 16],
      [44, 29],
      [38, 30],
    ],
    'sand',
    (u, y) => 0.8 - u * 0.3 - (y - 14) * 0.02,
    0.06
  );
  a.poly(
    [
      [44, 13],
      [48, 13],
      [54, 19],
      [53, 22],
      [49, 21],
      [45, 18],
    ],
    'sand',
    (u, y) => 0.85 - u * 0.25 - (y - 13) * 0.03,
    0.05
  );
  a.px(49, 16, '#131313').px(53, 20, '#3b2307');
  a.rows(44, 10, { h: '#232323', n: '#b78b53' }, ['.h.h', '.nhn', 'hh..']);
  // the mane, down the neck
  a.line(43, 14, 37, 22, ['#131313', '#333333', '#232323']);
  a.line(44, 14, 38, 22, ['#232323', '#131313']);
  // the near legs and the hooves
  [
    [21, 29, 20, 39],
    [38, 30, 39, 39],
  ].forEach(([x1, y1, x2, y2]) =>
    a.poly(
      [
        [x1, y1],
        [x1 + 4, y1],
        [x2 + 2.5, y2],
        [x2, y2],
      ],
      'sand',
      (u) => 0.7 - u * 0.4,
      0.06
    )
  );
  [20, 25, 39, 43].forEach((x) => a.line(x, 39, x + 2, 39, '#131313'));
  // the reins, and the saddle cloth
  a.line(37, 22, 50, 19, '#3b2307');
  a.poly(
    [
      [25, 21],
      [37, 21],
      [36, 28],
      [26, 28],
    ],
    'red',
    (u, y) => 0.95 - u * 0.4 - (y - 21) * 0.04,
    0.05
  );
  a.line(26, 28, 36, 28, ['#fbe700', '#bf972f']);
  // the lance, behind the rider
  a.line(20, 27, 56, 5, ['#af8327', '#9f731f', '#8b5f17', '#6b3f13']);
  a.line(21, 27, 57, 5, '#2b1b00');
  a.line(53, 6, 58, 3, ['#b7b7b7', '#f7f7f7']);
  a.line(54, 7, 59, 4, '#7b7b7b');
  a.rows(50, 9, { r: '#d70000', R: '#870000' }, ['rr.', 'rR.', '.R.']);
  // the rider: his leg and boot, the coat, the arm to the lance
  a.poly(
    [
      [29, 22],
      [33, 22],
      [34, 31],
      [31, 31],
    ],
    'blue',
    (u) => 0.9 - u * 0.5,
    0.05
  );
  a.rows(31, 31, { k: '#232323', d: '#434343' }, ['kkd.', 'kkkd']);
  a.poly(
    [
      [28, 11.5],
      [35, 11.5],
      [36, 23],
      [27, 23],
    ],
    'steel',
    lamellar(),
    0.03
  );
  a.line(27, 20, 36, 20, ['#8b5f17', '#f3b707', '#6b3f13']);
  a.poly(
    [
      [34, 12],
      [37, 13],
      [41, 16],
      [40, 19],
      [35, 17],
    ],
    'red',
    (u) => 0.9 - u * 0.4,
    0.05
  );
  a.poly(
    [
      [28, 12],
      [29, 13],
      [28, 19],
      [26, 19],
      [26, 14],
    ],
    'red',
    (u) => 0.98 - u * 0.4,
    0.05
  );
  a.rows(39, 15, SKIN, ['ab', 'bc']);
  cap(a, 28, 2);
  a.shadow(32, 40, 15, 1.6);
  a.standing();
  a.save(f('lancer'));
}
{
  // The Tower Ship: a deckhouse of two storeys with battlements over a long hull, a tiled roof with a pennant, a bank
  //  of oars and a battened sail.
  const a = new Art(64, 48);
  // the oars, slanting back
  for (let x = 17; x <= 47; x += 3) {
    a.line(x, 33, x - 3, 38, ['#af8327', '#8b5f17']);
  }
  // the hull: a high stern, a raised bow
  a.poly(
    [
      [8, 24],
      [11, 24],
      [13, 28],
      [52, 28],
      [57, 23],
      [59, 24],
      [52, 35],
      [14, 35],
    ],
    'wood',
    (u, y) => 0.95 - (y - 24) * 0.07 - u * 0.1,
    0.07
  );
  a.line(12, 29, 53, 29, ['#af8327', '#9f731f']);
  a.line(13, 31, 52, 31, '#2b1b00');
  for (let x = 16; x <= 48; x += 3) {
    a.px(x, 32, '#f3b707');
  }
  // the mast and the battened sail
  a.line(47, 2, 47, 28, ['#6b3f13', '#4b2b0b']);
  a.poly(
    [
      [42, 5],
      [54, 3],
      [56, 22],
      [41, 24],
    ],
    'sand',
    (u) => 0.98 - u * 0.3,
    0.06
  );
  for (let y = 6; y <= 21; y += 3) {
    a.line(43, y + 1, 53, y - 1, '#5b330f');
  }
  // the lower storey: a wall with arrow slits between red posts, under battlements
  a.poly(
    [
      [17, 19],
      [39, 19],
      [39, 28],
      [17, 28],
    ],
    'wood',
    (u) => 0.9 - u * 0.4,
    0.06
  );
  for (let x = 17; x <= 39; x += 5.5) {
    a.line(Math.round(x), 19, Math.round(x), 27, ['#c70000', '#870000']);
  }
  for (let x = 20; x <= 37; x += 5.5) {
    a.line(Math.round(x), 21, Math.round(x), 24, '#131313');
  }
  for (let x = 16; x <= 40; x++) {
    a.px(x, 18, x < 30 ? '#fff3cf' : '#c7b797').px(
      x,
      19,
      x < 30 ? '#c7b797' : '#978367'
    );
    if (x % 2 === 0) a.px(x, 17, x < 30 ? '#fff3cf' : '#c7b797');
  }
  // the upper storey, the same
  a.poly(
    [
      [21, 12],
      [35, 12],
      [35, 17],
      [21, 17],
    ],
    'wood',
    (u) => 0.85 - u * 0.4,
    0.06
  );
  [21, 28, 35].forEach((x) => a.line(x, 12, x, 16, ['#c70000', '#870000']));
  [24, 31].forEach((x) => a.line(x, 13, x, 15, '#131313'));
  // the roof and the pennant
  a.poly(
    [
      [24, 6],
      [32, 6],
      [38, 12],
      [18, 12],
    ],
    'bluerock',
    (u, y) => 0.95 - u * 0.5 - (y % 2 ? 0.12 : 0),
    0.05
  );
  a.line(18, 12, 38, 12, ['#5f6787', '#3b3b5b']);
  a.line(28, 0, 28, 6, '#4b2b0b');
  a.rows(29, 0, { r: '#d70000', R: '#870000' }, ['rrrR.', 'rrR..', 'r....']);
  a.standing();
  a.save(f('towership'));
}
{
  // The Beacon Tower: a signal tower of rammed earth, narrowing as it rises, a fire basket alight on its platform and
  //  smoke drifting off it.
  const a = new Art(36, 20);
  a.ell(24, 3, 3, 2, 'grey', (u, v) => 0.75 - u * 0.2 - v * 0.2, 0.08);
  a.ell(28, 1.5, 2.5, 1.5, 'grey', (u, v) => 0.6 - u * 0.2 - v * 0.2, 0.08);
  a.poly(
    [
      [15, 8],
      [22, 8],
      [25, 20],
      [12, 20],
    ],
    'sand',
    (u, y) => 0.98 - u * 0.55 - (y % 3 === 0 ? 0.1 : 0),
    0.06
  );
  a.poly(
    [
      [13, 6],
      [24, 6],
      [24, 9],
      [13, 9],
    ],
    'sand',
    (u, y) => (y === 6 ? 1 : 0.75) - u * 0.45,
    0.05
  );
  for (let x = 13; x <= 23; x += 2) {
    a.px(x, 5, x < 18 ? '#d7b77f' : '#a7733b');
  }
  a.line(18, 12, 18, 13, '#2b1b00');
  a.poly(
    [
      [17, 16],
      [20, 16],
      [20, 20],
      [17, 20],
    ],
    'dark',
    () => 0.2,
    0.1
  );
  a.rows(
    16,
    0,
    { r: '#c74f0f', o: '#ef9f07', y: '#ffff00', k: '#2b1b00', t: '#6b3f13' },
    ['..r...', '.roy..', '.oyyr.', 'royyo.', 'ktttk.', '.ktk..']
  );
  a.save(f('beacontower'));
}
{
  // The Ancestral Shrine: a small family hall on a stone platform, red timber columns under a sweeping tiled roof with
  //  upturned eaves.
  const a = new Art(36, 20);
  // the platform and its steps
  a.poly(
    [
      [4, 15],
      [32, 15],
      [34, 19],
      [2, 19],
    ],
    'grey',
    (u, y) => (y === 15 ? 0.95 : 0.75) - u * 0.3,
    0.06
  );
  a.poly(
    [
      [14, 17],
      [22, 17],
      [23, 20],
      [13, 20],
    ],
    'grey',
    (u, y) => (y % 2 ? 0.95 : 0.6) - u * 0.2,
    0.04
  );
  // the hall: pale walls, an open door, red columns
  a.poly(
    [
      [7, 9],
      [29, 9],
      [29, 15],
      [7, 15],
    ],
    'cream',
    (u) => 0.85 - u * 0.35,
    0.05
  );
  a.poly(
    [
      [15, 10],
      [21, 10],
      [21, 15],
      [15, 15],
    ],
    'dark',
    () => 0.2,
    0.1
  );
  [7, 14, 21, 28].forEach((x) => {
    a.line(x, 9, x, 14, ['#d70000', '#970000']);
    a.line(x + 1, 9, x + 1, 14, '#5f0000');
  });
  // the roof: its ridge, its tiles, and eaves that turn up at the ends
  a.poly(
    [
      [11, 2],
      [25, 2],
      [32, 9],
      [4, 9],
    ],
    'bluerock',
    (u, y, x) => 0.98 - u * 0.5 - (x % 2 ? 0.12 : 0),
    0.05
  );
  a.line(10, 2, 26, 2, ['#a7afc3', '#777f9b', '#4b4f73']);
  a.line(3, 9, 33, 9, ['#3b3b5b', '#2b2b43']);
  a.rows(1, 6, { m: '#5f6787', M: '#3b3b5b' }, ['m', 'mm', '.mM']);
  a.rows(32, 6, { m: '#4b4f73', M: '#2b2b43' }, ['..m', '.mm', 'mM.']);
  a.px(10, 1, '#f3b707').px(26, 1, '#bf972f');
  a.save(f('ancestralshrine'));
}
