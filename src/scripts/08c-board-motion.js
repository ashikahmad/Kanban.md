        // Board motion: when a filter or the search changes which cards show, the board eases into its new state instead of
        // jumping. renderKanban() rebuilds every card, so this works FLIP-style around it: note where each visible card was,
        // render, then animate each card from its old spot to its new one. Cards that are new fade in; cards that left fade
        // out as a ghost copy, since their real element is already gone. Only cards in view are animated (the rest have
        // nobody watching), so a board with thousands of cards costs no more than one screenful. Reduced motion: no motion.
        const BOARD_MOTION = { move: 240, enter: 200, leave: 140, enterDelay: 70, ease: 'cubic-bezier(0.2, 0, 0, 1)' };

        function renderKanbanAnimated() {
            const board = document.getElementById('kanbanBoard');
            const view = document.getElementById('kanbanView');
            const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!board || !view || reduce || typeof Element.prototype.animate !== 'function') { renderKanban(); return; }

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
                    el.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }],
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
                const a = ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.96)' }],
                    { duration: leave, easing: 'ease-in', fill: 'forwards' });
                a.onfinish = () => { ghost.remove(); if (!col.querySelector('.task-card--leaving')) col.classList.remove('has-leaving'); };
            });

            // The "No tasks" note of a column that just emptied appears once its cards have faded, not through them.
            if (before.size) board.querySelectorAll('.task-list > .empty-state').forEach((el) => {
                el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: enter, delay: anyLeft ? leave : 0, easing: ease, fill: 'backwards' });
            });
        }
