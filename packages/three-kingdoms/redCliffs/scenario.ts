import {
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  CodeOfLaws,
  Currency,
  HorsebackRiding,
  IronWorking,
  MapMaking,
  Masonry,
  Monarchy,
  Pottery,
} from '@civ-clone/civ1-science/Advances';
import {
  BRIDGE,
  CAMP,
  HANJIN,
  HORSEMEN,
  JIANGLING_ROADS,
  ROAD,
  at,
} from './places';
import { CaoCao, LiuBei, SunQuan } from '../Leaders';
import { Crossbowman, Halberdier, Lancer, Refugees, TowerShip } from '../Units';
import { Scenario, daysPerTurn, yearOfDate } from '@civ-clone/core-scenario';
import { Shu, Wei, Wu } from '../Civilizations';
import Advance from '@civ-clone/core-science/Advance';
import { Monarchy as MonarchyGovernment } from '@civ-clone/civ1-government/Governments';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import map from './map';
import { openingRoads } from '../roads';

/** Begins the id of every rule and objective of the chapter, and is the id of its set. */
export const ID = 'three-kingdoms-red-cliffs';

/** Why the chapter ends when all it asks is done, and when it can't be any more. */
export const WON_REASON = `${ID}-won`,
  LOST_REASON = `${ID}-lost`;

/** How many days a turn is, and when Cao Cao's ships come down from Jiangling, his army after them, and across. */
export const DAYS_PER_TURN = 5,
  FLEET_SAILS = 8,
  ARMY_CAMPS = 14,
  ARMY_CROSSES = 32;

/** The fleet's arrival, by its id. */
export const FLEET = 'fleet';

/** How many ships Cao Cao has, and how many of them he can lose and still think of crossing. */
export const SHIPS = 10,
  SHIPS_TO_BURN = 6;

/** How many of Liu Bei's people there are on the road, and how many have to be brought to safety. */
export const PEOPLE = 8,
  PEOPLE_TO_SAVE = 3;

// Nothing is discovered in a year.
const KNOWN: (typeof Advance)[] = [
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  CodeOfLaws,
  Currency,
  HorsebackRiding,
  IronWorking,
  MapMaking,
  Masonry,
  Monarchy,
  Pottery,
];

/**
 * Red Cliffs, from October 208 to the autumn of 209. Cao Cao has Jing province from Liu Biao's son without a fight, and
 *  his horsemen are on the heels of Liu Bei, who has a crowd of people with him and is making for the Han, where Guan Yu
 *  has the ships. From there it is down to Xiakou, and to Sun Quan for an alliance; then the fire on the river; then,
 *  while the others fight over Jiangling, the four commanderies of the south.
 *
 * History is followed, and the novel where it says more. Two things are bent. The four commanderies had gone over to
 *  Cao Cao in name, and here he has a few soldiers in each. And Xiakou was held by Liu Biao's other son, Liu Qi, who was
 *  Liu Bei's friend: it is Liu Bei's.
 */
