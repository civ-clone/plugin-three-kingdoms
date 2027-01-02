import type {
  ReportedOfficer,
  ReportedPost,
  ReportedProspect,
} from '@civ-clone/base-officer';
import { OFFICERS } from '@civ-clone/three-kingdoms/officerRoster';
import { OFFICERS as RED_CLIFFS_OFFICERS } from '@civ-clone/three-kingdoms/redCliffs/officers';
import type { ReportedPower } from '@civ-clone/base-alliance';
import type { Told, ToldWhyCutOff } from '../told';
import { expect } from 'chai';
import i18next from 'i18next';
import { readFileSync } from 'fs';
import { resolve } from 'path';

type Windows = {
  officers: typeof import('../officerWindows');
  alliances: typeof import('../allianceWindows');
  emperor: typeof import('../emperorWindow');
  marks: typeof import('../showMechanics');
  hints: typeof import('../supplyHints');
};

// The renderer's packages aren't installed here. What the windows say needs only its words, which are looked up as it
//  does, and whether the map's icons are shown.
let iconsShown = true;

const load = (): Windows => {
  const loader = require('module') as {
      _load: (request: string, ...rest: unknown[]) => unknown;
    },
    own = loader._load;

  loader._load = (request, ...rest) =>
    request === '@civ-clone/ui-platform/lib/plainText'
      ? {
          __esModule: true,
          default: (key: string, values: object) =>
            i18next.t(key, {
              interpolation: { escapeValue: false },
              ...values,
            }),
        }
      : request === '@civ-clone/ui-client/lib/tileIcons'
      ? { tileIconsShown: () => iconsShown }
      : request.startsWith('@civ-clone/ui-')
      ? {}
      : own(request, ...rest);

  // Another test may have loaded these already, with other stand-ins: afresh, and as they were once this has its own.
  const cache = require.cache,
    folder = resolve(__dirname, '..'),
    others = Object.entries(cache).filter(
      ([file]) => resolve(file, '..') === folder
    );

  others.forEach(([file]): void => void delete cache[file]);

  try {
    return {
      officers: require('../officerWindows'),
      alliances: require('../allianceWindows'),
      emperor: require('../emperorWindow'),
      marks: require('../showMechanics'),
      hints: require('../supplyHints'),
    };
  } finally {
    loader._load = own;
    others.forEach(([file, loaded]): void => void (cache[file] = loaded));
  }
};

// Every word a window has, and each thing in it that can be pressed, by what it says.
const words = (lines: readonly any[]): string[] =>
    lines.flatMap((line) =>
      line.kind === 'table'
        ? [
            ...line.columns,
            ...line.rows.flatMap(({ cells }: any) =>
              cells.map((cell: any) =>
                Array.isArray(cell)
                  ? cell.map(({ text }) => text).join('')
                  : String(cell ?? '')
              )
            ),
          ]
        : [line.text, line.label, line.value]
            .filter((part) => part !== undefined)
            .map(String)
    ),
  commands = (lines: readonly any[]): any[] =>
    lines.filter(({ kind }) => kind === 'command'),
  rows = (lines: readonly any[]): any[] =>
    lines.filter(({ kind }) => kind === 'table').flatMap(({ rows }) => rows);

const city: ReportedPost = {
    id: 'City-1',
    kind: 'city',
    x: 1,
    y: 1,
    city: 'Ye',
    unit: null,
    units: 0,
  },
  army: ReportedPost = { ...city, id: 'Unit-1', kind: 'unit', unit: 'Lancer' },
  officer = (fields: Partial<ReportedOfficer> = {}): ReportedOfficer => ({
    officer: 'guo-jia',
    command: 3,
    governance: 5,
    guile: 10,
    loyalty: 85,
    lord: 'Wei',
    captor: null,
    post: city,
    ...fields,
  }),
  prospect = (fields: Partial<ReportedProspect> = {}): ReportedProspect => ({
    ...officer({ officer: 'zhang-he', lord: 'Hebei', post: null }),
    price: 185,
    chance: 0.4,
    canAsk: true,
    ...fields,
  }),
  officerReport = (
    fields: Partial<Told['three-kingdoms:officers']> = {}
  ): Told['three-kingdoms:officers'] => ({
    own: [],
    captives: [],
    others: [],
    canOrder: true,
    commandEach: 0.03,
    gold: 200,
    governanceEach: 0.03,
    ...fields,
  }),
  power = (fields: Partial<ReportedPower> = {}): ReportedPower => ({
    id: 'Player-2',
    civilization: 'Wu',
    relation: 'peace',
    allies: [],
    betrayed: false,
    canAsk: true,
    willing: true,
    asked: false,
    notes: [],
    ...fields,
  });

