"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.map = exports.sites = exports.tileAt = exports.PROJECTION = void 0;
// Made by tools/make-map.js from tools/jing.js: change those and run `npm run map`, not this.
const Forest_1 = __importDefault(require("@civ-clone/base-terrain-forest/Forest"));
const Grassland_1 = __importDefault(require("@civ-clone/base-terrain-grassland/Grassland"));
const Hills_1 = __importDefault(require("@civ-clone/base-terrain-hills/Hills"));
const Jungle_1 = __importDefault(require("@civ-clone/base-terrain-jungle/Jungle"));
const Mountains_1 = __importDefault(require("@civ-clone/base-terrain-mountains/Mountains"));
const Ocean_1 = __importDefault(require("@civ-clone/base-terrain-ocean/Ocean"));
const Plains_1 = __importDefault(require("@civ-clone/base-terrain-plains/Plains"));
const River_1 = __importDefault(require("@civ-clone/base-terrain-river/River"));
const Swamp_1 = __importDefault(require("@civ-clone/base-terrain-swamp/Swamp"));
/**
 * How a place becomes a tile: 8 tiles to a degree both ways, from 110°E at the west edge and 33.5°N at the
 *  north. A tile is some 12 km across.
 */
exports.PROJECTION = {
    west: 110,
    north: 33.5,
    tilesPerDegree: 8,
};
/** The tile a longitude (degrees east) and a latitude (degrees north) fall in. */
const tileAt = (longitude, latitude) => ({
    x: Math.floor((longitude - exports.PROJECTION.west) * exports.PROJECTION.tilesPerDegree),
    y: Math.floor((exports.PROJECTION.north - latitude) * exports.PROJECTION.tilesPerDegree),
});
exports.tileAt = tileAt;
/**
 * The cities the chapter opens with: where each stood, and the tile it is on. That is the tile its place falls
 *  in, or the one beside it where a river runs through that one.
 */
exports.sites = {
    Wancheng: { longitude: 112.55, latitude: 33, x: 20, y: 4 },
    Xiangyang: { longitude: 112.1, latitude: 31.95, x: 16, y: 13 },
    Jiangling: { longitude: 112.2, latitude: 30.4, x: 17, y: 24 },
    Linyuan: { longitude: 111.65, latitude: 29.05, x: 13, y: 35 },
    Linxiang: { longitude: 113.1, latitude: 28.2, x: 24, y: 42 },
    Quanling: { longitude: 111.6, latitude: 26.15, x: 13, y: 59 },
    Chenxian: { longitude: 113.05, latitude: 25.75, x: 24, y: 62 },
    Xiakou: { longitude: 114.4, latitude: 30.45, x: 36, y: 25 },
    Chaisang: { longitude: 115.95, latitude: 29.6, x: 47, y: 31 },
    Nanchang: { longitude: 115.95, latitude: 28.55, x: 47, y: 38 },
};
/**
 * Jing province and the middle Yangtze in 208: 60 by 66 square tiles with an edge on every side, from 110°E to 117.5°E and
 *  from 25.25°N to 33.5°N. It is drawn from geography, by hand, and is approximate.
 *  The Yangtze, the Han below Xiangyang and the Xiang below Linxiang are Ocean: a ship sails them, and an army needs
 *  one to cross.
 *  tools/jing.js is the description it is made from, and says more.
 *
 * Rivers are the terrain River, one tile wide, each running to the sea, a lake or another river, and each tile of
 *  one sharing a side with the next.
 *
 * Its `id` is what a world records and a save keeps: a map that differs in any tile takes another.
 */
