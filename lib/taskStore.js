'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const DATA_DIR = process.env.DEVTASK_HOME || path.join(os.homedir(), '.devtask');
const DATA_FILE = path.join(DATA_DIR, 'tasks.json');

const VALID_PRIORITIES = ['low', 'medium', 'high'];

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');
}

function load() {
  ensureStore();
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function save(tasks) {
  ensureStore();
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

function nextId(tasks) {
  return tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
}

function addTask(title, { priority = 'medium', due = null } = {}) {
  if (!title || !title.trim()) throw new Error('Task title cannot be empty');
  if (!VALID_PRIORITIES.includes(priority)) {
    throw new Error(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
  }
  const tasks = load();
  const task = {
    id: nextId(tasks),
    title: title.trim(),
    priority,
    due,
    done: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };
  tasks.push(task);
  save(tasks);
  return task;
}

function listTasks({ all = false } = {}) {
  const tasks = load();
  return all ? tasks : tasks.filter((t) => !t.done);
}

function completeTask(id) {
  const tasks = load();
  const task = tasks.find((t) => t.id === id);
  if (!task) throw new Error(`No task with id ${id}`);
  task.done = true;
  task.completedAt = new Date().toISOString();
  save(tasks);
  return task;
}

function removeTask(id) {
  const tasks = load();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) throw new Error(`No task with id ${id}`);
  const [removed] = tasks.splice(index, 1);
  save(tasks);
  return removed;
}

function clearCompleted() {
  const tasks = load();
  const remaining = tasks.filter((t) => !t.done);
  const removedCount = tasks.length - remaining.length;
  save(remaining);
  return removedCount;
}

function stats() {
  const tasks = load();
  const done = tasks.filter((t) => t.done).length;
  return {
    total: tasks.length,
    done,
    pending: tasks.length - done,
    byPriority: VALID_PRIORITIES.reduce((acc, p) => {
      acc[p] = tasks.filter((t) => !t.done && t.priority === p).length;
      return acc;
    }, {}),
  };
}

module.exports = {
  DATA_FILE,
  VALID_PRIORITIES,
  load,
  save,
  addTask,
  listTasks,
  completeTask,
  removeTask,
  clearCompleted,
  stats,
};
