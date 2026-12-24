"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.roster = void 0;
const Leaders_1 = require("./Leaders");
const Civilizations_1 = require("./Civilizations");
const Aggressive_1 = __importDefault(require("@civ-clone/base-leader-trait-aggression/Aggression/Aggressive"));
const Civilized_1 = __importDefault(require("@civ-clone/base-leader-trait-militarism/Militarism/Civilized"));
const Expansionist_1 = __importDefault(require("@civ-clone/base-leader-trait-development/Development/Expansionist"));
const Friendly_1 = __importDefault(require("@civ-clone/base-leader-trait-aggression/Aggression/Friendly"));
const Militaristic_1 = __importDefault(require("@civ-clone/base-leader-trait-militarism/Militarism/Militaristic"));
const Normal_1 = __importDefault(require("@civ-clone/base-leader-trait-aggression/Aggression/Normal"));
const Perfectionist_1 = __importDefault(require("@civ-clone/base-leader-trait-development/Development/Perfectionist"));
exports.roster = [
    {
        civilization: Civilizations_1.Wei,
        leaders: [[Leaders_1.CaoCao, [Aggressive_1.default, Expansionist_1.default, Militaristic_1.default]]],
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
        civilization: Civilizations_1.Hebei,
        leaders: [[Leaders_1.YuanShao, [Aggressive_1.default, Perfectionist_1.default, Militaristic_1.default]]],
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
        civilization: Civilizations_1.Shu,
        leaders: [[Leaders_1.LiuBei, [Friendly_1.default, Perfectionist_1.default, Civilized_1.default]]],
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
        civilization: Civilizations_1.Wu,
        leaders: [[Leaders_1.SunQuan, [Normal_1.default, Expansionist_1.default, Civilized_1.default]]],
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
exports.default = exports.roster;
//# sourceMappingURL=roster.js.map