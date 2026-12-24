"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const register_1 = __importDefault(require("./register"));
exports.register = register_1.default;
// The plugin loader imports this for its side effects, after Civilization's rules: everything goes into the default
//  game.
(0, register_1.default)();
exports.default = register_1.default;
//# sourceMappingURL=index.js.map