# Using the board

A tour of what the app does, in the order you will meet it.

![Kanban board, dark theme](images/kanban-board.jpg)
*Dark theme, scrolled: the column titles stay in place and a hairline shows where cards pass underneath.*

## The board

- **Columns** are yours to define: the default is To Do, In Progress, Review and Done. Change them from the burger menu → **Columns**.
- **Drag and drop** moves a card between columns or within one. While you drag, the target column is tinted and a card-sized slot opens where the card will land, so what you see is what the file gets. On touch screens (long-press, then drag) the card stays in place, dimmed, while the slot shows where it goes. Each column also has its own **+** button. A card that just moved glows briefly.
- **Started and Finished fill themselves.** Moving a card into the in-progress column sets its Started date, into the done column its Finished date, and moving it out of done clears Finished. The same happens when you change the column in the task form (a date you type there wins), and when an agent moves the task. Dates already there are kept.
- **One scroller:** scroll anywhere and every column moves together. Column titles stay put.
- **Layout:** columns are at least 280px wide, share any extra space (up to 460px each), and the board scrolls sideways when they do not fit.
- **Counters** next to each title show how many tasks a column holds.
- **Cards** are compact: priority dot, ID, title, short description, category, assignees, tags, due date and a progress bar. The due date turns orange within two days of the deadline and red once overdue (finished tasks are never flagged). Click a tag, category, assignee or priority dot to filter. A pencil appears on hover to edit; click the card for its details.

## Tasks

![Task editor](images/task-modal.jpg)
*Creating or editing a task.*

Every task has an auto-generated ID (`TASK-042`) and a title. Everything else is optional:

