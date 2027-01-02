// Draws the scenario's sprites for Civilization's imported set. The units are as its own are drawn: 15 by 15 on their
//  owner's box, in that set's thirteen flat colours and no others, as spare as its own: a head two or three pixels across with no
//  features, limbs a pixel wide, black for most of what is dark, the feet on a strip of brown ground, a ship low on a
//  strip of water. The horse and the ship head right, as that set's do. Original art, drawn here a letter a pixel, MIT
//  licensed with the package; nothing is taken from the game's. The two buildings are at the end. Run it with node
//  from anywhere; it writes `art/civ1`.
const fs = require('fs'),
  path = require('path'),
  write = require('./writeSprite');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// The colours, by letter. `G` and `L` are the box's, which the set swaps for the owner's: no figure is drawn in `G`.
const P = Object.fromEntries(
  Object.entries({
    k: '#000000',
    d: '#4c4c4c',
    g: '#88888c',
    w: '#e8e8e8',
    b: '#8c5828',
    s: '#c89860',
    r: '#802014',
    B: '#304cb0',
    t: '#00a8a8',
    c: '#0ce0e8',
    y: '#fcfc94',
    G: '#2c7800',
    L: '#60e064',
  }).map(([a, b]) => [a, hex(b)])
);
P['.'] = null;
const out = path.join(__dirname, '..', 'art', 'civ1');
fs.mkdirSync(out, { recursive: true });
// A figure, 13 by 13 (its last row the ground's, or the water's), on the box a unit stands on.
const unit = (name, rows) =>
  write(
    path.join(out, name + '.png'),
    P,
    [
      'w' + 'G'.repeat(14),
      ...rows.map((r) => 'w' + r.replace(/\./g, 'L') + 'G'),
      'w'.repeat(15),
    ],
    15
  );
// A hand cart with the household's sacks on it, and the man in a conical straw hat who pulls it.
unit('migrants', [
  '.............',
  '..........y..',
  '..ww.....yyy.',
  '.wwgw...yyyyy',
  'wwwwgw...ss..',
  'wgwwwgw..BB..',
  'bbbbbbbbsBB..',
  '..bbb....BB..',
  '.b.b.b...BB..',
  '.bbkbb...BB..',
  '.b.b.b...k.k.',
  '..bbb....k.k.',
  'bbbbbbbbbsbsb',
]);
// Iron armour over red, an iron cap with a red tuft, and the ji: a spear with a blade out of its side.
unit('halberdier', [
  '.....r....w..',
  '....ggg...w..',
  '....gss...kww',
  '....dss...k..',
  '...rggg...k..',
  '..s.gdgsssk..',
  '..s.ggd...k..',
  '....ddd...k..',
  '...ggggg..k..',
  '....r.r...k..',
  '....k.k...k..',
  '....k.k...k..',
  'bbbbsbsbbbkbb',
]);
// A red headcloth, a green tunic, a quiver on his back and a crossbow held level.
unit('crossbowman', [
  '....k........',
  '...rrr.......',
  '...ssb....b..',
  '...ss.....b..',
  '.wtttss...b..',
  '.btttkkkkkkw.',
  '.bttt.s...b..',
  '..bbb.....b..',
  '..ttt.....b..',
  '..t.t........',
  '..k.k........',
  '..k.k........',
  'bbsbsbbbbbbbb',
]);
// An armoured rider on a small horse, a pale saddle cloth under him, and a long lance.
unit('lancer', [
  '.....r......w',
  '....gg.....y.',
  '....ss....y..',
  '...wgg...y.k.',
  '..rwgdsy..bbb',
  '...wgdy..kbkb',
  '...ggy..kbbbb',
  'k.bwwBwbbb..b',
  'kbbwwBwbbb...',
  'k.bbbBbbb....',
  '..b.bk.b.b...',
  '..k.k..k.k...',
  'bbkbkbbkbkbbb',
]);
// A deckhouse of two storeys with battlements, a battened sail, and the water.
unit('towership', [
  '.............',
  '...r.....d...',
  '..ggg..wwdww.',
  '..bkb..ggdgg.',
  '.w.w.w.wwdww.',
  '.wwwww.ggdgg.',
  '.bkbkb.wwdww.',
  '.bkbkb...d...',
  's........d.bs',
  'bbbbbbbbbbbbb',
  '.bdbdbdbdbdb.',
  '..bbbbbbbbb..',
  'ttBBBBBBBBBtt',
]);
// An old man on a staff, and a woman with a child by the hand and a bundle on her back.
unit('refugees', [
  '.............',
  '..ww...kk....',
  '..ss..skkrr..',
  '.bww..ssrrrr.',
  '.bwwg..trrrr.',
  '.swwwg.tttrr.',
  '.b.wwg.ttt...',
  '.b.wgg.ttt.k.',
  '.b.wwg.tttss.',
  '.b.wwg.ttt.B.',
  '.b.wwg.ttt.B.',
  '.b.k.k.k.k.k.',
  'bbbsbsbsbsbsb',
]);
// A small boat heaped with reeds, alight, and the water.
unit('fireboat', [
  '........gg.gg',
  '......r.ggg..',
  '.....rr..g...',
  '...r.ryr.r...',
  '.B.rrryyrrr..',
  '.BBryryyyyr..',
  '.k.ryyywyyyr.',
  '.kyyyyyyyyyy.',
  '.ksysysysysy.',
  'b.yyyyyyyyyyb',
  'bbbbbbbbbbbbb',
  '..bdbdbdbdb..',
  'ttBBrBBBrBBtt',
]);
// A building's picture for the city screen: 18 by 10 and a whole picture, as that set's are, under a bright sky with
//  a cloud or two, on a strip of dark grass.
const building = (name, rows) =>
  write(path.join(out, name + '.png'), P, rows, 18, 10);
// A signal tower of rammed earth, its fire alight and smoke drifting off it.
building('beacontower', [
  'ccccccccyrcggcggcc',
  'wwwccccryyrgcccccc',
  'cccccckkkkkkcccwww',
  'ccccccsssssbcccccc',
  'ccccccsssssbcccccc',
  'wwccccsskssbcccccc',
  'ccccccsssssbccccww',
  'ccscsssssssbbscscc',
  'ccsssssskksbbssscc',
  'GGGGGGGGkkGGGGGGGG',
]);
// A small hall on a stone platform: red columns under a sweeping roof of blue glazed tiles.
building('ancestralshrine', [
  'ccccccccyyccccccww',
  'wwwcccBBBBBBcccccc',
  'cBccBBBBBBBBBBccBc',
  'ccBBBBBBBBBBBBBBcc',
  'ccckkkkkkkkkkkkccc',
  'ccccrwwrkkrwwrcccc',
  'ccccrwwrkkrwwrcccc',
  'ccccrwwrkkrwwrcccc',
  'cccwwwwwwwwwwggccc',
  'GGwwwwwwwwwwwwggGG',
]);
