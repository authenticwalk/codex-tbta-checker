/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ([
/* 0 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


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
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.activate = activate;
exports.deactivate = deactivate;
// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
const vscode = __importStar(__webpack_require__(1));
const tbtaCheckerProvider_1 = __webpack_require__(2);
// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
function activate(context) {
    // Use the console to output diagnostic information (console.log) and errors (console.error)
    // This line of code will only be executed once when your extension is activated
    console.log('Congratulations, your extension "codex-tbta-checker" is now active!');
    // Register the TBTA Checker webview provider
    const tbtaCheckerProvider = new tbtaCheckerProvider_1.TBTACheckerProvider(context);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(tbtaCheckerProvider_1.TBTACheckerProvider.viewType, tbtaCheckerProvider));
    // The command has been defined in the package.json file
    // Now provide the implementation of the command with registerCommand
    // The commandId parameter must match the command field in package.json
    const disposable = vscode.commands.registerCommand('codex-tbta-checker.helloWorld', () => {
        // The code you place here will be executed every time your command is executed
        // Display a message box to the user
        vscode.window.showInformationMessage('Hello World from codex-tbta-checker!');
    });
    // Register refresh command for the toolbar
    const refreshDisposable = vscode.commands.registerCommand('codex-tbta-checker.refresh', () => {
        tbtaCheckerProvider.refresh();
    });
    context.subscriptions.push(disposable, refreshDisposable);
}
// This method is called when your extension is deactivated
function deactivate() { }


/***/ }),
/* 1 */
/***/ ((module) => {

module.exports = require("vscode");

/***/ }),
/* 2 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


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
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.TBTACheckerProvider = void 0;
const vscode = __importStar(__webpack_require__(1));
class TBTACheckerProvider {
    _context;
    static viewType = 'codex-tbta-checker.tbtaCheckerView';
    _view;
    _stateStoreListener;
    _currentVerseRef;
    _currentCellId;
    _cellContent;
    _tbtaResults;
    _pollingInterval;
    constructor(_context) {
        this._context = _context;
    }
    resolveWebviewView(webviewView, context, _token) {
        this._view = webviewView;
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [
                this._context.extensionUri
            ]
        };
        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);
        // Set up state store listener
        this.setupStateStoreListener();
        // Handle messages from the webview
        webviewView.webview.onDidReceiveMessage(async (message) => {
            switch (message.command) {
                case 'refresh':
                    this.updateWebview();
                    return;
                case 'checkText':
                    // User edited text, check with TBTA API
                    if (message.text !== undefined) {
                        await this.checkWithTBTA(message.text);
                    }
                    return;
            }
        }, null, this._context.subscriptions);
        // Send initial state
        this.updateWebview();
    }
    async setupStateStoreListener() {
        try {
            const extensionId = 'project-accelerate.shared-state-store';
            const extension = vscode.extensions.getExtension(extensionId);
            if (!extension) {
                console.warn(`[TBTA Checker] Extension ${extensionId} not found. State store features will not work.`);
                this.updateWebview();
                return;
            }
            const api = await extension.activate();
            if (!api || !api.storeListener) {
                console.warn(`[TBTA Checker] Extension ${extensionId} does not expose storeListener API.`);
                this.updateWebview();
                return;
            }
            // Listen for verseRef changes
            const verseRefDispose = api.storeListener('verseRef', (value) => {
                console.log('[TBTA Checker] VerseRef change detected:', value);
                this._currentVerseRef = value;
                this.updateWebview();
            });
            // Listen for cellId changes
            const cellIdDispose = api.storeListener('cellId', async (value) => {
                console.log('[TBTA Checker] CellId change detected:', value);
                this._currentCellId = value;
                if (value?.cellId) {
                    await this.fetchCellContent(value.cellId);
                }
                else {
                    this._cellContent = undefined;
                }
                this.updateWebview();
            });
            // Store dispose functions
            this._stateStoreListener = () => {
                verseRefDispose();
                cellIdDispose();
            };
            // Get initial state
            if (api.getStoreState) {
                try {
                    this._currentVerseRef = await api.getStoreState('verseRef');
                    this._currentCellId = await api.getStoreState('cellId');
                    if (this._currentCellId?.cellId) {
                        await this.fetchCellContent(this._currentCellId.cellId);
                    }
                }
                catch (error) {
                    console.warn('[TBTA Checker] Error getting initial state:', error);
                }
            }
            // Start polling for database updates
            this.startPolling();
            this.updateWebview();
        }
        catch (error) {
            console.error('[TBTA Checker] Failed to initialize state store listener:', error);
            this.updateWebview();
        }
    }
    async fetchCellContent(cellId) {
        try {
            // Try to get the codex-editor extension
            const codexExtension = vscode.extensions.getExtension('project-accelerate.codex-editor-extension');
            if (!codexExtension) {
                console.warn('[TBTA Checker] Codex editor extension not found');
                this._cellContent = undefined;
                return;
            }
            // Execute the command to get translation pair
            const translationPair = await vscode.commands.executeCommand('codex-editor-extension.getTranslationPairFromProject', cellId);
            if (translationPair) {
                const newContent = {
                    cellId: cellId,
                    sourceContent: translationPair.sourceCell?.content || '',
                    targetContent: translationPair.targetCell?.content || '',
                };
                // Only update if content changed
                const contentChanged = !this._cellContent ||
                    this._cellContent.targetContent !== newContent.targetContent ||
                    this._cellContent.sourceContent !== newContent.sourceContent;
                this._cellContent = newContent;
                console.log('[TBTA Checker] Fetched cell content:', this._cellContent);
                // If target content changed, check with TBTA API
                if (contentChanged && newContent.targetContent) {
                    await this.checkWithTBTA(newContent.targetContent);
                }
            }
            else {
                this._cellContent = undefined;
                this._tbtaResults = undefined;
                console.log('[TBTA Checker] No translation pair found for cellId:', cellId);
            }
        }
        catch (error) {
            console.error('[TBTA Checker] Error fetching cell content:', error);
            this._cellContent = undefined;
        }
    }
    async checkWithTBTA(text) {
        try {
            if (!text || text.trim().length === 0) {
                this._tbtaResults = undefined;
                this.updateWebview();
                return;
            }
            // Encode the text for URL
            const encodedText = encodeURIComponent(text);
            const url = `https://editor.tabitha.bible/check?text=${encodedText}`;
            console.log('[TBTA Checker] Checking text with TBTA API:', text.substring(0, 50) + '...');
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`TBTA API error: ${response.status} ${response.statusText}`);
            }
            const data = await response.json();
            this._tbtaResults = data;
            console.log('[TBTA Checker] TBTA API response received');
            this.updateWebview();
        }
        catch (error) {
            console.error('[TBTA Checker] Error checking with TBTA API:', error);
            this._tbtaResults = undefined;
            this.updateWebview();
        }
    }
    startPolling() {
        // Clear any existing interval
        if (this._pollingInterval) {
            clearInterval(this._pollingInterval);
        }
        // Poll every 1 second
        this._pollingInterval = setInterval(async () => {
            if (this._currentCellId?.cellId) {
                await this.fetchCellContent(this._currentCellId.cellId);
            }
        }, 1000);
    }
    stopPolling() {
        if (this._pollingInterval) {
            clearInterval(this._pollingInterval);
            this._pollingInterval = undefined;
        }
    }
    updateWebview() {
        if (this._view) {
            this._view.webview.postMessage({
                command: 'update',
                verseRef: this._currentVerseRef,
                cellId: this._currentCellId,
                cellContent: this._cellContent,
                tbtaResults: this._tbtaResults,
            });
        }
    }
    _getHtmlForWebview(webview) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>TBTA Checker</title>
    <style>
        body {
            font-family: var(--vscode-font-family);
            font-size: var(--vscode-font-size);
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
            padding: 16px;
            margin: 0;
        }
        .container {
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
        .section {
            padding: 12px;
            background-color: var(--vscode-editor-background);
            border: 1px solid var(--vscode-panel-border);
            border-radius: 4px;
        }
        .section-title {
            font-weight: 600;
            margin-bottom: 8px;
            color: var(--vscode-textLink-foreground);
        }
        .section-content {
            font-family: var(--vscode-editor-font-family);
            word-break: break-word;
        }
        .empty-state {
            color: var(--vscode-descriptionForeground);
            font-style: italic;
        }
        .verse-ref {
            font-weight: 500;
            color: var(--vscode-textLink-foreground);
        }
        .cell-id {
            font-family: monospace;
            font-size: 0.9em;
            color: var(--vscode-textPreformat-foreground);
        }
        .uri {
            font-size: 0.85em;
            color: var(--vscode-descriptionForeground);
            margin-top: 4px;
            word-break: break-all;
        }
        .highlight-error {
            background-color: var(--vscode-inputValidation-errorBackground);
            border-bottom: 2px solid var(--vscode-inputValidation-errorBorder);
            padding: 2px 0;
        }
        .highlight-suggest {
            background-color: var(--vscode-inputValidation-warningBackground);
            border-bottom: 2px solid var(--vscode-inputValidation-warningBorder);
            padding: 2px 0;
        }
        .message-list {
            margin-top: 8px;
        }
        .message-item {
            padding: 6px 8px;
            margin: 4px 0;
            border-radius: 3px;
            font-size: 0.9em;
        }
        .message-error {
            background-color: var(--vscode-inputValidation-errorBackground);
            border-left: 3px solid var(--vscode-inputValidation-errorBorder);
        }
        .message-suggest {
            background-color: var(--vscode-inputValidation-warningBackground);
            border-left: 3px solid var(--vscode-inputValidation-warningBorder);
        }
        .message-label {
            font-weight: 600;
            margin-right: 6px;
        }
        .loading {
            color: var(--vscode-descriptionForeground);
            font-style: italic;
        }
        .editable-content {
            width: 100%;
            min-height: 60px;
            padding: 8px;
            font-family: var(--vscode-editor-font-family);
            font-size: var(--vscode-font-size);
            color: var(--vscode-input-foreground);
            background-color: var(--vscode-input-background);
            border: 1px solid var(--vscode-input-border);
            border-radius: 4px;
            resize: vertical;
            box-sizing: border-box;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .editable-content:focus {
            outline: none;
            border-color: var(--vscode-focusBorder);
        }
        .editable-content.dirty {
            border-color: var(--vscode-inputValidation-warningBorder);
            background-color: var(--vscode-inputValidation-warningBackground);
        }
        .editable-content[contenteditable="true"] {
            cursor: text;
        }
        .content-actions {
            display: flex;
            gap: 8px;
            margin-top: 8px;
        }
        .btn {
            padding: 6px 12px;
            border: none;
            border-radius: 3px;
            cursor: pointer;
            font-size: 0.9em;
            font-weight: 500;
        }
        .btn-primary {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
        }
        .btn-primary:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        .btn-secondary {
            background-color: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        .btn-secondary:hover {
            background-color: var(--vscode-button-secondaryHoverBackground);
        }
        .dirty-indicator {
            display: inline-block;
            margin-left: 8px;
            padding: 2px 6px;
            background-color: var(--vscode-inputValidation-warningBackground);
            color: var(--vscode-inputValidation-warningForeground);
            border-radius: 3px;
            font-size: 0.85em;
            font-weight: 500;
        }
        .editable-content:empty:before {
            content: attr(data-placeholder);
            color: var(--vscode-input-placeholderForeground);
            pointer-events: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="section">
            <div class="section-title">Current Verse Reference</div>
            <div class="section-content" id="verseRef">
                <div class="empty-state">No verse reference selected</div>
            </div>
        </div>
        <div class="section">
            <div class="section-title">Current Cell ID</div>
            <div class="section-content" id="cellId">
                <div class="empty-state">No cell selected</div>
            </div>
        </div>
        <div class="section">
            <div class="section-title">Source Content</div>
            <div class="section-content" id="sourceContent">
                <div class="empty-state">No source content available</div>
            </div>
        </div>
        <div class="section">
            <div class="section-title">
                Target Content
                <span class="dirty-indicator" id="dirtyIndicator" style="display: none;">Unsaved changes</span>
            </div>
            <div class="section-content">
                <div 
                    id="targetContent" 
                    class="editable-content" 
                    contenteditable="true"
                    spellcheck="false"
                    data-placeholder="No target content available"
                ></div>
                <div class="content-actions">
                    <button class="btn btn-primary" id="copyButton" style="display: none;">Copy Plain Text</button>
                </div>
            </div>
        </div>
        <div class="section" id="tbtaSection" style="display: none;">
            <div class="section-title">TBTA Check Results</div>
            <div class="section-content" id="tbtaMessages">
                <div class="empty-state">No check results available</div>
            </div>
        </div>
    </div>
    <script>
        const vscode = acquireVsCodeApi();
        
        const verseRefEl = document.getElementById('verseRef');
        const cellIdEl = document.getElementById('cellId');
        const sourceContentEl = document.getElementById('sourceContent');
        const targetContentEl = document.getElementById('targetContent');
        const tbtaSectionEl = document.getElementById('tbtaSection');
        const tbtaMessagesEl = document.getElementById('tbtaMessages');
        const dirtyIndicatorEl = document.getElementById('dirtyIndicator');
        const copyButtonEl = document.getElementById('copyButton');
        
        let lastSeenCellId = null;
        let originalTargetContent = '';
        let debounceTimer = null;
        let isDirty = false;

        function updateDisplay(data) {
            // Update verse reference
            if (data.verseRef) {
                verseRefEl.innerHTML = \`
                    <div class="verse-ref">\${data.verseRef.verseRef}</div>
                    <div class="uri">\${data.verseRef.uri}</div>
                \`;
            } else {
                verseRefEl.innerHTML = '<div class="empty-state">No verse reference selected</div>';
            }

            // Update cell ID
            if (data.cellId) {
                cellIdEl.innerHTML = \`
                    <div class="cell-id">\${data.cellId.cellId}</div>
                    <div class="uri">\${data.cellId.uri}</div>
                \`;
            } else {
                cellIdEl.innerHTML = '<div class="empty-state">No cell selected</div>';
            }

            // Update cell content
            if (data.cellContent) {
                if (data.cellContent.sourceContent) {
                    sourceContentEl.innerHTML = \`<div>\${escapeHtml(data.cellContent.sourceContent)}</div>\`;
                } else {
                    sourceContentEl.innerHTML = '<div class="empty-state">No source content available</div>';
                }

                // Check if cellId changed - if so, reset dirty state and update content
                const currentCellId = data.cellId?.cellId || null;
                if (currentCellId !== lastSeenCellId) {
                    lastSeenCellId = currentCellId;
                    originalTargetContent = data.cellContent.targetContent || '';
                    isDirty = false;
                    updateDirtyState();
                    
                    // Update contenteditable div with new content
                    if (data.cellContent.targetContent) {
                        setContentWithHighlighting(targetContentEl, data.cellContent.targetContent, data.tbtaResults);
                        copyButtonEl.style.display = 'inline-block';
                    } else {
                        targetContentEl.textContent = '';
                        copyButtonEl.style.display = 'none';
                    }
                } else if (!isDirty && data.cellContent.targetContent !== originalTargetContent) {
                    // Content changed from database, update if not dirty
                    originalTargetContent = data.cellContent.targetContent || '';
                    setContentWithHighlighting(targetContentEl, originalTargetContent, data.tbtaResults);
                } else if (data.tbtaResults && data.tbtaResults.tokens && !isDirty) {
                    // TBTA results updated, re-apply highlighting if not dirty
                    const currentText = getPlainText(targetContentEl);
                    if (currentText === originalTargetContent) {
                        setContentWithHighlighting(targetContentEl, currentText, data.tbtaResults);
                    }
                }
            } else {
                sourceContentEl.innerHTML = '<div class="empty-state">No source content available</div>';
                targetContentEl.textContent = '';
                copyButtonEl.style.display = 'none';
                lastSeenCellId = null;
                originalTargetContent = '';
                isDirty = false;
                updateDirtyState();
            }

            // Update TBTA results
            if (data.tbtaResults) {
                tbtaSectionEl.style.display = 'block';
                tbtaMessagesEl.innerHTML = renderTBTAMessages(data.tbtaResults);
            } else {
                tbtaSectionEl.style.display = 'none';
            }
        }

        function highlightTargetContent(text, tokens) {
            // Extract all messages from tokens recursively
            const messages = [];
            const tokenMap = new Map();
            
            function extractMessages(tokens, parentToken = null) {
                if (!tokens || !Array.isArray(tokens)) return;
                
                tokens.forEach((token, index) => {
                    const tokenKey = parentToken ? \`\${parentToken.token}-\${index}\` : \`\${index}\`;
                    tokenMap.set(tokenKey, token);
                    
                    if (token.messages && token.messages.length > 0) {
                        token.messages.forEach(msg => {
                            messages.push({
                                token: token.token,
                                type: token.type,
                                severity: msg.severity || 0,
                                label: msg.label || 'info',
                                message: msg.message || '',
                                tokenKey: tokenKey
                            });
                        });
                    }
                    
                    if (token.sub_tokens) {
                        extractMessages(token.sub_tokens, token);
                    }
                });
            }
            
            extractMessages(tokens);
            
            // Build highlighted HTML
            let highlightedText = escapeHtml(text);
            
            // Simple approach: highlight words that have messages
            messages.forEach(msg => {
                if (msg.token && msg.token.trim()) {
                    const tokenText = escapeHtml(msg.token.trim());
                    const severity = msg.severity || 0;
                    const label = msg.label || 'info';
                    
                    // Only highlight if it's an error (severity 0) or suggestion (severity 2)
                    if (severity === 0) {
                        // Error - use error highlighting
                        const specialChars = '[.*+?^$' + '{' + '}()|[\\]\\\\]';
                        const escapedToken = tokenText.replace(new RegExp(specialChars, 'g'), '\\\\$&');
                        const regex = new RegExp('(' + escapedToken + ')', 'gi');
                        const titleAttr = escapeHtml(msg.message);
                        highlightedText = highlightedText.replace(regex, '<span class="highlight-error" title="' + titleAttr + '">$1</span>');
                    } else if (severity === 2 && label === 'suggest') {
                        // Suggestion - use warning highlighting  
                        const specialChars = '[.*+?^$' + '{' + '}()|[\\]\\\\]';
                        const escapedToken = tokenText.replace(new RegExp(specialChars, 'g'), '\\\\$&');
                        const regex = new RegExp('(' + escapedToken + ')', 'gi');
                        const titleAttr = escapeHtml(msg.message);
                        highlightedText = highlightedText.replace(regex, '<span class="highlight-suggest" title="' + titleAttr + '">$1</span>');
                    }
                }
            });
            
            return \`<div>\${highlightedText}</div>\`;
        }

        function renderTBTAMessages(results) {
            if (!results || !results.tokens) {
                return '<div class="empty-state">No check results available</div>';
            }
            
            const messages = [];
            
            function extractAllMessages(tokens) {
                if (!tokens || !Array.isArray(tokens)) return;
                
                tokens.forEach(token => {
                    if (token.messages && token.messages.length > 0) {
                        token.messages.forEach(msg => {
                            messages.push({
                                token: token.token,
                                type: token.type,
                                severity: msg.severity || 0,
                                label: msg.label || 'info',
                                message: msg.message || ''
                            });
                        });
                    }
                    
                    if (token.sub_tokens) {
                        extractAllMessages(token.sub_tokens);
                    }
                });
            }
            
            extractAllMessages(results.tokens);
            
            if (messages.length === 0) {
                return '<div class="empty-state">No issues found</div>';
            }
            
            const errors = messages.filter(m => m.severity === 0);
            const suggestions = messages.filter(m => m.severity === 2 && m.label === 'suggest');
            
            let html = '<div class="message-list">';
            
            if (errors.length > 0) {
                html += '<div style="margin-bottom: 8px;"><strong>Errors:</strong></div>';
                errors.forEach(msg => {
                    html += \`
                        <div class="message-item message-error">
                            <span class="message-label">Error:</span>
                            <span>\${escapeHtml(msg.message)}</span>
                            <span style="color: var(--vscode-descriptionForeground); font-size: 0.85em; margin-left: 8px;">
                                (token: "\${escapeHtml(msg.token || '')}")
                            </span>
                        </div>
                    \`;
                });
            }
            
            if (suggestions.length > 0) {
                html += '<div style="margin-top: 12px; margin-bottom: 8px;"><strong>Suggestions:</strong></div>';
                suggestions.forEach(msg => {
                    html += \`
                        <div class="message-item message-suggest">
                            <span class="message-label">Suggestion:</span>
                            <span>\${escapeHtml(msg.message)}</span>
                            <span style="color: var(--vscode-descriptionForeground); font-size: 0.85em; margin-left: 8px;">
                                (token: "\${escapeHtml(msg.token || '')}")
                            </span>
                        </div>
                    \`;
                });
            }
            
            html += '</div>';
            return html;
        }

        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        function getPlainText(element) {
            return element.textContent || element.innerText || '';
        }

        function setContentWithHighlighting(element, text, tbtaResults) {
            if (!text) {
                element.textContent = '';
                return;
            }
            
            if (tbtaResults && tbtaResults.tokens) {
                // Apply highlighting
                element.innerHTML = highlightTargetContent(text, tbtaResults.tokens);
            } else {
                // Plain text
                element.textContent = text;
            }
        }

        function updateDirtyState() {
            if (isDirty) {
                targetContentEl.classList.add('dirty');
                dirtyIndicatorEl.style.display = 'inline-block';
            } else {
                targetContentEl.classList.remove('dirty');
                dirtyIndicatorEl.style.display = 'none';
            }
        }

        function debounceCheck(text) {
            if (debounceTimer) {
                clearTimeout(debounceTimer);
            }
            
            debounceTimer = setTimeout(() => {
                vscode.postMessage({
                    command: 'checkText',
                    text: text
                });
            }, 500); // 500ms debounce
        }

        // Handle contenteditable changes
        targetContentEl.addEventListener('input', (e) => {
            const newValue = getPlainText(targetContentEl);
            const isNowDirty = newValue !== originalTargetContent;
            
            if (isNowDirty !== isDirty) {
                isDirty = isNowDirty;
                updateDirtyState();
            }
            
            // Debounce TBTA check
            if (newValue.trim().length > 0) {
                debounceCheck(newValue);
            }
        });

        // Handle copy button
        copyButtonEl.addEventListener('click', () => {
            const textToCopy = getPlainText(targetContentEl);
            if (textToCopy) {
                // Copy plain text (no HTML)
                navigator.clipboard.writeText(textToCopy).then(() => {
                    // Show brief feedback
                    const originalText = copyButtonEl.textContent;
                    copyButtonEl.textContent = 'Copied!';
                    setTimeout(() => {
                        copyButtonEl.textContent = originalText;
                    }, 2000);
                }).catch(err => {
                    console.error('Failed to copy:', err);
                });
            }
        });

        // Listen for messages from the extension
        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.command) {
                case 'update':
                    updateDisplay(message);
                    break;
            }
        });

        // Request initial state
        vscode.postMessage({ command: 'refresh' });
    </script>
</body>
</html>`;
    }
    async refresh() {
        if (this._view) {
            if (this._currentCellId?.cellId) {
                await this.fetchCellContent(this._currentCellId.cellId);
            }
            this.updateWebview();
            vscode.window.showInformationMessage('TBTA Checker refreshed');
        }
    }
    dispose() {
        this.stopPolling();
        if (this._stateStoreListener) {
            this._stateStoreListener();
        }
    }
}
exports.TBTACheckerProvider = TBTACheckerProvider;


/***/ })
/******/ 	]);
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module is referenced by other modules so it can't be inlined
/******/ 	var __webpack_exports__ = __webpack_require__(0);
/******/ 	module.exports = __webpack_exports__;
/******/ 	
/******/ })()
;
//# sourceMappingURL=extension.js.map