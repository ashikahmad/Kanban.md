# Kanban.md Project Board

<!-- Config: Last Task ID: 45 -->
<!-- Format: v3 -->
<!-- Kanban.md board. Format, rules and tools (app, CLI, MCP): https://github.com/ashikahmad/Kanban.md -->

## ⚙️ Configuration

**Columns**: 💡 Ideas (ideas) | 📋 Planned (planned) | 🚀 In Progress (in-progress) | ✅ Done (done)

**Categories**: App, CLI, MCP, Format, Docs, Site

**Users**: @ashikahmad (Ashik Ahmad)

**Priorities**: 🔴 Critical | 🟠 High | 🟡 Medium | 🟢 Low

**Tags**: #app #cli #mcp #format #docs #site #integration #need-help #good-first-issue

---

## Tasks

### TASK-001 | Read-only board from a URL
**Status**: done  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Started**: 2026-10-22  
**Finished**: 2026-12-14  
**Tags**: #app #site  

Open a public board with ?board=<url-to-kanban.md> and view it read-only. Built on a data-source layer: a folder source reads and writes the project folder as today; a web source reads kanban.md, archive.md and the backlog file from the URL and is always read-only. The same layer later carries browser storage (TASK-004) and Save as folder project (TASK-003). Design: docs/design/github-pages-plan.md.
Decisions: same-origin URLs load at once, other hosts ask first; ?board= in the query string; no Reload button or polling for now; remote images in notes are allowed. Works without the File System Access API, so read-only boards also open in Firefox and Safari.

**Subtasks**:
- [x] PR 1: data-source layer and FolderSource, no behaviour change (existing page tests pass, contract test on an in-memory source)
- [x] PR 2: WebSource and ?board= (relative URLs, same-origin loads at once, other hosts ask first)
- [x] PR 2: read-only UI driven by source.writable (no drag, edit, delete, archive, columns, housekeeping; filters, search, archive view and Share kept) and banner
- [x] PR 2: errors (404, CORS, HTML instead of Markdown with github.com blob to raw rewrite, not a board) and a security pass on rendering untrusted files
- [x] PR 2: tests with a fake fetch; strings in English and French (German and Chinese fall back to English, see TASK-018)
- [x] PR 3: site links to the project and demo boards, docs

**Notes**:
Built on branch plan/read-only-url-board in three commits (data sources, web board, site and docs). The security pass found and fixed one injection: the code block label in task text was inserted unescaped. Waiting on review; move to Done once merged.
Result: shipped. ?board= opens a web board read-only (2026-10-22); PR #10 (2026-12-14) gave it a focused screen for the ask, the wait and the error. Docs: docs/using-the-board.md#viewing-a-board-from-the-web.

### TASK-002 | Sample boards menu in the app
**Status**: ideas  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #app #site  

A menu item that opens the demo board and this project board for a quick look. Depends on the read-only URL board.

### TASK-003 | Convert a browser or read-only board to a folder project
**Status**: ideas  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #app  

One-time "Save as folder project" that writes kanban.md and archive.md, with no ongoing sync. Download as files where the folder picker is unavailable.

