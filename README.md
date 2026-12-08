# Grasp Stack

A static, mobile-first practice ground for developers who want to **stay sharp**: themed cheatsheets, a
quiz, hinted drills and a real interpreter in the page — one language at a time, in French or English.

> Stay a dev. Stay sharp.

**The premise.** An LLM writes more and more of the code; reading it, understanding what it does and
spotting what is wrong is what stays yours. This is not a course — it keeps the reflexes alive: read a
cheatsheet, decode a behaviour, write a snippet body from its hints, run it for real.

Stack: SvelteKit 3 + Svelte 5 runes, strict TypeScript, Vite, `@sveltejs/adapter-static`, Tailwind
CSS v4 (utilities in markup, design tokens in `@theme`), Paraglide JS for the messages, `marked` for
the markdown, `highlight.js` for code (the sandbox editor, the drills), ESLint + Prettier. No backend, no persistence,
and **a ~2 MB build**: the interpreters live outside it (see _Runtimes_).

## Tracks

A **track** is one language, platform or framework, with its own themes, content, data and
interpreter. Everything lives under one URL prefix per track:

| URL                                | Content                                                   |
| ---------------------------------- | --------------------------------------------------------- |
| `/`                                | redirects to `/fr/`                                       |
| `/<locale>/`                       | language (track) chooser: `fr` or `en`                    |
| `/<locale>/python/`                | track home: counts, how to use it                         |
| `/<locale>/python/cheatsheet/`     | 15 themed cheatsheets, one markdown file each             |
| `/<locale>/python/qcm/`            | 531 curated questions + value-randomised variants         |
| `/<locale>/python/drills/`         | 131 short snippets written from **two progressive hints** |
| `/<locale>/python/sandbox/`        | a real Python 3 in the page (unkernel / WASM)             |
| `/<locale>/sql/cheatsheet/`        | 10 themed cheatsheets                                     |
| `/<locale>/sql/qcm/`               | 300 curated questions + variants                          |
| `/<locale>/sql/drills/`            | 60 queries written from **two progressive hints**         |
| `/<locale>/sql/sandbox/`           | a real `sqlite3` in the page (same guest)                 |
| `/<locale>/bash/cheatsheet/`       | 10 themed cheatsheets                                     |
| `/<locale>/bash/qcm/`              | 120 curated questions + variants                          |
| `/<locale>/bash/drills/`           | 40 functions written from **two progressive hints**       |
| `/<locale>/bash/sandbox/`          | a real bash 5 in the page (same guest, `bash` + `jq`)     |
| `/<locale>/javascript/cheatsheet/` | 10 themed cheatsheets                                     |
| `/<locale>/javascript/qcm/`        | 128 curated questions + variants                          |
| `/<locale>/javascript/drills/`     | 40 functions written from **two progressive hints**       |
| `/<locale>/javascript/sandbox/`    | a real Node 24 in the page (same guest)                   |
| `/<locale>/node/cheatsheet/`       | 10 themed cheatsheets                                     |
| `/<locale>/node/qcm/`              | 120 curated questions + variants                          |
| `/<locale>/node/drills/`           | 40 functions written from **two progressive hints**       |
| `/<locale>/node/sandbox/`          | a real Node 24 as a platform (same guest)                 |
| `/<locale>/express/cheatsheet/`    | 10 themed cheatsheets                                     |
| `/<locale>/express/qcm/`           | 120 curated questions + variants                          |
| `/<locale>/express/drills/`        | 40 routes written from **two progressive hints**          |
| `/<locale>/express/sandbox/`       | a real Express 5 on the Node guest (+0.7 MB)              |
| `/<locale>/typescript/cheatsheet/` | 10 themed cheatsheets                                     |
| `/<locale>/typescript/qcm/`        | 130 curated questions + variants                          |
| `/<locale>/typescript/drills/`     | 40 functions written from **two progressive hints**       |
| `/<locale>/typescript/sandbox/`    | a real Node 24 that erases the types (same guest)         |
| `/<locale>/go/cheatsheet/`         | 10 themed cheatsheets                                     |
| `/<locale>/go/qcm/`                | 120 curated questions + variants                          |
| `/<locale>/go/drills/`             | 40 functions written from **two progressive hints**       |
| `/<locale>/go/sandbox/`            | a real Go 1.26 in the page (same guest)                   |
| `/<locale>/django/cheatsheet/`     | 10 themed cheatsheets                                     |
| `/<locale>/django/qcm/`            | 122 curated questions + variants                          |
| `/<locale>/django/drills/`         | 40 functions written from **two progressive hints**       |
| `/<locale>/django/sandbox/`        | a real Django 5.2 on the Python guest (+5.8 MB)           |

One build, one deploy, one repo: adding a language adds a prefix, not a site.

## Locales

Two locales, `fr` (default) and `en`, both prefixed in the URL: `/fr/python/drills/`
and `/en/python/drills/` are the same page, prerendered twice. The header switcher
keeps the current page when it swaps the prefix, and every page declares
`<link rel="alternate" hreflang>` for both locales.

