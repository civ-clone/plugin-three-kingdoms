import type { Fire } from '@civ-clone/base-fire-attack';
import type Unit from '@civ-clone/core-unit/Unit';
import { BROUGHT } from '@civ-clone/three-kingdoms/redCliffs/people';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { expect } from 'chai';
import i18next from 'i18next';
import { scenario } from '@civ-clone/three-kingdoms/redCliffs/scenario';
import { windOn } from '@civ-clone/three-kingdoms/redCliffs/wind';

type Told = { key: string; data: { [value: string]: unknown } };

// The renderer's packages aren't installed here: a notice is what it was made with, and the page's words are looked up.
const load = <T>(file: string): T => {
  const loader = require('module') as {
      _load: (request: string, ...rest: unknown[]) => unknown;
    },
    own = loader._load;

  loader._load = (request, ...rest) =>
    request === '@civ-clone/ui-protocol/Notification'
      ? {
          __esModule: true,
          default: function (this: object, key: string, data: object): void {
            Object.assign(this, { key, data });
          },
        }
      : request === '@civ-clone/ui-platform/lib/plainText'
      ? {
          __esModule: true,
          default: (key: string, values: object) => i18next.t(key, values),
        }
      : own(request, ...rest);

  // Another test may have loaded it with stand-ins of its own.
  [file, '../names'].forEach(
    (one) => delete require.cache[require.resolve(one)]
  );

  try {
    return require(file) as T;
  } finally {
    loader._load = own;
  }
};

