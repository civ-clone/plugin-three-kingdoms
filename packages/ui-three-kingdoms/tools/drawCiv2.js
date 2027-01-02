// Draws the scenario's sprites for Civilization II's imported set, in that set's own conventions:
//  - the units, 64 by 48. A figure stands about 37px tall with its feet near the 43rd row, turned a little to the
//    right: a head five pixels across, a long body and long thin legs. It has no outline. It is lit from the left in
//    that set's own colours, a few shades of each, with black for whatever is in shade, and stands on a ragged black
//    shadow, a pixel here and there a shade darker so no cloth lies in clean bands. A horse heads right, and a ship
//    heads down across her tile on a patch of dithered blue water. A corner is left clear for the owner's shield, at
//    the top left as most of that set's have it (`page.ts` says where it goes);
//  - the two buildings, 36 by 20, each a whole picture with its scene behind it, as that set's pictures of a city's
//    buildings are.
//  The people are drawn a letter a pixel; the larger shapes with the painter in `shading.js`. Original art, drawn here
//  in code, MIT licensed with the package; nothing is taken from the game's. Run it with node from anywhere; it writes
//  `art/civ2`.
const fs = require('fs'),
  path = require('path');
const { Art, hash } = require('./shading');
const out = path.join(__dirname, '..', 'art', 'civ2');
fs.mkdirSync(out, { recursive: true });
const f = (n) => path.join(out, n + '.png');
// That set's colours, by letter.
const C = {
  k: '#000000',
  K: '#131313',
  d: '#232323',
  D: '#333333',
  e: '#434343',
  E: '#5b5b5b',
  // iron, lit to shaded
  1: '#f7f7f7',
  2: '#b7b7b7',
  3: '#7b7b7b',
  4: '#535353',
  5: '#333333',
  // skin
  a: '#f7cbaf',
  b: '#ebb38f',
  c: '#d37b2f',
  q: '#a75f23',
  Q: '#774717',
  // red
  r: '#d70000',
  R: '#870000',
  x: '#5f0000',
  // blue
  i: '#37479f',
  u: '#232b87',
  U: '#00005f',
  // wood and leather
  n: '#8b5f17',
  N: '#5b330f',
  m: '#3b2307',
  M: '#2b1b00',
  // straw and bronze
  y: '#ffdf4f',
  Y: '#f3b707',
  o: '#ef9f07',
  O: '#bf972f',
  // undyed cloth
  w: '#fff3cf',
  W: '#c7b797',
  v: '#978367',
  V: '#736347',
  // green cloth
  g: '#2f7317',
  G: '#1f5b0f',
  h: '#134b0b',
  H: '#073b00',
};
// The shadow a figure stands on: black, ragged, and reaching out to its left.
const shadow = (a, cx, cy, rx) => a.shadow(cx - 2, cy, rx, 2);
// A figure, a letter a pixel. A pixel here and there falls a shade darker than it was drawn, as that set's figures are
//  broken up, never in clean bands.
const DARKER = {};
[
  '12345k',
  'abcqQk',
  'rRxk',
  'iuUk',
  'OnNmMk',
  'yYo',
  'wWvVk',
  'gGhHk',
  'EeDdKk',
].forEach((ramp) =>
  [...ramp].slice(0, -1).forEach((letter, i) => {
    DARKER[letter] = DARKER[letter] || ramp[i + 1];
  })
);
const figure = (a, x, y, rows, seed) =>
  a.rows(
    x,
    y,
    C,
    rows.map((row, j) => {
      if (row.length !== rows[0].length) {
        throw new Error(`row ${j} is ${row.length} wide: ${row}`);
      }

      return [...row]
        .map((letter, i) =>
          DARKER[letter] && hash(x + i, y + j, seed) < 0.24
            ? DARKER[letter]
            : letter
        )
        .join('');
    })
  );

