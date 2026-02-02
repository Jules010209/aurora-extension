import * as vscode from 'vscode';

import providers, { initializers } from './handler';

export function activate(context: vscode.ExtensionContext) {
    initializers.forEach(init => init(context));

    context.subscriptions.push(...providers);
}

export function deactivate() { }
