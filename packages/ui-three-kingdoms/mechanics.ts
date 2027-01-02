import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import {
  Alliance,
  AnswerAlliance,
  LeaveAlliance,
  ProposeAlliance,
  allianceReport,
} from '@civ-clone/base-alliance';
import {
  Officer,
  PersuadeOfficer,
  PostOfficer,
  ReleaseOfficer,
  officerReport,
  postsFor,
  reportedPostsFor,
} from '@civ-clone/base-officer';
import { HeldToken, heldTokenReport } from '@civ-clone/base-held-token';
import type {
  CivilopediaItem,
  Contribution,
  TileChanges,
} from '@civ-clone/ui-worker-client/contributions';
import type { Told, ToldCity, ToldUnit } from './told';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import { Depot } from '@civ-clone/base-supply';
import { Gold } from '@civ-clone/civ1-treasury/Yields';
import { MoveHeldToken } from '@civ-clone/base-held-token/PlayerActions';
import Notification from '@civ-clone/ui-protocol/Notification';
import Player from '@civ-clone/core-player/Player';
import PlayerTile from '@civ-clone/core-player-world/PlayerTile';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { MOVE_EVERY } from '@civ-clone/three-kingdoms/registerEmperor';
import { mechanicsOf } from '@civ-clone/three-kingdoms/register';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import { whyCutOff } from './whyCutOff';

// What the page is sent of the scenario's officers, alliances, supply lines and Emperor, and what acts on a person's
//  orders about them. Every order is checked here against what the player is told, as it may come from anyone's page.

const game = defaultGame,
  { alliances, officers, supply, tokens } = mechanicsOf(game);

// Raised here alone, for an answer that changes nothing the packages would tell of.
const REFUSED = 'three-kingdoms:officer-refused',
  DECLINED = 'three-kingdoms:alliance-declined',
  ASKED = 'three-kingdoms:alliance-asked';

const nation = (player: Player): string =>
    typeNameOf(player.civilization().sourceClass()),
  knows = (player: Player, other: Player): boolean =>
    player === other || alliances.known(player).includes(other),
  reportFor = (player: Player) =>
    officerReport(officers, player, (other) => knows(player, other)),
  ownOfficer = (player: Player, id: unknown): Officer | null => {
    const officer = officers.registry().named(String(id));

    return officer !== null &&
      officer.player() === player &&
      officer.captor() === null
      ? officer
      : null;
  },
  knownPlayer = (player: Player, id: unknown): Player | null =>
    alliances.known(player).find((other) => other.id() === id) ?? null;

type Answers = {
  [Name in keyof Told]: (
    data: any,
    context: { player: Player; isOnTurn: () => boolean }
  ) => Told[Name];
};

const answers: Answers = {
  'three-kingdoms:officers': (_, { player, isOnTurn }) => ({
    ...reportFor(player),
    canOrder: isOnTurn(),
    commandEach: officers.numbers.commandEach,
    gold: game.playerTreasuries.getByPlayerAndType(player, Gold).value(),
    governanceEach: officers.numbers.governanceEach,
  }),
  'three-kingdoms:posts': (data, { player }) => {
    const officer = ownOfficer(player, data?.officer);

    return officer === null ? [] : reportedPostsFor(officers, officer);
  },
  'three-kingdoms:alliances': (_, { player, isOnTurn }) => ({
    canOrder: isOnTurn(),
    powers: allianceReport(alliances, player),
  }),
  'three-kingdoms:emperor': (_, { player, isOnTurn }) => ({
    canOrder: isOnTurn(),
    moveEvery: MOVE_EVERY,
    tokens: heldTokenReport(tokens, player),
  }),
};

const citiesOf = (player: Player | null): City[] =>
  player === null ? [] : game.cities.getByPlayer(player);

// A commander's army is stronger on their tile and on each beside it.
const round = (...tiles: Tile[]): Tile[] => [
  ...new Set(tiles.flatMap((tile) => [tile, ...tile.getNeighbours()])),
];

