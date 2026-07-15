'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

// Isolate each test run in its own temp data dir before requiring the module.
process.env.DEVTASK_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'devtask-test-'));
const store = require('../lib/taskStore');

test('addTask creates a task with sane defaults', () => {
  const task = store.addTask('Write tests');
  assert.equal(task.title, 'Write tests');
  assert.equal(task.priority, 'medium');
  assert.equal(task.done, false);
});

test('addTask rejects empty titles', () => {
  assert.throws(() => store.addTask('   '), /cannot be empty/);
});

test('addTask rejects invalid priority', () => {
  assert.throws(() => store.addTask('Task', { priority: 'urgent' }), /Priority must be one of/);
});

test('completeTask marks a task done', () => {
  const created = store.addTask('Ship feature');
  const completed = store.completeTask(created.id);
  assert.equal(completed.done, true);
  assert.ok(completed.completedAt);
});

test('completeTask throws for unknown id', () => {
  assert.throws(() => store.completeTask(999999), /No task with id/);
});

test('listTasks hides completed by default, shows with all:true', () => {
  const before = store.listTasks({ all: true }).length;
  const task = store.addTask('Temp task for listing');
  store.completeTask(task.id);
  const pending = store.listTasks();
  const all = store.listTasks({ all: true });
  assert.equal(pending.some((t) => t.id === task.id), false);
  assert.equal(all.length, before + 1);
});

test('removeTask deletes a task', () => {
  const task = store.addTask('Delete me');
  const removed = store.removeTask(task.id);
  assert.equal(removed.id, task.id);
  assert.equal(store.listTasks({ all: true }).some((t) => t.id === task.id), false);
});

test('clearCompleted removes only done tasks', () => {
  const a = store.addTask('Keep me');
  const b = store.addTask('Clear me');
  store.completeTask(b.id);
  const removedCount = store.clearCompleted();
  assert.ok(removedCount >= 1);
  const remaining = store.listTasks({ all: true });
  assert.ok(remaining.some((t) => t.id === a.id));
  assert.equal(remaining.some((t) => t.id === b.id), false);
});

test('stats reports totals and pending-by-priority counts', () => {
  const s = store.stats();
  assert.equal(typeof s.total, 'number');
  assert.equal(typeof s.done, 'number');
  assert.equal(s.total, s.done + s.pending);
});
