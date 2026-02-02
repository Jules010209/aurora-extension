"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const handler_1 = require("./handler");
function activate(context) {
    handler_1.initializers.forEach(init => init(context));
    context.subscriptions.push(...handler_1.default);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map