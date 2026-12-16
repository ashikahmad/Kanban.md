// Headings in task notes. A task is "### TASK-N | Title", so notes take #### and ##### for their own outline.
// The file must keep every heading level in notes exactly (and never split a task on one); the page draws
// only #### and ##### as headings (src/scripts/05-markdown.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { applyOp } from '../core/ops.js';
import { migrateBoardText } from '../core/migrate.js';
import { parseBoard, generateBoard, createDefaultBoardContent } from '../core/board.js';
import { BoardError } from '../core/text.js';

const NOTES = [
    'Kick-off on Monday.',
    '',
    '# One', '## Two', '### Three', '#### Four', '##### Five', '###### Six',
    '',
    '**Legacy label**:',
    '- item',
].join('\n');

const blank = (id, title, notes) => ({ id, title, status: 'todo', priority: '', category: '', assignees: [], tags: [], blockedBy: [],
    created: '', started: '', due: '', completed: '', description: 'Desc', subtasks: [], notes });

test('notes keep every heading level through save and reload, and no task is split', () => {
    const b = parseBoard(createDefaultBoardContent());
    b.tasks.push(blank('TASK-001', 'First', NOTES), blank('TASK-002', 'Second', 'after'));
    const once = generateBoard(b);
    const back = parseBoard(once);
    assert.deepEqual(back.tasks.map((t) => t.id), ['TASK-001', 'TASK-002']);
    assert.equal(back.tasks[0].notes, NOTES);
    assert.equal(back.tasks[0].description, 'Desc');
    assert.equal(back.tasks[1].notes, 'after');
    assert.equal(generateBoard(back), once, 'a second save writes the same text');
});

test('a line shaped like a task header in notes is the one thing that splits a task, so the tools refuse it', () => {
    const b = parseBoard(createDefaultBoardContent());
    b.tasks.push(blank('TASK-001', 'First', 'before\n### TASK-9 | sneaky\nafter'));
    assert.deepEqual(parseBoard(generateBoard(b)).tasks.map((t) => t.id), ['TASK-001', 'TASK-009']);

    const ws = { board: migrateBoardText(createDefaultBoardContent()).text };
    const created = applyOp(ws, { type: 'createTask', task: { title: 'x' } }, { today: () => '2026-01-01' });
    const id = parseBoard(created.board).tasks[0].id;
    assert.throws(() => applyOp({ board: created.board }, { type: 'appendNote', id, text: '### TASK-9 | sneaky' }, { today: () => '2026-01-01' }),
        (e) => e instanceof BoardError && e.code === 'invalid_notes');
    const ok = applyOp({ board: created.board }, { type: 'appendNote', id, text: '#### Result\nDone.\n\n##### Tests\n- passed' }, { today: () => '2026-01-01' });
    assert.equal(parseBoard(ok.board).tasks[0].notes, '#### Result\nDone.\n\n##### Tests\n- passed');
});

// The page's renderer, loaded as the page loads it (a plain script). autolinkTaskIds lives in another part.
const page = vm.createContext({ autolinkTaskIds: (h) => h });
vm.runInContext(readFileSync(new URL('../src/scripts/05-markdown.js', import.meta.url), 'utf8'), page);
const md = (s) => page.markdownToHtml(s);

test('#### and ##### render as headings, closing an open list first', () => {
    assert.match(md('#### Decisions'), /<h4 class="md-h4">Decisions<\/h4>/);
    assert.match(md('##### Open questions'), /<h5 class="md-h5">Open questions<\/h5>/);
    assert.match(md('  #### Indented  '), /<h4 class="md-h4">Indented<\/h4>/);
    assert.match(md('#### Closed ##'), /<h4 class="md-h4">Closed<\/h4>/, 'closing #s dropped');
    assert.match(md('#### **Bold** and `code`'), /<h4 class="md-h4"><strong>Bold<\/strong> and <code[^>]*>code<\/code><\/h4>/);
    assert.match(md('- a\n#### After'), /<\/ul>\n<h4 class="md-h4">After<\/h4>/);
});

test('#, ##, ### and ###### stay plain text, and the heading text is escaped', () => {
    for (const h of ['#', '##', '###', '######']) {
        const html = md(`${h} Title`);
        assert.ok(!/<h\d/.test(html), `${h} is not a heading: ${html}`);
        assert.ok(html.includes(`${h} Title`), `${h} kept as typed`);
    }
    assert.ok(!/<h4/.test(md('####NoSpace')), 'a heading needs a space after the #s');
    assert.ok(!/<img/.test(md('#### <img src=x onerror=alert(1)>')), 'escaped');
});

test('bold labels with a colon still render as before', () => {
    assert.match(md('**Result**:'), /<strong style="[^"]*display: block[^"]*">Result:<\/strong>/);
});
