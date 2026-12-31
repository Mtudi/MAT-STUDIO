(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NoirCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DEFAULT_STATE = Object.freeze({
    tasks: [
      { id: 1, text: 'Plan today’s priorities', priority: 'high', done: false },
      { id: 2, text: 'Complete an English study session', priority: 'normal', done: false }
    ],
    study: {}, workouts: [], weights: [], chessNote: ''
  });

  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const isDay = value => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + 'T12:00:00Z');
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  };

  function normalizeState(input) {
    const source = isRecord(input) ? input : {};
    const ids = new Set();
    let nextId = Date.now();
    const tasks = (Array.isArray(source.tasks) ? source.tasks : DEFAULT_STATE.tasks)
      .slice(0, 1000)
      .filter(task => isRecord(task) && typeof task.text === 'string' &&
        task.text.trim().length > 0 && task.text.length <= 100 &&
        typeof task.done === 'boolean')
      .map(task => {
        let id = Number.isSafeInteger(task.id) && task.id > 0 && !ids.has(task.id) ? task.id : nextId++;
        while (ids.has(id)) id = nextId++;
        ids.add(id);
        const done = task.done;
        return {
          id,
          text: task.text.trim(),
          priority: task.priority === 'high' ? 'high' : 'normal',
          done,
          createdAt: isDay(task.createdAt) ? task.createdAt : null,
          completedAt: done && isDay(task.completedAt) ? task.completedAt : null
        };
      });

    const study = {};
    if (isRecord(source.study)) {
      for (const [day, minutes] of Object.entries(source.study).slice(0, 5000)) {
        if (isDay(day) && Number.isInteger(minutes) && minutes >= 0 && minutes <= 60000) study[day] = minutes;
      }
    }

    const workouts = (Array.isArray(source.workouts) ? source.workouts : [])
      .slice(0, 1000)
      .filter(item => isRecord(item) && isDay(item.date) && typeof item.note === 'string' && item.note.length <= 500)
      .map(item => ({ date: item.date, label: typeof item.label === 'string' ? item.label.slice(0, 80) : item.date, note: item.note }));

    const weights = (Array.isArray(source.weights) ? source.weights : [])
      .slice(0, 2000)
      .filter(item => isRecord(item) && isDay(item.date) && Number.isFinite(item.value) && item.value >= 30 && item.value <= 250)
      .map(item => ({ date: item.date, label: typeof item.label === 'string' ? item.label.slice(0, 80) : item.date, value: item.value }));

    return {
      tasks,
      study,
      workouts,
      weights,
      chessNote: typeof source.chessNote === 'string' ? source.chessNote.slice(0, 5000) : ''
    };
  }

  function loadState(storage, key) {
    try {
      const raw = storage.getItem(key);
      if (raw === null) return normalizeState(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      if (!isRecord(parsed)) throw new Error('Stored state is not an object');
      return normalizeState(parsed);
    } catch (error) {
      try {
        const raw = storage.getItem(key);
        if (raw !== null && storage.getItem(key + ':corrupt-backup') === null) {
          storage.setItem(key + ':corrupt-backup', raw);
        }
      } catch (_) {}
      return normalizeState(DEFAULT_STATE);
    }
  }

  function saveState(storage, key, state) {
    try {
      storage.setItem(key, JSON.stringify(normalizeState(state)));
      return true;
    } catch (_) {
      return false;
    }
  }

  function createTaskId(tasks, now) {
    let id = Number.isSafeInteger(now) && now > 0 ? now : Date.now();
    const used = new Set((Array.isArray(tasks) ? tasks : []).map(task => task && task.id));
    while (used.has(id)) id += 1;
    return id;
  }

  function isValidBackup(backup) {
    if (!isRecord(backup) || backup.format !== 'NOIR_BACKUP' || backup.version !== 1 || !isRecord(backup.data)) return false;
    const data = backup.data;
    if (!Array.isArray(data.tasks) || data.tasks.length > 1000 ||
        !isRecord(data.study) || !Array.isArray(data.workouts) || data.workouts.length > 1000 ||
        !Array.isArray(data.weights) || data.weights.length > 2000) return false;
    const ids = new Set();
    if (!data.tasks.every(task => {
      if (!isRecord(task) || !Number.isSafeInteger(task.id) || task.id <= 0 || ids.has(task.id) ||
          typeof task.text !== 'string' || !task.text.trim() || task.text.length > 100 ||
          typeof task.done !== 'boolean' || !['normal', 'high'].includes(task.priority) ||
          (task.createdAt != null && !isDay(task.createdAt)) ||
          (task.completedAt != null && !isDay(task.completedAt))) return false;
      ids.add(task.id);
      return true;
    })) return false;
    if (!Object.entries(data.study).every(([day, minutes]) => isDay(day) &&
        Number.isInteger(minutes) && minutes >= 0 && minutes <= 60000)) return false;
    if (!data.workouts.every(item => isRecord(item) && isDay(item.date) &&
        typeof item.note === 'string' && item.note.length <= 500 &&
        (item.label == null || typeof item.label === 'string'))) return false;
    if (!data.weights.every(item => isRecord(item) && isDay(item.date) &&
        Number.isFinite(item.value) && item.value >= 30 && item.value <= 250 &&
        (item.label == null || typeof item.label === 'string'))) return false;
    return data.chessNote == null || (typeof data.chessNote === 'string' && data.chessNote.length <= 5000);
  }

  function remainingSeconds(deadlineMs, nowMs) {
    if (!Number.isFinite(deadlineMs) || !Number.isFinite(nowMs)) return 0;
    return Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
  }

  return Object.freeze({ DEFAULT_STATE, normalizeState, loadState, saveState, createTaskId, isValidBackup, remainingSeconds });
});
