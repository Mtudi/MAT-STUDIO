import './style.css';
import { t } from './core/i18n.js';
import { migrateLegacyOnce, loadData, saveNote, deleteNote, saveTask, deleteTask, savePreferences, saveHabit, saveGoal, exportAll, importAll } from './data/db.js';
import { render, safeText } from './ui/render.js';
const uid = () => crypto.randomUUID();
let data;
let view = 'dashboard';
let query = '';
const $ = (s) => document.querySelector(s);
const toast = (message) => { const el = $('#toast'); el.textContent = message; el.classList.add('show'); window.setTimeout(() => el.classList.remove('show'), 2400); };
function refresh() { render(data, view, query); const desktop = $('#navigation'); const mobile = $('#navigation-mobile'); mobile.innerHTML = desktop.innerHTML; }
function applyTheme(theme) { document.documentElement.dataset.theme = theme; }
async function persistPreferences() { await savePreferences(data.preferences); applyTheme(data.preferences.theme); refresh(); }
function block(type = 'paragraph') { return { id: uid(), type, text: '', checked: false }; }
function openEditor(kind, item) {
    const isNote = kind === 'note';
    const existing = item;
    const title = isNote ? existing?.title || '' : existing?.title || '';
    const overlay = $('#overlay');
    const sheet = $('#sheet');
    sheet.innerHTML = isNote ? `<div class="sheet-head"><div><span class="eyebrow">KNOWLEDGE SPACE</span><h2>${existing ? 'Edit note' : 'Create note'}</h2></div><button class="icon-button" data-action="close-sheet">×</button></div><label class="field-label">${t(data.preferences.lang, 'title')}<input id="editor-title" class="field" maxlength="180" value="${safeText(title)}"></label><div id="blocks" class="blocks-editor"></div><div class="block-tools"><span>${t(data.preferences.lang, 'newBlock')}</span>${['paragraph', 'heading', 'bullet', 'todo', 'quote', 'code'].map(type => `<button class="choice" data-action="add-block" data-type="${type}">${t(data.preferences.lang, type)}</button>`).join('')}</div><label class="field-label">${t(data.preferences.lang, 'category')}<input id="editor-category" class="field" maxlength="50" value="${safeText(isNote ? existing?.category || '' : '')}"></label><label class="field-label">${t(data.preferences.lang, 'tags')}<input id="editor-tags" class="field" value="${safeText(isNote ? existing?.tags.join(', ') || '' : '')}"></label><div class="sheet-actions"><button class="danger" data-action="delete-current" ${existing ? '' : 'hidden'}>${t(data.preferences.lang, 'delete')}</button><span></span><button class="secondary" data-action="close-sheet">${t(data.preferences.lang, 'cancel')}</button><button class="primary" data-action="save-${kind}">${t(data.preferences.lang, 'save')}</button></div>` :
        `<div class="sheet-head"><div><span class="eyebrow">GET IT DONE</span><h2>${existing ? 'Edit task' : 'Create task'}</h2></div><button class="icon-button" data-action="close-sheet">×</button></div><label class="field-label">${t(data.preferences.lang, 'title')}<input id="editor-title" class="field" maxlength="240" value="${safeText(title)}"></label><label class="field-label">Description<textarea id="editor-description" class="field" rows="4">${safeText(existing?.description || '')}</textarea></label><div class="field-grid"><label class="field-label">${t(data.preferences.lang, 'priority')}<select id="editor-priority" class="field"><option value="0">${t(data.preferences.lang, 'normal')}</option><option value="1" ${existing?.priority === 1 ? 'selected' : ''}>${t(data.preferences.lang, 'medium')}</option><option value="2" ${existing?.priority === 2 ? 'selected' : ''}>${t(data.preferences.lang, 'high')}</option></select></label><label class="field-label">${t(data.preferences.lang, 'due')}<input id="editor-due" class="field" type="date" value="${safeText(existing?.dueDate || '')}"></label></div><div class="sheet-actions"><button class="danger" data-action="delete-current" ${existing ? '' : 'hidden'}>${t(data.preferences.lang, 'delete')}</button><span></span><button class="secondary" data-action="close-sheet">${t(data.preferences.lang, 'cancel')}</button><button class="primary" data-action="save-task">${t(data.preferences.lang, 'save')}</button></div>`;
    overlay.classList.add('open');
    overlay.dataset.kind = kind;
    overlay.dataset.id = existing?.id || '';
    if (isNote) drawBlocks(existing?.blocks || [block()]);
}
function drawBlocks(blocks) { const host = $('#blocks'); host.innerHTML = blocks.map(b => `<div class="block-row" data-block="${safeText(b.id)}"><span class="block-type">${safeText(b.type)}</span>${b.type === 'todo' ? `<input type="checkbox" data-block-check="${safeText(b.id)}" ${b.checked ? 'checked' : ''}>` : ''}<textarea data-block-text="${safeText(b.id)}" class="block-input ${b.type}" rows="${b.type === 'code' ? 4 : 2}" placeholder="${t(data.preferences.lang, b.type)}">${safeText(b.text)}</textarea><button class="icon-button block-remove" data-action="remove-block" data-id="${safeText(b.id)}">×</button></div>`).join(''); }
function readBlocks() { return [...document.querySelectorAll('[data-block]')].map(row => { const id = row.dataset.block; const type = row.querySelector('.block-type').textContent; const input = row.querySelector('[data-block-text]'); const check = row.querySelector('[data-block-check]'); return { id, type, text: input.value, checked: check?.checked || false }; }); }
async function saveNoteFromEditor() { const id = $('#overlay').dataset.id || uid(); const old = data.notes.find(n => n.id === id); const note = { id, title: $('#editor-title').value.trim(), blocks: readBlocks(), category: $('#editor-category').value.trim(), tags: $('#editor-tags').value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 30), pinned: old?.pinned || false, createdAt: old?.createdAt || Date.now(), updatedAt: Date.now() }; if (!note.title && !note.blocks.some(b => b.text.trim())) { toast('Add a title or some content first.'); return; } await saveNote(note); data.notes = [...data.notes.filter(n => n.id !== id), note]; closeSheet(); refresh(); }
async function saveTaskFromEditor() { const id = $('#overlay').dataset.id || uid(); const old = data.tasks.find(x => x.id === id); const title = $('#editor-title').value.trim(); if (!title) return; const task = { id, title, description: $('#editor-description').value, priority: Number($('#editor-priority').value), dueDate: $('#editor-due').value, reminderAt: '', completed: old?.completed || false, category: old?.category || '', createdAt: old?.createdAt || Date.now(), updatedAt: Date.now() }; await saveTask(task); data.tasks = [...data.tasks.filter(x => x.id !== id), task]; closeSheet(); refresh(); }
function closeSheet() { $('#overlay').classList.remove('open'); }
async function exportBackup() { const payload = { app: 'matudi-memo-ai', version: 2, exportedAt: new Date().toISOString(), ...(await exportAll()) }; const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `matudi-memo-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url); toast(t(data.preferences.lang, 'backupDone')); }
async function importBackup(file) { try { if (file.size > 15_000_000) throw new Error('File too large'); const payload = JSON.parse(await file.text()); if (payload.app !== 'matudi-memo-ai' || ![1, 2].includes(payload.version ?? 1)) throw new Error('Unsupported backup'); await importAll(payload); data = await loadData(); refresh(); toast(t(data.preferences.lang, 'importDone')); } catch { toast(t(data.preferences.lang, 'importError')); } }
async function action(el) {
    const a = el.dataset.action || '';
    const id = el.dataset.id || '';
    if (a === 'navigate') { view = el.dataset.view; query = ''; refresh(); return; }
    if (a === 'new-note') return openEditor('note');
    if (a === 'new-task') return openEditor('task');
    if (a === 'edit-note') { const n = data.notes.find(x => x.id === id); if (n) openEditor('note', n); return; }
    if (a === 'edit-task') { const x = data.tasks.find(x => x.id === id); if (x) openEditor('task', x); return; }
    if (a === 'close-sheet') return closeSheet();
    if (a === 'add-block') { const blocks = readBlocks(); blocks.push(block(el.dataset.type)); drawBlocks(blocks); return; }
    if (a === 'remove-block') { drawBlocks(readBlocks().filter(b => b.id !== id)); return; }
    if (a === 'save-note') return saveNoteFromEditor();
    if (a === 'save-task') return saveTaskFromEditor();
    if (a === 'toggle-task') { const x = data.tasks.find(x => x.id === id); if (x) { x.completed = !x.completed; x.updatedAt = Date.now(); await saveTask(x); refresh(); } return; }
    if (a === 'delete-current') { const overlay = $('#overlay'); if (overlay.dataset.kind === 'note') { await deleteNote(overlay.dataset.id); data.notes = data.notes.filter(n => n.id !== overlay.dataset.id); } else { await deleteTask(overlay.dataset.id); data.tasks = data.tasks.filter(x => x.id !== overlay.dataset.id); } closeSheet(); refresh(); return; }
    if (a === 'theme') { data.preferences.theme = el.dataset.value; await persistPreferences(); return; }
    if (a === 'language') { data.preferences.lang = el.dataset.value; await persistPreferences(); return; }
    if (a === 'export') return exportBackup();
    if (a === 'new-habit') { const title = prompt('Habit name / اسم العادة'); if (title?.trim()) { const h = { id: uid(), title: title.trim(), streak: 0, completedDates: [], createdAt: Date.now() }; await saveHabit(h); data.habits.push(h); refresh(); } return; }
    if (a === 'habit-done') { const h = data.habits.find(x => x.id === id); if (h) { const today = new Date().toISOString().slice(0, 10); if (!h.completedDates.includes(today)) { h.completedDates.push(today); h.streak++; await saveHabit(h); refresh(); } } return; }
    if (a === 'new-goal') { const title = prompt('Goal name / اسم الهدف'); if (title?.trim()) { const target = Number(prompt('Target value / القيمة المستهدفة', '10')); if (target > 0) { const g = { id: uid(), title: title.trim(), target, current: 0, unit: '', createdAt: Date.now() }; await saveGoal(g); data.goals.push(g); refresh(); } } return; }
}
document.addEventListener('click', e => { const target = e.target.closest('[data-action]'); if (target) void action(target); if (e.target === $('#overlay')) closeSheet(); });
document.addEventListener('input', e => { const el = e.target; if (el.id === 'search-input') { query = el.value; const pos = el.selectionStart; refresh(); const input = $('#search-input'); input.focus(); input.setSelectionRange(pos, pos); } });
document.addEventListener('change', e => { const el = e.target; if (el.id === 'backup-file' && el.files?.[0]) void importBackup(el.files[0]); if (el.matches('[data-block-check]')) { /* checkbox state is read on save */ } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); view = 'search'; refresh(); $('#search-input')?.focus(); } });
async function boot() {
    $('#app').innerHTML = `<aside class="sidebar"><div class="brand"><div class="brand-mark">✳</div><div class="brand-name">MATUDI<small>MEMO AI</small></div></div><div class="nav-label">WORKSPACE</div><nav id="navigation" class="navigation" aria-label="Main navigation"></nav><div class="sidebar-bottom"><strong><i></i>LOCAL-FIRST MODE</strong>Your private workspace is stored on this device.</div></aside><main id="main"></main><nav id="navigation-mobile" aria-label="Mobile navigation"></nav><div id="overlay"><section id="sheet" role="dialog" aria-modal="true"></section></div><div id="toast" role="status" aria-live="polite"></div>`;
    data = await loadData();
    try { const migrated = await migrateLegacyOnce(); if (migrated) toast(t(data.preferences.lang, 'migrated')); data = await loadData(); }
    catch { toast('Legacy data was not changed. Please export the original backup before retrying.'); }
    refresh();
    applyTheme(data.preferences.theme);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('/sw.js').catch(error => console.warn('Service worker registration failed', error));
}
void boot();