- **Priority**: Critical, High, Medium or Low by default, and fully customizable (see [File format](file-format.md#priorities)).
- **Category**: one value from your own list.
- **Assigned**: one or more users (`@alice`, `@bob`).
- **Tags**: any number (`#bug`, `#feature`).
- **Blocked by**: the tasks this one waits on. A card shows a lock and the number of those still open (hidden once they are all in the last column or archived). A task in the backlog file counts as open; the details offer a **Move to board** button for it. The details list the blockers and what the task blocks as linked ids, each with its column's icon (finished, archived and unknown ones are faded; hover for the title and column). A `TASK-012` written in a description or note links to that task, archived ones included, which open read-only. Nothing is enforced: a blocked card can still be moved. In the task form, type two or more characters of an id or a title in **Blocked by** to pick from the matching tasks; a bare number and **Enter** adds that task.
- **Dates**: created, started, due and finished.
- **Description**: free text with basic Markdown: `**bold**`, `*italic*`, `` `code` ``, `- lists` and `[links](url)`. The **Basic Markdown** line under the field lists them (hover, tab to it or tap it).
- **Subtasks**: add, edit, delete and tick off in place. A progress bar and a counter ("3/5 subtasks") show where you are.
- **Notes**: free-form text, often used to record the result of the work. The same basic Markdown as the description, plus headings for sections: `#### Result` for a section and `##### Tests` inside one. In the file a task is a `###` heading, so these sit one and two levels below it and the outline holds in any Markdown editor. `#`, `##` and `###` lines in notes stay plain text.

![Task details](images/task-detail.jpg)
*Task details: metadata, tags, description, subtasks you can tick off, and notes.*

Every change is saved the moment you make it. There is no Save button.

## Search and filters

![Filters](images/filters.jpg)
*Four filters beside the search box. Each button shows how many values are active; removable chips list them below.*

- **Search** is always visible in the top bar. It filters as you type, across titles, descriptions and notes, and it understands IDs (`TASK-042`).
- **Four filters**, each a checklist: Tags, Category, User and Priority.
- **Values within one filter are alternatives (OR).** Ticking `feature` and `bug` shows cards that have either.
- **Different filters combine (AND).** `feature or bug` **and** `Frontend or Backend`.
- Search and filters also combine: a card must match both.
- Cards that stay slide to their new spots as you type or change a filter, and the rest fade out, so the board does not jump. With the system's reduce-motion setting on, it changes at once.
- Active values show as chips under the toolbar. Remove one with ✕, or use **Clear all**.
- When the header has no room for them beside the search field, the four buttons collapse into one **Filters** button with a badge.
- Values from archived tasks stay available in the filters and autocomplete.

## Archive

![Archive view](images/archives.jpg)
*The archive: finished tasks, with search and restore.*

Archiving moves a task from `kanban.md` into `archive.md`. It is always a manual choice: nothing is archived on its own.

- Open it from the burger menu → **Archives**, or click or tap the thin **Archives** rail at the right end of the board (shown when the archive has tasks). On a wide screen, hovering or focusing the rail widens it to show the count and where the tasks are kept; on a phone it stays thin. Cards cannot be dropped on it: use a card's **Archive** action. Search the archive with its own search box.
- **Restore** puts a task back in its original column with its metadata intact.
- You can organise the archive in sections (by month or by sprint, for example).

## Several boards

![Board switcher](images/multi-project.jpg)
*The board switcher in the top bar.*

- **A board's name is its `# title`**, the first line of `kanban.md`. Every browser, agent and git sees the same name. A board with no title (or the generator's `# Kanban Board`) shows as *Untitled*, with its folder under the name so several untitled boards can be told apart. Burger menu → **Rename board** rewrites that line and nothing else. A name you gave a project in an older version is written into its `# title` once, the first time you open it.
- **Open boards.** The dropdown in the top bar lists the boards you have open (drafts, folders and web boards), newest first, each with its type, where it lives, and a × to close it. Its footer starts a **New draft board**, opens a folder, or opens a board from a web address. Open boards come back after a reload, and the board you used last reopens. Closing the last open board starts a fresh draft.
- **☰ › Open recent** (it opens on hover, like a native menu) lists the boards you closed, newest first, with when you last opened them. A lock beside a folder means Chrome or Edge wants a new OK before the app may edit it again: picking it asks first, and **Open read-only** shows it without that permission (the status bar then has **Allow edit**). A folder with a "!" is one Firefox or Safari cannot remember between visits: pick it again to open it. **Clear recent** forgets closed folders and web boards, never drafts, since those only live in this browser.
- **Close board** (burger menu) does the same as the × in the dropdown: the board moves to Open recent.
- The **trash icon** beside an Open recent entry forgets a folder or web board; its files stay where they are. On a draft it deletes the draft, after asking, since a draft only lives in this browser.

The bottom of the burger menu links to the Kanban.md website and to its source on GitHub.

## Draft boards

Start a board before you know where it should live, like an untitled document in an editor: burger menu or board dropdown → **New draft board**. Your first visit lands on an empty draft, so you can add tasks right away.

- **Saved as you go.** A draft is saved on every edit, just like a folder board, but in your browser's own storage instead of files. It survives a reload or a closed tab. Drafts are called *Untitled 1*, *Untitled 2*, … until you rename them. The status bar says *Draft · Saved in this browser only*.
- **Save as…** (burger menu, or the button in the status bar) asks for the board's name, writes it as the `# title`, then writes `kanban.md` and `archive.md` into a folder you pick and opens that folder: from then on it is an ordinary folder board and the draft copy is removed. The folder can be called anything, but must not already hold a `kanban.md`, so no board is ever overwritten.
- **Firefox and Safari** cannot write to a folder, so **Save as…** downloads `kanban.md` and `archive.md` instead. Put them in a folder and open it (read-only, or with `kanbanmd serve` to edit). The draft stays until you delete it.
- **Delete draft board** (burger menu) asks first and offers **Save as… first**.
- **Only in this browser.** Clearing the site's data deletes drafts. AI agents, the `kanbanmd` CLI and the MCP server work on files, so they cannot see a draft until you save it to a folder.

## Live editing with other tools

The app picks up changes made outside it (an AI agent, the `kanbanmd` CLI, a text editor, `git pull`) within about two seconds. Your own edits are merged with theirs rather than overwriting them. If you have a task open in the edit form and it changed underneath you, the app asks before replacing it.

Because edits are written as minimal patches, changing one card touches only that card's lines. Git diffs stay small and readable.

## Viewing a board from the web

Add `?board=` and the address of a `kanban.md` to the app's address to open that board read-only. This project's own board, for example: [`app/?board=../board/kanban.md`](https://ashikahmad.github.io/Kanban.md/app/?board=../board/kanban.md). You can also pick **Open from a web address…** in the burger menu or the board dropdown and paste the address into its dialog: a `kanban.md` file, its folder, or a GitHub link to it.

- **Read-only.** You can browse, search, filter, open the archive and share a task. Nothing can be added, moved, edited or archived, and nothing is saved. The status bar at the bottom shows *Read-only*, the address the board comes from and when it was read; the burger menu's folder item switches to a project folder on your device, to edit a board of your own.
- **The address** can be relative to the app (`../board/kanban.md`), a folder (`../board/` means the `kanban.md` in it), or a full `https://` address. A link to a file's page on github.com is turned into the raw file. `archive.md`, and the backlog file if the board names one, are read from the same folder when they exist.
- **Other sites ask first.** A board on the same site as the app opens at once. For a board on any other site, a screen of its own shows the site and the path, and the app contacts that site only if you pick **Open board**. No cookies or referrer are sent. If the download fails, the same screen says why and offers **Try again** (for a network or server error), **Open another address** or **Back to start**.
- **The site has to allow it.** Browsers let a page read another site's files only when that site allows it (CORS). Raw GitHub files (`raw.githubusercontent.com`) and GitHub Pages do. Pages behind a sign-in do not.
- **Any browser.** Viewing needs no folder access, so it also works in Firefox and Safari.
- The board is downloaded when the page opens. Click the read time in the status bar to download it again: the app says *Board updated* or *Already up to date*, and redraws only if something changed.

## Optional features

**Card order.** A card's place in its column is its task's place in the file, so the file reads in the same order as the board in any Markdown viewer. Dragging a card to a spot moves its task block there.

**Housekeeping nudges.** A quiet bar under the header suggests keeping the board small: tasks finished 30+ days ago (button: *Archive done*), backlog tasks older than 90 days, a board over 200 tasks, or a backlog over 100 tasks (button: *Move backlog to its own file*). *Snooze 7 days* hides it, *Dismiss* hides it until the numbers change. It never acts on its own. Change the numbers, or turn it off, in the burger menu → **Housekeeping**.

**Backlog file.** For a very large backlog, tasks in the backlog column can live in their own `backlog.md`, which keeps `kanban.md` small. The column becomes a thin rail with its icon, a count and a vertical name. Click or tap the rail to open the backlog panel, where you can search, send a task to any column, or archive a task. On a wide screen, hovering or focusing the rail widens it to show the count and the file the tasks are kept in; on a phone it stays thin. Dragging a card over the rail widens it too, and dropping the card there moves it to the backlog. Switch it on from the nudge or burger menu → **Backlog file**.

**Sharing a task.** The task details have a **Share** button. It shows a preview of exactly what would be shared (plain text for chat or mail, or the Markdown block that another board can import), with checkboxes to leave out notes and assignees, a **Copy** button, and **Share…** where your browser has a share sheet. The app sends nothing by itself.

## Appearance and language

- **Themes:** layered light and dark themes (the page, columns, cards and menus get lighter the closer they are to you). The theme icon at the right edge offers **Auto** (follows your system), **Light** and **Dark**.
- **Languages:** English, French, German and Simplified Chinese, from the burger menu. Some of the newest interface text is only translated into English and French so far, and falls back to English in the others. The content of your Markdown files stays in whatever language you wrote it.
- **Keyboard:** the app can be used without the mouse. Press **?** for the list, also in the burger menu → **Keyboard shortcuts**.
  - **N** opens a new task, with the cursor already in the title. Type, press **Enter**, and the task is made. **Ctrl+Enter** (**⌘+Enter** on a Mac) saves from any field, including the description and notes. **Enter** in the subtask box adds the subtask. **Esc** closes the form. If something changed, it first asks **Discard changes?**: **Enter** (on Cancel) goes back to the form, **Tab** then **Enter**, or **D**, discards, and **Esc** closes the question. The × and Cancel ask the same way.
  - **/** jumps to search, and **Esc** leaves it.
  - The **arrow keys** (or **H J K L**) move between cards, **Enter** opens a card, **E** edits it (also from its details), and **Shift** with an arrow moves the card to the next column or one place up or down. When a card is selected, **N** makes the new task in its column.
  - In a dropdown (a column or priority in the task form, the language, the filters), typing a letter jumps to the option that starts with it, typing quickly narrows by prefix, and the same letter again goes to the next match.
  - **Esc** closes menus and dialogs.

## The top bar

- **☰ Burger menu** (left): New draft board, Open folder, Open from a web address, Open recent, Save as (drafts), Archives, Columns, Rename board, Close board, Language, a link to the Kanban.md website, and the optional features above.
- **Board switcher** (the open boards), **search** and **filters**.
- **+ Task** creates a task.
- **◐ Theme** (right).