describe('ui-three-kingdoms: the windows for officers, allies and the Emperor', (): void => {
  let windows: Windows,
    given: [string, unknown][] = [];

  const give = (name: string, data: { [key: string]: unknown }): void =>
      void given.push([name, data]),
    nothing = (): void => undefined;

  before(async (): Promise<void> => {
    if (!i18next.isInitialized) {
      await i18next.init({ lng: 'en', defaultNS: 'default', resources: {} });
    }

    require('../translations/en');
    windows = load();
  });

  beforeEach((): void => {
    given = [];
    iconsShown = true;
  });

  it('has a name for every officer of the scenario and the chapter, and for nobody else', (): void => {
    const named = (i18next.getResourceBundle('en', 'default') as any)
      .ThreeKingdoms.officer;

    expect(Object.keys(named)).to.have.members([
      ...new Set(
        [...OFFICERS, ...RED_CLIFFS_OFFICERS].flatMap(([, people]) =>
          people.map(({ id }) => id)
        )
      ),
    ]);
  });

  it('has the words for every notice the worker part sends, each with a title and a body', (): void => {
    const worker = readFileSync(resolve(__dirname, '../mechanics.ts'), 'utf8'),
      // Each notice's key, and the other words it has for whom it concerns.
      sent = [...worker.matchAll(/notice\('([^']+)'/g)].map(([, key]) => key!),
      contexts = [
        ...worker.matchAll(/notice\('([^']+)', \{\s*context: '([^']+)'/g),
      ];

    expect(new Set(sent).size).to.equal(18);
    new Set(sent).forEach((key) =>
      ['title', 'body'].forEach((part) =>
        expect(
          i18next.exists(`ThreeKingdoms.${key}.${part}`, {
            ns: 'notification',
            count: 2,
          }),
          `${key}.${part}`
        ).to.equal(true)
      )
    );

    expect(contexts).to.have.length(6);
    [
      ...contexts.map(([, key, context]) => [key, context]),
      ['Emperor.taken', 'ours'],
      ['Emperor.taken', 'lost'],
    ].forEach(([key, context]) =>
      ['title', 'body'].forEach((part) =>
        expect(
          i18next.exists(`ThreeKingdoms.${key}.${part}_${context}`, {
            ns: 'notification',
          }),
          `${key}.${part}_${context}`
        ).to.equal(true)
      )
    );
  });

  it('has the words for everything the page part says', (): void => {
    [
      'officerWindows',
      'allianceWindows',
      'emperorWindow',
      'showMechanics',
      'supplyHints',
      'windHints',
    ].forEach((file) =>
      [
        ...readFileSync(resolve(__dirname, `../${file}.ts`), 'utf8').matchAll(
          /'((?:officers|alliances|emperor|supply)\.[a-z.-]+|not-now)'/g
        ),
      ].forEach(([, key]) =>
        expect(
          i18next.exists(`ThreeKingdoms.${key}`, { count: 2 }),
          `${key} in ${file}`
        ).to.equal(true)
      )
    );
  });

  it('says none of its own words that nothing has', (): void => {
    const said = [
      windows.officers.officerListLines(
        officerReport({
          own: [
            officer(),
            officer({ post: { ...army, units: 3 } }),
            officer({ post: { ...army, city: null, units: 1 } }),
            officer({ post: null }),
            officer({ post: null, captor: 'Shu' }),
          ],
          captives: [prospect({ captor: 'Wei' })],
          others: [prospect(), prospect({ lord: null })],
        }),
        nothing
      ),
      windows.officers.officerListLines(officerReport(), nothing),
      ...[officer(), officer({ post: null }), officer({ captor: 'Shu' })].map(
        (own) =>
          windows.officers.ownOfficerLines(own, officerReport(), [], give)
      ),
      windows.officers.prospectLines(
        prospect({ captor: 'Wei', canAsk: false }),
        officerReport(),
        give
      ),
      windows.alliances.allianceListLines({ canOrder: true, powers: [] }, give),
      ...(['offer', 'call'] as const).map((kind) =>
        windows.alliances.powerLines(
          power({
            relation: kind === 'call' ? 'ally' : 'peace',
            betrayed: true,
            notes: [{ id: 'note', kind, against: 'Hebei', turns: 2 }],
          }),
          give
        )
      ),
      ...(['ally', 'peace', 'war'] as const).map((relation) =>
        windows.alliances.powerLines(power({ relation, asked: true }), null)
      ),
      windows.emperor.emperorLines(
        { canOrder: true, moveEvery: 5, tokens: [] },
        give
      ),
    ].flatMap(words);

    expect(
      said.filter(
        (text) => text === '' || /ThreeKingdoms|\{\{|NaN|undefined/.test(text)
      )
    ).to.deep.equal([]);
  });

  it('sends an officer to another post in their city, or to none, and says how they get to another', (): void => {
    const lines = windows.officers.ownOfficerLines(
      officer(),
      officerReport(),
      [{ ...army, units: 2, inCharge: 'zhang-liao' }],
      give
    );

    expect(words(lines)).to.include.members([
      'Governor of Ye',
      'Zhang Liao',
      '3: units with them or beside them fight 9% stronger',
      '5: a city they govern makes 15% more',
    ]);
    expect(words(lines).join()).to.include('To send them to another city');

    rows(lines)[0].open();
    commands(lines)[0].run();
    expect(given).to.deep.equal([
      ['PostOfficer', { officer: 'guo-jia', post: 'Unit-1' }],
      ['PostOfficer', { officer: 'guo-jia', post: null }],
    ]);
  });

  it('gives no orders about one in the field, one who is held, or out of turn', (): void => {
    [
      windows.officers.ownOfficerLines(
        officer({ post: { ...army, city: null, units: 1 } }),
        officerReport(),
        [],
        give
      ),
      windows.officers.ownOfficerLines(
        officer({ captor: 'Shu' }),
        officerReport(),
        [],
        give
      ),
      windows.officers.ownOfficerLines(
        officer(),
        officerReport(),
        [{ ...army, units: 2, inCharge: null }],
        null
      ),
      windows.officers.prospectLines(prospect(), officerReport(), null),
      windows.alliances.powerLines(power(), null),
    ].forEach((lines) => {
      expect(commands(lines)).to.deep.equal([]);
      expect(rows(lines)).to.deep.equal([]);
    });
  });

  it('asks another’s officer to join for what was said, and a captive may be let go too', (): void => {
    const other = windows.officers.prospectLines(
        prospect(),
        officerReport(),
        give
      ),
      captive = windows.officers.prospectLines(
        prospect({ captor: 'Wei' }),
        officerReport(),
        give
      ),
      dear = windows.officers.prospectLines(
        prospect({ price: 300 }),
        officerReport(),
        give
      ),
      asked = windows.officers.prospectLines(
        prospect({ canAsk: false, price: 300 }),
        officerReport(),
        give
      );

    expect(words(other)).to.include('40%');
    expect(commands(other).map(({ disabled }) => disabled)).to.deep.equal([
      false,
    ]);
    commands(other)[0].run();
    expect(commands(captive)).to.have.length(2);
    expect(commands(captive)[1].confirm.title).to.equal('Let Zhang He go?');
    commands(captive)[1].run();
    expect(given).to.deep.equal([
      ['PersuadeOfficer', { officer: 'zhang-he', price: 185 }],
      ['ReleaseOfficer', { officer: 'zhang-he' }],
    ]);

    // One they can't pay for can't be asked, and isn't said to have been.
    expect(commands(dear)[0].disabled).to.equal(true);
    expect(words(dear).join()).to.not.include('again this turn');
    expect(commands(asked)[0].disabled).to.equal(true);
    expect(words(asked).join()).to.include('again this turn');
  });

  it('tells of the other powers, with a column for news only when there is some', (): void => {
    const columns = (powers: ReportedPower[]): number =>
      (
        windows.alliances.allianceListLines(
          { canOrder: true, powers },
          nothing
        )[1] as any
      ).columns.length;

    expect(columns([power()])).to.equal(3);
    expect(columns([power(), power({ asked: true })])).to.equal(4);
  });

  it('answers an offer or a call, and offers nothing to who has offered', (): void => {
    (['offer', 'call'] as const).forEach((kind) => {
      const lines = windows.alliances.powerLines(
        power({
          canAsk: kind === 'offer',
          notes: [{ id: 'note', kind, against: 'Hebei', turns: 1 }],
        }),
        give
      );

      expect(commands(lines), kind).to.have.length(2);
      given = [];
      commands(lines).forEach(({ run }) => run());
      expect(given).to.deep.equal([
        ['AnswerAlliance', { id: 'note', accept: true }],
        ['AnswerAlliance', { id: 'note', accept: false }],
      ]);
    });
  });

  it('asks only who would have an alliance, or a person, and ends one once it is confirmed', (): void => {
    [true, false, null].forEach((willing) =>
      expect(
        commands(windows.alliances.powerLines(power({ willing }), give)).map(
          ({ disabled }) => disabled
        ),
        String(willing)
      ).to.deep.equal([willing === false])
    );

    const [leave] = commands(
      windows.alliances.powerLines(
        power({ relation: 'ally', canAsk: false }),
        give
      )
    );

    expect(leave.confirm.title).to.equal('End our alliance with Wu?');
    leave.run();
    expect(given).to.deep.equal([['LeaveAlliance', { to: 'Player-2' }]]);
  });

  it('moves the Emperor to another of the player’s cities, and says for how long he must stay', (): void => {
    const token = {
        token: 'emperor',
        holder: 'Wei',
        isOwn: true,
        city: { id: 'City-1', name: 'Xuchang', x: 1, y: 1 },
        turns: 1,
        movesIn: 0,
        cities: [{ id: 'City-2', name: 'Luoyang', x: 2, y: 2 }],
      },
      lines = (fields = {}) =>
        windows.emperor.emperorLines(
          {
            canOrder: true,
            moveEvery: 5,
            tokens: [{ ...token, ...fields }] as any,
          },
          give
        );

    expect(words(lines())).to.include.members([
      '1 turn',
      'Luoyang',
      'Once moved, he can’t be moved again for 5 turns.',
    ]);
    rows(lines())[0].open();
    expect(given).to.deep.equal([
      ['MoveHeldToken', { city: 'City-2', token: 'emperor' }],
    ]);
    // Nobody can take him anywhere too soon, or who isn't theirs.
    expect(rows(lines({ movesIn: 2 }))).to.deep.equal([]);
    expect(words(lines({ movesIn: 2 }))).to.include(
      'He can be moved again in 2 turns.'
    );
    expect(rows(lines({ isOwn: false }))).to.deep.equal([]);
  });

  it('marks who is cut off, and says for how long and what it costs them', (): void => {
    const { cutOffMark, cutOffText } = windows.marks,
      unit = (cutOff?: object | null): any => ({ cutOff });

    expect(cutOffMark(unit())).to.equal(null);
    expect(cutOffMark(unit(null))).to.equal(null);
    expect(cutOffText(unit(null))).to.equal(null);
    expect(cutOffMark(unit({ turns: 1, weaker: 0 }))).to.not.equal(null);
    expect(cutOffText(unit({ turns: 1, weaker: 0 }))).to.equal(
      'Cut off for 1 turn'
    );
    expect(cutOffText(unit({ turns: 4, weaker: 0.1 }))).to.equal(
      'Cut off for 4 turns, −10%'
    );
  });

  it('says why an army is cut off, and what to do about it', (): void => {
    const { fixText, whyText } = windows.hints,
      told = (given: Partial<ToldWhyCutOff>): ToldWhyCutOff => ({
        reason: 'far',
        enemy: null,
        more: 0,
        unseen: false,
        nearest: null,
        depot: null,
        ...given,
      });
    const west = { tiles: 3, way: 'w' } as const,
      wei = { ...west, kind: 'army', civilization: 'Wei', city: '' } as const,
      said = (given: Partial<ToldWhyCutOff>): (string | null)[] => [
        whyText(told(given)),
        fixText(told(given)),
      ];

    expect(
      said({ reason: 'blocked', enemy: wei, nearest: west })
    ).to.deep.equal([
      'Wei’s army is in the way, 3 tiles west.',
      'Drive them off. Go back to supply, 3 tiles west.',
    ]);
    expect(
      said({
        reason: 'blocked',
        enemy: { ...wei, kind: 'city', city: 'Ye' },
        more: 2,
      })
    ).to.deep.equal([
      'Ye, which Wei holds, is in the way, 3 tiles west. So are 2 more.',
      'Take it.',
    ]);
    expect(
      said({
        reason: 'blocked',
        enemy: { ...wei, kind: 'depot' },
        unseen: true,
      })
    ).to.deep.equal([
      'Wei’s depot is in the way, 3 tiles west. So is an enemy we can’t see.',
      'Take it, or burn it.',
    ]);
    expect(said({ reason: 'blocked' })).to.deep.equal([
      'An enemy we can’t see is in the way.',
      'Look for them behind us.',
    ]);
    expect(
      said({ depot: { tiles: 1, way: 'ne' }, nearest: { tiles: 1, way: null } })
    ).to.deep.equal([
      'Too far from our cities and depots.',
      'Build a depot 1 tile north-east. Go back to supply, 1 tile away.',
    ]);
    // The same place said once.
    expect(said({ depot: west, nearest: { ...west } })[1]).to.equal(
      'Build a depot 3 tiles west.'
    );
    expect(said({ reason: 'fed' })[1]).to.equal(null);

    (['no-way', 'no-city', 'sea', 'fed'] as const).forEach((reason) =>
      expect(said({ reason }).join(' ')).to.not.include('supply.')
    );
  });

  it('marks where supply comes while the map’s icons are shown, by how much further it could go', (): void => {
    const { supplyMark } = windows.marks;

    expect(supplyMark({})).to.equal(null);
    expect(supplyMark({ supply: null })).to.equal(null);
    expect(
      new Set([0, 1, 2, 3, 4, 9].map((supply) => supplyMark({ supply })!.id))
        .size
    ).to.equal(3);

    iconsShown = false;
    expect(supplyMark({ supply: 4 })).to.equal(null);
  });
});
