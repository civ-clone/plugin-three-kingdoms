import { ask, close, isShown, order, show } from './windows';
import { nationName, say } from './names';
import type { GiveOrder } from './officerWindows';
import type { ReportedPower } from '@civ-clone/base-alliance';
import type { ShownLine } from '@civ-clone/ui-client/lib/shownLines';
import type { Told } from './told';
import type Transport from '@civ-clone/ui-client/Transport';

const LIST = 'threeKingdomsAlliances',
  POWER = 'threeKingdomsPower';

type Report = Told['three-kingdoms:alliances'];

const relationText = ({ relation }: ReportedPower): string =>
    say(`alliances.relation-${relation}`),
  toneOf = ({ relation }: ReportedPower): 'positive' | 'negative' | null =>
    relation === 'ally' ? 'positive' : relation === 'war' ? 'negative' : null,
  alliesText = ({ allies }: ReportedPower): string =>
    allies.length === 0
      ? say('alliances.no-allies')
      : allies.map(nationName).join(', '),
  // What there is to hear from them, or to know of them.
  newsText = ({ asked, betrayed, notes }: ReportedPower): string | null =>
    notes.length > 0
      ? say('alliances.waits')
      : asked
      ? say('alliances.asked')
      : betrayed
      ? say('alliances.betrayed')
      : null;

export const allianceListLines = (
  { powers }: Report,
  open: (civilization: string) => void
): ShownLine[] => {
  const hasNews = powers.some((power) => newsText(power) !== null);

  return [
    { kind: 'text', text: say('alliances.intro') },
    ...(powers.length === 0
      ? [{ kind: 'text' as const, text: say('alliances.none') }]
      : [
          {
            kind: 'table' as const,
            label: say('alliances.title'),
            columns: [
              'power',
              'relation',
              'allies',
              ...(hasNews ? ['news'] : []),
            ].map((key) => say(`alliances.${key}`)),
            rows: powers.map((power) => ({
              cells: [
                nationName(power.civilization),
                [{ text: relationText(power), tone: toneOf(power) }],
                alliesText(power),
                ...(hasNews ? [newsText(power)] : []),
              ],
              open: () => open(power.civilization),
            })),
          },
        ]),
  ];
};

export const powerLines = (
  power: ReportedPower,
  give: GiveOrder
): ShownLine[] => {
  const { asked, betrayed, canAsk, civilization, id, notes, relation } = power,
    them = nationName(civilization);

  return [
    {
      kind: 'fact',
      label: say('alliances.relation'),
      value: relationText(power),
      tone: toneOf(power),
    },
    {
      kind: 'fact',
      label: say('alliances.allies'),
      value: alliesText(power),
    },
    ...(betrayed
      ? [{ kind: 'text' as const, text: say('alliances.betrayed-them') }]
      : []),
    ...(give === null ? [{ kind: 'text' as const, text: say('not-now') }] : []),
    ...notes.flatMap(({ against, id: note, kind, turns }): ShownLine[] => [
      {
        kind: 'heading',
        text: say(`alliances.${kind}`, {
          against: against === null ? '' : nationName(against),
          them,
        }),
      },
      {
        kind: 'text',
        text: say(`alliances.${kind}-body`, {
          against: against === null ? '' : nationName(against),
          count: turns,
          them,
        }),
      },
      ...(give === null
        ? []
        : [true, false].map(
            (accept): ShownLine => ({
              kind: 'command',
              label: say(`alliances.${kind}-${accept ? 'accept' : 'refuse'}`, {
                against: against === null ? '' : nationName(against),
              }),
              run: () => give('AnswerAlliance', { id: note, accept }),
            })
          )),
    ]),
    ...(asked ? [{ kind: 'text' as const, text: say('alliances.asked') }] : []),
    ...(canAsk && notes.every(({ kind }) => kind !== 'offer')
      ? [
          {
            kind: 'text' as const,
            text: say(
              power.willing === null
                ? 'alliances.may-answer'
                : power.willing
                ? 'alliances.willing'
                : 'alliances.unwilling'
            ),
          },
          ...(give === null
            ? []
            : [
                {
                  kind: 'command' as const,
                  label: say('alliances.propose'),
                  disabled: power.willing === false,
                  run: () => give('ProposeAlliance', { to: id }),
                },
              ]),
        ]
      : []),
    ...(relation === 'ally' && give !== null
      ? [
          {
            kind: 'command' as const,
            label: say('alliances.leave'),
            confirm: {
              title: say('alliances.leave-title', { them }),
              body: say('alliances.leave-body'),
            },
            run: () => give('LeaveAlliance', { to: id }),
          },
        ]
      : []),
  ];
};

const showList = (report: Report, transport: Transport): void =>
  show(
    LIST,
    {
      title: say('alliances.title'),
      lines: allianceListLines(
        report,
        (civilization) => void openPower(civilization, transport)
      ),
    },
    transport
  );

const showPower = (
  civilization: string,
  { canOrder, powers }: Report,
  transport: Transport
): void => {
  const power = powers.find((power) => power.civilization === civilization);

  if (power === undefined) {
    close(POWER);

    return;
  }

  show(
    POWER,
    {
      title: nationName(civilization),
      lines: powerLines(
        power,
        canOrder
          ? (name, data) => {
              order(transport, name, data);
              void refresh(civilization, transport);
            }
          : null
      ),
    },
    transport
  );
};

const refresh = async (
  civilization: string,
  transport: Transport
): Promise<void> => {
  const report = await ask(transport, 'three-kingdoms:alliances');

  if (report === null) {
    return;
  }

  if (isShown(LIST)) {
    showList(report, transport);
  }

  showPower(civilization, report, transport);
};

/** The window about one power: how it stands with the player and the others, and what there is to ask or answer. */
export const openPower = async (
  civilization: string,
  transport: Transport
): Promise<void> => {
  const report = await ask(transport, 'three-kingdoms:alliances');

  if (report !== null) {
    showPower(civilization, report, transport);
  }
};

/** The Alliances report. */
export const openAlliances = async (transport: Transport): Promise<void> => {
  const report = await ask(transport, 'three-kingdoms:alliances');

  if (report !== null) {
    showList(report, transport);
  }
};
