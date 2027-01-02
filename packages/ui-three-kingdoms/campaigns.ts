/// <reference path="./images.d.ts" />
import { LIU_SEAL, SILK } from './silk';
import { StoryStyle } from '@civ-clone/ui-client/lib/stories';
import aPlaceToStand from './art/stories/a-place-to-stand.jpg';
import theLongSlope from './art/stories/the-long-slope.jpg';
import theRiverLost from './art/stories/the-river-lost.jpg';
import threeKingdoms from './art/stories/three-kingdoms.jpg';

// How the campaign is told, before and after each chapter, whichever game is open: on silk and in ink, as the
//  storylines are (`stories.ts`), each chapter under the seal of whoever it is played as.
const styles: StoryStyle[] = [
  {
    topics: ['campaign/three-kingdoms'],
    colours: SILK,
    seal: { text: '漢', lang: 'zh-Hant' },
    pictures: { 'campaign/three-kingdoms': { src: threeKingdoms } },
  },
  {
    topics: ['campaign/three-kingdoms/red-cliffs'],
    colours: SILK,
    seal: { text: LIU_SEAL, lang: 'zh-Hant' },
    pictures: {
      'campaign/three-kingdoms/red-cliffs/briefing': { src: theLongSlope },
      'campaign/three-kingdoms/red-cliffs/won': { src: aPlaceToStand },
      'campaign/three-kingdoms/red-cliffs/lost': { src: theRiverLost },
    },
  },
];

export default styles;
