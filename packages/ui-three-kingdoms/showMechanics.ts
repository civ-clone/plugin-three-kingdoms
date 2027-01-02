import {
  MarkedUnit,
  UnitMarkLook,
  unitMarks,
} from '@civ-clone/ui-client/lib/unitMarks';
import { leaderMark, ledText } from '@civ-clone/ui-client/lib/battleStanding';
import { fireText, windText } from './windHints';
import { officerName, nationName, say, tokenName } from './names';
import { openAlliances, openPower } from './allianceWindows';
import { openOfficers } from './officerWindows';
import type { ToldCity, ToldTile, ToldUnit } from './told';
import type { AllianceNote } from '@civ-clone/base-alliance';
import type { GameScope } from '@civ-clone/ui-platform/lib/registry';
import type { TileMarkLook } from '@civ-clone/ui-client/lib/tileMarkLook';
import type { City } from '@civ-clone/ui-protocol/types';
import type Transport from '@civ-clone/ui-client/Transport';
import cityPlateBadges from '@civ-clone/ui-client/lib/cityPlateBadges';
import citySections from '@civ-clone/ui-client/lib/citySections';
import {
  improvementIcon,
  unitActionIcons,
} from '@civ-clone/ui-assets/lib/unitActionIcon';
import { improvementLooks } from '@civ-clone/ui-map/lib/improvementLooks';
import noticeLinks from '@civ-clone/ui-client/lib/noticeLinks';
import { fixText, whyText } from './supplyHints';
import { openEmperor } from './emperorWindow';
import { playerActions } from '@civ-clone/ui-client/lib/playerActions';
import { registerPlayerAction } from '@civ-clone/ui-client/lib/playerActionBehaviours';
import { registerReport } from '@civ-clone/ui-client/lib/reports';
import { squareTooltipRows } from '@civ-clone/ui-client/lib/squareTooltipRows';
import { tileIconsShown } from '@civ-clone/ui-client/lib/tileIcons';
import { tileMarks } from '@civ-clone/ui-client/lib/tileMarks';
import { unitActionKeys } from '@civ-clone/ui-client/lib/unitActionKeys';
import { unitDetailRows } from '@civ-clone/ui-client/lib/unitDetailRows';
import { unitStateTexts } from '@civ-clone/ui-client/lib/unitLabel';

const cutOffOf = (unit: unknown): ToldUnit['cutOff'] =>
  (unit as ToldUnit).cutOff ?? null;

// A sack with nothing in it, slashed across, on the dark badge a commander's banner has.
const cutOffLook: UnitMarkLook = {
  text: '∅',
  flag: 'three-kingdoms-cut-off',
  draw: (context, { x, y, size }): void => {
    context.save();
    context.translate(x, y);
    context.scale(size, size);
    context.fillStyle = '#1d1a16';
    context.fillRect(0, 0, 1, 1);
    context.fillStyle = '#d9b56a';
    context.beginPath();
    context.moveTo(0.38, 0.3);
    context.lineTo(0.26, 0.12);
    context.lineTo(0.74, 0.12);
    context.lineTo(0.62, 0.3);
    context.quadraticCurveTo(0.98, 0.62, 0.78, 0.9);
    context.lineTo(0.22, 0.9);
    context.quadraticCurveTo(0.02, 0.62, 0.38, 0.3);
    context.fill();
    context.strokeStyle = '#ff5a4d';
    context.lineWidth = 0.14;
    context.beginPath();
    context.moveTo(0.1, 0.94);
    context.lineTo(0.9, 0.06);
    context.stroke();
    context.restore();
  },
};

/** An army cut off from its supplies has an empty sack. */
export const cutOffMark = (unit: MarkedUnit): UnitMarkLook | null =>
  cutOffOf(unit) ? cutOffLook : null;

/** `Cut off for 3 turns, −10%`. */
export const cutOffText = (unit: unknown): string | null => {
  const cutOff = cutOffOf(unit);

  return cutOff
    ? say(cutOff.weaker > 0 ? 'supply.weaker' : 'supply.cut-off', {
        count: cutOff.turns,
        weaker: cutOff.weaker,
      })
    : null;
};