exports.map = {
    id: 'three-kingdoms-jing-1',
    topologyId: 'square',
    width: 60,
    height: 66,
    wrap: { x: false, y: false },
    //        0         1         2         3         4         5
    //        012345678901234567890123456789012345678901234567890123456789
    terrain: `
            PPPPGGGPPPHGGHGHGGGPRPPPPPPPGGHHGGPPPPPGGGGPPHGPPPGGPPGGGGHP
            PPPPPPGPPPPPPHGPPPPGRPPPPPPGPPGPGHGGPPPPHGGPGPPPPPGGPPPGHPGP
            GPPPGGPPPPPPPPPPPPPRRGGPPPPPPPPPGHHGGHPPGHHHPPPPGPGPGPGGGPPP
            PPPPPPPPPPPPPPPPPPPRPPGPPPPPPPGHHGHGGGPGGPHGPPPPPGPPPGHGPGPP
            PPPGPPPPPGGPGGPPPPPRPGPPPGPPPGPPGGGGGGGPPPPGPPGGPPPPPPPPPPRR
            RRRRPPGGGHHHGGGPGGGRPPGGHHGPPGPHGHPPGPPPPPPPPGPGGPPPPPPPRRRP
            HMMRRRRRRGGHGGPPPPRRPPGPHHHPGPGGGGPGPPGPPPPPPGPPPPPGPPPRRPPG
            MMHMMHHPRRRRPPPPPPRPPPGPHHHMPPPPPGPGPPPGGGPPPPPPPPHGPRRRGGGH
            MMMMMMHHPPPRRRPPPPRPPPPPHHHMRRRRPGGGGPPRRRRRRRRRRRRRRRPPPHHH
            MMMHMHHMPGGPPRRGGGRPPPPGPHMMMHHRRRRRRRRRGGPPPPPPPPPPPPPGGPGG
            MMMMMMMHMPPPHHRRHRRHHHPGHHMHMHHHFPGGGGGHPGPGGGGGGGGGPHFFGFPG
            MMMMHMMMMHHFHPHRORGPHPGGFGGHHMHHMMMHGPPPHFPPGGGGGPGGPFPFPPGG
            MMMMHHHMMMMHHHHHOOPGPPHHGGRHHMMMMHMMMMPPGPHFGGGPPPHPPPPGGGGG
            MMMMMHHMHMMMMFHHGOOGGFHHFFRRHFHMMMHMMHMHHGHFPGGGFPFFPFGGGGGG
            HHMMMMMHHFFFMMHHGPOGHHFFFHHRPPHMMMMMMMMMHHMMGGPFPPGPPFPGGFPG
            HMMMMHHMHHFHRHHFPFOOHHHHFHFRRHHMMMMMMFHHHMMMHHGPGHGHFHPFFHHF
            MMMMMHMMFHHMRRGHGGFOPPHFHHHHRRHPMMMMMMHMMHHMHHFMHPFPHPFGPHHF
            MMMMHHHHFMHMMRRFFHHOOPPFHHHMMRPHHHMMHMHHHMMMHFHHMMHPFHPPFFPP
            MMMMMHHHHHMMMMRRGFGGOGGFPHHMHRPGFHHFFMMHHMMMMFHHMHFMMHFFGPHP
            OOOOHHHHHMHFPFPRPFPGOOGPGPPPGRGPPGGGGGGGFHMMMMMMMMMMMMGGPPHP
            HMHOOOOHHFHFPPGRPFFGGOOGPFFPPRGGGGGGGGGGGGHMMMMMMMMMMMHGGFPG
            MHHHMHOOMPPFPGGRGGPGGPOOGPPPPRGGGGGGGGGGGGFFFMMMMMMMMMMGGGGF
            MMHHHHMOOFFFHFGRGGGGPGGOOOOOOOOOOOGPGGGGGGPGPHFGMHFHFHMGGGGF
            MHMMHHHMOOOHFHGRGGGGPPGGGGPGGGGGGOOOOOOOGGGGHPPFFHMHFFGFGGOO
            MMMMMMMMGFOOPGGRPGGPGGGPPPSPGGGGGOOOOOOOOGGGGPGFPPGFFGGGOOOO
            MMMMMMMHGGHOOOOOOGGGSSSSSSSGSGGGOOOOGPOOOOGGGGGFPFPGGGGOOOOO
            MMMMMMMMGGFFOOOOOOOGSGSSSSSSSGGOOOOFPFGOOOOGGGGFFGGGGGOOOOGF
            MMHMMMMGGGFPFPPOOOOOSSGSSSSSFPOOOOGPHHPFOOOOOGGFPPPGGOOOOPPF
            MMMMMMMGGFPHHGFFPOOOOGSSSSSPFOOOOGGFGFPPGOOOOOOOGGOOOOOOPFHP
            MMMMMMGGGGFGGFFFGGOOOOOGGFPOOOOOGGGGGFGGGGGOOOOOOOOOOOOGGFHF
            MMMMMFGGGGFGPFPPPPGOOOOOOGOOOOOPFFGGGPPGGPPHPGOOOOOOPGGPFHPG
            MMMPPFGGGPGGGGGGGGPGGOOOOOOOOGGPPGGGGGGGHMHGGPFGGPOGGPGPGPFP
            FHPHGGGGPPHPGGGGGPPGGGSOOOOOGGGGGGGFFHMMMMFGGFGGGOOOGGGFPFGG
            HHHFGGGFGGFPGGGGPPPSGOOOOOOGGFFHHFFFFHHMMHFFGGPGOOOOGFGFGHGP
            PFGGGPFHGGPGGGGGSSGOOOOOOOGGFFFHFHHFHMHMMHHGPPGGOOOOOGGGGPPP
            PPGGPHPPFGGGGGGGRRROOOOOOOGGGFFFFHHFFHHHFPGGGPGGOOOOOFPGPFFP
            FFFGFHHFHGGRRRRRRPSGOOOOOHFGFFFHHFFGFFHMMHGFGPHFGOOOPGGGGHHH
            HFHFFHFFRRRRMGGSGSGRRPGOGGHHHFGGGFHMHHHHFHFHPHHFFOOOGGGGGHHF
            FHHHHFRRRHHHMMGGGGRRGPPOGGFFFFHGFFMMHHHHFFGFHFFGRRFGGGGGHHHG
            HHFFFRRMMHHHMHGFRRRPSFFOFGFHHFFHMHMHHHHHFHFFHHHRRFFGGGGFFHFG
            HHGRRRFHHMHMFHGRRGGGSGGOFFHFGFFMMMMMMFFHFHHHFHRRGGFPGGPPFHHF
            FFRRGHHMHHMMHRRRFFFHFHGOFFGFGGMMMMHFFFFHHHFFFRRGFFFFGGHHFFFF
            FRRFHFMMMHHMRRGGGFHHHHGOGGGFFGMHMMFGGFGHHHGFRRGGGGGGFHHHHGGG
            GRGMHHMMMHMRRHFFFFFHFFGOGFFFGFMHMMGFGGGHFFFFRGGGFFGFFHHHHFFG
            FRFHHHHHHHHRFFFFFFHGPPFOGGPHHFHHHFFGGGFFHHFRRGFFGGGFHFHHHFGF
            RRHHFHHFHHHRHHFHFHFGGGHRFPGHHHHMFFGGFGGHFGFRHFGGGGGHFHHHHGGG
            RFHMHMHFHHRRHHHFHFHGGGFRFGPHFHMHHHFGFGGFHFRRFGFGGGFFFHHHHGGF
            RHHHHMHMHFRHGHFFFFFFGGGRGFFGGHMHMHFGGGGGHHRGHHHFGGGHFHFHHFGF
            GHHHMMMHFRRFGFFHHFHGFGGRGFPGGHMHHMFFFGGGHRRGHFHFGGGHFHFHFFFG
            MMMMMMMMRRFGGFGHHGGGFGRRGHPFGHHHHMFHHFGGGRHHFHFFGGGFFHHHFGGF
            MMMMHMHHRFFFGFFHHPPPFRRGGGHFFFFHHHHHHFFGGRHHGGGFFGGFHHFHFFGF
            MMMMMMMRRFGFFFFFFGFHGRFGPGHGGHFHMHHHHGFGRRHHFFGGGGGFFFHFFHHH
            MMHMMMMRHFGFHHFGGHHHRRHGGGFGGHFFMMHHHGFGRGHHHFFGGGGFGFGGGFFF
            MHHHHMHHFHGGHHGGGFHFRHHHHHFGGFFHMMFHGGGGRGFHHFHGGGFFGGGGGFFH
            HHHHMMFGHGFGGGGGGGRRRRHHHFFGGHHHMMFFHGGRRFGFFHHFFFHFFGFHHHHH
            FHFHHFFGFFGGGGGFRRRGGRRFFFGGFHMMMMFFFGGRFGGHHHHHHFHFGFFHHHFF
            HHHFFHFFFGPGGGGRRGGGGFRRGFFFFFMMMMHHFGFRGGGFHJJHJHHFHFGJJHHF
            FHFFHJFFGGGPFRRRGGPGGFFRGGFFFFMMMMHFHHFRFFGFFHHGFGHFHHGHHJJF
            HHFFHJHGGGGGRRGGFFHGHFRRHGFFFHMMMMGGFHFRFGFFHHHGFHHHHGHHJJHF
            HHFFFHFFGFFRRGGGGJHFFGRGFFHFFMHMMMHFFGFRFFHFFFFFFHGHFHHJHHHG
            MMHFHFFHFRRRGPGGFJHFFGRRFHFFFHMMMMHFGGRRFHFHFFFFFHJJFFHJHHHH
            MHMMHFPHRRFGFFFFFHJHHGGRRRHFFHHMMJFFGFRFGHFFHFFFHFHHHHHHHHHG
            MMMMHHMRRPPFGHFFFJJJHFHFGRRHHMHHMJFFGFRFFFFHFFFFHHFFHGFHHHHH
            MMMMHMRRMMGGHFFFHJGJHHHFHFJHMHMMMJHFHGRGGGHHFFFFHFFHFFFFFHFF
            FFHMMRRHMMMHMMMFHHMMMMMMMMMMHHMMMMHHMMRMHHMHFFFFFFFFHFGJHHFF
            FFHFMMMMHMHHMMMMHHHMMMMMMMMMMHHMMMMHMMMMMHMMMFFFFFFFHHFHHHFF
  `,
    legend: {
        F: Forest_1.default,
        G: Grassland_1.default,
        H: Hills_1.default,
        J: Jungle_1.default,
        M: Mountains_1.default,
        O: Ocean_1.default,
        P: Plains_1.default,
        R: River_1.default,
        S: Swamp_1.default,
    },
};
exports.default = exports.map;
//# sourceMappingURL=map.js.map