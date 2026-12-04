# AGENTS.md — Grasp Stack

How to work in this repo. Every rule below matches the code today; a rule that stops matching the
code gets fixed or removed, not kept for comfort.

Global guidelines live in `~/.pi/agent/AGENTS.md`: **talk to the operator in French; write code,
comments, docs, commits and this file in English.** Site content is French **and** English.

## What this repo is

A static, mobile-first practice ground: themed cheatsheets, a quiz, hinted drills and a real
interpreter in the page. One **track** per language or tool (`python`, `sql`, `bash`, `javascript`,
`node`, `express`, `typescript`, `go`, `react`, `django` today), fully
prerendered, no backend, no
persistence. `pnpm run build` writes plain files to `build/`.

The product argument, because it decides most copy and content choices: the site keeps what a
developer knows about a language active. It is not a course and never teaches from zero — read, decode,
execute: understand the mechanics well enough to predict what the code does and to spot what is wrong
in code you did not write. The LLM is context, not the promise; the promise is "stay a dev".

## Setup, commands, gates

```bash
pnpm install                # once per checkout
pnpm run dev                 # http://localhost:5173 (predev fetches the runtime assets)
pnpm run i18n                # compile messages/{fr,en}.json -> src/lib/paraglide/ (generated)
pnpm run check               # data + message parity, every track and locale
pnpm run check:types         # svelte-check, strict
pnpm run lint                # ESLint, Tailwind class hygiene included
pnpm run format              # Prettier
pnpm run build               # lean build: ~2 MB, interpreter assets pruned
pnpm run build:full          # same + static/runtime/ inside build/ (~91 MB)
pnpm run verify:<slug>       # every drill of that track, through a local interpreter
```

`verify:<slug>` (`scripts/verify-<slug>-drills.mjs`, one per track) wraps each drill's solution in
`drillSource` and runs every example against the real engine on this machine: `sqlite3`, `python3`,
`bash` + `jq`, `node` (javascript, node, typescript and express), `go`. The typescript one also runs `tsc --strict`
over every drill body, because its sandbox holds no compiler and `check:types` never sees a
solution. It is **not** part of `pnpm run check`, which has to run on a machine without those
interpreters; run it whenever a drill changes.

**Done means:** `pnpm run check`, `pnpm run check:types` and `pnpm run build` green at handover, and
`pnpm run verify:<slug>` green for a track whose drills changed. One pass, at the end — not one per
phase; `lint` and `format` are housekeeping.

Never weaken a gate to make it pass. `scripts/check-data.ts` is the data gate: extend it to cover a
new rule instead of silencing it. Three of its rules are load-bearing:

- a generator that cannot offer **four distinct options** throws — there is no "none of these
  answers" filler, and a short question must fail the check, not the user;
- a drill carries exactly **two hints** and a non-empty `solution`, and a hint whose plain text is
  the solution fails: a hint guides, it never hands the answer over;
- a drill has at least **two examples** — one nominal, one edge case — because a single case grades
  nothing.

`node_modules/`, `build/`, `.svelte-kit/`, `src/lib/paraglide/`, `static/runtime/` and
`project.inlang/cache/` are generated: never commit them, never edit them by hand.

## Architecture

```
src/
  env.ts                    declared env vars (PUBLIC_RUNTIME_BASE_URL)
  hooks.server.ts           writes <html lang> at prerender time
  routes/[lang]/[track]/    language- and locale-agnostic pages
  lib/types.ts              the data contract: Localized, ThemeSeed, QuestionSeed, DrillSeed, Track
  lib/i18n/index.ts         the only i18n seam: m, locales, getLocale, localeHref, levelLabel
  lib/runtime/              interpreter plumbing: types, asset base + cache, shared state
  lib/tracks/index.ts       registry: builders, getTrack, requireTrack, tracksFor, trackEntries
  lib/tracks/<slug>/        one track: track.ts, themes.ts, localized.ts, cheatsheet/, questions/,
                            drills/, generators/, runner/
messages/{fr,en}.json       Paraglide catalogues, same key set, checked
scripts/check-data.ts       the data gate
scripts/verify-<slug>-drills.mjs  one per track: its drills, run locally
scripts/fetch-runtime.mjs   pinned + sha256'd runtime assets, writes runtime/manifest.json
scripts/prune-runtime.mjs   keeps them out of build/
```

