import Civilization from '@civ-clone/core-civilization/Civilization';
import { OfficerDefinition } from '@civ-clone/base-officer';
import { Position } from '@civ-clone/core-scenario';
/** An officer, and the tile they open at their post on: its city, or a unit there. Without one they go where they'd do best. */
export type PlacedOfficer = OfficerDefinition & {
  at?: Position;
};
/** Who serves each power as a game opens. */
export type OfficerRoster = readonly [typeof Civilization, PlacedOfficer[]][];
/** Who serves each power as the scenario opens, in 200. */
export declare const OFFICERS: readonly [
  typeof Civilization,
  OfficerDefinition[]
][];
