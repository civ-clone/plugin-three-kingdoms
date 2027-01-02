import { Shu, Wei, Wu } from '../Civilizations';
import { BRIDGE, HANJIN, HORSEMEN, ROAD, at } from './places';
import { OfficerRoster, PlacedOfficer } from '../officerRoster';
import { Position } from '@civ-clone/core-scenario';

/** Who goes to Sun Quan for an alliance. */
export const ENVOY = 'zhuge-liang';

const person = (
  id: string,
  [command, governance, guile, loyalty]: [number, number, number, number],
  post?: Position
): PlacedOfficer => ({
  id,
  command,
  governance,
  guile,
  loyalty,
  ...(post === undefined ? {} : { at: post }),
});

/**
 * Who serves whom in October 208, and where. The skills are `officerRoster.ts`'s where somebody is in both, and my own
 *  reading of each one's record where not. Huang Zhong and Wei Yan are at Linxiang, as the novel has it, and Cao Cao's
 *  only in name: both are soon Liu Bei's.
 */
export const OFFICERS: OfficerRoster = [
  [
    Shu,
    [
      person('guan-yu', [9, 5, 5, 100], HANJIN[0]),
      person('zhang-fei', [9, 3, 4, 100], BRIDGE),
      person('zhao-yun', [9, 5, 6, 95], ROAD[0]),
      person(ENVOY, [3, 10, 10, 100], at('Xiakou')),
      person('mi-zhu', [1, 7, 5, 95]),
    ],
  ],
  [
    Wei,
    [
      person('cao-chun', [8, 4, 4, 95], HORSEMEN),
      person('cao-ren', [8, 6, 5, 95], at('Jiangling')),
      person('xu-huang', [8, 4, 5, 75], at('Xiangyang')),
      person('jia-xu', [3, 6, 10, 75], at('Wancheng')),
      person('huang-zhong', [9, 4, 4, 35], at('Linxiang')),
      person('wei-yan', [8, 4, 5, 30]),
    ],
  ],
  [
    Wu,
    [
      person('zhou-yu', [9, 7, 9, 95], at('Chaisang')),
      person('lu-su', [4, 8, 9, 85], at('Nanchang')),
      person('cheng-pu', [7, 5, 5, 90]),
      person('huang-gai', [7, 6, 6, 90]),
      person('gan-ning', [8, 3, 5, 80]),
    ],
  ],
];

export default OFFICERS;
