# Changelog

## Unreleased

### Added: headings in notes that keep the file's outline

- In a task's notes, `#### Heading` starts a subsection and `##### Heading` a part inside it. The task view shows them as headings. The task itself is `###` in `kanban.md`, so the file reads as one outline in any Markdown editor too.
- `#`, `##` and `###` lines in notes stay plain text in the app: in the file they would look like a column or a task of their own.
- The Notes hint, the file-format doc and the guide for AI agents now use `#### Result` style headings. Older notes with bold labels (`**Result**:`) show as before; nothing is rewritten.

### Fixed: task form polish

- In the task form, a date field with no date shows its dd/mm/yyyy hint in the faint placeholder color, like the other fields' hints, instead of in full text color. A field with a date keeps the normal color.
- The date fields' calendar icon is drawn in the same muted style as the dropdown chevrons and lines up with them, so it no longer sits with extra space on its right.
- **Blocked by** shows the same chevron as the other dropdowns, in the same spot, instead of the browser's small black triangle.
- **Blocked by** suggests tasks only once you have typed two characters, so clicking into it on a big board no longer opens a long list of every task. The hint under the field says so. Typing a single id digit and pressing Enter still adds that task.
- Pressing Enter in **Blocked by** no longer adds the same task twice.
- Button labels (Cancel, + Add, Create, the Tags / Category / User / Priority filters and the rest) sit on the button's vertical center. Most system fonts drew them a pixel or two high; the app now measures the font once at start and evens it out.
- The fourth date field no longer pokes out of the form's right edge when the form is narrow.
- In dropdowns (Column, Priority and the like), the selected option shows a check at its right edge, so it stays clear while you hover another row.
- ☰ › **Open recent** opens on hover with a mouse, like a desktop submenu, and closes a moment after the pointer leaves. A click still opens it and keeps it open; on touch and narrow screens it works by tap as before.
- **Clear recent** shows only when Open recent lists a board.
- **Description** and **Notes** both end with a quiet *Basic Markdown* line (the app reads a subset, not all of Markdown). Hover it, tab to it, or tap it to see what is supported, every example written as you would type it: `**bold**`, `*italic*`, `` `code` ``, `- lists`, `[links](url)`, and for Notes `**Subsections**:`. Description has always shown Markdown on the card and in the task view, but the form never said so.

### Changed: filtering and search ease the board into place

- Picking or clearing a filter, or typing in the search, no longer makes the board jump. Cards that stay slide to their new spots, cards that no longer match fade out where they were, and cards that come back fade in. The motion is short and quiet (under a fifth of a second).
- The row of filter chips opens and closes smoothly instead of pushing the columns down at once, and a new chip fades in.
- The archive suggestion bar keeps a gap from the filter chips above it.
- Only cards on screen are animated, so a board with thousands of cards stays fast. With the system's reduce-motion setting on, the board changes at once, as before.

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
