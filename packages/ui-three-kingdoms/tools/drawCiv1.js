// Draws the scenario's units for Civilization's imported set, as its own are drawn: 15 by 15 on their owner's box, in
//  flat colours, the horse and the ship heading right as that set's do. Original art, drawn here a letter a pixel, MIT
//  licensed with the package; nothing is taken from the game's. Run it with node from anywhere; it writes `art/civ1`.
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
    n: '#5c3410',
    s: '#c89860',
    r: '#b02818',
    B: '#304cb0',
    t: '#00a8a8',
    c: '#0ce0e8',
    y: '#fcfc94',
    z: '#d0a040',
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
// A hand cart with the household's sacks and chest, and the man in a conical hat who pulls it.
unit('migrants', [
  '.........z...',
  '........zzz..',
  '..www..zzzzz.',
  '.wwgww..sks..',
  '.wwrrgw.sss..',
  'wwgrrww.BBB..',
  'nnnnnnnsBwB..',
  '..kbk...BBB..',
  '.kbzbk..BBB..',
  '.kzbzk..BBB..',
  '.kbzbk..w.w..',
  '..kbk...w.w..',
  'bbbbbbbbkbkbb',
]);
// Iron lamellar over red, an iron cap with a red tuft, and the ji: a spear with a blade out of its side.
unit('halberdier', [
  '....r.....w..',
  '...ggg....w..',
  '..ggggg...www',
  '..gkskg...ww.',
  '...sss....n..',
  '..rgwgr...n..',
  '.rrwgwrrs.n..',
  '.rrgwgr...n..',
  '.s.wgw....n..',
  '..rgwgr...n..',
  '...B.B....n..',
  '...B.B....n..',
  'bbbkbkbbbbbbb',
]);
// A headcloth over a topknot, a green tunic, a quiver on his back and a crossbow held level.
unit('crossbowman', [
  '...kk........',
  '..rrrr.......',
  '..ssks.......',
  '..ssss....n..',
  '...ss.....wn.',
  'wwtttt....w.n',
  'nntttssnnnnnw',
  '.ntttt....w.n',
  '..nzzn....wn.',
  '..tttt....n..',
  '..w..w.......',
  '..w..w.......',
  'bbbkbbkbbbbbb',
]);
// An armoured rider on a small horse, a long lance with a red tassel.
unit('lancer', [
  '....r.......w',
  '...ggg.....r.',
  '...sks....z..',
  '...sss...z.kk',
  '..rgwgr.z.bbb',
  '..rwgwrsz.bkb',
  '..sgwg.z.kbbb',
  'k.brrrbbkb..b',
  'kbbrBrbbbb...',
  'kbbbBbbbbb...',
  'k.bbkbbbb....',
  '..b.b..b.b...',
  'bbkbkbbkbkbbb',
]);
// A deckhouse of two storeys with battlements, a battened sail, oars, and the water.
unit('towership', [
  '...r....zzzz.',
  '..ggg...nnnn.',
  '..wrw...zzzz.',
  '.w.w.w..nnnn.',
  '.wwwww..zzzz.',
  '.rkrkr..nnnn.',
  '.rkrkr..zzzz.',
  'n.........n.b',
  'bbbbbbbbbbbbb',
  '.bzbzbzbzbzb.',
  '..nnnnnnnnn..',
  '.n.n.n.n.n...',
  'tcttcttcttctt',
]);