const changes: TileChanges[] = [
  // An army's commander has come or gone: everyone beside them is stronger for it, or no longer.
  [
    'officer:army',
    (viewer, unit: Unit): Tile[] =>
      viewer.owns(unit.player()) ? round(unit.tile()) : [],
    { ours: true },
  ],
  [
    'unit:moved',
    (viewer, unit: Unit, action: { from(): Tile; to(): Tile }): Tile[] =>
      !viewer.owns(unit.player())
        ? []
        : officers.inCharge(unit) !== null
        ? round(action.from(), action.to())
        : [action.to()],
    { ours: true },
  ],
  [
    'officer:city',
    (viewer, city: City): Tile[] =>
      viewer.owns(city.player()) ? [city.tile()] : [],
    { ours: true },
  ],
  ...['supply:short', 'supply:restored', 'supply:changed'].map(
    (event): TileChanges => [
      event,
      (viewer, unit: Unit): Tile[] =>
        viewer.owns(unit.player()) ? [unit.tile()] : [],
      { ours: true },
    ]
  ),
  // Not `owns`: what someone watching is sent is what one player knows.
  [
    'supply:reach',
    (viewer, player: Player, tiles: Tile[]): Tile[] =>
      viewer.knowsAs(player) ? tiles : [],
  ],
  // Where it was isn't told, but it was with whoever holds it, or whoever did.
  ...['held-token:moved', 'held-token:taken'].map(
    (event): TileChanges => [
      event,
      (viewer, held: HeldToken, before: Player | null = null): Tile[] =>
        [...citiesOf(held.player()), ...citiesOf(before)]
          .map((city) => city.tile())
          .filter((tile) => viewer.seen(tile.x(), tile.y())),
      { ours: true },
    ]
  ),
];

const notice = (key: string, data: { [key: string]: unknown }): Notification =>
  new Notification(`ThreeKingdoms.${key}`, data, true);

const tokensIn = (city: City): string[] =>
  tokens
    .registry()
    .getByCity(city)
    .map((held) => held.token());

