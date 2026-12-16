        // Keyboard: shortcuts on the board, and a task form you can fill in without touching the mouse.
        // Single keys only act when nothing is being typed into and no dialog is open, so they never eat text.
        // The cards use a roving tabindex: one card is in the tab order (the last one the keyboard was on), and the
        // arrow keys move between them, so a board of 1,000 cards is still one Tab stop.

        let kbCardId = null; // the card the keyboard is on; kept by id because every render replaces the cards

        function kbTyping(el) {
            return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
        }
        function kbModalOpen() { return !!document.querySelector('.modal.active'); }
        function kbBoardShown() { return document.getElementById('kanbanView').style.display !== 'none'; }
        function kbCardEl(id) { return id ? document.querySelector(`#kanbanBoard .task-card[data-task-id="${CSS.escape(id)}"]`) : null; }

        // The cards as columns of rows, as they are drawn (the backlog and archive rails hold no cards).
        function kbGrid() {
            return [...document.querySelectorAll('#kanbanBoard .kanban-column:not(.is-rail)')]
                .map(col => ({ id: col.dataset.columnId, cards: [...col.querySelectorAll('.task-card')] }));
        }

        function kbFocusCard(el) {
            if (!el) return;
            document.querySelectorAll('#kanbanBoard .task-card[tabindex="0"]').forEach(c => { if (c !== el) c.tabIndex = -1; });
            el.tabIndex = 0;
            kbCardId = el.dataset.taskId;
            el.focus();
            el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }

        // After a render: keep one card in the tab order, and put focus back if the render took it from a card.
        function kbAfterRender(hadCardFocus) {
            const el = kbCardEl(kbCardId) || document.querySelector('#kanbanBoard .task-card');
            if (!el) return;
            el.tabIndex = 0;
            if (hadCardFocus && !kbModalOpen()) kbFocusCard(el);
        }

        // When the task form or the details close, go back to the card the keyboard was on (or the one just made).
        function kbRestoreFocus() {
            setTimeout(() => {
                if (kbModalOpen() || !kbBoardShown()) return;
                const a = document.activeElement;
                if (a && a !== document.body && a.isConnected && !a.closest('.modal')) return; // something else has it
                const card = kbCardEl(kbCardId) || document.querySelector('#kanbanBoard .task-card');
                if (card) kbFocusCard(card);
                else if (a && a.closest && a.closest('.modal')) a.blur(); // never leave focus inside a closed dialog
            }, 0);
        }

        function kbMove(card, key) {
            const grid = kbGrid();
            const ci = grid.findIndex(c => c.cards.includes(card));
            if (ci < 0) return;
            const ri = grid[ci].cards.indexOf(card);
            if (key === 'up' || key === 'down') {
                kbFocusCard(grid[ci].cards[ri + (key === 'down' ? 1 : -1)]);
                return;
            }
            const step = key === 'right' ? 1 : -1;
            for (let j = ci + step; j >= 0 && j < grid.length; j += step) {
                const cards = grid[j].cards;
                if (cards.length) { kbFocusCard(cards[Math.min(ri, cards.length - 1)]); return; }
            }
        }

        // Shift + arrow: move the card to the next column (at the same height) or one place up or down in its column.
        async function kbShift(card, key) {
            if (readOnly()) return;
            const id = card.dataset.taskId;
            const grid = kbGrid();
            const ci = grid.findIndex(c => c.cards.includes(card));
            if (ci < 0) return;
            const ri = grid[ci].cards.indexOf(card);
            const others = (cards) => cards.filter(c => c !== card).map(c => c.dataset.taskId);
            let status, before;
            if (key === 'up' || key === 'down') {
                const rest = others(grid[ci].cards);
                const to = key === 'up' ? ri - 1 : ri + 1;
                if (to < 0 || to > rest.length) return; // already first or last
                status = grid[ci].id; before = rest[to] || null;
            } else {
                const target = grid[ci + (key === 'right' ? 1 : -1)];
                if (!target) return;
                status = target.id; before = others(target.cards)[ri] || null;
            }
            kbCardId = id;
            // Relocates the task's block: the file order is the board order.
            const moved = await moveTask(id, status, before);
            const el = kbCardEl(id);
            kbFocusCard(el);
            if (moved) { // say where it went, so a screen reader hears the move (the notification is a live region)
                const list = el ? [...el.closest('.task-list').querySelectorAll('.task-card')] : [];
                const col = config.columns.find((c) => c.id === status);
                const column = col ? splitColumnIcon(col.name).words || col.name : status;
                showNotification(el ? t('notif.taskMovedTo', { id, column, pos: list.indexOf(el) + 1, count: list.length }) : t('notif.taskMoved'), 'success');
                flashMovedCard(id); // the same glow as a drop (08-board.js)
            }
        }

        const KB_DIRS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', k: 'up', j: 'down', h: 'left', l: 'right' };

        document.addEventListener('focusin', (e) => {
            const card = e.target.closest && e.target.closest('#kanbanBoard .task-card');
            if (card) kbCardId = card.dataset.taskId;
        });

        document.addEventListener('keydown', (e) => {
            if (e.defaultPrevented || e.isComposing) return;
            const target = e.target;

            // The task form: Ctrl/Cmd+Enter saves from any field, Enter in the subtask box adds the subtask
            // (instead of saving the whole form), and Esc closes it when nothing was changed yet.
            if (target.closest && target.closest('#newTaskForm') && document.getElementById('newTaskModal').classList.contains('active')) {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    document.getElementById('newTaskForm').requestSubmit();
                } else if (e.key === 'Enter' && target.id === 'formSubtaskInput') {
                    e.preventDefault();
                    addFormSubtask();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    requestCloseTaskForm();
                }
                return;
            }

            if (e.key === 'Escape' && target.id === 'globalSearchInput') { // leave the search box, keep the search
                target.blur();
                kbFocusCard(kbCardEl(kbCardId));
                return;
            }

            if (e.ctrlKey || e.metaKey || e.altKey || kbTyping(target)) return;

            // The task details: E edits
            if (document.getElementById('taskModal').classList.contains('active')) {
                if (e.key === 'e' && !readOnly() && currentDetailTask && tasks.includes(currentDetailTask)) { e.preventDefault(); editCurrentTask(); }
                return;
            }
            if (kbModalOpen() || !kbBoardShown() || target.closest('.popover, .dd')) return;

            const card = target.closest && target.closest('#kanbanBoard .task-card');
            if (card && target === card) {
                const dir = KB_DIRS[e.key] || KB_DIRS[e.key.toLowerCase()];
                if (dir && e.shiftKey) { e.preventDefault(); kbShift(card, dir); return; }
                if (dir) { e.preventDefault(); kbMove(card, dir); return; }
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); return; }
                if (e.key === 'e') { e.preventDefault(); const task = tasks.find(x => x.id === card.dataset.taskId); if (task) openTaskModal(task); return; }
            }

            if (e.key === 'n' || e.key === 'c') {
                e.preventDefault();
                closeMenus();
                const col = card && card.closest('.kanban-column');
                openTaskModal(null, col ? col.dataset.columnId : null);
            } else if (e.key === '/') {
                e.preventDefault();
                closeMenus();
                document.getElementById('globalSearchInput').focus();
            } else if (e.key === '?') {
                e.preventDefault();
                openShortcutsDialog();
            } else if (!card && KB_DIRS[e.key] && (target === document.body || target.closest('#kanbanView'))) {
                e.preventDefault(); // the first arrow press lands on the board
                kbFocusCard(kbCardEl(kbCardId) || document.querySelector('#kanbanBoard .task-card'));
            }
        });

        // ----- The task form's snapshot, so Esc only closes a form that holds nothing new -----
        let taskFormSnapshot = '';
        function taskFormState() {
            const fields = [...document.querySelectorAll('#newTaskForm input:not([type=checkbox]), #newTaskForm textarea')].map(el => el.value);
            return JSON.stringify([fields, formSubtasks, formBlockedBy]);
        }
        function snapshotTaskForm() { taskFormSnapshot = taskFormState(); }
        function taskFormChanged() { return taskFormState() !== taskFormSnapshot; }

        // Closing the form (Esc, the ×, Cancel): at once when nothing changed, else ask "Discard changes?" first.
        // In that dialog Keep editing has focus, so Enter keeps the form; Discard is a Tab away (or D); Esc closes the dialog.
        let discardReturnFocus = null;
        function requestCloseTaskForm() {
            if (!taskFormChanged()) { closeTaskModal(); return; }
            discardReturnFocus = document.activeElement;
            document.getElementById('discardTitle').textContent = t('discard.title');
            document.getElementById('discardText').textContent = t('discard.text');
            document.getElementById('discardYes').textContent = t('discard.discard');
            document.getElementById('discardNo').textContent = t('discard.keep');
            document.getElementById('discardHint').textContent = t('discard.hint');
            document.getElementById('discardModal').classList.add('active');
            document.getElementById('discardNo').focus();
        }
        function discardDialogOpen() { return document.getElementById('discardModal').classList.contains('active'); }
        function closeDiscardDialog() {
            document.getElementById('discardModal').classList.remove('active');
            const back = discardReturnFocus && discardReturnFocus.isConnected && discardReturnFocus.closest('#newTaskModal') ? discardReturnFocus : document.getElementById('taskTitle');
            discardReturnFocus = null;
            back.focus();
        }
        function discardTaskForm() {
            document.getElementById('discardModal').classList.remove('active');
            discardReturnFocus = null;
            closeTaskModal();
        }
        document.getElementById('discardModal').addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeDiscardDialog(); }
            else if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); discardTaskForm(); }
            else if (e.key === 'Tab') { // keep focus inside the two buttons
                e.preventDefault();
                const yes = document.getElementById('discardYes'), no = document.getElementById('discardNo');
                (document.activeElement === yes ? no : yes).focus();
            }
        });
        document.addEventListener('mousedown', (e) => { if (e.target.id === 'discardModal') closeDiscardDialog(); });

        // ----- The shortcuts dialog (?) -----
        function kbKeys(...keys) { return `<span class="kb-group">${keys.map(k => `<kbd>${escapeHtml(k)}</kbd>`).join(' ')}</span>`; } // a group never breaks across lines
        function openShortcutsDialog() {
            closeMenus();
            const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
            const rows = (title, list) => `<h3>${escapeHtml(t(title))}</h3><dl class="kb-list">${list.map(([keys, label]) => `<dt>${keys}</dt><dd>${escapeHtml(t(label))}</dd>`).join('')}</dl>`;
            document.getElementById('shortcutsTitle').textContent = t('kb.title');
            document.getElementById('shortcutsBody').innerHTML =
                rows('kb.board', [
                    [kbKeys('N'), 'kb.newTask'],
                    [kbKeys('/'), 'kb.search'],
                    [kbKeys('?'), 'kb.help'],
                    [kbKeys('Esc'), 'kb.close'],
                ]) +
                rows('kb.cards', [
                    [`${kbKeys('←', '↑', '↓', '→')} ${escapeHtml(t('kb.or'))} ${kbKeys('H', 'J', 'K', 'L')}`, 'kb.navigate'],
                    [`${kbKeys('Enter')}`, 'kb.open'],
                    [kbKeys('E'), 'kb.edit'],
                    [`${kbKeys('Shift')} + ${kbKeys('←', '→')}`, 'kb.moveColumn'],
                    [`${kbKeys('Shift')} + ${kbKeys('↑', '↓')}`, 'kb.moveRow'],
                ]) +
                rows('kb.form', [
                    [kbKeys('Enter'), 'kb.formSave'],
                    [`${kbKeys(mod)} + ${kbKeys('Enter')}`, 'kb.formSaveAny'],
                    [kbKeys('Tab'), 'kb.formNext'],
                    [kbKeys('Esc'), 'kb.formClose'],
                ]);
            document.getElementById('shortcutsClose').textContent = t('kb.done');
            document.getElementById('shortcutsModal').classList.add('active');
            document.getElementById('shortcutsClose').focus();
        }
        function closeShortcutsDialog() {
            document.getElementById('shortcutsModal').classList.remove('active');
            kbRestoreFocus();
        }
