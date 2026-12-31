const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('./noir-core.js');

function memoryStorage(seed = {}) {
  const values = new Map(Object.entries(seed));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
    snapshot() { return Object.fromEntries(values); }
  };
}

test('normalizes malformed persisted fields without throwing', () => {
  const state = Core.normalizeState({
    tasks: [{ id: 1, text: ' valid ', priority: 'high', done: false }, null, { id: 2, text: '', done: false }],
    study: { '2026-12-31': 45, 'not-a-day': 10, '2026-12-30': -1 },
    workouts: [{ date: '2026-12-31', note: 'Push' }, { date: 'bad', note: 'Drop' }],
    weights: [{ date: '2026-12-31', value: 65 }, { date: '2026-12-31', value: 999 }],
    chessNote: 123
  });
  assert.equal(state.tasks.length, 1);
  assert.equal(state.tasks[0].text, 'valid');
  assert.deepEqual(state.study, { '2026-12-31': 45 });
  assert.equal(state.workouts.length, 1);
  assert.equal(state.weights.length, 1);
  assert.equal(state.chessNote, '');
});

test('repairs duplicate or invalid task IDs', () => {
  const state = Core.normalizeState({ tasks: [
    { id: 7, text: 'A', done: false },
    { id: 7, text: 'B', done: false },
    { id: -1, text: 'C', done: false }
  ] });
  assert.equal(new Set(state.tasks.map(task => task.id)).size, 3);
  assert.ok(state.tasks.every(task => Number.isSafeInteger(task.id) && task.id > 0));
});

test('loadState preserves corrupt raw data before returning safe defaults', () => {
  const storage = memoryStorage({ 'noir-os-v1': '{broken-json' });
  const state = Core.loadState(storage, 'noir-os-v1');
  assert.equal(state.tasks.length, 2);
  assert.equal(storage.getItem('noir-os-v1:corrupt-backup'), '{broken-json');
});

test('loadState migrates valid legacy state and ignores invalid entries', () => {
  const storage = memoryStorage({ 'noir-os-v1': JSON.stringify({
    tasks: [{ id: 3, text: 'Legacy task', priority: 'normal', done: false }],
    study: { '2026-12-31': 20, broken: 50 },
    workouts: [], weights: [], chessNote: 'Review'
  }) });
  const state = Core.loadState(storage, 'noir-os-v1');
  assert.equal(state.tasks[0].text, 'Legacy task');
  assert.deepEqual(state.study, { '2026-12-31': 20 });
  assert.equal(state.chessNote, 'Review');
});

test('saveState stores a normalized snapshot and reports storage failures', () => {
  const storage = memoryStorage();
  assert.equal(Core.saveState(storage, 'state', { tasks: [], study: {}, workouts: [], weights: [], chessNote: '' }), true);
  assert.deepEqual(JSON.parse(storage.getItem('state')).tasks, []);
  const blocked = { getItem() { return null; }, setItem() { throw new Error('quota'); } };
  assert.equal(Core.saveState(blocked, 'state', {}), false);
});

test('backup validation rejects duplicate IDs, bad dates and malformed nested data', () => {
  const base = { format: 'NOIR_BACKUP', version: 1, data: {
    tasks: [{ id: 1, text: 'A', priority: 'normal', done: false }],
    study: { '2026-12-31': 30 }, workouts: [], weights: [], chessNote: ''
  } };
  assert.equal(Core.isValidBackup(base), true);
  const duplicate = structuredClone(base);
  duplicate.data.tasks.push({ id: 1, text: 'B', priority: 'normal', done: false });
  assert.equal(Core.isValidBackup(duplicate), false);
  const invalidDate = structuredClone(base);
  invalidDate.data.study = { '2026-99-99': 30 };
  assert.equal(Core.isValidBackup(invalidDate), false);
  const impossibleDate = structuredClone(base);
  impossibleDate.data.study = { '2026-02-31': 30 };
  assert.equal(Core.isValidBackup(impossibleDate), false);
  const invalidWorkout = structuredClone(base);
  invalidWorkout.data.workouts = [{ date: '2026-12-31', note: 12 }];
  assert.equal(Core.isValidBackup(invalidWorkout), false);
});

test('task IDs remain unique for same-millisecond task creation', () => {
  const tasks = [{ id: 500, text: 'Existing', done: false }];
  assert.equal(Core.createTaskId(tasks, 500), 501);
});

test('deadline timer reflects elapsed wall-clock time and never goes negative', () => {
  assert.equal(Core.remainingSeconds(10_000, 1_000), 9);
  assert.equal(Core.remainingSeconds(1_000, 10_000), 0);
  assert.equal(Core.remainingSeconds(Number.NaN, 1_000), 0);
});
