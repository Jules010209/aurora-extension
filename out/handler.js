"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializers = exports.providers = void 0;
const tfl_1 = require("./extensions/tfl");
exports.providers = [
    tfl_1.tflProvider
];
exports.initializers = [
    tfl_1.initializeTflProvider
];
exports.default = exports.providers;
//# sourceMappingURL=handler.js.map