- **Interface text** is a [Paraglide JS](https://paraglidejs.com/) message catalogue:
  `messages/fr.json` and `messages/en.json`, one flat key each, `{name}` placeholders.
  The Vite plugin compiles them into typed message functions under
  `src/lib/paraglide/` (generated, git-ignored); pages call
  `m['qcm.title']({ ...params }, { locale: lang })` and import `m` from
  `src/lib/i18n/index.ts`, the only i18n seam. Paraglide falls back to the base
  locale for a missing key, so `pnpm run check` compares the two key sets and
  fails the moment they drift — a missing `en` string never ships silently.
- **Content** stays next to the track, one folder per locale for the cheatsheets
  (`cheatsheet/fr/`, `cheatsheet/en/`), and one file per theme for the questions
  and drills: the prose is per-locale inside the file (`{ fr, en }`), the code is
  written once.
- **Never translated**: code, API names, identifiers, `solution`, `signature`,
  `setup`, `examples`, and the answer index of a question.
  Only prose changes: cheatsheets, `prompt`, `title`, `hints`, `why`, labels.
- A cheatsheet missing in a locale falls back to French: `pnpm run check` lists every one
  of them. The interface and the question/drill prose cannot fall back: both
  locales are required.

```bash
pnpm run i18n             # compile messages/{fr,en}.json (also run by dev/build/check)
pnpm run check            # structure + bilingual data, warnings for untranslated cheatsheets
STRICT=1 pnpm run check   # same, but a missing cheatsheet fails the check
```

Adding a string means adding the same key to both message files: the check fails as
soon as they drift.

## Types

Every file under `src/` is TypeScript and `strict: true`, components included (`<script lang="ts">`).
`src/lib/types.ts` holds the data contract — `Localized`, `Theme`, `Question`, `Drill`, `Track` — so
the table under "Add a language" is checked instead of described:

- a **seed** (`QuestionSeed`, `DrillSeed`) is what a content module exports: prose as `{ fr, en }`,
  code written once.
- the **flat** form (`Question`, `Drill`) is what a page renders: the prose has been resolved for
  the locale of the page.
- `q()` and `d()` reject a half-translated entry at import time, and `buildTrack()` returns a
  `Track`, so a missing key in the contract is a compile error.

```bash
pnpm run check:types   # svelte-check, no emit
```

`scripts/check-data.ts` runs through Node's native type stripping: no `ts-node`, no build step.

## Commands

```bash
pnpm install

pnpm run dev          # http://localhost:5173, serves the runtime assets too
pnpm run build        # writes the site to build/ (a few MB, no interpreter)
pnpm run build:full   # same, but ships static/runtime/ inside build/ (~28 MB)
pnpm run preview      # serves build/ locally (no /runtime: use build:full to try the sandbox)

pnpm run i18n         # compiles the message catalogue into src/lib/paraglide/
pnpm run check        # validates the question and drill data, for every track and locale
pnpm run check:types  # svelte-check: types of every module, component and script
pnpm run verify:sql   # runs every SQL drill example through the local sqlite3
pnpm run verify:python  # same for Python: python3 + the track's harness.py
pnpm run verify:bash    # same for bash: bash + jq + the track's harness.sh
pnpm run verify:javascript  # same for JavaScript: node + the track's harness.mjs
pnpm run verify:node    # same for Node.js: the same harness, run on the host
pnpm run verify:express # same for Express: the harness, from the pinned npm tree, on the host
pnpm run verify:typescript  # same for TypeScript: node erases the types, the same harness grades
pnpm run verify:react   # same for React: the npm tree unpacked, React rendered into jsdom
pnpm run verify:go      # same for Go: the host's go toolchain + the track's harness.go
pnpm run verify:django  # same for Django: the host's Django 5.2 + the track's harness.py
pnpm run lint         # ESLint: correctness, a11y, and Tailwind class hygiene
pnpm run lint:fix     # same, fixing what can be fixed
pnpm run format       # Prettier on the source

pnpm run prepare:runtime   # fetches the interpreter assets (also run by dev/build)
```

`pnpm run lint` is what keeps the Tailwind classes canonical: `max-w-[44rem]` is reported as
`max-w-176`, `tab-size` shorthand issues, duplicate or conflicting utilities, unknown classes
(`eslint-plugin-better-tailwindcss`, pointed at `src/app.css` so it compiles the real class list).

`pnpm install` pulls `unkernel` (pinned), `prepare:runtime` copies its SDK and downloads the kernel,
the Alpine image and every track's `.apk` files into `static/` (git-ignored; 10 MB to 132 MB per
track on a first visit). `dev` and `build` run it automatically, so a fresh checkout only needs
`pnpm install && pnpm run dev`. One track cannot be downloaded: Go's build cache, which costs five
minutes to compile in the guest, so `prepare:runtime` builds it once (see "Sandbox (real Go)").

## Add a language

The routes and components under `src/routes/[lang]/[track]/` are language-agnostic: they read everything
from the track registry. To add a language:

1. **Create `src/lib/tracks/<lang>/`** with the same shape as `python/`:

   ```
   track.ts                 buildTrack(lang) -> the object the pages consume
   themes.ts                [{ slug, title: { fr, en }, blurb: { fr, en } }]
   cheatsheet/<locale>/     one markdown file per theme, <slug>.md (first `# heading` is stripped)
   questions/               one module per theme with questions, exporting `questions`
   drills/                  one module per theme with drills, exporting `drills`
   generators/index.ts      optional: randomised question variants, exporting `generateQuestions`
   runner/                  the sandbox module: kernel.ts + packages.json (see _Runtimes_)
   ```

2. **Export the same surface from `buildTrack(lang)`** — it is the contract the pages rely on:

   | Key                                            | Used by                                    |
   | ---------------------------------------------- | ------------------------------------------ |
   | `slug`, `label`, `tagline`, `blurb`, `runtime` | header, chooser, home, `<title>`, sandbox  |
   | `editorLanguage`, `sandboxStarter`             | the sandbox editor: grammar + initial code |
   | `themes`, `themeMap`, `themeLabel`             | cheatsheet, QCM chips, drills filter       |
   | `questions`, `byTheme`, `levelRank`            | QCM                                        |
   | `generateQuestions`, `shuffleOptions`          | QCM (variants)                             |
   | `drills`, `drillsByTheme`, `drillIndent`       | drills, sandbox                            |
   | `drillSource`, `drillStarter`                  | drills, sandbox                            |

   `python/track.ts` builds it, and the `Track` type in `src/lib/types.ts` is the contract
   `svelte-check` enforces.

3. **Register it** in `src/lib/tracks/index.ts`: add it to `builders`. That single map drives
   the chooser, the header, the 404 guards, `entries` and `pnpm run check`. Then classify it and give
   it an icon in `src/lib/tracks/catalog.ts` and `src/lib/tracks/icons.ts`: the home page groups the
   grid by `language` / `platform` / `framework` / `orm`, and `pnpm run check` fails on a track that
   is neither classified nor drawn.

4. **Give it a runtime** if the sandbox should execute that language: export a `runtime` of type
   `TrackRuntime` (`src/lib/runtime/types.ts`) — an `id`, a `label`, the bytes of its first download,
   and a `load()` that dynamically imports the module — and list the `.apk` files it installs in
   `runner/packages.json` (see _Runtimes_). Two more keys describe its editor: `editorLanguage`, the
   highlight.js grammar name, and `sandboxStarter`, the code the editor holds before a keystroke.
   Nothing else changes: the sandbox page, the progress window and the cache are already generic.

5. **Ship its drill verifier**: `scripts/verify-<lang>-drills.mjs` and a `verify:<lang>` entry in
   `package.json`, modelled on the ones that exist. It wraps each drill's solution in
   `drillSource` and runs every example against a local interpreter — the same door the drills page
   uses — so a track's drills are run on a real engine instead of being taken on trust. `pnpm run
