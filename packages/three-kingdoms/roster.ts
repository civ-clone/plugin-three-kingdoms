import { CaoCao, LiuBei, SunQuan, YuanShao } from './Leaders';
import { Hebei, Shu, Wei, Wu } from './Civilizations';
import Aggressive from '@civ-clone/base-leader-trait-aggression/Aggression/Aggressive';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Civilized from '@civ-clone/base-leader-trait-militarism/Militarism/Civilized';
import Expansionist from '@civ-clone/base-leader-trait-development/Development/Expansionist';
import Friendly from '@civ-clone/base-leader-trait-aggression/Aggression/Friendly';
import Leader from '@civ-clone/core-civilization/Leader';
import Militaristic from '@civ-clone/base-leader-trait-militarism/Militarism/Militaristic';
import NormalAggression from '@civ-clone/base-leader-trait-aggression/Aggression/Normal';
import Perfectionist from '@civ-clone/base-leader-trait-development/Development/Perfectionist';
import Trait from '@civ-clone/core-civilization/Trait';

/** What a civilization of the scenario is registered with. */
export interface OwnCivilization {
  civilization: typeof Civilization;
  /** Each leader, with the traits a computer player plays it by. */
  leaders: [typeof Leader, (new (leader: typeof Leader) => Trait)[]][];
  /**
   * `colors` are its fill and its edge. The renderer puts a player in other colours when its fill is nearer than 20
   *  (CIEDE2000) to one already playing, so the four fills are kept well apart from each other and from the
   *  barbarians' grey: the tests measure them.
   */
  attributes: { people: string; nation: string; colors: [string, string] };
  /** The first is its capital. No name is in two lists. */
  cityNames: string[];
}

export const roster: OwnCivilization[] = [
  {
    civilization: Wei,
    leaders: [[CaoCao, [Aggressive, Expansionist, Militaristic]]],
    attributes: {
      people: 'Wei',
      nation: 'Wei',
      colors: ['#2B4C9B', '#F2F2F2'],
    },
    cityNames: [
      'Xuchang',
      'Luoyang',
      'Chenliu',
      'Puyang',
      'Juancheng',
      'Dingtao',
      'Runan',
      'Yingchuan',
      'Wancheng',
      'Shouchun',
      'Xiapi',
      'Pengcheng',
      'Xiaopei',
      'Hefei',
      "Chang'an",
      'Guandu',
    ],
  },
  {
    civilization: Hebei,
    leaders: [[YuanShao, [Aggressive, Perfectionist, Militaristic]]],
    attributes: {
      people: 'Hebei',
      nation: 'Hebei',
      colors: ['#E0A800', '#202020'],
    },
    cityNames: [
      'Ye',
      'Nanpi',
      'Handan',
      'Julu',
      'Xindu',
      'Zhongshan',
      'Pingyuan',
      'Liyang',
      'Jinyang',
      'Shangdang',
      'Zhuo',
      'Lulong',
      'Beihai',
      'Linzi',
      'Changshan',
      'Hejian',
    ],
  },
  {
    civilization: Shu,
    leaders: [[LiuBei, [Friendly, Perfectionist, Civilized]]],
    attributes: {
      people: 'Shu',
      nation: 'Shu',
      colors: ['#2E8B3D', '#F2F2F2'],
    },
    cityNames: [
      'Chengdu',
      'Hanzhong',
      'Zitong',
      'Langzhong',
      'Jiangzhou',
      'Mianzhu',
      'Jiameng',
      'Fucheng',
      'Luocheng',
      'Baidi',
      'Jianning',
      'Wudu',
      'Deyang',
      'Hanjia',
      'Jiangyang',
      'Yinping',
    ],
  },
  {
    civilization: Wu,
    leaders: [[SunQuan, [NormalAggression, Expansionist, Civilized]]],
    attributes: { people: 'Wu', nation: 'Wu', colors: ['#B3261E', '#F2C200'] },
    cityNames: [
      'Jianye',
      'Chaisang',
      'Wuchang',
      'Kuaiji',
      'Wujun',
      'Lujiang',
      'Changsha',
      'Jiangxia',
      'Poyang',
      'Danyang',
      'Yuzhang',
      'Jiangling',
      'Guiyang',
      'Lingling',
      "Jian'an",
      'Nanhai',
    ],
  },
];

export default roster;
