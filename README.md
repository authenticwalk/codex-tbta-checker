# Codex TBTA Checker

A VS Code extension that integrates the [TBTA (The Bible Translator's Assistant)](https://tabitha.bible/) checker into the Codex translation environment. This extension allows translators to validate their work against TBTA's rules directly within VS Code.

## Features

- **Real-time Validation**: Checks translation drafts against TBTA rules as you work.
- **Integrated Webview**: Displays validation results, errors, and suggestions in a dedicated side panel.
- **Context Awareness**: Automatically detects the current verse reference and cell ID from the Codex environment.
- **Codex Integration**: Fetches source and target text directly from the Codex project.
- **Interactive Highlighting**: Highlights errors and suggestions within the text for easy identification.

## Architecture & How It Works

The extension operates as a Webview Provider (`TBTACheckerProvider`) that interacts with several components:

1.  **State Store Integration**:
    - Listens to `project-accelerate.shared-state-store` for changes in:
        - `verseRef`: The current verse reference being edited.
        - `cellId`: The unique ID of the current translation cell.
    - This ensures the checker always shows results for the active segment.

2.  **Codex Editor Integration**:
    - Uses `project-accelerate.codex-editor-extension` to fetch the actual text content (source and target) for the current `cellId`.
    - Command used: `codex-editor-extension.getTranslationPairFromProject`.

3.  **TBTA API**:
    - Sends the target text to `https://editor.tabitha.bible/check` for validation.
    - Receives a list of tokens with associated messages (errors, suggestions).

4.  **Webview UI**:
    - Renders the source text and an editable target text area.
    - Highlights problematic tokens based on the API response.
    - Displays a list of errors and suggestions below the text.
    - Supports basic editing and copying of the corrected text.

## Requirements

This extension depends on the following extensions to function correctly:

- **Codex Editor Extension** (`project-accelerate.codex-editor-extension`): Required to fetch translation data.
- **Shared State Store** (`project-accelerate.shared-state-store`): Required to track the user's current position (verse/cell).

## Extension Settings

Currently, this extension does not contribute any specific settings.

## Development Setup

### Prerequisites
- Node.js
- pnpm (recommended) or npm

### Installation
1.  Clone the repository.
2.  Run `pnpm install` to install dependencies.

### Running in VS Code
1.  Open the project in VS Code.
2.  Press `F5` to launch the **Extension Development Host**.

### Running in Codex Application
To debug this extension within the custom Codex application:
1.  Ensure the Codex application is installed (e.g., `/Applications/Codex.app`).
2.  Select the **"Run Extension in Codex"** launch configuration in the Run and Debug view.
3.  Press `F5`.

### Packaging

To package the extension into a `.vsix` file for distribution:

1.  Ensure dependencies are installed:
    ```bash
    pnpm install
    ```
2.  Compile the extension:
    ```bash
    pnpm run compile
    ```
3.  Package the extension:
    ```bash
    npx vsce package
    ```
    This will create a `.vsix` file in the project root (e.g., `codex-tbta-checker-0.0.1.vsix`).

## Known Issues
- The extension relies on specific API versions of the dependent extensions. Ensure you have compatible versions installed.

## Release Notes

### 0.0.1
- Initial release.
- Basic integration with TBTA API.
- Support for Codex State Store and Editor.