check`, which must stay runnable without a local interpreter, keeps the content rules.

Volume follows the two tiers of `TRACKS.md`: 10 themes with at least 12 questions and 4 drills each
(120/40) to be mergeable, 30 and 6 each (300/60) to be complete.

Nothing else to touch: no route, no component, no script knows a language by name.

## Adding content to a track

Paths below are relative to `src/lib/tracks/<lang>/`. Content is written **once**, for both
locales: a string shared by the two languages stays a plain string, and only the wording that
actually differs becomes a `{ fr, en }` object. `localized(value, lang)` resolves it, and the
factories reject a half-translated entry at import time.

### A question

In `questions/<theme>.ts`:

```js
q(
	'moyen',
	{ fr: 'Que vaut `-7 % 3` ?', en: 'What is `-7 % 3`?' },
	['2', '-1', '1', '-2'], // code: identical in both locales
	0,
	{ fr: 'Le modulo suit le signe du diviseur.', en: 'Modulo follows the sign of the divisor.' },
	{ mono: true }
);
```

Signature: `q(level, prompt, options, answerIndex, explanation, extra)`.
`level` is `'facile' | 'moyen' | 'difficile'`; `mono: true` renders the options as code.
An option is a string when both locales read the same (`'42'`, `'True'`), or a `{ fr, en }` pair when
the wording differs (`{ fr: 'Lève ValueError', en: 'Raises ValueError' }`).
Options are shuffled at session start, so the stored index only has to be correct, not random.

### A drill

In `drills/<theme>.ts`:

```js
d({
	level: 'moyen',
	title: { fr: 'Somme des paires', en: 'Pair sums' },
	signature: 'def pair_sums(xs):', // context line, empty for a full declaration
	prompt: {
		fr: 'Renvoie la somme de chaque paire consécutive.',
		en: 'Return the sum of each consecutive pair.'
	},
	examples: [['pair_sums([1, 2, 3])', '[3, 5]']],
	solution: 'return [a + b for a, b in zip(xs, xs[1:])]', // the body, shared
	hints: [
		{ fr: 'Les paires se forment sans index.', en: 'The pairs form without an index.' },
		{
			fr: 'Un décalage du même tableau donne les voisins : `zip`.',
			en: 'The same list shifted gives the neighbours: `zip`.'
		}
	],
	why: {
		fr: 'zip(xs, xs[1:]) fabrique les paires voisines sans index.',
		en: 'zip(xs, xs[1:]) builds the neighbouring pairs without an index.'
	}
});
```

`title`, `prompt`, `hints` and `why` are prose; `setup`, `signature`, `examples` and `solution` are
code and are written once for every locale.

- `solution` is the reference answer. With a `signature`, it is the body of the declaration: the
  reader types the body, `drillSource` puts it back inside the signature. Checking an answer **runs**
  it, so any spelling that returns the same values passes.
- `hints` holds exactly two nudges, revealed one at a time: the first orients (the strategy, the trap
  to avoid), the second names the tool. A hint never gives the solution — `pnpm run check` fails one
  whose plain text is the solution — and never paraphrases `why`, which explains the trap after the
  attempt.
- `setup` is the code the answer reads but never shows: the imports (`import numpy as np`) and the
  values (`df = pd.DataFrame({...})`). It is prepended to the reference source and shown above the
  editor.
- `tags` is optional and holds labels the drills page filters on: `['new']` gathers the batch a track
  has just gained behind its own chip, next to the theme chips. It is code, not prose: one label
  serves both locales.

Each example is `[input, expected]`, and `expected` is what the interpreter prints, character for
character: `NULL` for SQL's missing value, `repr()` in Python, stdout in bash, the value in
JavaScript, what the statement prints in Go. Two examples per drill, one nominal and one edge case, both graded: an expected value that
is not a literal (`array([...])`, a sentence) gets no verdict, so write the expression so it returns a
plain value. A drill is only written when both hold:

```bash
pnpm run check            # two hints, a solution, two examples, a hint that is not the answer
pnpm run verify:<lang>    # the examples pass through the real engine
```

### A theme

1. Add an entry to `themes.ts` (`slug`, `title`, `blurb`, each per locale).
2. Add `cheatsheet/fr/<slug>.md` and `cheatsheet/en/<slug>.md`.
3. Add `questions/<slug>.ts` exporting `questions`, registered in `questions/index.ts`.
4. Optionally add `drills/<slug>.ts` exporting `drills`, registered in `drills/index.ts`.

## Runtimes

An interpreter is a **track-level module**, not a page detail:

```
lib/runtime/
  types.ts        TrackRuntime, RuntimeModule, RuntimeProgress, RuntimeFailure
  base.ts         where the assets live ($app/env/public), Cache Storage, byte-counted fetch
  state.svelte.ts the one booted interpreter, shared reactive state, retry
  apk-index/      the two Alpine index snapshots, committed (see below)
