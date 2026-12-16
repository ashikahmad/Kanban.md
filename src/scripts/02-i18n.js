        // ===== TRANSLATION SYSTEM =====
        let currentLanguage = 'en'; // Default language

        const translations = {
            en: {
                // Page title
                'page.title': 'Kanban.md',

                // Header
                'header.title': 'Kanban.md',
                'header.renameProject': 'Rename project',
                'header.deleteProject': 'Remove project from list',
                'header.folder': 'Open folder…',
                'header.folderAnother': 'Open another folder…',
                'header.folderReadOnly': 'Open folder (read-only)…',
                'header.backToService': 'Back to served board',
                'header.openUrl': 'Open from a web address…',
                'draft.new': "New draft board",
                'draft.saveAs': "Save as…",
                'draft.discard': "Discard untitled board",
                'draft.untitled': "Untitled",
                'draft.notSaved': "Not saved",
                'draft.where': "This board is kept in this browser only. Save it to a folder to keep it as files that agents and git can use.",
                'draft.created': "Started {name}. It is saved in this browser until you save it to a folder.",
                'draft.saved': "Saved to {folder}. This board now lives in the folder, and the draft copy is gone from this browser.",
                'draft.downloaded': "Downloaded the board's files. Put them in a folder and open it to keep editing them there. The untitled board stays here until you discard it.",
                'draft.folderHasBoard': "The folder \"{folder}\" already has a kanban.md. Choose an empty folder, or one without a board, so nothing is overwritten.",
                'draft.folderHasBoardTitle': "This folder already has a board",
                'draft.pickAnother': "Choose another folder…",
                'draft.confirmDiscard': "Discard \"{name}\"?\n\nIt is not saved anywhere else, so its tasks will be lost.",
                'draft.discarded': "Untitled board discarded",
                'draft.storageError': "The browser's storage is not available, so untitled boards cannot be kept.",
                'draft.status': "Draft",
                'draft.statusText': "Saved in this browser only. Clearing site data deletes it.",
                'draft.introTitle': "You're on a draft board",
                'draft.introText': "Add tasks right away. Everything saves in this browser as you go. When you want real kanban.md files, use Save as… to put the board in a folder.",
                'draft.introFolder': "Open a folder instead",
                'status.folder': "Folder",
                'board.label': "Board",
                'board.choose': "Boards",
                'board.untitled': "Untitled",
                'board.openBoards': "Open boards",
                'board.hint': "Closed boards move to ☰ › Open recent. Kanban.md reopens the board you used last.",
                'board.close': "Close {name}",
                'board.closeHint': "Close (stays in Open recent)",
                'board.closed': "{name} closed. Find it under ☰ › Open recent.",
                'board.subDraft': "Draft in this browser",
                'board.subWeb': "{place} · read-only",
                'board.subPicked': "{name} · read-only",
                'board.subServed': "{path} · kanbanmd serve",
                'board.recent': "Open recent",
                'board.recentEmpty': "Boards you close show up here.",
                'board.clearRecent': "Clear recent",
                'board.recentCleared': "Recent list cleared. Closed drafts stay, since they only live in this browser.",
                'board.needsPerm': "Needs permission to edit",
                'board.pickAgain': "Pick the folder again",
                'board.rename': "Rename board",
                'board.renameLabel': "Name",
                'board.renameConfirm': "Rename",
                'board.renameHint': "Changes the `# title` at the top of kanban.md, so every browser, agent and git sees the same name.",
                'board.renameHintDraft': "Saved as the `# title` of this draft. Save as… keeps it in kanban.md.",
                'board.renamed': "Board renamed",
                'board.deleteDraft': "Delete draft board",
                'board.closeBoard': "Close board",
                'board.forget': "Remove {name} from Open recent",
                'board.forgetDraft': "Delete draft {name}",
                'board.forgotten': "{name} removed from Open recent. Its files are untouched.",
                'board.deleteTitle': "Delete {name}?",
                'board.deleteText': "This draft lives only in this browser, so its {count} tasks will be gone for good. Save it as files first if you might want it later.",
                'board.deleteTextOne': "This draft lives only in this browser, so its one task will be gone for good. Save it as files first if you might want it later.",
                'board.deleteTextClosed': "This draft lives only in this browser, so its tasks will be gone for good.",
                'board.deleteTextEmpty': "This draft has no tasks yet, so nothing is lost.",
                'board.deleteConfirm': "Delete draft",
                'board.saveFirst': "Save as… first",
                'board.deleted': "{name} deleted",
                'board.dialogClose': "Close",
                'perm.title': "Allow editing {name}?",
                'perm.text': "Kanban.md remembers this folder, but your browser wants a fresh OK before it can save to {folder} again. Chrome shows its own prompt next.",
                'perm.allow': "Allow edit",
                'perm.readOnly': "Open read-only",
                'perm.status': "Read-only until you allow editing",
                'perm.openedReadOnly': "Opened read-only. Allow edit from the status bar any time.",
                'lost.title': "Pick {name} again",
                'lost.text': "This browser can't remember folders between visits. Pick {folder} again to open it. In Chrome or Edge it would reopen with one click.",
                'lost.pick': "Pick folder…",
                'saveAs.title': "Save “{name}” as files",
                'saveAs.intro': "Kanban.md writes `kanban.md` and `archive.md` into a folder you choose, then keeps saving there. Agents and git can use the files from then on.",
                'saveAs.nameLabel': "Board name",
                'saveAs.nameHint': "Written as the `# title` at the top of kanban.md. The folder can be called anything.",
                'saveAs.pickNote': "Pick an empty folder, or one without a kanban.md. Your browser asks once for permission to edit it.",
                'saveAs.choose': "Choose folder…",
                'saveAs.downloadIntro': "This browser can't write to a folder, so Save as downloads the board's two files instead.",
                'saveAs.downloadNote': "Keep them together in one folder. To edit them later, open that folder in Chrome or Edge, or run `kanbanmd serve` in it.",
                'saveAs.download': "Download files",
                'saveAs.downloaded': "kanban.md and archive.md are in your Downloads.",
                'saveAs.downloadedKeep': "The draft stays here in the browser, so you can keep working. Later edits are not in the downloaded files until you save again.",
                'saveAs.keepWorking': "Keep working",
                'saveAs.done': "Done",
                'welcome.newBoard': "Or start an untitled board and save it later",
                'welcome.openUrl': 'Or open a board from a web address',
                'header.home': 'Kanban.md website',
                'header.source': 'Source on GitHub',
                'header.newTask': 'Task',
                'header.archives': 'Archives',
                'header.columns': 'Columns',
                'menu.language': 'Language',
                'menu.theme': 'Theme',
                'menu.themeAuto': 'Auto',
                'menu.themeLight': 'Light',
                'menu.themeDark': 'Dark',
                'kb.menu': 'Keyboard shortcuts',
                'kb.title': 'Keyboard shortcuts',
                'kb.board': 'Board',
                'kb.newTask': 'New task (in the column of the selected card)',
                'kb.search': 'Search',
                'kb.help': 'Show these shortcuts',
                'kb.close': 'Close a menu or dialog',
                'kb.cards': 'Cards',
                'kb.or': 'or',
                'kb.navigate': 'Move between cards',
                'kb.open': 'Open the card',
                'kb.edit': 'Edit the card (also in its details)',
                'kb.moveColumn': 'Move the card to the column on the left or right',
                'kb.moveRow': 'Move the card up or down',
                'kb.form': 'Task form',
                'kb.formSave': 'Save, from a one-line field',
                'kb.formSaveAny': 'Save, from any field',
                'kb.formNext': 'Next field',
                'kb.formClose': 'Close (asks first if something changed)',
                'discard.title': 'Discard changes?',
                'discard.text': 'Your changes to this task are not saved.',
                'discard.discard': 'Discard',
                'discard.keep': "Keep editing",
                'discard.hint': "Press D to discard.",
                'kb.done': 'Done',
                'kb.newTaskTip': 'New task (N)',
                'filters.title': 'Filters',

                // Filters
                'filters.tags': 'Tags:',
                'filters.category': 'Category:',
                'filters.user': 'User:',
                'filters.priority': 'Priority:',
                'filters.select': 'Select...',
                'filters.add': '+',
                'filters.clearAll': 'Clear all',
                'filters.search': 'Search in tasks...',
                'filters.searchClear': '',

                // Welcome screen
                'welcome.title': 'Welcome!',
                'welcome.description': 'Select the folder containing your Markdown files (kanban.md and archive.md)',
                'welcome.start': 'Get Started',
                'welcome.howItWorks': 'How does it work?',
                'welcome.step1': 'Click "Get Started" above',
                'welcome.step2': 'Select the folder containing your Markdown files',
                'welcome.step3': 'The app automatically loads kanban.md',
                'welcome.step4': 'Manage your tasks visually with Kanban',
                'welcome.step5': 'Changes are saved to Markdown files',
                'welcome.browserWarning': 'Editing a folder needs Chrome 86+, Edge 86+ or Opera 72+. In other browsers (Firefox, Safari) you can open a folder or a web address read-only.',

                // Task detail modal
                'taskDetail.title': 'Task Details',
                'taskDetail.close': 'Close',
                'taskDetail.delete': 'Delete',
                'taskDetail.archive': 'Archive',
                'taskDetail.edit': 'Edit',

                // Task form modal
                'taskForm.newTask': 'New Task',
                'taskForm.editTask': 'Edit Task',
                'taskForm.titleLabel': 'Title *',
                'taskForm.columnLabel': 'Column *',
                'taskForm.priorityLabel': 'Priority',
                'taskForm.priorityNone': 'None',
                'taskForm.priorityCritical': 'Critical',
                'taskForm.priorityHigh': 'High',
                'taskForm.priorityMedium': 'Medium',
                'taskForm.priorityLow': 'Low',
                'taskForm.categoryLabel': 'Category',
                'taskForm.categoryPlaceholder': 'Frontend, Backend...',
                'taskForm.assignedLabel': 'Assigned to',
                'taskForm.assignedPlaceholder': '@alice',
                'taskForm.createdLabel': 'Created',
                'taskForm.startedLabel': 'Started',
                'taskForm.dueLabel': 'Due',
                'taskForm.completedLabel': 'Completed',
                'taskForm.tagsLabel': 'Tags',
                'taskForm.tagsPlaceholder': '#bug #feature',
                'taskForm.tagsHelp': 'Separate with spaces',
                'taskForm.markdownSupported': 'Basic Markdown',
                'taskForm.descriptionLabel': 'Description',
                'taskForm.subtasksLabel': 'Subtasks',
                'taskForm.subtaskPlaceholder': 'Add a subtask...',
                'taskForm.subtaskAdd': '+ Add',
                'taskForm.notesLabel': 'Notes',
                'taskForm.notesPlaceholder': 'Technical notes, results, decisions, etc...',
                'taskForm.descriptionHelp': 'Supported: **bold**, *italic*, `code`, - lists, [links](url)',
                'taskForm.notesHelp': 'Supported: **bold**, *italic*, `code`, - lists, [links](url), #### Subsection',
                'taskForm.cancel': 'Cancel',
                'taskForm.create': 'Create',
                'taskForm.save': 'Save',

                // Columns modal
                'columns.title': 'Manage Columns',
                'columns.add': '+ Add Column',

                // Archives modal
                'archives.title': 'Archives',
                'archives.search': 'Search in archives...',
                'archives.empty': 'No archived tasks',

                // Project selector
                'projects.select': 'Select a project...',

                // Task metadata in detail modal
                'meta.priority': 'Priority',
                'meta.status': 'Status',
                'meta.category': 'Category',
                'meta.assigned': 'Assigned to',
                'meta.created': 'Creation date',
                'meta.started': 'Start date',
                'meta.due': 'Due date',
                'meta.completed': 'Completion date',
                'links.blockedBy': 'Blocked by',
                'links.back': 'Back to {id}',
                'links.noMatch': 'No task matches "{q}". Archived tasks, this task and ones already listed are left out.',
                'links.severalMatches': 'Several tasks match "{q}". Pick one from the list.',
                'links.blocks': 'Blocks',
                'links.add': 'Add a task: id or title',
                'links.help': 'Type 2 or more characters of an id or title to see matches. A task waiting on others shows a lock on its card.',
                'links.badge': 'Open blockers ({count}): {list}',
                'links.inBacklog': 'In backlog',
                'links.backlogNote': '{id} is in the backlog.',
                'links.archived': 'Archived',
                'links.moveToBoard': 'Move to board',
                'links.unknown': 'Unknown task',
                'links.cycle': 'These tasks wait on each other.',
                'meta.tags': 'Tags',
                'meta.description': 'Description',
                'meta.subtasks': 'Subtasks ({completed}/{total})',
                'meta.notes': 'Notes',

                // Empty states
                'empty.noTasks': 'No tasks',

                // Buttons and actions
                'action.restore': 'Restore',
                'action.delete': '',
                'action.edit': '',
                'action.moveUp': 'Move up',
                'action.moveDown': 'Move down',

                // Tooltips
                'tooltip.filterByCategory': 'Filter by this category',
                'tooltip.filterByUser': 'Filter by this user',
                'tooltip.filterByTag': 'Filter by this tag',
                'tooltip.filterByPriority': 'Filter by this priority',
                'tooltip.doubleClickEdit': 'Double-click to edit',
                'tooltip.delete': 'Delete',
                'tooltip.overdue': 'Overdue',
                'tooltip.dueSoon': 'Due soon',

                // Notifications
                'notif.folderLoaded': 'Folder loaded successfully!',
                'notif.folderError': 'Error loading folder',
                'notif.initializingFolder': 'Initializing folder...',
                'notif.filesInitialized': 'Files initialized successfully! (kanban.md and archive.md)',
                'notif.filesError': 'Error creating files',
                'notif.projectLoaded': 'Project "{name}" loaded',
                'notif.permissionDenied': 'Permission denied for this project',
                'notif.projectError': 'Error switching project',
                'notif.projectRenamed': 'Project renamed successfully',
                'notif.projectDeleted': 'Project removed from list',
                'notif.renameError': 'Error renaming',
                'notif.projectRestored': 'Project restored automatically',
                'notif.taskMoved': 'Task moved!',
                'notif.taskMovedTo': "{id} moved to {column}, {pos} of {count}",
                'notif.reloaded': 'Board updated from disk',
                'share.button': 'Share',
                'share.title': 'Share task',
                'share.text': 'Plain text',
                'share.markdown': 'Markdown',
                'share.includeNotes': 'Include notes',
                'share.includeAssignees': 'Include assignees',
                'share.copy': 'Copy',
                'share.share': 'Share…',
                'share.copied': 'Copied to the clipboard',
                'share.copyFailed': 'Could not copy: select the text and copy it yourself',
                'share.hint': 'Only what you see above is shared, and nothing leaves your browser until you send it. Markdown is the board file format, so another board can import it.',
                'web.readOnly': 'Read-only',
                'picked.edit': 'Edit with kanbanmd',
                'picked.editHint': 'To edit this board in any browser, run "kanbanmd serve" in the folder (needs Node). Click to copy the command.',
                'web.error.noBoard': 'There is no kanban.md in this folder.',
                'picked.opened': 'Opened {name}',
                'picked.noteTitle': 'Opening a folder in this browser',
                'picked.noteText': 'Your browser will call this an "Upload". **Nothing is sent anywhere.** Kanban.md only reads the .md files in the folder you pick, and only inside this tab.',
                'picked.noteContinue': 'Continue',
                'notif.loadError': 'Could not load the board',
                'status.served': 'Served board',
                'status.stopped': 'kanbanmd stopped: changes are not saved. Run "kanbanmd serve" again and open its address.',
                'status.expired': 'Session expired: open the new address kanbanmd serve printed.',
                'status.synced': 'Synced {time}',
                'serveHelp.title': 'Edit this folder in your browser',
                'serveHelp.intro': 'What you see is a read-only copy. To edit the real files, serve the folder with kanbanmd (needs Node 18 or newer).',
                'serveHelp.step1': 'Open a terminal in the folder you picked.',
                'serveHelp.step2': 'Run this command:',
                'serveHelp.step3': 'Your browser opens the board, and changes are saved to the real files.',
                'serveHelp.copy': 'Copy',
                'serveHelp.copied': 'Copied',
                'serveHelp.close': 'Close',
                'status.read': 'Read {time}',
                'status.readRefresh': 'Read at {time}. Refresh.',
                'status.refreshed': 'Board updated',
                'status.upToDate': 'Already up to date',
                'status.refreshFailed': 'Couldn\'t refresh the board. Check your connection and try again.',
                'picked.refreshTitle': 'Refresh this folder',
                'picked.refreshText': 'Browsers can’t re-read a folder on their own. To refresh, choose **{name}** again. If you choose a different folder, that board opens instead.',
                'picked.refreshContinue': 'Choose folder',
                'picked.refreshServe': 'To update automatically, use **kanbanmd serve**.',
                'picked.refreshHow': 'How?',
                'web.confirmTitle': 'Open a shared board?',
                'web.confirmText': 'Kanban.md will download it and show it read-only. Only the board files are requested from this site, and nothing is saved.',
                'web.confirmOpen': 'Open board',
                'web.cancel': 'Cancel',
                'web.dontOpen': 'Don\'t open',
                'web.errorTitle': 'Couldn\'t open this board',
                'web.from': 'Hosted on {host}',
                'web.loading': 'Opening board…',
                'web.retry': 'Try again',
                'web.otherAddress': 'Open another address',
                'web.otherFolder': 'Choose another folder',
                'web.backToStart': 'Back to start',
                'web.error.invalid': 'The board address must be a web address (http or https).',
                'web.askTitle': "Open from a web address",
                'web.askLabel': "Board address",
                'web.askHint': "Its kanban.md file, the folder it is in, or a GitHub link. The board opens read-only.",
                'web.askOpen': "Open board",
                'web.error.notFound': 'There is no kanban.md at this address.',
                'web.error.network': 'The download failed. Check your connection and try again. If it keeps failing, the site may not let other pages read its files; raw GitHub links and GitHub Pages work.',
                'web.error.http': 'The site answered with an error ({status}).',
                'web.error.tooLarge': 'The file is too large to open (over 5 MB).',
                'web.error.notBoard': 'This file is not a Kanban.md board.',
                'hk.menu': 'Housekeeping',
                'hk.backlog_large': '{count} tasks in the backlog (limit {max})',
                'hk.splitBtn': 'Move backlog to its own file',
                'backlog.title': 'Backlog',
                'backlog.search': 'Search backlog...',
                'backlog.empty': 'Nothing in the backlog',
                'backlog.open': 'Open backlog',
                'archive.open': 'Open archive',
                'rail.hint': 'Click to open',
                'archive.stub': 'Kept in archive.md',
                'backlog.stub': 'Kept in {file}',
                'backlog.moveTo': 'Move to {name}',
                'backlog.archive': 'Archive',
                'backlog.old': 'old',
                'backlog.menuOn': 'Backlog file: on',
                'backlog.menuOff': 'Backlog file: off',
                'backlog.openMenu': 'Open backlog',
                'backlog.confirmOn': 'Move the {count} task(s) in "{column}" into backlog.md?\n\nThey stay one click away in the Backlog panel, and kanban.md gets smaller.',
                'backlog.confirmOff': 'Bring the {count} backlog task(s) back into kanban.md?',
                'backlog.askColumn': 'Which column is the backlog? ({ids})',
                'backlog.onDone': 'The backlog is now in its own file',
                'backlog.offDone': 'The backlog is back in kanban.md',
                'hk.archive_done': '{count} done task(s) finished {days}+ days ago',
                'hk.stale_backlog': '{count} backlog task(s) older than {days} days (outlined)',
                'hk.board_large': '{count} tasks on the board (limit {max})',
                'hk.archiveBtn': 'Archive done ({count})',
                'hk.snooze': 'Snooze 7 days',
                'hk.dismiss': 'Dismiss',
                'hk.confirmArchive': 'Archive {count} finished task(s)?\n\nThey move to archive.md in one step and can be restored from Archives.',
                'hk.archived': '{count} task(s) archived',
                'hk.staleCard': 'Old backlog task: review, archive or delete it',
                'hk.settingsPrompt': 'Housekeeping policy. Example: done=done after=30d | backlog=backlog after=90d | max=200\n"off" turns the reminders off, "reset" restores the defaults.',
                'hk.saved': 'Housekeeping settings saved',
                'notif.saveFailed': 'Could not save the change',
                'notif.mergeFailed': 'The board changed on disk and your change could not be merged ({reason}). The latest version was loaded.',
                'notif.taskRemovedElsewhere': 'Task {id} was removed outside this window.',
                'confirm.taskChangedElsewhere': 'Task {id} was changed outside this window.\n\nOK: load the new values into the form.\nCancel: keep what you typed (it will replace the other change).',
                'notif.taskEdited': 'Task {id} updated!',
                'notif.taskCreated': 'Task {id} created!',
                'notif.taskArchived': 'Task archived!',
                'notif.taskDeleted': 'Task permanently deleted',
                'notif.taskRestored': 'Task restored to its original column!',

                // Prompts and confirmations
                'prompt.projectName': 'Project name (leave empty to use "{name}"):',
                'prompt.renameProject': 'New project name:',
                'prompt.columnName': 'Column name:',
                'prompt.columnId': 'Column ID (e.g., todo, done):',
                'prompt.editSubtask': 'Edit subtask:',
                'confirm.deleteColumn': 'Delete this column?',
                'confirm.deleteSubtask': 'Delete this subtask?',
                'confirm.deleteProject': 'Remove project "{name}" from the recent list?\n\nThis only removes it from the dropdown - your files will not be deleted.',
                'confirm.archiveTask': 'Archive task "{title}"?',
                'confirm.deleteTask': '⚠️ WARNING: Permanently delete task "{title}"?\n\nThis action cannot be undone.',
                'confirm.deleteTaskFromArchive': '⚠️ WARNING: Permanently delete task "{title}"?\n\nThis action cannot be undone.\n\nIf you want to keep it in history, use "Archive" instead.',

                // Alerts

                // Subtasks in detail modal
                'subtask.newPlaceholder': 'New subtask...',

                // Markdown generation
                'markdown.archiveTitle': '# Task Archive',
                'markdown.archiveDesc': '> Archived tasks',
                'markdown.archiveSection': '## ✅ Archives',
                'markdown.configSection': '## ⚙️ Configuration',
                'markdown.configColumns': '**Columns**:',
                'markdown.configCategories': '**Categories**:',
                'markdown.configUsers': '**Users**:',
                'markdown.configPriorities': '**Priorities**:',
                'markdown.configTags': '**Tags**:',

                // Language selector
                'language.label': 'Language:',
                'language.en': 'English',
                'language.fr': 'Français',
                'language.de': 'Deutsch',
                'language.zh_cn': '简体中文'
            },
            fr: {
                // Page title
                'page.title': 'Kanban.md',

                // Header
                'header.title': 'Kanban.md',
                'header.renameProject': 'Renommer le projet',
                'header.deleteProject': 'Retirer le projet de la liste',
                'header.folder': 'Ouvrir un dossier…',
                'header.folderAnother': 'Ouvrir un autre dossier…',
                'header.folderReadOnly': 'Ouvrir un dossier (lecture seule)…',
                'header.backToService': 'Retour au tableau servi',
                'header.openUrl': 'Ouvrir depuis une adresse web…',
                'draft.new': "Nouveau tableau brouillon",
                'draft.saveAs': "Enregistrer sous…",
                'draft.discard': "Supprimer le tableau sans titre",
                'draft.untitled': "Sans titre",
                'draft.notSaved': "Non enregistré",
                'draft.where': "Ce tableau est gardé dans ce navigateur seulement. Enregistrez-le dans un dossier pour le garder en fichiers utilisables par les agents et git.",
                'draft.created': "{name} créé. Il est gardé dans ce navigateur jusqu'à ce que vous l'enregistriez dans un dossier.",
                'draft.saved': "Enregistré dans {folder}. Ce tableau vit maintenant dans le dossier, et la copie brouillon a quitté ce navigateur.",
                'draft.downloaded': "Fichiers du tableau téléchargés. Placez-les dans un dossier et ouvrez-le pour continuer. Le tableau sans titre reste ici jusqu'à ce que vous le supprimiez.",
                'draft.folderHasBoard': "Le dossier \"{folder}\" contient déjà un kanban.md. Choisissez un dossier vide, ou sans tableau, pour ne rien écraser.",
                'draft.folderHasBoardTitle': "Ce dossier contient déjà un tableau",
                'draft.pickAnother': "Choisir un autre dossier…",
                'draft.confirmDiscard': "Supprimer \"{name}\" ?\n\nIl n'est enregistré nulle part ailleurs : ses tâches seront perdues.",
                'draft.discarded': "Tableau sans titre supprimé",
                'draft.storageError': "Le stockage du navigateur n'est pas disponible : les tableaux sans titre ne peuvent pas être gardés.",
                'draft.status': "Brouillon",
                'draft.statusText': "Enregistré dans ce navigateur seulement. Effacer les données du site le supprime.",
                'draft.introTitle': "Vous êtes sur un tableau brouillon",
                'draft.introText': "Ajoutez des tâches tout de suite. Tout est enregistré dans ce navigateur au fur et à mesure. Pour de vrais fichiers kanban.md, utilisez Enregistrer sous… pour mettre le tableau dans un dossier.",
                'draft.introFolder': "Ouvrir un dossier à la place",
                'status.folder': "Dossier",
                'board.label': "Tableau",
                'board.choose': "Tableaux",
                'board.untitled': "Sans titre",
                'board.openBoards': "Tableaux ouverts",
                'board.hint': "Les tableaux fermés vont dans ☰ › Ouvrir un récent. Kanban.md rouvre le dernier tableau utilisé.",
                'board.close': "Fermer {name}",
                'board.closeHint': "Fermer (reste dans Ouvrir un récent)",
                'board.closed': "{name} fermé. Retrouvez-le dans ☰ › Ouvrir un récent.",
                'board.subDraft': "Brouillon dans ce navigateur",
                'board.subWeb': "{place} · lecture seule",
                'board.subPicked': "{name} · lecture seule",
                'board.subServed': "{path} · kanbanmd serve",
                'board.recent': "Ouvrir un récent",
                'board.recentEmpty': "Les tableaux que vous fermez apparaissent ici.",
                'board.clearRecent': "Effacer la liste",
                'board.recentCleared': "Liste effacée. Les brouillons fermés restent, car ils n'existent que dans ce navigateur.",
                'board.needsPerm': "Autorisation de modifier requise",
                'board.pickAgain': "Choisir le dossier à nouveau",
                'board.rename': "Renommer le tableau",
                'board.renameLabel': "Nom",
                'board.renameConfirm': "Renommer",
                'board.renameHint': "Modifie le `# titre` en haut de kanban.md : chaque navigateur, agent et git voit le même nom.",
                'board.renameHintDraft': "Enregistré comme `# titre` de ce brouillon. Enregistrer sous… le garde dans kanban.md.",
                'board.renamed': "Tableau renommé",
                'board.deleteDraft': "Supprimer le brouillon",
                'board.closeBoard': "Fermer le tableau",
                'board.forget': "Retirer {name} des tableaux récents",
                'board.forgetDraft': "Supprimer le brouillon {name}",
                'board.forgotten': "{name} retiré des tableaux récents. Ses fichiers sont intacts.",
                'board.deleteTitle': "Supprimer {name} ?",
                'board.deleteText': "Ce brouillon n'existe que dans ce navigateur : ses {count} tâches seront perdues pour de bon. Enregistrez-le d'abord en fichiers si vous pourriez en avoir besoin.",
                'board.deleteTextOne': "Ce brouillon n'existe que dans ce navigateur : sa tâche sera perdue pour de bon. Enregistrez-le d'abord en fichiers si vous pourriez en avoir besoin.",
                'board.deleteTextClosed': "Ce brouillon n'existe que dans ce navigateur : ses tâches seront perdues pour de bon.",
                'board.deleteTextEmpty': "Ce brouillon n'a encore aucune tâche : rien ne sera perdu.",
                'board.deleteConfirm': "Supprimer le brouillon",
                'board.saveFirst': "Enregistrer sous… d'abord",
                'board.deleted': "{name} supprimé",
                'board.dialogClose': "Fermer",
                'perm.title': "Autoriser la modification de {name} ?",
                'perm.text': "Kanban.md se souvient de ce dossier, mais votre navigateur demande un nouvel accord avant d'enregistrer de nouveau dans {folder}. Chrome affiche ensuite sa propre demande.",
                'perm.allow': "Autoriser la modification",
                'perm.readOnly': "Ouvrir en lecture seule",
                'perm.status': "Lecture seule tant que la modification n'est pas autorisée",
                'perm.openedReadOnly': "Ouvert en lecture seule. Autorisez la modification depuis la barre d'état quand vous voulez.",
                'lost.title': "Choisir {name} à nouveau",
                'lost.text': "Ce navigateur ne peut pas se souvenir des dossiers d'une visite à l'autre. Choisissez {folder} à nouveau pour l'ouvrir. Dans Chrome ou Edge, il se rouvrirait en un clic.",
                'lost.pick': "Choisir le dossier…",
                'saveAs.title': "Enregistrer « {name} » en fichiers",
                'saveAs.intro': "Kanban.md écrit `kanban.md` et `archive.md` dans le dossier choisi, puis continue d'y enregistrer. Les agents et git peuvent ensuite utiliser les fichiers.",
                'saveAs.nameLabel': "Nom du tableau",
                'saveAs.nameHint': "Écrit comme `# titre` en haut de kanban.md. Le dossier peut porter n'importe quel nom.",
                'saveAs.pickNote': "Choisissez un dossier vide, ou sans kanban.md. Votre navigateur demande une fois l'autorisation de le modifier.",
                'saveAs.choose': "Choisir un dossier…",
                'saveAs.downloadIntro': "Ce navigateur ne peut pas écrire dans un dossier : Enregistrer sous télécharge donc les deux fichiers du tableau.",
                'saveAs.downloadNote': "Gardez-les ensemble dans un dossier. Pour les modifier ensuite, ouvrez ce dossier dans Chrome ou Edge, ou lancez `kanbanmd serve` dedans.",
                'saveAs.download': "Télécharger les fichiers",
                'saveAs.downloaded': "kanban.md et archive.md sont dans vos Téléchargements.",
                'saveAs.downloadedKeep': "Le brouillon reste ici dans le navigateur, vous pouvez continuer. Les modifications suivantes ne seront dans les fichiers qu'après un nouvel enregistrement.",
                'saveAs.keepWorking': "Continuer",
                'saveAs.done': "Terminé",
                'welcome.newBoard': "Ou commencer un tableau sans titre et l'enregistrer plus tard",
                'welcome.openUrl': 'Ou ouvrir un tableau depuis une adresse web',
                'header.home': 'Site de Kanban.md',
                'header.source': 'Code source sur GitHub',
                'header.newTask': 'Tâche',
                'header.archives': 'Archives',
                'header.columns': 'Colonnes',
                'menu.language': 'Langue',
                'menu.theme': 'Thème',
                'menu.themeAuto': 'Auto',
                'menu.themeLight': 'Clair',
                'menu.themeDark': 'Sombre',
                'kb.menu': 'Raccourcis clavier',
                'kb.title': 'Raccourcis clavier',
                'kb.board': 'Tableau',
                'kb.newTask': 'Nouvelle tâche (dans la colonne de la carte sélectionnée)',
                'kb.search': 'Rechercher',
                'kb.help': 'Afficher ces raccourcis',
                'kb.close': 'Fermer un menu ou une fenêtre',
                'kb.cards': 'Cartes',
                'kb.or': 'ou',
                'kb.navigate': 'Passer d’une carte à l’autre',
                'kb.open': 'Ouvrir la carte',
                'kb.edit': 'Modifier la carte (aussi depuis ses détails)',
                'kb.moveColumn': 'Déplacer la carte vers la colonne de gauche ou de droite',
                'kb.moveRow': 'Monter ou descendre la carte',
                'kb.form': 'Formulaire de tâche',
                'kb.formSave': 'Enregistrer, depuis un champ d’une ligne',
                'kb.formSaveAny': 'Enregistrer, depuis n’importe quel champ',
                'kb.formNext': 'Champ suivant',
                'kb.formClose': 'Fermer (demande d’abord si quelque chose a changé)',
                'discard.title': 'Abandonner les modifications ?',
                'discard.text': 'Vos modifications de cette tâche ne sont pas enregistrées.',
                'discard.discard': 'Abandonner',
                'discard.keep': "Continuer l'édition",
                'discard.hint': "Appuyez sur D pour abandonner.",
                'kb.done': 'OK',
                'kb.newTaskTip': 'Nouvelle tâche (N)',
                'filters.title': 'Filtres',

                // Filters
                'filters.tags': 'Tags:',
                'filters.category': 'Catégorie:',
                'filters.user': 'Utilisateur:',
                'filters.priority': 'Priorité:',
                'filters.select': 'Sélectionner...',
                'filters.add': '+',
                'filters.clearAll': 'Tout effacer',
                'filters.search': 'Rechercher dans les tâches...',
                'filters.searchClear': '',

                // Welcome screen
                'welcome.title': 'Bienvenue !',
                'welcome.description': 'Sélectionnez le dossier contenant vos fichiers Markdown (kanban.md et archive.md)',
                'welcome.start': 'Commencer',
                'welcome.howItWorks': 'Comment ça marche ?',
                'welcome.step1': 'Cliquez sur "Commencer" ci-dessus',
                'welcome.step2': 'Sélectionnez le dossier contenant vos fichiers Markdown',
                'welcome.step3': 'L\'application charge automatiquement kanban.md',
                'welcome.step4': 'Gérez vos tâches visuellement avec le Kanban',
                'welcome.step5': 'Les modifications sont sauvegardées dans les fichiers Markdown',
                'welcome.browserWarning': 'Modifier un dossier nécessite Chrome 86+, Edge 86+ ou Opera 72+. Dans les autres navigateurs (Firefox, Safari), vous pouvez ouvrir un dossier ou une adresse web en lecture seule.',

                // Task detail modal
                'taskDetail.title': 'Détails de la tâche',
                'taskDetail.close': 'Fermer',
                'taskDetail.delete': 'Supprimer',
                'taskDetail.archive': 'Archiver',
                'taskDetail.edit': 'Modifier',

                // Task form modal
                'taskForm.newTask': 'Nouvelle tâche',
                'taskForm.editTask': 'Modifier la tâche',
                'taskForm.titleLabel': 'Titre *',
                'taskForm.columnLabel': 'Colonne *',
                'taskForm.priorityLabel': 'Priorité',
                'taskForm.priorityNone': 'Aucune',
                'taskForm.priorityCritical': 'Critique',
                'taskForm.priorityHigh': 'Haute',
                'taskForm.priorityMedium': 'Moyenne',
                'taskForm.priorityLow': 'Basse',
                'taskForm.categoryLabel': 'Catégorie',
                'taskForm.categoryPlaceholder': 'Frontend, Backend...',
                'taskForm.assignedLabel': 'Assigné à',
                'taskForm.assignedPlaceholder': '@alice',
                'taskForm.createdLabel': 'Créé',
                'taskForm.startedLabel': 'Commencé',
                'taskForm.dueLabel': 'Échéance',
                'taskForm.completedLabel': 'Terminé',
                'taskForm.tagsLabel': 'Tags',
                'taskForm.tagsPlaceholder': '#bug #feature',
                'taskForm.tagsHelp': 'Séparez avec des espaces',
                'taskForm.markdownSupported': 'Markdown de base',
                'taskForm.descriptionLabel': 'Description',
                'taskForm.subtasksLabel': 'Sous-tâches',
                'taskForm.subtaskPlaceholder': 'Ajouter une sous-tâche...',
                'taskForm.subtaskAdd': '+ Ajouter',
                'taskForm.notesLabel': 'Notes',
                'taskForm.notesPlaceholder': 'Notes techniques, résultats, décisions, etc...',
                'taskForm.descriptionHelp': 'Pris en charge : **gras**, *italique*, `code`, - listes, [liens](url)',
                'taskForm.notesHelp': 'Pris en charge : **gras**, *italique*, `code`, - listes, [liens](url), #### Sous-section',
                'taskForm.cancel': 'Annuler',
                'taskForm.create': 'Créer',
                'taskForm.save': 'Enregistrer',

                // Columns modal
                'columns.title': 'Gérer les colonnes',
                'columns.add': '+ Ajouter une colonne',

                // Archives modal
                'archives.title': 'Archives',
                'archives.search': 'Rechercher dans les archives...',
                'archives.empty': 'Aucune tâche archivée',

                // Project selector
                'projects.select': 'Sélectionner un projet...',

                // Task metadata in detail modal
                'meta.priority': 'Priorité',
                'meta.status': 'Statut',
                'meta.category': 'Catégorie',
                'meta.assigned': 'Assigné à',
                'meta.created': 'Date de création',
                'meta.started': 'Date de début',
                'meta.due': 'Date d\'échéance',
                'meta.completed': 'Date de fin',
                'links.blockedBy': 'Bloquée par',
                'links.back': 'Retour à {id}',
                'links.noMatch': 'Aucune tâche ne correspond à « {q} ». Les tâches archivées, cette tâche et celles déjà listées sont exclues.',
                'links.severalMatches': 'Plusieurs tâches correspondent à « {q} ». Choisissez dans la liste.',
                'links.blocks': 'Bloque',
                'links.add': 'Ajouter une tâche : identifiant ou titre',
                'links.help': 'Tapez au moins 2 caractères d\'un id ou d\'un titre pour voir les tâches. Une tâche qui en attend d\'autres porte un cadenas sur sa carte.',
                'links.badge': 'Bloquants ouverts ({count}) : {list}',
                'links.inBacklog': 'Dans le backlog',
                'links.backlogNote': '{id} est dans le backlog.',
                'links.archived': 'Archivée',
                'links.moveToBoard': 'Mettre sur le tableau',
                'links.unknown': 'Tâche inconnue',
                'links.cycle': 'Ces tâches s\'attendent mutuellement.',
                'meta.tags': 'Tags',
                'meta.description': 'Description',
                'meta.subtasks': 'Sous-tâches ({completed}/{total})',
                'meta.notes': 'Notes',

                // Empty states
                'empty.noTasks': 'Aucune tâche',

                // Buttons and actions
                'action.restore': 'Restaurer',
                'action.delete': '',
                'action.edit': '',
                'action.moveUp': 'Déplacer vers le haut',
                'action.moveDown': 'Déplacer vers le bas',

                // Tooltips
                'tooltip.filterByCategory': 'Filtrer par cette catégorie',
                'tooltip.filterByUser': 'Filtrer par cet utilisateur',
                'tooltip.filterByTag': 'Filtrer par ce tag',
                'tooltip.filterByPriority': 'Filtrer par cette priorité',
                'tooltip.doubleClickEdit': 'Double-cliquez pour éditer',
                'tooltip.delete': 'Supprimer',
                'tooltip.overdue': 'En retard',
                'tooltip.dueSoon': 'Bientôt dû',

                // Notifications
                'notif.folderLoaded': 'Dossier chargé avec succès !',
                'notif.folderError': 'Erreur lors de la sélection du dossier',
                'notif.initializingFolder': 'Initialisation du dossier...',
                'notif.filesInitialized': 'Fichiers initialisés avec succès ! (kanban.md et archive.md)',
                'notif.filesError': 'Erreur lors de la création des fichiers',
                'notif.projectLoaded': 'Projet "{name}" chargé',
                'notif.permissionDenied': 'Permission refusée pour ce projet',
                'notif.projectError': 'Erreur lors du changement de projet',
                'notif.projectRenamed': 'Projet renommé avec succès',
                'notif.projectDeleted': 'Projet retiré de la liste',
                'notif.renameError': 'Erreur lors du renommage',
                'notif.projectRestored': 'Projet restauré automatiquement',
                'notif.taskMoved': 'Tâche déplacée !',
                'notif.taskMovedTo': "{id} déplacée vers {column}, {pos} sur {count}",
                'notif.reloaded': 'Tableau mis à jour depuis le disque',
                'share.button': 'Partager',
                'share.title': 'Partager la tâche',
                'share.text': 'Texte brut',
                'share.markdown': 'Markdown',
                'share.includeNotes': 'Inclure les notes',
                'share.includeAssignees': 'Inclure les assignés',
                'share.copy': 'Copier',
                'share.share': 'Partager…',
                'share.copied': 'Copié dans le presse-papiers',
                'share.copyFailed': 'Copie impossible : sélectionnez le texte et copiez-le vous-même',
                'share.hint': 'Seul ce que vous voyez ci-dessus est partagé, et rien ne quitte votre navigateur avant que vous l\'envoyiez. Le Markdown est le format de fichier du tableau : un autre tableau peut l\'importer.',
                'web.readOnly': 'Lecture seule',
                'picked.edit': 'Modifier avec kanbanmd',
                'picked.editHint': 'Pour modifier ce tableau dans n’importe quel navigateur, lancez « kanbanmd serve » dans le dossier (Node requis). Cliquez pour copier la commande.',
                'web.error.noBoard': 'Ce dossier ne contient pas de kanban.md.',
                'picked.opened': 'Ouvert : {name}',
                'picked.noteTitle': 'Ouvrir un dossier dans ce navigateur',
                'picked.noteText': 'Votre navigateur parlera d’un « upload ». **Rien n’est envoyé nulle part.** Kanban.md lit seulement les fichiers .md du dossier choisi, et seulement dans cet onglet.',
                'picked.noteContinue': 'Continuer',
                'notif.loadError': 'Impossible de charger le tableau',
                'status.served': 'Tableau servi',
                'status.stopped': 'kanbanmd arrêté : les modifications ne sont pas enregistrées. Relancez « kanbanmd serve » et ouvrez son adresse.',
                'status.expired': 'Session expirée : ouvrez la nouvelle adresse affichée par kanbanmd serve.',
                'status.synced': 'Synchronisé à {time}',
                'serveHelp.title': 'Modifier ce dossier dans votre navigateur',
                'serveHelp.intro': 'Ce que vous voyez est une copie en lecture seule. Pour modifier les vrais fichiers, servez le dossier avec kanbanmd (Node 18 ou plus récent requis).',
                'serveHelp.step1': 'Ouvrez un terminal dans le dossier choisi.',
                'serveHelp.step2': 'Lancez cette commande :',
                'serveHelp.step3': 'Votre navigateur ouvre le tableau, et les modifications sont enregistrées dans les vrais fichiers.',
                'serveHelp.copy': 'Copier',
                'serveHelp.copied': 'Copié',
                'serveHelp.close': 'Fermer',
                'status.read': 'Lu à {time}',
                'status.readRefresh': 'Lu à {time}. Actualiser.',
                'status.refreshed': 'Tableau mis à jour',
                'status.upToDate': 'Déjà à jour',
                'status.refreshFailed': 'Impossible d\'actualiser le tableau. Vérifiez votre connexion et réessayez.',
                'picked.refreshTitle': 'Actualiser ce dossier',
                'picked.refreshText': 'Un navigateur ne peut pas relire un dossier de lui-même. Pour actualiser, choisissez à nouveau **{name}**. Si vous choisissez un autre dossier, c’est ce tableau qui s’ouvre.',
                'picked.refreshContinue': 'Choisir le dossier',
                'picked.refreshServe': 'Pour une mise à jour automatique, utilisez **kanbanmd serve**.',
                'picked.refreshHow': 'Comment ?',
                'web.confirmTitle': 'Ouvrir un tableau partagé ?',
                'web.confirmText': 'Kanban.md va le télécharger et l\'afficher en lecture seule. Seuls les fichiers du tableau sont demandés à ce site, et rien n\'est enregistré.',
                'web.confirmOpen': 'Ouvrir le tableau',
                'web.cancel': 'Annuler',
                'web.dontOpen': 'Ne pas ouvrir',
                'web.errorTitle': 'Impossible d\'ouvrir ce tableau',
                'web.from': 'Hébergé sur {host}',
                'web.loading': 'Ouverture du tableau…',
                'web.retry': 'Réessayer',
                'web.otherAddress': 'Ouvrir une autre adresse',
                'web.otherFolder': 'Choisir un autre dossier',
                'web.backToStart': 'Aller à l\'écran d\'accueil',
                'web.error.invalid': 'L\'adresse du tableau doit être une adresse web (http ou https).',
                'web.askTitle': "Ouvrir depuis une adresse web",
                'web.askLabel': "Adresse du tableau",
                'web.askHint': "Son fichier kanban.md, le dossier qui le contient ou un lien GitHub. Le tableau s'ouvre en lecture seule.",
                'web.askOpen': "Ouvrir le tableau",
                'web.error.notFound': 'Il n\'y a pas de kanban.md à cette adresse.',
                'web.error.network': 'Le tableau n\'a pas pu être téléchargé. Vous êtes peut-être hors ligne, ou le site ne laisse pas d\'autres pages lire ses fichiers. Les liens GitHub « raw » et GitHub Pages fonctionnent.',
                'web.error.http': 'Le site a répondu par une erreur ({status}).',
                'web.error.tooLarge': 'Le fichier est trop volumineux pour être ouvert (plus de 5 Mo).',
                'web.error.notBoard': 'Ce fichier n\'est pas un tableau Kanban.md.',
                'hk.menu': 'Ménage',
                'hk.backlog_large': '{count} tâches dans le backlog (limite {max})',
                'hk.splitBtn': 'Déplacer le backlog dans son propre fichier',
                'backlog.title': 'Backlog',
                'backlog.search': 'Rechercher dans le backlog...',
                'backlog.empty': 'Le backlog est vide',
                'backlog.open': 'Ouvrir le backlog',
                'archive.open': "Ouvrir l'archive",
                'rail.hint': 'Cliquez pour ouvrir',
                'archive.stub': 'Stockées dans archive.md',
                'backlog.stub': 'Stocké dans {file}',
                'backlog.moveTo': 'Déplacer vers {name}',
                'backlog.archive': 'Archiver',
                'backlog.old': 'ancienne',
                'backlog.menuOn': 'Fichier backlog : activé',
                'backlog.menuOff': 'Fichier backlog : désactivé',
                'backlog.openMenu': 'Ouvrir le backlog',
                'backlog.confirmOn': 'Déplacer les {count} tâche(s) de « {column} » dans backlog.md ?\n\nElles restent à un clic dans le panneau Backlog, et kanban.md devient plus léger.',
                'backlog.confirmOff': 'Remettre les {count} tâche(s) du backlog dans kanban.md ?',
                'backlog.askColumn': 'Quelle colonne est le backlog ? ({ids})',
                'backlog.onDone': 'Le backlog est maintenant dans son propre fichier',
                'backlog.offDone': 'Le backlog est de retour dans kanban.md',
                'hk.archive_done': '{count} tâche(s) terminée(s) depuis plus de {days} jours',
                'hk.stale_backlog': '{count} tâche(s) du backlog de plus de {days} jours (contour pointillé)',
                'hk.board_large': '{count} tâches sur le tableau (limite {max})',
                'hk.archiveBtn': 'Archiver les terminées ({count})',
                'hk.snooze': 'Reporter 7 jours',
                'hk.dismiss': 'Ignorer',
                'hk.confirmArchive': 'Archiver {count} tâche(s) terminée(s) ?\n\nElles passent dans archive.md en une seule étape et peuvent être restaurées depuis les Archives.',
                'hk.archived': '{count} tâche(s) archivée(s)',
                'hk.staleCard': 'Ancienne tâche du backlog : à revoir, archiver ou supprimer',
                'hk.settingsPrompt': 'Règles de ménage. Exemple : done=done after=30d | backlog=backlog after=90d | max=200\n« off » désactive les rappels, « reset » rétablit les valeurs par défaut.',
                'hk.saved': 'Réglages enregistrés',
                'notif.saveFailed': 'Impossible d\'enregistrer la modification',
                'notif.mergeFailed': 'Le tableau a changé sur le disque et votre modification n\'a pas pu être fusionnée ({reason}). La dernière version a été chargée.',
                'notif.taskRemovedElsewhere': 'La tâche {id} a été supprimée en dehors de cette fenêtre.',
                'confirm.taskChangedElsewhere': 'La tâche {id} a été modifiée en dehors de cette fenêtre.\n\nOK : charger les nouvelles valeurs dans le formulaire.\nAnnuler : garder votre saisie (elle remplacera l\'autre modification).',
                'notif.taskEdited': 'Tâche {id} modifiée !',
                'notif.taskCreated': 'Tâche {id} créée !',
                'notif.taskArchived': 'Tâche archivée !',
                'notif.taskDeleted': 'Tâche supprimée définitivement',
                'notif.taskRestored': 'Tâche restaurée dans sa colonne d\'origine !',

                // Prompts and confirmations
                'prompt.projectName': 'Nom du projet (laisser vide pour utiliser "{name}") :',
                'prompt.renameProject': 'Nouveau nom du projet :',
                'prompt.columnName': 'Nom de la colonne:',
                'prompt.columnId': 'ID de la colonne (ex: todo, done):',
                'prompt.editSubtask': 'Modifier la sous-tâche:',
                'confirm.deleteColumn': 'Supprimer cette colonne ?',
                'confirm.deleteSubtask': 'Supprimer cette sous-tâche ?',
                'confirm.deleteProject': 'Retirer le projet "{name}" de la liste récente ?\n\nCeci retire seulement le projet du menu déroulant - vos fichiers ne seront pas supprimés.',
                'confirm.archiveTask': 'Archiver la tâche "{title}" ?',
                'confirm.deleteTask': '⚠️ ATTENTION : Supprimer définitivement la tâche "{title}" ?\n\nCette action est irréversible.',
                'confirm.deleteTaskFromArchive': '⚠️ ATTENTION : Supprimer définitivement la tâche "{title}" ?\n\nCette action est irréversible.\n\nSi vous voulez la conserver dans l\'historique, utilisez plutôt "Archiver".',

                // Alerts

                // Subtasks in detail modal
                'subtask.newPlaceholder': 'Nouvelle sous-tâche...',

                // Markdown generation
                'markdown.archiveTitle': '# Archive des Tâches',
                'markdown.archiveDesc': '> Tâches archivées',
                'markdown.archiveSection': '## ✅ Archives',
                'markdown.configSection': '## ⚙️ Configuration',
                'markdown.configColumns': '**Colonnes**:',
                'markdown.configCategories': '**Catégories**:',
                'markdown.configUsers': '**Utilisateurs**:',
                'markdown.configPriorities': '**Priorités**:',
                'markdown.configTags': '**Tags**:',

                // Language selector
                'language.label': 'Langue :',
                'language.en': 'English',
                'language.fr': 'Français',
                'language.de': 'Deutsch',
                'language.zh_cn': '简体中文'
            },
            de: {
                // Page title
                'page.title': 'Kanban.md',

                // Header
                'header.title': 'Kanban.md',
                'header.renameProject': 'Projekt umbenennen',
                'header.deleteProject': 'Projekt aus Liste entfernen',
                'header.folder': 'Ordner öffnen…',
                'header.folderAnother': 'Anderen Ordner öffnen…',
                'header.folderReadOnly': 'Ordner öffnen (schreibgeschützt)…',
                'header.backToService': 'Zurück zum bereitgestellten Board',
                'header.openUrl': 'Von einer Webadresse öffnen…',
                'draft.new': "Neues Entwurfs-Board",
                'draft.saveAs': "Speichern unter…",
                'draft.discard': "Unbenanntes Board verwerfen",
                'draft.untitled': "Unbenannt",
                'draft.notSaved': "Nicht gespeichert",
                'draft.where': "Dieses Board ist nur in diesem Browser gespeichert. Speichern Sie es in einem Ordner, um es als Dateien für Agenten und git zu behalten.",
                'draft.created': "{name} angelegt. Es bleibt in diesem Browser, bis Sie es in einem Ordner speichern.",
                'draft.saved': "In {folder} gespeichert. Das Board liegt jetzt im Ordner, die Entwurfskopie ist aus diesem Browser entfernt.",
                'draft.downloaded': "Die Dateien des Boards wurden heruntergeladen. Legen Sie sie in einen Ordner und öffnen Sie ihn. Das unbenannte Board bleibt hier, bis Sie es verwerfen.",
                'draft.folderHasBoard': "Der Ordner \"{folder}\" enthält bereits eine kanban.md. Wählen Sie einen leeren Ordner, damit nichts überschrieben wird.",
                'draft.confirmDiscard': "\"{name}\" verwerfen?\n\nEs ist nirgends sonst gespeichert, seine Aufgaben gehen verloren.",
                'draft.discarded': "Unbenanntes Board verworfen",
                'draft.storageError': "Der Browserspeicher ist nicht verfügbar, unbenannte Boards können nicht behalten werden.",
                'draft.status': "Entwurf",
                'draft.statusText': "Nur in diesem Browser gespeichert. Das Löschen der Website-Daten löscht ihn.",
                'draft.introTitle': "Sie sind auf einem Entwurfs-Board",
                'draft.introText': "Fügen Sie gleich Aufgaben hinzu. Alles wird laufend in diesem Browser gespeichert. Für echte kanban.md-Dateien legen Sie das Board mit Speichern unter… in einen Ordner.",
                'draft.introFolder': "Stattdessen einen Ordner öffnen",
                'status.folder': "Ordner",
                'board.label': "Board",
                'board.choose': "Boards",
                'board.untitled': "Unbenannt",
                'board.openBoards': "Offene Boards",
                'board.hint': "Geschlossene Boards wandern nach ☰ › Zuletzt geöffnet. Kanban.md öffnet das zuletzt benutzte Board wieder.",
                'board.close': "{name} schließen",
                'board.closeHint': "Schließen (bleibt unter Zuletzt geöffnet)",
                'board.closed': "{name} geschlossen. Zu finden unter ☰ › Zuletzt geöffnet.",
                'board.subDraft': "Entwurf in diesem Browser",
                'board.subWeb': "{place} · schreibgeschützt",
                'board.subPicked': "{name} · schreibgeschützt",
                'board.recent': "Zuletzt geöffnet",
                'board.recentEmpty': "Geschlossene Boards erscheinen hier.",
                'board.clearRecent': "Liste leeren",
                'board.recentCleared': "Liste geleert. Geschlossene Entwürfe bleiben, da sie nur in diesem Browser existieren.",
                'board.needsPerm': "Bearbeitungsrecht nötig",
                'board.pickAgain': "Ordner erneut wählen",
                'board.rename': "Board umbenennen",
                'board.renameLabel': "Name",
                'board.renameConfirm': "Umbenennen",
                'board.renameHint': "Ändert den `# Titel` oben in kanban.md, damit jeder Browser, Agent und git denselben Namen sieht.",
                'board.renameHintDraft': "Als `# Titel` dieses Entwurfs gespeichert. Speichern unter… übernimmt ihn in kanban.md.",
                'board.renamed': "Board umbenannt",
                'board.deleteDraft': "Entwurfs-Board löschen",
                'board.deleteTitle': "{name} löschen?",
                'board.deleteText': "Dieser Entwurf existiert nur in diesem Browser, seine {count} Aufgaben sind danach endgültig weg. Speichern Sie ihn zuerst als Dateien, falls Sie ihn noch brauchen.",
                'board.deleteConfirm': "Entwurf löschen",
                'board.saveFirst': "Erst speichern unter…",
                'board.deleted': "{name} gelöscht",
                'board.dialogClose': "Schließen",
                'perm.title': "Bearbeiten von {name} erlauben?",
                'perm.text': "Kanban.md kennt diesen Ordner, aber Ihr Browser möchte eine neue Zustimmung, bevor wieder in {folder} gespeichert werden kann. Chrome zeigt danach eine eigene Abfrage.",
                'perm.allow': "Bearbeiten erlauben",
                'perm.readOnly': "Schreibgeschützt öffnen",
                'perm.status': "Schreibgeschützt, bis Sie das Bearbeiten erlauben",
                'perm.openedReadOnly': "Schreibgeschützt geöffnet. Das Bearbeiten lässt sich jederzeit in der Statusleiste erlauben.",
                'lost.title': "{name} erneut wählen",
                'lost.text': "Dieser Browser kann sich Ordner nicht über Besuche hinweg merken. Wählen Sie {folder} erneut, um ihn zu öffnen. In Chrome oder Edge ginge das mit einem Klick.",
                'lost.pick': "Ordner wählen…",
                'saveAs.title': "„{name}“ als Dateien speichern",
                'saveAs.intro': "Kanban.md schreibt `kanban.md` und `archive.md` in einen Ordner Ihrer Wahl und speichert danach dort. Agenten und git können die Dateien dann nutzen.",
                'saveAs.nameLabel': "Board-Name",
                'saveAs.nameHint': "Wird als `# Titel` oben in kanban.md geschrieben. Der Ordner kann beliebig heißen.",
                'saveAs.pickNote': "Wählen Sie einen leeren Ordner oder einen ohne kanban.md. Ihr Browser fragt einmal nach der Bearbeitungserlaubnis.",
                'saveAs.choose': "Ordner wählen…",
                'saveAs.downloadIntro': "Dieser Browser kann nicht in einen Ordner schreiben, deshalb lädt Speichern unter die zwei Dateien des Boards herunter.",
                'saveAs.downloadNote': "Legen Sie beide in denselben Ordner. Zum Bearbeiten öffnen Sie den Ordner in Chrome oder Edge oder starten darin `kanbanmd serve`.",
                'saveAs.download': "Dateien herunterladen",
                'saveAs.downloaded': "kanban.md und archive.md liegen in Ihren Downloads.",
                'saveAs.downloadedKeep': "Der Entwurf bleibt hier im Browser, Sie können weiterarbeiten. Spätere Änderungen sind erst nach erneutem Speichern in den Dateien.",
                'saveAs.keepWorking': "Weiterarbeiten",
                'saveAs.done': "Fertig",
                'welcome.newBoard': "Oder ein unbenanntes Board beginnen und später speichern",
                'web.readOnly': 'Schreibgeschützt',
                'web.confirmTitle': 'Geteiltes Board öffnen?',
                'web.confirmText': 'Kanban.md lädt es herunter und zeigt es schreibgeschützt an. Von dieser Seite werden nur die Board-Dateien angefragt, und nichts wird gespeichert.',
                'web.confirmOpen': 'Board öffnen',
                'web.cancel': 'Abbrechen',
                'web.dontOpen': 'Nicht öffnen',
                'web.errorTitle': 'Board konnte nicht geöffnet werden',
                'web.from': 'Gehostet auf {host}',
                'web.loading': 'Board wird geöffnet…',
                'web.retry': 'Erneut versuchen',
                'web.otherAddress': 'Andere Adresse öffnen',
                'web.otherFolder': 'Anderen Ordner wählen',
                'web.backToStart': 'Zur Startseite',
                'web.error.invalid': 'Die Board-Adresse muss eine Webadresse sein (http oder https).',
                'web.error.notFound': 'Unter dieser Adresse gibt es keine kanban.md.',
                'web.error.network': 'Das Board konnte nicht heruntergeladen werden. Vielleicht sind Sie offline, oder die Seite erlaubt anderen Seiten nicht, ihre Dateien zu lesen. Raw-GitHub-Links und GitHub Pages funktionieren.',
                'web.error.http': 'Die Seite antwortete mit einem Fehler ({status}).',
                'web.error.tooLarge': 'Die Datei ist zu groß zum Öffnen (über 5 MB).',
                'web.error.notBoard': 'Diese Datei ist kein Kanban.md-Board.',
                'web.error.noBoard': 'In diesem Ordner gibt es keine kanban.md.',
                'picked.opened': '{name} geöffnet',
                'picked.noteTitle': 'Ordner in diesem Browser öffnen',
                'picked.noteText': 'Ihr Browser nennt das einen „Upload“. **Es wird nichts irgendwohin gesendet.** Kanban.md liest nur die .md-Dateien des gewählten Ordners, und das nur in diesem Tab.',
                'picked.noteContinue': 'Weiter',
                'notif.loadError': 'Das Board konnte nicht geladen werden',
                'status.served': 'Bereitgestelltes Board',
                'status.stopped': 'kanbanmd beendet: Änderungen werden nicht gespeichert. Starten Sie „kanbanmd serve“ erneut und öffnen Sie dessen Adresse.',
                'status.expired': 'Sitzung abgelaufen: Öffnen Sie die neue Adresse, die kanbanmd serve ausgibt.',
                'status.synced': 'Synchronisiert um {time}',
                'serveHelp.title': 'Diesen Ordner im Browser bearbeiten',
                'serveHelp.intro': 'Sie sehen eine schreibgeschützte Kopie. Um die echten Dateien zu bearbeiten, stellen Sie den Ordner mit kanbanmd bereit (Node 18 oder neuer erforderlich).',
                'serveHelp.step1': 'Öffnen Sie ein Terminal im gewählten Ordner.',
                'serveHelp.step2': 'Führen Sie diesen Befehl aus:',
                'serveHelp.step3': 'Ihr Browser öffnet das Board, und Änderungen werden in den echten Dateien gespeichert.',
                'serveHelp.copy': 'Kopieren',
                'serveHelp.copied': 'Kopiert',
                'serveHelp.close': 'Schließen',
                'status.read': 'Gelesen um {time}',
                'status.readRefresh': 'Gelesen um {time}. Aktualisieren.',
                'status.refreshed': 'Board aktualisiert',
                'status.upToDate': 'Bereits auf dem neuesten Stand',
                'status.refreshFailed': 'Das Board konnte nicht aktualisiert werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
                'picked.refreshTitle': 'Ordner aktualisieren',
                'picked.refreshText': 'Ein Browser kann einen Ordner nicht von selbst neu einlesen. Wählen Sie zum Aktualisieren **{name}** erneut aus. Wenn Sie einen anderen Ordner wählen, wird stattdessen dieses Board geöffnet.',
                'picked.refreshContinue': 'Ordner wählen',
                'picked.refreshServe': 'Für automatische Updates nutzen Sie **kanbanmd serve**.',
                'picked.refreshHow': 'Wie?',
                'picked.edit': 'Mit kanbanmd bearbeiten',
                'picked.editHint': 'Um dieses Board in jedem Browser zu bearbeiten, führen Sie „kanbanmd serve“ im Ordner aus (Node erforderlich). Klicken zum Kopieren des Befehls.',
                'welcome.openUrl': 'Oder ein Board von einer Webadresse öffnen',
                'header.home': 'Kanban.md-Website',
                'header.source': 'Quellcode auf GitHub',
                'header.newTask': 'Aufgabe',
                'header.archives': 'Archiv',
                'header.columns': 'Spalten',
                'menu.language': 'Sprache',
                'menu.theme': 'Design',
                'menu.themeAuto': 'Automatisch',
                'menu.themeLight': 'Hell',
                'menu.themeDark': 'Dunkel',
                'filters.title': 'Filter',

                // Filters
                'filters.tags': 'Tags:',
                'filters.category': 'Kategorie:',
                'filters.user': 'Benutzer:',
                'filters.priority': 'Priorität:',
                'filters.select': 'Auswählen...',
                'filters.add': '+',
                'filters.clearAll': 'Alles löschen',
                'filters.search': 'In Aufgaben suchen...',
                'filters.searchClear': '',

                // Welcome screen
                'welcome.title': 'Willkommen!',
                'welcome.description': 'Wählen Sie den Ordner aus, der die Markdown-Dateien beinhaltet (kanban.md and archive.md)',
                'welcome.start': 'Loslegen',
                'welcome.howItWorks': 'Wie funktioniert es?',
                'welcome.step1': 'Klicken Sie oben auf "Loslegen"',
                'welcome.step2': 'Wählen Sie den Ordner aus, der die Markdown-Dateien beinhaltet',
                'welcome.step3': 'Die App lädt automatisch kanban.md',
                'welcome.step4': 'Verwalten Sie Ihre Aufgaben grafisch mit Kanban',
                'welcome.step5': 'Änderungen werden als Markdown-Datei gespeichert',
                'welcome.browserWarning': 'Zum Bearbeiten eines Ordners braucht es Chrome 86+, Edge 86+ oder Opera 72+. Jeder Browser kann ein Board von einer Webadresse schreibgeschützt anzeigen.',

                // Task detail modal
                'taskDetail.title': 'Aufgabendetails',
                'taskDetail.close': 'Schließen',
                'taskDetail.delete': 'Löschen',
                'taskDetail.archive': 'Archivieren',
                'taskDetail.edit': 'Bearbeiten',

                // Task form modal
                'taskForm.newTask': 'Neue Aufgabe',
                'taskForm.editTask': 'Aufgabe bearbeiten',
                'taskForm.titleLabel': 'Titel *',
                'taskForm.columnLabel': 'Spalte *',
                'taskForm.priorityLabel': 'Priorität',
                'taskForm.priorityNone': 'Ohne',
                'taskForm.priorityCritical': 'Kritisch',
                'taskForm.priorityHigh': 'Hoch',
                'taskForm.priorityMedium': 'Mittel',
                'taskForm.priorityLow': 'Niedrig',
                'taskForm.categoryLabel': 'Kategorie',
                'taskForm.categoryPlaceholder': 'Frontend, Backend...',
                'taskForm.assignedLabel': 'Zugewiesen an',
                'taskForm.assignedPlaceholder': '@alice',
                'taskForm.createdLabel': 'Erstellt',
                'taskForm.startedLabel': 'Begonnen',
                'taskForm.dueLabel': 'Fällig',
                'taskForm.completedLabel': 'Abgeschlossen',
                'taskForm.tagsLabel': 'Tags',
                'taskForm.tagsPlaceholder': '#bug #feature',
                'taskForm.tagsHelp': 'Mit Leerzeichen trennen',
                'taskForm.markdownSupported': 'Einfaches Markdown',
                'taskForm.descriptionLabel': 'Beschreibung',
                'taskForm.subtasksLabel': 'Unteraufgaben',
                'taskForm.subtaskPlaceholder': 'Unteraufgabe hinzufügen...',
                'taskForm.subtaskAdd': '+ Hinzufügen',
                'taskForm.notesLabel': 'Anmerkungen',
                'taskForm.notesPlaceholder': 'Technische Anmerkungen, Ergebnisse, Entscheidungen, etc...',
                'taskForm.descriptionHelp': 'Unterstützt: **fett**, *kursiv*, `code`, - Listen, [Links](url)',
                'taskForm.notesHelp': 'Unterstützt: **fett**, *kursiv*, `code`, - Listen, [Links](url), #### Abschnitt',
                'taskForm.cancel': 'Abbrechen',
                'taskForm.create': 'Erstellen',
                'taskForm.save': 'Speichern',

                // Columns modal
                'columns.title': 'Spalten bearbeiten',
                'columns.add': '+ Spalte hinzufügen',

                // Archives modal
                'archives.title': 'Archiv',
                'archives.search': 'Suche im Archiv...',
                'archives.empty': 'Keine archivierten Aufgaben',

                // Project selector
                'projects.select': 'Wählen Sie ein Projekt...',

                // Task metadata in detail modal
                'meta.priority': 'Priorität',
                'meta.status': 'Status',
                'meta.category': 'Kategorie',
                'meta.assigned': 'Zugewiesen an',
                'meta.created': 'Erstellungsdatum',
                'meta.started': 'Startdatum',
                'meta.due': 'Fälligkeitsdatum',
                'meta.completed': 'Erledigungsdatum',
                'meta.tags': 'Tags',
                'meta.description': 'Beschreibung',
                'meta.subtasks': 'Unteraufgaben ({completed}/{total})',
                'meta.notes': 'Anmerkungen',

                // Empty states
                'empty.noTasks': 'Keine Aufgaben',

                // Buttons and actions
                'action.restore': 'Wiederherstellen',
                'action.delete': '',
                'action.edit': '',
                'action.moveUp': 'Nach oben',
                'action.moveDown': 'Nach unten',

                // Tooltips
                'tooltip.filterByCategory': 'Nach dieser Kategorie filtern',
                'tooltip.filterByUser': 'Nach diesem Benutzer filtern',
                'tooltip.filterByTag': 'Nach diesem Tag filtern',
                'tooltip.filterByPriority': 'Nach dieser Priorität filtern',
                'tooltip.doubleClickEdit': 'Doppelklick zum Bearbeiten',
                'tooltip.delete': 'Löschen',
                'tooltip.overdue': 'Überfällig',
                'tooltip.dueSoon': 'Bald fällig',

                // Notifications
                'notif.folderLoaded': 'Ordner erfolgreich geladen!',
                'notif.folderError': 'Problem beim Laden des Ordners',
                'notif.initializingFolder': 'Ordner wird initialisiert...',
                'notif.filesInitialized': 'Dateien erfolgreich initialisiert! (kanban.md and archive.md)',
                'notif.filesError': 'Problem beim Erstellen der Dateien',
                'notif.projectLoaded': 'Projekt "{name}" geladen',
                'notif.permissionDenied': 'Zugriff verweigert für dieses Projekt',
                'notif.projectError': 'Problem beim Wechseln des Projekts',
                'notif.projectRenamed': 'Projekt erfolgreich umbenannt',
                'notif.projectDeleted': 'Projekt aus Liste gelöscht',
                'notif.renameError': 'Problem beim Umbenennen',
                'notif.projectRestored': 'Projekt erfolgreich wiederhergestellt',
                'notif.taskMoved': 'Aufgabe verschoben!',
                'notif.taskEdited': 'Aufgabe {id} aktualisiert!',
                'notif.taskCreated': 'Aufgabe {id} erstellt!',
                'notif.taskArchived': 'Aufgabe archiviert!',
                'notif.taskDeleted': 'Aufgabe endgültig gelöscht',
                'notif.taskRestored': 'Aufgabe in ursprünglicher Spalte zurückgesetzt!',

                // Prompts and confirmations
                'prompt.projectName': 'Projektname (leer lassen, um "{name}" zu verwenden):',
                'prompt.renameProject': 'Neuer Projektname:',
                'prompt.columnName': 'Spaltenname:',
                'prompt.columnId': 'Spalten-ID (z.B., todo, done):',
                'prompt.editSubtask': 'Unteraufgabe bearbeiten:',
                'confirm.deleteColumn': 'Diese Spalte löschen?',
                'confirm.deleteSubtask': 'Diese Unteraufgabe löschen?',
                'confirm.deleteProject': 'Projekt "{name}" aus Liste löschen?\n\nDas Projekt wird nur aus der Liste gelöscht. Die Dateien bleiben bestehen.',
                'confirm.archiveTask': 'Aufgabe "{title}" archivieren?',
                'confirm.deleteTask': '⚠️ WARNUNG: Aufgabe "{title}" endgültig löschen?\n\nDies kann nicht rückgängig gemacht werden.',
                'confirm.deleteTaskFromArchive': '⚠️ WARNUNG: Aufgabe "{title}" endgültig löschen?\n\nDies kann nicht rückgängig gemacht werden.\n\nWenn die Aufgabe in der Historie vorgehalten werden soll, klicken Sie stattdessen auf "Archivieren".',

                // Alerts

                // Subtasks in detail modal
                'subtask.newPlaceholder': 'Neue Unteraufgabe...',

                // Markdown generation
                'markdown.archiveTitle': '# Aufgaben-Archiv',
                'markdown.archiveDesc': '> Archivierte Aufgaben',
                'markdown.archiveSection': '## ✅ Archiv',
                'markdown.configSection': '## ⚙️ Konfiguration',
                'markdown.configColumns': '**Spalten**:',
                'markdown.configCategories': '**Kategorien**:',
                'markdown.configUsers': '**Benutzer**:',
                'markdown.configPriorities': '**Prioritäten**:',
                'markdown.configTags': '**Tags**:',

                // Language selector
                'language.label': 'Sprache:',
                'language.en': 'English',
                'language.fr': 'Français',
                'language.de': 'Deutsch'
            },
            zh_cn: {
                // Page title
                'page.title': 'Kanban.md',

                // Header
                'header.title': 'Kanban.md',
                'header.renameProject': '重命名项目',
                'header.deleteProject': '从列表中移除项目',
                'header.folder': '打开文件夹…',
                'header.folderAnother': '打开其他文件夹…',
                'header.folderReadOnly': '打开文件夹（只读）…',
                'header.backToService': '返回服务端看板',
                'header.openUrl': '从网址打开…',
                'draft.new': "新建草稿看板",
                'draft.saveAs': "另存为…",
                'draft.discard': "丢弃未命名看板",
                'draft.untitled': "未命名",
                'draft.notSaved': "未保存",
                'draft.where': "此看板仅保存在此浏览器中. 将其保存到文件夹, 即可作为文件供智能体和 git 使用.",
                'draft.created': "已创建 {name}. 在保存到文件夹之前, 它保存在此浏览器中.",
                'draft.saved': "已保存到 {folder}. 此看板现在位于该文件夹中, 草稿副本已从此浏览器中移除.",
                'draft.downloaded': "已下载看板文件. 将其放入文件夹并打开即可继续编辑. 未命名看板会保留, 直到您丢弃它.",
                'draft.folderHasBoard': "文件夹 \"{folder}\" 已包含 kanban.md. 请选择空文件夹, 以免覆盖.",
                'draft.confirmDiscard': "丢弃 \"{name}\" ?\n\n它没有保存在其他地方, 其中的任务将会丢失.",
                'draft.discarded': "已丢弃未命名看板",
                'draft.storageError': "浏览器存储不可用, 无法保留未命名看板.",
                'draft.status': "草稿",
                'draft.statusText': "仅保存在此浏览器中. 清除网站数据会删除它.",
                'draft.introTitle': "这是一个草稿看板",
                'draft.introText': "现在就可以添加任务, 所有内容都会随时保存在此浏览器中. 需要真正的 kanban.md 文件时, 使用另存为… 将看板放入文件夹.",
                'draft.introFolder': "改为打开文件夹",
                'status.folder': "文件夹",
                'board.label': "看板",
                'board.choose': "看板",
                'board.untitled': "未命名",
                'board.openBoards': "已打开的看板",
                'board.hint': "关闭的看板会移到 ☰ › 最近打开. Kanban.md 会重新打开上次使用的看板.",
                'board.close': "关闭 {name}",
                'board.closeHint': "关闭 (保留在最近打开中)",
                'board.closed': "已关闭 {name}. 可在 ☰ › 最近打开 中找到.",
                'board.subDraft': "此浏览器中的草稿",
                'board.subWeb': "{place} · 只读",
                'board.subPicked': "{name} · 只读",
                'board.recent': "最近打开",
                'board.recentEmpty': "关闭的看板会显示在这里.",
                'board.clearRecent': "清除最近记录",
                'board.recentCleared': "已清除最近记录. 关闭的草稿会保留, 因为它们只存在于此浏览器中.",
                'board.needsPerm': "需要编辑权限",
                'board.pickAgain': "重新选择文件夹",
                'board.rename': "重命名看板",
                'board.renameLabel': "名称",
                'board.renameConfirm': "重命名",
                'board.renameHint': "修改 kanban.md 顶部的 `# 标题`, 让每个浏览器、智能体和 git 看到同一个名称.",
                'board.renameHintDraft': "保存为此草稿的 `# 标题`. 另存为… 会将其写入 kanban.md.",
                'board.renamed': "看板已重命名",
                'board.deleteDraft': "删除草稿看板",
                'board.deleteTitle': "删除 {name} ?",
                'board.deleteText': "此草稿只存在于此浏览器中, 删除后其 {count} 个任务将永久丢失. 如果以后可能需要, 请先另存为文件.",
                'board.deleteConfirm': "删除草稿",
                'board.saveFirst': "先另存为…",
                'board.deleted': "已删除 {name}",
                'board.dialogClose': "关闭",
                'perm.title': "允许编辑 {name} ?",
                'perm.text': "Kanban.md 记得此文件夹, 但浏览器需要您重新同意, 才能再次保存到 {folder}. Chrome 接下来会显示自己的提示.",
                'perm.allow': "允许编辑",
                'perm.readOnly': "以只读方式打开",
                'perm.status': "在允许编辑之前为只读",
                'perm.openedReadOnly': "已以只读方式打开. 可随时在状态栏中允许编辑.",
                'lost.title': "重新选择 {name}",
                'lost.text': "此浏览器无法在两次访问之间记住文件夹. 请重新选择 {folder} 以打开它. 在 Chrome 或 Edge 中只需点击一次即可重新打开.",
                'lost.pick': "选择文件夹…",
                'saveAs.title': "将 “{name}” 另存为文件",
                'saveAs.intro': "Kanban.md 会将 `kanban.md` 和 `archive.md` 写入您选择的文件夹, 之后一直保存在那里. 智能体和 git 从此可以使用这些文件.",
                'saveAs.nameLabel': "看板名称",
                'saveAs.nameHint': "写入 kanban.md 顶部的 `# 标题`. 文件夹可以任意命名.",
                'saveAs.pickNote': "请选择空文件夹, 或没有 kanban.md 的文件夹. 浏览器会询问一次编辑权限.",
                'saveAs.choose': "选择文件夹…",
                'saveAs.downloadIntro': "此浏览器无法写入文件夹, 因此另存为会下载看板的两个文件.",
                'saveAs.downloadNote': "请将它们放在同一个文件夹中. 以后要编辑, 可在 Chrome 或 Edge 中打开该文件夹, 或在其中运行 `kanbanmd serve`.",
                'saveAs.download': "下载文件",
                'saveAs.downloaded': "kanban.md 和 archive.md 已在您的下载文件夹中.",
                'saveAs.downloadedKeep': "草稿保留在此浏览器中, 您可以继续工作. 之后的修改要再次保存后才会出现在下载的文件中.",
                'saveAs.keepWorking': "继续工作",
                'saveAs.done': "完成",
                'welcome.newBoard': "或先新建未命名看板, 稍后再保存",
                'web.readOnly': '只读',
                'web.confirmTitle': '打开共享看板？',
                'web.confirmText': 'Kanban.md 将下载此看板并以只读方式显示。只会向该网站请求看板文件，不会保存任何内容。',
                'web.confirmOpen': '打开看板',
                'web.cancel': '取消',
                'web.dontOpen': '不打开',
                'web.errorTitle': '无法打开此看板',
                'web.from': '托管于 {host}',
                'web.loading': '正在打开看板…',
                'web.retry': '重试',
                'web.otherAddress': '打开其他地址',
                'web.otherFolder': '选择其他文件夹',
                'web.backToStart': '返回开始页面',
                'web.error.invalid': '看板地址必须是网址（http 或 https）。',
                'web.error.notFound': '此地址下没有 kanban.md。',
                'web.error.network': '无法下载看板。你可能已离线，或该网站不允许其他页面读取其文件。GitHub 原始链接和 GitHub Pages 可用。',
                'web.error.http': '网站返回了错误（{status}）。',
                'web.error.tooLarge': '文件太大，无法打开（超过 5 MB）。',
                'web.error.notBoard': '此文件不是 Kanban.md 看板。',
                'web.error.noBoard': '此文件夹中没有 kanban.md。',
                'picked.opened': '已打开 {name}',
                'picked.noteTitle': '在此浏览器中打开文件夹',
                'picked.noteText': '浏览器会称之为“上传”。**不会向任何地方发送内容。** Kanban.md 只读取所选文件夹中的 .md 文件，并且只在此标签页内进行。',
                'picked.noteContinue': '继续',
                'notif.loadError': '无法加载看板',
                'status.served': '服务端看板',
                'status.stopped': 'kanbanmd 已停止：更改不会被保存。请重新运行“kanbanmd serve”并打开其地址。',
                'status.expired': '会话已过期：请打开 kanbanmd serve 输出的新地址。',
                'status.synced': '同步于 {time}',
                'serveHelp.title': '在浏览器中编辑此文件夹',
                'serveHelp.intro': '你看到的是只读副本。要编辑真实文件，请用 kanbanmd 提供该文件夹（需要 Node 18 或更高版本）。',
                'serveHelp.step1': '在你选择的文件夹中打开终端。',
                'serveHelp.step2': '运行此命令：',
                'serveHelp.step3': '浏览器会打开看板，更改会保存到真实文件。',
                'serveHelp.copy': '复制',
                'serveHelp.copied': '已复制',
                'serveHelp.close': '关闭',
                'status.read': '读取于 {time}',
                'status.readRefresh': '读取于 {time}。刷新。',
                'status.refreshed': '看板已更新',
                'status.upToDate': '已是最新',
                'status.refreshFailed': '无法刷新看板。请检查网络连接后重试。',
                'picked.refreshTitle': '刷新此文件夹',
                'picked.refreshText': '浏览器无法自行重新读取文件夹。要刷新，请再次选择 **{name}**。如果选择其他文件夹，将改为打开那个看板。',
                'picked.refreshContinue': '选择文件夹',
                'picked.refreshServe': '要自动更新，请使用 **kanbanmd serve**。',
                'picked.refreshHow': '如何操作？',
                'picked.edit': '用 kanbanmd 编辑',
                'picked.editHint': '要在任何浏览器中编辑此看板，请在该文件夹中运行“kanbanmd serve”（需要 Node）。点击复制命令。',
                'welcome.openUrl': '或从网址打开看板',
                'header.home': 'Kanban.md 网站',
                'header.source': 'GitHub 上的源代码',
                'header.newTask': '任务',
                'header.archives': '归档',
                'header.columns': '列设置',
                'menu.language': '语言',
                'menu.theme': '主题',
                'menu.themeAuto': '自动',
                'menu.themeLight': '浅色',
                'menu.themeDark': '深色',
                'filters.title': '筛选',

                // Filters
                'filters.tags': '标签:',
                'filters.category': '类别:',
                'filters.user': '用户:',
                'filters.priority': '优先级:',
                'filters.select': '选择...',
                'filters.add': '+',
                'filters.clearAll': '清空全部',
                'filters.search': '在任务中搜索...',
                'filters.searchClear': '',

                // Welcome screen
                'welcome.title': '欢迎!',
                'welcome.description': '选择包含您 Markdown 文件的文件夹 (kanban.md 和 archive.md)',
                'welcome.start': '开始使用',
                'welcome.howItWorks': '工作原理?',
                'welcome.step1': '点击上方的"开始使用"',
                'welcome.step2': '选择包含您 Markdown 文件的文件夹',
                'welcome.step3': '应用将自动加载 kanban.md',
                'welcome.step4': '通过看板可视化地管理任务',
                'welcome.step5': '更改将保存到 Markdown 文件中',
                'welcome.browserWarning': '编辑文件夹需要 Chrome 86+、Edge 86+ 或 Opera 72+。任何浏览器都可以从网址以只读方式查看看板。',

                // Task detail modal
                'taskDetail.title': '任务详情',
                'taskDetail.close': '关闭',
                'taskDetail.delete': '删除',
                'taskDetail.archive': '归档',
                'taskDetail.edit': '编辑',

                // Task form modal
                'taskForm.newTask': '新建任务',
                'taskForm.editTask': '编辑任务',
                'taskForm.titleLabel': '标题 *',
                'taskForm.columnLabel': '列 *',
                'taskForm.priorityLabel': '优先级',
                'taskForm.priorityNone': '无',
                'taskForm.priorityCritical': '紧急',
                'taskForm.priorityHigh': '高',
                'taskForm.priorityMedium': '中',
                'taskForm.priorityLow': '低',
                'taskForm.categoryLabel': '类别',
                'taskForm.categoryPlaceholder': '前端、后端...',
                'taskForm.assignedLabel': '分配给',
                'taskForm.assignedPlaceholder': '@用户名',
                'taskForm.createdLabel': '创建于',
                'taskForm.startedLabel': '开始于',
                'taskForm.dueLabel': '截止于',
                'taskForm.completedLabel': '完成于',
                'taskForm.tagsLabel': '标签',
                'taskForm.tagsPlaceholder': '#bug #feature',
                'taskForm.tagsHelp': '用空格分隔',
                'taskForm.markdownSupported': '基础 Markdown',
                'taskForm.descriptionLabel': '描述',
                'taskForm.subtasksLabel': '子任务',
                'taskForm.subtaskPlaceholder': '添加子任务...',
                'taskForm.subtaskAdd': '+ 添加',
                'taskForm.notesLabel': '备注',
                'taskForm.notesPlaceholder': '技术备注、结果、决策等...',
                'taskForm.descriptionHelp': '支持: **粗体**, *斜体*, `代码`, - 列表, [链接](url)',
                'taskForm.notesHelp': '支持: **粗体**, *斜体*, `代码`, - 列表, [链接](url), #### 子节标题',
                'taskForm.cancel': '取消',
                'taskForm.create': '创建',
                'taskForm.save': '保存',

                // Columns modal
                'columns.title': '管理列',
                'columns.add': '+ 添加列',

                // Archives modal
                'archives.title': '归档',
                'archives.search': '在归档中搜索...',
                'archives.empty': '无已归档任务',

                // Project selector
                'projects.select': '选择一个项目...',

                // Task metadata in detail modal
                'meta.priority': '优先级',
                'meta.status': '状态',
                'meta.category': '类别',
                'meta.assigned': '分配给',
                'meta.created': '创建日期',
                'meta.started': '开始日期',
                'meta.due': '截止日期',
                'meta.completed': '完成日期',
                'meta.tags': '标签',
                'meta.description': '描述',
                'meta.subtasks': '子任务 ({completed}/{total})',
                'meta.notes': '备注',

                // Empty states
                'empty.noTasks': '暂无任务',

                // Buttons and actions
                'action.restore': '恢复',
                'action.delete': '',
                'action.edit': '',
                'action.moveUp': '上移',
                'action.moveDown': '下移',

                // Tooltips
                'tooltip.filterByCategory': '按此类别筛选',
                'tooltip.filterByUser': '按此用户筛选',
                'tooltip.filterByTag': '按此标签筛选',
                'tooltip.filterByPriority': '按此优先级筛选',
                'tooltip.doubleClickEdit': '双击编辑',
                'tooltip.delete': '删除',
                'tooltip.overdue': '已逾期',
                'tooltip.dueSoon': '即将到期',

                // Notifications
                'notif.folderLoaded': '文件夹加载成功!',
                'notif.folderError': '加载文件夹时出错',
                'notif.initializingFolder': '正在初始化文件夹...',
                'notif.filesInitialized': '文件初始化成功! (kanban.md 和 archive.md)',
                'notif.filesError': '创建文件时出错',
                'notif.projectLoaded': '项目 "{name}" 已加载',
                'notif.permissionDenied': '无此项目的访问权限',
                'notif.projectError': '切换项目时出错',
                'notif.projectRenamed': '项目重命名成功',
                'notif.projectDeleted': '项目已从列表中移除',
                'notif.renameError': '重命名时出错',
                'notif.projectRestored': '项目已自动恢复',
                'notif.taskMoved': '任务已移动!',
                'notif.taskEdited': '任务 {id} 已更新!',
                'notif.taskCreated': '任务 {id} 已创建!',
                'notif.taskArchived': '任务已归档!',
                'notif.taskDeleted': '任务已永久删除',
                'notif.taskRestored': '任务已恢复至原列!',

                // Prompts and confirmations
                'prompt.projectName': '项目名称 (留空则使用 "{name}"):',
                'prompt.renameProject': '新项目名称:',
                'prompt.columnName': '列名称:',
                'prompt.columnId': '列 ID (例如: todo, done):',
                'prompt.editSubtask': '编辑子任务:',
                'confirm.deleteColumn': '删除此列?',
                'confirm.deleteSubtask': '删除此子任务?',
                'confirm.deleteProject': '从近期列表中移除项目 "{name}" ?\n\n此操作仅会将其从下拉列表中移除, 您的文件不会被删除.',
                'confirm.archiveTask': '归档任务 "{title}"?',
                'confirm.deleteTask': '⚠️ 警告: 永久删除任务 "{title}"?\n\n此操作无法撤销.',
                'confirm.deleteTaskFromArchive': '⚠️ 警告: 永久删除任务 "{title}"?\n\n此操作无法撤销.\n\n若希望保留历史记录, 请改用“归档”功能.',

                // Alerts

                // Subtasks in detail modal
                'subtask.newPlaceholder': '新的子任务...',

                // Markdown generation
                'markdown.archiveTitle': '# 任务归档',
                'markdown.archiveDesc': '> 已归档的任务',
                'markdown.archiveSection': '## ✅ 归档',
                'markdown.configSection': '## ⚙️ 配置',
                'markdown.configColumns': '**列**:',
                'markdown.configCategories': '**类别**:',
                'markdown.configUsers': '**用户**:',
                'markdown.configPriorities': '**优先级**:',
                'markdown.configTags': '**标签**:',

                // Language selector
                'language.label': '语言:',
                'language.en': 'English',
                'language.fr': 'Français',
                'language.zh_cn': '简体中文'
            }
        };

        const priorityIconClasses = {
          // Color circles
          '🟢': 'Green',
          '🟡': 'Yellow',
          '🟠': 'Orange',
          '🔴': 'Red',
          '🔵': 'Blue',
          '🟣': 'Purple',
          '⚪': 'White',
          '⚫': 'Black',
          // Hearts
          '❤️': 'Red',
          '🧡': 'Orange',
          '💛': 'Yellow',
          '💚': 'Green',
          '💙': 'Blue',
          '💜': 'Purple',
          '🤍': 'White',
          '🖤': 'Black',
          // Squares
          '🟥': 'Red',
          '🟧': 'Orange',
          '🟨': 'Yellow',
          '🟩': 'Green',
          '🟦': 'Blue',
          '🟪': 'Purple',
          // Diamonds
          '🔶': 'Orange',
          '🔷': 'Blue',
          '🔸': 'Orange',
          '🔹': 'Blue',
          // Stars
          '⭐': 'Yellow',
          '🌟': 'Yellow',
          // Flags
          '🚩': 'Red',
          '🏴': 'Black',
          '🏳️': 'White',
          // Alert symbols
          '⚠️': 'Yellow',
          '🔥': 'Orange',
          '💥': 'Red',
          '⚡': 'Yellow',
          // Arrows
          '⬆️': 'Red',
          '➡️': 'Blue',
          '⬇️': 'Green',
          // Exclamation/Question
          '❗': 'Red',
          '❓': 'Blue',
          '❕': 'Red',
          '❔': 'Blue',
        }

        // Translation function
        function t(key, params = {}) {
            let text = translations[currentLanguage]?.[key] || translations['en'][key] || key;

            // Replace parameters in text
            Object.keys(params).forEach(param => {
                text = text.replace(`{${param}}`, () => params[param]); // a function: '$&' in a name stays literal
            });

            return text;
        }

        // Clean function
        function clean(text) {
            // Remove any non-alphanumeric characters (emojis, symbols, etc.)
            return text.replace(/[^\w\s]+/, '').trim();
        }

        // Get first emoji from text
        function getFirstEmoji(text) {
            const matches = text.match(/[^\w\s]+/);
            if (!matches) {
                return '';
            }

            // Take matched emojis, expand to array, take first element
            // This method is required to handle double byte characters
            return [...matches[0]][0] || '';
        }

        // Translate priority default values
        function displayPriority(priority) {
            if (!priority || currentLanguage === 'en') return priority;

            const emoji = getFirstEmoji(priority);
            const text = clean(priority);

            // Map default English priorities to translation keys
            const keyMap = {
                'Critical': 'taskForm.priorityCritical',
                'High': 'taskForm.priorityHigh',
                'Medium': 'taskForm.priorityMedium',
                'Low': 'taskForm.priorityLow'
            };

            // If it's a default priority, translate it
            if (keyMap[text]) {
                const translatedText = t(keyMap[text]);
                return emoji + (emoji ? ' ' : '') + translatedText;
            }

            // Custom priority - return as-is
            return priority;
        }

        // Priorities are shown as a colored dot plus their name; the emoji in the board config only picks the dot's color
        function priorityConfigEntry(priority) {
            return (config.priorities || []).find(p => clean(p) === clean(priority || ''));
        }

        function priorityClass(priority) {
            const emoji = getFirstEmoji(priorityConfigEntry(priority) || priority || '');
            return priorityIconClasses[emoji] || 'Default';
        }

        function priorityLabel(priority) {
            return displayPriority(clean(priority || ''));
        }

        // Shape per rank so priority never relies on color alone. Rank = position in the board's
        // priority list (first = most urgent); color still comes from the config emoji.
        const PRIO_SHAPES = {
            'up2': '<path d="M4 7.5l4-4 4 4M4 12.5l4-4 4 4"/>',
            'up': '<path d="M4 10l4-4 4 4"/>',
            'eq': '<path d="M4 6.5h8M4 10.5h8"/>',
            'down': '<path d="M4 6l4 4 4-4"/>',
            'down2': '<path d="M4 3.5l4 4 4-4M4 8.5l4 4 4-4"/>',
            'none': '<circle cx="8" cy="8" r="2.5"/>'
        };
        const PRIO_LADDERS = {
            1: ['eq'], 2: ['up', 'down'], 3: ['up', 'eq', 'down'], 4: ['up2', 'up', 'eq', 'down'],
            5: ['up2', 'up', 'eq', 'down', 'down2']
        };

        function prioShape(priority) {
            const list = (config.priorities || []).map(clean);
            const i = list.indexOf(clean(priority || ''));
            if (i < 0) return 'none';
            const n = list.length;
            const ladder = PRIO_LADDERS[n] || PRIO_LADDERS[5];
            return ladder[PRIO_LADDERS[n] ? i : Math.round(i * 4 / (n - 1))];
        }

        // Colored symbol, as HTML. Extra attributes (data-filter, title…) go on the wrapper span.
        function priorityIcon(priority, attrs = '') {
            return `<span class="prio ${priorityClass(priority)}" ${attrs}><svg viewBox="0 0 16 16" aria-hidden="true">${PRIO_SHAPES[prioShape(priority)]}</svg></span>`;
        }

        // Symbol + name, as HTML
        function priorityHtml(priority) {
            return `<span class="prio-label">${priorityIcon(priority, 'aria-hidden="true"')}${escapeHtml(priorityLabel(priority))}</span>`;
        }

        // Update all static text elements in the UI
        function updateStaticTexts() {
            // Update page title
            document.title = t('page.title');

            // Update header
            document.getElementById('headerTitle').textContent = t('header.title');
            // Rename board and Delete draft / Remove from list follow the open board: updateBoardMenuItems() (03h-boards.js)
            // the folder and back-to-service menu labels depend on the source: applySourceUi() sets them
            document.querySelector('#openUrlBtn .mi-label').textContent = t('header.openUrl');
            if (typeof updateDraftMenu === 'function') updateDraftMenu();
            document.querySelector('#homeLink .mi-label').textContent = t('header.home');
            document.querySelector('#sourceLink .mi-label').textContent = t('header.source');
            document.getElementById('newTaskBtn').textContent = t('header.newTask');
            document.getElementById('newTaskBtn').title = t('kb.newTaskTip');
            document.querySelector('#shortcutsBtn .mi-label').textContent = t('kb.menu');
            document.querySelector('#archiveBtn .mi-label').textContent = t('header.archives');
            document.querySelector('#manageColsBtn .mi-label').textContent = t('header.columns');
            document.getElementById('languageLabel').textContent = t('menu.language');
            document.getElementById('filterToggleLabel').textContent = t('filters.title');
            if (typeof updateThemeUi === 'function') updateThemeUi();

            // Update language selector to match current language
            if (!ddRoot('languageSelector')._ddOptions) {
                ddSetOptions('languageSelector', [
                    { value: 'en', label: 'English' }, { value: 'fr', label: 'Français' },
                    { value: 'de', label: 'Deutsch' }, { value: 'zh_cn', label: '简体中文' }
                ]);
            }
            ddSetValue('languageSelector', currentLanguage, true);

            // Update welcome screen
            renderWelcomeScreen();
            applySourceUi(); // the read-only banner

            // Update modals
            renderTaskDetailModal();
            updateTaskFormLabels();
            renderColumnsModal();
            renderArchivesModal();

            // Update filters
            updateFilterLabels();
        }

        // Render welcome screen with translations
        function renderWelcomeScreen() {
            const welcomeScreen = document.getElementById('welcomeScreen');
            if (welcomeScreen) {
                // An address being opened (?board=) gets the screen to itself: no welcome or how-to around it.
                welcomeScreen.classList.toggle('is-web-gate', !!webNotice);
                if (webNotice) { welcomeScreen.innerHTML = webNoticeHtml(); return; }
                welcomeScreen.innerHTML = `
            <h2>${t('welcome.title')}</h2>
            <p>${t('welcome.description')}</p>
            <button onclick="document.getElementById('selectFolderBtn').click()" class="btn btn-primary" style="height: 40px; padding: 0 var(--s-5);">
                ${t('welcome.start')}
            </button>
            <p class="welcome-alt"><button type="button" class="btn btn-ghost" onclick="newUntitledBoard()">${t('welcome.newBoard')}</button></p>
            <p class="welcome-alt"><button type="button" class="btn btn-ghost" onclick="openBoardFromUrl()">${t('welcome.openUrl')}</button></p>
            <div class="welcome-card">
                <h3>${t('welcome.howItWorks')}</h3>
                <ol>
                    <li>${t('welcome.step1')}</li>
                    <li>${t('welcome.step2')}</li>
                    <li>${t('welcome.step3')}</li>
                    <li>${t('welcome.step4')}</li>
                    <li>${t('welcome.step5')}</li>
                </ol>
                <p class="note${'showDirectoryPicker' in window ? '' : ' warn'}">${t('welcome.browserWarning')}</p>
            </div>
                `;
            }
        }

        // Render task detail modal structure with translations
        function renderTaskDetailModal() {
            const modalTitle = document.getElementById('modalTitle');
            if (modalTitle) {
                modalTitle.textContent = t('taskDetail.title');
            }

            // Update buttons in task detail modal
            const taskModal = document.getElementById('taskModal');
            if (taskModal) {
                const actions = taskModal.querySelector('.actions');
                if (actions && readOnly()) actions.innerHTML = '';
                else if (actions) {
                    actions.innerHTML = `
                        <div class="push">
                            <button class="btn btn-danger" onclick="deleteCurrentTask()">${t('taskDetail.delete')}</button>
                            <button class="btn btn-secondary" onclick="archiveCurrentTask()">${t('taskDetail.archive')}</button>
                        </div>
                        <button class="btn btn-primary" id="editTaskBtn" onclick="editCurrentTask()">${t('taskDetail.edit')}</button>
                    `;
                }
            }
        }

        // Update task form labels and placeholders
        function updateTaskFormLabels() {
            const formLabels = {
                'taskTitle': { prev: 'label', text: t('taskForm.titleLabel') },
                'taskStatus': { prev: 'label', text: t('taskForm.columnLabel') },
                'taskPriority': { prev: 'label', text: t('taskForm.priorityLabel') },
                'taskCategory': { prev: 'label', text: t('taskForm.categoryLabel'), placeholder: t('taskForm.categoryPlaceholder') },
                'taskAssignee': { prev: 'label', text: t('taskForm.assignedLabel'), placeholder: t('taskForm.assignedPlaceholder') },
                'taskCreated': { prev: 'label', text: t('taskForm.createdLabel') },
                'taskStarted': { prev: 'label', text: t('taskForm.startedLabel') },
                'taskDue': { prev: 'label', text: t('taskForm.dueLabel') },
                'taskCompleted': { prev: 'label', text: t('taskForm.completedLabel') },
                'taskTags': { prev: 'label', text: t('taskForm.tagsLabel'), placeholder: t('taskForm.tagsPlaceholder') },
                'taskDescription': { prev: 'label', text: t('taskForm.descriptionLabel') },
                'taskNotes': { prev: 'label', text: t('taskForm.notesLabel'), placeholder: t('taskForm.notesPlaceholder') },
                'formSubtaskInput': { placeholder: t('taskForm.subtaskPlaceholder') }
            };

            // Update all labels and placeholders
            Object.keys(formLabels).forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;

                const config = formLabels[id];

                // Update label
                if (config.prev === 'label') {
                    const label = el.previousElementSibling;
                    if (label && label.tagName === 'LABEL') {
                        label.textContent = config.text;
                    } else {
                        // Try to find label by for attribute
                        const labelEl = document.querySelector(`label[for="${id}"]`);
                        if (labelEl) labelEl.textContent = config.text;
                    }
                }

                // Update placeholder
                if (config.placeholder) {
                    el.placeholder = config.placeholder;
                }
            });

            // Update form help texts
            const tagsHelp = document.querySelector('label[for="taskTags"] + input + small');
            if (tagsHelp) tagsHelp.textContent = t('taskForm.tagsHelp');

            // "Markdown supported" under Description and Notes; the syntax itself is in its tooltip (07-columns-form.js)
            document.querySelectorAll('.md-hint-btn').forEach((b) => { b.textContent = t('taskForm.markdownSupported'); });
            const descriptionTip = document.getElementById('taskDescriptionMdTip');
            if (descriptionTip) descriptionTip.textContent = t('taskForm.descriptionHelp');
            const notesTip = document.getElementById('taskNotesMdTip');
            if (notesTip) notesTip.textContent = t('taskForm.notesHelp');

            // Update subtasks label
            const subtasksLabel = document.querySelector('#formSubtasksList').previousElementSibling;
            if (subtasksLabel) subtasksLabel.textContent = t('taskForm.subtasksLabel');

            // Update subtask add button
            const subtaskBtn = document.querySelector('#formSubtaskInput + button');
            if (subtaskBtn) subtaskBtn.textContent = t('taskForm.subtaskAdd');

            // Update cancel button
            const cancelBtn = document.querySelector('#newTaskForm .actions button[type="button"]');
            if (cancelBtn) cancelBtn.textContent = t('taskForm.cancel');
        }

        // Update filter bar labels
        function updateFilterLabels() {
            const filterBar = document.getElementById('filterBar');
            if (!filterBar) return;

            // Update global search placeholder
            const searchInput = document.getElementById('globalSearchInput');
            if (searchInput) searchInput.placeholder = t('filters.search');

            // Update filter labels
            const names = { tag: t('filters.tags'), category: t('filters.category'), user: t('filters.user'), priority: t('filters.priority') };
            filterBar.querySelectorAll('.fdrop').forEach(d => {
                d.querySelector('.flabel').textContent = names[d.dataset.type].replace(/\s*[:\uFF1A]\s*$/, '');
            });

            // Update clear button
            renderFilters();  // the Clear all button lives in the chips row
        }

        // Render columns modal structure with translations
        function renderColumnsModal() {
            const modalTitle = document.getElementById('columnsModalTitle');
            if (modalTitle) modalTitle.textContent = t('columns.title');

            const addBtn = document.getElementById('addColumnBtn');
            if (addBtn) addBtn.textContent = t('columns.add');
        }

        // Render archives modal structure with translations
        function renderArchivesModal() {
            const modalTitle = document.getElementById('archiveModalTitle');
            if (modalTitle) modalTitle.textContent = t('archives.title');

            const searchInput = document.getElementById('archiveSearch');
            if (searchInput) searchInput.placeholder = t('archives.search');
            const backlogSearch = document.getElementById('backlogSearch');
            if (backlogSearch) backlogSearch.placeholder = t('backlog.search');
        }

        // Set language and save to localStorage
        function setLanguage(lang) {
            if (!translations[lang]) {
                console.warn(`Language "${lang}" not available, falling back to English`);
                lang = 'en';
            }

            currentLanguage = lang;
            localStorage.setItem('preferredLanguage', lang);

            // Update static text elements
            updateStaticTexts();

            // Update filter dropdowns (including priorities)
            updateAutocomplete();

            // Re-render the interface
            renderKanban();
            updateProjectSelector();
            renderArchivesModal();

            console.log(`Language changed to: ${lang}`);
        }

        // Initialize language based on saved preference or browser language
        function initLanguage() {
            // Check for saved preference first
            const savedLang = localStorage.getItem('preferredLanguage');
            if (savedLang) {
                currentLanguage = savedLang;
                return;
            }

            // Detect browser language
            const browserLang = navigator.language || navigator.userLanguage;
            const langCode = browserLang.toLowerCase().split('-')[0]; // e.g., "en-US" -> "en"

            // Check if we support this language, otherwise fallback to English
            if (translations[langCode]) {
                currentLanguage = langCode;
            } else {
                currentLanguage = 'en'; // Default fallback
            }

            // Save the detected/default language
            localStorage.setItem('preferredLanguage', currentLanguage);

            console.log(`Language initialized to: ${currentLanguage}`);
        }

        // Initialize language on page load
        initLanguage();
        // Update static texts after DOM loads
        document.addEventListener('DOMContentLoaded', updateStaticTexts);


        // IndexedDB for persisting directory handles (multiple projects)
        const DB_NAME = 'TaskManagerDB';
        const DB_VERSION = 2; // Increment version for schema change
        const STORE_NAME = 'settings';
        const PROJECTS_KEY = 'recentProjects';
        const MAX_RECENT_PROJECTS = 10;