{
  // The Migrants: a man in a conical straw hat and a blue robe, pulling a hand cart with the household's sacks and
  //  chest on it.
  const a = new Art(64, 48);
  // the load: sacks, and a red chest with a bronze lock
  a.ell(18, 25, 4.5, 4, 'cream', (u, v) => 0.62 - u * 0.4 - v * 0.3, 0.06);
  a.ell(28, 26, 4, 3.5, 'cream', (u, v) => 0.5 - u * 0.4 - v * 0.3, 0.06);
  a.ell(23, 22, 4.5, 3.5, 'cream', (u, v) => 0.72 - u * 0.4 - v * 0.3, 0.06);
  a.rows(20, 24, C, ['rrrRRx', 'rRYORx', 'RRRRxx', 'RRxxxk']);
  // the bed, and the shafts
  a.rows(12, 29, C, [
    'nnnnnnnnNNNNNNNNNNNNmmnnNNmm',
    'NNNNmmmmmmmmmmMMMMMMMk......',
  ]);
  // the wheel: its rim, spokes and hub
  a.rows(16, 30, C, [
    '...NNNmm...',
    '..Nn.N.mm..',
    '.Nn.kNk.mM.',
    'N.nk.N.km.M',
    'N.kNnOmmk.M',
    'NNNNOYOmmMM',
    'N.kNnOmmk.M',
    'm.mk.m.kM.M',
    '.mm.kmk.MM.',
    '..mm.m.MM..',
    '...mmMMM...',
  ]);
  // the man
  figure(
    a,
    34,
    7,
    [
      '......oY......',
      '.....oYYO.....',
      '....oYYOOn....',
      '...oYYYOOnN...',
      '..oYYYOOOnNm..',
      '.nNNNmmmmmMMk.',
      '.....kcqQk....',
      '.....kbqQk....',
      '......cQk.....',
      '....iuUwUUk...',
      '...iuuUWUUkk..',
      '..iuuUkUUUUkk.',
      '..iuUkuUUUkUk.',
      '.cbuUkuUUUkUk.',
      '.qc.UkuUUkkkk.',
      '....nNOmmMk...',
      '....iuUUkUk...',
      '....iuUkUUk...',
      '....iuUkUUk...',
      '...iuuUkUUkk..',
      '...iuUUkUUUk..',
      '...iuUkUUUUk..',
      '...iuUkUUkUk..',
      '..iuuUkUUkUkk.',
      '..iuUUkUUkUUk.',
      '..iuUkUUUkUUk.',
      '..uuUkUUkkUUk.',
      '..uUUkUUkUUkk.',
      '..UUkkkkkkkk..',
      '...wW...wWk...',
      '...wv...Wvk...',
      '..DEk...DEk...',
      '.DEEk...DEEk..',
      '.kkkk...kkkk..',
    ],
    11
  );
  shadow(a, 32, 41, 14);
  a.standing();
  a.save(f('migrants'));
}
{
  // The Halberdier: iron lamellar over a red tunic, an iron cap with a red tuft, and the ji, a spear with a dagger-axe
  //  blade out of its side, grounded beside him.
  const a = new Art(64, 48);
  // the ji: its shaft, its point, the blade and a red tassel
  a.line(25, 5, 25, 42, ['#8b5f17', '#5b330f', '#8b5f17', '#3b2307']);
  a.line(26, 9, 26, 42, '#000000');
  a.rows(24, 0, C, [
    '.1....',
    '.12...',
    '.12...',
    '.1211.',
    '312223',
    '.1233.',
    'r12...',
    'rR....',
    '.x....',
  ]);
  figure(
    a,
    24,
    5,
    [
      '..........r.......',
      '.........rR.......',
      '........2334......',
      '.......123345.....',
      '.......23445k.....',
      '.......kcqQkk.....',
      '.......kbqQk......',
      '........cQk.......',
      '.....rrR3345Rxk...',
      '....rrR123445Rxk..',
      '...rRRx234455kxxk.',
      '...rRxk123445kkxk.',
      '..bRxk.234455k.kk.',
      '.bcqk..123445k.kQ.',
      '.cq....234455kkQq.',
      '.......OYyYOOkk...',
      '.......123445k....',
      '......1234455k....',
      '......2344555kk...',
      '......1234455kk...',
      '......2344555kk...',
      '......rRRxRxxxk...',
      '......rRxkkRxxk...',
      '......uUkk.uUkk...',
      '......uUk..uUUk...',
      '.....uUUk...uUk...',
      '.....uUk....uUk...',
      '.....uUk....uUUk..',
      '....uUUk.....uUk..',
      '....uUk......uUk..',
      '....uUk......UUk..',
      '....NNk......NNk..',
      '....Nmk......Nmk..',
      '...NNmk......NmMk.',
      '..nNmmk......NmmMk',
      '..kkkkk......kkkkk',
    ],
    3
  );
  shadow(a, 32, 41.5, 12);
  a.standing();
  a.save(f('halberdier'));
}
{
  // The Crossbowman: a headcloth over a topknot, a green tunic, a quiver at his hip, and a crossbow carried across
  //  him, its prod up at his shoulder.
  const a = new Art(64, 48);
  // the quiver, and its bolts' fletchings
  a.rows(23, 21, C, ['1.W..', '.NW..', '.nNm.', '..nNm', '..nNm', '...Nm']);
  figure(
    a,
    25,
    7,
    [
      '.......kK.......',
      '......rrRx......',
      '.....rrRRxk.....',
      '.....kcqQkk.....',
      '.....kbqQk......',
      '......cQk.......',
      '....gGGhHHkk....',
      '...gGGGhhHHkk...',
      '..gGGhGhhHHkHk..',
      '..GGhkGhhHHkHHk.',
      '..Ghk.GhhHHk.Hk.',
      '..Ghk.GhhHHk.Hk.',
      '..cq..GhhHHk.kq.',
      '..q...GhhHHkkcQ.',
      '......OYyOOkk...',
      '......GhhHHkk...',
      '.....gGhhHHHk...',
      '.....GGhhHHHkk..',
      '.....GhhhHHHkk..',
      '.....hhHHHHkkk..',
      '.....NNmk.Nmmk..',
      '.....nNmk.NNmk..',
      '.....nNmk..Nmk..',
      '....nNmk...NNmk.',
      '....nNmk...Nmmk.',
      '....nNmk...Nmmk.',
      '....NNmk....Nmk.',
      '....NmMk....NmMk',
      '....Nmk.....Nmk.',
      '....Nmk.....Nmk.',
      '....DEk.....DEk.',
      '...DDEk.....DEek',
      '..DEEek.....DEEk',
      '..kkkkk.....kkkk',
    ],
    5
  );
  // the crossbow: its stock, the prod across its end, its string, and a bolt's head
  a.line(28, 26, 42, 12, ['#8b5f17', '#5b330f', '#8b5f17']);
  a.line(29, 26, 43, 12, '#2b1b00');
  a.line(37, 9, 46, 18, ['#8b5f17', '#5b330f']);
  a.line(37, 8, 47, 18, '#2b1b00');
  a.px(36, 8, '#8b5f17').px(47, 19, '#5b330f');
  a.line(36, 9, 36, 17, '#c7b797');
  a.line(38, 19, 46, 19, '#978367');
  a.line(43, 11, 45, 9, ['#b7b7b7', '#f7f7f7']);
  // his hands on it
  a.rows(27, 25, C, ['bc', 'cq']);
  a.rows(38, 19, C, ['cq', 'qQ']);
  shadow(a, 31, 41, 12);
  a.standing();
  a.save(f('crossbowman'));
}
{
  // The Lancer: an armoured rider on a small dun horse, thick in the neck and short in the leg, black in its mane, its
  //  tail and its legs, and a long lance with a red tassel.
  const a = new Art(64, 48);
  // the lance, behind them both: its head, and a red tassel
  a.line(19, 29, 55, 5, ['#8b5f17', '#5b330f', '#8b5f17', '#3b2307']);
  a.line(20, 29, 56, 5, '#2b1b00');
  a.line(52, 6, 57, 3, ['#b7b7b7', '#f7f7f7']);
  a.line(53, 7, 58, 4, '#535353');
  a.rows(49, 9, C, ['rR.', 'rx.', '.x.']);
  // the horse
  figure(
    a,
    16,
    15,
    [
      '..........................k.k.....',
      '.........................kOnk.....',
      '........................kkOnNk....',
      '.......................kkOOnnNk...',
      '......................kkOnnknnN...',
      '.....................kkOnnN.NnnN..',
      '....................kkOnnNm..NnNk.',
      '...................kkOnnNm....kk..',
      '..................kkOOnnNm........',
      '.....kkOOOOOOOOOOOOOOnnnNm........',
      '...kkOOOOOnnnnnnnnnnnnnnNm........',
      '..kkOOnnnnnnnnnnnnnnnnnNNm........',
      '.kK.OnnnnnnnnnnnnnnnnnNNm.........',
      'kKk.nnnnnnnnnnnnnnnnnNNm..........',
      'kKk.nnNNNNNNNNNNNnnnNNm...........',
      'kKk.nNNmmmmmmmmmNNnNNmm...........',
      'kK..nNm.nNm....nNm.nNNm...........',
      'kk..nNm..nNm...nNm..nNNm..........',
      '.k..nNm..nNm...nNm...nNm..........',
      '....nN....nN...nN.....nNm.........',
      '...NN.....NN...NN......kK.........',
      '...kK.....kK...kK......kk.........',
      '..kK......kK...kK.................',
      '..kK.......kK..kK.................',
      '..kK.......kK..kK.................',
      '.kkk......kkk.kkk.................',
    ],
    7
  );
  // the reins, and the saddle cloth
  a.line(37, 23, 44, 21, '#2b1b00');
  a.rows(24, 24, C, [
    'rrrrRRRRRx',
    'rrrRRRRRxx',
    'rrRRRRRxxk',
    '.rRRRRxxk.',
    '.RRRxxxxk.',
    '.OYOOOOOk.',
  ]);
  // the rider
  figure(
    a,
    25,
    5,
    [
      '.....rR.......',
      '....2334......',
      '...123345.....',
      '...23445k.....',
      '...kcqQkk.....',
      '...kbqQk......',
      '....cQk.......',
      '..rR3345Rxk...',
      '.rR123445Rxk..',
      '.rRx23445kxxk.',
      '.rRk12344kkxbc',
      '.bRk23445k.kcq',
      '.bck12344k....',
      '...kOYyYOk....',
      '...1234455k...',
      '...23445kkk...',
      '...12345kk....',
      '....uuUUk.....',
      '....iuUUk.....',
      '....iuUUk.....',
      '.....iuUk.....',
      '.....uUUk.....',
      '.....uUUk.....',
      '.....uUUk.....',
      '.....uUUk.....',
      '.....UUkk.....',
      '.....NNmk.....',
      '.....Nmmk.....',
      '.....kkkkk....',
    ],
    9
  );
  shadow(a, 31, 41, 14);
  a.standing();
  a.save(f('lancer'));
}
{
  // The Tower Ship: a deckhouse of two storeys with battlements over a long hull, a tiled roof with a pennant, a bank
  //  of oars and a battened sail. She is drawn level and then set heading down to the right, as that set's ships head
  //  down across their tiles, on a patch of water.
  const a = new Art(64, 48),
    s = new Art(64, 48),
    // how far down a column of her falls
    fall = (x) => Math.round((x - 32) * 0.2);
  // the water: blue, dithered
  const WATER = ['#2b338f', '#5f77cf', '#6b8bdf', '#7fa3f7', '#b7dff7'];
  for (let y = 22; y <= 44; y++) {
    for (let x = 8; x <= 63; x++) {
      const u = (x + 0.5 - 38) / 25,
        v = (y + 0.5 - 36.5 - (x - 38) * 0.2) / 5;

      if (u * u + v * v <= 1 - hash(x, y, 4) * 0.35) {
        a.px(
          x,
          y,
          WATER[
            (x + y) % 2 === 0 && hash(x, y, 2) < 0.35
              ? 0
              : 1 + Math.floor(hash(x, y, 6) * 3.4)
          ]
        );
      }
    }
  }
  // the oars, slanting back
  for (let x = 18; x <= 46; x += 3) {
    s.line(x, 32, x - 2, 36, ['#8b5f17', '#5b330f']);
    s.px(x - 3, 37, '#b7dff7');
  }
  // the hull: a high stern, a raised bow
  s.poly(
    [
      [10, 24],
      [13, 24],
      [15, 28],
      [50, 28],
      [54, 23],
      [56, 24],
      [50, 34],
      [16, 34],
    ],
    'wood',
    (u, y) => 0.8 - (y - 24) * 0.09 - u * 0.15,
    0.1
  );
  s.line(14, 28, 51, 28, ['#af8327', '#8b5f17']);
  s.line(15, 30, 50, 30, '#2b1b00');
  s.line(17, 34, 49, 34, '#000000');
  for (let x = 17; x <= 47; x += 3) {
    s.px(x, 31, '#000000');
  }
  // the mast and the battened sail
  s.line(45, 3, 45, 28, ['#5b330f', '#3b2307']);
  s.poly(
    [
      [40, 6],
      [51, 4],
      [53, 21],
      [39, 23],
    ],
    'cream',
    (u) => 0.9 - u * 0.5,
    0.06
  );
  for (let y = 7; y <= 20; y += 3) {
    s.line(41, y + 1, 51, y - 1, '#5b330f');
  }
  // the lower storey: a wall with arrow slits between red posts, under battlements
  s.poly(
    [
      [18, 19],
      [37, 19],
      [37, 28],
      [18, 28],
    ],
    'wood',
    (u) => 0.75 - u * 0.6,
    0.08
  );
  [18, 23, 28, 33, 37].forEach((x, i) =>
    s.line(
      x,
      19,
      x,
      27,
      i < 2 ? ['#d70000', '#870000'] : ['#870000', '#5f0000']
    )
  );
  [20, 25, 30, 35].forEach((x) => s.line(x, 21, x, 24, '#000000'));
  for (let x = 17; x <= 38; x++) {
    s.px(x, 18, x < 27 ? '#fff3cf' : '#978367').px(
      x,
      19,
      x < 27 ? '#c7b797' : '#736347'
    );
    if (x % 2 === 1) s.px(x, 17, x < 27 ? '#fff3cf' : '#978367');
  }
  // the upper storey, the same
  s.poly(
    [
      [22, 12],
      [33, 12],
      [33, 17],
      [22, 17],
    ],
    'wood',
    (u) => 0.7 - u * 0.6,
    0.08
  );
  s.line(22, 12, 22, 16, ['#d70000', '#870000']);
  s.line(27, 12, 27, 16, '#870000');
  s.line(33, 12, 33, 16, '#5f0000');
  [24, 30].forEach((x) => s.line(x, 13, x, 15, '#000000'));
  // the roof and the pennant
  s.poly(
    [
      [25, 7],
      [30, 7],
      [36, 12],
      [19, 12],
    ],
    'bluerock',
    (u, y) => 0.85 - u * 0.75 - (y % 2 ? 0.12 : 0),
    0.06
  );
  s.line(19, 12, 36, 12, ['#3b3b5b', '#1b1b2b', '#000000']);
  s.line(27, 1, 27, 7, '#3b2307');
  s.rows(28, 1, C, ['rrRx.', 'rRx..', 'R....']);
  // set her on the water
  for (let y = 0; y < 48; y++) {
    for (let x = 0; x < 64; x++) {
      if (s.g[y][x]) {
        a.px(x + 6, y + 1 + fall(x), s.g[y][x]);
      }
    }
  }
  // foam along her side
  for (let x = 16; x <= 50; x += 2) {
    a.px(x + 6, 36 + fall(x), hash(x, 0, 9) < 0.6 ? '#b7dff7' : '#7fa3f7');
  }
  a.standing();
  a.save(f('towership'));
}
{
  // The Refugees: an old man on a staff, and a woman with a bundle on her back and a child by the hand.
  const a = new Art(64, 48);
  // his staff
  a.line(17, 17, 17, 42, ['#8b5f17', '#5b330f', '#8b5f17', '#3b2307']);
  figure(
    a,
    18,
    12,
    [
      '....12......',
      '...1123k....',
      '...bcq3k....',
      '..cbcq2k....',
      '...12cQk....',
      '...112Vk....',
      '..w12wVVk...',
      '.wWW1WvVVk..',
      '.wWvWvvVVkk.',
      'bwv.WvvVVkk.',
      'cq..WvvVVkk.',
      '....nNmmMk..',
      '....WvvVVk..',
      '....WvvVVk..',
      '...wWvvVVk..',
      '...wWvkVVk..',
      '...WWvkVVkk.',
      '...WvvkVVkk.',
      '...WvVkVVkk.',
      '...WvVkVVVk.',
      '...vvVkVVVk.',
      '...vVVkVVkk.',
      '...VVkkkkk..',
      '...wWk..Wvk.',
      '...wvk..Wvk.',
      '...wvk..vVk.',
      '..DEk..DEk..',
      '.DEEk.DEEk..',
      '.kkkk.kkkk..',
    ],
    17
  );
  // her bundle, in red cloth
  a.ell(46, 17, 6, 5.5, 'red', (u, v) => 0.7 - u * 0.4 - v * 0.3, 0.07);
  a.rows(44, 11, C, ['.rR.', 'rRRx']);
  figure(
    a,
    33,
    7,
    [
      '....DDDk....',
      '...DeDDdk...',
      '...bcDDdk...',
      '...bbcDdk...',
      '...bcqQk....',
      '....cQkk....',
      '...gGwGhrrR.',
      '..gGGWGhHrx.',
      '..gGGGwhHHk.',
      '.gGGGhhHHHk.',
      '.gGkGhhHHHk.',
      '.GhkGhhHHkk.',
      '.cqkGhhHHk..',
      '....OYyOOk..',
      '....GhhHHk..',
      '....GhhHHk..',
      '...gGhhHHk..',
      '...gGhkHHkk.',
      '...gGhkHHHk.',
      '...GGhkHHHk.',
      '...GhhkHHHk.',
      '..gGhhkHHHkk',
      '..gGhhkHHHkk',
      '..GGhHkHHHkk',
      '..GhhHkHHHkk',
      '..hhHHkHHkkk',
      '..hHkkkkkkk.',
      '...wWk..Wvk.',
      '...wvk..Wvk.',
      '...wvk..vVk.',
      '...wvk..vVk.',
      '..DEk..DEk..',
      '.DEEk.DEEk..',
      '.kkkk.kkkk..',
    ],
    19
  );
  // the child
  figure(
    a,
    44,
    25,
    [
      '..DDk...',
      '.DDDdk..',
      '.bcDdk..',
      '.bcqk...',
      'biuUUk..',
      'ciuUUkc.',
      '.iuUUkq.',
      '.iuUUk..',
      '.iuUUUk.',
      '.uuUUUk.',
      '.uUkkkk.',
      '.cqk.Qk.',
      '.cqk.Qk.',
      '.DEk.DEk',
      '.kkk.kkk',
    ],
    23
  );
  shadow(a, 34, 41, 17);
  a.standing();
  a.save(f('refugees'));
}
{
  // The Fire Boat: a small boat heaped with reeds, alight, her bow to the right, on a patch of dithered water.
  const a = new Art(64, 48);
  a.ell(33, 37, 28, 8, 'blue', (u, v) => 0.55 - u * 0.25 - v * 0.2, 0.16);
  // the fire in the water
  for (let x = 20; x <= 48; x++) {
    if (hash(x, 3, 31) < 0.45) {
      a.px(x, 40 + Math.floor(hash(x, 5, 31) * 3), '#c74f0f');
    }
  }
  // the hull
  a.poly(
    [
      [10, 29],
      [55, 29],
      [59, 25],
      [53, 38],
      [15, 38],
    ],
    'wood',
    (u, y) => 0.8 - u * 0.35 - (y - 29) * 0.06,
    0.08
  );
  a.line(10, 29, 54, 29, ['#af8327', '#8b5f17']);
  a.line(13, 33, 54, 33, '#3b2307');
  a.line(55, 29, 60, 24, ['#b7b7b7', '#535353']);
  a.line(54, 31, 61, 26, ['#f7f7f7', '#7b7b7b']);
  // the reeds
  a.ell(32, 27, 18, 6, 'sand', (u, v) => 0.95 - u * 0.35 - v * 0.3, 0.16);
  for (let x = 18; x <= 46; x += 7) {
    a.line(x, 22, x - 1, 30, '#5b330f');
  }
  a.rows(10, 29, C, ['n'.repeat(44), 'N'.repeat(44)]);
  // the smoke, blown ahead
  a.ell(46, 7, 6, 4, 'grey', (u, v) => 0.55 - u * 0.2 - v * 0.3, 0.14);
  a.ell(53, 4, 6, 3.5, 'grey', (u, v) => 0.42 - u * 0.2 - v * 0.3, 0.14);
  // the fire: tongues of it, red outside and yellow within
  [
    [22, 15, 5],
    [28, 20, 6],
    [35, 23, 7],
    [42, 16, 5],
    [47, 9, 3],
  ].forEach(([x, h, w], n) => {
    for (let y = 0; y < h; y++) {
      const t = y / h,
        half = w * (1 - t) ** 0.8 * (0.85 + hash(y, n, 7) * 0.3),
        lean = t * t * 5;

      for (let d = -Math.round(half); d <= Math.round(half); d++) {
        const in_ = Math.abs(d) / (half + 0.01) + t * 0.45 + hash(d, y, n) * 0.3;

        a.px(
          Math.round(x + lean + d),
          26 - y,
          in_ < 0.45
            ? '#ffffb7'
            : in_ < 0.75
            ? '#ffdf4f'
            : in_ < 1.05
            ? '#ef9f07'
            : in_ < 1.3
            ? '#c74f0f'
            : '#870000'
        );
      }
    }
  });
  a.standing();
  a.save(f('fireboat'));
}
{
  // The Beacon Tower: a signal tower of rammed earth, narrowing as it rises, a fire basket alight on its platform and
  //  smoke drifting off it.
  const a = new Art(36, 20);
  // a dusk sky over bare hills, as that set's pictures of buildings each have a scene behind them
  a.poly(
    [
      [0, 0],
      [36, 0],
      [36, 20],
      [0, 20],
    ],
    'bluerock',
    (u, y) => 0.3 + y * 0.035,
    0.05
  );
  a.ell(6, 17, 9, 4, 'olive', (u, v) => 0.45 - u * 0.2 - v * 0.2, 0.08);
  a.ell(31, 17, 8, 3.5, 'olive', (u, v) => 0.35 - u * 0.2 - v * 0.2, 0.08);
  a.poly(
    [
      [0, 17],
      [36, 17],
      [36, 20],
      [0, 20],
    ],
    'olive',
    (u, y) => 0.6 - (y - 17) * 0.12,
    0.08
  );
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
  // a blue sky, dark trees behind and grass in front
  a.poly(
    [
      [0, 0],
      [36, 0],
      [36, 20],
      [0, 20],
    ],
    'blue',
    (u, y) => 0.5 + y * 0.03,
    0.04
  );
  a.ell(3, 10, 5, 6, 'green', (u, v) => 0.3 - u * 0.2 - v * 0.3, 0.1);
  a.ell(33, 10, 5, 6, 'green', (u, v) => 0.2 - u * 0.2 - v * 0.3, 0.1);
  a.poly(
    [
      [0, 14],
      [36, 14],
      [36, 20],
      [0, 20],
    ],
    'green',
    (u, y) => 0.75 - (y - 14) * 0.08,
    0.08
  );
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