// Where supply comes, as a grain on the tile: the further it could still go from there, the larger and the greener.
const supplyLooks: TileMarkLook[] = (
  [
    [0.14, '#ff8a3d'],
    [0.19, '#f2c14e'],
    [0.24, '#8fe36b'],
  ] as const
).map(([radius, colour], strength) => ({
  id: `three-kingdoms-supply-${strength}-2`,
  draw: (context): void => {
    context.beginPath();
    context.arc(0.5, 0.5, radius + 0.08, 0, Math.PI * 2);
    context.fillStyle = '#1d1a16';
    context.fill();
    context.beginPath();
    context.arc(0.5, 0.5, radius, 0, Math.PI * 2);
    context.fillStyle = colour;
    context.fill();
  },
}));

/** A tile's supply, while the player has the map's icons shown. */
export const supplyMark = (tile: unknown): TileMarkLook | null => {
  const { supply } = tile as ToldTile;

  return !tileIconsShown() || typeof supply !== 'number'
    ? null
    : supplyLooks[supply < 2 ? 0 : supply < 4 ? 1 : 2]!;
};

const tokensIn = (city: unknown): string[] => (city as ToldCity).tokens ?? [];

/** The note an action asks the player to answer, as it's sent with it. */
type SentNote = {
  kind: ReturnType<AllianceNote['kind']>;
  fromCivilization: string;
  againstCivilization: string | null;
};

// Where each group of the scenario's notices leads, by the start of its key.
const leads: [string, (data: any, transport: Transport) => unknown][] = [
  ['Officers', (_, transport) => openOfficers(transport)],
  [
    'Alliances',
    (data, transport) =>
      data.context === 'others'
        ? openAlliances(transport)
        : openPower(data.civilization, transport),
  ],
  ['Emperor', (_, transport) => openEmperor(transport)],
];

/**
 * What the page shows of the scenario's officers, alliances, supply lines and Emperor:
 *  - a report for each but supply, in the Game menu, where every order about them is given;
 *  - an ally's call or a power's offer in the end-turn queue, for the player to answer or to leave;
 *  - a banner on a commander and a paler one on the army beside them, as a campaign's leaders have, and an empty sack
 *    on an army that is cut off, each said on the unit's card too, with why it is and what to do about it;
 *  - where the player's supply comes, on the map while its icons are shown (`v`), and in a tile's tooltip;
 *  - a city's governor in the city screen, and a badge on the plate of the city the Emperor is in;
 *  - the wind, on a Fire Boat's card, with what the fire would reach, and the order that lights it;
 *  - a depot's order, its picture and its shape.
 */
