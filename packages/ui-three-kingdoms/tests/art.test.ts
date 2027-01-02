import * as Improvements from '@civ-clone/three-kingdoms/CityImprovements';
import * as Units from '@civ-clone/three-kingdoms/Units';
import * as fs from 'fs';
import * as path from 'path';
import { createRequire } from 'module';
import { expect } from 'chai';

type Shape = { shape: string; width: number; height: number };
type Frame = {
  dir: string;
  tile: Shape;
  unit: { width: number; height: number; dx: number; dy: number };
};

// The package, from the repository's root, where the tests run.
const root = path.join(process.cwd(), 'packages', 'ui-three-kingdoms'),
  load = createRequire(path.join(root, 'package.json'));

const { frames, onUnit } = load('./tools/frames') as {
    frames: { [pack: string]: Frame };
    onUnit: (frame: Frame, x: number, y: number) => boolean;
  },
  readSprite = load('./tools/readSprite') as (file: string) => number[][][],
  drawn = load('./tools/units') as string[];

const page = fs.readFileSync(path.join(root, 'page.ts'), 'utf8'),
  units = Object.keys(Units).map((unit) => unit.toLowerCase()),
  buildings = Object.keys(Improvements).map((improvement) =>
    improvement.toLowerCase()
  ),
  light = [0x60, 0xe0, 0x64],
  dark = [0x2c, 0x78, 0x00],
  is = (pixel: number[], key: number[]): boolean =>
    key.every((channel, i) => pixel[i] === channel);

// Where `file` is drawn: each drawn pixel's place.
const drawnIn = (file: string): [number, number][] =>
  readSprite(file).flatMap((row, y) =>
    row.flatMap((pixel, x): [number, number][] =>
      pixel[3] > 0 ? [[x, y]] : []
    )
  );

// The sprites `page.ts` lists in the block that `opens`, each by its name, with the file it imports it from.
const listed = (opens: RegExp): { [name: string]: string } =>
  Object.fromEntries(
    [...(page.match(opens)?.[1] ?? '').matchAll(/'([\w/-]+)': (\w+),/g)].map(
      ([, name, image]) => [
        name,
        page.match(
          new RegExp(`import ${image} from './(art/[\\w/]+\\.png)';`)
        )?.[1],
      ]
    )
  );

