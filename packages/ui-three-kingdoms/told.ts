import type { OfficerReport, ReportedChoice } from '@civ-clone/base-officer';
import type { ReportedPower } from '@civ-clone/base-alliance';
import type { ReportedToken } from '@civ-clone/base-held-token';
import type { WhyCutOff } from '@civ-clone/base-supply';

// What the worker part answers the page part's questions with, each by the name it is asked under. Types alone, so that
//  the page's script takes none of the game's rules in.

/** What only a player whose turn it is can order. */
type Ordered = { canOrder: boolean };

export type Told = {
  'three-kingdoms:officers': OfficerReport &
    Ordered & {
      gold: number;
      /** What a point of command, and of governance, is worth, as a share. */
      commandEach: number;
      governanceEach: number;
    };
  /** Where one of the player's officers could be sent, asked with who (`officer`). */
  'three-kingdoms:posts': ReportedChoice[];
  'three-kingdoms:alliances': Ordered & { powers: ReportedPower[] };
  'three-kingdoms:emperor': Ordered & {
    tokens: ReportedToken[];
    /** How many turns there must be between moving him and moving him again. */
    moveEvery: number;
  };
};

/** What a unit's own player is sent of it. `leads` is the one of them anyone who sees it is sent. */
export type ToldUnit = {
  /** Whether its commander is with it, rather than with another unit beside it. */
  leads?: boolean;
  /** What its commander adds to its attack and defence, as a share: 0 with none. */
  led?: number;
  /** Who that is, by id. */
  commander?: string | null;
  /** For how many turns it has been cut off, and how much weaker that makes it, as a share. */
  cutOff?: { turns: number; weaker: number; why: ToldWhyCutOff } | null;
  /** The wind, for a boat that is to be lit. */
  wind?: ToldWind | null;
};

/** One of the eight ways of the compass. */
export type Way = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';

/** Where something is from a unit: how many tiles off, and which way, where the map's grid has one. */
export type Off = { tiles: number; way: Way | null };

/** Why a unit is cut off as things are now, and what would bring it back into supply. */
export type ToldWhyCutOff = {
  /** As base-supply has it (`WhyCutOff`), or `fed` where supply comes again and it is only to be counted, or `sea`. */
  reason: WhyCutOff['reason'] | 'fed' | 'sea';
  /** The nearest enemy in the way whose tile the player has seen, or null where they've seen none of them. */
  enemy:
    | (Off & {
        kind: 'army' | 'city' | 'depot';
        civilization: string;
        city: string;
      })
    | null;
  /** How many more of those there are in the way. */
  more: number;
  /** Whether any in the way is where the player has never seen. */
  unseen: boolean;
  /** Where supply comes nearest, and where a depot would bring it. */
  nearest: Off | null;
  depot: Off | null;
};

/** The wind, on the card of a boat that is to be lit (`redCliffs.ts`). */
export type ToldWind = {
  /** Where it comes from, or null in a calm. */
  from: Way | null;
  /** How many more turns it is from the south-east for, this one counted, or null where it isn't. */
  left: number | null;
  /** How many turns until it next is, or null where it is now, or won't be again. */
  until: number | null;
  /** On how many tiles the boat would set an enemy's ships alight if it were lit where it is. */
  reaches: number;
};

export type ToldCity = {
  /** Who governs it, and what they add to its output, as a share: its own player's alone. */
  governor?: { officer: string; share: number } | null;
  /** What is held there, by id, which everyone knows. */
  tokens?: string[];
};

export type ToldTile = {
  /** How much further supply could go from here, as the player's turn started, or null where it doesn't come. */
  supply?: number | null;
};
