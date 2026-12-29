// Draws the scenario's sprites for Civilization II's imported set, in that set's own conventions:
//  - the units, 64 by 48. A figure stands about 37px tall with its feet near the 43rd row, turned a little to the
//    right: a head five pixels across, a long body and long thin legs. It has no outline. It is lit from the left in
//    that set's own colours, a few shades of each, with black for whatever is in shade, and stands on a ragged black
//    shadow. A horse heads right, and a ship rides a patch of dithered blue water. A corner is left clear for the
//    owner's shield, at the top left as most of that set's have it (`page.ts` says where it goes);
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
  a.rows(34, 6, C, [
    '......oY......',
    '.....oYYO.....',
    '....oYYOOn....',
    '...oYYYOOnN...',
    '..oYYYOOOnNN..',
    '.nNNNmmmmmMMk.',
    '.....bcqQ.....',
    '.....bcKQ.....',
    '......cqQ.....',
    '....iuwWUU....',
    '...iuuUwUUk...',
    '...iuUUWUUUk..',
    '..iiuUUUUUUk..',
    '.cbiuUUUUUkk..',
    '.qciuUUUUUk...',
    '...nNNmmmMk...',
    '...iuUUUUUk...',
    '...iuuUUUUk...',
    '...iuuUUUUk...',
    '...iuuUUUUUk..',
    '...iuuUUUUUk..',
    '..iiuuUUUUUk..',
    '..iuuuUUUUUk..',
    '..iuuuUUUUUk..',
    '..iuuuUUUUUUk.',
    '..iuuuuUUUUUk.',
    '..iuuuuUUUUUk.',
    '..iuuuuUUUUUk.',
    '..uuuuUUUUUUk.',
    '..UUUUUUkkkkk.',
    '....wW..wW....',
    '....wv..wv....',
    '....DEk.DEk...',
    '...kkkk.kkkk..',
  ]);
  shadow(a, 32, 41, 14);
  a.standing();
  a.save(f('migrants'));
}
{
  // The Halberdier: iron lamellar over a red tunic, an iron cap with a red tuft, and the ji, a spear with a dagger-axe
  //  blade out of its side.
  const a = new Art(64, 48);
  // the ji: its shaft, its point, the blade and a red tassel
  a.line(40, 4, 40, 42, ['#8b5f17', '#5b330f', '#8b5f17', '#3b2307']);
  a.line(41, 5, 41, 42, '#2b1b00');
  a.rows(39, 0, C, [
    '.1....',
    '.12...',
    '.123..',
    '.12...',
    '.1211.',
    '3122221',
    '.12333.',
    'r123..',
    'rR....',
    '.x....',
  ]);
  a.rows(22, 3, C, [
    '.........r..........',
    '.........rR.........',
    '........1234........',
    '.......12334k.......',
    '.......23345k.......',
    '.......4bcqk5.......',
    '.......5bcQkk.......',
    '........cqQk........',
    '.....rrR2334Rrk.....',
    '....rrR123345rRk....',
    '....rRx34455krRxk...',
    '....rRk123345kRRxk..',
    '....rRk34455kk.RRbk.',
    '....bRk123345k..kbc.',
    '....bck34455kk......',
    '.....k.OYyYOOk......',
    '......1223345k......',
    '......34455kkk......',
    '.....12233455k......',
    '.....344555kkk......',
    '.....12233455k......',
    '.....rrRrRRxxk......',
    '......rRRkRxk.......',
    '......uUk.uUk.......',
    '......uUk.uUk.......',
    '......uUk.uUk.......',
    '......uUk..uUk......',
    '......uUk..uUk......',
    '.....uUk...uUk......',
    '.....uUk...uUk......',
    '.....uUk....uUk.....',
    '.....uUk....uUk.....',
    '.....uUk....uUk.....',
    '.....DEk....DEk.....',
    '.....Dek....Dek.....',
    '.....Dek....Dek.....',
    '....DDek....DDek....',
    '....kkkk....kkkkk...',
  ]);
  shadow(a, 32, 41.5, 12);
  a.standing();
  a.save(f('halberdier'));
}
{
  // The Crossbowman: a headcloth over a topknot, a green tunic, a quiver on his back, and a crossbow held level.
  const a = new Art(64, 48);
  // the quiver, and its bolts' fletchings
  a.rows(21, 10, C, [
    '.1.1...',
    '121W...',
    '.nN....',
    '.nNm...',
    '..nNm..',
    '..nNm..',
    '...nNm.',
    '...nNm.',
    '....nNm',
    '....nNm',
  ]);
  a.rows(20, 4, C, [
    '..........KK........',
    '.........rrRx.......',
    '........rrRRxk......',
    '........KbbcqK......',
    '........KbcKqk......',
    '.........bcqQ.......',
    '..........cQ........',
    '.......ggGGhh.......',
    '......gggGGhhHgG....',
    '.....ggGgGGhhGGhGbc.',
    '.....gGhgGGhHHhhbc..',
    '.....gGHgGGhH.......',
    '......gHgGGhH.......',
    '......ggGGhHk.......',
    '......OYyYOOk.......',
    '......ggGGhHk.......',
    '.....gggGGhHHk......',
    '.....ggGGGhHHk......',
    '.....ggGGGhHHkk.....',
    '.....gGGGGhHHkk.....',
    '.....HHHHHHHHHk.....',
    '......nNm.nNm.......',
    '......nNm.nNm.......',
    '......nNm.nNm.......',
    '......nNm..nNm......',
    '......nNm..nNm......',
    '......mmM..mmM......',
    '.....nNm...nNm......',
    '.....nNm....nNm.....',
    '.....nNm....nNm.....',
    '.....nNm....nNm.....',
    '.....DEk....DEk.....',
    '.....Dek....Dek.....',
    '....DDek....DDek....',
    '....kkkk....kkkkk...',
  ]);
  // the crossbow: its stock, the prod across its end, its string, and a bolt's head
  a.line(36, 17, 50, 17, ['#8b5f17', '#8b5f17', '#5b330f']);
  a.line(36, 18, 49, 18, '#2b1b00');
  a.rows(47, 9, C, [
    'N....',
    'nN...',
    '.nN..',
    '.nNm.',
    '..nN.',
    '..nNm',
    '...nN',
    '...nN',
    '...nN',
    '...nN',
    '...nN',
    '..nNm',
    '..nN.',
    '.nNm.',
    '.nN..',
    'nN...',
    'N....',
  ]);
  a.line(47, 11, 47, 16, '#c7b797');
  a.line(47, 19, 47, 24, '#978367');
  a.line(52, 17, 54, 17, ['#f7f7f7', '#b7b7b7']);
  a.rows(36, 16, C, ['bc', 'cq']);
  a.rows(41, 16, C, ['bc', 'cq']);
  shadow(a, 31, 39.5, 12);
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
  a.rows(16, 15, C, [
    '..........................k.k.....',
    '.........................kWvk.....',
    '........................kkWvVk....',
    '.......................kkWWvvVk...',
    '......................kkWvvkvvV...',
    '.....................kkWvvV.VvvV..',
    '....................kkWvvVm..VvVk.',
    '...................kkWvvVm....kk..',
    '..................kkWWvvVm........',
    '.....kkWWWWWWWWWWWWWWvvvVm........',
    '...kkWWWWWvvvvvvvvvvvvvvVm........',
    '..kkWWvvvvvvvvvvvvvvvvvVVm........',
    '.kK.WvvvvvvvvvvvvvvvvvVVm.........',
    'kKk.vvvvvvvvvvvvvvvvvVVm..........',
    'kKk.vvVVVVVVVVVVVvvvVVm...........',
    'kKk.vVVmmmmmmmmmVVvVVm............',
    'kK..vVm.vVm....vVm.vVm............',
    'kk..vVm.vVm....vVm.vVm............',
    '.k..vVm.vVm....vVm..vVm...........',
    '....vV..vV.....vV...vV............',
    '....VV..VV.....VV...VV............',
    '....kK...kK....kK...kK............',
    '....kK...kK....kK....kK...........',
    '....kK...kK....kK....kK...........',
    '....kK...kK....kK....kK...........',
    '...kkk..kkk...kkk...kkkk..........',
  ]);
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
  a.rows(25, 5, C, [
    '.....rR.......',
    '....1234......',
    '...12334k.....',
    '...23345k.....',
    '...4bcqk5.....',
    '...5bcQkk.....',
    '....cqQk......',
    '..rR2334Rrk...',
    '.rR123345rRk..',
    '.rRx3445kRRxk.',
    '.rRk12334kRRbc',
    '.bRk3445kk.kcq',
    '.bck12334k....',
    '...kOYyYOk....',
    '...1223345k...',
    '...34455kkk...',
    '...12234kk....',
    '....uuUUk.....',
    '....iuUUk.....',
    '....iuUUk.....',
    '.....iuUk.....',
    '.....iuUk.....',
    '.....iuUk.....',
    '.....iuUk.....',
    '.....uUUk.....',
    '.....uUUk.....',
    '.....DEkk.....',
    '.....DEek.....',
    '.....kkkkk....',
  ]);
  shadow(a, 31, 41, 14);
  a.standing();
  a.save(f('lancer'));
}
{
  // The Tower Ship: a deckhouse of two storeys with battlements over a long hull, a tiled roof with a pennant, a bank
  //  of oars and a battened sail, on a patch of water.
  const a = new Art(64, 48);
  // the water: blue, dithered, with foam along the hull
  const WATER = ['#2b338f', '#5f77cf', '#6b8bdf', '#7fa3f7', '#b7dff7'];
  for (let y = 31; y <= 40; y++) {
    for (let x = 6; x <= 58; x++) {
      const u = (x + 0.5 - 32) / 25,
        v = (y + 0.5 - 35.5) / 5;

      if (u * u + v * v <= 1 - hash(x, y, 4) * 0.3) {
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
    a.line(x, 32, x - 2, 36, ['#8b5f17', '#5b330f']);
    a.px(x - 3, 37, '#b7dff7');
  }
  // the hull: a high stern, a raised bow
  a.poly(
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
  a.line(14, 28, 51, 28, ['#af8327', '#8b5f17']);
  a.line(15, 30, 50, 30, '#2b1b00');
  a.line(17, 34, 49, 34, '#000000');
  for (let x = 17; x <= 47; x += 3) {
    a.px(x, 31, '#000000');
  }
  // the mast and the battened sail
  a.line(45, 3, 45, 28, ['#5b330f', '#3b2307']);
  a.poly(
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
    a.line(41, y + 1, 51, y - 1, '#5b330f');
  }
  // the lower storey: a wall with arrow slits between red posts, under battlements
  a.poly(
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
    a.line(
      x,
      19,
      x,
      27,
      i < 2 ? ['#d70000', '#870000'] : ['#870000', '#5f0000']
    )
  );
  [20, 25, 30, 35].forEach((x) => a.line(x, 21, x, 24, '#000000'));
  for (let x = 17; x <= 38; x++) {
    a.px(x, 18, x < 27 ? '#fff3cf' : '#978367').px(
      x,
      19,
      x < 27 ? '#c7b797' : '#736347'
    );
    if (x % 2 === 1) a.px(x, 17, x < 27 ? '#fff3cf' : '#978367');
  }
  // the upper storey, the same
  a.poly(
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
  a.line(22, 12, 22, 16, ['#d70000', '#870000']);
  a.line(27, 12, 27, 16, '#870000');
  a.line(33, 12, 33, 16, '#5f0000');
  [24, 30].forEach((x) => a.line(x, 13, x, 15, '#000000'));
  // the roof and the pennant
  a.poly(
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
  a.line(19, 12, 36, 12, ['#3b3b5b', '#1b1b2b', '#000000']);
  a.line(27, 1, 27, 7, '#3b2307');
  a.rows(28, 1, C, ['rrRx.', 'rRx..', 'R....']);
  a.standing();
  a.save(f('towership'));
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
