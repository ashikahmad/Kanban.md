        // Shared dropdown behaviour. Markup contract:
        //   .dd                      root (gets .open while expanded)
        //     button.dd-trigger      toggles the menu
        //     .dd-menu               holds the options
        // Single-select (.dd-field): a hidden <input id="…"> holds the value and fires `change`;
        //   fill it with ddSetOptions(id, …) / ddSetValue(id, …); options are .dd-opt[data-value].
        // Multi-select (filters): any focusable rows (labels with checkboxes) inside .dd-menu.
        // One delegated set of listeners below handles opening, closing, outside click and the keyboard.

        function ddRoot(id) { return document.getElementById(id).closest('.dd'); }

        function ddOptionEls(root) {
            return [...root.querySelectorAll('.dd-menu .dd-opt, .dd-menu input[type="checkbox"]')];
        }

        function ddOpen(root) {
            ddCloseAll(root);
            root.classList.add('open');
            root.querySelector('.dd-trigger').setAttribute('aria-expanded', 'true');
            root.dispatchEvent(new CustomEvent('ddopen', { bubbles: true }));
        }

        function ddClose(root) {
            root.classList.remove('open');
            root.querySelector('.dd-trigger').setAttribute('aria-expanded', 'false');
        }

        function ddCloseAll(except) {
            document.querySelectorAll('.dd.open').forEach(d => { if (d !== except) ddClose(d); });
        }

        function ddFocusStart(root) {
            const opts = ddOptionEls(root);
            (opts.find(o => o.getAttribute('aria-selected') === 'true') || opts[0])?.focus();
        }

        function ddEscape(s) {
            return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        }

        // options: [{ value, label, html? }]  (html, when given, replaces the escaped label in the menu and trigger)
        function ddSetOptions(id, options) {
            const root = ddRoot(id);
            root._ddOptions = options;
            root.querySelector('.dd-menu').innerHTML = options.map(o =>
                `<div class="dd-opt" role="option" tabindex="-1" data-value="${ddEscape(o.value)}">${o.html || `<span>${ddEscape(o.label)}</span>`}</div>`
            ).join('');
            ddSetValue(id, document.getElementById(id).value, true);
        }

        // Selects `value` (falls back to the first option if unknown). Fires `change` unless silent.
        function ddSetValue(id, value, silent) {
            const input = document.getElementById(id);
            const root = ddRoot(id);
            const options = root._ddOptions || [];
            const opt = options.find(o => o.value === value) || options[0];
            const next = opt ? opt.value : '';
            const changed = input.value !== next;
            input.value = next;
            root.querySelector('.dd-trigger').innerHTML = opt ? (opt.html || `<span>${ddEscape(opt.label)}</span>`) : '';
            root.querySelectorAll('.dd-menu .dd-opt').forEach(el =>
                el.setAttribute('aria-selected', String(el.dataset.value === next)));
            if (changed && !silent) input.dispatchEvent(new Event('change', { bubbles: true }));
        }

        function ddPick(optEl) {
            const root = optEl.closest('.dd');
            const input = root.querySelector('input[type="hidden"]');
            ddSetValue(input.id, optEl.dataset.value);
            ddClose(root);
            root.querySelector('.dd-trigger').focus();
        }

        // Capture phase so these run even where an ancestor stops click propagation (modals, popovers).
        document.addEventListener('click', (e) => {
            const trigger = e.target.closest('.dd-trigger');
            if (trigger) {
                e.stopPropagation();
                const root = trigger.closest('.dd');
                if (root.classList.contains('open')) ddClose(root);
                else { ddOpen(root); if (root.classList.contains('dd-field')) ddFocusStart(root); }
                return;
            }
            const opt = e.target.closest('.dd-field .dd-opt');
            if (opt) { e.stopPropagation(); ddPick(opt); }
        }, true);

        document.addEventListener('mousedown', (e) => {
            if (!e.target.closest('.dd')) ddCloseAll();
        }, true);

        // Type to select, as a native <select> does: letters typed within half a second build a prefix, and the first
        // option whose words start with it gets focus (open menu) or is chosen (closed single-select). Pressing the same
        // letter again cycles through the options that start with it. Leading emoji and symbols are skipped, so "i"
        // finds "🚀 In Progress".
        let ddTypeBuffer = '', ddTypeTimer = null, ddTypeRoot = null;
        function ddOptionText(el) {
            const row = el.matches('.dd-opt') ? el : (el.closest('label') || el.parentElement);
            return (row ? row.textContent : '').trim().replace(/^[^\p{L}\p{N}]+/u, '').toLowerCase();
        }
        function ddTypeahead(root, key, opts, current) {
            clearTimeout(ddTypeTimer);
            if (root !== ddTypeRoot) { ddTypeRoot = root; ddTypeBuffer = ''; } // each dropdown starts its own search
            ddTypeTimer = setTimeout(() => { ddTypeBuffer = ''; }, 500);
            ddTypeBuffer += key.toLowerCase();
            const texts = opts.map(ddOptionText);
            const repeat = ddTypeBuffer.length > 1 && [...ddTypeBuffer].every(c => c === ddTypeBuffer[0]);
            const prefix = repeat ? ddTypeBuffer[0] : ddTypeBuffer;
            // A new search starts after the current option when cycling one letter, and at it when the prefix grows
            const from = current < 0 ? 0 : (prefix.length === 1 ? current + 1 : current);
            for (let k = 0; k < opts.length; k++) {
                const j = (from + k) % opts.length;
                if (texts[j].startsWith(prefix)) return opts[j];
            }
            return null;
        }

        document.addEventListener('keydown', (e) => {
            const root = e.target.closest('.dd');
            if (!root) return;
            const open = root.classList.contains('open');
            const trigger = root.querySelector('.dd-trigger');
            const opts = ddOptionEls(root);
            const i = opts.indexOf(document.activeElement);
            const typing = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing
                && (e.key !== ' ' || ddTypeBuffer !== '')
                && !e.target.matches('textarea, input:not([type="checkbox"])')
                && (open || root.classList.contains('dd-field'));
            if (typing) {
                e.preventDefault();
                e.stopPropagation(); // a typed letter belongs to the dropdown, never to a board shortcut
                if (open) {
                    const hit = ddTypeahead(root, e.key, opts, i);
                    if (hit) hit.focus();
                } else { // closed single-select: choose the match in place, as a native <select> does
                    const input = root.querySelector('input[type="hidden"]');
                    const cur = opts.findIndex(o => o.dataset.value === input.value);
                    const hit = ddTypeahead(root, e.key, opts, cur);
                    if (hit) ddSetValue(input.id, hit.dataset.value);
                }
                return;
            }
            if (e.key === 'Escape' && open) {
                e.stopPropagation();
                ddClose(root);
                trigger.focus();
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                if (!open && i < 0) { ddOpen(root); ddFocusStart(root); return; }
                const step = e.key === 'ArrowDown' ? 1 : -1;
                opts[Math.min(Math.max(i + step, 0), opts.length - 1)]?.focus();
            } else if ((e.key === 'Enter' || e.key === ' ') && open && root.classList.contains('dd-field') && i >= 0) {
                e.preventDefault();
                ddPick(opts[i]);
            } else if (e.key === 'Tab' && open && root.classList.contains('dd-field')) {
                ddClose(root);
            }
        }, true);
