import {
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  HorsebackRiding,
  MapMaking,
  Masonry,
} from '@civ-clone/civ1-science/Advances';
import { CaoCao, LiuBei, SunQuan, YuanShao } from './Leaders';
import { Halberdier, Migrants } from './Units';
import { Hebei, Shu, Wei, Wu } from './Civilizations';
import { Position, Scenario, Seat } from '@civ-clone/core-scenario';
import Advance from '@civ-clone/core-science/Advance';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import map from './map';

/** The first year, a turn a year, and the year the game ends with. */
export const FIRST_YEAR = 200,
  LAST_YEAR = 280;

// What every seat opens with: its capital at size 3 with a Palace, a second city, a garrison in each, Migrants to
//  found a third, and gold. Each also knows one advance the others don't.
const opening = (
  capital: string,
  at: Position,
  second: string,
  secondAt: Position,
  advance: typeof Advance
): Pick<
  Seat,
  'choosable' | 'start' | 'cities' | 'units' | 'advances' | 'gold'
> => ({
  choosable: true,
  start: at,
  cities: [
    { name: capital, at, capital: true, size: 3, improvements: [Palace] },
    { name: second, at: secondAt },
  ],
  units: [
    { type: Halberdier, at, count: 3 },
    { type: Migrants, at },
    { type: Halberdier, at: secondAt },
  ],
  advances: [Alphabet, BronzeWorking, advance],
  gold: 150,
});

/**
 * The scenario: four powers on the placeholder map, each with two cities, in 200, the year Cao Cao and Yuan Shao
 *  fought for the north at Guandu and Sun Quan succeeded his brother. Wei and Hebei open at war across the Yellow
 *  River, and everyone else is at peace with everyone. It ends with 280, the year Wu fell.
 *
 * History is telescoped: the powers carry the names of the states their founders' successors proclaimed between 220
 *  and 229, and Liu Bei holds the west fourteen years early.
 */
export const scenario: Scenario = {
  id: 'three-kingdoms',
  map,
  seats: [
    {
      civilization: Wei,
      leaders: [CaoCao],
      ...opening(
        'Xuchang',
        { x: 21, y: 12 },
        'Luoyang',
        { x: 15, y: 11 },
        CeremonialBurial
      ),
    },
    {
      civilization: Hebei,
      leaders: [YuanShao],
      ...opening(
        'Ye',
        { x: 20, y: 6 },
        'Nanpi',
        { x: 29, y: 5 },
        HorsebackRiding
      ),
    },
    {
      civilization: Shu,
      leaders: [LiuBei],
      ...opening(
        'Chengdu',
        { x: 7, y: 18 },
        'Nanzheng',
        { x: 10, y: 15 },
        Masonry
      ),
    },
    {
      civilization: Wu,
      leaders: [SunQuan],
      ...opening(
        'Jianye',
        { x: 31, y: 20 },
        'Chaisang',
        { x: 23, y: 21 },
        MapMaking
      ),
    },
  ],
  // Everyone has met. In Civilization two who have met with no treaty are at war, so every pair has one.
  relations: [
    { between: [Wei, Hebei], treaty: 'war' },
    { between: [Wei, Shu], treaty: 'peace' },
    { between: [Wei, Wu], treaty: 'peace' },
    { between: [Hebei, Shu], treaty: 'peace' },
    { between: [Hebei, Wu], treaty: 'peace' },
    { between: [Shu, Wu], treaty: 'peace' },
  ],
  calendar: { firstYear: FIRST_YEAR, yearsPerTurn: 1, lastYear: LAST_YEAR },
};

export default scenario;
