import * as path from 'path';
import * as fs from 'fs';
import * as vscode from 'vscode';

interface Waypoint {
    name: string;
    latitude: string;
    longitude: string;
}

let waypoints: Waypoint[] = [];

export function initializeTflProvider(context: vscode.ExtensionContext) {
    loadWaypoints();

    const watcher = vscode.workspace.createFileSystemWatcher('**/*.fix');
    watcher.onDidChange(() => loadWaypoints());
    watcher.onDidCreate(() => loadWaypoints());
    watcher.onDidDelete(() => loadWaypoints());
    context.subscriptions.push(watcher);
}

export const tflProvider = vscode.languages.registerCompletionItemProvider('tfl', {
    provideCompletionItems(document: vscode.TextDocument, position: vscode.Position) {
        const completions: vscode.CompletionItem[] = [];

        const previousLineText = position.line > 0 ? document.lineAt(position.line - 1).text.trim() : '';

        if (previousLineText.startsWith('STATIC')
            || previousLineText.match(/^([NS])(\d{3})\.(\d{2})\.(\d{2})\.(\d{3});([EW])(\d{3})\.(\d{2})\.(\d{2})\.(\d{3});$/)
            || previousLineText.match(/^([A-Z]{2,5});([A-Z]{2,5});$/)
        ) {
            // Coords N E
            const coordNECompletion = new vscode.CompletionItem('N...;E...;', vscode.CompletionItemKind.Snippet);
            coordNECompletion.insertText = new vscode.SnippetString('N${1:000}.${2:00}.${3:00}.${4:000};E${5:000}.${6:00}.${7:00}.${8:000};');
            completions.push(coordNECompletion);

            // Coords S W
            const coordSWCompletion = new vscode.CompletionItem('S...;W...;', vscode.CompletionItemKind.Snippet);
            coordSWCompletion.insertText = new vscode.SnippetString('S${1:000}.${2:00}.${3:00}.${4:000};W${5:000}.${6:00}.${7:00}.${8:000};');
            completions.push(coordSWCompletion);

            waypoints.forEach(wp => {
                const item = new vscode.CompletionItem(wp.name, vscode.CompletionItemKind.Reference);
                item.detail = `${wp.latitude};${wp.longitude}`;
                item.documentation = new vscode.MarkdownString(`**${wp.name}**\n\nCoordinates: ${wp.latitude};${wp.longitude}`);
                item.insertText = new vscode.SnippetString(`${wp.name};${wp.name};`);
                completions.push(item);
            });
        } else {
            // Static snippet
            const staticCompletion = new vscode.CompletionItem('STATIC', vscode.CompletionItemKind.Keyword);
            staticCompletion.insertText = new vscode.SnippetString('STATIC;#${1:FFFFFF};${2:1};#${3:FFFFFF};${4:0};');
            staticCompletion.documentation = new vscode.MarkdownString('Section statique');
            completions.push(staticCompletion);
        }

        return completions;
    }
});

function loadWaypoints() {
    waypoints = [];

    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) return;

    workspaceFolders.forEach(folder => {
        const fixPath = path.join(folder.uri.fsPath, 'waypoints.fix');

        if (fs.existsSync(fixPath)) {
            const content = fs.readFileSync(fixPath, 'utf8');
            parseFixFile(content);
        }
    });
}

function parseFixFile(content: string) {
    const lines = content.split('\n');
    const regex = /^([A-Z]{2,5});([NS]\d{3}\.\d{2}\.\d{2}\.\d{3});([EW]\d{3}\.\d{2}\.\d{2}\.\d{3});/;

    lines.forEach(line => {
        line = line.trim();

        if (line.startsWith('//') || line === '') return;

        const match = line.match(regex);
        if (match) {
            waypoints.push({
                name: match[1],
                latitude: match[2],
                longitude: match[3]
            });
        }
    });
}