**Notes**:
Drafts (TASK-004, PR #9) have Save as… to a folder, which covers browser boards. Still open: Save as for a read-only web or picked-folder board.

### TASK-004 | Browser-storage mode
**Status**: done  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Finished**: 2026-12-14  
**Tags**: #app  

Keep a board inside the browser with no folder, which makes the app interactive in Firefox and Safari: edits are kept locally and written to files only when the user chooses ('Save to files'). Needs clear indicators of where the data is and whether it differs from the folder it came from or from the last export; UX notes: sources-ux.md in the git history. Agents can read it only while a tab is open (no bridge yet). Pairs with TASK-035 (open a folder read-only, then make an editable copy) and TASK-003 (save as folder project / download). Design notes: docs/design/browser-storage-plan.md.

**Notes**:
Not doing it for now. Prefer `kanbanmd serve` as described in TASK-037
Result: shipped as draft boards in PR #9. A draft is kept in IndexedDB, opens first on a new visit, works in any browser, and Save as… writes kanban.md and archive.md into a folder (Firefox and Safari download them). Agents cannot see a draft until it is saved. Docs: docs/using-the-board.md#draft-boards.

### TASK-005 | Shared task viewer, editor and exporter page
**Status**: ideas  
**Priority**: Low  
**Category**: Site  
**Created**: 2026-10-22  
**Tags**: #site #app  

A page on the product site for opening a shared task block, editing it, and exporting it.

### TASK-006 | Keyboard shortcuts
**Status**: done  
**Priority**: Medium  
**Category**: App  
**Created**: 2026-10-22  
**Finished**: 2026-12-15  
**Tags**: #app  

Keyboard-first use of the app: N opens a new task with the title focused, / search, ? the shortcut list, arrow keys between cards, Enter opens, E edits, Shift+arrow moves a card, Ctrl/Cmd+Enter saves the form.

### TASK-007 | Export to PDF/HTML and simple statistics charts
**Status**: ideas  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #app  

Printable board and progress charts.

### TASK-008 | Task templates
**Status**: ideas  
**Priority**: Low  
**Category**: Format  
**Created**: 2026-10-22  
**Tags**: #app #format  

Start a task from a predefined set of fields and subtasks.

### TASK-009 | File attachments and @mentions
**Status**: ideas  
**Priority**: Low  
**Category**: Format  
**Created**: 2026-10-22  
**Tags**: #app #format  

Link files to a task and mention people in notes.

### TASK-010 | Deadline reminders
**Status**: ideas  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #app  

A gentle reminder for tasks due soon, without sending anything off the machine.

### TASK-011 | Full offline mode with a service worker
**Status**: done  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Finished**: 2026-12-14  
**Tags**: #app #site  

Installable app that works offline when hosted.

**Notes**:
Result: shipped in PR #9. The hosted app has a manifest, icons and sw.js (network-first page, boards never cached), installs as a PWA and opens offline. kanbanmd.html stays one plain file. Docs: docs/installed-app.md.

### TASK-012 | IDE plugin
**Status**: ideas  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #integration  

View and move tasks from inside an editor, starting with VS Code.

### TASK-013 | Cross-device sync through git or a synced folder
**Status**: ideas  
**Priority**: Low  
**Category**: Format  
**Created**: 2026-10-22  
**Tags**: #format  

Guidance and tooling for keeping a board in sync across machines, without a server.

### TASK-014 | WebMCP: let in-browser agents drive the open tab
**Status**: ideas  
**Priority**: Low  
**Category**: MCP  
**Created**: 2026-10-22  
**Tags**: #mcp  

Expose board tools through the emerging page-level tool API. Support still needs checking.

### TASK-015 | MCP resources and prompts
**Status**: ideas  
**Priority**: Low  
**Category**: MCP  
**Created**: 2026-10-22  
**Tags**: #mcp  

Offer the board and common workflows as MCP resources and prompts, beyond tools.

### TASK-017 | Per-task change attribution
**Status**: ideas  
**Priority**: Low  
**Category**: Format  
**Created**: 2026-10-22  
**Tags**: #format  

An optional Updated field, or marking who (a person or an agent) last changed a task.

### TASK-018 | German and Simplified Chinese translations of the newest interface strings
**Status**: planned  
**Priority**: Medium  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #app #need-help  

New strings added recently exist in English and French only; German and Simplified Chinese fall back to English. Native speakers welcome: strings live in src/scripts/02-i18n.js.

**Notes**:
PR #12 (keyboard shortcuts) added more English and French only strings: the kb.* keys (shortcut list) and discard.* (Discard changes?).

### TASK-019 | Replace the browser confirm/prompt dialogs with in-app ones
**Status**: planned  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #app #good-first-issue  

The native dialogs are inconsistent with the redesigned interface.

### TASK-020 | Age done tasks that have no Finished date in the housekeeping nudge
**Status**: planned  
**Priority**: Low  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #app #good-first-issue  

Done tasks with no Finished date cannot be aged, so they never appear in the "archive done" suggestion.

### TASK-022 | Manual test pass in Chrome with the real folder picker
**Status**: planned  
**Priority**: High  
**Category**: App  
**Created**: 2026-10-22  
**Tags**: #app #need-help  

The automated page checks use a fake in-memory folder; the real File System Access picker needs a person to click through once per release.

### TASK-034 | Revisit the Dependencies section
**Status**: ideas  
**Priority**: Low  
**Category**: Format  
**Created**: 2026-11-03  
**Tags**: #format  

The parser reserves **Links**, **Review** and **Dependencies** as sections that are kept verbatim and cannot be edited (core/board.js, core/patch.js; the page reports them as unsupported). Nothing reads them and the format has no spec for them; they exist so hand-written or imported sections survive the v3 migration. With **Blocked by** now the real way to link tasks, decide: keep the preserved sections as they are, make them editable (and define a format), or drop the support. Questions to answer: do any real boards use them, what would editing look like, and does dropping them risk losing text on old files.

### TASK-040 | Switch boards from the keyboard
**Status**: ideas  
**Priority**: Low  
**Category**: App  
**Created**: 2026-12-15  
**Tags**: #app  

A shortcut for the board switcher and Open recent, following the keyboard shortcuts of TASK-006.

### TASK-041 | Remove Order keys: the file order is the board order
**Status**: done  
**Priority**: Medium  
**Category**: Format  
**Created**: 2026-12-15  
**Finished**: 2026-12-15  
**Tags**: #format #app #cli #mcp  

Order keys are gone, so the file reads in board order in any Markdown editor. Legacy keys are read, and the next write turns them into file order and removes them. See PR #13.

### TASK-042 | Board switcher: names from the # title, open boards, Open recent
**Status**: done  
**Priority**: Medium  
**Category**: App  
**Created**: 2026-12-14  
**Started**: 2026-12-14  
**Finished**: 2026-12-14  
**Tags**: #app  

Boards are named by their # title. The header dropdown lists the open boards (drafts, folders, web boards); ☰ › Open recent lists closed ones with a lock when a folder needs a new OK. Rename board rewrites only the # title line. Docs: docs/using-the-board.md (Several boards).

**Notes**:
Result: shipped in PR #9 with draft boards (TASK-004) and the installable app (TASK-011). Storage is one boards list in IndexedDB; the older recentProjects and drafts lists are copied in once. Strings in en, fr, de and zh_cn. Keyboard access for the switcher is TASK-040.

### TASK-043 | Drop zone while dragging cards
**Status**: done  
**Priority**: Medium  
**Category**: App  
**Created**: 2026-12-15  
**Started**: 2026-12-15  
**Finished**: 2026-12-15  
**Tags**: #app  

While a card is dragged, the target column is tinted and a card-sized slot opens where it will land; the drop puts it in that gap, so the board matches the file. Touch keeps the card in place, dimmed. A moved card glows briefly.

**Notes**:
Result: shipped in PR #16 (src/scripts/08-board.js, 02-board.css, 00-variables.css). Page checks added in test/tools/page-checks.js. Docs: docs/using-the-board.md (The board).

### TASK-044 | Ease the board into place when filtering or searching
**Status**: done  
**Priority**: Medium  
**Category**: App  
**Created**: 2026-12-16  
**Started**: 2026-12-16  
**Finished**: 2026-12-16  
**Tags**: #app  

Filtering or searching no longer makes the board jump: cards that stay slide, cards that leave fade out, returning ones fade in; the chip row opens smoothly. Only cards on screen animate; reduce-motion changes the board at once.

**Notes**:
Result: shipped in PR #17 (src/scripts/08c-board-motion.js, 06-filters.js). Page checks added. Docs: docs/using-the-board.md (Search and filters).

### TASK-045 | Started and Finished dates from every path
**Status**: done  
**Priority**: Medium  
**Category**: App  
**Created**: 2026-12-16  
**Started**: 2026-12-16  
**Finished**: 2026-12-16  
**Tags**: #app #cli #mcp  

A status change sets Started and Finished by the same rule (core datesForStatusChange) from a drag, Shift+arrow, the task form, CLI update/create and MCP save_task/move_task. Docs: docs/using-the-board.md, docs/ai-agents.md.

**Notes**:
Result: drag, Shift+arrow and backlog sends already went through core moveTask since PR #13. The gaps were the task form, create into a column, and CLI/MCP update/create: the page form now calls datesForStatusChange before saving, and createTask/updateTask apply it when the op has autoDates (CLI and MCP set it; the page's diff ops stay exact). Ops also use the local calendar day instead of UTC. Tests: 4 in test/ops.test.mjs, 1 page check; npm test 337 pass, page checks 71 pass.

