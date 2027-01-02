"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.mechanicsOf = exports.settingOf = exports.settings = void 0;
const register_1 = __importStar(require("./register"));
exports.register = register_1.default;
Object.defineProperty(exports, "mechanicsOf", { enumerable: true, get: function () { return register_1.mechanicsOf; } });
const setting_1 = __importDefault(require("./redCliffs/setting"));
// What a set's own package opens in a game: the whole of China, or a chapter of the campaign. Loading this package
//  registers nothing, as every set has it.
exports.settings = [register_1.CHINA, setting_1.default];
/** The setting of this id. */
const settingOf = (id) => {
    const found = exports.settings.find((setting) => setting.id === id);
    if (found === undefined) {
        throw new TypeError(`The Three Kingdoms has no setting '${id}'.`);
    }
    return found;
};
exports.settingOf = settingOf;
exports.default = register_1.default;
//# sourceMappingURL=index.js.map