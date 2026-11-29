const DB_NAME = 'matudi-memo-ai-v2';
const DB_VERSION = 1;
let dbPromise = null;
function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            for (const store of ['notes', 'tasks', 'habits', 'goals', 'meta'])
                if (!db.objectStoreNames.contains(store)) db.createObjectStore(store, { keyPath: 'id' });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
    return dbPromise;
}
async function all(store) { const db = await openDB(); return new Promise((resolve, reject) => { const tx = db.transaction(store, 'readonly'); const req = tx.objectStore(store).getAll(); req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); }); }
async function putMany(store, rows) { if (!rows.length) return; const db = await openDB(); return new Promise((resolve, reject) => { const tx = db.transaction(store, 'readwrite'); for (const row of rows) tx.objectStore(store).put(row); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error); }); }
async function put(store, row) { await putMany(store, [row]); }
async function remove(store, id) { const db = await openDB(); return new Promise((resolve, reject) => { const tx = db.transaction(store, 'readwrite'); tx.objectStore(store).delete(id); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
const metaGet = async (key) => (await all('meta')).find(x => x.id === key)?.value;
const metaSet = async (key, value) => put('meta', { id: key, value });
const uid = () => crypto.randomUUID();
function migrateLegacy(raw) {
    const old = JSON.parse(raw);
    if (!old || !Array.isArray(old.notes) || !Array.isArray(old.tasks)) throw new Error('Invalid legacy payload');
    const notes = old.notes.map((n) => ({ id: String(n.id || uid()), title: String(n.title || ''), blocks: [{ id: uid(), type: 'paragraph', text: String(n.body || '') }], category: String(n.cat || ''), tags: Array.isArray(n.tags) ? n.tags.map(String).slice(0, 30) : [], pinned: !!n.pin, createdAt: Number(n.created) || Date.now(), updatedAt: Number(n.updated) || Date.now() }));
    const tasks = old.tasks.map((x) => ({ id: String(x.id || uid()), title: String(x.title || 'Untitled'), description: String(x.desc || ''), priority: ([0, 1, 2].includes(Number(x.priority)) ? Number(x.priority) : 0), dueDate: /^\\d{4}-\\d{2}-\\d{2}$/.test(x.due || '') ? x.due : '', reminderAt: /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}$/.test(x.remind || '') ? x.remind : '', completed: !!x.done, category: String(x.cat || ''), createdAt: Number(x.created) || Date.now(), updatedAt: Number(x.updated) || Date.now() }));
    return { notes, tasks, categories: Array.isArray(old.cats) ? old.cats.map(String) : [] };
}
export async function migrateLegacyOnce() {
    if (await metaGet('legacy-v1-migrated')) return false;
    const raw = localStorage.getItem('matudi-memo-ai');
    if (raw) {
        try {
            const data = migrateLegacy(raw);
            await putMany('notes', data.notes);
            await putMany('tasks', data.tasks);
            await metaSet('categories', data.categories);
            await metaSet('legacy-v1-migrated', true);
            await metaSet('migration-date', new Date().toISOString());
            return true;
        } catch (error) {
            console.error('Legacy migration did not complete; source data was preserved.', error);
            throw error;
        }
    }
    await metaSet('legacy-v1-migrated', true);
    return false;
}
export async function loadData() {
    const [notes, tasks, habits, goals, categories, preferences] = await Promise.all([all('notes'), all('tasks'), all('habits'), all('goals'), metaGet('categories'), metaGet('preferences')]);
    return { notes, tasks, habits, goals, categories: Array.isArray(categories) ? categories : [], preferences: preferences || { lang: (navigator.language || '').startsWith('ar') ? 'ar' : 'en', theme: 'dark', sound: false } };
}
export const saveNote = (n) => put('notes', n);
export const deleteNote = (id) => remove('notes', id);
export const saveTask = (x) => put('tasks', x);
export const deleteTask = (id) => remove('tasks', id);
export const saveHabit = (x) => put('habits', x);
export const saveGoal = (x) => put('goals', x);
export const savePreferences = async (p) => metaSet('preferences', p);
export const saveCategories = async (c) => metaSet('categories', c);
export async function exportAll() { return loadData(); }
export async function importAll(data) {
    if (!Array.isArray(data.notes) || !Array.isArray(data.tasks)) throw new Error('Invalid backup');
    const allowedBlocks = new Set(['paragraph', 'heading', 'bullet', 'todo', 'quote', 'code']);
    const safeNotes = data.notes.filter(n => n && typeof n.id === 'string').map((n) => ({ ...n, blocks: (Array.isArray(n.blocks) ? n.blocks : [{ id: crypto.randomUUID(), type: 'paragraph', text: String(n.body || '') }]).slice(0, 500).map((b) => ({ id: typeof b?.id === 'string' ? b.id : crypto.randomUUID(), type: allowedBlocks.has(b?.type) ? b.type : 'paragraph', text: String(b?.text ?? '').slice(0, 100000), checked: !!b?.checked })), title: String(n.title || '').slice(0, 300), category: String(n.category ?? n.cat ?? '').slice(0, 80), tags: Array.isArray(n.tags) ? n.tags.map(String).slice(0, 30) : [], pinned: !!(n.pinned ?? n.pin), createdAt: Number(n.createdAt ?? n.created) || Date.now(), updatedAt: Number(n.updatedAt ?? n.updated) || Date.now() }));
    const safeTasks = data.tasks.filter(x => x && typeof x.id === 'string' && typeof x.title === 'string').map((x) => ({ ...x, description: String(x.description ?? x.desc ?? ''), priority: ([0, 1, 2].includes(Number(x.priority)) ? Number(x.priority) : 0), dueDate: String(x.dueDate ?? x.due ?? ''), reminderAt: String(x.reminderAt ?? x.remind ?? ''), completed: !!(x.completed ?? x.done), category: String(x.category ?? x.cat ?? ''), createdAt: Number(x.createdAt ?? x.created) || Date.now(), updatedAt: Number(x.updatedAt ?? x.updated) || Date.now() }));
    await putMany('notes', safeNotes);
    await putMany('tasks', safeTasks);
    if (Array.isArray(data.habits)) await putMany('habits', data.habits.filter(x => x && typeof x.id === 'string'));
    if (Array.isArray(data.goals)) await putMany('goals', data.goals.filter(x => x && typeof x.id === 'string'));
    if (Array.isArray(data.categories)) await metaSet('categories', data.categories.filter(x => typeof x === 'string').slice(0, 200));
    if (data.preferences) await savePreferences(data.preferences);
}