/** What the scenario's mechanics bring to its worker part. */
export const mechanicsContribution: Contribution = {
  actionHandlers: [
    [
      PostOfficer,
      async (ctx, { officer: id, post: to }): Promise<boolean> => {
        const officer = ownOfficer(ctx.player(), id),
          post =
            officer === null || to === null
              ? null
              : postsFor(officers, officer).find((post) => post.id() === to);

        if (officer !== null && post !== undefined) {
          officers.post(officer, post);
        }

        return false;
      },
    ],
    [
      PersuadeOfficer,
      async (ctx, { officer: id, price }): Promise<boolean> => {
        const player = ctx.player(),
          { captives, others } = reportFor(player),
          officer = officers.registry().named(String(id));

        // Only one they're told of, and for no more than they were told it would cost.
        if (
          officer !== null &&
          [...captives, ...others].some(
            (told) => told.officer === id && told.canAsk && told.price <= price
          ) &&
          officers.persuade(officer, player) === false
        ) {
          game.engine.emit(REFUSED, player, officer);
        }

        return false;
      },
    ],
    [
      ReleaseOfficer,
      async (ctx, { officer: id }): Promise<boolean> => {
        const officer = officers.registry().named(String(id));

        if (officer !== null && officer.captor() === ctx.player()) {
          officers.release(officer);
        }

        return false;
      },
    ],
    [
      ProposeAlliance,
      async (ctx, { to }): Promise<boolean> => {
        const player = ctx.player(),
          other = knownPlayer(player, to),
          answer = other === null ? null : alliances.propose(player, other);

        if (answer === 'refused' || answer === 'asked') {
          game.engine.emit(
            answer === 'asked' ? ASKED : DECLINED,
            player,
            other
          );
        }

        return false;
      },
    ],
    [
      LeaveAlliance,
      async (ctx, { to }): Promise<boolean> => {
        const other = knownPlayer(ctx.player(), to);

        if (other !== null && alliances.allied(ctx.player(), other)) {
          alliances.leave(ctx.player(), other);
        }

        return false;
      },
    ],
    [
      AnswerAlliance,
      async (ctx, { accept }, action: AnswerAlliance): Promise<boolean> => {
        alliances.reply(ctx.player(), action.value(), accept === true);

        return false;
      },
    ],
    [
      MoveHeldToken,
      async (ctx, { token, city: to }): Promise<boolean> => {
        const player = ctx.player(),
          held = tokens
            .registry()
            .entries()
            .find((held) => held.token() === token),
          city = game.cities
            .getByPlayer(player)
            .find((city) => city.id() === to);

        if (held?.player() === player && city !== undefined) {
          tokens.move(held, city);
        }

        return false;
      },
    ],
  ],
  ownerOnly: {
    City: ['governor'],
    Unit: ['led', 'commander', 'cutOff', 'wind'],
  },
  foreign: {
    City: {
      tokens: {
        read: tokensIn,
        // Where it was isn't told, but it was with whoever holds it, or whoever did.
        changedBy: [
          [
            'held-token:moved',
            (held: HeldToken): City[] => citiesOf(held.player()),
          ],
          [
            'held-token:taken',
            (held: HeldToken, before: Player | null): City[] => [
              ...citiesOf(held.player()),
              ...citiesOf(before),
            ],
          ],
        ],
      },
    },
    Unit: {
      data: {
        leads: (unit: Unit): boolean => officers.inCharge(unit) !== null,
      },
      changedBy: ['officer:army'],
    },
  },
  tilesChangedBy: changes,
  requests: answers,
  // An alliance's end is told here, with who ended it and how, and would be a broken treaty or a sneak attack besides.
  untold: [
    (notice) =>
      notice.key().startsWith('Player.declaration-') &&
      notice.data()?.declaration instanceof Alliance,
    // So is the end of the peace beside it, by an ally who turns on the player, or by somebody who comes to an ally's
    //  help against them.
    (notice) => {
      if (notice.key() !== 'Player.declaration-expired') {
        return false;
      }

      const { declaration, enemy, player } = notice.data() as {
        declaration: unknown;
        enemy: Player | undefined;
        player: Player;
      };

      return (
        declaration instanceof Peace &&
        enemy !== undefined &&
        (alliances.allied(enemy, player) ||
          alliances
            .notes()
            .of('war')
            .some(
              (war) =>
                war.from() === player &&
                war.to() === enemy &&
                war.against() !== null &&
                // One since made up was another.
                war.turn() === game.turn.value()
            ) ||
          // Called on, and gone to war without answering.
          alliances
            .notes()
            .of('call')
            .some((call) => call.to() === enemy && call.against() === player))
      );
    },
  ],
  notifications: [
    [
      'officer:captured',
      (ctx, officer: Officer, by: Player) => {
        const lord = officer.player();

        return lord !== null && ctx.view.owns(lord)
          ? notice('Officers.captured', {
              context: 'ours',
              civilization: nation(by),
              officer: officer.officer(),
            })
          : ctx.view.owns(by)
          ? notice('Officers.captured', { officer: officer.officer() })
          : null;
      },
    ],
    // Their lord is beaten, and whoever did it holds them: those held already are no news.
    [
      'officer:lordless',
      (ctx, officer: Officer, captor: Player | null, before: Player | null) =>
        captor !== null && captor !== before && ctx.view.owns(captor)
          ? notice('Officers.lordless', { officer: officer.officer() })
          : null,
    ],
    [
      'officer:killed',
      (ctx, officer: Officer) => {
        const lord = officer.player();

        return lord !== null && ctx.view.owns(lord)
          ? notice('Officers.killed', { officer: officer.officer() })
          : null;
      },
    ],
    [
      'officer:escaped',
      (ctx, officer: Officer) => {
        const lord = officer.player();

        return lord !== null && ctx.view.owns(lord)
          ? notice('Officers.escaped', { officer: officer.officer() })
          : null;
      },
    ],
    [
      'officer:released',
      (ctx, officer: Officer, captor: Player | null) => {
        const lord = officer.player();

        return lord !== null && ctx.view.owns(lord) && captor !== null
          ? notice('Officers.released', {
              civilization: nation(captor),
              officer: officer.officer(),
            })
          : null;
      },
    ],
    [
      'officer:turned',
      (ctx, officer: Officer, from: Player | null) => {
        const to = officer.player()!;

        return ctx.view.owns(to)
          ? notice('Officers.turned', { officer: officer.officer() })
          : from !== null && ctx.view.owns(from)
          ? notice('Officers.turned', {
              context: 'against',
              civilization: nation(to),
              officer: officer.officer(),
            })
          : null;
      },
    ],
    [
      REFUSED,
      (ctx, player: Player, officer: Officer) =>
        ctx.view.owns(player)
          ? notice('Officers.refused', { officer: officer.officer() })
          : null,
    ],
    [
      'alliance:made',
      (ctx, player: Player, other: Player) => {
        const [ours, theirs] = ctx.view.owns(player)
          ? [player, other]
          : [other, player];

        return ctx.view.owns(ours)
          ? notice('Alliances.made', { civilization: nation(theirs) })
          : knows(ctx.player(), player) && knows(ctx.player(), other)
          ? notice('Alliances.made', {
              context: 'others',
              civilization: nation(player),
              other: nation(other),
            })
          : null;
      },
    ],
    [
      'alliance:ended',
      (ctx, by: Player, other: Player) =>
        ctx.view.owns(by)
          ? notice('Alliances.ended', { civilization: nation(other) })
          : ctx.view.owns(other)
          ? notice('Alliances.ended', { civilization: nation(by) })
          : null,
    ],
    [
      'alliance:betrayed',
      (ctx, by: Player, ally: Player) =>
        ctx.view.owns(by)
          ? null
          : ctx.view.owns(ally)
          ? notice('Alliances.betrayed', { civilization: nation(by) })
          : knows(ctx.player(), by) && knows(ctx.player(), ally)
          ? notice('Alliances.betrayed', {
              context: 'others',
              civilization: nation(by),
              other: nation(ally),
            })
          : null,
    ],
    [
      'alliance:joined-war',
      (ctx, player: Player, ally: Player, enemy: Player) =>
        ctx.view.owns(ally)
          ? notice('Alliances.joined', {
              civilization: nation(player),
              other: nation(enemy),
            })
          : ctx.view.owns(enemy)
          ? notice('Alliances.joined', {
              context: 'against',
              civilization: nation(player),
              other: nation(ally),
            })
          : null,
    ],
    [
      DECLINED,
      (ctx, player: Player, other: Player) =>
        ctx.view.owns(player)
          ? notice('Alliances.declined', { civilization: nation(other) })
          : null,
    ],
    [
      ASKED,
      (ctx, player: Player, other: Player) =>
        ctx.view.owns(player)
          ? notice('Alliances.asked', { civilization: nation(other) })
          : null,
    ],
    [
      'held-token:taken',
      (ctx, held: HeldToken, before: Player | null) => {
        const holder = held.player(),
          city = held.city();

        return holder === null || city === null
          ? null
          : notice('Emperor.taken', {
              city: city.name(),
              civilization: nation(holder),
              ...(ctx.view.owns(holder)
                ? { context: 'ours' }
                : before !== null && ctx.view.owns(before)
                ? { context: 'lost' }
                : {}),
            });
      },
    ],
    [
      'held-token:moved',
      (ctx, held: HeldToken) => {
        const holder = held.player(),
          city = held.city();

        return holder === null || city === null || ctx.view.owns(holder)
          ? null
          : notice('Emperor.moved', {
              city: city.name(),
              civilization: nation(holder),
            });
      },
    ],
    ['held-token:lost', () => notice('Emperor.lost', {})],
    [
      'supply:cut-off',
      (ctx, player: Player, units: Unit[]) => {
        if (!ctx.view.owns(player)) {
          return null;
        }

        const [reason, ...others] = new Set(
          units.map((unit) => whyCutOff(game, supply, unit).reason)
        );

        return notice('Supply.cut-off', {
          count: units.length,
          // Where it's the same for them all. Each says its own on its card.
          ...(others.length === 0 ? { context: reason } : {}),
          turns: supply.numbers.carried,
          unit: units[0],
        });
      },
    ],
    [
      'supply:depot-taken',
      (ctx, depot: Depot, from: Player) =>
        ctx.view.owns(from)
          ? notice('Supply.depot-taken', {
              context: 'ours',
              civilization: nation(depot.player()),
            })
          : ctx.view.owns(depot.player())
          ? notice('Supply.depot-taken', { civilization: nation(from) })
          : null,
    ],
  ],
  civilopedia: (): CivilopediaItem[] => [
    {
      Item: Officer,
      kind: 'concept',
      values: {
        command: officers.numbers.commandEach,
        governance: officers.numbers.governanceEach,
      },
    },
    {
      Item: Depot,
      kind: 'tileImprovement',
      values: {
        apart: supply.numbers.depotsApart,
        carried: supply.numbers.carried,
        range: supply.numbers.range,
        weaker: supply.numbers.weakerEach,
        weakest: supply.numbers.weakest,
      },
    },
  ],
};

