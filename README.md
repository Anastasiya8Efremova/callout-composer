# Callout Composer

A visual editor for Obsidian callouts. Build a single callout or a whole tree of nested ones with paragraphs, tables, code, and formulas, without typing `>` markers by hand. Callout Composer writes plain Markdown into your note, so the result stays editable by hand.

> **Not in the Obsidian community plugin list yet.** See [Installation](#installation) for two ways to install it today.

![Creating a callout from selected text](asset/gifs/01-create-callout.gif)

## Features

- **Simple and nested callouts**: create one callout or a tree. Add sibling or child callouts, nest, outdent, reorder, duplicate, and delete them.
- **Content blocks**: paragraphs, tables, code, and formulas, with dedicated table and formula editors. Drag blocks to reorder them, or move them to another callout.
- **Callout types**: built-in types, plus types from your theme, CSS snippets, and Callout Manager. Mark favorites and hide the ones you never use.
- **Formatting**: bold, italic, strikethrough, highlight colors, inline code and math, headings, lists, tasks, quotes, note links, web links, images, dates, and your own custom paragraph actions.
- **Search and multi-select**: search the callout tree, and Ctrl/Cmd+click to select several callouts or blocks at once.
- **Preview and drafts**: preview the result before saving. If you close the editor with unsaved changes, you can restore them as a draft the next time you open that callout.
- **Interface language**: English or Russian, following your Obsidian language.

## How to use it

### Create a callout

Select some text or place the cursor in a note, then do one of the following:

- Click the **Open Callout Composer** ribbon icon.
- Run **Create callout tree** from the command palette.
- Right-click and choose **Create callout**.

The composer opens with a single callout. Nesting is optional. When you save, the result is inserted at the cursor or replaces the selected text.

### Edit a callout

Put the cursor inside an existing callout and run **Edit callout at cursor**, or click the edit button on the callout itself (a pencil by default). You can also right-click and choose **Edit callout**. The composer opens that callout together with everything nested inside it.

![Editing nested callouts](asset/gifs/02-nested-callouts.gif)

### Work with content blocks

A callout can hold paragraphs, tables, code, and formulas. Drag blocks to reorder them, or use the block toolbar to move them to another callout, merge text blocks, duplicate, or delete.

![Editing content blocks](asset/gifs/03-content-blocks.gif)

## Installation

Callout Composer is not yet available in Obsidian's community plugin browser. Until it is, install it manually or with BRAT.

**Requirements:** Obsidian 1.5.0 or newer, desktop only (Windows, macOS, Linux). Mobile is not supported.

### Option 1: Install with BRAT (recommended, updates automatically)

1. In Obsidian, go to **Settings → Community plugins**, turn off **Restricted mode**, then browse for and install **BRAT** (Obsidian42 - BRAT). Enable it.
2. Open the command palette and run **BRAT: Add a beta plugin for testing**.
3. Paste the repository address: `https://github.com/Anastasiya8Efremova/callout-composer`
4. Click **Add Plugin**, then enable **Callout Composer** in **Settings → Community plugins**.

BRAT will check for new versions and can update the plugin for you.

### Option 2: Install manually

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/Anastasiya8Efremova/callout-composer/releases/latest).
2. In your vault, create the folder `.obsidian/plugins/callout-composer/` and put the three files in it.
3. In Obsidian, go to **Settings → Community plugins**, turn off **Restricted mode**, and click the reload button (or restart Obsidian).
4. Enable **Callout Composer** in the plugin list.

> The `.obsidian` folder is hidden by default. Turn on "show hidden files" in your file manager to see it.

## Commands

Open the command palette (Ctrl/Cmd+P) to run these. You can also assign hotkeys to them in **Settings → Hotkeys**.

| Command | What it does |
| --- | --- |
| **Create callout tree** | Opens the composer to create a callout at the cursor or selection. |
| **Edit callout at cursor** | Opens the composer for the callout under the cursor. |
| **Undo last change in Callout Composer** | Undoes the last change. Available only while the composer is open. |
| **Redo last change in Callout Composer** | Redoes the last undone change. Available only while the composer is open. |
| **Format: …** | Applies a formatting action (for example, **Format: Bold**). Available only while a text field in the composer is active. |

Other entry points: the **ribbon icon** opens the composer in create mode, the **edit button** on a callout opens it in edit mode, and the note's right-click menu has **Create callout** and **Edit callout**.

## Keyboard shortcuts

These work inside the composer.

| Shortcut | Action |
| --- | --- |
| `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z` | Undo / redo in text, code, formula, and table fields, or in the callout tree. |
| `Enter` | Continue a list, add a table row, or jump to the next tree-search match. |
| `Shift+Enter` | Insert a plain line break, or jump to the previous tree-search match. |
| `Tab` / `Shift+Tab` | Indent / outdent a list item, or move between table cells. |
| `↑` / `↓` | Move through tree-search matches. |
| Arrow keys in a table | Move between cells. |
| `Ctrl/Cmd+click` | Select several callouts or content blocks. |
| `[[` | Open the note picker to insert a link. |
| `Esc` | Close search, pickers, and menus. Cancel a block move or merge. |

## Limitations

- This is an early version (0.1.x). Expect rough edges.
- Desktop only.
- Callouts with non-standard spacing between `>` markers are left untouched, so their nesting is not broken.
- If a callout cannot be matched unambiguously (for example, several identical blocks in a list), use **Edit callout at cursor** instead of the edit button.

## Privacy and disclosures

- **No network access.** Callout Composer makes no network requests, collects no telemetry, shows no ads, and needs no account or payment.
- **Your notes stay in your vault.** The plugin only reads and changes the note you are editing, and only when you save from the composer. It never touches files outside your vault.
- **Vault file lists.** To power the note picker (`[[`) and the image picker, the plugin lists the notes and image files in your vault. This list is used only inside the picker and is not stored or sent anywhere.
- **Clipboard.** The plugin reads and writes the system clipboard only when you use its copy and paste buttons in the composer.
- **Drafts.** Unsaved changes are kept as drafts in `.obsidian/plugins/callout-composer/drafts.json` inside your vault. Drafts older than 7 days are dropped automatically. If that file cannot be written, Obsidian's local storage is used as a fallback.
- **Free and open source.** Callout Composer is free to use and published under the MIT license.

## About how this plugin was made

Callout Composer was built with the help of AI models ("vibe coding"). I do not fully understand every part of the code, so I test the plugin by using it on real notes. If you find a bug or something that behaves strangely, please report it. Bug reports with a short example note help me the most.

## Feedback and bug reports

Please open an [issue on GitHub](https://github.com/Anastasiya8Efremova/callout-composer/issues). Include your Obsidian version, your operating system, your theme if it is not the default one, and the steps that cause the problem. A screenshot or a small example callout makes it much easier to reproduce.

## License

MIT. See [LICENSE](LICENSE).