lib/tracks/python/runner/kernel.ts   the Python implementation
```

Adding an interpreter is implementing `RuntimeModule` — `onProgress`, `boot`, `runFree`, `runDrill`,
and optionally `stop` — and exposing it from the track:

```ts
export const runtime: TrackRuntime = {
	id: 'sql',
	label: 'SQLite 3',
	bytes: 11_000_000,
	load: async () => (await import('./runner/kernel.ts')).default
};
```

What you get without writing anything else:

- **Lazy**: `load()` is a dynamic import, so the module and its assets never touch a page that does
  not need them, and never enter the initial bundle.
- **Downloaded on entering the track** (`[track]/+layout.svelte`, after hydration), with a window
  that reports the stage, the current file and the bytes, and a retry button on failure.
- **Cached** in Cache Storage, keyed by the manifest version, with old versions pruned.
- **Translated**: the module reports a `RuntimeFailureCode` and a stage id; the sentences live in
  `messages/{fr,en}.json`, never in the runtime.
- **Out of the build**: assets are served from `PUBLIC_RUNTIME_BASE_URL`, deleted from `build/` by
  `scripts/prune-runtime.mjs` unless you ask for `build:full`.

`scripts/fetch-runtime.mjs` fetches everything the guest may ask for, from two kinds of descriptor, so
a second interpreter never edits it:

```
src/lib/runtime/assets.json            the host: the kernel, the Alpine image, and the pins of the
                                       two index snapshots
src/lib/runtime/apk-index/<repo>/<arch>/APKINDEX.tar.gz.bin
                                       the indexes themselves, committed: Alpine rewrites them
                                       whenever any package of the branch is rebuilt
src/lib/tracks/<track>/runner/packages.json
                                       the .apk files that track installs (sha256)
src/lib/tracks/<track>/runner/npm.json
                                       a framework's npm tree, built from its committed lock