**The track contract** is `Track` in `src/lib/types.ts` and is enforced by `svelte-check`. Registering
a track is one line in `builders` (`src/lib/tracks/index.ts`): `trackSlugs`, `trackEntries()`, the
404 guards, the chooser and `pnpm run check` all derive from it.

Rules that keep the seam honest:

- the theme `slug` is the markdown filename and the QCM/drill key: it never changes with the locale;
- ids are computed (`<theme>-<index+1>`), never written by hand;
- a track folder owns its content and its interpreter helpers. If a shared module has to know a
  language name, the seam is wrong: make it a track export;
- `src/routes/` must never contain a language name, a label or a slug.

## Content rules

- A **seed** is what a content module exports: prose as `{ fr, en }`, code as a plain value. `q()`
  and `d()` reject a half-translated seed at import time, and so does `themes.ts`.
- Everything that is code is written **once** and is identical in both locales: `options` that are
  code, `signature`, `examples`, `setup`, `solution`. Only `title`, `prompt`, `hints`, `why` and
  `blurb` are prose.
- The correct option goes **first** (`answer: 0`); the QCM shuffles and remaps the index at session
  start. Never write an option order that depends on the locale.
- One trap per item. Ask what surprises someone who reads code without running it; never ask for a
  definition. `why` is one sentence: the idiom or the reason, not a paraphrase of the answer.
- Levels: roughly 40 % `facile`, 45 % `moyen`, 15 % `difficile`. A generator declares the level it
  writes at (`at(level, draw)`), so the level filter keeps working on variants.
- A drill has two examples, one nominal and one edge case. An example's expected value is **what the
  interpreter prints**, character for character (`NULL` for a missing value in SQL, `repr()` in
  Python, stdout in bash). An expected value that is not a literal gets no verdict: write the example
  so it returns one (`.tolist()`, `.to_dict()`, `.shape`), not a sentence.
- A drill offers **two hints, revealed one at a time**: the first orients (the strategy, the trap to
  avoid), the second names the tool. Neither is the solution, and neither paraphrases `why` — `why`
  explains the trap once the answer is in, a hint points at the way before.
- The reader types the **body**, never the declaration: `drillSource` puts the body back inside the
  `signature`, and the page shows the setup and the signature above the editor. Enter carries the
  indentation over and opens a level after `:` or `{`, because a phone keyboard cannot. A decoy is a
  mistake people really make, not a random string.
- A drill is a **function** when the language has one: python drills a `def`, bash drills a
  `name() {`, and `solution` is the body. SQL drills are a `signature` (the tables) plus a query,
  separated by the track's `-- data` marker so an example's setup lands between the two. Examples are
  calls or queries, so a body that prints nothing fails instead of passing on an empty comparison.
- Drills assume the harness prelude (`runner/harness.py`, `runner/harness.sh`), and the page shows that
  prelude. What a drill needs beyond it is declared in its own `setup` (`import numpy as np`, the
  `df` a drill reads), prepended to the source and shown above the editor. No drill is skipped for a
  missing package: the python runtime installs numpy and pandas from Alpine's `community`.
- A `typescript` drill is **valid TypeScript**: the harness holds no compiler, so a drill never grades
  a type error — it grades what the erased JavaScript prints. The static side lives in the QCM and
  the fiches, where inference, narrowing and the strict flags are asked instead of executed.
- Tone: direct, dense, `tu`, no marketing, no emoji. No school vocabulary either — no `réviser`,
  `cours`, `leçon`: the product keeps knowledge active, it does not teach or revise. Inline code in
  backticks — the `Inline` component renders them.
- Under 640 px, tables become stacked cards: keep the column count low.

