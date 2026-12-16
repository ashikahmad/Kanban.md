        // Board motion: when a filter or the search changes which cards show, the board eases into its new state instead of
        // jumping. renderKanban() rebuilds every card, so this works FLIP-style around it: note where each visible card was,
        // render, then animate each card from its old spot to its new one. Cards that are new fade in; cards that left fade
        // out as a ghost copy, since their real element is already gone. Only cards in view are animated (the rest have
        // nobody watching), so a board with thousands of cards costs no more than one screenful. Reduced motion: no motion.
        // Short and quiet on purpose: this is a work tool, so motion only explains the change and never makes anyone wait.
        const BOARD_MOTION = { move: 160, enter: 140, leave: 100, enterDelay: 40, row: 160, ease: 'cubic-bezier(0.2, 0, 0, 1)' };
        const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

        function renderKanbanAnimated() {
            const board = document.getElementById('kanbanBoard');
            const view = document.getElementById('kanbanView');
                        if (!board || !view || reducedMotion() || typeof Element.prototype.animate !== 'function') { renderKanban(); return; }

            // A card counts as in view if any of it shows in the board's scroller (a little margin so edge cards move too).
            const vr = view.getBoundingClientRect();
            const inView = (r) => r.bottom > vr.top - 40 && r.top < vr.bottom + 40 && r.right > vr.left - 40 && r.left < vr.right + 40;

            // First: where each card is now. A card still mid-animation is measured where it shows, so a quick second
            // change carries on from there instead of snapping.
            const before = new Map();
            board.querySelectorAll('.kanban-column[data-column-id] .task-card[data-task-id]').forEach((el) => {
                const r = el.getBoundingClientRect();
                if (!inView(r)) return;
                const col = el.closest('.kanban-column');
                before.set(el.dataset.taskId, { el, rect: r, colId: col.dataset.columnId, colRect: col.getBoundingClientRect() });
            });

            renderKanban();

            // Last, Invert, Play.
            const after = new Map();
            board.querySelectorAll('.kanban-column[data-column-id] .task-card[data-task-id]').forEach((el) => after.set(el.dataset.taskId, el));
            const { move, enter, leave, enterDelay, ease } = BOARD_MOTION;
            const anyLeft = [...before.keys()].some((id) => !after.has(id));

            after.forEach((el, id) => {
                const r = el.getBoundingClientRect();
                const was = before.get(id);
                if (was) {
                    const dx = was.rect.left - r.left, dy = was.rect.top - r.top;
                    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
                    if (!inView(r) && !inView(was.rect)) return;
                    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: move, easing: ease });
                } else if (inView(r)) {
                    // New in the result: grow in place once the leaving cards have mostly cleared.
                    el.animate([{ opacity: 0, transform: 'scale(0.98)' }, { opacity: 1, transform: 'none' }],
                        { duration: enter, delay: anyLeft ? enterDelay : 0, easing: ease, fill: 'backwards' });
                }
            });

            // Leaving cards: a copy fades out where the card was, in its own column, under the sticky title row.
            before.forEach((was, id) => {
                if (after.has(id)) return;
                const col = board.querySelector(`.kanban-column[data-column-id="${CSS.escape(was.colId)}"]`);
                if (!col) return;
                const ghost = was.el.cloneNode(true);
                ghost.removeAttribute('id');
                ghost.classList.add('task-card--leaving');
                ghost.setAttribute('aria-hidden', 'true');
                ghost.setAttribute('tabindex', '-1');
                ghost.style.left = `${was.rect.left - was.colRect.left}px`;
                ghost.style.top = `${was.rect.top - was.colRect.top}px`;
                ghost.style.width = `${was.rect.width}px`;
                ghost.style.height = `${was.rect.height}px`;
                col.classList.add('has-leaving');
                col.appendChild(ghost);
                const a = ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.98)' }],
                    { duration: leave, easing: 'ease-in', fill: 'forwards' });
                a.onfinish = () => { ghost.remove(); if (!col.querySelector('.task-card--leaving')) col.classList.remove('has-leaving'); };
            });

            // The "No tasks" note of a column that just emptied appears once its cards have faded, not through them.
            if (before.size) board.querySelectorAll('.task-list > .empty-state').forEach((el) => {
                el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: enter, delay: anyLeft ? leave : 0, easing: ease, fill: 'backwards' });
            });
        }

        // The row of active filter chips above the board. Its first chip opens the row and its last one closes it, which moves
        // the whole board, so the row's height eases instead of snapping (the board rides along). A chip that is new fades in;
        // when the row closes, the chips that were there stay, inert, while it folds away. update() replaces the row's content.
        function animateFilterRow(row, update) {
            if (!row || reducedMotion() || typeof row.animate !== 'function' || !row.offsetParent) { update(); return; }
            row.getAnimations().forEach((a) => a.cancel());
            row.querySelectorAll('.chip--leaving').forEach((el) => el.remove());
            const from = row.getBoundingClientRect().height, cs0 = getComputedStyle(row), padFrom = [cs0.paddingTop, cs0.paddingBottom];
            const had = new Set([...row.querySelectorAll('.chip[data-type]')].map((c) => `${c.dataset.type}\n${c.dataset.value}`));
            const old = [...row.children].map((el) => el.cloneNode(true));
            update();
            const to = row.getBoundingClientRect().height, cs1 = getComputedStyle(row), padTo = [cs1.paddingTop, cs1.paddingBottom];
            const { row: duration, enter, ease } = BOARD_MOTION;
            if (had.size) row.querySelectorAll('.chip[data-type]').forEach((c) => {
                if (!had.has(`${c.dataset.type}\n${c.dataset.value}`)) c.animate([{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }], { duration: enter, easing: ease });
            });
            if (Math.abs(from - to) < 1) return;
            if (!row.children.length && old.length) {
                // Closing: show the old chips while the row folds, then let it be empty again (so :empty styles apply).
                old.forEach((el) => { el.classList.add('chip--leaving'); el.setAttribute('aria-hidden', 'true'); el.inert = true; row.appendChild(el); });
            }
            // The paddings ease too: the row is border-box, so a height under its padding would not show.
            const a = row.animate([{ height: `${from}px`, paddingTop: padFrom[0], paddingBottom: padFrom[1], opacity: to > from ? 0 : 1 }, { height: `${to}px`, paddingTop: padTo[0], paddingBottom: padTo[1], opacity: to > from ? 1 : 0 }],
                { duration, easing: ease });
            row.style.overflow = 'hidden';
            const done = () => { row.style.overflow = ''; row.querySelectorAll('.chip--leaving').forEach((el) => el.remove()); };
            a.onfinish = done; a.oncancel = done;
        }
