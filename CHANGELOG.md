# Changelog

## Unreleased

### Added: Bengali, and translations anyone can help with

- The interface is now in Bengali (বাংলা) too. A browser set to Bengali opens in it, or pick it under ☰ › Language.
- The strings moved out of the code into `src/locales/<language>.json`, one flat file per language, ready for [Hosted Weblate](https://hosted.weblate.org/) so people can translate in their browser. [Translating](docs/translating.md) explains how to help or add a language.
- The language menu lists every language the app has strings for, each in its own script.
- A browser set to Chinese (China), `zh-CN`, now opens in Simplified Chinese instead of English, and the app uses the browser's whole list of preferred languages, not only the first. The page's `lang` follows the chosen language, so the browser picks the right fonts.

## 2.2.0 (2026-12-16)

### Fixed: design review of the board switcher, drafts, open-from-URL and keyboard work

- Cancel buttons said "Don't open" in every board dialog (Save as, Rename, Delete draft, the folder dialogs). They say Cancel again; only the shared-board screen says Don't open.
- On phones the board dropdown opened off the left edge of the screen. It now stays inside the window wherever the header puts the switcher.
- The installed app's title bar takes the header's colour, light or dark, instead of bright blue. The unfinished window-controls-overlay mode is gone from the manifest.
- **Open from a web address…** asks in the app's own dialog, with the reason under the field when an address is refused. Save as names a folder that already has a board in a dialog that offers another folder, instead of a browser alert.
- **☰ › Close board** replaces Remove from list and does what the dropdown's × does. Each Open recent entry has a trash icon: a folder or web board is forgotten (files untouched), a draft is deleted after asking. Open recent opens on hover, and Clear recent only shows when there is something to clear.
- The served board is marked as the current one in the dropdown, and the dropdown and burger menu use the same "Open folder" wording.
- Moving a card with Shift+arrow is announced to screen readers, with where it went ("TASK-003 moved to In Progress, 2 of 7").
- The discard dialog says **Keep editing** and shows that D discards. Dialogs keep the destructive button on the left and the safe choice in the primary spot. Deleting a draft says "one task" or that an empty draft loses nothing.
- The keyboard shortcuts dialog uses one key column for every section, so descriptions no longer wrap.
- Save as and Allow edit in the status bar read as actions. In dark mode the drop slot sits a shade darker, so it no longer looks like a blank card.

### Added: headings in notes that keep the file's outline

- In a task's notes, `#### Heading` starts a subsection and `##### Heading` a part inside it. The task view shows them as headings. The task itself is `###` in `kanban.md`, so the file reads as one outline in any Markdown editor too.
- `#`, `##` and `###` lines in notes stay plain text in the app: in the file they would look like a column or a task of their own.
- The Notes hint, the file-format doc, the guide for AI agents and the example boards now use `#### Result` style headings. Older notes with bold labels (`**Result**:`) show as before; nothing is rewritten.

### Fixed: task form polish

- In the task form, a date field with no date shows its dd/mm/yyyy hint in the faint placeholder color, like the other fields' hints, instead of in full text color. A field with a date keeps the normal color.
- The date fields' calendar icon is drawn in the same muted style as the dropdown chevrons and lines up with them, so it no longer sits with extra space on its right.
- **Blocked by** shows the same chevron as the other dropdowns, in the same spot, instead of the browser's small black triangle.
- **Blocked by** suggests tasks only once you have typed two characters, so clicking into it on a big board no longer opens a long list of every task. The hint under the field says so. Typing a single id digit and pressing Enter still adds that task.
- Pressing Enter in **Blocked by** no longer adds the same task twice.
- Button labels (Cancel, + Add, Create, the Tags / Category / User / Priority filters, the language picker in ☰ and the rest) sit on the button's vertical center. Most system fonts drew them a pixel or two high; the app now measures the font once at start and evens it out.
- The fourth date field no longer pokes out of the form's right edge when the form is narrow.
- In dropdowns (Column, Priority and the like), the selected option shows a check at its right edge, so it stays clear while you hover another row.
- In the board switcher, the hover and current-board highlight covers the whole row, × included, instead of stopping short of it.
- **Description** and **Notes** both end with a quiet *Basic Markdown* line (the app reads a subset, not all of Markdown). Hover it, tab to it, or tap it to see what is supported, every example written as you would type it: `**bold**`, `*italic*`, `` `code` ``, `- lists`, `[links](url)`, and for Notes `**Subsections**:`. Description has always shown Markdown on the card and in the task view, but the form never said so.

### Changed: filtering and search ease the board into place

- Picking or clearing a filter, or typing in the search, no longer makes the board jump. Cards that stay slide to their new spots, cards that no longer match fade out where they were, and cards that come back fade in. The motion is short and quiet (under a fifth of a second).
- The row of filter chips opens and closes smoothly instead of pushing the columns down at once, and a new chip fades in.
- The archive suggestion bar keeps a gap from the filter chips above it.
- Only cards on screen are animated, so a board with thousands of cards stays fast. With the system's reduce-motion setting on, the board changes at once, as before.

### Fixed: Started and Finished dates are the same from every path

- Changing a task's column in the task form now sets Started and Finished as a drag or Shift+arrow does, and so does creating a task straight into in-progress or done. A date typed in the form wins.
- CLI `update --status` / `create --status` and MCP `save_task` follow the same rule as `move` / `move_task`. One function in the core (`datesForStatusChange`) decides it for the page, the CLI and the MCP server.
- Dates written by the CLI and MCP server use your local calendar day, as the page does, instead of the UTC day (which was a day off near midnight).

### Added: a drop zone while dragging cards

- While you drag a card, the column it would land in is tinted and a card-sized slot (a thin card outline, a shade darker than the column) opens at the exact spot. Letting go puts the card in that gap, so what you see is what the file gets. Outside the columns the gap goes back to where the card came from.
- The whole column takes a drop, its title row included.
- On touch (long-press, then drag) the card stays in place, dimmed, and the gap shows where it will go.
- A card that just moved, by a drop or Shift+arrow, glows briefly where it landed.

### Removed: Order keys (manual card order)

The file order is the board order again, so a board reads the same in any Markdown editor as in the app.

- A card's place in its column is its task's place in `kanban.md`. Dragging a card moves its task block there. The app no longer asks "Remember the order of your cards?", and the **Manual order** and **Reset order by task id** menu items are gone.
- **Boards that already have `**Order**` lines keep their order.** The app, the CLI and the MCP server still read the keys, and the next save puts the task blocks in the order the keys showed and removes the lines. That save is a one-time larger diff.
- CLI and MCP: `sort` / `sort_tasks` keep only `--mode blocks` (sort the file by task id). The modes `ids`, `positions` and `clear` are refused with a pointer. `order` is no longer a task field in `update`, `create`, `get_board` rows or the MCP schemas, and `get_config` no longer reports `manualOrder`.
- The trade-off: moving a task to a specific spot rewrites its block (a larger git diff for a task with long notes) instead of changing one line.

### Added: keyboard-first task creation and board shortcuts

- **N** opens the new task form with the cursor in the title, so a task is **N**, type, **Enter**. **Ctrl/⌘+Enter** saves from any field, **Enter** in the subtask box adds the subtask, and **Esc** closes the form (asking **Discard changes?** first if something changed).
- **/** jumps to search, **?** lists the shortcuts (also ☰ › **Keyboard shortcuts**).
- Arrow keys or **H J K L** move between cards, **Enter** opens one, **E** edits it, and **Shift** with an arrow moves the card to the next column or one place up or down. One card is in the Tab order, so a large board is still one Tab stop.
- New strings are in English and French; German and Chinese fall back to English (TASK-018).

### Changed: opening a board from a web address

- Opening `?board=` from another site now shows one focused screen: the site and path with **Open board** / **Don't open**, then *Opening board…* while it downloads, then the board or a clear error with **Try again**, **Open another address** or **Back to start**. It no longer stacks on top of the welcome screen.

### Added: board switcher, draft boards and an installable app

- **Draft boards.** The first visit opens an empty *Untitled* board kept in the browser, so the app works at once, in any browser. **Save as…** names it and writes `kanban.md` and `archive.md` into a folder (Firefox and Safari download the two files). Drafts can be deleted, with **Save as… first** offered.
- **Board switcher.** Boards are named by their `# title`. The header dropdown lists the open boards (drafts, folders, web boards) with where each lives and a × to close it; ☰ › **Open recent** lists closed ones, with a lock when the browser wants a new OK to edit a folder. **Rename board** rewrites only the `# title` line.
- **Installable app.** The hosted app at ashikahmad.github.io/Kanban.md/app/ has a manifest, icons and a service worker, so it installs as an app and opens offline. Boards are never cached. `kanbanmd.html` stays one plain file. See `docs/installed-app.md`.
