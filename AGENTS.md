# AGENTS.md — Grasp Stack

How to work in this repo. Every rule below matches the code today; a rule that stops matching the
code gets fixed or removed, not kept for comfort.

Global guidelines live in `~/.pi/agent/AGENTS.md`: **talk to the operator in French; write code,
comments, docs, commits and this file in English.** Site content is French **and** English.

## What this repo is

A static, mobile-first practice ground: themed cheatsheets, a quiz, token drills and a real interpreter
in the page. One **track** per language (`python` today), fully prerendered, no backend, no
persistence. `pnpm run build` writes plain files to `build/`.

The product argument, because it decides most copy and content choices: an LLM writes the syntax,
the developer keeps the semantics. Nothing here trains someone to write code faster — it trains the
reading reflexes that let them review, debug and be trusted with code they did not write.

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
pnpm run build:full          # same + static/runtime/ inside build/ (~29 MB)
```

**Done means:** `pnpm run check`, `pnpm run check:types`, `pnpm run lint` and `pnpm run build` all green,
`pnpm exec prettier --check .` clean, and the expected pages present under `build/`.

Never weaken a gate to make it pass. `scripts/check-data.ts` is the data gate: extend it to cover a
new rule instead of silencing it. Two of its rules are load-bearing:

- a generator that cannot offer **four distinct options** throws — there is no "none of these
  answers" filler, and a short question must fail the check, not the user;
- a drill's `solution` must equal what its tokens render, exactly.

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
- Everything that is code is written **once** and is identical in both locales: `answer`, `options`
  that are code, `signature`, `examples`, `answer` token sequences, `decoys`, `solution`. Only
  `title`, `prompt`, `why` and `blurb` are prose.
- The correct option goes **first** (`answer: 0`); the QCM shuffles and remaps the index at session
  start. Never write an option order that depends on the locale.
- One trap per item. Ask what surprises someone who reads code without running it; never ask for a
  definition. `why` is one sentence: the idiom or the reason, not a paraphrase of the answer.
- Levels: roughly 40 % `facile`, 45 % `moyen`, 15 % `difficile`. A generator declares the level it
  writes at (`at(level, draw)`), so the level filter keeps working on variants.
- A drill has two examples, one nominal and one edge case, and its tokens must render the reference
  solution exactly. Decoys are real mistakes, not random strings.
- A drill is a **function**: python drills a `def`, bash drills a `name() {`, and the tokens are the
  body — `drillSource` adds the last line (`}`). Examples are then calls, so a solution that prints
  nothing fails instead of passing on an empty comparison.
- Drills assume the harness prelude (`runner/harness.py`), and the page shows that prelude. Anything
  outside it stays token-only — that is why `numpy` and `pandas` drills never reach the sandbox.
- Tone: direct, dense, `tu`, no marketing, no emoji. Inline code in backticks — the `Inline`
  component renders them.
- Under 640 px, tables become stacked cards: keep the column count low.

## Localisation

- `messages/fr.json` + `messages/en.json`, one flat key each, compiled by Paraglide into
  `src/lib/paraglide/` (generated). Both key sets must match exactly; `pnpm run check` fails otherwise.
- The locale is a route parameter, never a guess: pages pass `{ locale: lang }` to every message call.
- French is the base locale. Write the French first, then translate it — an English item is a
  translation, not a rewrite: same claims, same numbers, same tone.
- Never translate: code, API names, identifiers, slugs, token sequences.
- Stable terminology: corps → body, tranche → slice, portée → scope, jeton → token, leurre → decoy,
  cheatsheet in both languages — no « fiche », no « sheet » — clé → key. Keep `QCM` in French and `quiz` in
  English.

## Runtimes

The sandbox runs a real interpreter, never a fake one. `unkernel` boots Alpine (Linux compiled to
WebAssembly) and the toolchain comes from `.apk` files the site serves itself: no new WASM SDK, no
server, no proxy.

- An interpreter is a `TrackRuntime` (`src/lib/runtime/types.ts`): `id`, `label`, `bytes`, and a
  `load()` that dynamically imports a module implementing `RuntimeModule` (`onProgress`, `boot`,
  `runFree`, `runDrill`, `stop?`). Nothing in `src/routes/` knows about it — the progress window,
  the cache and the retry are already generic.
- A track also names what the sandbox editor needs: `editorLanguage` (the highlight.js grammar,
  loaded on demand) and `sandboxStarter` (the code it opens with). No language name belongs in
  `src/routes/`.
- The module reports a stage id and a `RuntimeFailure` **code**. Sentences live in `messages/*.json`
  and are looked up through `runtimeFailureLabel`: a French or English string in the runtime is a bug.
- Assets live outside the build, behind `PUBLIC_RUNTIME_BASE_URL`, and are cached in Cache Storage
  keyed by `runtime/manifest.json`'s version. Every asset is pinned by version **and** sha256 in
  `scripts/fetch-runtime.mjs`.
- One asset directory, one guest, several toolchains: `ALPINE_FILES` is the shared pinned set and
  `TRACK_PACKAGES` lists what each installer asks apk for. The manifest carries a per-interpreter
  first-visit total (`runtimes.python` = 25.0 MB, `runtimes.bash` = 10.6 MB), because the progress
  window must not count packages the user will never download.
- Budget: ≤ 80 MB on the first visit; above that, ask the operator before adding it.
- `unkernel`'s SDK is MIT but the kernel bundle is **GPL-2.0** (Linux, BusyBox): keep
  `THIRD-PARTY.md` next to it, it names the source of every component.
- The harness contract is stable across languages: `{solution, examples}` on stdin, one JSON line out
  (`pass`, `fail`, `manual`). A run is killed after 15 s, never queued. How a language grades is its
  own business: python compares `repr`, bash compares stdout with trailing newlines stripped, and an
  expected value starting with `~` is a note graded `manual`.
- Bash is not BusyBox `ash`: the guest installs `bash` and `jq` (~1.7 MB) because the track teaches
  `[[ ]]`, arrays and `${v//a/b}`, which `ash` rejects. The applets around it stay BusyBox, so
  `find -printf`, `grep -P` and `xargs -d` do not exist — never write a drill that needs them.
- Modern browsers only (JSPI). The page checks support before downloading anything.

## Styling

Tailwind v4, utilities in markup, design tokens in `@theme` (`src/app.css`). `eslint-plugin-better-tailwindcss`
is pointed at `src/app.css` and reports non-canonical classes (`max-w-[44rem]` → `max-w-176`): run
`pnpm run lint:fix` rather than hand-editing. Two classes are ours and not Tailwind's — `prose` and
the `.hljs-*` set — and the files that use them say so with a file-level disable.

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
- do not merge your own branch into `main`: hand the merge commands to the operator;
- commits: English, conventional (`feat(<track>): …`, `refactor(runtime): …`, `docs(agents): …`), one
  per phase at least;
- a shared-code change (types, registry, i18n seam, components, `check-data.ts`) lands **once, in its
  own commit**, before any content fanout — never hidden inside a content commit.

## What comes next

`TRACKS.md` at the root is the ordered backlog, one line per track, one session per line. The
original brief still lives outside the repo, in `~/workspace/grasp-stack-mission` (`PROMPT.md` plus
its own older `AGENTS.md` — **this file wins where they differ**). `python` and `bash` are shipped.

**Do not start a track without the operator asking for it.** When they do: claim the line, work in
an isolated worktree on `track/<slug>` outside this checkout, verify, and hand over the merge
commands.

What a new track needs, for reference: `src/lib/tracks/<slug>/` (`track.ts` exporting `slug`,
`label`, `tagline`, `editorLanguage`, `sandboxStarter` and `buildTrack`, `themes.ts`,
`localized.ts`, `cheatsheet/{fr,en}/<theme>.md`, `questions/<theme>.ts`, `drills/<theme>.ts`,
`generators/index.ts`, `runner/` when the sandbox runs it), one line in `builders`, one
`TrackRuntime`, and its package closure in `scripts/fetch-runtime.mjs`. Volume per track: 8-10
themes, ~120 curated questions, 3-5 generators, ~40 drills, each in both locales.

## Delegation (pi-subagents)

Authorised, bounded, and the parent session keeps intent, routing, merges and acceptance.

- `scout` for read-only recon, `worker` for writing, `reviewer` for review. No external CLI agents.
- exactly one writer per worktree; a child that needs the same file as another runs after it;
- every brief states: repo, absolute `cwd`, branch, allowed files, decisions already taken, volume,
  success criteria, validation command, output path — and "escalate instead of touching a file
  outside the list";
- children start cold: paste the contract and the content model, never "do theme 3";
- a failed lane stops the wave: report the lane, the command and the failing file. No retry loop.

## Don'ts

- no new dependency without a written justification;
- no server, no API key, no persistence, no analytics, no cookies;
- no fake interpreter, no emulated output, no "coming soon" page shipped;
- no placeholder content, no `TODO` in a cheatsheet, no dead code;
- no rewriting the `python` track while adding another one: same counts, same pages, same sandbox;
- no silent scope change: if a decision is needed, raise it and stop.
