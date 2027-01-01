import { ask, order, show } from './windows';
import { nationName, say, tokenName } from './names';
import type { GiveOrder } from './officerWindows';
import type { ShownLine } from '@civ-clone/ui-client/lib/shownLines';
import type { Told } from './told';
import type Transport from '@civ-clone/ui-client/Transport';

type Report = Told['three-kingdoms:emperor'];

export const emperorLines = (
  { moveEvery, tokens }: Report,
  give: GiveOrder
): ShownLine[] => [
  { kind: 'text', text: say('emperor.intro') },
  ...(tokens.length === 0
    ? [{ kind: 'text' as const, text: say('emperor.nobody') }]
    : []),
  ...tokens.flatMap(
    ({ cities, city, holder, isOwn, movesIn, token, turns }): ShownLine[] => [
      ...(tokens.length > 1
        ? [{ kind: 'heading' as const, text: tokenName(token) }]
        : []),
      ...(holder === null || city === null
        ? [{ kind: 'text' as const, text: say('emperor.nobody') }]
        : [
            {
              kind: 'fact' as const,
              label: say('emperor.holder'),
              value: nationName(holder),
              tone: isOwn ? ('positive' as const) : null,
            },
            {
              kind: 'fact' as const,
              label: say('emperor.city'),
              value: city.name,
            },
            {
              kind: 'fact' as const,
              label: say('emperor.for'),
              value: say('emperor.turns', { count: turns }),
            },
          ]),
      ...(!isOwn || cities.length === 0
        ? []
        : give === null
        ? [{ kind: 'text' as const, text: say('not-now') }]
        : movesIn > 0
        ? [
            {
              kind: 'text' as const,
              text: say('emperor.moves-in', { count: movesIn }),
            },
          ]
        : [
            { kind: 'heading' as const, text: say('emperor.move') },
            {
              kind: 'text' as const,
              text: say('emperor.stays', { count: moveEvery }),
            },
            {
              kind: 'table' as const,
              label: say('emperor.move'),
              columns: [say('emperor.city')],
              rows: cities.map(({ id, name }) => ({
                cells: [name],
                open: () => give('MoveHeldToken', { city: id, token }),
              })),
            },
          ]),
    ]
  ),
];

/** The report on the Emperor: who has him, where, and where they could take him. */
export const openEmperor = async (transport: Transport): Promise<void> => {
  const report = await ask(transport, 'three-kingdoms:emperor');

  if (report === null) {
    return;
  }

  show(
    'threeKingdomsEmperor',
    {
      title: say('emperor.title'),
      lines: emperorLines(
        report,
        report.canOrder
          ? (name, data) => {
              order(transport, name, data);
              void openEmperor(transport);
            }
          : null
      ),
      place: report.tokens[0]?.city ?? null,
    },
    transport
  );
};