describe('ui-three-kingdoms: what is told of Red Cliffs', (): void => {
  let worker: typeof import('../redCliffs'),
    hints: typeof import('../windHints');

  const said = (notice: unknown): string | null => {
    if (notice === null) {
      return null;
    }

    const { key, data } = notice as Told;

    ['title', 'body'].forEach((part) =>
      expect(
        i18next.exists(`${key}.${part}`, { ...data, ns: 'notification' }),
        `${key}.${part}`
      ).to.equal(true)
    );

    return key.replace('ThreeKingdoms.RedCliffs.', '');
  };

  const handler = (event: string, args: unknown[], ours = true): unknown =>
    worker.redCliffsNotifications.find(([name]) => name === event)![1](
      { view: { owns: () => ours } } as any,
      ...args
    );

  before(async (): Promise<void> => {
    if (!i18next.isInitialized) {
      await i18next.init({ lng: 'en', defaultNS: 'default', resources: {} });
    }

    require('../translations/en');
    worker = load('../redCliffs');
    hints = load('../windHints');
  });

  after((): void => {
    // Whichever test is next sets i18next up afresh.
    delete require.cache[require.resolve('../translations/en')];
  });

  it('warns of each south-east wind before it comes, and says when it has come and gone', (): void => {
    const told = Array.from({ length: 74 }, (_, index): [number, string] => [
      index + 1,
      said(worker.windNotice(index + 1))!,
    ]).filter(([, key]) => key !== null);

    // The second and the third follow so soon that they are warned of as the one before goes.
    expect(told.map(([, key]) => key)).to.deep.equal([
      'wind-soon',
      ...Array.from({ length: 3 }, () => [
        'wind-south-east',
        'wind-north-west',
      ]).flat(),
    ]);
    [24, 32].forEach((turn) =>
      expect((worker.windNotice(turn) as unknown as Told).data).to.deep.equal({
        context: 'for',
        count: 4,
      })
    );
    expect((worker.windNotice(40) as unknown as Told).data).to.deep.equal({});
    told.forEach(([turn, key]): void => {
      if (key !== 'wind-soon') {
        expect(windOn(turn), key).to.equal(
          key === 'wind-south-east' ? 'nw' : 'se'
        );
        expect(windOn(turn - 1), key).to.not.equal(windOn(turn));
      } else {
        expect(windOn(turn + worker.WARNED)).to.equal('nw');
        expect(windOn(turn + worker.WARNED - 1)).to.equal('se');
      }
    });
  });

  it('says nothing of the chapter’s arrivals or its wind in any other game', (): void => {
    expect(handler('scenario:arrived', [{}, 'fleet', []])).to.equal(null);
    expect(handler('player:turn-start', [{}])).to.equal(null);
    expect(defaultGame.additionalData.entries().length).to.be.above(0);
  });

  it('has words for everything that comes, and for every other thing that happens', (): void => {
    worker.ARRIVALS.forEach((id) =>
      ['title', 'body'].forEach((part) =>
        expect(
          i18next.exists(`ThreeKingdoms.RedCliffs.${id}.${part}`, {
            ns: 'notification',
          }),
          `${id}.${part}`
        ).to.equal(true)
      )
    );
    expect(worker.ARRIVALS).to.have.members([
      ...scenario.arrivals!.map(({ id }) => id),
      'fire-boats',
    ]);
    [1, 3].forEach((count) =>
      expect(
        i18next.t('ThreeKingdoms.RedCliffs.fire-boats.body', {
          ns: 'notification',
          context: 'wind',
          count,
        })
      ).to.include(count === 1 ? 'this turn only' : `for ${count} turns`)
    );
    expect(said(handler('red-cliffs:army-crossed', []))).to.equal(
      'army-crossed'
    );
    const settled = handler('red-cliffs:people-safe', [
        {},
        { name: () => 'Xiakou' },
        true,
      ]) as Told,
      full = handler('red-cliffs:people-safe', [
        {},
        { name: () => 'Xiakou' },
        false,
      ]) as Told;

    expect([said(settled), said(full)]).to.deep.equal([
      'people-safe',
      'people-safe',
    ]);
    expect(
      [settled, full].map(({ key, data }) =>
        i18next.t(`${key}.body`, { ...data, ns: 'notification' })
      )
    ).to.satisfy(
      ([stay, go]: string[]) =>
        stay!.includes('settle') && go!.includes(`${BROUGHT} gold`)
    );
    expect(
      handler('red-cliffs:people-safe', [{}, { name: () => 'Xiakou' }], false)
    ).to.equal(null);
  });

  it('tells whoever lit a fire what it did, and whether any of it was ours', (): void => {
    const ship = (own: boolean) => ({ player: () => own }),
      told = (...units: object[]): Told =>
        worker.redCliffsNotifications.find(
          ([event]) => event === 'fire:out'
        )![1](
          { view: { owns: (player: unknown) => player === true } } as any,
          true,
          units,
          units
        ) as unknown as Told;

    expect(said(told())).to.equal('fire-out');
    expect(said(told(ship(false)))).to.equal('fire-burnt');
    expect(told(ship(false), ship(false)).data).to.deep.equal({
      count: 2,
      tiles: 2,
    });
    expect(told(ship(false), ship(true)).data.context).to.equal('ours');
    [1, 2].forEach((count) =>
      [undefined, 'ours'].forEach((context) =>
        expect(
          i18next.t('ThreeKingdoms.RedCliffs.fire-burnt.body', {
            ns: 'notification',
            context,
            count,
          })
        ).to.include(context === 'ours' ? 'ours' : count === 1 ? 'a ship' : '2')
      )
    );
  });

  it('says on a boat’s card where the wind is from, when it turns, and what would burn', (): void => {
    const fire = (reaches: number): Fire =>
        ({
          wind: windOn,
          targets: () => Array.from({ length: reaches }),
        } as unknown as Fire),
      card = (turn: number, reaches = 0): string[] => {
        const wind = worker.windFor(fire(reaches), {} as Unit, turn);

        return [hints.windText(wind), hints.fireText(wind)];
      };

    expect(card(15)).to.deep.equal([
      'From the north-west. It turns in 5 turns',
      'No enemy ships downwind',
    ]);
    expect(card(19)[0]).to.equal('From the north-west. It turns next turn');
    expect(card(20, 2)).to.deep.equal([
      'From the south-east, for 4 turns with this one',
      'It reaches ships on 2 tiles, and spreads from there',
    ]);
    expect(card(23, 1)).to.deep.equal([
      'From the south-east, this turn only',
      'It reaches ships on 1 tile',
    ]);
    expect(card(60)[0]).to.equal('From the north-west');
  });
});
