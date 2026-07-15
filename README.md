# devtask-cli

A fast, zero-dependency command-line task manager for developers. No install step beyond Node itself, no config files to write, no accounts to create — just `node index.js` and go.

## Why

Most CLI todo tools either pull in a dozen npm packages for argument parsing and colored output, or lock your data into a proprietary format. `devtask-cli` uses only Node's built-in modules (`fs`, `path`, `os`, `node:test`) and stores tasks as plain, readable JSON in `~/.devtask/tasks.json`.

## Features

- Add, list, complete, remove, and bulk-clear tasks
- Priority levels (`low` / `medium` / `high`) with colored terminal output
- Optional due dates
- Pending vs. completed views (`--all` to show everything)
- Quick stats summary (totals, pending count by priority)
- Zero runtime dependencies — install is just cloning the repo
- Test suite built on Node's native test runner (`node --test`)

## Installation

```bash
git clone <this-repo> devtask-cli
cd devtask-cli
npm link   # optional: exposes the `devtask` command globally
```

Without `npm link`, run it directly:

```bash
node index.js <command>
```

## Usage

```bash
devtask add "Write project README" --priority high --due 2026-07-20
devtask add "Refactor auth middleware"
devtask list                 # pending tasks only
devtask list --all           # everything, including completed
devtask done 1               # mark task #1 complete
devtask rm 2                 # delete task #2
devtask clear                # remove all completed tasks
devtask stats                # totals + pending count per priority
devtask help
```

Example output:

```
$ devtask list
[ ] #1 high   Write project README due 2026-07-20
[ ] #2 medium Refactor auth middleware
```

## Data storage

Tasks live in `~/.devtask/tasks.json` (override with the `DEVTASK_HOME` environment variable, which is also how the test suite isolates itself). The file is plain JSON, so it's easy to back up, sync via Dropbox/git, or script against with `jq`.

## Project structure

```
devtask-cli/
├── index.js              # CLI entry point: arg parsing, formatting, commands
├── lib/
│   └── taskStore.js       # Data layer: load/save/add/complete/remove/stats
├── test/
│   └── taskStore.test.js  # node:test suite for the data layer
└── package.json
```

## Testing

```bash
npm test
# or
node --test test/
```

Tests run against a temp directory (via `DEVTASK_HOME`), so they never touch your real task list.

## Design notes

- **Incremental integer IDs** instead of UUIDs — easier to type on the command line (`devtask done 3` beats pasting a UUID).
- **Manual arg parsing** instead of a library like `commander` or `yargs` — for a CLI this small, a ~20-line parser is easier to audit than a new dependency.
- **`NO_COLOR` support** — respects the [no-color.org](https://no-color.org) convention for piping output to files or CI logs.

## License

MIT
