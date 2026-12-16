        // Theme: 'auto' follows the system, 'light' and 'dark' are explicit. Only an explicit choice is stored.
        const THEME_ICONS = {
            auto: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11" /><path d="M8 2.5a5.5 5.5 0 0 0 0 11z" fill="currentColor"/></svg>',
            light: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/></svg>',
            dark: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z"/></svg>'
        };
        const themeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        let themeMode = (function() {
            try { const v = localStorage.getItem('theme'); return v === 'light' || v === 'dark' ? v : 'auto'; }
            catch (e) { return 'auto'; }
        })();

        function resolveTheme() {
            return themeMode === 'auto' ? (themeQuery.matches ? 'dark' : 'light') : themeMode;
        }

        function updateThemeUi() {
            const btn = document.getElementById('themeMenuBtn');
            if (!btn) return;
            btn.innerHTML = THEME_ICONS[themeMode];
            btn.title = t('menu.theme');
            btn.setAttribute('aria-label', t('menu.theme'));
            const names = { auto: t('menu.themeAuto'), light: t('menu.themeLight'), dark: t('menu.themeDark') };
            document.querySelectorAll('[data-theme-mode]').forEach(el => {
                const mode = el.dataset.themeMode;
                el.querySelector('.lbl').textContent = names[mode];
                el.querySelector('.check').textContent = mode === themeMode ? '\u2713' : '';
                el.setAttribute('aria-checked', mode === themeMode ? 'true' : 'false');
            });
        }

        function setThemeMode(mode) {
            themeMode = mode;
            try {
                if (mode === 'auto') localStorage.removeItem('theme');
                else localStorage.setItem('theme', mode);
            } catch (e) { /* storage unavailable: keep the choice for this session only */ }
            applyTheme();
            updateThemeUi();
            if (typeof closeMenus === 'function') closeMenus();
        }

        themeQuery.addEventListener('change', () => {
            if (themeMode === 'auto') applyTheme();
        });

        // The browser's own chrome (an installed app's title bar, a phone's status bar) takes the header's colour,
        // so the window and the page read as one surface in either theme.
        const THEME_CHROME = { light: '#F4F6F9', dark: '#14171C' }; // --c-column (00-variables.css)
        function applyTheme() {
            const theme = resolveTheme();
            document.documentElement.setAttribute('data-theme', theme);
            let meta = document.querySelector('meta[name="theme-color"]');
            if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.appendChild(meta); }
            meta.content = THEME_CHROME[theme];
        }
        applyTheme();

        // Button labels: flexbox centers a label's line box, and with most system fonts that leaves the capitals 1-2px
        // above the middle. Measure once where the capitals really land in a button (baseline from the layout, cap
        // height from the font) and hand .btn the gap as --btn-nudge, in em, so labels look centered whatever font the
        // system picks (01-base.css).
        (function measureButtonNudge() {
            try {
                const btn = document.createElement('button');
                btn.className = 'btn';
                btn.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
                btn.innerHTML = '<span>H<i style="display:inline-block;width:0;height:0;vertical-align:baseline"></i></span>'; // one flex item
                document.body.appendChild(btn);
                const cs = getComputedStyle(btn);
                const size = parseFloat(cs.fontSize);
                const ctx = document.createElement('canvas').getContext('2d');
                ctx.font = cs.fontWeight + ' 100px ' + cs.fontFamily; // large, so the cap height isn't rounded to a pixel
                const cap = ctx.measureText('H').actualBoundingBoxAscent * size / 100;
                const box = btn.getBoundingClientRect();
                const baseline = btn.querySelector('i').getBoundingClientRect().top;
                btn.remove();
                if (!cap || !size) return;
                const nudge = ((box.top + box.height / 2) - (baseline - cap / 2)) / size; // > 0: capitals sit high
                document.documentElement.style.setProperty('--btn-nudge', Math.max(-0.25, Math.min(0.25, nudge)).toFixed(3));
            } catch (e) { /* keep plain flex centering */ }
        })();
