import type {
  ReportedChoice,
  ReportedOfficer,
  ReportedPost,
  ReportedProspect,
} from '@civ-clone/base-officer';
import type {
  ShownCell,
  ShownLine,
  ShownTable,
} from '@civ-clone/ui-client/lib/shownLines';
import { ask, close, isShown, order, show } from './windows';
import { nationName, officerName, say, unitName } from './names';
import type { Told } from './told';
import type Transport from '@civ-clone/ui-client/Transport';

const LIST = 'threeKingdomsOfficers',
  OFFICER = 'threeKingdomsOfficer';

type Report = Told['three-kingdoms:officers'];

/** Where a post is, in words: `Governor of Ye`, `Lancers in Ye`. */
export const postText = ({ kind, city, unit, units }: ReportedPost): string =>
  kind === 'city'
    ? say('officers.governor-of', { city })
    : say(city === null ? 'officers.leads-afield' : 'officers.leads-in', {
        city,
        count: units,
        unit: unitName(unit ?? ''),
      });

const skills = ({
  command,
  governance,
  guile,
  loyalty,
}: ReportedOfficer): ShownCell[] => [command, governance, guile, loyalty];

const SKILLS = ['command', 'governance', 'guile', 'loyalty'];

const table = (
  label: string,
  last: string[],
  rows: ShownTable['rows']
): ShownTable => ({
  kind: 'table',
  label,
  columns: ['name', ...SKILLS, ...last].map((key) => say(`officers.${key}`)),
  rows,
});

/** What the report says: the player's own people, those they hold, and who else might come. */
export const officerListLines = (
  { own, captives, others }: Report,
  open: (officer: string) => void
): ShownLine[] => {
  const prospects = (label: string, people: ReportedProspect[]): ShownLine[] =>
    people.length === 0
      ? []
      : [
          { kind: 'heading', text: label },
          table(
            label,
            ['serves', 'price', 'chance'],
            people.map((prospect) => ({
              cells: [
                officerName(prospect.officer),
                ...skills(prospect),
                prospect.lord === null
                  ? say('officers.nobody')
                  : nationName(prospect.lord),
                prospect.price,
                say('officers.share', { share: prospect.chance }),
              ],
              open: () => open(prospect.officer),
            }))
          ),
        ];

  return [
    { kind: 'text', text: say('officers.intro') },
    ...(own.length === 0
      ? [{ kind: 'text' as const, text: say('officers.none') }]
      : [
          table(
            say('officers.title'),
            ['post'],
            own.map((officer) => ({
              cells: [
                officerName(officer.officer),
                ...skills(officer),
                officer.captor !== null
                  ? say('officers.held-by', {
                      captor: nationName(officer.captor),
                    })
                  : officer.post === null
                  ? [{ text: say('officers.no-post'), tone: 'negative' }]
                  : postText(officer.post),
              ],
              open: () => open(officer.officer),
            }))
          ),
        ]),
    ...prospects(say('officers.captives'), captives),
    ...prospects(say('officers.others'), others),
  ];
};

/** What a person can do about an officer, or null for nothing just now: each is an order's name and what goes with it. */
export type GiveOrder =
  | ((name: string, data: { [key: string]: unknown }) => void)
  | null;

const skillLines = (
  { command, governance, guile, loyalty }: ReportedOfficer,
  { commandEach, governanceEach }: Report
): ShownLine[] => [
  {
    kind: 'meter',
    label: say('officers.loyalty'),
    value: String(loyalty),
    amount: loyalty,
    most: 100,
    tone: loyalty < 50 ? 'negative' : null,
  },
  {
    kind: 'fact',
    label: say('officers.command'),
    value: say('officers.command-does', {
      value: command,
      share: command * commandEach,
    }),
  },
  {
    kind: 'fact',
    label: say('officers.governance'),
    value: say('officers.governance-does', {
      value: governance,
      share: governance * governanceEach,
    }),
  },
  {
    kind: 'fact',
    label: say('officers.guile'),
    value: say('officers.guile-does', { value: guile }),
  },
];

const notNow = (give: GiveOrder): ShownLine[] =>
  give === null ? [{ kind: 'text', text: say('not-now') }] : [];

/** One of the player's own. */
// Several units of one kind in one place, with nobody in charge, are one choice: nothing tells them apart.
const distinct = (posts: ReportedChoice[]): ReportedChoice[] => {
  const shown = new Set<string>();

  return posts.filter((choice): boolean => {
    const text = JSON.stringify([postText(choice), choice.inCharge]);

    return shown.has(text) ? false : Boolean(shown.add(text));
  });
};