export const scenario: Scenario = {
  id: ID,
  map,
  calendar: {
    firstYear: yearOfDate({ year: 208, month: 10, day: 1 }),
    yearsPerTurn: daysPerTurn(DAYS_PER_TURN, 208),
    lastYear: yearOfDate({ year: 209, month: 9, day: 30 }),
    lastYearReason: LOST_REASON,
  },
  seats: [
    {
      civilization: Shu,
      leaders: [LiuBei],
      choosable: true,
      start: at('Xiakou'),
      government: MonarchyGovernment,
      advances: KNOWN,
      gold: 100,
      cities: [
        {
          name: 'Xiakou',
          at: at('Xiakou'),
          capital: true,
          size: 4,
          improvements: [Palace],
        },
      ],
      units: [
        { type: Halberdier, at: at('Xiakou'), count: 3 },
        { type: Crossbowman, at: at('Xiakou'), count: 3 },
        { type: Lancer, at: at('Xiakou') },
        { type: TowerShip, at: at('Xiakou') },
        ...HANJIN.map((place, index) => ({
          type: TowerShip,
          at: place,
          count: index === 0 ? 2 : 1,
        })),
        { type: Halberdier, at: BRIDGE, count: 2 },
        { type: Lancer, at: ROAD[0]! },
        ...ROAD.map((place) => ({
          type: Refugees,
          at: place,
          count: PEOPLE / ROAD.length,
        })),
      ],
    },
    {
      civilization: Wei,
      leaders: [CaoCao],
      choosable: false,
      start: at('Xiangyang'),
      government: MonarchyGovernment,
      advances: KNOWN,
      gold: 200,
      cities: [
        {
          name: 'Xiangyang',
          at: at('Xiangyang'),
          capital: true,
          size: 5,
          improvements: [Palace],
        },
        { name: 'Wancheng', at: at('Wancheng'), size: 4 },
        { name: 'Jiangling', at: at('Jiangling'), size: 5 },
        { name: 'Linyuan', at: at('Linyuan'), size: 2 },
        { name: 'Linxiang', at: at('Linxiang'), size: 3 },
        { name: 'Quanling', at: at('Quanling'), size: 2 },
        { name: 'Chenxian', at: at('Chenxian'), size: 2 },
      ],
      units: [
        { type: Halberdier, at: at('Xiangyang'), count: 3 },
        { type: Crossbowman, at: at('Xiangyang'), count: 2 },
        { type: Halberdier, at: at('Wancheng'), count: 2 },
        { type: Halberdier, at: at('Jiangling'), count: 3 },
        { type: Crossbowman, at: at('Jiangling'), count: 2 },
        // Cao Cao's own horsemen, who covered three hundred li, nearly eighty miles, in a day and a night to catch them.
        { type: Lancer, at: HORSEMEN, count: 5 },
        ...(['Linyuan', 'Linxiang'] as const).flatMap((town) => [
          { type: Halberdier, at: at(town) },
          { type: Crossbowman, at: at(town) },
        ]),
        // The two far ones went over almost without a blow.
        { type: Halberdier, at: at('Quanling') },
        { type: Halberdier, at: at('Chenxian') },
      ],
    },
    {
      civilization: Wu,
      leaders: [SunQuan],
      choosable: false,
      start: at('Chaisang'),
      government: MonarchyGovernment,
      advances: KNOWN,
      gold: 200,
      cities: [
        {
          name: 'Chaisang',
          at: at('Chaisang'),
          capital: true,
          size: 5,
          improvements: [Palace],
        },
        { name: 'Nanchang', at: at('Nanchang'), size: 4 },
      ],
      units: [
        { type: Halberdier, at: at('Chaisang'), count: 3 },
        { type: Crossbowman, at: at('Chaisang'), count: 2 },
        { type: TowerShip, at: at('Chaisang'), count: 4 },
        { type: Halberdier, at: at('Nanchang'), count: 2 },
      ],
    },
  ],
  relations: [
    { between: [Shu, Wei], treaty: 'war' },
    { between: [Shu, Wu], treaty: 'peace' },
    { between: [Wei, Wu], treaty: 'peace' },
  ],
  arrivals: [
    {
      id: FLEET,
      civilization: Wei,
      turn: FLEET_SAILS,
      units: JIANGLING_ROADS.slice(0, 2).map((place) => ({
        type: TowerShip,
        at: place,
        count: SHIPS / 2,
      })),
    },
    {
      id: 'army',
      civilization: Wei,
      turn: ARMY_CAMPS,
      units: CAMP.flatMap((place) => [
        { type: Halberdier, at: place },
        { type: Crossbowman, at: place },
      ]),
    },
  ],
  tileImprovements: openingRoads(map, [
    // Cao Cao's road south, down the Long Slope to Jiangling; and the one that joins the southern commanderies.
    [at('Xiangyang'), at('Wancheng'), BRIDGE, at('Jiangling')],
    [at('Linxiang'), at('Linyuan'), at('Quanling'), at('Chenxian')],
    [at('Xiakou')],
    [at('Chaisang'), at('Nanchang')],
  ]).map((position) => ({ position, improvements: [Road] })),
};

export default scenario;
