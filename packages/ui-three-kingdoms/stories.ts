/// <reference path="./images.d.ts" />
import {
  HEBEI_GROUP,
  SHU_GROUP,
  WEI_GROUP,
  WU_GROUP,
} from '@civ-clone/three-kingdoms/objectives';
import { ID } from '@civ-clone/three-kingdoms/redCliffs/scenario';
import { LIU_SEAL, SILK } from './silk';
import { StoryPicture, StoryStyle } from '@civ-clone/ui-client/lib/stories';
import ashesOfLuoyang from './art/stories/ashes-of-luoyang.jpg';
import baidi from './art/stories/baidi.jpg';
import centralPlains from './art/stories/central-plains.jpg';
import crossbows from './art/stories/crossbows.jpg';
import crossingTheRiver from './art/stories/crossing-the-river.jpg';
import guandu from './art/stories/guandu.jpg';
import hanzhong from './art/stories/hanzhong.jpg';
import jiangnan from './art/stories/jiangnan.jpg';
import jianye from './art/stories/jianye.jpg';
import nanpi from './art/stories/nanpi.jpg';
import redCliffs from './art/stories/red-cliffs.jpg';
import restoreTheHan from './art/stories/restore-the-han.jpg';
import roadToShu from './art/stories/road-to-shu.jpg';
import siegeOfYe from './art/stories/siege-of-ye.jpg';
import theFleetOfWei from './art/stories/the-fleet-of-wei.jpg';
import theNorth from './art/stories/the-north.jpg';
import theEnvoy from './art/stories/the-envoy.jpg';
import theFourCommanderies from './art/stories/the-four-commanderies.jpg';
import thePeople from './art/stories/the-people.jpg';
import theSouthEastWind from './art/stories/the-south-east-wind.jpg';
import towerShips from './art/stories/tower-ships.jpg';
import wancheng from './art/stories/wancheng.jpg';
import xiapi from './art/stories/xiapi.jpg';
import xuchang from './art/stories/xuchang.jpg';

// How the four storylines are told (#2475), and the chapter's: written on old silk in ink, with cinnabar for the seal and
//  the rules, each power's seal its own (Hebei's is Yuan Shao's family name), and a picture of what the step tells of, painted by
//  `tools/stories/paint.js`. A step's picture is there when it's set and when it's done.
const pictures: { [group: string]: { [step: string]: string } } = {
  [WEI_GROUP]: {
    'hold-the-river': guandu,
    'take-ye': siegeOfYe,
    'take-nanpi': nanpi,
    'unite-the-north': theNorth,
    'march-south': theFleetOfWei,
  },
  [HEBEI_GROUP]: {
    'take-chenliu': crossingTheRiver,
    'take-xuchang': xuchang,
    'take-luoyang': ashesOfLuoyang,
    'win-the-central-plains': centralPlains,
    'take-jianye': jianye,
  },
  [SHU_GROUP]: {
    'settle-the-west': roadToShu,
    'hold-hanzhong': hanzhong,
    'raise-the-crossbows': crossbows,
    'take-wancheng': wancheng,
    'take-luoyang': restoreTheHan,
  },
  [WU_GROUP]: {
    'settle-the-south': jiangnan,
    'hold-the-yangtze': redCliffs,
    'build-the-fleet': towerShips,
    'take-baidi': baidi,
    'take-xiapi': xiapi,
  },
  [ID]: {
    'bring-the-people': thePeople,
    'win-sun-quan': theEnvoy,
    'burn-the-fleet': theSouthEastWind,
    'take-the-south': theFourCommanderies,
  },
};

const seals: { [group: string]: string } = {
  [WEI_GROUP]: '魏',
  [HEBEI_GROUP]: '袁',
  [SHU_GROUP]: '蜀',
  [WU_GROUP]: '吳',
  [ID]: LIU_SEAL,
};

/** Each power's style, by the group its steps are assigned by. */
export const storyStyles: { [group: string]: StoryStyle } = Object.fromEntries(
  Object.entries(seals).map(([group, seal]) => [
    group,
    {
      topics: [`objective/${group}-`],
      colours: SILK,
      seal: { text: seal, lang: 'zh-Hant' },
      pictures: Object.fromEntries(
        Object.entries(pictures[group]!).map(
          ([step, src]): [string, StoryPicture] => [
            `objective/${group}-${step}`,
            { src },
          ]
        )
      ),
    },
  ])
);

export default storyStyles;