export const ownOfficerLines = (
  officer: ReportedOfficer,
  report: Report,
  posts: ReportedChoice[],
  give: GiveOrder
): ShownLine[] => {
  const { captor, officer: id, post } = officer;

  return [
    {
      kind: 'fact',
      label: say('officers.post'),
      value:
        captor !== null
          ? say('officers.held-by', { captor: nationName(captor) })
          : post === null
          ? say('officers.no-post')
          : postText(post),
      tone: captor !== null || post === null ? 'negative' : null,
    },
    ...skillLines(officer, report),
    ...(captor !== null
      ? [{ kind: 'text' as const, text: say('officers.held') }]
      : [
          ...(post === null
            ? [{ kind: 'text' as const, text: say('officers.idle') }]
            : []),
          ...notNow(give),
          ...(posts.length === 0
            ? [
                {
                  kind: 'text' as const,
                  text: say(
                    post === null
                      ? 'officers.nowhere-yet'
                      : post.city === null
                      ? 'officers.nowhere-afield'
                      : 'officers.nowhere'
                  ),
                },
              ]
            : give === null
            ? []
            : [
                { kind: 'heading' as const, text: say('officers.send-to') },
                {
                  kind: 'table' as const,
                  label: say('officers.send-to'),
                  columns: [say('officers.post'), say('officers.in-charge')],
                  rows: distinct(posts).map((choice) => ({
                    cells: [
                      postText(choice),
                      choice.inCharge === null
                        ? null
                        : officerName(choice.inCharge),
                    ],
                    open: () =>
                      give('PostOfficer', { officer: id, post: choice.id }),
                  })),
                },
              ]),
          // In the field there is nowhere for them to go.
          ...(post === null || post.city === null || give === null
            ? []
            : [
                { kind: 'text' as const, text: say('officers.elsewhere') },
                {
                  kind: 'command' as const,
                  label: say('officers.call-back'),
                  run: () => give('PostOfficer', { officer: id, post: null }),
                },
              ]),
        ]),
  ];
};

/** Somebody the player could win over, whether or not they hold them. */
export const prospectLines = (
  prospect: ReportedProspect,
  report: Report,
  give: GiveOrder
): ShownLine[] => {
  const { canAsk, captor, chance, lord, officer: id, price } = prospect,
    dear = price > report.gold;

  return [
    {
      kind: 'fact',
      label: say('officers.serves'),
      value: lord === null ? say('officers.nobody') : nationName(lord),
    },
    ...skillLines(prospect, report),
    {
      kind: 'fact',
      label: say('officers.price'),
      value: say('officers.price-of', { gold: report.gold, price }),
      tone: dear ? 'negative' : null,
    },
    {
      kind: 'fact',
      label: say('officers.chance'),
      value: say('officers.share', { share: chance }),
    },
    {
      kind: 'text',
      text: say(
        captor === null ? 'officers.asking' : 'officers.asking-captive'
      ),
    },
    ...notNow(give),
    ...(give === null
      ? []
      : [
          ...(canAsk
            ? []
            : [{ kind: 'text' as const, text: say('officers.asked') }]),
          {
            kind: 'command' as const,
            label: say('officers.ask', { price }),
            disabled: !canAsk || dear,
            run: () => give('PersuadeOfficer', { officer: id, price }),
          },
          ...(captor === null
            ? []
            : [
                {
                  kind: 'command' as const,
                  label: say('officers.release'),
                  confirm: {
                    title: say('officers.release-title', {
                      officer: officerName(id),
                    }),
                    body: say(
                      lord === null
                        ? 'officers.release-body-lordless'
                        : 'officers.release-body'
                    ),
                  },
                  run: () => give('ReleaseOfficer', { officer: id }),
                },
              ]),
        ]),
  ];
};

const showList = (report: Report, transport: Transport): void =>
  show(
    LIST,
    {
      title: say('officers.title'),
      lines: officerListLines(
        report,
        (officer) => void openOfficer(officer, transport)
      ),
    },
    transport
  );

// Shows `id`'s window from `report`, or none once they're nobody the player is told of.
const showOfficer = async (
  id: string,
  report: Report,
  transport: Transport
): Promise<void> => {
  const isIt = ({ officer }: ReportedOfficer): boolean => officer === id,
    own = report.own.find(isIt),
    prospect = [...report.captives, ...report.others].find(isIt),
    give: GiveOrder = report.canOrder
      ? (name, data) => {
          order(transport, name, data);
          void refresh(id, transport);
        }
      : null;

  if (own === undefined && prospect === undefined) {
    close(OFFICER);

    return;
  }

  const posts =
    own === undefined
      ? []
      : await ask(transport, 'three-kingdoms:posts', { officer: id });

  if (posts !== null) {
    show(
      OFFICER,
      {
        title: officerName(id),
        lines:
          own === undefined
            ? prospectLines(prospect!, report, give)
            : ownOfficerLines(own, report, posts, give),
        place: own?.post ?? null,
      },
      transport
    );
  }
};

// After an order: the list first, where it's open, so that whoever the order was about stays in front.
const refresh = async (id: string, transport: Transport): Promise<void> => {
  const report = await ask(transport, 'three-kingdoms:officers');

  if (report === null) {
    return;
  }

  if (isShown(LIST)) {
    showList(report, transport);
  }

  await showOfficer(id, report, transport);
};

export const openOfficer = async (
  id: string,
  transport: Transport
): Promise<void> => {
  const report = await ask(transport, 'three-kingdoms:officers');

  if (report !== null) {
    await showOfficer(id, report, transport);
  }
};

/** The Officers report. */
export const openOfficers = async (transport: Transport): Promise<void> => {
  const report = await ask(transport, 'three-kingdoms:officers');

  if (report !== null) {
    showList(report, transport);
  }
};
