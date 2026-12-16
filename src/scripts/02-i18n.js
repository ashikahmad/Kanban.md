        // ===== TRANSLATION SYSTEM =====
        let currentLanguage = 'en'; // Default language

        // Strings live in src/locales/<code>.json (synced with Weblate); build.mjs puts them in `translations`.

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
                ddSetOptions('languageSelector', languageOptions(translations)); // every src/locales/*.json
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
            document.documentElement.lang = htmlLang(lang);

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
            // A saved choice wins while the page still has strings for it
            const savedLang = localStorage.getItem('preferredLanguage');
            if (savedLang && translations[savedLang]) {
                currentLanguage = savedLang;
            } else {
                // Else the first of the browser's languages we have (bn-BD -> bn, zh-CN -> zh_cn), or English
                const preferred = navigator.languages?.length ? navigator.languages : [navigator.language || navigator.userLanguage];
                currentLanguage = pickLanguage(preferred, Object.keys(translations));
                localStorage.setItem('preferredLanguage', currentLanguage);
            }
            document.documentElement.lang = htmlLang(currentLanguage);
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
