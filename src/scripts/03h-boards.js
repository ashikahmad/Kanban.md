        // ===== Boards: the open boards, Open recent, and names from the # title =====
        // Every board the page has opened is one entry of the board list (IndexedDB, STORE_NAME / BOARDS_KEY):
        //   { id, kind, name, title, open, lastAccessed, handle?, href?, legacyName? }
        //   kind   'draft' (03g-drafts.js), 'folder' (File System Access), 'web' (?board=), 'picked' (a folder read
        //          without the File System Access API: it cannot be reopened without picking it again)
        //   name   the folder's name, the web board's short address, or a draft's "Untitled N"
        //   title  the # title of its kanban.md as last seen ('' when it has none or only the generator's placeholder)
        //   open   listed in the header's board dropdown; closed boards are listed under ☰ › Open recent
        //   legacyName  the name typed in the old "Project name" prompt: written into the # title once, then dropped
        // LAST_BOARD_KEY holds the id of the board used last, which reopens on the next visit. A board served by
        // `kanbanmd serve` is not in the list: the page it serves always opens it.
        const BOARDS_KEY = 'boards';
        const PLACEHOLDER_TITLE = 'Kanban Board'; // what createDefaultBoardContent() writes: not a name
        let boardList = []; // as of the last refreshBoardList(), each folder with its permission state (_perm)
        // Folder handles that storage could not keep (only a stand-in handle, as in the test harness): reachable for this visit.
        const sessionHandles = new Map();
        const withSessionHandles = (list) => { for (const b of list) if (b.kind === 'folder' && !b.handle && sessionHandles.has(b.id)) b.handle = sessionHandles.get(b.id); return list; };

        const svgIcon = (body, extra = '') => `<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"${extra}>${body}</svg>`;
        const FOLDER_ICON = svgIcon('<path d="M2 4.5h4l1.5 1.5H14v6.5H2z"/>');
        const DRAFT_ICON = svgIcon('<path d="M4 2.5h5l3 3v8H4z" stroke-dasharray="2 1.6"/>');
        const WEB_ICON = svgIcon('<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12"/>');
        const DB_ICON = svgIcon('<ellipse cx="8" cy="4" rx="5" ry="2"/><path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2"/>');
        const CHECK_ICON = svgIcon('<path d="M3 8.5l3 3 7-7"/>');
        const INFO_ICON = svgIcon('<circle cx="8" cy="8" r="6"/><path d="M8 7v4M8 5h.01"/>');
        const CHEVRON_ICON = svgIcon('<path d="M4 6.5l4 4 4-4"/>', ' style="width:12px;height:12px"');
        const CLOSE_ICON = svgIcon('<path d="M4 4l8 8M12 4l-8 8"/>', ' style="width:12px;height:12px"');
        const PLUS_ICON = svgIcon('<path d="M8 3v10M3 8h10"/>');
        const warnIcon = (body, label) => `<svg class="ic ic-warn" viewBox="0 0 16 16" role="img" aria-label="${escapeHtml(label)}"><title>${escapeHtml(label)}</title>${body}</svg>`;
        const PERM_ICON = () => warnIcon('<rect x="3.5" y="7" width="9" height="6.5" rx="1.2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>', t('board.needsPerm'));
        const TRASH_ICON = svgIcon('<path d="M3 4.5h10M6.5 4.5V3h3v1.5M5 4.5l.5 8.5h5l.5-8.5"/>', ' style="width:13px;height:13px"');
        const FOLDER_WARN_ICON = () => warnIcon('<path d="M2 4.5h4l1.5 1.5H14v6.5H2z"/><path d="M8 8.2v2.6M8 12.2h.01"/>', t('draft.folderHasBoardTitle'));
        const LOST_ICON = () => warnIcon('<path d="M2 4.5h4l1.5 1.5H14v6.5H2z"/><path d="M8 8.2v2.6M8 12.2h.01"/>', t('board.pickAgain'));

        // A title worth showing: not empty and not the generator's placeholder.
        function realTitle(title) {
            const s = (title || '').trim();
            return s && s !== PLACEHOLDER_TITLE ? s : '';
        }

        // Markdown for one line of dialog text (**bold**, `code`), escaped.
        function markdownInline(text) { return markdownToHtml(text).replace(/^<p[^>]*>|<\/p>$/g, ''); }

        function newBoardId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
        const byRecent = (a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0);

        // ---- the list in storage ----
        async function loadBoards() {
            try {
                const list = await idbGet(BOARDS_KEY);
                return withSessionHandles(Array.isArray(list) ? list : await migrateBoardList());
            } catch (e) {
                console.error('Failed to load the board list:', e);
                return [];
            }
        }

        // Once: the recent projects and the drafts (the lists before this one) become the board list. Drafts stay open,
        // as they were all in the dropdown; the folder that used to reopen is the one open folder.
        async function migrateBoardList() {
            return idbUpdate(async (store) => {
                const existing = await idbReq(store.get(BOARDS_KEY));
                if (Array.isArray(existing)) return existing; // another tab got there first
                const projects = (await idbReq(store.get(PROJECTS_KEY))) || [];
                const drafts = (await idbReq(store.get(DRAFTS_KEY))) || [];
                const last = await idbReq(store.get(LAST_BOARD_KEY));
                const list = [];
                for (const d of drafts) {
                    list.push({ id: d.id, kind: 'draft', name: d.name, title: '', open: true, lastAccessed: d.lastAccessed || d.created || 0, ...(d.named ? { legacyName: d.name } : {}) });
                }
                projects.forEach((p, i) => {
                    const custom = (p.customName || '').trim();
                    list.push({ id: newBoardId() + i, kind: 'folder', name: p.name, handle: p.handle, title: '', open: i === 0, lastAccessed: p.lastAccessed || 0, ...(custom && custom !== p.name ? { legacyName: custom } : {}) });
                });
                let lastId = '';
                if (typeof last === 'string' && last.startsWith('draft:')) lastId = last.slice(6);
                else if (projects.length) lastId = list.find((b) => b.kind === 'folder').id;
                store.put(list, BOARDS_KEY);
                store.put(lastId, LAST_BOARD_KEY);
                return list;
            });
        }

        // Runs `change(list)` on the stored list in one transaction and stores the list.
        async function updateBoards(change) {
            return idbUpdate(async (store) => {
                const list = (await idbReq(store.get(BOARDS_KEY))) || [];
                const result = change(list);
                store.put(list, BOARDS_KEY);
                return result;
            });
        }

        // The board is open, used now, and the one that reopens next time.
        async function markBoardOpen(id) {
            try {
                await idbUpdate(async (store) => {
                    const list = (await idbReq(store.get(BOARDS_KEY))) || [];
                    const e = list.find((b) => b.id === id);
                    if (e) { e.open = true; e.lastAccessed = Date.now(); }
                    store.put(list, BOARDS_KEY);
                    store.put(id, LAST_BOARD_KEY);
                });
            } catch (e) { console.warn('Could not remember the board:', e); }
        }

        async function sameFolder(a, b) {
            if (!a || !b) return false;
            if (typeof a.isSameEntry === 'function') { try { return await a.isSameEntry(b); } catch (e) { return false; } }
            return a.name === b.name;
        }

        // Adds a folder, web board or picked folder to the list (or finds it there), marks it open, and returns its id.
        async function rememberBoard(fields) {
            const list = await loadBoards();
            let match = null;
            for (const b of list) {
                if (b.kind !== fields.kind) continue;
                if (fields.kind === 'folder' ? await sameFolder(b.handle, fields.handle) : fields.kind === 'web' ? b.href === fields.href : b.name === fields.name) { match = b; break; }
            }
            const id = match ? match.id : newBoardId();
            const store = (f) => updateBoards((l) => {
                let e = l.find((b) => b.id === id);
                if (!e) { e = { id, title: '' }; l.push(e); }
                Object.assign(e, f, { open: true, lastAccessed: Date.now() });
            });
            try {
                try { await store(fields); }
                catch (e) {
                    if (e.name !== 'DataCloneError' || !fields.handle) throw e;
                    const { handle, ...rest } = fields; // a handle storage cannot keep: list the board, keep the handle for this visit
                    sessionHandles.set(id, handle);
                    await store(rest);
                }
                await idbUpdate((s) => { s.put(id, LAST_BOARD_KEY); });
            } catch (e) { console.warn('Could not remember the board:', e); }
            return id;
        }

        // ---- names ----
        function boardName(b) {
            return realTitle(b.title) || b.legacyName || (b.kind === 'draft' ? b.name : t('board.untitled'));
        }

        // The line under a board's name: where it is.
        function boardSub(b) {
            if (b.kind === 'draft') return t('board.subDraft');
            if (b.kind === 'web') return t('board.subWeb', { place: b.name });
            if (b.kind === 'picked') return t('board.subPicked', { name: b.name });
            if (b.kind === 'service') return t('board.subServed', { path: b.name });
            return b.name;
        }

        function boardIcon(kind) { return kind === 'draft' ? DRAFT_ICON : kind === 'web' ? WEB_ICON : FOLDER_ICON; }

        function currentBoardEntry() { return source && source.boardId ? boardList.find((b) => b.id === source.boardId) || null : null; }

        // The name of the open board: its # title, else the remembered one, else Untitled (a draft: Untitled N).
        function currentBoardName() {
            if (!source) return '';
            const live = boardLoaded() ? realTitle(config.boardTitle) : '';
            if (live) return live;
            const b = currentBoardEntry();
            if (b) return boardName(b);
            return source.kind === 'draft' ? source.label : t('board.untitled');
        }

        // The status icon of a listed board: a lock when Chrome needs a new OK to edit the folder, a folder with "!" when
        // the browser cannot remember folders at all. The open board shows none (its state is in the status bar).
        function boardStatusIcon(b) {
            const isCurrent = source && source.boardId === b.id;
            if (b.kind === 'folder' && !b.handle && !isCurrent) return LOST_ICON();
            if (b.kind === 'folder' && (isCurrent ? !source.writable : b._perm !== 'granted')) return PERM_ICON();
            if (b.kind === 'picked' && !isCurrent) return LOST_ICON();
            return '';
        }

        function agoText(time) {
            const s = Math.round((time - Date.now()) / 1000);
            let rtf;
            try { rtf = new Intl.RelativeTimeFormat(currentLanguage.replace('_', '-'), { numeric: 'auto' }); } catch (e) { return new Date(time).toLocaleDateString(); }
            const a = Math.abs(s);
            if (a < 60) return rtf.format(0, 'minute');
            if (a < 3600) return rtf.format(Math.round(s / 60), 'minute');
            if (a < 86400) return rtf.format(Math.round(s / 3600), 'hour');
            if (a < 86400 * 30) return rtf.format(Math.round(s / 86400), 'day');
            return new Date(time).toLocaleDateString();
        }

        // ---- rendering ----
        async function refreshBoardList() {
            let list = [];
            try { list = withSessionHandles((await idbGet(BOARDS_KEY)) || []); } catch (e) { /* no storage: an empty list */ }
            for (const b of list) if (b.kind === 'folder') b._perm = await folderPermission(b.handle);
            boardList = list;
            renderBoardMenus();
        }

        function renderBoardMenus() {
            renderBoardTrigger();
            renderBoardMenu();
            renderRecentMenu();
            updateBoardMenuItems();
            renderStatusBar();
            updateDraftIntro();
        }

        function renderBoardTrigger() {
            const wrap = document.getElementById('boardSwitch');
            const btn = document.getElementById('boardMenuBtn');
            if (!wrap || !btn) return;
            const show = !!source || boardList.some((b) => b.open) || !!window.KANBANMD_SERVICE;
            wrap.style.display = show ? '' : 'none';
            const name = source ? currentBoardName() : t('board.choose');
            btn.innerHTML = `${source ? boardIcon(source.kind) : ''}<span class="board-trigger-name">${escapeHtml(name)}</span>${CHEVRON_ICON}`;
            btn.setAttribute('aria-label', t('board.label') + ': ' + name);
            btn.title = name;
        }

        function boardRowHtml(b, { closable, forget, when } = {}) {
            const current = !!source && (b.kind === 'service' ? source.kind === 'service' : source.boardId === b.id);
            const name = current ? currentBoardName() : boardName(b);
            const pick = b.kind === 'service' ? 'backToServiceBoard()' : `pickBoard('${escapeHtml(b.id)}')`;
            const item = `<button type="button" class="menu-item bm-item${current ? ' is-current' : ''}" onclick="closeMenus(); ${pick}"${current ? ' aria-current="true"' : ''}>${boardIcon(b.kind)}
                <span class="bm-text"><span class="bm-name"><span class="bm-name-text">${escapeHtml(name)}</span>${boardStatusIcon(b)}</span><span class="bm-sub">${escapeHtml(boardSub(b))}</span></span>
                ${when ? `<span class="bm-when">${escapeHtml(agoText(b.lastAccessed || 0))}</span>` : ''}</button>`;
            if (forget) { // Open recent: a trash icon forgets the entry (a draft asks first: forgetting it deletes it)
                const label = t(b.kind === 'draft' ? 'board.forgetDraft' : 'board.forget', { name });
                return `<div class="bm-row">${item}<button type="button" class="btn btn-ghost btn-icon bm-close bm-forget" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" onclick="forgetBoardEntry('${escapeHtml(b.id)}')">${TRASH_ICON}</button></div>`;
            }
            if (!closable) return item;
            return `<div class="bm-row">${item}<button type="button" class="btn btn-ghost btn-icon bm-close" aria-label="${escapeHtml(t('board.close', { name }))}" title="${escapeHtml(t('board.closeHint'))}" onclick="closeBoardEntry('${escapeHtml(b.id)}')">${CLOSE_ICON}</button></div>`;
        }

        function renderBoardMenu() {
            const menu = document.getElementById('boardMenu');
            if (!menu) return;
            const svc = window.KANBANMD_SERVICE;
            const rows = [];
            if (svc) rows.push(boardRowHtml({ id: '', kind: 'service', name: svc.path || svc.name, title: source && source.kind === 'service' && boardLoaded() ? config.boardTitle : '' }));
            for (const b of boardList.filter((x) => x.open).sort(byRecent)) rows.push(boardRowHtml(b, { closable: true }));
            const canEdit = 'showDirectoryPicker' in window;
            menu.innerHTML = `<div class="menu-group">${escapeHtml(t('board.openBoards'))}</div>${rows.join('')}
                <div class="menu-sep"></div>
                <button type="button" class="menu-item bm-new" onclick="closeMenus(); newUntitledBoard()">${PLUS_ICON}<span class="mi-label">${escapeHtml(t('draft.new'))}</span></button>
                <button type="button" class="menu-item" onclick="closeMenus(); pickFolder()">${FOLDER_ICON}<span class="mi-label">${escapeHtml(t(!canEdit ? 'header.folderReadOnly' : svc ? 'header.folderAnother' : 'header.folder'))}</span></button>
                <button type="button" class="menu-item" onclick="closeMenus(); openBoardFromUrl()">${WEB_ICON}<span class="mi-label">${escapeHtml(t('header.openUrl'))}</span></button>
                <p class="bm-hint">${escapeHtml(t('board.hint'))}</p>`;
        }

        function renderRecentMenu() {
            const menu = document.getElementById('recentMenu');
            const label = document.querySelector('#recentBtn .mi-label');
            if (label) label.textContent = t('board.recent');
            if (!menu) return;
            const closed = boardList.filter((b) => !b.open).sort(byRecent);
            // Clear recent only when it would clear something: drafts are never cleared, so a list of drafts alone has none.
            const clearable = closed.some((b) => b.kind !== 'draft');
            menu.innerHTML = (closed.length ? closed.map((b) => boardRowHtml(b, { when: true, forget: true })).join('') : `<p class="bm-hint">${escapeHtml(t('board.recentEmpty'))}</p>`)
                + (clearable ? `<div class="menu-sep"></div><button type="button" class="menu-item bm-clear" onclick="clearRecentBoards()"><span class="mi-label">${escapeHtml(t('board.clearRecent'))}</span></button>` : '');
        }

        // ☰ items that act on the open board.
        function updateBoardMenuItems() {
            const rename = document.getElementById('renameProjectBtn');
            const del = document.getElementById('deleteProjectBtn');
            if (!rename || !del) return;
            rename.style.display = boardLoaded() && source.writable ? '' : 'none';
            rename.querySelector('.mi-label').textContent = t('board.rename');
            rename.title = t('board.rename');
            del.style.display = source && source.boardId ? '' : 'none'; // "Close board": the same as the × in the board menu
            del.querySelector('.mi-label').textContent = t('board.closeBoard');
            del.title = t('board.closeHint');
        }

        function toggleBoardMenu(event) {
            togglePopover('boardMenu', 'boardMenuBtn', event);
            fitPopover(document.getElementById('boardMenu'));
        }

        // Keep an open popover inside the window: the switcher moves around as the header wraps on narrow screens,
        // so the menu starts under its button and shifts sideways only as far as it must.
        function fitPopover(menu) {
            menu.style.translate = '';
            if (!menu.classList.contains('open')) return;
            const r = menu.getBoundingClientRect(), margin = 12, vw = document.documentElement.clientWidth;
            const shift = r.right > vw - margin ? vw - margin - r.right : 0;
            const dx = r.left + shift < margin ? margin - r.left : shift;
            if (dx) menu.style.translate = `${Math.round(dx)}px 0`;
        }

        function toggleRecentMenu(event) {
            event.stopPropagation();
            clearTimeout(recentHoverTimer);
            setRecentMenu(!document.getElementById('recentMenu').classList.contains('open'));
        }
        function setRecentMenu(open) {
            document.getElementById('recentMenu').classList.toggle('open', open);
            document.getElementById('recentBtn').setAttribute('aria-expanded', String(open));
            document.getElementById('recentBtn').classList.toggle('is-on', open);
        }

        // Like a native menu, Open recent opens on hover with a mouse, after a short pause so passing over it does
        // nothing. Leaving it closes it only after a grace period, so the pointer can cut diagonally across the
        // items below to reach the submenu. Click, tap and the arrow keys work as well.
        let recentHoverTimer = 0;
        (function recentHover() {
            const wrap = document.getElementById('recentBtn').parentElement;
            const mouse = (e) => e.pointerType === 'mouse';
            wrap.addEventListener('pointerenter', (e) => {
                if (!mouse(e)) return;
                clearTimeout(recentHoverTimer);
                recentHoverTimer = setTimeout(() => setRecentMenu(true), 150);
            });
            wrap.addEventListener('pointerleave', (e) => {
                if (!mouse(e)) return;
                clearTimeout(recentHoverTimer);
                recentHoverTimer = setTimeout(() => setRecentMenu(false), 300);
            });
            // Another item of the menu under the pointer: that is where the user went, so close at once.
            document.getElementById('moreMenu').addEventListener('pointerover', (e) => {
                if (!mouse(e) || wrap.contains(e.target) || !e.target.closest('.menu-item, .menu-row')) return;
                clearTimeout(recentHoverTimer);
                recentHoverTimer = setTimeout(() => setRecentMenu(false), 300);
            });
            wrap.addEventListener('keydown', (e) => {
                const inSub = e.target.closest('#recentMenu');
                if (e.key === 'ArrowRight' && e.target.id === 'recentBtn') {
                    e.preventDefault(); setRecentMenu(true);
                    document.querySelector('#recentMenu button')?.focus();
                } else if ((e.key === 'ArrowLeft' || e.key === 'Escape') && inSub) {
                    e.preventDefault(); e.stopPropagation(); setRecentMenu(false);
                    document.getElementById('recentBtn').focus();
                }
            });
        })();

        // ---- opening and closing ----
        async function pickBoard(id) {
            const b = boardList.find((x) => x.id === id);
            if (!b) return;
            if (source && source.boardId === id && (source.writable || b.kind !== 'folder')) return; // already open (a read-only folder may ask again)
            await openBoardEntry(b);
        }

        // Opens a listed board. Returns true when it opened; false when it needs a click first (a dialog asks) or failed.
        // `onCancel` runs when that dialog is dismissed.
        async function openBoardEntry(b, { restoring = false, onCancel = null } = {}) {
            try {
                if (b.kind === 'draft') { await openDraft(b); return true; }
                if (b.kind === 'folder') {
                    if (!b.handle) { showLostDialog(b, onCancel); return false; }
                    if (await folderPermission(b.handle) === 'granted') { await openFolderHandle(b.handle); return true; }
                    if (restoring && await folderPermission(b.handle, { mode: 'read' }) === 'granted') { await openFolderHandle(b.handle, { readOnly: true }); return true; }
                    showPermDialog(b, onCancel);
                    return false;
                }
                if (b.kind === 'web') {
                    const place = resolveBoardUrl(b.href, location.href);
                    if (!place) return false;
                    await persistChain;
                    const hadBoard = !!source;
                    const ok = await openWebBoard(place);
                    if (!ok && hadBoard) showNotification(t('web.errorTitle'), 'error');
                    await updateProjectSelector();
                    return ok;
                }
                if (b.kind === 'picked') { showLostDialog(b, onCancel); return false; }
            } catch (e) {
                console.error('Could not open the board:', e);
                showNotification(t('notif.projectError'), 'error');
            }
            return false;
        }

        // A folder from the picker, Save as, or the list. Throws when it cannot be read.
        async function openFolderHandle(handle, { readOnly = false } = {}) {
            await persistChain; // let a save to the previous board finish first
            clearWebNotice();
            const src = folderSource(handle, { readOnly });
            src.boardId = await rememberBoard({ kind: 'folder', name: handle.name, handle });
            useSource(src);
            await loadKanbanFile();
            showBoardView(!readOnly);
            await migrateLegacyName();
            await updateProjectSelector();
            if (readOnly) showNotification(t('perm.openedReadOnly'), 'success');
        }

        // On page load: the board used last, if it can open; else the next open one; else a fresh draft.
        async function restoreOpenBoards() {
            const open = (await loadBoards()).filter((b) => b.open).sort(byRecent);
            let lastId = '';
            try { lastId = await idbGet(LAST_BOARD_KEY); } catch (e) { /* none */ }
            const last = open.find((b) => b.id === lastId) || open[0];
            if (!last) {
                if (!(await newUntitledBoard({ quiet: true }))) { renderWelcomeScreen(); await updateProjectSelector(); }
                return;
            }
            await updateProjectSelector();
            const ok = await openBoardEntry(last, { restoring: true, onCancel: () => openNextBoard(last.id) });
            if (!ok && last.kind === 'web') { // offline, or the site is gone: say so and go on with the next board
                clearWebNotice();
                showNotification(t('web.errorTitle'), 'error');
                await openNextBoard(last.id);
            }
        }

        // After a close or delete: the most recent open board that opens without asking, else a fresh draft.
        async function openNextBoard(exceptId) {
            const open = (await loadBoards()).filter((b) => b.open && b.id !== exceptId).sort(byRecent);
            for (const b of open) {
                const quiet = b.kind === 'draft' || b.kind === 'web' || (b.kind === 'folder' && await folderPermission(b.handle) === 'granted');
                if (quiet && await openBoardEntry(b)) return;
                clearWebNotice(); // a web board that could not be reached: try the next one
            }
            await newUntitledBoard({ quiet: true });
        }

        // The × of a row in the board dropdown: the board moves to Open recent.
        async function closeBoardEntry(id) {
            closeMenus();
            const b = boardList.find((x) => x.id === id);
            if (!b) return;
            const name = source && source.boardId === id ? currentBoardName() : boardName(b);
            await updateBoards((l) => { const e = l.find((x) => x.id === id); if (e) e.open = false; });
            if (source && source.boardId === id) await openNextBoard(id);
            await updateProjectSelector();
            showNotification(t('board.closed', { name }), 'success');
        }

        // Open recent › Clear recent: forgets closed folders and web boards. Drafts stay: they only live in this browser.
        async function clearRecentBoards() {
            closeMenus();
            await updateBoards((l) => { const keep = l.filter((b) => b.open || b.kind === 'draft'); l.length = 0; l.push(...keep); });
            await updateProjectSelector();
            showNotification(t('board.recentCleared'), 'success');
        }

        // ☰ "Close board": the same as the × of its row in the board menu.
        function closeCurrentBoard() {
            if (source && source.boardId) closeBoardEntry(source.boardId);
        }

        // The trash icon of an Open recent row. A folder or web board is only forgotten (its files stay), so it goes at
        // once; a draft exists nowhere else, so forgetting it deletes it, and that asks first.
        function forgetBoardEntry(id) {
            const b = boardList.find((x) => x.id === id);
            if (!b) return;
            if (b.kind === 'draft') { closeMenus(); confirmDeleteBoard(id); }
            else deleteBoard(id);
        }

        // Delete a draft (the open one by default) after asking. The open draft can be saved first, and the dialog
        // says how many tasks go with it; a closed draft is not loaded, so its dialog says so without a count.
        function confirmDeleteBoard(id = openDraftId()) {
            const b = boardList.find((x) => x.id === id);
            if (!b || b.kind !== 'draft') return;
            const isOpen = !!source && source.boardId === id;
            const name = isOpen ? currentBoardName() : boardName(b);
            const count = isOpen ? tasks.length + archivedTasks.length : -1;
            const text = count < 0 ? t('board.deleteTextClosed') : count === 0 ? t('board.deleteTextEmpty') : count === 1 ? t('board.deleteTextOne') : t('board.deleteText', { count });
            showBoardDialog({
                label: t('board.deleteTitle', { name }),
                title: t('board.deleteTitle', { name }),
                closable: true,
                body: `<p>${escapeHtml(text)}</p>`,
                actions: [
                    // the way out on the left, as in every dialog; the primary spot goes to the safe choice
                    { label: t('board.deleteConfirm'), danger: true, start: true, onClick: () => deleteBoard(id) },
                    { label: t('web.cancel'), primary: count <= 0, onClick: closeBoardDialog },
                    ...(count > 0 ? [{ label: t('board.saveFirst'), primary: true, onClick: () => { closeBoardDialog(); openSaveAsDialog(); } }] : []),
                ],
            });
        }

        async function deleteBoard(id) {
            closeBoardDialog();
            const b = boardList.find((x) => x.id === id);
            const name = source && source.boardId === id ? currentBoardName() : b ? boardName(b) : '';
            const wasDraft = !!b && b.kind === 'draft';
            await persistChain;
            try {
                if (wasDraft) await deleteDraft(id);
                else await updateBoards((l) => { const i = l.findIndex((b) => b.id === id); if (i >= 0) l.splice(i, 1); });
            } catch (e) {
                console.error('Could not delete the board:', e);
                showNotification(t('draft.storageError'), 'error');
                return;
            }
            if (source && source.boardId === id) { useSource(null); await openNextBoard(id); }
            await updateProjectSelector();
            showNotification(t(wasDraft ? 'board.deleted' : 'board.forgotten', { name }), 'success');
        }

        // ---- names from the # title ----
        // Writes `# name` as the first line of kanban.md (one line changes), then reloads the board.
        async function writeBoardTitle(name) {
            if (!source || !source.writable) return false;
            const src = source;
            const step = async () => {
                const cur = await src.read('kanban.md');
                if (!cur) return false;
                const next = withTitleLine(cur.text, name);
                if (next !== cur.text) await src.write('kanban.md', next);
                return true;
            };
            persistChain = persistChain.then(step, step);
            let ok = false;
            try { ok = await persistChain; } catch (e) { console.error('Could not write the title:', e); }
            if (source === src) await reloadFromDisk({ quiet: true });
            return ok;
        }

        // Called whenever the board is drawn from its files: the header, the menus and the stored title follow it.
        function syncBoardTitle() {
            renderBoardTrigger();
            updateDraftIntro();
            const b = currentBoardEntry();
            if (!b || !boardLoaded()) return;
            const title = realTitle(config.boardTitle);
            if ((b.title || '') === title) return;
            b.title = title;
            renderBoardMenu();
            updateBoards((l) => { const e = l.find((x) => x.id === b.id); if (e) e.title = title; }).catch(() => {});
        }

        // Once per board: a name typed in the old "Project name" prompt (or given to a draft) becomes its # title,
        // unless the file already has a real one. Read-only boards keep it until they can be written.
        async function migrateLegacyName() {
            const b = source && source.boardId ? (await loadBoards()).find((x) => x.id === source.boardId) : null;
            if (!b || !b.legacyName || !source.writable || !boardLoaded()) return;
            if (!realTitle(config.boardTitle)) await writeBoardTitle(b.legacyName);
            await updateBoards((l) => { const e = l.find((x) => x.id === b.id); if (e) delete e.legacyName; });
        }

        // ☰ "Rename board".
        function openRenameDialog() {
            if (!boardLoaded() || !source.writable) return;
            showBoardDialog({
                label: t('board.rename'),
                title: t('board.rename'),
                closable: true,
                body: `<label class="field"><span>${escapeHtml(t('board.renameLabel'))}</span><input type="text" id="renameBoardInput" value="${escapeHtml(realTitle(config.boardTitle))}" placeholder="${escapeHtml(currentBoardName())}"></label>
                       <p class="bd-hint">${markdownInline(t(openDraftId() ? 'board.renameHintDraft' : 'board.renameHint'))}</p>`,
                actions: [
                    { label: t('web.cancel'), onClick: closeBoardDialog },
                    { label: t('board.renameConfirm'), primary: true, onClick: () => renameBoard(document.getElementById('renameBoardInput').value) },
                ],
                focus: 'renameBoardInput',
            });
        }

        async function renameBoard(name) {
            name = (name || '').trim();
            closeBoardDialog();
            if (!name || name === realTitle(config.boardTitle)) return;
            if (await writeBoardTitle(name)) showNotification(t('board.renamed'), 'success');
            else showNotification(t('notif.renameError'), 'error');
        }
        // Old name, still called by the menu markup and tests.
        function renameCurrentProject() { openRenameDialog(); }

        // ---- permission and pick-again dialogs ----
        function showPermDialog(b, onCancel) {
            const name = boardName(b);
            showBoardDialog({
                label: t('perm.title', { name }),
                titleHtml: `${PERM_ICON()}<span>${escapeHtml(t('perm.title', { name }))}</span>`,
                body: `<p>${markdownInline(t('perm.text', { folder: '`' + b.name + '`' }))}</p>`,
                actions: [
                    { label: t('perm.readOnly'), start: true, onClick: async () => {
                        closeBoardDialog();
                        if (await folderPermission(b.handle, { ask: true, mode: 'read' }) === 'granted') await openFolderHandle(b.handle, { readOnly: true });
                        else { showNotification(t('notif.permissionDenied'), 'error'); if (onCancel && !source) onCancel(); }
                    } },
                    { label: t('web.cancel'), onClick: () => { closeBoardDialog(); if (onCancel) onCancel(); } },
                    { label: t('perm.allow'), primary: true, onClick: async () => {
                        closeBoardDialog();
                        if (await folderPermission(b.handle, { ask: true }) === 'granted') await openFolderHandle(b.handle);
                        else { showNotification(t('notif.permissionDenied'), 'error'); if (onCancel && !source) onCancel(); }
                    } },
                ],
            });
        }

        // Status bar "Allow edit" on a folder opened read-only.
        async function allowEditCurrent() {
            const handle = folderHandle();
            if (!handle) return;
            if (await folderPermission(handle, { ask: true }) === 'granted') await openFolderHandle(handle);
            else showNotification(t('notif.permissionDenied'), 'error');
        }

        function showLostDialog(b, onCancel) {
            const name = boardName(b);
            showBoardDialog({
                label: t('lost.title', { name }),
                titleHtml: `${LOST_ICON()}<span>${escapeHtml(t('lost.title', { name }))}</span>`,
                body: `<p>${markdownInline(t('lost.text', { folder: '`' + b.name + '`' }))}</p>`,
                actions: [
                    { label: t('web.cancel'), onClick: () => { closeBoardDialog(); if (onCancel) onCancel(); } },
                    { label: t('lost.pick'), primary: true, onClick: () => { closeBoardDialog(); document.getElementById('pickFolderInput').click(); } },
                ],
            });
        }

        // ---- one dialog for all of the above ----
        // { label, title | titleHtml, body (HTML), actions: [{ label, onClick, primary?, danger?, start? }], closable?, focus? }
        let boardDialogActions = [];
        function showBoardDialog(d) {
            const modal = document.getElementById('boardDialog');
            modal.setAttribute('aria-label', d.label || '');
            document.getElementById('boardDialogTitle').innerHTML = d.titleHtml || escapeHtml(d.title || '');
            document.getElementById('boardDialogClose').style.display = d.closable ? '' : 'none';
            document.getElementById('boardDialogClose').setAttribute('aria-label', t('board.dialogClose'));
            document.getElementById('boardDialogBody').innerHTML = d.body || '';
            boardDialogActions = d.actions || [];
            const btn = (a, i) => `<button type="button" class="btn ${a.primary ? 'btn-primary' : a.danger ? 'btn-danger' : 'btn-secondary'}" data-bd-action="${i}">${escapeHtml(a.label)}</button>`;
            const start = boardDialogActions.map((a, i) => a.start ? btn(a, i) : '').join('');
            const end = boardDialogActions.map((a, i) => a.start ? '' : btn(a, i)).join('');
            document.getElementById('boardDialogActions').innerHTML = (start ? `<div class="push">${start}</div>` : '') + end;
            modal.classList.add('active');
            const focus = d.focus && document.getElementById(d.focus);
            if (focus) { focus.focus(); focus.select && focus.select(); }
            else (modal.querySelector('.btn-primary') || modal.querySelector('[data-bd-action]'))?.focus();
        }
        function closeBoardDialog() { document.getElementById('boardDialog').classList.remove('active'); }
        function boardDialogOpen() { return document.getElementById('boardDialog').classList.contains('active'); }

        document.getElementById('boardDialog').addEventListener('click', (e) => {
            const b = e.target.closest('[data-bd-action]');
            if (b) boardDialogActions[Number(b.dataset.bdAction)].onClick();
        });
        // Enter in the dialog's text field presses its primary button.
        document.getElementById('boardDialog').addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
            e.preventDefault();
            const i = boardDialogActions.findIndex((a) => a.primary);
            if (i >= 0) boardDialogActions[i].onClick();
        });
