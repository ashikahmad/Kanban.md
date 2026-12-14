        // ===== Untitled boards (drafts) =====
        // A board that is not in a folder yet, like an untitled document in an editor. Its files live in the
        // browser's own storage (IndexedDB, the same database as the recent projects) and are saved on every
        // edit, exactly like a folder board, so a draft survives a reload or a closed tab. "Save as…" writes its
        // files into a folder the user picks and opens that folder; browsers that cannot write to a folder
        // download the files instead. Clearing the site's data deletes drafts. The CLI and the MCP server cannot
        // see a draft: it only exists inside this browser.
        //
        // Storage, all in STORE_NAME:
        //   DRAFTS_KEY          [{ id, name, created, lastAccessed }], newest first
        //   'draft:<id>'        { [file name]: { text, version } }
        //   LAST_BOARD_KEY      'draft:<id>' when the last board opened was a draft, 'folder' otherwise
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

        async function loadDrafts() {
            try { return (await idbGet(DRAFTS_KEY)) || []; }
            catch (e) { console.error('Failed to load drafts:', e); return []; }
        }

        async function setLastBoard(value) {
            try { await idbUpdate((store) => { store.put(value, LAST_BOARD_KEY); }); }
            catch (e) { console.warn('Could not remember the last board:', e); }
        }

        // A draft as a data source (see 03a-sources.js). Every read goes to the database, so two tabs on the same
        // draft see each other's saves through the usual change check. A version is a number that grows on each write.
        function draftSource(draft) {
            const files = async () => (await idbGet(draftKey(draft.id))) || {};
            return {
                kind: 'draft', key: draftKey(draft.id), label: draft.name, writable: true, draftId: draft.id,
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

        // The open draft's record, or null when the open board is not a draft.
        function openDraftId() { return source && source.kind === 'draft' ? source.draftId : null; }

        async function updateDraftEntry(id, change) {
            await idbUpdate(async (store) => {
                const list = (await idbReq(store.get(DRAFTS_KEY))) || [];
                const i = list.findIndex((d) => d.id === id);
                if (i < 0) return;
                const next = change({ ...list[i] });
                list.splice(i, 1);
                list.unshift(next); // the one touched last comes first
                store.put(list, DRAFTS_KEY);
            });
        }

        // Open a draft: it becomes the board, and the one that reopens on the next visit.
        async function openDraft(draft) {
            await persistChain; // let a save to the previous board finish first
            useSource(draftSource(draft));
            await loadKanbanFile(); // an empty draft is given the default board (createDefaultFiles)
            showBoardView(true);
            await updateDraftEntry(draft.id, (d) => ({ ...d, lastAccessed: Date.now() }));
            await setLastBoard(draftKey(draft.id));
            await updateProjectSelector();
        }

        // Menu and start screen "New board": an empty draft named "Untitled N".
        async function newUntitledBoard() {
            try {
                const drafts = await loadDrafts();
                const base = t('draft.untitled');
                const used = new Set(drafts.map((d) => d.name));
                let n = 1;
                while (used.has(`${base} ${n}`)) n++;
                const now = Date.now();
                const draft = { id: now.toString(36) + Math.random().toString(36).slice(2, 7), name: `${base} ${n}`, created: now, lastAccessed: now };
                await idbUpdate(async (store) => {
                    const list = (await idbReq(store.get(DRAFTS_KEY))) || [];
                    list.unshift(draft);
                    store.put(list, DRAFTS_KEY);
                    store.put({}, draftKey(draft.id));
                });
                webNotice = null;
                await openDraft(draft);
                showNotification(t('draft.created', { name: draft.name }), 'success');
            } catch (e) {
                console.error('Could not start an untitled board:', e);
                showNotification(t('draft.storageError'), 'error');
            }
        }

        async function switchToDraft(id) {
            const draft = (await loadDrafts()).find((d) => d.id === id);
            if (!draft) { showNotification(t('notif.projectError'), 'error'); return; }
            await openDraft(draft);
            showNotification(t('notif.projectLoaded', { name: draft.name }), 'success');
        }

        // On page load: reopen the draft that was open last, if it still exists. Returns true when it did.
        async function tryRestoreDraft() {
            let last;
            try { last = await idbGet(LAST_BOARD_KEY); } catch (e) { return false; }
            if (typeof last !== 'string' || !last.startsWith('draft:')) return false;
            const draft = (await loadDrafts()).find((d) => draftKey(d.id) === last);
            if (!draft) return false;
            await openDraft(draft);
            return true;
        }

        async function deleteDraft(id) {
            await idbUpdate(async (store) => {
                const list = (await idbReq(store.get(DRAFTS_KEY))) || [];
                store.put(list.filter((d) => d.id !== id), DRAFTS_KEY);
                store.delete(draftKey(id));
                if ((await idbReq(store.get(LAST_BOARD_KEY))) === draftKey(id)) store.put('folder', LAST_BOARD_KEY);
            });
        }

        // Back to the start screen with no board open.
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

        // Menu "Discard untitled board": deletes the draft and everything in it.
        async function discardCurrentDraft() {
            const id = openDraftId();
            if (!id) return;
            if (!confirm(t('draft.confirmDiscard', { name: source.label }))) return;
            await persistChain;
            try {
                await deleteDraft(id);
                await closeBoard();
                showNotification(t('draft.discarded'), 'success');
            } catch (e) {
                console.error('Could not discard the draft:', e);
                showNotification(t('draft.storageError'), 'error');
            }
        }

        async function renameCurrentDraft() {
            const id = openDraftId();
            if (!id) return;
            const name = prompt(t('prompt.renameProject'), source.label);
            if (name === null || !name.trim() || name.trim() === source.label) return;
            await updateDraftEntry(id, (d) => ({ ...d, name: name.trim(), named: true }));
            source.label = name.trim();
            renderStatusBar();
            await updateProjectSelector();
            showNotification(t('notif.projectRenamed'), 'success');
        }

        // Menu and status bar "Save as…". With the File System Access API: pick a folder, write the draft's files
        // there, open that folder and delete the draft. A folder that already holds a kanban.md is refused, so no
        // board is ever overwritten. Without it (Firefox, Safari): download the files and keep the draft.
        async function saveDraftAs() {
            const id = openDraftId();
            if (!id) return;
            await persistChain; // the last edit must be in the draft before it is copied
            const src = source;
            const files = await src.all();
            const names = Object.keys(files);
            if (!('showDirectoryPicker' in window)) {
                names.forEach((name, i) => setTimeout(() => downloadText(name, files[name].text), i * 300));
                showNotification(t('draft.downloaded'), 'success');
                return;
            }
            let folder;
            try { folder = await window.showDirectoryPicker({ mode: 'readwrite' }); }
            catch (e) { if (e.name !== 'AbortError') { console.error(e); showNotification(t('notif.folderError'), 'error'); } return; }
            if (source !== src) return; // another board was opened meanwhile
            const target = folderSource(folder);
            try {
                if (await target.version('kanban.md') !== null) { alert(t('draft.folderHasBoard', { folder: folder.name })); return; }
                // Copy what the draft holds now (an edit made while the picker was open is in it too).
                const latest = await src.all();
                for (const name of Object.keys(latest)) await target.write(name, latest[name].text);
            } catch (e) {
                console.error('Save as failed:', e);
                showNotification(t('notif.saveFailed'), 'error');
                return;
            }
            // A draft the user renamed keeps that name as the project's; an "Untitled N" one goes by the folder's name.
            const name = src.label;
            const named = !!((await loadDrafts()).find((d) => d.id === id) || {}).named;
            await deleteDraft(id);
            useSource(target);
            await saveDirectoryHandle(folder, named ? name : ''); // no prompt either way
            await loadKanbanFile();
            showBoardView(true);
            await updateProjectSelector();
            showNotification(t('draft.saved', { folder: folder.name }), 'success');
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

        // The draft items of the menu follow the open board.
        function updateDraftMenu() {
            const isDraft = !!openDraftId();
            const items = { newBoardBtn: 'draft.new', saveAsBtn: 'draft.saveAs', discardDraftBtn: 'draft.discard' };
            for (const [id, key] of Object.entries(items)) {
                const el = document.getElementById(id);
                if (!el) continue;
                el.querySelector('.mi-label').textContent = t(key);
                if (id !== 'newBoardBtn') el.style.display = isDraft ? '' : 'none';
            }
        }
