import type { OfficerReport, ReportedChoice } from '@civ-clone/base-officer';
import type { ReportedPower } from '@civ-clone/base-alliance';
import type { ReportedToken } from '@civ-clone/base-held-token';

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
  cutOff?: { turns: number; weaker: number } | null;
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