## Localisation

- `messages/fr.json` + `messages/en.json`, one flat key each, compiled by Paraglide into
  `src/lib/paraglide/` (generated). Both key sets must match exactly; `pnpm run check` fails otherwise.
- The locale is a route parameter, never a guess: pages pass `{ locale: lang }` to every message call.
- French is the base locale. Write the French first, then translate it — an English item is a
  translation, not a rewrite: same claims, same numbers, same tone.
- Never translate: code, API names, identifiers, slugs, `solution`, `setup`.
- Stable terminology: corps → body, tranche → slice, portée → scope, indice → hint, jeton → token,
  leurre → decoy, cheatsheet in both languages — no « fiche », no « sheet » — clé → key. Keep `QCM`
  in French and `quiz` in English.

## Runtimes

The sandbox runs a real interpreter, never a fake one. `unkernel` boots Alpine (Linux compiled to
WebAssembly) and the toolchain comes from `.apk` files the site serves itself: no new WASM SDK, no
server, no proxy.

- An interpreter is a `TrackRuntime` (`src/lib/runtime/types.ts`): `id`, `label`, `bytes`, and a
  `load()` that dynamically imports a module implementing `RuntimeModule` (`onProgress`, `boot`,
  `runFree`, `runDrill`, `stop?`). Nothing in `src/routes/` knows about it — the progress window,
  the cache and the retry are already generic.
- The module reports a stage id and a `RuntimeFailure` **code**. Sentences live in `messages/*.json`
  and are looked up through `runtimeFailureLabel`: a French or English string in the runtime is a bug.
- Assets live outside the build, behind `PUBLIC_RUNTIME_BASE_URL`, and are cached in Cache Storage
  keyed by `runtime/manifest.json`'s version. What the host needs (kernel, image, apk index) is pinned
  by version **and** sha256 in `src/lib/runtime/assets.json`; what a track installs is pinned in
  `src/lib/tracks/<slug>/runner/packages.json`. `scripts/fetch-runtime.mjs` reads both and writes the
  per-file sizes the progress bar needs — adding an interpreter never edits that script.
- The apk indexes are **committed snapshots**, in `src/lib/runtime/apk-index/<repo>/<arch>/`: Alpine
  rewrites them whenever any package of the branch is rebuilt, so a build that fetched them would
  break for a package no track uses. `prepare:runtime` verifies a snapshot against its pin and copies
  it where the guest's mirror serves it. To bump one, check the delta first (unpack the old and the
  new `APKINDEX`, confirm that no package named in a `runner/packages.json` changed version), then
  replace the snapshot and its sha256 in `src/lib/runtime/assets.json`. If a package did change, bump
  that package's file name and hash in the track that pins it too, or `apk add` would resolve a
  version the site does not serve.
- The manifest is shared by every track, so a runtime reports the sum of **its own** files
  (`totalBytes` in `src/lib/runtime/base.ts`), never `manifest.total`.
- Budget: ≤ 80 MB on the first visit; above that, ask the operator before adding it. `go` is the
  one accepted exception, at ~136 MB: `apk add go` pulls `gcc`, `binutils` and `musl-dev` (115.3 MB
  of packages, no flag skips them), plus 8.3 MB of build cache.
- A toolchain that cannot compile, or compiles far too slowly, can ship **the cache it would have
  built**. `src/lib/tracks/<slug>/runner/warm.json` declares both the recipe and a published copy of
  its result, pinned by sha256: `prepare:runtime` downloads that copy — named after the toolchain
  version, so a new one is never stale — and `pnpm run warm <slug>` reruns the recipe in the guest
  by hand, when the toolchain or the recipe changes. Go needs it: a cold `go build` costs five
  minutes in the guest, a warm one three seconds, and those five minutes were paid by every
  deployment that rebuilt the cache instead of downloading it.
- `unkernel`'s SDK is MIT but the kernel bundle is **GPL-2.0** (Linux, BusyBox): keep
  `THIRD-PARTY.md` next to it, it names the source of every component.