src/lib/tracks/<track>/runner/warm.json
                                       an asset no host ships: its published copy, pinned by
                                       sha256, plus the recipe that regenerated it (Go's cache)
```

The indexes are copied from the repository, not fetched: they are mutable upstream — a rebuild of
any package in `main` or `community` changes them — so a build that downloaded them would break for a
package no track uses. `prepare:runtime` verifies the committed copy against its pin and places it
where the guest's own mirror serves it. Everything else is downloaded (pinned by version **and**
sha256), and the script writes
`runtime/manifest.json` — the version the browser keys its cache on, and the size of every file the
progress bar needs — and prints what each track transfers on a first visit. The manifest is shared by
every track; a runtime reports the sum of its own file list (`totalBytes` in `lib/runtime/base.ts`),
so entering SQLite first counts ~10 MB, not the union.

## Sandbox (real Python)

`/python/sandbox/` runs **a real Linux and a real Python 3** in the page. Nothing is emulated at the
Python level:

1. `python/runner/kernel.ts` loads the vendored `unkernel` SDK (Linux 7 compiled to WebAssembly;
   Alpine aarch64 user space runs on an emulated CPU with real page tables) and boots the Alpine
   image. The module is behind `runtime.load()`, a dynamic import: it never loads on a page that
   does not need it.
2. `apk add python3` installs Python from `alpine/**/*.apk`. Those 17 files are
   served by the site itself: `fetchRoutes` answers the guest's `dl-cdn.alpinelinux.org` requests
   from our own origin, and `kernel.ts` switches apk to plain HTTP first. No network, no proxy, no
   server: the site stays purely static.
3. The guest writes the fixtures and `harness.py` to `/tmp/drills`, then runs `python3` for each
   execution (`exec`, with an `AbortSignal` so a runaway loop is killed).

The editor (`lib/components/CodeEditor.svelte`) is a transparent textarea over a highlighted `<pre>`
(highlight.js, one grammar per track, registered once in `lib/highlight.ts`), with a synced
line-number gutter; `Tab` indents, and its height follows the number of lines within a fixed range.
The drills page highlights with the same module: the declaration, the examples and the solution
read like the sandbox the answer runs in.

The harness gets `{"solution": ..., "examples": ...}` on stdin and prints one JSON line: per example
`pass` (repr or float match), `fail`, or `manual` when the expected value is a note rather than a
Python value (`fichier écrit`). Drills assume the imports their answers never show (`Counter`,
`Path`, `date`, …): the harness loads a documented prelude, shown in the page, and a drill that needs
more (`import numpy as np`) declares it in its own `setup`.

Limits to know about:

- **~61 MB on first use**, cached in Cache Storage afterwards (`lib/runtime/base.ts`), so a second
  visit boots from disk. The _install_ is repeated at each page load (~3 s) because the guest's disk
  is in memory; there is no persistence.
- **Downloaded when you enter the track**, not when you reach the sandbox: a small window reports
  the stage, the file being transferred and the bytes, and can be dismissed (it keeps loading).
- **Modern browsers only**: JSPI is required (Chrome/Edge 137+, Firefox 153+, Safari 27+). The page
  checks support before downloading anything.
- **numpy 2.4 and pandas 3.0 are installed**: they live in Alpine's `community` repository, so the
  runtime serves two repositories instead of one (+18.1 MB). A drill that needs them says so in its
  `setup` (`import numpy as np`, a `df`), and importing pandas in the guest takes about 10 s, which
  is why the python track kills a run after 40 s instead of 15 s.
- **40 s per run** in python (15 s in the other tracks): a hanging program is killed (SIGKILL) and
  the sandbox stays usable.
- The guest runs as root in `/tmp/drills`; changing it would only add friction.

## Sandbox (real SQLite)

`/sql/sandbox/` boots the same Linux guest, installs the `sqlite` package (1.1 MB, its `readline`
dependency included) and runs the real `sqlite3` command-line tool: the engine production uses, not
a parser that imitates one.

- **Free run**: the editor's script goes to `sqlite3 -batch :memory:` with `.headers on` and
  `.mode box` prepended, so `select 1;` prints a table. A script that sets its own `.mode` still
  wins — dot commands run in order.
- **Drills**: a drill is a whole script — `signature` declares the tables and their rows, `solution`
  is the query. Each example is one `sqlite3` run against a **fresh in-memory database**, so a
  drill that writes never leaks its state into the next case. An example's `setup` is injected at the
  script's `-- data` marker — after the declared tables, before the query — which is how the edge
  case changes the data the query sees. `NULL` prints as `NULL` (`.nullvalue`) so it stays
  distinguishable from an empty string.
- **Grading happens in the page**, not in the guest: the SQLite CLI emits no JSON. Rows are compared
  after trimming trailing spaces; `error: <message>` means the script must fail, `-- <note>` means
  "look, no verdict". The `RuntimeModule` contract is unchanged — `runDrill(source, examples)` still
  returns the same `DrillReport`.
- **~10 MB on first use**, 15 s per run, same browser requirement (JSPI) and same cache.
- `PRAGMA foreign_keys` is per connection and off by default: the sandbox enables nothing, so a
  drill that relies on it says so.

## Sandbox (real bash)

`/bash/sandbox/` boots the same Linux guest and installs the `bash` package (1.2 MB with `jq`,
`oniguruma` and `readline`) — a real bash 5.3, not BusyBox's `ash`: the track teaches
`[[ ]]`, arrays and `${v//a/b}`, which `ash` rejects.

- **Free run**: the editor's script goes to `bash -s`, so it behaves like a dropped snippet. A
  runaway loop is killed after 15 s like everywhere else.
- **Drills**: a drill is a function. `signature` is its opening line (`count_lines() {`), `solution`
  is the body, and the page closes the brace before running it. Each example is a command line
  calling the function, compared on **stdout** (trailing newlines stripped); an expected value
  starting with `~` is a note, reported as `manual`.
- **The harness is a shell script** (`runner/harness.sh`): it sources the candidate solution once,
  then evaluates each example in a subshell. `jq` is installed in the guest so it reads the same
  `{solution, examples}` JSON as the Python harness — one protocol, every language.
- **~10.6 MB on first use** (the kernel and image are shared; the bash packages add ~1.2 MB), then
  the Cache Storage entry every track uses.
- **BusyBox applets, not GNU coreutils**: `find -printf`, `grep -P` and `xargs -d` do not exist. The
  fiches and the drills stay inside what the guest ships.

## Sandbox (real Node.js)

`/node/sandbox/` boots the same guest and installs the same `nodejs` packages as the `javascript`
track: nothing more is downloaded, and the cache entry is the same. The language is already there;
this track is about the platform.

- **Free run**: the editor's script goes to `node --input-type=module`, so it is an ES module, like a
  `.mjs` file: `import`, top-level `await`, real timers, streams, the filesystem.
- **Drills** go through `runner/harness.mjs`, which does not interpret anything itself: it writes one
  module — grading helpers, the solution, then one probe per example — imports it, and reads the
  report back from a file. So a drill can `await`, open a stream, write a temp file, and the
  solution's own stdout cannot interleave with the protocol line. Every printed line and every probe
  flushes the report as it goes, which is what makes a solution that throws at its top level, or
  calls `process.exit`, still report what it printed.
- **An example is an expression, awaited** before it is graded; the expected value is what the
  harness prints (`"ok"`, `42`, `[1,2]`, `undefined`), or an error name the example must raise
  (`TypeError`).
- **0 MB on top of the `javascript` track**, and `pnpm run verify:node` runs every drill through the
  same harness on the host.

## Sandbox (real Express)

`/express/sandbox/` boots the `javascript` guest and installs the same `nodejs` packages, then
unpacks one more asset: the Express tree, **0.7 MB**. npm is not an apk, so the guest cannot install
it itself — the site serves the tree the way it serves the `.apk` files.

- **The tree is pinned twice.** `runner/package.json` + `runner/package-lock.json` are committed, so
  `npm ci` resolves the same versions with the same integrity hashes on any machine;
  `scripts/fetch-npm.mjs` packs the result into one byte-reproducible tarball (entries sorted, owner
  and mtime zeroed, gzip without name or timestamp) and checks it against the `sha256` in
  `runner/npm.json`. A tree that changed stops `prepare:runtime` with the new hash to pin.
- **The guest downloads it from the site's own mirror**, the one apk already talks to, and unpacks it
  at `/tmp/app/node_modules`; `runner/npm.json`'s file is stored as `*.tar.gz.bin`, because a static
  host that serves a `.gz` with `Content-Encoding: gzip` would hand the guest the inflated file.
- **Free run**: the editor's script is written next to `node_modules` and run as an ES module, so
  `import express from 'express'` resolves like in a project. There is no port and no network in the
  guest: a drill builds an app, and the harness sends one request **in process**.
- **Drills**: a drill registers what an app needs (`export function users(app) { … }`). The harness
  writes one module per run — Express, the `request(routes, { method, url, headers, body })` helper,
  the solution, one probe per example — imports it and reads its report back from disk. `request`
  builds the app, awaits `routes(app)`, mounts an `IncomingMessage`/`ServerResponse` pair over an
  in-memory socket and returns `{ status, headers, text, json }`; a request nobody answers gets
  Express' own 404 page, an error nobody handles its 500.
- **`pnpm run verify:express`** unpacks the same tarball on the host and runs every drill through the
  same harness: no npm, no network, the artifact the guest uses.

## Sandbox (real TypeScript)

`/typescript/sandbox/` boots the same guest and installs the same `nodejs` packages as the
`javascript` track: nothing more is downloaded. What differs is how node is asked to run the code.

- **Node 24 erases the types itself.** Free runs go to `node --input-type=module-typescript
--experimental-transform-types`, so `enum` and `namespace` are compiled instead of rejected; no
  compiler, no build step, and what runs is the JavaScript that is left.
- **Drills** go through `runner/harness.mjs`, which erases the solution and every example with
  `stripTypeScriptTypes(..., { mode: 'transform' })` and grades what the erased code prints: `pass`,
  `fail`, or `manual` when the expected value is a note. A drill is always valid TypeScript, so the
  verdict is the runtime's, never the compiler's.
- **The static side lives in the QCM and the fiches**: a drill shows what the eraser leaves behind,
  a question asks what the compiler infers.
- **0 MB on top of the `javascript` track**: same packages, same cache entry, and `pnpm run
verify:typescript` typechecks every drill body and runs its examples on the host.

## Sandbox (real Django)

`/django/sandbox/` boots the shared Linux guest, installs `python3` and then `py3-django` from
Alpine's `community` repository (+5.8 MB of packages, 36.4 MB on a first visit), and runs a real
Django 5.2 inside it. Nothing is emulated: the ORM, `QuerySet`, transactions and the sqlite3 file
are the framework's own.

- **The guest receives a tiny project** (`runner/project/`): the `shop` app with four models
  (`Author`, `Publisher`, `Tag`, `Book`) and six fixture rows. A drill imports `Book` by name instead
  of declaring a schema, and the cheatsheet shows the same models.
- **Drills** go through `runner/harness.py`, which configures the settings, builds the schema with
  `schema_editor` and seeds it once per run, then wraps **each example in a transaction it rolls
  back**: an example that writes rows never decides the verdict of the next one, and nothing has to
  be rebuilt between two of them. `--prelude` prints what a drill may import (the models, `Sum`,
  `Q`, `F`, `transaction`, the HTTP layer), `--free` runs the sandbox editor on the seeded database.
- **Django REST Framework has no apk**, so it is not in the guest: DRF lives in the QCM and in its
  cheatsheet, and the drills of the `api` theme work on the Django layer underneath (`JsonResponse`,
  `request.body`, status codes, payload validation), which is what decides the body when a
  serializer is wrong. Every drill of that theme runs in the guest.
- **Measured, then pinned**: `apk add --simulate python3 py3-django` in the guest lists 25 packages,
  each one fetched, hashed and pinned in `runner/packages.json`; `prepare:runtime` reports 36.4 MB
  on a first visit, and the `python3` apks are the same URLs the `python` track already caches, so a
  visitor who practised Python pays 5.8 MB, not 36.
- **`pnpm run verify:django`** runs every drill example through the same harness on the host, and
  fails on a `manual` verdict: an expected value that is not a literal grades nothing.

## Sandbox (real React)

`/react/sandbox/` boots the same guest and installs the same `nodejs` packages as the
`javascript` track, then unpacks one more asset: React 19, React DOM and jsdom, **5.5 MB**, as one
pinned npm tarball built from the track's committed lockfile (see _Sandbox (real Express)_ for the
mechanism). The guest and the `nodejs` pins are shared, so a reader who visited `javascript`
downloads only the React tree.

- **The DOM is jsdom, not a mock.** React DOM is the browser renderer, and a drill about effects,
  events or reconciliation needs a document to render into. The harness installs jsdom's document as
  the globals React DOM reads, flushes updates with React's own `act`, and gives each probe a clean
  page.
- **A drill is a component** — `export function Counter() {` — and an example mounts it into a view:
  `mount(h(Counter))` returns `container`, `text()`, `html()`, `find(css)`, `findAll(css)`,
  `click(css)`, `type(css, value)`, `submit(css)`, `key(css, key)`, `rerender(element)`,
  `flush(ms)` and `unmount()`. Everything that touches the page is async and already wrapped in
  `act()`, so `await v.click('button')` reads the DOM after React has finished with it.
- **No JSX, no compiler.** There is no build step in the guest: drills call `h` (`createElement`),
  which is exactly what JSX compiles to, and the fiche says so. Hooks, `Suspense`, `lazy`,
  `createPortal`, `memo`, `useImperativeHandle`, `renderToString` and `hydrateRoot` are all the real
  packages, in scope.
- **Free run** goes through the same harness (`--free`): the editor's module gets `h`, the hooks,
  `mount` and a real DOM, and prints what the page printed.
- **`pnpm run verify:react`** unpacks the same tarball on the host and runs every drill through the
  same harness: 60 drills, no npm, no network.

## Sandbox (real Go)

`/go/sandbox/` boots the same Linux guest and installs the `go` package from Alpine's `community`
repository — a real toolchain, 1.26, compiled for arm64 like the rest of the guest.

- **Free run**: the editor's program goes to a file and through `go run`, so it behaves like a
  dropped `main.go`. A runaway program is killed after 40 s.
- **Drills**: a drill is a function. `signature` is its opening line
  (`func Sum(xs []int) int {`), `solution` is the body, and the page closes the brace. Go has no
  `eval`, so an example is a **statement** — `fmt.Println(Sum([]int{1, 2}))` — and the expected value
  is what it prints, character for character, trailing newline aside.
- **The harness compiles** (`runner/harness.go`): it writes one program — the answer inside its
  signature, then a `main` that switches on the example index — compiles it once with `go build`, and
  runs it once per example, so each case gets clean stdout. A compiler error is the verdict, with
  Go's own message.
- **~136 MB on first use**: 4.9 MB kernel, 4.0 MB image, 3.0 MB of apk indexes, 115.3 MB of
  packages (`go` pulls `gcc`, `binutils` and `musl-dev` — `apk` has no way to skip them, and cgo
  needs them), and 8.3 MB of build cache.
- **The build cache is shipped**, because a cold `go build` spends five minutes compiling the
  standard library inside the guest; warm, it takes three seconds. `runner/warm.json` pins the
  published copy — the `runtime` release of this repository, sha256 checked at `prepare:runtime` —
  and the guest unpacks it before the first compile. `pnpm run warm go` reruns the recipe in the
  guest when the toolchain or the recipe changes. A new Go version is a new file name, so the cache
  is never stale.
- **`GOOS`/`GOARCH` are the guest's**: `linux/arm64`, `CGO_ENABLED=0`. A drill that needs cgo is out
  of scope, and `go test` does not exist here: the harness runs the compiled binary.

> > > > > > > main

## Deploy

`pnpm run build` produces plain static files: deploy `build/` anywhere.

The interpreters are **not** in it. `PUBLIC_RUNTIME_BASE_URL` (declared in `src/env.ts`, documented in `.env.example`) says where the browser fetches them:

| Situation                    | What to do                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| One directory, simplest      | `pnpm run build:full` → `build/` already contains `runtime/`; deploy it whole                              |
| Small site, assets elsewhere | upload `static/runtime/` to a CDN or an object store, set `PUBLIC_RUNTIME_BASE_URL=https://…/` and rebuild |
| Local sandbox                | nothing: `pnpm run dev` serves `/runtime/` from `static/runtime/` (range requests included)                |

### Vercel

`vercel.json` is committed, so importing the GitHub repository is the whole setup — no setting to
adjust in the dashboard:

| Setting         | Value                                                                      |
| --------------- | -------------------------------------------------------------------------- |
| Install Command | `pnpm install --frozen-lockfile`                                           |
| Build Command   | `pnpm run build:deploy`                                                    |
| Output          | `build`                                                                    |
| Framework       | `null` — Vercel must serve `build/` as-is, not run its own SvelteKit build |

`build:deploy` is `fetch-runtime` + `vite build` in one script, with no `pre`/`post` hook: it behaves
the same under npm, pnpm or bun, and a deployment never depends on lifecycle support.

That deploys one directory where `/runtime/` sits next to the pages, so the sandbox works on the
first visit. Caching is already wired: `/runtime/*` is `immutable` (asset URLs carry the manifest
version), `/runtime/vendor/*` and `manifest.json` revalidate, `/_app/immutable/*` is `immutable`.

**Bandwidth.** The Hobby plan includes 100 GB a month, and a first visit to a track downloads between
10 MB (`sql`, `bash`) and 136 MB (`go`, toolchain and build cache included; 61 MB for `python`, numpy
and pandas included; 36 MB for `django`): `build:full` covers roughly 730 to 10 000 first visits. The Cache Storage means a returning visitor downloads nothing. To remove the ceiling: publish `static/runtime/` to something with free egress
(Cloudflare R2, Backblaze B2 behind Cloudflare, GitHub releases behind jsDelivr), set
`PUBLIC_RUNTIME_BASE_URL` in the Vercel project, and switch the build command to `pnpm run build` for
a ~2 MB deployment. That base must let the browser read the files cross-origin
(`Access-Control-Allow-Origin`) and support range requests for `alpine.erofs`.

### Anywhere else

| Host                            | What to do                                                             |
| ------------------------------- | ---------------------------------------------------------------------- |
| nginx / Apache / any web server | copy `build:full`'s output and serve it (directory indexes are enough) |

No base path is needed: SvelteKit emits relative URLs, so the same build works from the domain root
or from any sub-directory.
All pages are prerendered with `trailingSlash: 'always'`, so URLs end with `/` and map to
`<route>/index.html`. `/` is a real page holding a meta refresh to `/fr/`: a static host
cannot answer with a redirect, so the default locale is picked in the browser.

## License

MIT — see [LICENSE](LICENSE). It covers the code **and** the content: the cheatsheets, the 531 questions,
the 131 drills, both locales.

The name **Grasp Stack** and the `{}` mark are the author's, and are not covered by this license: a
fork is welcome, under its own name.

The interpreter assets are not part of this repository and keep their own licenses. unkernel's SDK
is MIT, but the kernel bundle it boots is **GPL-2.0** (Linux 7.3 and BusyBox 1.37.0). Deploying
`static/runtime/` — `pnpm run build:full`, or the same directory on a CDN — means distributing that
binary, so keep `runtime/vendor/unkernel/THIRD-PARTY.md` next to it: it names the source of every
component it carries, which is what the GPL asks for. The Alpine packages keep their own licenses
too: SQLite is public domain, its `sqlite3` CLI needs `readline` (**GPL-3.0-or-later**), and ncurses is
X11.

## Project layout

```
src/
  app.css                       Tailwind entry: @theme tokens (light/dark), base, .prose
  app.html
  routes/
    +page.svelte                meta-refresh to /fr/
    +layout.svelte              header, nav, FR/EN switcher, hreflang, footer
    [lang]/
      +layout.ts                rejects an unknown locale (404)
      +page.svelte              track chooser
      [track]/
        +layout.ts              rejects an unknown track (404)
        +layout.svelte          remounts the tree when the locale or track changes
        +page.svelte            track home
        cheatsheet/             theme list + [slug] pages
        qcm/                    session setup, runner, review screen
        drills/                 list, filter, tap-to-build runner
        sandbox/                real interpreter: editor, drill loader, execution
  lib/
    i18n/
      index.ts                  the seam: locales, getLocale, localeHref, m, level labels
    runtime/
      types.ts                  TrackRuntime, RuntimeModule, progress and failure codes
      base.ts                   PUBLIC_RUNTIME_BASE_URL, manifest, Cache Storage, fetch with progress
      state.svelte.ts           the booted interpreter, shared state, retry
    paraglide/                  generated from messages/{fr,en}.json (git-ignored)
    tracks/
      index.ts                  registry: trackSlugs, getTrack, tracksFor, trackEntries, trackHref
      python/
        track.ts                buildTrack(lang): the track object pages consume
        themes.ts               single source of truth for the 14 themes, per locale
        cheatsheet/<locale>/    one markdown file per theme
        localized.ts            resolve a { fr, en } value, reject a half translation
        questions/              curated QCM, one module per theme, both locales inside
        generators/index.ts     randomised variants (same trap, different values)
        drills/                 drills with a solution and two hints, one module per theme
        runner/kernel.ts        boots unkernel, installs Python, runs code in the guest (RuntimeModule)
        runner/harness.py       the example runner
        runner/fixtures.json    files the drills read (a.txt, data.json, data/...)
        runner/packages.json    the .apk files this track installs, pinned by sha256
      sql/
        track.ts, themes.ts, localized.ts, questions/, drills/, generators/   the same shape
        runner/kernel.ts        installs sqlite3, runs free SQL and grades drills in the page
        runner/marker.ts        the `-- data` line between a drill's tables and its query
        runner/packages.json    sqlite3, readline, ncurses
      node/
        track.ts, themes.ts, localized.ts, questions/, drills/, generators/   the same shape
        runner/kernel.ts        the javascript guest (same packages, same cache), own harness
        runner/harness.mjs      writes one ES module per run: helpers, solution, one probe per example
        runner/packages.json    the same nodejs pins as javascript: nothing more to download
      express/
        track.ts, themes.ts, localized.ts, questions/, drills/, generators/   the same shape
        runner/kernel.ts        the node guest + the npm tree unpacked at /tmp/app
        runner/harness.mjs      one ES module per run: Express, request(), the solution, the probes
        runner/npm.json         the pinned tarball of the tree (package-lock.json is committed)
        runner/packages.json    the nodejs pins, as javascript: nothing more from apk
      django/
        track.ts, themes.ts, localized.ts, questions/, drills/, generators/   the same shape
        runner/kernel.ts        the python guest + py3-django, the project written at /tmp/drills
        runner/harness.py       configures Django, seeds the schema, one rolled-back transaction per example
        runner/project/shop/    the fixture app: four models and the six rows every drill starts from
        runner/packages.json    python3, py3-django, asgiref, sqlparse, tzdata: 25 pins
      react/
        track.ts, themes.ts, localized.ts, questions/, drills/, generators/   the same shape
        runner/kernel.ts        the node guest + React, React DOM and jsdom at /tmp/app
        runner/harness.mjs      jsdom globals, act(), mount(), one probe per example; --free for the editor
        runner/npm.json         the pinned React 19 tarball (package-lock.json is committed)
        runner/packages.json    the nodejs pins, as javascript: only the 5.5 MB of React to download
    random.ts                   seeded RNG, shared
    inline.ts                   inline code segments in a prompt, shared
    highlight.ts                one highlight.js instance, its grammars and their theme
    types.ts                    the data contract: Localized, Question, Drill, Theme, Track
    components/Button.svelte    the shared control: button or link, 3 variants, 2 sizes
    components/Chip.svelte      filter chip, styled by aria-pressed
    components/Badge.svelte     level tag (facile / moyen / difficile)
    components/Markdown.svelte  markdown -> .prose HTML
    components/Inline.svelte    prose with `backtick` code spans
    components/RuntimeWindow.svelte  the interpreter download/error window
    components/CodeEditor.svelte  textarea over a highlighted <pre>
src/env.ts                      declared environment variables (PUBLIC_RUNTIME_BASE_URL)
src/hooks.server.ts             writes <html lang> at prerender time
scripts/check-data.ts           data validation, message parity, every track and locale
scripts/fetch-runtime.mjs       downloads the interpreter assets from the descriptors + manifest.json
scripts/prune-runtime.mjs       keeps them out of build/
scripts/verify-<lang>-drills.mjs  one per track: solution -> script -> a real local interpreter
scripts/verify-sql-drills.mjs   the SQL one: SQLite's CLI emits no JSON, so the page grades
scripts/verify-javascript-drills.mjs  the JS one: every drill through the sandbox harness
scripts/verify-node-drills.mjs  the Node one: the ESM harness, every drill through it
scripts/verify-express-drills.mjs  the Express one: the pinned npm tree unpacked, the same harness
scripts/fetch-npm.mjs           builds and verifies a track's npm tree, byte-reproducibly
scripts/verify-typescript-drills.mjs  the TS one: tsc --strict on every drill body, then the harness
scripts/verify-react-drills.mjs  the React one: the npm tree unpacked, React DOM rendered into jsdom
scripts/verify-go-drills.mjs   the Go one: harness.go built with the host's toolchain
scripts/warm-runtime.mjs       downloads the published Go build cache, or rebuilds it by hand
```

## Mobile design notes

- A drill shows its setup and its signature, then asks for the body: the reader types it, and
  `drillSource` puts it back inside the declaration. Enter carries the current indentation over and
  opens a new level after `:` or `{`, which is the part a phone keyboard cannot do.
- A drill offers two hints, revealed one at a time: the first orients (the strategy, the trap to
  avoid), the second names the tool. Neither is the solution, and neither repeats `why`, which
  explains the trap once the answer is in.
- Checking an answer executes it through the track's interpreter and grades the output, not the
  spelling: a second spelling of the same query passes because it returns the same rows.
- Markdown tables become stacked cards under 640 px instead of horizontally scrolling grids.
- Everything is server-prerendered, so the content works before JS hydrates.
