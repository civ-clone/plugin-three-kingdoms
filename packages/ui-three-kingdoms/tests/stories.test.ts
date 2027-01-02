import { CHAPTERS, CAMPAIGN } from './lib/campaign';
import { ID } from '@civ-clone/three-kingdoms/redCliffs/scenario';
import { OBJECTIVES } from '@civ-clone/three-kingdoms/redCliffs/story';
import { STORYLINES } from '@civ-clone/three-kingdoms/objectives';
import { existsSync, readFileSync } from 'fs';
import { expect } from 'chai';

// The page's bundler gives a `.jpg` as an address; here it's the file's own path.
require.extensions['.jpg'] = (module, file): void => {
  module.exports = { __esModule: true, default: file };
};

const { storyStyles } = require('../stories') as typeof import('../stories'),
  { default: campaignStyles } =
    require('../campaigns') as typeof import('../campaigns');

// Everyone with steps of their own: the scenario's four powers, and the chapter's Liu Bei.
const TOLD = [...STORYLINES, { group: ID, steps: OBJECTIVES }];

// WCAG's contrast between two colours, `#rrggbb` each.
const luminance = (colour: string): number =>
    [1, 3, 5]
      .map((at) => parseInt(colour.slice(at, at + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, index) => sum + c * [0.2126, 0.7152, 0.0722][index]!, 0),
  contrast = (a: string, b: string): number => {
    const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);

    return (high! + 0.05) / (low! + 0.05);
  };

// A JPEG's width and height, from its frame header.
const sizeOf = (file: string): [number, number] => {
  const data = readFileSync(file);

  for (let at = 2; at < data.length; ) {
    const marker = data[at + 1]!;

    if (marker >= 0xc0 && marker <= 0xc3) {
      return [data.readUInt16BE(at + 7), data.readUInt16BE(at + 5)];
    }

    at += 2 + data.readUInt16BE(at + 2);
  }

  throw new Error(`${file} has no frame`);
};

describe('ui-three-kingdoms: how the storylines are told', (): void => {
  it('has a style for each power’s steps and no others, each with a seal of its own', (): void => {
    expect(Object.keys(storyStyles)).to.have.members(
      TOLD.map(({ group }) => group)
    );
    TOLD.forEach(({ group }) =>
      expect(storyStyles[group]!.topics).to.deep.equal([`objective/${group}-`])
    );
    expect(
      new Set(Object.values(storyStyles).map(({ seal }) => seal!.text)).size
    ).to.equal(5);
  });

  it('has a picture of its own for every step, 1280 by 512, and none for anything else', (): void => {
    const files = TOLD.flatMap(({ group, steps }) => {
      const pictures = storyStyles[group]!.pictures!;

      expect(Object.keys(pictures)).to.have.members(
        steps.map(({ id }) => `objective/${id}`)
      );

      return Object.values(pictures).map(({ src }) => src);
    });

    files.push(
      ...campaignStyles.flatMap(({ pictures }) =>
        Object.values(pictures!).map(({ src }) => src)
      )
    );

    expect(new Set(files).size).to.equal(20 + 4 + 4);
    files.forEach((file) => {
      expect(existsSync(file), file).to.equal(true);
      expect(sizeOf(file), file).to.deep.equal([1280, 512]);
      // Fetched as its story opens, so none may be a long wait.
      expect(readFileSync(file).length, file).to.be.below(180_000);
    });
  });

  it('has a picture for the campaign, and for each chapter before it is played, when it is won and when it is lost', (): void => {
    expect(
      campaignStyles.flatMap(({ pictures }) => Object.keys(pictures!))
    ).to.have.members([
      `campaign/${CAMPAIGN}`,
      ...CHAPTERS.flatMap(({ id }) =>
        ['briefing', 'won', 'lost'].map(
          (when) => `campaign/${CAMPAIGN}/${id}/${when}`
        )
      ),
    ]);
  });

  it('is written in colours that can be read, the seal and a button’s white words on its red too', (): void => {
    [...Object.values(storyStyles), ...campaignStyles].forEach(
      ({ colours }) => {
        const { paper, ink, accent } = colours!;

        expect(contrast(ink, paper)).to.be.above(7);
        expect(contrast(accent, paper)).to.be.above(4.5);
        expect(contrast('#ffffff', accent)).to.be.above(4.5);
      }
    );
  });

  it('is registered by the page, each style as it is here', (): void => {
    // The renderer's packages aren't installed here, so each registry the page reaches for is only a name, and each
    //  function it calls as it starts does nothing.
    const loader = require('module') as {
        _load: (request: string, ...rest: unknown[]) => unknown;
      },
      load = loader._load,
      registered: [unknown, string, unknown][] = [];

    require.extensions['.png'] = (module, file): void => {
      module.exports = { __esModule: true, default: file };
    };
    loader._load = (request, ...rest) =>
      request.startsWith('@civ-clone/ui-')
        ? new Proxy(
            {},
            {
              get: (_, name) =>
                [
                  'registerReport',
                  'registerPlayerAction',
                  'improvementIcon',
                ].includes(String(name))
                  ? (): void => undefined
                  : `${request} ${String(name)}`,
            }
          )
        : load(request, ...rest);

    try {
      (require('../page') as { default: (scope: unknown) => void }).default({
        register: (...entry: [unknown, string, unknown]) =>
          void registered.push(entry),
      });
    } finally {
      loader._load = load;
    }

    expect(
      registered.filter(
        ([registry]) =>
          registry === '@civ-clone/ui-client/lib/stories storyStyles'
      )
    ).to.deep.equal(
      Object.entries(storyStyles).map(([group, style]) => [
        '@civ-clone/ui-client/lib/stories storyStyles',
        group,
        style,
      ])
    );
  });
});
