        // ===== Draft boards =====
        // A board that is not in a folder yet, like an untitled document in an editor. Its files live in the
        // browser's own storage (IndexedDB, the same database as the board list) and are saved on every edit,
        // exactly like a folder board, so a draft survives a reload or a closed tab. "Save as…" writes its files
        // into a folder the user picks and opens that folder; browsers that cannot write to a folder download the
        // files instead. Clearing the site's data deletes drafts. The CLI and the MCP server cannot see a draft: it
        // only exists inside this browser.
        //
        // Storage, all in STORE_NAME:
        //   BOARDS_KEY          the board list (03h-boards.js); a draft's entry is { id, kind: 'draft', name: 'Untitled N', … }
        //   'draft:<id>'        { [file name]: { text, version } }
        //   DRAFTS_KEY          the draft list before the board list existed (read once by the migration)
        const DRAFTS_KEY = 'drafts';
        const LAST_BOARD_KEY = 'lastBoard';
        const draftKey = (id) => 'draft:' + id;

        async function idbGet(key) {
            const db = await openDB();
            return new Promise((resolve, reject) => {
                const req = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(key);
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        }

        // Runs `change(store)` in one readwrite transaction and resolves when it is committed.
        async function idbUpdate(change) {
            const db = await openDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                let result;
                Promise.resolve(change(store)).then((r) => { result = r; }, (e) => { tx.abort(); reject(e); });
                tx.oncomplete = () => resolve(result);
                tx.onerror = () => reject(tx.error);
                tx.onabort = () => reject(tx.error);
            });
        }
        const idbReq = (req) => new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });

        // The drafts in the board list (open or closed).
        async function loadDrafts() {
            return (await loadBoards()).filter((b) => b.kind === 'draft');
        }

        // A draft as a data source (see 03a-sources.js). Every read goes to the database, so two tabs on the same
        // draft see each other's saves through the usual change check. A version is a number that grows on each write.
        function draftSource(draft) {
            const files = async () => (await idbGet(draftKey(draft.id))) || {};
            return {
                kind: 'draft', key: draftKey(draft.id), label: draft.name, writable: true, draftId: draft.id, boardId: draft.id,
                async read(name) {
                    const f = (await files())[name];
                    return f ? { text: f.text, version: f.version } : null;
                },
                async version(name) {
                    const f = (await files())[name];
                    return f ? f.version : null;
                },
                async write(name, text) {
                    await idbUpdate(async (store) => {
                        const all = (await idbReq(store.get(draftKey(draft.id)))) || {};
                        const prev = all[name];
                        all[name] = { text, version: Math.max(Date.now(), prev ? prev.version + 1 : 0) };
                        store.put(all, draftKey(draft.id));
                    });
                },
                // Every file of the draft, for Save as.
                async all() { return files(); },
            };
        }

        // The open draft's id, or null when the open board is not a draft.
        function openDraftId() { return source && source.kind === 'draft' ? source.draftId : null; }

        // Open a draft: it becomes the board, and the one that reopens on the next visit.
        async function openDraft(draft) {
            await persistChain; // let a save to the previous board finish first
            clearWebNotice();
            useSource(draftSource(draft));
            await markBoardOpen(draft.id);
            await loadKanbanFile(); // an empty draft is given the default board (createDefaultFiles)
            showBoardView(true);
            await migrateLegacyName();
            await updateProjectSelector();
        }

        // Menu, board list and first visit: an empty draft named "Untitled N" (the lowest N not in use).
        async function newUntitledBoard({ quiet = false } = {}) {
            try {
                const drafts = await loadDrafts();
                const base = t('draft.untitled');
                const used = new Set(drafts.map((d) => d.name));
                let n = 1;
                while (used.has(`${base} ${n}`)) n++;
                const now = Date.now();
                const draft = { id: now.toString(36) + Math.random().toString(36).slice(2, 7), kind: 'draft', name: `${base} ${n}`, title: '', open: true, lastAccessed: now };
                await idbUpdate(async (store) => {
                    const list = (await idbReq(store.get(BOARDS_KEY))) || [];
                    list.push(draft);
                    store.put(list, BOARDS_KEY);
                    store.put({}, draftKey(draft.id));
                });
                await openDraft(draft);
                if (!quiet) showNotification(t('draft.created', { name: draft.name }), 'success');
                return true;
            } catch (e) {
                console.error('Could not start a draft board:', e);
                showNotification(t('draft.storageError'), 'error');
                return false;
            }
        }

        async function switchToDraft(id) {
            const draft = (await loadDrafts()).find((d) => d.id === id);
            if (!draft) { showNotification(t('notif.projectError'), 'error'); return; }
            await openDraft(draft);
        }

        // Deletes a draft and its files, and takes it off the board list.
        async function deleteDraft(id) {
            await idbUpdate(async (store) => {
                const list = (await idbReq(store.get(BOARDS_KEY))) || [];
                store.put(list.filter((d) => d.id !== id), BOARDS_KEY);
                store.delete(draftKey(id));
                if ((await idbReq(store.get(LAST_BOARD_KEY))) === id) store.put('', LAST_BOARD_KEY);
            });
        }

        // Back to the start screen with no board open (a web board that failed, a folder that was not picked again).
        async function closeBoard() {
            useSource(null);
            tasks = [];
            archivedTasks = [];
            document.getElementById('kanbanView').style.display = 'none';
            document.getElementById('filterBar').style.display = 'none';
            document.getElementById('newTaskBtn').style.display = 'none';
            document.getElementById('archiveBtn').style.display = 'none';
            document.getElementById('manageColsBtn').style.display = 'none';
            document.getElementById('welcomeScreen').style.display = 'block';
            renderWelcomeScreen();
            await updateProjectSelector();
        }

        // The text of kanban.md with its first line set to `# name` (a line is added when it has no title).
        function withTitleLine(text, name) {
            const nl = text.indexOf('\n');
            const first = nl < 0 ? text : text.slice(0, nl);
            if (/^#[ \t]+/.test(first)) return `# ${name}` + (nl < 0 ? '' : text.slice(nl));
            return `# ${name}\n\n` + text;
        }

        // Save as… dialog (menu, status bar, delete dialog). With the File System Access API: pick a folder, write the
        // draft's files there, open that folder and delete the draft. A folder that already holds a kanban.md is
        // refused, so no board is ever overwritten. Without it (Firefox, Safari): download the files and keep the draft.
        function openSaveAsDialog() {
            const id = openDraftId();
            if (!id) return;
            const canPick = 'showDirectoryPicker' in window;
            const title = realTitle(config.boardTitle);
            showBoardDialog({
                label: t('saveAs.title', { name: currentBoardName() }),
                title: t('saveAs.title', { name: currentBoardName() }),
                closable: true,
                body: canPick
                    ? `<p>${markdownInline(t('saveAs.intro'))}</p>
                       <label class="field"><span>${escapeHtml(t('saveAs.nameLabel'))}</span><input type="text" id="saveAsName" value="${escapeHtml(title)}" placeholder="${escapeHtml(source.label)}"></label>
                       <p class="bd-hint">${markdownInline(t('saveAs.nameHint'))}</p>
                       <div class="bd-note">${FOLDER_ICON}<span>${escapeHtml(t('saveAs.pickNote'))}</span></div>`
                    : `<p>${escapeHtml(t('saveAs.downloadIntro'))}</p>
                       <label class="field"><span>${escapeHtml(t('saveAs.nameLabel'))}</span><input type="text" id="saveAsName" value="${escapeHtml(title)}" placeholder="${escapeHtml(source.label)}"></label>
                       <div class="bd-note">${INFO_ICON}<span>${markdownInline(t('saveAs.downloadNote'))}</span></div>`,
                actions: [
                    { label: t('web.cancel'), onClick: closeBoardDialog },
                    { label: t(canPick ? 'saveAs.choose' : 'saveAs.download'), primary: true, onClick: () => saveDraftAs(document.getElementById('saveAsName').value) },
                ],
                focus: 'saveAsName',
            });
        }

        // `name`: the board name typed in the dialog, written as the # title (empty: the title stays as it is).
        async function saveDraftAs(name = '') {
            const id = openDraftId();
            if (!id) return;
            name = (name || '').trim();
            if (name && name !== realTitle(config.boardTitle)) await writeBoardTitle(name);
            await persistChain; // the last edit must be in the draft before it is copied
            const src = source;
            const files = await src.all();
            const names = Object.keys(files);
            if (!('showDirectoryPicker' in window)) {
                names.forEach((n, i) => setTimeout(() => downloadText(n, files[n].text), i * 300));
                showBoardDialog({
                    label: t('saveAs.title', { name: currentBoardName() }),
                    title: t('saveAs.title', { name: currentBoardName() }),
                    closable: true,
                    body: `<div class="bd-note bd-note--ok">${CHECK_ICON}<span>${escapeHtml(t('saveAs.downloaded'))}</span></div><p>${escapeHtml(t('saveAs.downloadedKeep'))}</p>`,
                    actions: [
                        { label: t('board.deleteDraft'), danger: true, start: true, onClick: () => confirmDeleteBoard() },
                        { label: t('saveAs.keepWorking'), primary: true, onClick: closeBoardDialog },
                    ],
                });
                return;
            }
            let folder;
            try { folder = await window.showDirectoryPicker({ mode: 'readwrite' }); }
            catch (e) { if (e.name !== 'AbortError') { console.error(e); showNotification(t('notif.folderError'), 'error'); } return; }
            if (source !== src) return; // another board was opened meanwhile
            const target = folderSource(folder);
            try {
                if (await target.version('kanban.md') !== null) { // never write over a board: say so, and offer the picker again
                    showBoardDialog({
                        label: t('draft.folderHasBoardTitle'),
                        titleHtml: `${FOLDER_WARN_ICON()}<span>${escapeHtml(t('draft.folderHasBoardTitle'))}</span>`,
                        closable: true,
                        body: `<p>${escapeHtml(t('draft.folderHasBoard', { folder: folder.name }))}</p>`,
                        actions: [
                            { label: t('web.cancel'), onClick: closeBoardDialog },
                            { label: t('draft.pickAnother'), primary: true, onClick: () => { closeBoardDialog(); saveDraftAs(); } },
                        ],
                    });
                    return;
                }
                // Copy what the draft holds now (an edit made while the picker was open is in it too).
                const latest = await src.all();
                for (const n of Object.keys(latest)) await target.write(n, latest[n].text);
            } catch (e) {
                console.error('Save as failed:', e);
                showNotification(t('notif.saveFailed'), 'error');
                return;
            }
            await deleteDraft(id);
            await openFolderHandle(folder);
            showBoardDialog({
                label: t('saveAs.title', { name: currentBoardName() }),
                title: t('saveAs.title', { name: currentBoardName() }),
                body: `<div class="bd-note bd-note--ok">${CHECK_ICON}<span>${escapeHtml(t('draft.saved', { folder: folder.name }))}</span></div>`,
                actions: [{ label: t('saveAs.done'), primary: true, onClick: closeBoardDialog }],
            });
        }

        function downloadText(name, text) {
            const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
            const a = document.createElement('a');
            a.href = url; a.download = name;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }

        // The intro strip of an empty draft (the first visit lands on one).
        function updateDraftIntro() {
            const strip = document.getElementById('draftIntro');
            if (!strip) return;
            const show = !!openDraftId() && boardLoaded() && !tasks.length && !archivedTasks.length;
            strip.style.display = show ? '' : 'none';
            if (!show) return;
            strip.innerHTML = `<svg class="draft-intro-art" viewBox="0 0 40 40" aria-hidden="true"><rect x="6" y="4" width="28" height="32" rx="4" stroke-dasharray="3 2.5"/><path d="M13 14h14M13 20h14M13 26h8"/></svg>
                <div class="draft-intro-text"><strong>${escapeHtml(t('draft.introTitle'))}</strong><span>${escapeHtml(t('draft.introText'))}</span></div>
                <div class="draft-intro-actions">
                    <button type="button" class="btn btn-secondary" onclick="openFolderInstead()">${escapeHtml(t('draft.introFolder'))}</button>
                </div>`;
        }

        // "Open a folder instead": the empty draft is not kept once a folder opened.
        async function openFolderInstead() {
            const id = openDraftId();
            if (!(await pickFolder())) return;
            if (id && source && source.kind !== 'draft') {
                const files = await idbGet(draftKey(id));
                const board = files && files['kanban.md'] ? parseBoard(files['kanban.md'].text) : null;
                if (!board || !board.tasks.length) { await deleteDraft(id); await refreshBoardList(); }
            }
        }

        // The draft items of the menu follow the open board.
        function updateDraftMenu() {
            const isDraft = !!openDraftId();
            const items = { newBoardBtn: 'draft.new', saveAsBtn: 'draft.saveAs' };
            for (const [id, key] of Object.entries(items)) {
                const el = document.getElementById(id);
                if (!el) continue;
                el.querySelector('.mi-label').textContent = t(key);
                if (id !== 'newBoardBtn') el.style.display = isDraft ? '' : 'none';
            }
        }
