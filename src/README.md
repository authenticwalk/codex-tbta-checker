# Developer Guide: `src/tbtaCheckerProvider.ts`

This guide explains the inner workings of the `TBTACheckerProvider` class, focusing on how it validates text with TBTA, displays results, and how it relates to LLM drafting.

## 1. How the Check Feature Works

The core validation logic resides in the `checkWithTBTA` method. It takes a string of text (the target translation) and sends it to the TBTA API.

### Code Example: `checkWithTBTA`

```typescript
private async checkWithTBTA(text: string) {
    try {
        // 1. Validate input
        if (!text || text.trim().length === 0) {
            this._tbtaResults = undefined;
            this.updateWebview();
            return;
        }

        // 2. Construct API URL
        const encodedText = encodeURIComponent(text);
        const url = \`https://editor.tabitha.bible/check?text=\${encodedText}\`;
        
        console.log('[TBTA Checker] Checking text with TBTA API:', text.substring(0, 50) + '...');
        
        // 3. Fetch results
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(\`TBTA API error: \${response.status} \${response.statusText}\`);
        }
        
        // 4. Store results
        const data = await response.json();
        this._tbtaResults = data;
        
        // 5. Update UI
        this.updateWebview();
    } catch (error) {
        console.error('[TBTA Checker] Error checking with TBTA API:', error);
        this._tbtaResults = undefined;
        this.updateWebview();
    }
}
```

**Key Steps:**
1.  **Input Validation**: Ensures text is not empty.
2.  **URL Construction**: Encodes the text and appends it to the query parameter `text`.
3.  **API Call**: Uses the global `fetch` API to hit `https://editor.tabitha.bible/check`.
4.  **State Update**: Stores the JSON response in `this._tbtaResults`.
5.  **UI Refresh**: Calls `this.updateWebview()` to push the new results to the frontend.

## 2. How Results are Shown

Displaying results involves two parts: sending data to the Webview and rendering it with JavaScript inside the Webview.

### Part A: Sending Data (`updateWebview`)

The `updateWebview` method sends a message to the Webview with the current state, including `tbtaResults`.

```typescript
private updateWebview() {
    if (this._view) {
        this._view.webview.postMessage({
            command: 'update',
            verseRef: this._currentVerseRef,
            cellId: this._currentCellId,
            cellContent: this._cellContent,
            tbtaResults: this._tbtaResults, // <--- The API response
        });
    }
}
```

### Part B: Rendering in Webview (HTML/JS)

Inside `_getHtmlForWebview`, the script listens for the `update` message and calls `updateDisplay`.

#### Highlighting Logic (`highlightTargetContent`)

This function parses the tokens from the API response and wraps problematic words in `<span>` tags with specific classes.

```javascript
function highlightTargetContent(text, tokens) {
    // ... (token extraction logic) ...
    
    // Highlight errors (severity 0) and suggestions (severity 2)
    messages.forEach(msg => {
        if (msg.token && msg.token.trim()) {
            // ... (regex construction) ...
            
            if (severity === 0) {
                // Error Red
                highlightedText = highlightedText.replace(regex, '<span class="highlight-error" title="' + titleAttr + '">$1</span>');
            } else if (severity === 2 && label === 'suggest') {
                // Suggestion Yellow
                highlightedText = highlightedText.replace(regex, '<span class="highlight-suggest" title="' + titleAttr + '">$1</span>');
            }
        }
    });
    
    return \`<div>\${highlightedText}</div>\`;
}
```

#### Message List Logic (`renderTBTAMessages`)

This function generates a list of error/suggestion messages below the text editor.

```javascript
function renderTBTAMessages(results) {
    // ... (message extraction) ...
    
    // Render Errors
    if (errors.length > 0) {
        html += '<div style="margin-bottom: 8px;"><strong>Errors:</strong></div>';
        errors.forEach(msg => {
            html += \`
                <div class="message-item message-error">
                    <span class="message-label">Error:</span>
                    <span>\${escapeHtml(msg.message)}</span>
                    ...
                </div>
            \`;
        });
    }
    // ... (Render Suggestions) ...
}
```

## 3. LLM Verse Drafting

**Important:** This extension (`codex-tbta-checker`) does **not** perform LLM drafting itself. 

LLM drafting is a feature of the parent **Codex Editor** extension (specifically the "Translator's Copilot" feature).

### How it works in Codex Editor:
1.  **Configuration**: The user configures an LLM endpoint (e.g., OpenAI or a local server) in the Codex Editor settings.
2.  **Trigger**: The user triggers a draft (e.g., via a command or UI button in the Codex Notebook).
3.  **Execution**: The `codex-editor` extension calls the configured LLM API with the source text and context.
4.  **Result**: The drafted text is inserted into the target cell.

### Interaction with this Extension:
When `codex-editor` updates a cell (manually or via LLM), it fires an event. This extension listens for that event via the `project-accelerate.shared-state-store`.

1.  **Listener**: `setupStateStoreListener` listens for `cellId` changes.
2.  **Fetch**: `fetchCellContent` gets the new content (including any LLM draft).
3.  **Check**: If the content is new, `checkWithTBTA` is called automatically to validate the LLM's draft against TBTA rules.

```typescript
// Inside fetchCellContent
if (contentChanged && newContent.targetContent) {
    await this.checkWithTBTA(newContent.targetContent);
}
```

To enable LLM drafting, you must configure the **Codex Editor** extension settings, not this extension.
