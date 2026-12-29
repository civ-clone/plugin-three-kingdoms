// What the scripts that draw this package's pixel art share: the colours, by letter, and a figure drawn in parts, a
//  letter a pixel, which is then given the 1px outline civ-clone/civ1-tileset-pixelart's own have.
const fs = require('fs');
const path = require('path');
const writeSprite = require('./writeSprite');

const palette = {
  '.': null,
  k: [0x14, 0x10, 0x18], // outline
  s: [0xe8, 0xb8, 0x8c], // skin
  S: [0xb8, 0x88, 0x60], // skin in shade
  h: [0x2a, 0x22, 0x28], // hair, boots, hooves
  H: [0x4c, 0x42, 0x4c], // their light
  l: [0xd4, 0xd8, 0xe0], // iron, lit
  m: [0x9c, 0xa2, 0xac], // iron
  M: [0x62, 0x68, 0x74], // iron in shade
  r: [0xc4, 0x3a, 0x2c], // red cloth and lacquer
  R: [0x86, 0x22, 0x20], // red in shade
  t: [0x9a, 0x66, 0x30], // wood
  T: [0x62, 0x3e, 0x1a], // wood in shade
  y: [0xe4, 0xbc, 0x58], // straw and bronze
  Y: [0xac, 0x82, 0x2c], // straw in shade
  c: [0xec, 0xe0, 0xc4], // undyed cloth
  C: [0xb4, 0xa4, 0x84], // undyed cloth in shade
  b: [0x4c, 0x70, 0xb4], // blue cloth
  B: [0x30, 0x4a, 0x80], // blue in shade
  g: [0x4a, 0x8a, 0x7c], // green cloth
  G: [0x2e, 0x5e, 0x58], // green in shade
  o: [0xe2, 0xc0, 0x84], // horse, a dun, lit
  n: [0xc4, 0x9a, 0x5a], // horse
  N: [0x8c, 0x68, 0x36], // horse in shade
  e: [0xd8, 0xa8, 0x5c], // matting sail
  E: [0xa8, 0x7a, 0x3c], // sail in shade
  a: [0x3c, 0x78, 0xc8], // water
  A: [0x2a, 0x54, 0x9c], // water in shade
  w: [0xf4, 0xf4, 0xf4], // foam, fletching
  O: [0xf0, 0x80, 0x20], // flame's edge
  W: [0xb8, 0xb8, 0xc0], // smoke, stone
  d: [0x80, 0x80, 0x8c], // stone in shade
  u: [0x5c, 0xa8, 0x4c], // grass
};

// The water under a ship has no outline, as the pack's has none.
const bare = new Set(['a', 'A', 'w']);

class Figure {
  constructor(width = 32, height = width) {
    this.width = width;
    this.height = height;
    this.cells = Array.from({ length: height }, () => Array(width).fill('.'));
  }

  set(x, y, letter) {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) {
      this.cells[y][x] = letter;
    }

    return this;
  }

  // A part, its top left at `x`, `y`: '.' leaves what is there.
  put(x, y, rows) {
    rows.forEach((row, dy) =>
      [...row].forEach((letter, dx) => {
        if (letter !== '.') {
          this.set(x + dx, y + dy, letter);
        }
      })
    );

    return this;
  }

  line(x1, y1, x2, y2, letter) {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);

    for (let i = 0; i <= steps; i++) {
      this.set(
        Math.round(x1 + ((x2 - x1) * i) / steps),
        Math.round(y1 + ((y2 - y1) * i) / steps),
        letter
      );
    }

    return this;
  }

  // The pack's outline: every open pixel beside a drawn one, but for the water's.
  outline() {
    const drawn = (x, y) => {
      const letter = this.cells[y]?.[x] ?? '.';

      return letter !== '.' && letter !== 'k' && !bare.has(letter);
    };

    const edge = [];

    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (
          this.cells[y][x] === '.' &&
          (drawn(x - 1, y) ||
            drawn(x + 1, y) ||
            drawn(x, y - 1) ||
            drawn(x, y + 1))
        ) {
          edge.push([x, y]);
        }
      }
    }

    edge.forEach(([x, y]) => this.set(x, y, 'k'));

    return this;
  }

  // Written to `art/<name>.png`.
  save(name) {
    const file = path.join(__dirname, '..', 'art', `${name}.png`);

    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeSprite(
      file,
      palette,
      this.cells.map((row) => row.join('')),
      this.width,
      this.height
    );
  }
}

module.exports = { Figure, palette };
