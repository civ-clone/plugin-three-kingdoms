// Draws the depot's sprites, an improvement on its tile (`improvements/depot`), for each pixel-art pack and for
//  Civilization's and Civilization II's imported sets: a thatched granary on posts with sacks of grain before it, drawn
//  over the tile's land. Original art, made by this script, MIT licensed with the package; nothing is taken from a
//  game's. A pack's picture is the size of its tile, with the granary in the middle of it.
//
//   node tools/drawDepot.js
const fs = require('fs'),
  path = require('path'),
  write = require('./writeSprite');
const { Figure } = require('./figure');

const granary = [
  '.......yy.......',
  '.....yyyyYY.....',
  '....yyyYyyYY....',
  '..yyyyyyYyyYYY..',
  '.yyYyyyyyyyYYYY.',
  'YYYYYYYYYYYYYYYY',
  '..tttthhhttTTT..',
  '..ttTthhhtTtTT..',
  '..tttthhhttTTT..',
  '..TTTTTTTTTTTT..',
  '...T...TT...T...',
  '...T...TT...T...',
];
const sacks = [
  '..C.....C...',
  '.ccC...ccC..',
  '.cccC.cccC..',
  'ccccCCccccCC',
  'ccccCCccccCC',
];

// Each pack's tile, and where the granary's top left goes on it.
Object.entries({
  depot: [32, 32, 8, 7],
  'hex/depot': [32, 36, 8, 9],
  'iso/depot': [64, 32, 24, 7],
}).forEach(([name, [width, height, x, y]]) =>
  new Figure(width, height)
    .put(x, y, granary)
    .put(x + 5, y + 11, sacks)
    .outline()
    .save(name)
);

const hex = (colour) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16)),
  art = (name) => path.join(__dirname, '..', 'art', `${name}.png`);

// Civilization's own colours, in the flat spare way its improvements are drawn.
fs.mkdirSync(path.dirname(art('civ1/depot')), { recursive: true });
write(
  art('civ1/depot'),
  {
    '.': null,
    k: [0, 0, 0],
    b: hex('#8c5828'),
    y: hex('#fcfc94'),
    s: hex('#c89860'),
    w: hex('#e8e8e8'),
  },
  [
    '................',
    '................',
    '......yyy.......',
    '....yysyysy.....',
    '..yysyysyysyy...',
    '..kkkkkkkkkkk...',
    '...bbbkkbbbk....',
    '...bsbkkbsbk....',
    '...bbbkkbbbk....',
    '...kkkkkkkkk....',
    '...k..w..w.k....',
    '...k.wsw.wsw....',
    '.....wssswssk...',
    '.....kkkkkkk....',
    '................',
    '................',
  ],
  16,
  16
);

// Civilization II's: the same shape in its browns, lit from the left and grained as its own are.
const ramp = {
  y: ['#c79f67', '#b78b53', '#d7b77f'],
  Y: ['#a7733b', '#975b27', '#b78b53'],
  t: ['#9f731f', '#8b5f17', '#af8327'],
  T: ['#6b3f13', '#5b330f', '#774717'],
  h: ['#2b1b00', '#1f1f00', '#2b1b00'],
  c: ['#c7b797', '#bba787', '#fff3cf'],
  C: ['#978367', '#736347', '#978367'],
  k: ['#1b1b1b', '#1b1b1b', '#232323'],
};
const civ2 = new Figure(64, 32)
    .put(24, 7, granary)
    .put(29, 18, sacks)
    .outline(),
  letters = {},
  rows = civ2.cells.map((row, y) =>
    row
      .map((letter, x) => {
        if (letter === '.') {
          return '.';
        }

        const shade = (x * 7 + y * 13 + ((x * y) % 5)) % 3,
          key = String.fromCharCode(
            65 + Object.keys(ramp).indexOf(letter) * 3 + shade
          );

        letters[key] = hex(ramp[letter][shade]);

        return key;
      })
      .join('')
  );

write(art('civ2/depot'), { '.': null, ...letters }, rows, 64, 32);
