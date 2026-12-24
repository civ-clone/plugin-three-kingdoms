"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.YuanShao = exports.SunQuan = exports.LiuBei = exports.CaoCao = void 0;
const Civilizations_1 = require("./Civilizations");
const Leader_1 = __importDefault(require("@civ-clone/core-civilization/Leader"));
// A save names a leader by its class, so each is a named class.
class CaoCao extends Leader_1.default {
    static civilization() {
        return Civilizations_1.Wei;
    }
    name() {
        return 'Cao Cao';
    }
}
exports.CaoCao = CaoCao;
class LiuBei extends Leader_1.default {
    static civilization() {
        return Civilizations_1.Shu;
    }
    name() {
        return 'Liu Bei';
    }
}
exports.LiuBei = LiuBei;
class SunQuan extends Leader_1.default {
    static civilization() {
        return Civilizations_1.Wu;
    }
    name() {
        return 'Sun Quan';
    }
}
exports.SunQuan = SunQuan;
class YuanShao extends Leader_1.default {
    static civilization() {
        return Civilizations_1.Hebei;
    }
    name() {
        return 'Yuan Shao';
    }
}
exports.YuanShao = YuanShao;
//# sourceMappingURL=Leaders.js.map