describe('ui-three-kingdoms: the units’ pictures on the 2D maps', (): void => {
  it('draws every unit of the scenario, and nothing else', (): void => {
    expect(drawn).to.have.members(units);
  });

  it('imports no picture that isn’t there, and leaves none unused', (): void => {
    const stories = ['stories.ts', 'campaigns.ts']
        .map((file) => fs.readFileSync(path.join(root, file), 'utf8'))
        .join('\n'),
      imported = [
        ...`${page}\n${stories}`.matchAll(
          /from '\.\/(art\/[\w/-]+\.(?:png|jpg))';/g
        ),
      ].map(([, file]) => file),
      files = (directory: string): string[] =>
        fs
          .readdirSync(path.join(root, directory), { withFileTypes: true })
          .flatMap((entry) =>
            entry.isDirectory()
              ? files(`${directory}/${entry.name}`)
              : [`${directory}/${entry.name}`]
          );

    expect(imported.sort()).to.deep.equal(files('art').sort());
  });

  Object.entries(frames).forEach(([pack, frame]) => {
    const fileOf = (name: string): string =>
      path.join(root, 'art', frame.dir, `${name}.png`);

    it(`gives ${pack} each unit, by its class’s name in lower case, the size of the pack’s units`, (): void => {
      const sprites = listed(new RegExp(`'${pack}': \\{([^}]*)\\}`));

      expect(Object.keys(sprites)).to.have.members(
        units.map((unit) => `units/${unit}`)
      );

      units.forEach((unit) => {
        const rows = readSprite(fileOf(unit));

        expect(sprites[`units/${unit}`], unit).to.equal(
          path.posix.join('art', frame.dir, `${unit}.png`)
        );
        expect([rows[0].length, rows.length], unit).to.deep.equal([
          frame.unit.width,
          frame.unit.height,
        ]);
      });
    });

    it(`stands ${pack}’s units on its badge, in the owner-colour keys the pack swaps for the player’s`, (): void => {
      const badge = (load('./tools/badges') as { [pack: string]: string[] })[
        pack
      ];

      units.forEach((unit) => {
        const figure: [number, number][] = [],
          // The badge's border is in the dark key, and its face in the light one or the figure's shadow in the dark;
          //  the key colours are nowhere else, and nothing of the badge is left out.
          wrong = readSprite(fileOf(unit)).flatMap((row, y) =>
            row.flatMap((pixel, x): string[] => {
              const cell = badge[y][x],
                key = is(pixel, light) || is(pixel, dark);

              if (pixel[3] > 0 && !key) {
                figure.push([x, y]);
              }

              return (cell === 'a' && key && !is(pixel, dark)) ||
                (cell === '.' && key) ||
                (cell !== '.' && pixel[3] === 0)
                ? [`${x},${y}`]
                : [];
            })
          );

        expect(wrong, unit).to.deep.equal([]);
        expect(figure.length, unit).to.be.above(100);
        // Standing where the pack's own stand: its feet on the badge's lowest rows.
        expect(Math.max(...figure.map(([, y]) => y)), unit).to.be.within(
          frame.unit.dy + 27,
          frame.unit.dy + 29
        );
      });
    });

    it(`draws ${pack}’s units nowhere the pack draws none of its own, so they never paint over a neighbouring tile`, (): void => {
      units.forEach((unit) =>
        expect(
          drawnIn(fileOf(unit)).filter(([x, y]) => !onUnit(frame, x, y)),
          unit
        ).to.deep.equal([])
      );
    });
  });

  it('stands Civilization’s units, 15 by 15, on the box its own stand on, in the colours the set swaps for the owner’s', (): void => {
    const sprites = listed(/importedArt[^=]*=[^]*?\bciv1: \{([^}]*)\}/),
      white = [0xe8, 0xe8, 0xe8];

    expect(Object.keys(sprites)).to.have.members([
      ...units.map((unit) => `units/${unit}`),
      ...buildings.map((building) => `city-improvements/${building}`),
    ]);

    units.forEach((unit) => {
      expect(sprites[`units/${unit}`], unit).to.equal(`art/civ1/${unit}.png`);

      const rows = readSprite(path.join(root, 'art', 'civ1', `${unit}.png`)),
        wrong = rows.flatMap((row, y) =>
          row.flatMap((pixel, x): string[] => {
            const edge =
              x === 0 || y === 14
                ? is(pixel, white)
                : x === 14 || y === 0
                ? is(pixel, dark)
                : !is(pixel, dark);

            return pixel[3] === 255 && edge ? [] : [`${x},${y}`];
          })
        );

      expect([rows[0].length, rows.length], unit).to.deep.equal([15, 15]);
      expect(wrong, unit).to.deep.equal([]);
      expect(
        rows.flat().some((pixel) => is(pixel, light)),
        unit
      ).to.equal(true);
    });
  });

  it('draws Civilization II’s units, 64 by 48, reaching only up out of their tile, clear of where their shield and a stack’s second one go', (): void => {
    const sprites = listed(/importedArt[^=]*=[^]*?\bciv2: \{([^}]*)\}/),
      frame = frames['iso-pixelart'];

    expect(Object.keys(sprites)).to.have.members([
      ...units.map((unit) => `units/${unit}`),
      ...buildings.map((building) => `city-improvements/${building}`),
    ]);
    expect(page).to.match(
      /packs: \['civ2'\],\s*sprites: importedArt\.civ2,\s*anchors: civ2Anchors,\s*\}/
    );

    units.forEach((unit) => {
      expect(sprites[`units/${unit}`], unit).to.equal(`art/civ2/${unit}.png`);

      const file = path.join(root, 'art', 'civ2', `${unit}.png`),
        rows = readSprite(file),
        [, x, y] = (
          page.match(
            new RegExp(
              `'units/${unit}': \\{ shield: \\{ x: (\\d+), y: (\\d+) \\} \\}`
            )
          ) ?? []
        ).map(Number);

      expect([rows[0].length, rows.length], unit).to.deep.equal([64, 48]);
      expect(
        drawnIn(file).filter(([x, y]) => !onUnit(frame, x, y)),
        unit
      ).to.deep.equal([]);
      // No colour of the owner's is in the picture: the set's shield carries it. The shield is 12 by 20, inside the
      //  picture with room for a stack's second one 4px up and left of it, and over none of the figure.
      expect(
        rows.flat().some((pixel) => is(pixel, light) || is(pixel, dark)),
        unit
      ).to.equal(false);
      expect(x, unit).to.be.within(4, 64 - 12);
      expect(y, unit).to.be.within(4, 48 - 20);
      [0, 4].forEach((back) =>
        expect(
          drawnIn(file).filter(
            ([px, py]) =>
              px >= x - back &&
              px < x - back + 12 &&
              py >= y - back &&
              py < y - back + 20
          ),
          `${unit}, the shield ${back}px up and left`
        ).to.deep.equal([])
      );
    });
  });
});