game.additionalData.register(
  new AdditionalData(
    Unit,
    'leads',
    (unit: Unit): ToldUnit['leads'] => officers.inCharge(unit) !== null
  ),
  new AdditionalData(Unit, 'led', (unit: Unit): ToldUnit['led'] =>
    officers.commandOver(unit)
  ),
  new AdditionalData(
    Unit,
    'commander',
    (unit: Unit): ToldUnit['commander'] =>
      officers.leaderOf(unit)?.officer() ?? null
  ),
  new AdditionalData(Unit, 'cutOff', (unit: Unit): ToldUnit['cutOff'] => {
    const turns = supply.turnsShort(unit);

    return turns === 0
      ? null
      : {
          turns,
          weaker: supply.weakness(unit),
          why: whyCutOff(game, supply, unit),
        };
  }),
  new AdditionalData(City, 'governor', (city: City): ToldCity['governor'] => {
    const officer = officers.inCharge(city);

    return officer === null
      ? null
      : { officer: officer.officer(), share: officers.governanceOver(city) };
  }),
  new AdditionalData(City, 'tokens', tokensIn),
  new AdditionalData(
    PlayerTile,
    'supply',
    (playerTile: PlayerTile): number | null =>
      supply.lastReach(playerTile.player()).get(playerTile.tile()) ?? null
  )
);
