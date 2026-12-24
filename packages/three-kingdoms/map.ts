import Desert from '@civ-clone/base-terrain-desert/Desert';
import { FixedMap } from '@civ-clone/core-scenario';
import Forest from '@civ-clone/base-terrain-forest/Forest';
import Grassland from '@civ-clone/base-terrain-grassland/Grassland';
import Hills from '@civ-clone/base-terrain-hills/Hills';
import Jungle from '@civ-clone/base-terrain-jungle/Jungle';
import Mountains from '@civ-clone/base-terrain-mountains/Mountains';
import Ocean from '@civ-clone/base-terrain-ocean/Ocean';
import Plains from '@civ-clone/base-terrain-plains/Plains';
import River from '@civ-clone/base-terrain-river/River';

/**
 * A PLACEHOLDER, made up and not traced from anything: 40 by 30 square tiles with an edge on every side, shaped only
 *  loosely like China. The sea is to the east and south-east, mountains and hills fill the west, the north is open
 *  plain with a patch of desert, and two great rivers run west to east: the Yellow River along rows 7 to 9 and the
 *  Yangtze along rows 18 and 19, with a branch south through the wide western basin, which mountains shut in on
 *  three sides. A bay of the eastern sea reaches in between the rivers, so that the middle of the plain has a coast.
 *  Shorter rivers pass the capitals that the great ones miss, as rivers are where a city's trade comes from: one past Ye
 *  into the Yellow River, one past Xuchang to the bay, and two in the west, to Chengdu and past Nanzheng.
 *  A proper map replaces it.
 *
 * Its `id` is what a world records and a save keeps, so the proper map takes another id.
 */
export const map: FixedMap = {
  id: 'three-kingdoms-test-map',
  topologyId: 'square',
  width: 40,
  height: 30,
  wrap: { x: false, y: false },
  //        0         1         2         3
  //        0123456789012345678901234567890123456789
  terrain: `
            MMMHHPPDDDPPGPPPGPPGPPPGPPGPPGPPGPPOOOOO
            MMMHPPDDDDPPGPGPPGPPGPGPPGPPGPGPPGPOOOOO
            MMHHPDDDPPGPPGPPHPPGPPGPGPPGGPGPPGOOOOOO
            MMHHPPDPPGPPHHPGPPGPGGPGPPGPGGPGPOOOOOOO
            MMMHHPPPGPPHHPGPGPGPGGPGGPGPGGPOOOOOOOOO
            MMMHHPGPPGHHPGPGGPGPGGPGGPGGPGOOOOOOOOOO
            MMMMHHPGPHHPGGPGPGGPGPGGPGPGGPGOOOOOOOOO
            MMMMHHHPRRHPGPGGPGPGGRGGPGPGRRRROOOOOOOO
            MMMMMHHRRPRRRPGPGGPGPRPGGRRRRGPGGPGOOOOO
            MMMMMHHHPGPGRRRRRRRRRRRRRRPGPGGPHPGPOOOO
            MMMMMMHHHPGPGPGGPGPGGPGPGPGGPGPGHHPGOOOO
            MMMMMMHHHHPGGPGPGHPGPGGPGGPGPGGOOOOOOOOO
            MMMMMMMHHHHPGPGGHHGPGGPGPGGPOOOOOOOOOOOO
            MMMMMHHGPGPGHHGPGPGGPGRRRRRROOOOOOOOOOOO
            MMMMHHGPGGPGPHHFPGPGPGFGPGPGGPOOOOOOOOOO
            MMMHHGPGGPGGPGHFFGPGGPGPFGPGPGGPOOOOOOOO
            MMMHGPGGPGPRGPHHFGPGFGPGGPGFGPGPGOOOOOOO
            MMHHPGGPGGPRGPGHHFGPGGPFGPGPGGPGPOOOOOOO
            MMHGPGPGRRRRPGHHRRRRRPGPGGPFGPGGPGOOOOOO
            MMHPGGPGPRGPRRRRRGPGRRRRRRRRRRRRRROOOOOO
            MMHHGPGGPRPGGPHHFGPGFGPGPGFGPGPGOOOOOOOO
            MMMHGPGPGRGPGPHFFGPGGFPGFGPGFPGPOOOOOOOO
            MMMHHGPGPRPGPHFFGPGFGPGFFGPGFGPGOOOOOOOO
            MMMMHHGPGRGPHHFGPGFGPFGPGFFPGFGOOOOOOOOO
            MMMMMHHGPGPHFFJGPFGPFJGPFGFJGPOOOOOOOOOO
            MMMMMMHHHGHFFJJFGPJFGPFJFGPJFOOOOOOOOOOO
            MMMMMMMMMHHFJJFJGFJJFGJFJGFJOOOOOOOOOOOO
            MMMMMMMMMMHHFJJFJJFGJJFJJFJOOOOOOOOOOOOO
            MMMMMMMMMMMHHFJJFJJFJJFJJOOOOOOOOOOOOOOO
            MMMMMMMMMMMMHHFJJFJJFJOOOOOOOOOOOOOOOOOO
  `,
  legend: {
    D: Desert,
    F: Forest,
    G: Grassland,
    H: Hills,
    J: Jungle,
    M: Mountains,
    O: Ocean,
    P: Plains,
    R: River,
  },
};

export default map;
