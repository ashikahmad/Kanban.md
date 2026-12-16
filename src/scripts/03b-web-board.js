        // ===== Boards from the web (?board=<url>) =====
        // A board on the page's own site opens at once. One on another site asks first, since opening it makes
        // the browser contact that site. Either way it is read-only: no edit controls, and nothing is saved.
        // The ask, the wait and any error replace the start screen (webNotice), so they survive a language switch.
        let webNotice = null; // { kind: 'confirm' | 'loading' | 'error', place, code?, status?, folder? }

        function boardParam() { return new URLSearchParams(location.search).get('board'); }

        function stripBoardParam() {
            const url = new URL(location.href);
            url.searchParams.delete('board');
            history.replaceState(null, '', url.href);
        }

        // Called on page load when the address has ?board=.
        async function openBoardParam(param) {
            const place = resolveBoardUrl(param, location.href);
            if (!place) showWebNotice({ kind: 'error', code: 'invalid', place: null });
            else if (place.sameOrigin) await openWebBoard(place);
            else showWebNotice({ kind: 'confirm', place });
            await updateProjectSelector();
        }

        // Burger menu, board menu, start screen: ask for an address in the app's own dialog, then load the page with
        // ?board= so it opens the way a shared link does (another site still asks first). Back returns to the previous board.
        function openBoardFromUrl() {
            closeMenus();
            const current = source && source.kind === 'web' ? source.href : '';
            showBoardDialog({
                label: t('web.askTitle'),
                title: t('web.askTitle'),
                closable: true,
                body: `<label class="field"><span>${escapeHtml(t('web.askLabel'))}</span><input type="url" id="boardUrlInput" value="${escapeHtml(current)}" placeholder="https://example.com/team/kanban.md" autocomplete="url" spellcheck="false" aria-describedby="boardUrlHint boardUrlError"></label>
                       <p class="bd-hint" id="boardUrlHint">${escapeHtml(t('web.askHint'))}</p>
                       <p class="bd-error" id="boardUrlError" role="alert" hidden></p>`,
                actions: [
                    { label: t('web.cancel'), onClick: closeBoardDialog },
                    { label: t('web.askOpen'), primary: true, onClick: () => submitBoardUrl(document.getElementById('boardUrlInput').value) },
                ],
                focus: 'boardUrlInput',
            });
            document.getElementById('boardUrlInput').addEventListener('input', () => showBoardUrlError(''));
        }

        function showBoardUrlError(text) {
            const el = document.getElementById('boardUrlError');
            const input = document.getElementById('boardUrlInput');
            if (!el || !input) return;
            el.textContent = text;
            el.hidden = !text;
            input.toggleAttribute('aria-invalid', !!text);
        }

        // Returns false when the address was refused (the dialog stays open with the reason under the field).
        function submitBoardUrl(text) {
            text = (text || '').trim();
            if (!text) { document.getElementById('boardUrlInput')?.focus(); return false; }
            const place = resolveBoardUrl(text, location.href);
            if (!place) { showBoardUrlError(t('web.error.invalid')); document.getElementById('boardUrlInput')?.focus(); return false; }
            closeBoardDialog();
            const url = new URL(location.href);
            url.search = '';
            url.searchParams.set('board', place.href);
            location.assign(url.href);
            return true;
        }

        async function openWebBoard(place) {
            const src = webSource(place);
            showWebNotice({ kind: 'loading', place }); // in place of the start screen while it downloads
            try {
                const board = await src.read('kanban.md');
                if (!board) throw webError('notFound');
                if (!looksLikeBoard(board.text)) throw webError('notBoard');
            } catch (e) {
                console.warn('Could not open the board:', e);
                showWebNotice({ kind: 'error', code: e.webCode || 'network', status: e.status, place });
                return false;
            }
            clearWebNotice();
            src.boardId = await rememberBoard({ kind: 'web', href: place.href, name: place.label });
            useSource(src);
            await loadKanbanFile();
            showBoardView(false);
            return true;
        }

        // The board view once a source has opened. Read-only sources get no New task or column buttons.
        function showBoardView(editable) {
            document.getElementById('welcomeScreen').style.display = 'none';
            document.getElementById('kanbanView').style.display = 'block';
            document.getElementById('filterBar').style.display = 'block';
            document.getElementById('archiveBtn').style.display = 'inline-flex';
            if (editable) {
                document.getElementById('newTaskBtn').style.display = 'inline-flex';
                document.getElementById('manageColsBtn').style.display = 'inline-flex';
            }
        }

        function confirmWebBoard() {
            if (!webNotice || webNotice.kind !== 'confirm') return; // already opening (a double click)
            const { place } = webNotice;
            webNotice = null;
            return openWebBoard(place);
        }

        // "Cancel": forget the address and start the way the page normally does.
        async function cancelWebBoard() {
            webNotice = null;
            stripBoardParam();
            renderWelcomeScreen();
            await restoreOpenBoards();
        }

        // Drop the ask / wait / error, so the start screen is the plain one again whenever it next shows.
        function clearWebNotice() {
            if (!webNotice) return;
            webNotice = null;
            renderWelcomeScreen();
        }

        function showWebNotice(notice) {
            webNotice = notice;
            renderWelcomeScreen();
            if (notice.kind === 'confirm') document.getElementById('webGateOpen')?.focus();
        }

        // The ask, the wait or the error, as a screen of its own in place of the start screen (see
        // renderWelcomeScreen): one card, one decision, nothing else competing for attention.
        function webNoticeHtml() {
            if (!webNotice) return '';
            const { kind, place, code, status, folder } = webNotice;
            const host = place ? new URL(place.href).host : '';
            const logo = document.querySelector('.app-logo');
            const mark = logo ? `<span class="web-gate-mark" aria-hidden="true">${logo.outerHTML}</span>` : '';
            const where = place
                ? `<div class="web-gate-source">
                        <span class="web-gate-host"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2"/><path d="M1.8 8h12.4M8 1.8c1.8 1.9 2.6 3.9 2.6 6.2S9.8 12.3 8 14.2M8 1.8C6.2 3.7 5.4 5.7 5.4 8s.8 4.3 2.6 6.2"/></svg>${escapeHtml(t('web.from', { host }))}</span>
                        <a class="web-gate-url" href="${escapeHtml(place.href)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(place.href)}">${escapeHtml(new URL(place.href).pathname)}</a>
                    </div>`
                : '';
            if (kind === 'loading') {
                return `<section class="web-gate" aria-busy="true">
                    <div class="web-gate-card">
                        ${mark}
                        <h2 class="web-gate-title"><span class="loading" aria-hidden="true"></span> ${escapeHtml(t('web.loading'))}</h2>
                        ${where}
                    </div>
                </section>`;
            }
            if (kind === 'confirm') {
                return `<section class="web-gate" aria-labelledby="webGateTitle">
                    <div class="web-gate-card">
                        ${mark}
                        <h2 class="web-gate-title" id="webGateTitle">${escapeHtml(t('web.confirmTitle'))}</h2>
                        ${where}
                        <p class="web-gate-text">${escapeHtml(t('web.confirmText', { host }))}</p>
                        <div class="web-gate-actions">
                            <button class="btn btn-secondary" onclick="cancelWebBoard()">${escapeHtml(t('web.dontOpen'))}</button>
                            <button class="btn btn-primary" id="webGateOpen" onclick="confirmWebBoard()">${escapeHtml(t('web.confirmOpen'))}</button>
                        </div>
                    </div>
                </section>`;
            }
            // A failed download can be tried again; a bad address or a file that is not a board cannot.
            const retry = place && (code === 'network' || code === 'http')
                ? `<button class="btn btn-primary" onclick="retryWebBoard()">${escapeHtml(t('web.retry'))}</button>` : '';
            return `<section class="web-gate" role="alert">
                <div class="web-gate-card web-gate-card--error">
                    ${mark}
                    <h2 class="web-gate-title">${escapeHtml(t('web.errorTitle'))}</h2>
                    ${where}
                    <p class="web-gate-text">${escapeHtml(t('web.error.' + code, { status: status || '' }))}</p>
                    <div class="web-gate-actions">
                        <button class="btn btn-ghost web-gate-back" onclick="cancelWebBoard()">${escapeHtml(t('web.backToStart'))}</button>
                        <button class="btn ${retry ? 'btn-secondary' : 'btn-primary'}" onclick="${folder ? 'pickAnotherFolder()' : 'openBoardFromUrl()'}">${escapeHtml(t(folder ? 'web.otherFolder' : 'web.otherAddress'))}</button>
                        ${retry}
                    </div>
                </div>
            </section>`;
        }

        function pickAnotherFolder() { document.getElementById('selectFolderBtn').click(); }

        function retryWebBoard() {
            if (!webNotice || webNotice.kind !== 'error' || !webNotice.place) return;
            return openWebBoard(webNotice.place);
        }

        // The "open" group of the menu follows the source. Browsers without the File System Access API can only
        // take a read-only snapshot, which the label says. On a page served by `kanbanmd serve`, picking a folder
        // leaves the served one, so the label says "another" and a "Back to" item returns to it.
        function updateSourceMenu() {
            const svc = window.KANBANMD_SERVICE;
            const canEdit = 'showDirectoryPicker' in window;
            const folder = document.querySelector('#selectFolderBtn .mi-label');
            if (folder) folder.textContent = t(!canEdit ? 'header.folderReadOnly' : svc ? 'header.folderAnother' : 'header.folder');
            document.getElementById('pickedEditBtn').style.display = source && source.kind === 'picked' ? '' : 'none';
            document.querySelector('#pickedEditBtn .mi-label').textContent = t('picked.edit');
            document.getElementById('pickedEditBtn').title = t('picked.editHint');
            applyPickDialogTexts();
            updateDraftMenu(); // New untitled board, Save as, Discard (03g-drafts.js)
            const back = document.getElementById('serviceBackBtn');
            if (back) {
                back.style.display = svc && !(source && source.kind === 'service') ? '' : 'none';
                back.querySelector('.mi-label').textContent = t('header.backToService');
                back.title = (svc && svc.path) || '';
            }
        }

        // Body class, menu and status bar (03e-status-bar.js) for the open source. Leaving a web board for a folder
        // also drops ?board= from the address, so a reload opens the folder and not the web board again.
        function applySourceUi() {
            updateSourceMenu();
            document.body.classList.toggle('readonly', readOnly());
            renderStatusBar();
            if (source && source.kind !== 'web' && boardParam() !== null) stripBoardParam();
        }
