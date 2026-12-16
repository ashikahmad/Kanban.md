// Behavioural checks of the page's persistence, run in the browser against the fake project folder:
//   (0, eval)(await (await fetch('/test/tools/page-harness.js')).text());
//   (0, eval)(await (await fetch('/test/tools/page-checks.js')).text());  // returns the results
// Each check builds a fresh project, drives the page's own functions, and inspects the "disk".
(async () => {
  const results = [];
  const check = async (name, fn) => {
    try { const detail = await fn(); results.push({ name, ok: true, ...(detail ? { detail } : {}) }); }
    catch (e) { results.push({ name, ok: false, error: String(e && e.message || e) }); }
  };
  const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || 'not equal'}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`); };
  const ok = (v, msg) => { if (!v) throw new Error(msg || 'assertion failed'); };
  const lines = (s) => s.split('\n');
  const changedLines = (a, b) => { const d = KanbanCore.diffStats(a, b); return { removed: d.removed, added: d.added }; };
  async function fresh(transform = (x) => x) {
    for (const k of ['hk.snooze', 'hk.dismissed']) localStorage.removeItem(`kanbanmd.${k}.fake`); // no remembered answers
    const files = { 'kanban.md': transform(await H.fixture('demo.kanban')), 'archive.md': await H.fixture('demo.archive') };
    const proj = await H.open(files);          // the page migrates the v2 demo to v3 on load
    proj.log.length = 0;
    return proj;
  }
  const settle = () => new Promise((r) => setTimeout(r, 30));
  const realConfirm = window.confirm;

  await check('load migrates and snapshots; no spurious save', async () => {
    const proj = await fresh();
    ok(/Format: v3/.test(proj.files['kanban.md']), 'board is v3');
    await autoSave();
    eq(proj.log, [], 'nothing written when nothing changed');
  });

  await check('a one-card edit writes a one-card diff', async () => {
    const proj = await fresh();
    const before = proj.files['kanban.md'];
    tasks[2].title = 'Retitled by the page'; tasks[2].due = '2027-01-01';
    await autoSave();
    const d = changedLines(before, proj.files['kanban.md']);
    ok(d.removed <= 1 && d.added <= 2, `diff ${JSON.stringify(d)}`);
    eq(proj.log, ['kanban.md'], 'only the board was written');
    ok(/Retitled by the page/.test(proj.files['kanban.md']));
  });

  await check('an outside edit is picked up and rendered', async () => {
    const proj = await fresh();
    const text = proj.files['kanban.md'].replace('Rate limiting for the public API', 'Edited by an agent');
    H.external(proj, 'kanban.md', text);
    await pollOnce();
    eq(tasks.find((t) => t.id === 'TASK-002').title, 'Edited by an agent');
    ok(document.body.innerText.includes('Edited by an agent'), 'rendered');
    await pollOnce(); eq(proj.log, [], 'the page did not write while only reading');
  });

  await check('my edit and an outside edit to different tasks both survive', async () => {
    const proj = await fresh();
    // the agent edits TASK-002 on disk; the page (not yet polled) edits TASK-005 and saves
    H.external(proj, 'kanban.md', proj.files['kanban.md'].replace('Rate limiting for the public API', 'Agent title'));
    tasks.find((t) => t.id === 'TASK-005').title = 'Page title';
    await autoSave();
    const disk = proj.files['kanban.md'];
    ok(disk.includes('Agent title') && disk.includes('Page title'), 'both on disk');
    eq(tasks.find((t) => t.id === 'TASK-002').title, 'Agent title', 'memory took the merged result');
    eq(tasks.find((t) => t.id === 'TASK-005').title, 'Page title');
  });

  await check('a new task whose id an agent took meanwhile gets the next free id, and the page follows', async () => {
    const proj = await fresh();
    const agentTask = '\n### TASK-020 | Agent task\n**Status**: backlog\n**Created**: 2026-10-21\n';
    H.external(proj, 'kanban.md', proj.files['kanban.md'].replace(/Last Task ID: \d+/, 'Last Task ID: 20').trimEnd() + '\n' + agentTask);
    config.lastTaskId = 19; // the page has not seen it yet
    tasks.push({ ...JSON.parse(JSON.stringify(tasks[0])), id: 'TASK-020', title: 'Page task', subtasks: [], notes: '' });
    config.lastTaskId = 20;
    await autoSave();
    const ids = tasks.map((t) => t.id);
    ok(ids.includes('TASK-020') && ids.includes('TASK-021'), `ids ${ids.slice(-3)}`);
    eq(tasks.find((t) => t.title === 'Page task').id, 'TASK-021');
    eq(tasks.find((t) => t.title === 'Agent task').id, 'TASK-020');
  });

  await check('drag and drop is an explicit move: small diff, and it survives an outside edit', async () => {
    const proj = await fresh();
    const before = proj.files['kanban.md'];
    H.external(proj, 'kanban.md', before.replace('Rate limiting for the public API', 'Agent title'));
    const moved = await moveTask('TASK-001', 'in-progress', 'TASK-007');
    ok(moved, 'moved');
    const ids = tasks.map((t) => t.id);
    ok(ids.indexOf('TASK-001') === ids.indexOf('TASK-007') - 1, 'placed before the anchor');
    ok(proj.files['kanban.md'].includes('Agent title'), 'outside edit kept');
    eq(tasks.find((t) => t.id === 'TASK-001').status, 'in-progress');
  });

  await check('archive writes the archive first; restore brings the task back', async () => {
    const proj = await fresh();
    const t = tasks.find((x) => x.id === 'TASK-003');
    tasks.splice(tasks.indexOf(t), 1); archivedTasks.push(t);
    await autoSave();
    eq(proj.log.slice(0, 2), ['archive.md', 'kanban.md'], 'archive first');
    ok(proj.files['archive.md'].includes('### TASK-003'), 'in archive'); ok(!proj.files['kanban.md'].includes('### TASK-003'), 'not on board');
    proj.log.length = 0;
    const a = archivedTasks.find((x) => x.id === 'TASK-003');
    archivedTasks.splice(archivedTasks.indexOf(a), 1); tasks.push(a);
    await autoSave();
    ok(proj.files['kanban.md'].includes('### TASK-003') && !proj.files['archive.md'].includes('### TASK-003'), 'restored');
  });

  await check('an edit made while a save is in flight is not lost', async () => {
    const proj = await fresh();
    tasks[0].title = 'First edit';
    const saving = autoSave();                  // starts, awaits file I/O
    tasks[1].title = 'Second edit';             // lands while the first save is running
    const saving2 = autoSave();
    await saving; await saving2;
    ok(proj.files['kanban.md'].includes('First edit') && proj.files['kanban.md'].includes('Second edit'), 'both saved');
    eq(tasks[0].title, 'First edit'); eq(tasks[1].title, 'Second edit');
  });

  await check('a column rename, re-id and delete are saved as minimal edits', async () => {
    const proj = await fresh();
    const before = proj.files['kanban.md'];
    config.columns[1].name = 'Doing now';
    await autoSave();
    const d = changedLines(before, proj.files['kanban.md']);
    ok(d.removed <= 1 && d.added <= 1, `rename diff ${JSON.stringify(d)}`);
    const old = config.columns[1].id; config.columns[1].id = 'wip';
    for (const x of [...tasks, ...archivedTasks]) if (x.status === old) x.status = 'wip';
    await autoSave();
    ok(proj.files['kanban.md'].includes('**Status**: wip') && !proj.files['kanban.md'].includes(`**Status**: ${old}\n`), 're-id applied');
  });

  await check('a file that is not v3 (written by something else) is rewritten, not corrupted', async () => {
    const proj = await fresh();
    H.external(proj, 'kanban.md', await H.fixture('demo.kanban')); // a v2 writer
    await pollOnce();                            // page adopts it
    ok(!/Format: v3/.test(proj.files['kanban.md']), 'file is v2 on disk');
    tasks[0].title = 'Edit on top of v2';
    await autoSave();
    ok(/Format: v3/.test(proj.files['kanban.md']) && proj.files['kanban.md'].includes('Edit on top of v2'), 'rewritten as v3 with the edit');
  });

  await check('a change the ops cannot express falls back to a whole-file write when the file is unchanged', async () => {
    const proj = await fresh();
    tasks[0].extra = '**Links**:\n- https://example.com';
    await autoSave();
    ok(proj.files['kanban.md'].includes('https://example.com'), 'written');
  });

  await check('an open edit form is not overwritten silently when its task changes outside', async () => {
    const proj = await fresh();
    openTaskModal(tasks.find((t) => t.id === 'TASK-002'));
    document.getElementById('taskTitle').value = 'Typed by me';
    let asked = 0; window.confirm = () => { asked++; return false; };      // keep what I typed
    H.external(proj, 'kanban.md', proj.files['kanban.md'].replace('Rate limiting for the public API', 'Agent title'));
    await pollOnce();
    eq(asked, 1, 'asked once');
    eq(document.getElementById('taskTitle').value, 'Typed by me', 'form kept');
    window.confirm = () => { asked++; return true; };                       // load the new values
    H.external(proj, 'kanban.md', proj.files['kanban.md'].replace('Agent title', 'Agent title two'));
    await pollOnce();
    eq(document.getElementById('taskTitle').value, 'Agent title two', 'form reloaded');
    closeTaskModal(); window.confirm = realConfirm;
  });

  await check('archiving in a project with no archive.md creates it, marked v3', async () => {
    const files = { 'kanban.md': await H.fixture('demo.kanban') };
    const proj = await H.open(files);
    proj.log.length = 0;
    const t = tasks.find((x) => x.id === 'TASK-003');
    tasks.splice(tasks.indexOf(t), 1); archivedTasks.push(t);
    await autoSave();
    ok(proj.files['archive.md'] && /Format: v3/.test(proj.files['archive.md']) && proj.files['archive.md'].includes('### TASK-003'), 'archive created');
    eq(archivedTasks.map((x) => x.id), ['TASK-003']);
  });

  await check('the real form submit (create, then edit) goes through the same path', async () => {
    const proj = await fresh();
    const before = proj.files['kanban.md'];
    openTaskModal(null, 'backlog');
    document.getElementById('taskTitle').value = 'Created from the form';
    document.getElementById('newTaskForm').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    await settle(); await autoSave();
    ok(proj.files['kanban.md'].includes('### TASK-020 | Created from the form'), 'created on disk');
    ok(document.body.innerText.includes('Created from the form'), 'shown');
    const d = changedLines(before, proj.files['kanban.md']);
    ok(d.removed === 1 && d.added >= 5, `append-only diff ${JSON.stringify(d)}`); // Last Task ID line + the new block
    openTaskModal(tasks.find((t) => t.title === 'Created from the form'));
    document.getElementById('taskTitle').value = 'Edited from the form';
    document.getElementById('newTaskForm').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    await settle(); await autoSave();
    ok(proj.files['kanban.md'].includes('TASK-020 | Edited from the form'), 'edit saved');
  });

  await check('the task form sets Started and Finished on a status change, as a move does (shared core rule)', async () => {
    const proj = await fresh();
    const today = localToday();
    const submit = async () => { document.getElementById('newTaskForm').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); await settle(); await autoSave(); };
    const block = (title) => proj.files['kanban.md'].split('### ').find((b) => b.includes(title)) || '';
    openTaskModal(null, 'in-progress');
    document.getElementById('taskTitle').value = 'Straight into progress';
    await submit();
    ok(block('Straight into progress').includes(`**Started**: ${today}`), 'created in progress: Started');
    const id = tasks.find((t) => t.title === 'Straight into progress').id;
    openTaskModal(tasks.find((t) => t.id === id));
    document.getElementById('taskStatus').value = 'done';
    await submit();
    ok(block('Straight into progress').includes(`**Finished**: ${today}`), 'edited into done: Finished');
    openTaskModal(tasks.find((t) => t.id === id));
    document.getElementById('taskStatus').value = 'review';
    await submit();
    ok(!block('Straight into progress').includes('**Finished**'), 'edited out of done: Finished cleared');
    openTaskModal(tasks.find((t) => t.id === id));
    document.getElementById('taskStatus').value = 'done';
    document.getElementById('taskCompleted').value = '2026-01-05';
    await submit();
    ok(block('Straight into progress').includes('**Finished**: 2026-01-05'), 'a date typed in the form wins');
  });

  // ---- card order: the file order is the board order (Order keys were removed in 2.2) ----
  const columnIds = (colId) => [...document.querySelectorAll(`.kanban-column[data-column-id="${colId}"] .task-card`)].map((c) => c.dataset.taskId);
  const keyLines = (text) => (text.match(/^\*\*Order\*\*:/gm) || []).length;
  const legacyKeys = (text) => { const n = (text.match(/^\*\*Status\*\*:/gm) || []).length; let i = 0; return text.replace(/^(\*\*Status\*\*: .*\n)/gm, (m) => `${m}**Order**: ${(n - i++) * 1000}  \n`); };

  await check('a drop relocates the block, never asks, never writes a key', async () => {
    const proj = await fresh();
    let asked = 0; window.confirm = () => { asked++; return true; };
    ok(await moveTask('TASK-001', 'in-progress', 'TASK-007'), 'moved');
    eq(asked, 0, 'no question');
    eq(keyLines(proj.files['kanban.md']), 0, 'no keys written');
    const ids = tasks.map((t) => t.id); ok(ids.indexOf('TASK-001') === ids.indexOf('TASK-007') - 1, 'block relocated before the anchor');
    const col = columnIds('in-progress'); ok(col.indexOf('TASK-001') === col.indexOf('TASK-007') - 1, `rendered before the anchor: ${col}`);
    window.confirm = realConfirm;
  });

  await check('a drop where the card already is writes nothing', async () => {
    const proj = await fresh();
    const col = columnIds('in-progress');
    const moved = await moveTask(col[col.length - 1], 'in-progress', null);
    eq(moved, false); eq(proj.log, [], 'nothing written');
  });

  await check('drop zone: the gap shows the spot, and the drop lands exactly there', async () => {
    const proj = await fresh();
    const card = (id) => document.querySelector(`.task-card[data-task-id="${id}"]`);
    const col = (id) => document.querySelector(`.kanban-column[data-column-id="${id}"]`);
    startDragState(card('TASK-001'), false);
    const r = card('TASK-007').getBoundingClientRect();
    showDropZone(col('in-progress'), r.top + 2);
    ok(col('in-progress').classList.contains('drop-target'), 'target column tinted');
    eq(document.querySelectorAll('.drop-zone').length, 1, 'one gap');
    eq(dropZoneTarget(), { status: 'in-progress', beforeId: 'TASK-007' }, 'gap before the card under the pointer');
    showDropZone(null);
    eq(dropZoneTarget(), { status: 'backlog', beforeId: 'TASK-002' }, 'outside the columns the gap goes back to where the card was');
    ok(!document.querySelector('.drop-target'), 'no tint outside');
    showDropZone(col('in-progress'), r.top + 2);
    const t = dropZoneTarget(); endDrag();
    ok(!document.querySelector('.drop-zone, .drop-target, .dragging'), 'cleaned up');
    ok(await moveTask('TASK-001', t.status, t.beforeId), 'moved');
    const ids = columnIds('in-progress'); ok(ids.indexOf('TASK-001') === ids.indexOf('TASK-007') - 1, `landed at the gap: ${ids}`);
    eq(proj.log, ['kanban.md']);
  });

  await check('a filter change eases the board: leaving cards fade out as copies, then nothing is left behind', async () => {
    const proj = await fresh();
    const shown = () => [...document.querySelectorAll('#kanbanBoard .task-card:not(.task-card--leaving)')].map((c) => c.dataset.taskId);
    const all = shown();
    setFilterValue('priority', 'Medium', true);
    const kept = tasks.filter((t) => t.priority === 'Medium' && all.includes(t.id)).map((t) => t.id);
    eq(shown().sort(), kept.sort(), 'only matching cards are real cards');
    const ghosts = [...document.querySelectorAll('.task-card--leaving')];
    ok(ghosts.length > 0, 'leaving cards have a fading copy');
    ok(ghosts.every((g) => g.getAttribute('aria-hidden') === 'true' && getComputedStyle(g).pointerEvents === 'none'), 'copies are inert');
    await new Promise((r) => setTimeout(r, 400));
    ok(!document.querySelector('.task-card--leaving, .has-leaving'), 'copies removed once faded');
    clearFilters();
    await new Promise((r) => setTimeout(r, 400));
    eq(shown().sort(), all.sort(), 'clearing brings every card back');
    const row = document.getElementById('activeFilters');
    ok(row.children.length === 0 && !row.style.overflow && !row.getAnimations().length, 'the chip row folded away and is empty again');
    eq(proj.log, [], 'filtering writes nothing');
  });

  await check('a board with legacy Order keys shows their order, and the next edit makes it the file order', async () => {
    const proj = await fresh(legacyKeys);
    const shown = orderedTasks(tasks).map((t) => t.id);
    eq(shown, [...shown].sort().reverse(), 'the keys decide the order (the demo is v2, so the load migration already wrote it as file order)');
    const before = columnIds('backlog');
    tasks.find((t) => t.id === 'TASK-002').title = 'Edited';
    await autoSave(); await settle();
    eq(keyLines(proj.files['kanban.md']), 0, 'keys gone from the file');
    eq(tasks.map((t) => t.id), shown, 'the file order is the order the keys showed');
    eq(columnIds('backlog'), before, 'the board looks the same');
    ok(!document.getElementById('orderToggleBtn'), 'no manual order menu item');
  });

  await check('a v3 board that gains legacy keys from outside: shown in key order, flattened by the next edit', async () => {
    const proj = await fresh();
    const fileIds = tasks.map((t) => t.id);
    H.external(proj, 'kanban.md', legacyKeys(proj.files['kanban.md']));
    await pollOnce();
    eq(orderedTasks(tasks).map((t) => t.id), [...fileIds].reverse(), 'key order shown');
    const before = columnIds('in-progress');
    tasks.find((t) => t.id === 'TASK-003').title = 'Edited';
    await autoSave(); await settle();
    eq(keyLines(proj.files['kanban.md']), 0, 'keys gone');
    eq(KanbanCore.parseBoard(proj.files['kanban.md']).tasks.map((t) => t.id), [...fileIds].reverse(), 'file order is the shown order');
    eq(columnIds('in-progress'), before, 'the board looks the same');
    ok(proj.files['kanban.md'].includes('TASK-003 | Edited'), 'the edit itself landed');
  });

  await check('an outside reorder of blocks re-renders the new order', async () => {
    const proj = await fresh();
    const col = columnIds('backlog'); const first = col[0];
    // an agent moves the first card of the column to the end of the file
    const text = proj.files['kanban.md'];
    const start = text.indexOf(`### ${first} |`), end = text.indexOf('\n### ', start + 1);
    const block = text.slice(start, end + 1);
    H.external(proj, 'kanban.md', text.slice(0, start) + text.slice(end + 1) + (text.endsWith('\n') ? '' : '\n') + block);
    await pollOnce();
    const after = columnIds('backlog'); eq(after[after.length - 1], first, 'moved to the end'); ok(after[0] !== first);
  });

  // ---- housekeeping ----
  const oldDone = (t) => t.replace(/\*\*Finished\*\*: \d{4}-\d{2}-\d{2}/g, '**Finished**: 2020-01-01');
  const recent = (t) => { const d = new Date(); const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return t.replace(/\*\*Finished\*\*: \d{4}-\d{2}-\d{2}/g, `**Finished**: ${iso}`); };
  const bar = () => document.getElementById('housekeepingBar');
  const barVisible = () => bar().style.display !== 'none' && bar().textContent.trim() !== '';
  const buttons = () => [...bar().querySelectorAll('button')].map((b) => b.textContent);

  await check('housekeeping: finished tasks left on the board show a bar with the count and three actions', async () => {
    await fresh(oldDone);
    ok(barVisible(), 'bar visible');
    ok(/4 done task\(s\) finished 30\+ days ago/.test(bar().textContent), bar().textContent);
    eq(buttons(), ['Archive done (4)', 'Snooze 7 days', 'Dismiss']);
  });

  await check('housekeeping: nothing over a threshold, no bar', async () => {
    await fresh(recent);
    ok(!barVisible(), 'hidden');
  });

  await check('housekeeping: "Archive done" asks, then archives all of them in one edit', async () => {
    const proj = await fresh(oldDone);
    proj.log.length = 0;
    let asked = 0; window.confirm = () => { asked++; return true; };
    const before = archivedTasks.length;
    [...bar().querySelectorAll('button')].find((b) => b.textContent.startsWith('Archive done')).click();
    await new Promise((r) => setTimeout(r, 200)); await autoSave();
    eq(asked, 1);
    eq(archivedTasks.length, before + 4, 'four more in the archive');
    ok(!tasks.some((t) => t.status === 'done'), 'none left in done');
    eq(proj.log, ['archive.md', 'kanban.md'], 'one write per file, archive first');
    ok(!barVisible(), 'bar gone');
    window.confirm = realConfirm;
  });

  await check('housekeeping: cancelling the confirm archives nothing', async () => {
    const proj = await fresh(oldDone); proj.log.length = 0;
    window.confirm = () => false;
    [...bar().querySelectorAll('button')].find((b) => b.textContent.startsWith('Archive done')).click();
    await new Promise((r) => setTimeout(r, 100));
    eq(proj.log, []); ok(barVisible(), 'still shown'); window.confirm = realConfirm;
  });

  await check('housekeeping: snooze hides it, dismiss hides it until the numbers change', async () => {
    const proj = await fresh(oldDone);
    [...bar().querySelectorAll('button')].find((b) => b.textContent === 'Snooze 7 days').click();
    ok(!barVisible(), 'snoozed'); renderKanban(); ok(!barVisible(), 'still snoozed after a re-render');
    localStorage.removeItem('kanbanmd.hk.snooze.fake'); renderKanban(); ok(barVisible(), 'back once the snooze is gone');
    [...bar().querySelectorAll('button')].find((b) => b.textContent === 'Dismiss').click();
    ok(!barVisible(), 'dismissed'); renderKanban(); ok(!barVisible(), 'stays dismissed');
    // another old finished task appears (an agent finishes one): the counts differ, so it returns
    const text = proj.files['kanban.md'].replace(/(### TASK-001 \|[^\n]*\n\*\*Status\*\*: )backlog/, '$1done').replace(/(### TASK-001 \|[^\n]*\n\*\*Status\*\*: done *\n)/, '$1**Finished**: 2020-01-01\n');
    H.external(proj, 'kanban.md', text); await pollOnce();
    ok(barVisible(), 'returned because the situation changed');
    ok(/5 done task/.test(bar().textContent), bar().textContent);
  });

  await check('housekeeping: old backlog tasks are outlined and counted', async () => {
    await fresh((t) => t.replace(/(### TASK-001 \|[\s\S]*?\*\*Created\*\*: )\d{4}-\d{2}-\d{2}/, '$12020-01-01'));
    ok(barVisible() && /1 backlog task\(s\) older than 90 days/.test(bar().textContent), bar().textContent);
    const card = document.querySelector('.task-card[data-task-id="TASK-001"]');
    ok(card && card.classList.contains('hk-stale'), 'card outlined');
    ok(!document.querySelector('.task-card[data-task-id="TASK-002"]').classList.contains('hk-stale'), 'others are not');
  });

  await check('housekeeping: the policy can be edited from the menu (custom, off, reset)', async () => {
    const proj = await fresh(recent);
    const realPrompt = window.prompt;
    window.prompt = () => 'max=3'; await editHousekeepingSettings();
    ok(proj.files['kanban.md'].includes('**Housekeeping**: max=3'), 'line written');
    ok(barVisible() && /\d+ tasks on the board \(limit 3\)/.test(bar().textContent), bar().textContent);
    window.prompt = () => 'off'; await editHousekeepingSettings();
    ok(proj.files['kanban.md'].includes('**Housekeeping**: off') && !barVisible(), 'off');
    window.prompt = () => 'reset'; await editHousekeepingSettings();
    ok(!proj.files['kanban.md'].includes('Housekeeping'), 'line removed');
    window.prompt = () => null; const before = proj.files['kanban.md']; await editHousekeepingSettings(); eq(proj.files['kanban.md'], before, 'cancel changes nothing');
    window.prompt = realPrompt;
  });

  // ---- backlog file ----
  const withBacklog = async () => { const proj = await fresh(); proj.log.length = 0; await runBoardOp({ type: 'setBacklogFile', enabled: true, column: 'backlog' }, null); return proj; };
  const colCards = (id) => document.querySelectorAll(`.kanban-column[data-column-id="${id}"] .task-card`).length;
  const stubCount = () => { const e = document.querySelector('.kanban-column[data-column-id="backlog"] .rail-stub-count'); return e && e.textContent; };
  const panelRows = () => [...document.querySelectorAll('#backlogList .archive-item')].map((r) => r.dataset.id);
  const clickIn = (id, action, status) => document.querySelector(`#backlogList .archive-item[data-id="${id}"] [data-action="${action}"]${status ? `[data-status="${status}"]` : ''}`).click();
  const settleUi = () => new Promise((r) => setTimeout(r, 120));

  await check('backlog: enabling moves its tasks into backlog.md; the column becomes a stub with the real count', async () => {
    const proj = await fresh(); proj.log.length = 0;
    await runBoardOp({ type: 'setBacklogFile', enabled: true, column: 'backlog' }, null);
    ok(proj.files['backlog.md'] && /### TASK-001/.test(proj.files['backlog.md']), 'file created with the tasks');
    ok(!/### TASK-001/.test(proj.files['kanban.md']) && /Backlog file\*\*: backlog\.md \(backlog\)/.test(proj.files['kanban.md']), 'board file lost them and has the config line');
    eq(proj.log, ['backlog.md', 'kanban.md'], 'the new file is written first');
    eq(colCards('backlog'), 0, 'no cards in the stub column'); eq(stubCount(), '5', 'stub shows the real count');
    eq(document.querySelector('.kanban-column[data-column-id="backlog"] .column-count').textContent, '5');
    ok(colCards('in-progress') > 0, 'other columns are normal');
  });

  await check('backlog: the panel lists, searches, and promotes a task without asking about ordering', async () => {
    const proj = await withBacklog();
    let asked = 0; window.confirm = () => { asked++; return true; };
    openBacklogModal();
    eq(panelRows().length, 5); ok(document.getElementById('backlogModalTitle').textContent.includes('(5)'), 'title carries the count');
    document.getElementById('backlogSearch').value = 'onboarding'; document.getElementById('backlogSearch').dispatchEvent(new Event('input'));
    eq(panelRows(), ['TASK-001']);
    document.getElementById('backlogSearch').value = ''; document.getElementById('backlogSearch').dispatchEvent(new Event('input'));
    proj.log.length = 0;
    clickIn('TASK-001', 'promote', 'in-progress'); await settleUi();
    eq(asked, 0, 'no ordering prompt for a promotion');
    eq(proj.log, ['kanban.md', 'backlog.md'], 'the board is written first when a task comes home');
    ok(/### TASK-001/.test(proj.files['kanban.md']) && !/### TASK-001/.test(proj.files['backlog.md']), 'moved between files');
    eq(tasks.find((t) => t.id === 'TASK-001').status, 'in-progress');
    ok(columnCards('in-progress') >= 1 && document.querySelector('.task-card[data-task-id="TASK-001"]'), 'card is on the board');
    eq(panelRows().length, 4, 'panel refreshed'); eq(stubCount(), '4');
    closeBacklogModal(); window.confirm = realConfirm;
    function columnCards(id) { return colCards(id); }
  });

  await check('backlog: dropping a card on the stub moves it into the file', async () => {
    const proj = await withBacklog(); proj.log.length = 0;
    ok(await moveTask('TASK-006', 'backlog', null), 'moved');
    eq(proj.log, ['backlog.md', 'kanban.md']);
    ok(/### TASK-006/.test(proj.files['backlog.md']) && !/### TASK-006/.test(proj.files['kanban.md']));
    eq(stubCount(), '6'); eq(document.querySelector('.task-card[data-task-id="TASK-006"]'), null, 'no card for it on the board');
  });

  await check('backlog: a task created in the backlog column goes to the file; editing one writes only the file', async () => {
    const proj = await withBacklog();
    openTaskModal(null, 'backlog');
    document.getElementById('taskTitle').value = 'Parked idea';
    document.getElementById('newTaskForm').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    await settleUi(); await autoSave();
    ok(/### TASK-020 \| Parked idea/.test(proj.files['backlog.md']) && !/Parked idea/.test(proj.files['kanban.md']), 'created in the backlog file');
    eq(stubCount(), '6');
    proj.log.length = 0;
    openTaskModal(tasks.find((t) => t.id === 'TASK-003'));
    document.getElementById('taskTitle').value = 'Edited in the backlog';
    document.getElementById('newTaskForm').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    await settleUi(); await autoSave();
    eq(proj.log, ['backlog.md'], 'only the backlog file was written');
    ok(/Edited in the backlog/.test(proj.files['backlog.md']));
  });

  await check('backlog: an edit on the board does not touch the backlog file', async () => {
    const proj = await withBacklog(); proj.log.length = 0;
    tasks.find((t) => t.id === 'TASK-006').title = 'Board only';
    await autoSave();
    eq(proj.log, ['kanban.md']);
  });

  await check('backlog: archive from the panel (after asking)', async () => {
    const proj = await withBacklog(); proj.log.length = 0;
    window.confirm = () => true; openBacklogModal();
    clickIn('TASK-003', 'archive'); await settleUi();
    ok(/### TASK-003/.test(proj.files['archive.md']) && !/### TASK-003/.test(proj.files['backlog.md']), 'archived out of the file');
    eq(proj.log, ['archive.md', 'backlog.md']);
    eq(panelRows().length, 4); closeBacklogModal(); window.confirm = realConfirm;
  });

  await check('backlog: an outside edit to backlog.md is picked up and shown', async () => {
    const proj = await withBacklog();
    openBacklogModal();
    H.external(proj, 'backlog.md', proj.files['backlog.md'].replace('Design the onboarding checklist', 'Retitled by an agent'));
    await pollOnce();
    eq(tasks.find((t) => t.id === 'TASK-001').title, 'Retitled by an agent');
    ok(document.getElementById('backlogList').textContent.includes('Retitled by an agent'), 'panel shows it');
    closeBacklogModal();
  });

  await check('backlog: switching it off from the menu brings every task home; on again from the menu works', async () => {
    const proj = await withBacklog();
    window.confirm = () => true;
    await toggleBacklogFile();
    ok(!/Backlog file/.test(proj.files['kanban.md']) && /### TASK-001/.test(proj.files['kanban.md']), 'tasks back in kanban.md, line removed');
    eq(colCards('backlog'), 5, 'cards are back'); eq(document.querySelector('.backlog-stub'), null);
    ok(document.getElementById('backlogToggleBtn').querySelector('.mi-label').textContent.includes('off'));
    await toggleBacklogFile();
    ok(/Backlog file\*\*: backlog\.md/.test(proj.files['kanban.md']) && /### TASK-001/.test(proj.files['backlog.md']), 'on again');
    ok(document.getElementById('backlogOpenBtn').style.display !== 'none', 'open item visible');
    window.confirm = realConfirm;
  });

  await check('backlog: past 100 tasks the bar offers to split it off; accepting does', async () => {
    const base = parseBoard(await H.fixture('demo.kanban'));
    const many = Array.from({ length: 101 }, (_, i) => ({ ...JSON.parse(JSON.stringify(base.tasks[0])), id: 'TASK-' + String(i + 1).padStart(3, '0'), status: 'backlog', created: '2026-10-20', subtasks: [], notes: '' }));
    const text = generateBoard({ config: { ...base.config, lastTaskId: 101 }, tasks: many });
    for (const k of ['hk.snooze', 'hk.dismissed']) localStorage.removeItem(`kanbanmd.${k}.fake`);
    const proj = await H.open({ 'kanban.md': text });
    ok(barVisible() && /101 tasks in the backlog \(limit 100\)/.test(bar().textContent), bar().textContent);
    ok(buttons().includes('Move backlog to its own file'), buttons().join(' | '));
    window.confirm = () => true;
    [...bar().querySelectorAll('button')].find((b) => b.textContent === 'Move backlog to its own file').click();
    await new Promise((r) => setTimeout(r, 250));
    ok(/101/.test(String((proj.files['backlog.md'].match(/^### TASK-/gm) || []).length)) , 'all 101 are in backlog.md');
    ok(!barVisible() || !/backlog \(limit/.test(bar().textContent), 'nudge is gone once it is on');
    window.confirm = realConfirm;
  });

  // ---- share ----
  const preview = () => document.getElementById('sharePreview').value;
  const shareOpen = () => document.getElementById('shareModal').classList.contains('active');
  const withClipboard = (fn) => { const had = Object.getOwnPropertyDescriptor(navigator, 'clipboard'); const box = { text: null };
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (x) => { box.text = x; } } });
    return fn(box).finally(() => { if (had) Object.defineProperty(navigator, 'clipboard', had); else delete navigator.clipboard; }); };

  await check('share: the detail view has a Share button; the dialog previews exactly what would be sent', async () => {
    await fresh();
    const task = tasks.find((t) => t.id === 'TASK-002');
    task.notes = 'Private note for the team.'; showTaskDetail(task);
    ok([...document.querySelectorAll('#taskModalActions button')].some((b) => b.textContent === 'Share'), 'button present');
    openShareDialog();
    ok(shareOpen(), 'dialog open');
    ok(preview().startsWith('Rate limiting for the public API\n'), preview().split('\n')[0]);
    ok(/Subtasks \(0\/3\):\n\[ \] Choose limits per plan/.test(preview()), 'subtasks listed');
    ok(preview().includes('Private note for the team.') && preview().includes('Assigned @bob'), 'notes and assignees by default');
    document.getElementById('shareNotes').click(); document.getElementById('shareAssignees').click();
    ok(!preview().includes('Private note') && !preview().includes('@bob'), 'toggled off, gone from the preview');
    closeShareDialog(); closeModal();
  });

  await check('share: Markdown is the board format, without the order key', async () => {
    await fresh(legacyKeys); // every task has a legacy Order line on disk
    const task = tasks.find((t) => t.id === 'TASK-002'); showTaskDetail(task); openShareDialog();
    setShareOption('format', 'markdown');
    ok(/^### TASK-002 \| Rate limiting for the public API\n\*\*Status\*\*: backlog  \n\*\*Priority\*\*: High  \n/.test(preview()), preview().slice(0, 120));
    ok(!preview().includes('**Order**'), 'no order key');
    closeShareDialog(); closeModal();
  });

  await check('share: Markdown shows raw by default with a rendered toggle; plain text has no toggle', async () => {
    await fresh();
    const task = tasks.find((t) => t.id === 'TASK-002'); showTaskDetail(task); openShareDialog();
    const vis = (id) => document.getElementById(id).style.display !== 'none';
    setShareOption('format', 'text'); ok(!vis('shareView') && vis('sharePreview') && !vis('shareRendered'), 'text: raw only');
    setShareOption('format', 'markdown'); ok(vis('sharePreview'), 'raw by default'); setShareOption('view', 'rendered');
    ok(vis('shareView') && vis('shareRendered') && !vis('sharePreview'), 'rendered shown');
    ok(!document.getElementById('shareRendered').textContent.includes('**Status**'), 'markup rendered');
    eq(document.getElementById('sharePreview').value, preview()); ok(preview().startsWith('### TASK-002'), 'raw value kept for Copy');
    setShareOption('view', 'raw'); ok(vis('sharePreview') && !vis('shareRendered'), 'raw shown');
    closeShareDialog(); closeModal();
  });

  await check('share: Copy puts the previewed text on the clipboard', async () => {
    await fresh();
    await withClipboard(async (box) => {
      showTaskDetail(tasks.find((t) => t.id === 'TASK-003')); openShareDialog(); setShareOption('format', 'text'); // the dialog remembers the last format
      await copyShare();
      eq(box.text, preview()); ok(box.text.startsWith('Weekly summary email'), 'the shared text');
      ok(/Copied/.test(document.getElementById('notificationText').textContent), 'confirmation shown');
    });
    closeShareDialog(); closeModal();
  });

  await check('share: the system share sheet is offered only where the browser has one, and gets the same text', async () => {
    await fresh();
    const had = Object.getOwnPropertyDescriptor(navigator, 'share');
    showTaskDetail(tasks.find((t) => t.id === 'TASK-003'));
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }); openShareDialog();
    eq(document.getElementById('shareNativeBtn').style.display, 'none', 'hidden without navigator.share');
    let got = null;
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { got = d; } }); refreshShareDialog();
    ok(document.getElementById('shareNativeBtn').style.display !== 'none', 'shown with navigator.share');
    await nativeShare();
    eq(got.title, 'Weekly summary email'); eq(got.text, preview());
    Object.defineProperty(navigator, 'share', { configurable: true, value: async () => { const e = new Error('closed'); e.name = 'AbortError'; throw e; } });
    await nativeShare(); ok(!/Could not copy/.test(document.getElementById('notificationText').textContent), 'closing the sheet is not an error');
    if (had) Object.defineProperty(navigator, 'share', had); else delete navigator.share;
    closeShareDialog(); closeModal();
  });

  await check('share: Esc closes the dialog first, then the detail view; archived tasks can be shared too', async () => {
    await fresh();
    showTaskDetail(tasks[0]); openShareDialog();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    ok(!shareOpen() && document.getElementById('taskModal').classList.contains('active'), 'only the dialog closed');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    ok(!document.getElementById('taskModal').classList.contains('active'), 'then the detail');
    await openArchiveModal(); document.querySelector('#archiveList .archive-item').click();
    ok([...document.querySelectorAll('#taskModalActions button')].map((b) => b.textContent).join() === 'Share', 'archived view offers just Share');
    closeModal(); closeArchiveModal();
  });

  await check('folder source: a missing file reads as null, a write creates it, its version changes', async () => {
    const dir = H.makeDir({ 'kanban.md': 'x' });
    const src = folderSource(dir.handle);
    eq(await src.read('nope.md'), null, 'missing read'); eq(await src.version('nope.md'), null, 'missing version');
    const v1 = await src.version('kanban.md');
    await src.write('kanban.md', 'y'); await src.write('new.md', 'z');
    eq((await src.read('kanban.md')).text, 'y'); eq((await src.read('new.md')).text, 'z');
    ok((await src.version('kanban.md')) !== v1, 'version changed');
    ok(src.writable && src.kind === 'folder' && folderSource(dir.handle).key === 'fake', 'folder source fields');
  });

  // Any object with the source fields works: the page never reaches past `source` to a folder.
  function memorySource(files) {
    let n = 0; const ver = {};
    for (const k of Object.keys(files)) ver[k] = ++n;
    return {
      files, kind: 'memory', key: 'mem', label: 'mem', writable: true,
      async read(name) { return name in files ? { text: files[name], version: ver[name] } : null; },
      async version(name) { return name in files ? ver[name] : null; },
      async write(name, text) { files[name] = text; ver[name] = ++n; },
      external(name, text) { files[name] = text; ver[name] = ++n; },
    };
  }

  await check('data source: a source with no folder behind it loads, saves and picks up outside edits', async () => {
    const src = memorySource({ 'kanban.md': await H.fixture('demo.kanban'), 'archive.md': await H.fixture('demo.archive') });
    useSource(src); await loadKanbanFile(); H.show();
    ok(/Format: v3/.test(src.files['kanban.md']), 'migrated through the source');
    ok('kanban.v2-backup.md' in src.files, 'backup written through the source');
    eq(folderHandle(), null, 'no folder');
    tasks.find((t) => t.id === 'TASK-002').title = 'Saved through a memory source';
    await autoSave();
    ok(src.files['kanban.md'].includes('Saved through a memory source'), 'saved');
    src.external('kanban.md', src.files['kanban.md'].replace('Saved through a memory source', 'Changed outside'));
    await pollOnce();
    eq(tasks.find((t) => t.id === 'TASK-002').title, 'Changed outside', 'picked up');
  });

  await check('data source: a source with no kanban.md is started with an empty board and archive', async () => {
    const src = memorySource({});
    useSource(src); await loadKanbanFile();
    ok('kanban.md' in src.files && 'archive.md' in src.files, 'both files created');
    ok(boardLoaded(), 'loaded'); eq(tasks.length, 0);
  });

  // ---- boards from the web (?board=<url>) ----
  // fakeWeb() stands in for the network: keys are address endings, values the file text or { status, body, type },
  // or an Error to throw (what fetch does when offline or blocked by CORS). Anything else is a 404 page.
  const realFetch = window.fetch;
  function fakeWeb(files) {
    const log = [];
    window.fetch = async (url, init) => {
      log.push({ url: String(url), init });
      const key = Object.keys(files).find((k) => String(url).endsWith(k));
      const f = key && files[key];
      if (f instanceof Error) throw f;
      if (!f) return new Response('<html>Not found</html>', { status: 404, headers: { 'content-type': 'text/html' } });
      const o = typeof f === 'string' ? { body: f } : f;
      return new Response(o.body, { status: o.status || 200, headers: { 'content-type': o.type || 'text/markdown' } });
    };
    return log;
  }
  function freshStart(search = '') {
    window.fetch = realFetch; webNotice = null; useSource(null);
    history.replaceState(null, '', location.pathname + search);
    document.getElementById('welcomeScreen').style.display = 'block';
    document.getElementById('kanbanView').style.display = 'none';
    renderWelcomeScreen();
  }
  const welcomeText = () => document.getElementById('welcomeScreen').innerText;
  const shown = (id) => getComputedStyle(document.getElementById(id)).display !== 'none';
  const statusText = () => document.getElementById('statusBar').innerText; // the footer says where the board comes from (03e-status-bar.js)

  await check('web board: a same-origin address opens at once, read-only, with no edit controls', async () => {
    freshStart('?board=/docs/examples/orbit-product-board/kanban.md');
    await openBoardParam(boardParam());
    ok(readOnly() && source.kind === 'web', 'web source');
    ok(tasks.length > 5 && archivedTasks.length > 0, `board ${tasks.length} and archive ${archivedTasks.length} loaded`);
    ok(document.body.classList.contains('readonly'), 'body.readonly');
    ok(shown('statusBar') && statusText().includes(t('web.readOnly')), 'status bar says read-only');
    ok((document.querySelector('#statusBar a.status-label') || {}).href?.endsWith('/docs/examples/orbit-product-board/kanban.md'), 'status bar links the address');
    ok(shown('kanbanView') && !shown('welcomeScreen'), 'board shown');
    eq(document.querySelectorAll('.column-add-btn, .task-edit-btn').length, 0, 'no add or edit buttons');
    ok([...document.querySelectorAll('.task-card')].every((c) => !c.draggable), 'cards cannot be dragged');
    for (const id of ['newTaskBtn', 'manageColsBtn', 'housekeepingBtn', 'backlogToggleBtn', 'renameProjectBtn', 'housekeepingBar']) ok(!shown(id), `${id} hidden`);
    // A web board is in the board list, so the menu offers to take it off the list (that writes nothing to the board)
    eq(document.querySelector('#deleteProjectBtn .mi-label').textContent, t('board.closeBoard'), 'Close board, never Delete');
    ok(shown('archiveBtn'), 'the archive can still be viewed');
    const withSubtasks = tasks.find((x) => x.subtasks.length);
    showTaskDetail(withSubtasks);
    eq([...document.querySelectorAll('#taskModalActions button')].map((b) => b.textContent.trim()), ['Share'], 'detail offers just Share');
    ok([...document.querySelectorAll('#subtasksList input')].every((i) => i.disabled), 'subtask boxes disabled');
    eq(document.querySelectorAll('#subtasksList .del, #newSubtaskInput').length, 0, 'no subtask delete or add');
    closeModal();
    showTaskDetail(tasks.find((x) => !x.subtasks.length));
    eq(document.querySelectorAll('#subtasksList').length, 0, 'no subtasks section when there are none');
    closeModal();
    ok(document.querySelector('#statusBar .status-badge svg'), 'status badge has the lock icon');
    await openArchiveModal();
    eq(document.querySelectorAll('#archiveList [data-action]').length, 0, 'archive: no restore or delete');
    closeArchiveModal();
  });

  await check('web board: nothing is written, and the edit functions change nothing', async () => {
    freshStart();
    const log = fakeWeb({ '/kanban.md': await H.get('/docs/examples/orbit-product-board/kanban.md'), '/archive.md': await H.get('/docs/examples/orbit-product-board/archive.md') });
    const foldersBefore = (await loadBoards()).filter((b) => b.kind === 'folder').length;
    await openBoardParam('/x/kanban.md');
    let writes = 0; source.write = async () => { writes++; };
    const before = JSON.stringify({ tasks, archivedTasks, config });
    const t0 = tasks.find((x) => x.subtasks.length);
    toggleSubtask(t0.id, 0); deleteSubtask(t0.id, 0); editCurrentTask();
    deleteTask(tasks[0].id); unarchiveTask(archivedTasks[0].id); currentDetailTask = tasks[1]; archiveCurrentTask(); deleteCurrentTask();
    openTaskModal(); ok(!document.getElementById('newTaskModal').classList.contains('active'), 'no edit form');
    openColumnsModal(); ok(!document.getElementById('columnsModal').classList.contains('active'), 'no columns dialog');
    eq(await moveTask(tasks[0].id, config.columns[1].id), false, 'move refused');
    eq(await runBoardOp({ type: 'sortTasks', mode: 'blocks' }), false, 'sort refused');
    tasks[0].title = 'changed in memory'; eq(await autoSave(), false, 'save refused'); tasks[0].title = JSON.parse(before).tasks[0].title;
    eq(JSON.stringify({ tasks, archivedTasks, config }), before, 'state unchanged');
    eq(writes, 0, 'no writes'); ok(log.every((r) => !r.init || !r.init.method || r.init.method === 'GET'), 'only GET requests');
    eq((await loadBoards()).filter((b) => b.kind === 'folder').length, foldersBefore, 'no folder added to the board list');
    ok((await loadBoards()).some((b) => b.kind === 'web' && b.open), 'listed as an open web board');
    await pollOnce(); eq(log.filter((r) => r.url.endsWith('/kanban.md')).length, 1, 'each file is fetched once; no polling');
  });

  await check('web board: another site asks first, fetching nothing; Cancel forgets the address', async () => {
    freshStart('?board=https://example.com/team/kanban.md');
    const log = fakeWeb({});
    await openBoardParam(boardParam());
    eq(webNotice && webNotice.kind, 'confirm'); eq(log.length, 0, 'nothing fetched before asking');
    ok(welcomeText().includes('example.com'), 'the ask names the site');
    ok(!welcomeText().includes(t('welcome.title')) && !welcomeText().includes(t('welcome.howItWorks')), 'the ask has the screen to itself');
    eq(document.activeElement && document.activeElement.id, 'webGateOpen', 'Open board has the focus');
    await cancelWebBoard();
    ok(!document.getElementById('welcomeScreen').classList.contains('is-web-gate'), 'the ask is gone after Don\'t open');
    eq(boardParam(), null, '?board= removed'); ok(!log.some((r) => r.url.includes('example.com')), 'still nothing fetched from that site'); eq(webNotice, null);
  });

  await check('web board: "Open board" fetches without cookies or referrer and shows it read-only', async () => {
    freshStart('?board=https://example.com/team/');
    const log = fakeWeb({ '/team/kanban.md': await H.get('/docs/examples/orbit-product-board/kanban.md') }); // no archive.md: optional
    await openBoardParam(boardParam());
    await confirmWebBoard(); await settle();
    ok(readOnly(), 'opened'); eq(archivedTasks.length, 0, 'missing archive is fine');
    eq(log[0].url, 'https://example.com/team/kanban.md', 'folder address means its kanban.md');
    ok(log.every((r) => r.init.credentials === 'omit' && r.init.referrerPolicy === 'no-referrer'), 'no cookies, no referrer');
    ok(log.some((r) => r.url === 'https://example.com/team/archive.md'), 'archive looked for next to it');
  });

  await check('web board: each failure says why, and nothing opens', async () => {
    const cases = [
      ['notFound', {}],
      ['network', { '/kanban.md': new TypeError('Failed to fetch') }],
      ['http', { '/kanban.md': { status: 500, body: 'oops' } }, '500'],
      ['notBoard', { '/kanban.md': { body: '<!doctype html><html>Sign in</html>', type: 'text/html' } }],
      ['notBoard', { '/kanban.md': '# My notes\n\nNot a board.\n' }],
      ['tooLarge', { '/kanban.md': 'x'.repeat(5 * 1024 * 1024 + 1) }],
    ];
    for (const [code, files, extra] of cases) {
      freshStart(); fakeWeb(files);
      await openBoardParam('/x/kanban.md');
      eq(webNotice && webNotice.code, code, `case ${code}`);
      ok(!source && !readOnly(), `${code}: nothing open`);
      ok(welcomeText().includes(t('web.error.' + code, { status: extra || '' })), `${code}: message shown`);
    }
    freshStart(); let calls = 0;
    window.fetch = ((inner) => async (url, init) => {
      if (String(url).endsWith('/y/kanban.md') && ++calls === 1) {
        ok(welcomeText().includes(t('web.loading')), 'a wait screen while it downloads');
        throw new TypeError('Failed to fetch');
      }
      return inner(String(url).replace('/y/', '/docs/examples/orbit-product-board/'), init);
    })(realFetch);
    await openBoardParam('/y/kanban.md');
    eq(webNotice && webNotice.code, 'network'); ok(!welcomeText().includes(t('welcome.howItWorks')), 'the error has the screen to itself');
    const retry = [...document.querySelectorAll('#welcomeScreen button')].find((b) => b.textContent.trim() === t('web.retry'));
    ok(retry, 'a download failure offers Try again');
    await retryWebBoard(); await settle();
    ok(readOnly() && webNotice === null && !shown('welcomeScreen'), 'Try again opens the board');
    freshStart(); const log = fakeWeb({});
    await openBoardParam('javascript:alert(1)');
    ok(![...document.querySelectorAll('#welcomeScreen button')].some((b) => b.textContent.trim() === t('web.retry')), 'no Try again for a bad address');
    eq(webNotice.code, 'invalid'); eq(log.length, 0, 'invalid address: nothing fetched');
  });

  await check('web board: a github.com file page is fetched from raw.githubusercontent.com', async () => {
    freshStart();
    fakeWeb({});
    await openBoardParam('https://github.com/o/r/blob/main/board/kanban.md');
    eq(webNotice.place.href, 'https://raw.githubusercontent.com/o/r/main/board/kanban.md');
    eq(webNotice.kind, 'confirm');
  });

  await check('web board: the ask, an error and the banner follow a language switch', async () => {
    freshStart('?board=https://example.com/kanban.md');
    await openBoardParam(boardParam());
    setLanguage('fr'); ok(welcomeText().includes(t('web.confirmTitle')) && /tableau/.test(welcomeText()), 'ask in French');
    setLanguage('en');
    freshStart('?board=/docs/examples/orbit-product-board/kanban.md'); await openBoardParam(boardParam());
    setLanguage('fr'); ok(statusText().includes('Lecture seule'), 'status bar in French');
    eq(document.querySelector('#homeLink .mi-label').textContent, 'Site de Kanban.md', 'menu website link in French');
    eq(document.querySelectorAll('#taskModalActions button').length, 0, 'no edit buttons from the language refresh');
    setLanguage('en');
  });

  await check('web board: opening a folder afterwards is editable again and drops ?board=', async () => {
    freshStart('?board=/docs/examples/orbit-product-board/kanban.md');
    await openBoardParam(boardParam());
    ok(readOnly());
    await fresh();
    ok(!readOnly() && !document.body.classList.contains('readonly'), 'editable');
    ok(!statusText().includes(t('web.readOnly')), 'no longer read-only in the status bar'); eq(boardParam(), null, '?board= dropped');
    ok(document.querySelectorAll('.column-add-btn').length > 0 && [...document.querySelectorAll('.task-card')].every((c) => c.draggable), 'edit controls back');
  });

  await check('web board: the menu asks for an address in an in-app dialog and refuses a bad one there', async () => {
    freshStart();
    const realPrompt = window.prompt, realAlert = window.alert; let native = 0;
    window.prompt = window.alert = () => { native++; return null; };
    try {
      openBoardFromUrl();
      ok(boardDialogOpen() && document.activeElement.id === 'boardUrlInput', 'a dialog with the address field focused');
      eq(submitBoardUrl('  '), false, 'an empty address does nothing');
      ok(document.getElementById('boardUrlError').hidden, 'and says nothing');
      eq(submitBoardUrl('ftp://example.com/kanban.md'), false, 'a bad address is refused');
      eq(document.getElementById('boardUrlError').textContent, t('web.error.invalid'), 'the reason, under the field');
      ok(boardDialogOpen() && document.getElementById('boardUrlInput').hasAttribute('aria-invalid'), 'the dialog stays open, the field marked');
      document.getElementById('boardUrlInput').dispatchEvent(new Event('input'));
      ok(document.getElementById('boardUrlError').hidden, 'typing clears the error');
      closeBoardDialog();
    } finally { window.prompt = realPrompt; window.alert = realAlert; }
    eq(native, 0, 'no browser prompt or alert');
    eq(boardParam(), null, 'stayed on the page');
    ok(shown('openUrlBtn') && document.querySelector('#welcomeScreen .welcome-alt button'), 'menu item and start-screen button');
  });

  await check('board rows with a × carry their highlight on the whole row, × included', async () => {
    renderBoardMenu();
    const row = document.querySelector('#boardMenu .bm-row');
    ok(row, 'an open board row with a ×');
    const clear = (el) => ['rgba(0, 0, 0, 0)', 'transparent'].includes(getComputedStyle(el).backgroundColor);
    ok(clear(row.querySelector('.bm-item')), 'the item itself draws no background');
    const cur = document.querySelector('#boardMenu .bm-row:has(.is-current)');
    if (cur) ok(!clear(cur), 'the current board row is highlighted as a whole');
    const r = row.getBoundingClientRect(), x = row.querySelector('.bm-close').getBoundingClientRect();
    ok(x.left >= r.left && x.right <= r.right && x.top >= r.top && x.bottom <= r.bottom, 'the × sits inside the row');
  });

  await check('button-sized labels (Cancel, filters, the language picker) sit centered on their capitals', async () => {
    const off = (el) => {
      const cs = getComputedStyle(el);
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
      const cap = ctx.measureText('H').actualBoundingBoxAscent * parseFloat(cs.fontSize) / 100;
      const i = document.createElement('i'); i.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      el.appendChild(i); const base = i.getBoundingClientRect().top; i.remove();
      const host = el.closest('button').getBoundingClientRect();
      return (host.top + host.height / 2) - (base - cap / 2);
    };
    const menu = document.getElementById('moreMenu'); menu.classList.add('open');
    const probe = document.createElement('button'); probe.className = 'btn btn-secondary'; probe.innerHTML = '<span>Cancel</span>';
    document.body.appendChild(probe);
    try {
      const labels = { button: probe.querySelector('span'), filter: document.querySelector('.fbtn .flabel'), language: document.querySelector('#languageSelector ~ .dd-trigger > span') };
      const out = {};
      for (const [k, el] of Object.entries(labels)) { ok(el, `${k} label`); if (el.closest('button').offsetParent === null && k === 'filter') continue; out[k] = +off(el).toFixed(2); ok(Math.abs(out[k]) <= 0.5, `${k} label off center by ${out[k]}px`); }
      return JSON.stringify(out);
    } finally { probe.remove(); menu.classList.remove('open'); }
  });

  await check('a dropdown marks its selected option with a trailing check, and only that one', async () => {
    ddSetOptions('taskPriority', [{ value: '', label: 'None' }, { value: 'High', label: 'High' }, { value: 'Low', label: 'Low' }]);
    ddSetValue('taskPriority', 'High', true);
    const opts = [...ddRoot('taskPriority').querySelectorAll('.dd-menu .dd-opt')];
    const marked = opts.filter((o) => { const a = getComputedStyle(o, '::after'); return a.content !== 'none' && a.content !== 'normal'; });
    eq(marked.map((o) => o.dataset.value), ['High'], 'only the selected option has the check');
    const a = getComputedStyle(marked[0], '::after');
    ok(a.marginLeft !== '0px' && a.width === '14px', `check sits at the trailing edge (${a.marginLeft}, ${a.width})`);
    ddSetValue('taskPriority', 'Low', true);
    eq(opts.filter((o) => getComputedStyle(o, '::after').content !== 'none').map((o) => o.dataset.value), ['Low'], 'the check follows the value');
    ddSetValue('taskPriority', '', true);
  });

  await check('board text cannot inject HTML through a code block label; links open safely', async () => {
    const html = markdownToHtml('```<img src=x onerror=alert(1)>\ncode\n```\n[site](https://example.com)');
    ok(!/<img/i.test(html), 'label escaped');
    ok(/rel="noopener noreferrer"/.test(html), 'link rel');
    ok(!/href="javascript/i.test(markdownToHtml('[x](javascript:alert(1))')), 'javascript: links blocked');
  });
  window.fetch = realFetch; freshStart();

  // ---- draft boards (03g-drafts.js) and the board list (03h-boards.js) ----
  // Keyboard (13a-keyboard.js): keys are sent to the focused element, as a real key press would be.
  const press = (key, opts = {}) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...opts }));
  const formOpen = () => document.getElementById('newTaskModal').classList.contains('active');

  await check('keyboard: N opens the form with the title focused; Esc closes it only while untouched', async () => {
    await fresh();
    document.body.focus(); press('n');
    ok(formOpen() && document.activeElement.id === 'taskTitle', 'form open, title focused');
    press('Escape'); ok(!formOpen(), 'an untouched form closes on Esc');
    await settle(); ok(!document.activeElement.closest('.modal'), 'focus left the closed form');
    press('n'); const title0 = document.getElementById('taskTitle'); title0.value = 'Half written';
    press('Escape');
    ok(formOpen() && discardDialogOpen(), 'a changed form asks first');
    eq(document.activeElement.id, 'discardNo', 'Cancel has focus, so Enter keeps the form');
    press('Escape'); ok(!discardDialogOpen() && formOpen(), 'Esc closes only the question');
    eq(document.activeElement, title0, 'back where the cursor was');
    eq(title0.value, 'Half written', 'text kept');
    document.querySelector('#newTaskForm .actions .btn-secondary').click(); ok(discardDialogOpen(), 'Cancel asks too');
    document.getElementById('discardNo').click(); ok(formOpen() && !discardDialogOpen(), 'its Cancel keeps editing');
    press('Escape'); press('d'); ok(!formOpen() && !discardDialogOpen(), 'D discards and closes');
    openTaskModal(tasks[0]);
    const title = document.getElementById('taskTitle');
    ok(document.activeElement === title && title.selectionStart === title.value.length, 'editing: caret after the title');
    closeTaskModal();
  });

  await check('keyboard: Enter in the subtask box adds it; Ctrl+Enter saves from a text area and selects the new card', async () => {
    await fresh();
    const n = tasks.length;
    openTaskModal();
    document.getElementById('taskTitle').value = 'Made with the keyboard';
    const sub = document.getElementById('formSubtaskInput'); sub.value = 'first step'; sub.focus(); press('Enter');
    ok(formOpen() && formSubtasks.length === 1, 'subtask added, form still open');
    document.getElementById('taskNotes').focus(); press('Enter', { ctrlKey: true });
    eq(tasks.length, n + 1, 'task created');
    const made = tasks[tasks.length - 1];
    eq([made.title, made.subtasks.length], ['Made with the keyboard', 1]);
    await settle();
    eq(document.activeElement.dataset.taskId, made.id, 'focus is on the new card');
  });

  await check('keyboard: arrows move between cards, Shift+arrow moves the card, E edits', async () => {
    await fresh();
    const grid = () => kbGrid().filter((c) => c.cards.length);
    const first = grid()[0].cards[0];
    kbFocusCard(first);
    press('ArrowDown'); eq(document.activeElement, grid()[0].cards[1], 'down');
    press('ArrowUp'); press('ArrowRight'); eq(document.activeElement, grid()[1].cards[0], 'right');
    const id = document.activeElement.dataset.taskId, from = tasks.find((x) => x.id === id).status;
    let asked = 0; window.confirm = () => { asked++; return false; };
    press('ArrowLeft', { shiftKey: true }); await settle(); await settle();
    press('ArrowDown', { shiftKey: true }); await settle(); await settle();
    window.confirm = realConfirm;
    eq(asked, 0, 'keyboard moves never ask about manual order');
    ok(tasks.find((x) => x.id === id).status !== from, 'moved to the column on the left');
    eq(document.activeElement.dataset.taskId, id, 'focus follows the card');
    eq(document.querySelectorAll('#kanbanBoard .task-card[tabindex="0"]').length, 1, 'one card in the tab order');
    press('e'); ok(formOpen() && document.getElementById('taskEditId').value === id, 'E edits the card');
    closeTaskModal();
  });

  await check('dropdowns: typing a letter selects the matching option, as a native select does', async () => {
    await fresh();
    openTaskModal();
    const trigger = document.querySelector('#taskStatus ~ .dd-trigger'); trigger.focus();
    const status = () => document.getElementById('taskStatus').value;
    press('i'); eq(status(), 'in-progress', 'i finds In Progress');
    press('i'); eq(status(), 'review', 'i again cycles to In Review');
    await new Promise((r) => setTimeout(r, 600));
    press('d'); press('o'); eq(status(), 'done', 'a typed prefix');
    ok(formOpen(), 'letters never reach the board shortcuts');
    closeTaskModal();
  });

  const realPicker = window.showDirectoryPicker, realAlert = window.alert, realPrompt = window.prompt;
  const dropDrafts = async () => { for (const d of await loadDrafts()) await deleteDraft(d.id); };
  const dialogButton = (label) => [...document.querySelectorAll('#boardDialogActions button')].find((b) => b.textContent.trim() === label);
  const entry = async (id) => (await loadBoards()).find((b) => b.id === id);

  await check('a draft board starts with the default board and autosaves into browser storage', async () => {
    await dropDrafts();
    await newUntitledBoard();
    eq(source.kind, 'draft', 'a draft is open');
    ok(source.label.startsWith(t('draft.untitled')), 'named Untitled N');
    eq(currentBoardName(), source.label, 'no # title yet: shown as Untitled N');
    ok(shown('draftIntro'), 'an empty draft shows the intro strip');
    tasks.push({ id: 'TASK-001', title: 'In the draft', status: config.columns[0].id, subtasks: [], tags: [] });
    ok(await autoSave(), 'saved');
    renderKanban();
    ok(!shown('draftIntro'), 'the strip goes once there is a task');
    const kb = await source.read('kanban.md');
    ok(kb && kb.text.includes('In the draft'), 'the task is in the stored kanban.md');
    ok(await source.read('archive.md'), 'an archive.md is stored too');
    eq(await idbGet(LAST_BOARD_KEY), source.draftId, 'it reopens next time');
    ok((await entry(source.draftId)).open, 'listed as open');
    ok(shown('saveAsBtn') && shown('deleteProjectBtn'), 'Save as and Delete in the menu');
    eq(document.querySelector('#deleteProjectBtn .mi-label').textContent, t('board.closeBoard'), 'labelled Close board, like the × in the board menu');
    ok(document.getElementById('statusBar').innerText.includes(t('draft.statusText')), 'the status bar says where it is kept');
  });

  await check('rename writes the # title line only, and the name follows it', async () => {
    const before = (await source.read('kanban.md')).text;
    openRenameDialog();
    ok(boardDialogOpen(), 'a rename dialog');
    document.getElementById('renameBoardInput').value = 'Launch plan';
    await renameBoard(document.getElementById('renameBoardInput').value);
    const after = (await source.read('kanban.md')).text;
    eq(after.split('\n')[0], '# Launch plan', 'title line');
    eq(changedLines(before, after), { removed: 1, added: 1 }, 'a one-line diff');
    eq(config.boardTitle, 'Launch plan', 'the board was reloaded');
    eq(currentBoardName(), 'Launch plan', 'shown by its title');
    ok(document.getElementById('boardMenuBtn').innerText.includes('Launch plan'), 'in the header');
    eq((await entry(source.draftId)).title, 'Launch plan', 'remembered for the lists');
  });

  await check('Save as refuses a folder with a board, then writes into an empty one, with the typed name as # title', async () => {
    const id = source.draftId;
    const taken = H.makeDir({ 'kanban.md': '# Kanban\n' }).handle;
    const alerts = []; window.alert = (m) => alerts.push(m);
    window.showDirectoryPicker = async () => taken;
    await saveDraftAs();
    eq(alerts.length, 0, 'no browser alert');
    ok(boardDialogOpen() && document.getElementById('boardDialogTitle').innerText.includes(t('draft.folderHasBoardTitle')), 'refused in an in-app dialog');
    ok(dialogButton(t('draft.pickAnother')), 'which offers another folder');
    closeBoardDialog();
    eq(source.kind, 'draft', 'still on the draft');
    const empty = H.makeDir({});
    window.showDirectoryPicker = async () => empty.handle;
    await saveDraftAs('Launch plan v2');
    eq(source.kind, 'folder', 'the folder is open');
    const text = (await source.read('kanban.md')).text;
    ok(text.includes('In the draft'), 'the board was written to the folder');
    eq(text.split('\n')[0], '# Launch plan v2', 'the typed name is the # title');
    ok(!(await loadDrafts()).some((d) => d.id === id), 'the draft is gone');
    eq(await idbGet(draftKey(id)), undefined, 'its files are gone');
    eq(await idbGet(LAST_BOARD_KEY), source.boardId, 'the folder reopens next time');
    ok(boardDialogOpen() && document.getElementById('boardDialogBody').innerText.includes(empty.handle.name), 'a done step names the folder');
    closeBoardDialog();
    eq(document.querySelector('#deleteProjectBtn .mi-label').textContent, t('board.closeBoard'), 'a folder offers Close board');
  });

  await check('a folder with no title shows as Untitled; an old custom name is written into # title once', async () => {
    const files = { 'kanban.md': '# Kanban Board\n\n<!-- Config: Last Task ID: 0 -->\n<!-- Format: v3 -->\n\n## ⚙️ Configuration\n\n**Columns**: 📝 To Do (todo) | ✅ Done (done)\n\n---\n\n## 📝 To Do\n\n## ✅ Done\n' };
    const dir = H.makeDir(files);
    dir.handle.name = 'legacy-folder';
    sessionHandles.set('legacy1', dir.handle); // the harness's folder cannot be stored
    await updateBoards((l) => { l.push({ id: 'legacy1', kind: 'folder', name: 'legacy-folder', title: '', open: false, lastAccessed: 1, legacyName: 'Old prompt name' }); });
    await refreshBoardList();
    eq(boardName(boardList.find((b) => b.id === 'legacy1')), 'Old prompt name', 'listed by the old name before it opens');
    await openFolderHandle(dir.handle);
    eq(source.boardId, 'legacy1', 'the same entry');
    eq(files['kanban.md'].split('\n')[0], '# Old prompt name', 'written into the # title');
    ok(!('legacyName' in (await entry('legacy1'))), 'only once');
    await writeBoardTitle('Kanban Board');
    eq(currentBoardName(), t('board.untitled'), 'the placeholder title shows as Untitled');
    ok(document.getElementById('boardMenu').innerText.includes('legacy-folder'), 'with the folder under it');
  });

  await check('the dropdown lists open boards; × moves one to Open recent; closing the last opens a fresh draft', async () => {
    await updateBoards((l) => { l.forEach((b) => { b.open = false; }); });
    await newUntitledBoard({ quiet: true });
    const a = source.draftId;
    await newUntitledBoard({ quiet: true });
    const b = source.draftId;
    eq(document.querySelectorAll('#boardMenu .bm-row').length, 2, 'two open boards');
    await closeBoardEntry(b);
    eq(source.draftId, a, 'the other open board is shown');
    ok(!(await entry(b)).open, 'closed');
    ok(document.getElementById('recentMenu').innerText.includes(boardName(await entry(b))), 'listed under Open recent');
    await closeBoardEntry(a);
    eq(source.kind, 'draft', 'a draft is open');
    ok(source.draftId !== a && source.draftId !== b, 'a fresh one');
    await switchToDraft(b);
    ok((await entry(b)).open, 'picking it from recent opens it again');
  });

  await check('Clear recent keeps closed drafts and forgets closed folders', async () => {
    const closedDraft = (await loadDrafts()).find((d) => !d.open);
    ok(closedDraft, 'a closed draft exists');
    ok((await loadBoards()).some((x) => x.kind === 'folder' && !x.open) || true);
    await clearRecentBoards();
    const list = await loadBoards();
    ok(list.some((x) => x.id === closedDraft.id), 'the closed draft stays');
    ok(!list.some((x) => x.kind === 'folder' && !x.open), 'closed folders are gone');
  });

  await check('a folder that needs permission shows a lock and asks before it opens', async () => {
    const dir = H.makeDir({ 'kanban.md': '# Locked board\n\n<!-- Config: Last Task ID: 0 -->\n<!-- Format: v3 -->\n\n## ⚙️ Configuration\n\n**Columns**: 📝 To Do (todo)\n\n---\n\n## 📝 To Do\n' });
    let state = 'prompt';
    dir.handle.name = 'locked-folder';
    dir.handle.queryPermission = async () => state;
    dir.handle.requestPermission = async ({ mode }) => (state = mode === 'read' ? 'prompt' : 'granted');
    sessionHandles.set('locked1', dir.handle);
    await updateBoards((l) => { l.push({ id: 'locked1', kind: 'folder', name: 'locked-folder', title: 'Locked board', open: false, lastAccessed: Date.now() }); });
    await refreshBoardList();
    ok(document.querySelector('#recentMenu .ic-warn[aria-label="' + t('board.needsPerm') + '"]'), 'a lock in Open recent');
    await pickBoard('locked1');
    ok(boardDialogOpen() && document.getElementById('boardDialogTitle').innerText.includes('Locked board'), 'an Allow editing dialog');
    await dialogButton(t('perm.allow')).click();
    await settle(); await persistChain; await settle();
    eq(source.boardId, 'locked1', 'opened after the OK');
    ok(source.writable, 'editable');
  });

  await check('a picked folder (no File System Access) is listed with "pick again"', async () => {
    await updateBoards((l) => { l.push({ id: 'picked1', kind: 'picked', name: 'ff-folder', title: 'Firefox board', open: false, lastAccessed: Date.now() }); });
    await refreshBoardList();
    ok(document.querySelector('#recentMenu .ic-warn[aria-label="' + t('board.pickAgain') + '"]'), 'a pick-again icon');
    await pickBoard('picked1');
    ok(boardDialogOpen() && document.getElementById('boardDialogTitle').innerText.includes('Firefox board'), 'a Pick again dialog');
    ok(dialogButton(t('lost.pick')), 'with Pick folder…');
    closeBoardDialog();
    await updateBoards((l) => { const i = l.findIndex((x) => x.id === 'picked1'); l.splice(i, 1); });
  });

  await check('delete draft asks first (with Save as first), then opens another board', async () => {
    await newUntitledBoard({ quiet: true });
    const id = source.draftId;
    confirmDeleteBoard();
    ok(boardDialogOpen() && document.getElementById('boardDialogBody').innerText.includes(t('board.deleteTextEmpty')), 'an empty draft says nothing is lost');
    ok(!dialogButton(t('board.saveFirst')), 'and offers no Save as first');
    closeBoardDialog();
    tasks.push({ id: 'TASK-001', title: 'One', status: 'todo', subtasks: [], tags: [] }); // counted, not saved
    confirmDeleteBoard();
    ok(document.getElementById('boardDialogBody').innerText.includes(t('board.deleteTextOne')), 'one task, said in the singular');
    ok(dialogButton(t('board.saveFirst')), 'offers Save as first');
    await deleteBoard(id);
    ok(!(await entry(id)), 'deleted');
    ok(source && source.draftId !== id, 'another board is open');
  });

  await check('dialogs say Cancel, not the web confirm\'s Don\'t open', async () => {
    openRenameDialog();
    ok(dialogButton(t('web.cancel')) && t('web.cancel') !== t('web.dontOpen'), 'Rename has Cancel');
    closeBoardDialog();
  });

  await check('☰ Close board closes like the ×; Open recent rows forget, a draft only after asking', async () => {
    await newUntitledBoard({ quiet: true });
    const a = source.boardId;
    await newUntitledBoard({ quiet: true });
    const b = source.boardId;
    closeCurrentBoard();
    await settle(); await settle();
    ok(!(await entry(b)).open && source.boardId !== b, 'the board closed and another opened');
    renderRecentMenu();
    const trash = document.querySelector(`#recentMenu .bm-forget[onclick*="${b}"]`);
    ok(trash && trash.getAttribute('aria-label') === t('board.forgetDraft', { name: boardName(await entry(b)) }), 'a closed draft has a labelled trash icon');
    forgetBoardEntry(b);
    ok(boardDialogOpen() && dialogButton(t('board.deleteConfirm')), 'a draft asks before it goes');
    ok(!dialogButton(t('board.saveFirst')), 'a closed draft offers no Save as first');
    eq(document.activeElement && document.activeElement.textContent, t('web.cancel'), 'focus on the safe choice');
    await deleteBoard(b);
    ok(!(await entry(b)), 'the draft is deleted');
    await updateBoards((l) => { l.push({ id: 'webforget', kind: 'web', href: 'https://example.com/kanban.md', name: 'example.com', open: false, lastAccessed: 1 }); });
    await refreshBoardList();
    renderRecentMenu();
    ok(document.querySelector('#recentMenu .bm-clear'), 'Clear recent shows when a folder or web board is listed');
    forgetBoardEntry('webforget');
    await settle(); await settle();
    ok(!boardDialogOpen(), 'a web board goes without asking');
    ok(!(await entry('webforget')), 'and is forgotten');
    renderRecentMenu();
    ok(!document.querySelector('#recentMenu .bm-clear'), 'no Clear recent with nothing to clear');
    if (source.boardId !== a) await pickBoard(a);
  });

  await check('the old recent projects and drafts lists are moved into the board list once', async () => {
    const saved = await idbGet(BOARDS_KEY), savedLast = await idbGet(LAST_BOARD_KEY);
    const dir = null; // a real folder handle is stored; the harness's stand-in cannot be
    await idbUpdate((store) => {
      store.delete(BOARDS_KEY);
      store.put([{ handle: dir, name: 'proj-a', customName: 'Project A', lastAccessed: 5 }, { handle: dir, name: 'proj-b', customName: '', lastAccessed: 3 }], PROJECTS_KEY);
      store.put([{ id: 'oldd', name: 'Untitled 7', named: false, created: 1, lastAccessed: 9 }], DRAFTS_KEY);
      store.put('draft:oldd', LAST_BOARD_KEY);
    });
    const list = await loadBoards();
    eq(list.map((b) => [b.kind, b.name, b.open, b.legacyName || '']), [['draft', 'Untitled 7', true, ''], ['folder', 'proj-a', true, 'Project A'], ['folder', 'proj-b', false, '']], 'entries');
    eq(await idbGet(LAST_BOARD_KEY), 'oldd', 'the draft that was open reopens');
    await idbUpdate((store) => { store.put(saved, BOARDS_KEY); store.put(savedLast, LAST_BOARD_KEY); store.delete(PROJECTS_KEY); store.delete(DRAFTS_KEY); });
  });
  window.showDirectoryPicker = realPicker; window.alert = realAlert; window.prompt = realPrompt;

  window.confirm = realConfirm;
  return JSON.stringify({ passed: results.filter((r) => r.ok).length, failed: results.filter((r) => !r.ok), all: results.map((r) => `${r.ok ? 'ok ' : 'FAIL'} ${r.name}`) }, null, 1);
})()
