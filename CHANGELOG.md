# Changelog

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
