# TRACKS.md — backlog

Ordered work queue for new tracks. One session takes one line, claims it, implements it
in an isolated worktree (`track/<slug>`), and hands the merge commands to the operator.
Practices and gates: `AGENTS.md`. Content shape: `README.md`, "Add a language".

## Status vocabulary

| status        | meaning                                                |
| ------------- | ------------------------------------------------------ |
| `todo`        | free to take                                           |
| `in-progress` | claimed by a session; the branch `track/<slug>` exists |
| `blocked`     | needs an operator decision (see notes)                 |
| `done`        | merged into `main`                                     |

## How a session picks its line

1. the first `todo` row whose branch `track/<slug>` does not exist in `git branch --all`;
2. `blocked` rows are never started: raise the decision and stop;
3. the claim is one commit on `main`, `TRACKS.md` only:
   `chore(tracks): claim <slug>`.

## Volume, per track

8-10 themes, ~120 curated questions (12-15 per theme), 3-5 generators, ~40 drills
(4-6 per theme), each in `fr` and `en`. Status moves to `done` only after the merge.

## Queue

| #   | status      | slug       | kind      | runtime                                               | sandbox | notes                                                                                                                                                                                                                                                 |
| --- | ----------- | ---------- | --------- | ----------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | in-progress | sql        | language  | `sqlite3` (~2-4 MB)                                   | yes     | SQL as a real engine: `sqlite3` in the guest, drills as `SELECT` rebuilds. Smallest runtime, best first target.                                                                                                                                       |
| 2   | done        | bash       | language  | `bash` + `jq` (1.7 MB; 10.6 MB with the shared guest) | yes     | Real bash 5.3 on the shared kernel, not BusyBox `ash`: `[[ ]]`, arrays, `${v//a/b}`. `jq` keeps the Python JSON protocol for the drill harness.                                                                                                       |
| 3   | todo        | javascript | language  | `nodejs` (~50 MB)                                     | yes     | Quirks: `==`, hoisting, `this`, closures, microtasks, sparse arrays, `sort` by codepoint.                                                                                                                                                             |
| 4   | todo        | typescript | language  | `nodejs` + `tsc`                                      | yes     | `tsc` is not an apk: either vendor the compiler in the runtime descriptor or run the JS output and keep typing drills token-only. Decide with the measured size.                                                                                      |
| 5   | blocked     | go         | language  | `go` (~200 MB)                                        | ?       | Over budget. Needs an operator decision: accept the download, trim the toolchain, or token-only.                                                                                                                                                      |
| 6   | todo        | node       | platform  | `nodejs` (0 MB, already fetched)                      | yes     | Node as a platform, not as a language: `require` vs `import`, ESM/CJS interop, event loop and microtasks, streams and backpressure, `fs`/`path` traps, timers, `AbortSignal`, worker threads. Lands after `javascript`.                               |
| 7   | todo        | express    | framework | `nodejs`                                              | no      | Middleware order, `next(err)`, error handlers with four arguments, `req.body` without a parser, sync throws in async handlers, `res.send` vs `json`. npm packages are not apk: token drills until the descriptor can vendor them. Lands after `node`. |
| 8   | todo        | nestjs     | framework | `nodejs`                                              | no      | Modules and providers, DI scopes (singleton/request/transient), pipes and validation, guards vs interceptors, `@Injectable` traps, testing modules. TypeScript-first: lands after `typescript` and `node`.                                            |
| 9   | todo        | django     | framework | reuses the Python runtime (0 MB)                      | yes     | Framework tracks inherit the language runtime: no new download. ORM, `QuerySet` laziness, settings, migrations, forms.                                                                                                                                |
| 10  | todo        | fastapi    | framework | reuses the Python runtime (0 MB)                      | yes     | Async, dependencies, `pydantic` validation, status codes, response models. Needs `pip` packages in the guest: measure first.                                                                                                                          |
| 11  | todo        | drizzle    | orm       | `nodejs` (+ `sqlite3`)                                | no      | Schema in TypeScript, generated SQL, `where`/`and`/`or` composition, prepared statements, transactions, relations. Pairs well with `sql`: same engine, one layer up.                                                                                  |
| 12  | todo        | typeorm    | orm       | `nodejs`                                              | no      | Entities and decorators, lazy vs eager relations, `find` options vs query builder, migrations, `synchronize`, N+1 by default. Lands after `typescript`.                                                                                               |
| 13  | todo        | react      | framework | `nodejs` (already fetched for javascript)             | no      | Hooks rules, stale closures, keys, effect deps, `useMemo` traps. Framework semantics, token drills only.                                                                                                                                              |
| 14  | todo        | vue        | framework | `nodejs`                                              | no      | Reactivity, `ref` vs `reactive`, computed, watchers, lifecycle.                                                                                                                                                                                       |
| 15  | todo        | svelte     | framework | `nodejs`                                              | no      | Runes (`$state`, `$derived`, `$effect`), reactivity vs plain objects, lifecycle, `bind:`, stores → runes migration traps. Token drills only: the compiler needs a build step.                                                                         |
| 16  | todo        | sveltekit  | framework | `nodejs`                                              | no      | Load functions (universal vs server), `+page`/`+layout` data flow, prerender flags, form actions, routing and params. Sits on top of `svelte`: same runtime, `svelte` should land first.                                                              |
| 17  | todo        | astro      | framework | `nodejs`                                              | no      | Islands and hydration directives, `astro` components vs framework components, content collections, `getStaticPaths`, SSR adapters. Token drills only.                                                                                                 |

Sizes are orders of magnitude from Alpine 3.24 `main/aarch64`, to be measured by the
session that takes the line (`apk add --simulate` in the guest, then in the descriptor).
The measured size goes in `notes` and in `README.md` when the track lands.

Order follows dependencies: a platform, framework or ORM lands after the track it builds
on (`node` after `javascript`, `nestjs` after `typescript` and `node`, `sveltekit` after
`svelte`). Taking a line whose prerequisite is still `todo` is allowed, but say so in the
report and keep the runtime descriptor shared instead of duplicating it.