- The harness contract is stable across languages: `{solution, examples}` on stdin, one JSON line out
  (`pass`, `fail`, `manual`). A run is killed after 15 s (20 s in react and node, where a drill may
  wait on a timer or a stream; 40 s in python, where the drill's own `setup` may import pandas),
  never queued.
- **A drill runs on a harness kept warm in the guest.** Starting the framework, not the drill, is what
  a run used to cost: natively one Django run is 18 ms of interpreter, 109 ms of `django.setup()` and
  81 ms of schema for 1 ms of drill, and the guest multiplies all of it. So the harness takes
  `--serve`: it spawns once per boot through `DrillSession` (runtime/session.ts, `vm.spawn({ pty:
false })`), reads one request per line and answers one line, and every run is isolated inside it —
  a fresh namespace (python, bash subshell), a fresh `vm` context (javascript, typescript), a fresh
  document and program module (react), a fresh database copied from the seeded template (django).
  `--free` never goes through the session: the sandbox writes rows and must not meet a drill's state.
  A run that misses its deadline kills the session instead of reusing it; a session that ends between
  two runs (a drill that calls `exit()`, a heap over its ceiling) is respawned once.
  The **one-shot mode stays the harness contract** (`pnpm run verify:<slug>` runs it, so the same file
  proves both modes agree); `--prelude` and `--free` are untouched by the session. A track warms what
  its runs would otherwise pay: python imports numpy and pandas before the handshake, so the first
  pandas drill no longer costs the ~10 s import either.
  Two tracks are outside it, by nature rather than by omission: a `sql` drill runs one `sqlite3`
  process per example (the guest cannot emit JSON, the page grades, and a fresh `:memory:` database
  per example is what isolates it), and `go` compiles its program per run — the warm `GOCACHE` is
  what pays there, not a session.
- **The drills page executes answers**: it wraps the typed body with the track's `drillSource` and
  calls the same `runDrill` as the sandbox. The verdict is the output the interpreter printed, so a
  drill waits for the interpreter and says so; `pnpm run verify:<slug>` proves the drills run before
  they are handed over.
- A toolchain that cannot emit JSON (SQLite's CLI) grades **in the page**, inside its own kernel: the
  `RuntimeModule` interface is unchanged, the guest runs raw commands. The convention is documented
  in that track's `drills/helpers.ts`.
- An expected value that is not a literal grades nothing: the harness answers `manual` and the page
  shows it without a verdict. `verify:django` fails on a `manual` whose expected value is not a note
  (`-- …`); the other `verify:*` scripts still filter on `fail` only, so a drill is still rewritten to
  return a literal rather than left ungraded.
- When part of a framework has no apk (DRF for `django`), that part lives in the QCM and the
  cheatsheet, and the drills stay on the layer the guest really runs (`JsonResponse`, status codes,
  payload validation). A theme is never left without drills, and no interpreter is emulated to get
  them.
- A track also declares its editor: `editorLanguage` (a highlight.js grammar name, registered in
  `src/lib/highlight.ts`) and `sandboxStarter` (the code the editor holds before a keystroke).
- `django` runs the ORM in the same python guest: `py3-django` from `community` (+5.8 MB of
  packages, 36.4 MB on a first visit alone, 5.8 MB for a visitor who already cached the `python3`
  apks). The guest also receives a fixture project (`runner/project/shop/`), and the harness builds
  the schema once then wraps **each example in a rolled-back transaction**: recreating four tables per
  example would cost more than the drill, a savepoint costs nothing.
- `typescript` reuses the `javascript` guest rather than a new one: same Alpine image, and a
  `runner/packages.json` that pins the same `nodejs` files, so a first visit downloads **0 MB** more
  (same URLs, same Cache Storage entry). It is still a second `TrackRuntime` with its own
  `runner/kernel.ts`, because what runs inside the guest differs: Node 24 erases the types
  (`--input-type=module-typescript --experimental-transform-types`, so an `enum` compiles instead of
  raising `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`), and `runner/harness.mjs` erases the solution and
  every example with `stripTypeScriptTypes(..., { mode: 'transform' })` before V8 sees them. No
  compiler is vendored and no build step is added: the eraser is the engine's own. No gate compares
  the package pins, and the same `nodejs` list is now written in five files (`javascript`,
  `typescript`, `node`, `express`, `react`), so a node bump touches all five together.
- **npm is not an apk**: a framework track commits `runner/package.json` +
  `runner/package-lock.json`, declares the archive in `runner/npm.json` (`file`, `sha256`), and
  `scripts/fetch-npm.mjs` builds it once at `prepare:runtime` with `npm ci`: entries sorted, owner and
  mtime zeroed, gzip without name or timestamp, so the archive is byte-reproducible and the pin means
  something on a machine that never had the tree. A hash mismatch stops `prepare:runtime` with the new
  hash to pin; it never ships a tree nobody vouched for. The guest downloads the archive from the
  same routed mirror apk uses and unpacks it. The archive is named `*.tar.gz.bin` for the reason the
  apk index is: a host that serves a `.gz` with `Content-Encoding: gzip` would hand the guest the
  inflated file. GNU tar is required to normalise the tree; the script says so when it is missing.
- `node` is the `javascript` guest without the language: same image, same `nodejs` pins, **0 MB** more,
  and its own harness because what runs inside differs. A drill there is a whole ES module, so the
  harness does not interpret the answer itself: it writes one module (grading helpers, then the
  solution, then one probe per example), imports it, and reads its report back from a file. The
  report is flushed after every probe and every printed line, which is what keeps a top-level throw,
  a rejected promise or a `process.exit()` reportable; and an example expecting an exception that is
  answered with a value is a `fail`, not a `manual` — a `manual` is not wrong to the page.
- `bash` is not BusyBox `ash`: its `runner/packages.json` installs `bash` and `jq` (~1.2 MB, ~10.6 MB
  with the shared guest) because the track teaches `[[ ]]`, arrays and `${v//a/b}`, which `ash`
  rejects. `jq` keeps the Python harness protocol (`{solution, examples}` JSON) for a shell script
  that sources the solution and compares stdout. The applets stay BusyBox: no `find -printf`, no
  `grep -P`, no `xargs -d` in any drill or fiche.
- `go` compiles inside the guest: Linux has no Go REPL and no `eval`, so a drill is one program —
  the answer inside its signature, then a `main` that runs one example — compiled once and run once
  per example. Examples are statements (`fmt.Println(Sum(2, 3))`), never expressions: the harness
  cannot evaluate one.
- Modern browsers only (JSPI). The page checks support before downloading anything.

## Styling

Tailwind v4, utilities in markup, design tokens in `@theme` (`src/app.css`). `eslint-plugin-better-tailwindcss`
is pointed at `src/app.css` and reports non-canonical classes (`max-w-[44rem]` → `max-w-176`): run
`pnpm run lint:fix` rather than hand-editing. Two classes are ours and not Tailwind's — `prose` and
the `.hljs-*` set — and the files that use them say so with a file-level disable. The highlight.js
theme lives in `src/app.css`, one palette per surface: a `pre` keeps the dark code background in
both colour schemes, code on the page background (the drills' token chips) follows the scheme.

## Git and parallel sessions

Several agent sessions can work on this repo at once. `/home/riko/workspace/grasp-stack` on `main` is
the **shared** checkout and must stay clean.

- one unit of work per session, one branch, one worktree (`/home/riko/workspace/worktrees/<name>`);
- in the shared checkout, only reading is allowed, plus — if the operator asked for it — a single
  atomic claim commit touching one backlog file (`TRACKS.md`), verified with
  `git status --porcelain` before and after;
- never `checkout`, `switch`, `reset`, `stash`, `clean`, `pull`, `push`, `commit -a` or `add -A` in
  the shared checkout, and never run `install`/`dev`/`build`/`check` there: they rewrite ignored
  build state;
- once §11 is green, land the branch yourself: `git merge --no-ff` into `main`, push, remove the
  worktree;
- commits: English, conventional (`feat(<track>): …`, `refactor(runtime): …`, `docs(agents): …`), one
  per phase at least;
- a shared-code change (types, registry, i18n seam, components, `check-data.ts`) lands **once, in its
  own commit**, before any content fanout — never hidden inside a content commit.

## Writing a track

The backlog lives in `TRACKS.md` at the repo root: `javascript`, `typescript`, `node`, frameworks,
ORMs… in dependency order. The session brief is `PROMPT.md`, also at the root: phases, gates, lane
discipline and the shape of the final report. This file wins where the two differ.

**Do not start a track without the operator asking for it.** When they do: claim the line in
`TRACKS.md` (one atomic commit, that file only), work in an isolated worktree on `track/<slug>`,
verify, then land it on `main` (merge `--no-ff`, push) — or hand it over when the operator asked to
review first.

Volume has two tiers, and `TRACKS.md` records which one a track reached:

- **floor**, what a track needs to be mergeable: 10 themes, at least 12 questions and 4 drills each
  (120 questions, 40 drills);
- **target**, a complete track: 30 questions and 6 drills per theme (300, 60), plus 3-5 value
  generators.

Below the floor a track is not done; `bash` sits on the floor, `sql` on the target, `python` above
both. More themes are allowed, thinner ones are not: 8 solid themes beat 10 hollow ones, but a
hollow theme is a hollow page.

A track is implemented, not declared:

- `src/lib/tracks/<slug>/` — `track.ts`, `themes.ts`, `localized.ts`, `cheatsheet/{fr,en}/<theme>.md`,
  `questions/<theme>.ts`, `drills/<theme>.ts`, `generators/index.ts`, `runner/` when the sandbox runs it;
- one line in `builders` (`src/lib/tracks/index.ts`), one `runner/packages.json`, one `TrackRuntime`,
  and a `runner/harness.*` for the drills when the toolchain can emit JSON;
- `scripts/verify-<slug>-drills.mjs` and its `pnpm run verify:<slug>`: the drills executed locally,
  through the same `drillSource` and the same harness as the page;
- the `TRACKS.md` line updated with the measured runtime size, `sandbox` yes/no and the tier reached.

`sql` is the worked example of an engine graded in the page, `python` and `bash` of a JSON harness.

## Delegation (pi-subagents)

Authorised, bounded, and the parent session keeps intent, routing, merges and acceptance.

- `scout` for read-only recon, `worker` for writing, `reviewer` for review. No external CLI agents.
- exactly one writer per worktree; a child that needs the same file as another runs after it;
- every brief states: repo, absolute `cwd`, branch, allowed files, decisions already taken, volume,
  success criteria, validation command, output path — and "escalate instead of touching a file
  outside the list";
- children start cold: paste the contract and the content model, never "do theme 3";
- a failed lane stops the wave: report the lane, the command and the failing file. No retry loop.
- a worktree the harness manages is **deleted when the run ends**, branch included, unless the child
  committed. Two lanes lost their files that way. So either the brief says "commit before you reply",
  or the parent creates the worktree itself and passes it as `cwd`. The session transcript still holds
  every `write`/`edit` call, which is how the lost work was recovered (`/tmp/grasp-sql/replay.py`);
  the gates, not the recovery, are what accepted it.
- a reviewer without a shell reports static findings only. Ask for execution tools when the review
  must run commands, and say in the brief which claims have already been machine-checked.

## Don'ts

- no new dependency without a written justification;
- no server, no API key, no persistence, no analytics, no cookies;
- no fake interpreter, no emulated output, no "coming soon" page shipped;
- no drill graded by comparing its text with the reference: the answer is executed;
- no placeholder content, no `TODO` in a cheatsheet, no dead code;
- no rewriting the `python` track while adding another one: same counts, same pages, same sandbox;
- no silent scope change: if a decision is needed, raise it and stop.
