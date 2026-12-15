        // Run one explicit op on the files (archive a task, switch the backlog file, …), after any pending
        // edits are saved. A board from the web is never changed. Resolves true when the files were written.
        async function runBoardOp(op, message) {
            if (readOnly()) return false;
            await autoSave();
            const result = await commit([op], { explicit: true });
            if (result.ok && message) showNotification(t(message), 'success');
            return result.ok;
        }