export const showMechanics = (scope: GameScope): void => {
  (
    [
      ['threeKingdomsOfficers', 'officers', openOfficers],
      ['threeKingdomsAlliances', 'alliances', openAlliances],
      ['threeKingdomsEmperor', 'emperor', openEmperor],
    ] as const
  ).forEach(([id, name, open]) =>
    registerReport(scope, id, {
      label: `ThreeKingdoms.${name}.title`,
      group: 'reports',
      // It opens once the worker has answered, and closes itself with the game and the view.
      open: ({ transport }) => {
        void open(transport);

        return null;
      },
    })
  );

  // Each is given from a window, so there is nothing for the panels to list.
  [
    'PostOfficer',
    'PersuadeOfficer',
    'ReleaseOfficer',
    'ProposeAlliance',
    'LeaveAlliance',
    'MoveHeldToken',
  ].forEach((name) =>
    scope.register(playerActions, name, { panel: 'elsewhere' })
  );
  registerPlayerAction(scope, 'AnswerAlliance', {
    panel: 'primary',
    priority: 7,
    queue: 66,
    leavesQueueOnceOpened: true,
    holdsAutoEndTurn: true,
    title: ({ value }) => {
      const { againstCivilization, fromCivilization, kind } =
        value as unknown as SentNote;

      return say(`alliances.${kind}`, {
        against: againstCivilization ? nationName(againstCivilization) : '',
        them: nationName(fromCivilization),
      });
    },
    activate: ({ value }, { transport }) =>
      void openPower(
        (value as unknown as SentNote).fromCivilization,
        transport
      ),
  });

  leads.forEach(([group, open]) =>
    scope.register(
      noticeLinks,
      `three-kingdoms-${group}`,
      ({ key, data }, { transport }) =>
        key.startsWith(`ThreeKingdoms.${group}.`)
          ? {
              label: say(`notice.${group}`),
              does: (): void => void open(data ?? {}, transport),
            }
          : null
    )
  );

  scope.register(unitMarks, 'three-kingdoms-commander', {
    order: 5,
    reads: ['leads', 'led'],
    mark: leaderMark,
  });
  scope.register(unitMarks, 'three-kingdoms-cut-off', {
    order: 6,
    reads: ['cutOff'],
    mark: cutOffMark,
  });
  scope.register(unitStateTexts, 'three-kingdoms-commander', ledText);
  scope.register(unitStateTexts, 'three-kingdoms-cut-off', cutOffText);
  scope.register(unitDetailRows, 'three-kingdoms-commander', {
    order: 40,
    row: (unit) => {
      const { commander } = unit as ToldUnit;

      return commander
        ? { label: say('officers.commander'), value: officerName(commander) }
        : null;
    },
  });

  // Why an army is cut off, and what to do about it, under how long it has been.
  (
    [
      ['why', 41, whyText],
      ['fix', 42, fixText],
    ] as const
  ).forEach(([name, order, text]) =>
    scope.register(unitDetailRows, `three-kingdoms-cut-off-${name}`, {
      order,
      row: (unit) => {
        const cutOff = cutOffOf(unit),
          value = cutOff ? text(cutOff.why) : null;

        return value === null
          ? null
          : { label: say(`supply.${name}-label`), value };
      },
    })
  );

  // The wind, and what a boat would do if it were lit where it is, in the chapter that has them.
  (
    [
      ['wind', 43, windText],
      ['fire', 44, fireText],
    ] as const
  ).forEach(([name, order, text]) =>
    scope.register(unitDetailRows, `three-kingdoms-${name}`, {
      order,
      row: (unit) => {
        const { wind } = unit as ToldUnit;

        return wind
          ? { label: say(`wind.${name}-label`), value: text(wind) }
          : null;
      },
    })
  );
  scope.register(unitActionKeys, 'LightFire', { key: 'L' });

  scope.register(tileMarks, 'three-kingdoms-supply', {
    order: 90,
    mark: supplyMark,
  });
  scope.register(squareTooltipRows, 'three-kingdoms-supply', {
    order: 60,
    rows: (tile) => {
      const { supply } = tile as ToldTile;

      return supply === undefined || tile.terrain._ === 'Ocean'
        ? []
        : [
            [
              say('supply.title'),
              say(supply === null ? 'supply.beyond' : 'supply.reaches'),
            ],
          ];
    },
  });

  scope.register(citySections, 'three-kingdoms-governor', {
    column: 'yields',
    order: 60,
    title: () => say('officers.governor'),
    lines: (city: City, { transport }) => {
      const { governor } = city as ToldCity;

      // Another player's city says nothing of who governs it.
      return governor === undefined
        ? null
        : [
            governor === null
              ? { kind: 'text', text: say('officers.no-governor') }
              : {
                  kind: 'fact',
                  label: officerName(governor.officer),
                  value: say('officers.governs', { share: governor.share }),
                },
            {
              kind: 'command',
              label: say('officers.title'),
              run: () => void openOfficers(transport),
            },
          ];
    },
  });
  scope.register(cityPlateBadges, 'three-kingdoms-emperor', {
    order: 80,
    title: () => say('emperor.badge'),
    badge: (city) => {
      const [token] = tokensIn(city);

      return token === undefined
        ? null
        : {
            colour: '#8c1c13',
            glyph: '帝',
            ring: '#f2c14e',
            tooltip: tokenName(token),
          };
    },
  });

  scope.register(unitActionKeys, 'BuildDepot', { key: 'G' });
  scope.register(
    unitActionIcons,
    'BuildDepot',
    improvementIcon('improvements/depot')
  );
  scope.register(improvementLooks, 'Depot', {
    like: 'Granary',
    scale: 1.2,
    clears: true,
    takes: true,
  });
};
