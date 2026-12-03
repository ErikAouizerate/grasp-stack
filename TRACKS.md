# TRACKS.md — backlog

Ordered work queue for new tracks. One session takes one line, claims it, implements it
in an isolated worktree (`track/<slug>`), and lands it on `main`.
Practices and gates: `AGENTS.md`. Session brief: `PROMPT.md`. Content shape: `README.md`, "Add a
language".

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

Two tiers, both in `fr` and `en`. A track states in its row which one it reached.

| tier       | themes | questions / theme | drills / theme | total    | generators |
| ---------- | ------ | ----------------- | -------------- | -------- | ---------- |
| **floor**  | 10     | ≥ 12              | ≥ 4            | 120 / 40 | 0-3        |
| **target** | 10     | 30                | 6              | 300 / 60 | 3-5        |

Below the floor a track is not mergeable; above the target, more themes are allowed. Status moves to
`done` only after the merge. The measured runtime size goes in the `runtime` column, and `sandbox`
records whether the guest runs that track's drills for real.

The `python` track (14 themes, 501 questions, 77 drills) predates the tiers and sits above both. The
guest installs `py3-numpy` and `py3-pandas` from Alpine's `community` repository, so every python
drill runs for real, numpy and pandas included (60.6 MB on a first visit).

## Queue

| #   | status      | slug       | kind      | runtime                                                               | sandbox | notes                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --- | ----------- | ---------- | --------- | --------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | done        | sql        | language  | `sqlite3` (1.1 MB, ~10 MB with the guest)                             | yes     | Merged. Real `sqlite3` in the guest, drills graded in the page (the CLI emits no JSON), `verify:sql`. 10 / 300 / 60: **target**.                                                                                                                                                                                                                                                                                                          |
| 2   | done        | bash       | language  | `bash` + `jq` (1.2 MB, ~10.1 MB with the guest)                       | yes     | Merged. Real bash 5.3 in the shared guest, not BusyBox `ash`: `[[ ]]`, arrays, `${v//a/b}`. `jq` keeps the Python JSON protocol for the harness, `verify:bash` runs it. 10 / 120 / 40: **floor**.                                                                                                                                                                                                                                         |
| 3   | done        | javascript | language  | `nodejs` + 17 apks (26.2 MB, ~35.8 MB with the guest)                 | yes     | Merged. Real Node 24 in the guest, every drill runs there (harness keeps the JSON protocol), `verify:javascript` runs it on the host. 10 / 128 / 40: **floor**.                                                                                                                                                                                                                                                                           |
| 4   | done        | typescript | language  | `nodejs` (0 MB, same packages as `javascript`)                        | yes     | Merged. `tsc` is not an apk: the guest runs Node 24's own type eraser (`--input-type=module-typescript`, transform mode) and the harness strips solution and examples with `stripTypeScriptTypes`, so drills are graded on what the erased code prints; the static side lives in the QCM and the fiches. `verify:typescript` typechecks every drill body with `tsc --strict` and runs its examples on the host. 10 / 130 / 40: **floor**. |
| 5   | done        | go         | language  | `go` + gcc/binutils/musl-dev (115.3 MB of apks, 135.6 MB first visit) | yes     | Merged. Real Go 1.26 in the shared guest; `apk add go` pulls gcc/binutils/musl-dev (no apk flag skips them). Go has no `eval`, so the harness compiles the answer inside its signature and runs it once per example. A cold build costs 5 min 30 in the guest, so the site ships the 8.3 MB build cache `prepare:runtime` compiles once. `verify:go` runs every drill through the same harness. 10 / 120 / 40: **floor**.                 |
| 6   | in-progress | node       | platform  | `nodejs` (0 MB, already fetched)                                      | yes     | Node as a platform, not as a language: `require` vs `import`, ESM/CJS interop, event loop and microtasks, streams and backpressure, `fs`/`path` traps, timers, `AbortSignal`, worker threads. Lands after `javascript`.                                                                                                                                                                                                                   |
| 7   | todo        | express    | framework | `nodejs`                                                              | no      | Middleware order, `next(err)`, error handlers with four arguments, `req.body` without a parser, sync throws in async handlers, `res.send` vs `json`. npm packages are not apk: drills with hints until the descriptor can vendor them. Lands after `node`.                                                                                                                                                                                |
| 8   | todo        | nestjs     | framework | `nodejs`                                                              | no      | Modules and providers, DI scopes (singleton/request/transient), pipes and validation, guards vs interceptors, `@Injectable` traps, testing modules. TypeScript-first: lands after `typescript` and `node`.                                                                                                                                                                                                                                |
| 9   | todo        | django     | framework | reuses the Python runtime (0 MB)                                      | yes     | Framework tracks inherit the language runtime: no new download. ORM, `QuerySet` laziness, settings, migrations, forms.                                                                                                                                                                                                                                                                                                                    |
| 10  | todo        | fastapi    | framework | reuses the Python runtime (0 MB)                                      | yes     | Async, dependencies, `pydantic` validation, status codes, response models. Needs `pip` packages in the guest: measure first.                                                                                                                                                                                                                                                                                                              |
| 11  | todo        | drizzle    | orm       | `nodejs` (+ `sqlite3`)                                                | no      | Schema in TypeScript, generated SQL, `where`/`and`/`or` composition, prepared statements, transactions, relations. Pairs well with `sql`: same engine, one layer up.                                                                                                                                                                                                                                                                      |
| 12  | todo        | typeorm    | orm       | `nodejs`                                                              | no      | Entities and decorators, lazy vs eager relations, `find` options vs query builder, migrations, `synchronize`, N+1 by default. Lands after `typescript`.                                                                                                                                                                                                                                                                                   |
| 13  | todo        | react      | framework | `nodejs` (already fetched for javascript)                             | no      | Hooks rules, stale closures, keys, effect deps, `useMemo` traps. Framework semantics, drills with hints only.                                                                                                                                                                                                                                                                                                                             |
| 14  | todo        | vue        | framework | `nodejs`                                                              | no      | Reactivity, `ref` vs `reactive`, computed, watchers, lifecycle.                                                                                                                                                                                                                                                                                                                                                                           |
| 15  | todo        | svelte     | framework | `nodejs`                                                              | no      | Runes (`$state`, `$derived`, `$effect`), reactivity vs plain objects, lifecycle, `bind:`, stores → runes migration traps. Token drills only: the compiler needs a build step.                                                                                                                                                                                                                                                             |
| 16  | todo        | sveltekit  | framework | `nodejs`                                                              | no      | Load functions (universal vs server), `+page`/`+layout` data flow, prerender flags, form actions, routing and params. Sits on top of `svelte`: same runtime, `svelte` should land first.                                                                                                                                                                                                                                                  |
| 17  | todo        | astro      | framework | `nodejs`                                                              | no      | Islands and hydration directives, `astro` components vs framework components, content collections, `getStaticPaths`, SSR adapters. Token drills only.                                                                                                                                                                                                                                                                                     |

Sizes are orders of magnitude from Alpine 3.24 `main/aarch64`, to be measured by the
session that takes the line (`apk add --simulate` in the guest, then in the descriptor).
The measured size goes in `notes` and in `README.md` when the track lands.

Order follows dependencies: a platform, framework or ORM lands after the track it builds
on (`node` after `javascript`, `nestjs` after `typescript` and `node`, `sveltekit` after
`svelte`). Taking a line whose prerequisite is still `todo` is allowed, but say so in the
report and keep the runtime descriptor shared instead of duplicating it.