describe('ui-three-kingdoms: the buildings’ pictures in the city screen', (): void => {
  it('gives each building one, 18 by 12, to every pixel-art pack', (): void => {
    const sprites = listed(
      /packs: \['civ1-pixelart', 'hex-pixelart', 'iso-pixelart'\],\s*sprites: \{([^}]*)\}/
    );

    expect(Object.keys(sprites)).to.have.members(
      buildings.map((building) => `city-improvements/${building}`)
    );

    buildings.forEach((building) => {
      const file = `art/buildings/${building}.png`,
        rows = readSprite(path.join(root, file));

      expect(sprites[`city-improvements/${building}`], building).to.equal(file);
      expect([rows[0].length, rows.length], building).to.deep.equal([18, 12]);
      expect(drawnIn(path.join(root, file)).length, building).to.be.above(40);
    });
  });

  it('gives Civilization’s imported set each, 18 by 10 and a whole picture in that set’s colours, as that set’s own are', (): void => {
    const sprites = listed(/importedArt[^=]*=[^]*?\bciv1: \{([^}]*)\}/),
      colours = [
        '0,0,0',
        '76,76,76',
        '136,136,140',
        '232,232,232',
        '140,88,40',
        '200,152,96',
        '128,32,20',
        '48,76,176',
        '0,168,168',
        '12,224,232',
        '252,252,148',
        '44,120,0',
      ];

    buildings.forEach((building) => {
      const file = `art/civ1/${building}.png`,
        rows = readSprite(path.join(root, file));

      expect(sprites[`city-improvements/${building}`], building).to.equal(file);
      expect([rows[0].length, rows.length], building).to.deep.equal([18, 10]);
      expect(
        rows
          .flat()
          .filter(
            (pixel) =>
              pixel[3] !== 255 || !colours.includes(pixel.slice(0, 3).join(','))
          ),
        building
      ).to.deep.equal([]);
    });
  });

  it('gives Civilization II’s imported set each, 36 by 20 and a whole picture, as that set’s own are', (): void => {
    const sprites = listed(/importedArt[^=]*=[^]*?\bciv2: \{([^}]*)\}/);

    buildings.forEach((building) => {
      const file = `art/civ2/${building}.png`,
        rows = readSprite(path.join(root, file));

      expect(sprites[`city-improvements/${building}`], building).to.equal(file);
      expect([rows[0].length, rows.length], building).to.deep.equal([36, 20]);
      expect(drawnIn(path.join(root, file)).length, building).to.equal(36 * 20);
    });
  });
});

describe('ui-three-kingdoms: how the pictures are registered', (): void => {
  const packs = [...Object.keys(frames), 'civ1', 'civ2'];

  it('registers each lot of art under an id of its own', (): void => {
    const ids = [
      ...page.matchAll(/scope\.register\(\s*pluginArt,\s*([^,]+),/g),
    ].map(([, id]) => id.trim());

    // The buildings', each pixel-art pack's (one call, an id a pack), a depot's in each pack, and each imported set's.
    expect(ids).to.deep.equal([
      "'three-kingdoms-buildings'",
      '`three-kingdoms-${pack}`',
      '`three-kingdoms-depot-${pack}`',
      "'three-kingdoms-civ1'",
      "'three-kingdoms-civ2'",
    ]);
  });

  it('names only packs there are, wherever it names one', (): void => {
    const named = [...page.matchAll(/packs: \[([^\]]*)\]/g)].map(([, list]) =>
      list.trim()
    );

    expect(named).to.have.length(5);

    named
      // One registration is made for each pack of `art`, whose keys are checked above.
      .filter((list) => list !== 'pack')
      .forEach((list) =>
        expect(packs, list).to.include.members(
          [...list.matchAll(/'([^']*)'/g)].map(([, pack]) => pack)
        )
      );
    expect(
      named.filter((list) => !/^(pack|'[\w-]+'(, '[\w-]+')*)$/.test(list))
    ).to.deep.equal([]);
    expect(
      [...page.matchAll(/^  '?([\w-]+)'?: \{$/gm)].map(([, pack]) => pack)
    ).to.have.members(packs);
  });
});
