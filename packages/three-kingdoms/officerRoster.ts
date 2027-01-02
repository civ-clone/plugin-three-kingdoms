import { Hebei, Shu, Wei, Wu } from './Civilizations';
import Civilization from '@civ-clone/core-civilization/Civilization';
import { OfficerDefinition } from '@civ-clone/base-officer';
import { Position } from '@civ-clone/core-scenario';

/** An officer, and the tile they open at their post on: its city, or a unit there. Without one they go where they'd do best. */
export type PlacedOfficer = OfficerDefinition & { at?: Position };

/** Who serves each power as a game opens. */
export type OfficerRoster = readonly [typeof Civilization, PlacedOfficer[]][];

// [id, command, governance, guile, loyalty]. The skills are my own reading of each one's record, out of 10: first
//  guesses. Those who in the event changed sides within a few years open the least loyal.
type Entry = [string, number, number, number, number];

const people = (entries: Entry[]): OfficerDefinition[] =>
  entries.map(([id, command, governance, guile, loyalty]) => ({
    id,
    command,
    governance,
    guile,
    loyalty,
  }));

/** Who serves each power as the scenario opens, in 200. */
export const OFFICERS: readonly [typeof Civilization, OfficerDefinition[]][] = [
  [
    Wei,
    people([
      ['xiahou-dun', 7, 6, 4, 95],
      ['cao-ren', 8, 6, 5, 95],
      ['zhang-liao', 9, 5, 6, 75],
      ['xu-huang', 8, 4, 5, 75],
      ['xun-yu', 2, 10, 9, 80],
      ['guo-jia', 3, 5, 10, 85],
      ['cheng-yu', 5, 7, 8, 80],
    ]),
  ],
  [
    Hebei,
    people([
      ['yan-liang', 8, 2, 2, 75],
      ['wen-chou', 8, 2, 2, 75],
      ['zhang-he', 9, 5, 7, 45],
      ['gao-lan', 6, 3, 4, 45],
      ['tian-feng', 3, 7, 9, 60],
      ['ju-shou', 6, 7, 8, 70],
      ['xu-you', 2, 5, 8, 30],
    ]),
  ],
  [
    Shu,
    people([
      ['guan-yu', 9, 5, 5, 100],
      ['zhang-fei', 9, 3, 4, 100],
      ['zhao-yun', 9, 5, 6, 95],
      ['mi-zhu', 1, 7, 5, 95],
      ['jian-yong', 1, 5, 7, 90],
      ['sun-qian', 1, 6, 7, 90],
    ]),
  ],
  [
    Wu,
    people([
      ['zhou-yu', 9, 7, 9, 95],
      ['cheng-pu', 7, 5, 5, 90],
      ['huang-gai', 7, 6, 6, 90],
      ['taishi-ci', 8, 4, 5, 80],
      ['lu-su', 4, 8, 9, 85],
      ['zhang-zhao', 1, 9, 7, 75],
    ]),
  ],
];
