#!/usr/bin/env node
'use strict';

const store = require('./lib/taskStore');

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  gray: '\x1b[90m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

function color(text, code) {
  if (process.env.NO_COLOR) return text;
  return `${code}${text}${COLORS.reset}`;
}

function priorityColor(priority) {
  if (priority === 'high') return COLORS.red;
  if (priority === 'medium') return COLORS.yellow;
  return COLORS.gray;
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const flags = {};
  const positional = [];
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { command, positional, flags };
}

function printHelp() {
  console.log(`
${color('devtask', COLORS.bold)} — a zero-dependency CLI task manager

${color('Usage:', COLORS.bold)}
  devtask add <title> [--priority low|medium|high] [--due YYYY-MM-DD]
  devtask list [--all]
  devtask done <id>
  devtask rm <id>
  devtask clear
  devtask stats
  devtask help

${color('Examples:', COLORS.bold)}
  devtask add "Write README" --priority high --due 2026-07-20
  devtask list --all
  devtask done 3
`);
}

function formatTask(task) {
  const check = task.done ? color('[x]', COLORS.green) : color('[ ]', COLORS.gray);
  const id = color(`#${task.id}`, COLORS.cyan);
  const priority = color(task.priority.padEnd(6), priorityColor(task.priority));
  const due = task.due ? color(`due ${task.due}`, COLORS.gray) : '';
  return `${check} ${id} ${priority} ${task.title} ${due}`.trimEnd();
}

function main() {
  const { command, positional, flags } = parseArgs(process.argv.slice(2));

  try {
    switch (command) {
      case 'add': {
        const title = positional.join(' ');
        const task = store.addTask(title, {
          priority: flags.priority || 'medium',
          due: flags.due || null,
        });
        console.log(`${color('Added', COLORS.green)} ${formatTask(task)}`);
        break;
      }
      case 'list': {
        const tasks = store.listTasks({ all: Boolean(flags.all) });
        if (tasks.length === 0) {
          console.log(color('No tasks found. Add one with `devtask add "<title>"`.', COLORS.gray));
          break;
        }
        tasks.forEach((task) => console.log(formatTask(task)));
        break;
      }
      case 'done': {
        const id = Number(positional[0]);
        const task = store.completeTask(id);
        console.log(`${color('Completed', COLORS.green)} ${formatTask(task)}`);
        break;
      }
      case 'rm': {
        const id = Number(positional[0]);
        const task = store.removeTask(id);
        console.log(`${color('Removed', COLORS.red)} #${task.id} ${task.title}`);
        break;
      }
      case 'clear': {
        const count = store.clearCompleted();
        console.log(`Cleared ${count} completed task(s).`);
        break;
      }
      case 'stats': {
        const s = store.stats();
        console.log(`Total: ${s.total}  Done: ${s.done}  Pending: ${s.pending}`);
        console.log(
          `By priority (pending) — high: ${s.byPriority.high}, medium: ${s.byPriority.medium}, low: ${s.byPriority.low}`
        );
        break;
      }
      case 'help':
      case undefined:
        printHelp();
        break;
      default:
        console.error(`Unknown command: ${command}`);
        printHelp();
        process.exitCode = 1;
    }
  } catch (err) {
    console.error(color(`Error: ${err.message}`, COLORS.red));
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = { parseArgs, formatTask };
