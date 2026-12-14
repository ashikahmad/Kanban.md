        async function openDB() {
            return new Promise((resolve, reject) => {
                const request = indexedDB.open(DB_NAME, DB_VERSION);
                request.onerror = () => reject(request.error);
                request.onsuccess = () => resolve(request.result);
                request.onupgradeneeded = (event) => {
                    const db = event.target.result;
                    if (!db.objectStoreNames.contains(STORE_NAME)) {
                        db.createObjectStore(STORE_NAME);
                    }
                };
            });
        }

        // The edit permission of a remembered folder: 'granted', 'prompt' or 'denied'. Asking (`ask`) needs a click.
        async function folderPermission(handle, { ask = false, mode = 'readwrite' } = {}) {
            if (!handle) return 'denied'; // a folder this visit cannot reach (its handle could not be stored)
            if (typeof handle.queryPermission !== 'function') return 'granted'; // the test harness's stand-in folder
            try {
                const state = await handle.queryPermission({ mode });
                if (state === 'granted' || !ask) return state;
                return await handle.requestPermission({ mode });
            } catch (e) {
                console.warn('Permission check failed:', e);
                return 'denied';
            }
        }

        // The board list and the menus follow the open board (03h-boards.js). Kept under its old name: the
        // sources call it after they open.
        async function updateProjectSelector() {
            if (typeof updateOrderingMenu === 'function') updateOrderingMenu();
            if (typeof updateHousekeepingBar === 'function') updateHousekeepingBar();
            await refreshBoardList();
        }

        // Initialize on page load
        window.addEventListener('DOMContentLoaded', async () => {
            const param = boardParam();
            renderStatusBar(); // on a served page the bar shows from the start
            await loadBoards(); // moves the old recent-projects and drafts lists into the board list once
            // An explicit ?board= wins: "Open from a web address" on a served page reloads it with that address.
            if (param !== null) await openBoardParam(param); // a board from the web (03b-web-board.js)
            else if (window.KANBANMD_SERVICE) await openServiceBoard(window.KANBANMD_SERVICE); // served by kanbanmd serve (03d-service.js)
            else await restoreOpenBoards(); // the board used last, else a fresh draft (03h-boards.js)
        });

        // Menu "Open folder…". Without the File System Access API (Firefox, Safari, iOS) a folder can only be read:
        // see 03c-picked-folder.js. Returns true when a folder was opened.
        async function pickFolder() {
            if (!('showDirectoryPicker' in window)) { pickFolderFiles(); return false; } // read-only (03c-picked-folder.js)
            let picked;
            try {
                // Start in last used directory if available
                picked = await window.showDirectoryPicker(folderHandle() ? { startIn: folderHandle(), mode: 'readwrite' } : { mode: 'readwrite' });
            } catch (error) {
                if (error.name !== 'AbortError') {
                    showNotification(t('notif.folderError'), 'error');
                    console.error(error);
                }
                return false;
            }
            try {
                await openFolderHandle(picked);
                showNotification(t('notif.folderLoaded'), 'success');
                return true;
            } catch (error) {
                showNotification(t('notif.folderError'), 'error');
                console.error(error);
                return false;
            }
        }
        document.getElementById('selectFolderBtn').addEventListener('click', () => { pickFolder(); });
