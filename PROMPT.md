# PROMPT.md — implementing the next track

Paste this file into a new session, or point the session at it. Accepted variants at the end of the
request: `implement the next language` (default), `implement <slug>` (forces the line),
`implement <slug> in plan only` (§10).

The report you hand back is written in French; everything committed — code, comments, docs, commit
messages, this file — is in English. Site content is French **and** English.

## 0. Mission

Implement **one** new track in `grasp-stack`: a language, a platform, a framework or an ORM, with its
themes, its bilingual cheatsheet, quiz and drills, its real runtime when the budget allows, and its
line in the registry. The work happens in a dedicated **git worktree**, on a dedicated branch. You do
not merge unless the operator asks for it: you hand over a verified branch and the merge commands,
or you merge when they said so.

The repo is shared: another session may be working in the main checkout right now.

## 1. Safety: the shared checkout

Paths, to confirm at session start:

- main checkout: `/home/riko/workspace/grasp-stack` (`main`) — **shared**;
- your worktree: `/home/riko/workspace/worktrees/grasp-stack-<slug>`;
- your branch: `track/<slug>`.

In the main checkout you may do exactly two things:

1. read it (`git log`, `git show`, `git status`, reading files);
2. the _claim commit_ of your backlog line (§2), touching `TRACKS.md` and nothing else.

Forbidden in the main checkout, without exception:

- `git checkout`, `switch`, `reset`, `stash`, `clean`, `commit -a`, `add -A`, `pull`, `push`;
- `pnpm install`, `pnpm run dev`, `build`, `check`: they write `node_modules/`, `build/`,
  `.svelte-kit/`, `static/runtime/`;
- deleting or moving any file, including an untracked one.

The claim must be atomic and provable:

```bash
git -C /home/riko/workspace/grasp-stack status --porcelain > /tmp/grasp-status-before
# edit TRACKS.md, then:
git -C /home/riko/workspace/grasp-stack commit -m "chore(tracks): claim <slug>" -- TRACKS.md
git -C /home/riko/workspace/grasp-stack status --porcelain > /tmp/grasp-status-after
diff /tmp/grasp-status-before /tmp/grasp-status-after   # must be empty
git -C /home/riko/workspace/grasp-stack log -1 --name-only   # must list TRACKS.md only
```

If the diff is not empty, or the commit fails (index locked, HEAD moved, `TRACKS.md` edited by the
other session): **stop and report**. Do not repair the main checkout.

Everything else — edits, runs, gates, commits — happens in your worktree.

## 2. Choosing the line

Source of truth: `TRACKS.md` on `main`. Read it before anything else.

In order:

1. if the request names a slug, take it (even `in-progress`: check `git branch --all` for
   `track/<slug>` first — it may be a resumption);
2. otherwise take the **first `todo` row** whose `track/<slug>` branch does not exist in
   `git branch --all`;
3. if that row is `blocked`, or needs a decision (runtime budget, missing package), bring the row and
   your analysis to the operator and stop;
4. if no `todo` row is left, say so and propose one.

Then: claim (§1), and set the row to `in-progress` **in your branch** as well.

## 3. Worktree and starting gate

```bash
cd /home/riko/workspace/grasp-stack
git fetch --prune 2>/dev/null || true
git worktree add /home/riko/workspace/worktrees/grasp-stack-<slug> -b track/<slug> main
cd /home/riko/workspace/worktrees/grasp-stack-<slug>
pnpm install --frozen-lockfile
pnpm run prepare:runtime      # downloads the git-ignored assets (network)
```

**Starting gate**, before writing a line:

```bash
pnpm run check          # data + message parity
pnpm run check:types    # svelte-check
pnpm run build          # writes build/, lists the pages that must exist
```

If one is red: read the error. If it comes from work in progress on `main`, **do not fix it**: report
the exact error, the command and the file, and wait for a decision. The baseline build also gives you
the page list: `build/fr/<track>/…` and `build/en/<track>/…`.

## 4. Read before writing

**Read the code, not this brief.** If the code contradicts this file, the code wins — and you say so
in the report.

1. `AGENTS.md` — the rules, the gates, the seams, `verify:<slug>`;
2. `README.md` — "Add a language", "Adding content to a track", "Runtimes";
3. `src/lib/types.ts` — `Localized`, `ThemeSeed`, `QuestionSeed`, `DrillSeed`, `DrillCode`, `Track`;
4. `src/lib/tracks/index.ts` — the registry: `builders`, `getTrack`, `requireTrack`, `tracksFor`,
   `trackEntries`;
5. `src/lib/i18n/index.ts` — `m`, `locales`, `getLocale`, `localeHref`, `levelLabel`,
   `runtimeFailureLabel`;
6. `src/lib/tracks/<closest existing track>/track.ts` — `buildTrack(lang)`, memoised; `sql` for a
   page-graded engine, `bash` for a shell harness, `python` for a JSON harness;
7. that track's `drills/index.ts` and `drills/helpers.ts` — `renderTokens`, `normalizeCode`,
   `drillSource`, `drillStarter`, `paletteFor`, `runnableDrillsFor`;
8. `src/lib/runtime/types.ts`, `src/lib/runtime/base.ts`, `src/lib/runtime/assets.json`, and a
   `runner/packages.json` — the interpreter contract and its pins;
9. `scripts/check-data.ts` and `scripts/verify-<slug>-drills.mjs` — what the gates really enforce;
10. `messages/{fr,en}.json` — the catalogue, one flat key set.

## 5. The shape of a track

```
src/lib/tracks/<slug>/
  track.ts              buildTrack(lang), memoised; runtime, editorLanguage, sandboxStarter
  themes.ts             [{ slug, title: { fr, en }, blurb: { fr, en } }]
  localized.ts          the track's `localized()` / assertions
  cheatsheet/{fr,en}/   one markdown file per theme, <slug>.md
  questions/<theme>.ts  one module per theme, both locales in the file, exports `questions`
  drills/<theme>.ts     one module per theme, both locales in the file, exports `drills`
  generators/index.ts   3-5 value generators, or none
  runner/               kernel.ts + packages.json (+ harness.py|sh, fixtures.json)
```

Then: one line in `builders` (`src/lib/tracks/index.ts`), one `TrackRuntime` in `track.ts`, one
`scripts/verify-<slug>-drills.mjs` with its `verify:<slug>` entry in `package.json`.

Rules that keep the seam honest:

- the theme `slug` is the markdown filename and the quiz/drill key: it never changes with the locale;
- ids are computed (`<theme>-<index+1>`), never written by hand;
- a track owns its content and its interpreter helpers; if a shared module has to know a language
  name, the seam is wrong — make it a track export;
- `src/routes/` must never contain a language name, a label or a slug.

## 6. Content rules

**Volume.** Two tiers (`TRACKS.md`): the **floor** to be mergeable — 10 themes, at least 12 questions
and 4 drills each (120/40) — and the **target** — 30 questions and 6 drills per theme (300/60), plus
3-5 generators. No filler: more themes are fine, hollow ones are not.

**Levels.** Roughly 40 % `facile`, 45 % `moyen`, 15 % `difficile`. A generator declares the level it
writes at (`at(level, draw)`), so the level filter keeps working on variants.

**One trap per item.** Ask what surprises someone who reads code without running it; never ask for a
definition. `why` is one sentence: the idiom or the reason, not a paraphrase of the answer.

**A drill is executed, not compared.** The page renders the tokens, wraps them with `drillSource` and
calls `runDrill`: the verdict is what the interpreter printed. So:

- `renderTokens(answer)` must equal `solution` **byte for byte** — the token carries the indentation
  of its line (`'    g[k].append(v)'`) and `pnpm run check` fails otherwise;
- two examples, one nominal and one edge case; an example's expected value is exactly the interpreter's
  output (`NULL` in SQL, `repr()` in Python, stdout in bash);
- decoys are mistakes people really make, not random strings;
- `pnpm run verify:<slug>` runs every drill through a local engine: it must be green before the
  track is handed over;
- drills assume the harness prelude, and the page shows that prelude. What the sandbox cannot install
  stays **token-only**, named in the track (`PACKAGE_THEMES`, `runnableDrills`), never guessed.

**Bilingual.** The English is a **translation of the French item**, never different content: same
theme, same index, same level, same tokens, same `answer`. Only `title`, `prompt`, `why` and `blurb`
are prose; code is written once.

Stable terminology: corps → body, tranche → slice, portée → scope, jeton → token, leurre → decoy,
cheatsheet in both languages — no « fiche », no « sheet » — clé → key. `QCM` in French, `quiz` in
English.

**Tone.** Direct, dense, `tu`, no marketing, no emoji. Inline code in backticks (`Inline` renders
them). One cheatsheet per theme; under 640 px, tables become stacked cards, so keep the column count
low. No dead code in a fiche, no `TODO`.

## 7. Runtime

The sandbox runs a real interpreter, never a fake one. Decide with a measurement, not an estimate:
`apk add --simulate <packages>` inside the guest, then pin the result.

- Budget: **≤ 80 MB** on the first visit. Above that it is the operator's decision, not yours.
- What the host needs (kernel, image, apk index) is pinned by version **and** sha256 in
  `src/lib/runtime/assets.json`; what the track installs is pinned in `runner/packages.json`.
  `scripts/fetch-runtime.mjs` reads both — adding an interpreter never edits that script.
- An interpreter is a `TrackRuntime` (`id`, `label`, `bytes`, `load()` → `RuntimeModule`:
  `onProgress`, `boot`, `runFree`, `runDrill`, `stop?`). The module reports a stage id and a
  `RuntimeFailure` **code**: sentences live in `messages/*.json`, never in the runtime.
- The harness contract is stable: `{solution, examples}` on stdin, one JSON line out (`pass`, `fail`,
  `manual`). A run is killed after 15 s, never queued. The working directory is `/tmp/drills`, and
  `fixtures.json` writes the files the drills read.
- A toolchain that cannot emit JSON (SQLite's CLI) is graded **in the page**, inside its own kernel:
  the `RuntimeModule` interface does not change, the convention is documented in that track's
  `drills/helpers.ts` (`DATA_MARKER` is where an example's setup lands).
- The runtime reports the sum of **its own** files (`totalBytes`), never `manifest.total`.
- `unkernel`'s SDK is MIT, the kernel bundle is **GPL-2.0** (Linux, BusyBox): keep `THIRD-PARTY.md`.
- A track declares its editor: `editorLanguage` (highlight.js grammar, registered in
  `src/lib/highlight.ts`) and `sandboxStarter`.
- Modern browsers only (JSPI). The page checks support before downloading anything.

## 8. Plan, with gates

Never continue past a red gate.

**P0 — Recon** (one or two `scout` subagents, read-only).
Outputs: the exact file list, the exports to preserve, the measured runtime size, a content model
(one fiche, one question module, one drill, the volumes). **Gate:** you can cite every file you will
touch and every export you must keep.

**P1 — Skeleton**, one theme end to end, both locales: `track.ts`, `themes.ts`, `localized.ts`, the
registry line, `cheatsheet/{fr,en}/<theme>.md`, `questions/<theme>.ts` (3 questions),
`drills/<theme>.ts` (1 drill), `generators/index.ts` if the track has variants. **Gate:** `check`,
`check:types`, `build` green; `/fr/<slug>/`, `/en/<slug>/`, cheatsheet, quiz and drills respond; the
`en` fiche is not a fallback of the `fr` one; ids stable. Commit.

**P2 — Runtime**, with the measurement from P0:

- if the toolchain is available and inside the budget: pinned descriptor, `runner/kernel.ts`, the
  harness, `fixtures.json` when needed, `runnableDrills` set to what really runs;
- if not: **token-only, declared**. `runnableDrills` restricted, the sandbox page says why,
  `TRACKS.md` records `sandbox: no`. A fake sandbox is a regression: never.

**Gate:** sandbox FR **and** EN run a real snippet; « Tester les exemples » passes on at least three
drills; an infinite loop is killed; nothing downloads before the user acts; the measured size is
recorded. Commit.

**P3 — Content**, in parallel lanes over disjoint files, in isolated worktrees. The skeleton and the
runtime are committed first, so every lane starts from a clean tree. One writer per worktree, never
two on the same file: split by theme or by surface, and serialise what shares `themes.ts`,
`drills/index.ts` or `questions/index.ts`.

**Gate:** volumes reached, `check` green on the merged tree, `build` green, no missing-translation
warning, and `pnpm run verify:<slug>` green.

**P4 — Review** (two `reviewer` subagents, read-only, plus a coherence pass): the contract, nothing
language-specific in `src/routes/`, `check-data.ts` neither bypassed nor weakened, technical truth of
the traps, FR/EN quality, tokens that render the solution, plausible decoys, divergence between this
brief and the code. **Gate:** every blocking finding handled; the rest listed in the report.

**P5 — Close**: `TRACKS.md` line → `done` with the measured runtime size and the tier reached;
`README.md` updated (page table, volumes, runtime); `AGENTS.md` gains the practices actually followed
— one line each, not a rewrite. **Gate:** the checklist of §11.

## 9. Delegation (`pi-subagents`)

- Roles: `scout` (recon, read-only), `worker` (writing), `reviewer` (read-only). No external CLI
  agents.
- Every parallel writing lane runs in an isolated worktree: one writer per worktree.
- Children start cold: each brief carries the repo, the absolute `cwd`, the branch, the allowed files,
  the decisions already taken (contract, runtime, content model), the volume, the success criteria,
  the validation command, the output path — and "escalate instead of touching a file outside the
  list". Never "do theme 3".
- A worktree the harness manages is deleted when the run ends, branch included, unless the child
  committed: the brief either says "commit before you reply", or the parent creates the worktree and
  passes it as `cwd`.
- A failed lane stops the wave: report the lane, the command and the failing file. No retry loop, no
  switching to another execution mode without agreement.
- Four writers at most at once; coordination and merges stay with you.

## 10. `plan only`

If the request contains `plan only`: run P0, then hand back the plan (files, phases, lanes, ready-to-
paste lane briefs, volumes, the argued runtime decision). No write, no claim commit, no worktree.

## 11. Definition of done

```bash
pnpm run check                              # green on the merged tree
pnpm run check:types                        # green
pnpm run lint                               # green
pnpm exec prettier --check .                # clean
pnpm run build                              # green
pnpm run verify:<slug>                      # every drill through a real engine
test -f build/fr/<slug>/index.html && test -f build/en/<slug>/index.html
test -f build/fr/<slug>/cheatsheet/index.html && test -f build/en/<slug>/cheatsheet/index.html
test -f build/fr/<slug>/qcm/index.html && test -f build/en/<slug>/qcm/index.html
test -f build/fr/<slug>/drills/index.html && test -f build/en/<slug>/drills/index.html
test -f build/fr/python/index.html          # the existing tracks did not regress
```

- [ ] both locales carry the same themes, questions and drills, item by item, ids included;
- [ ] volumes reach the floor, and the tier is written in `TRACKS.md`;
- [ ] no missing-translation warning in the build;
- [ ] `check-data.ts` was neither bypassed nor weakened;
- [ ] every drill listed in `runnableDrills` runs, and every other one is declared token-only;
- [ ] no language name, label or slug in `src/routes/`;
- [ ] the existing tracks are intact: same counts, same pages, same sandbox;
- [ ] no new dependency without a written justification in the report;
- [ ] `README.md`, `TRACKS.md` and `AGENTS.md` are up to date;
- [ ] commits in English, conventional, at least one per phase; worktree `git status` clean;
- [ ] the main checkout did not move after the claim (§1 re-checked).

## 12. Final report (French, short)

1. slug, branch, worktree, number of commits;
2. volumes delivered (themes / questions / drills / generators) and the tier reached;
3. runtime: package, measured size, sandbox yes/no and why;
4. gates: the exact commands run (`check`, `check:types`, `lint`, `build`, `verify:<slug>`), and the
   pages checked;
5. what the reviews found, what was fixed, what stays open;
6. the merge commands, ready to paste:

```bash
cd /home/riko/workspace/grasp-stack
git merge --no-ff track/<slug> -m "feat(<slug>): add the <label> track"
pnpm run check && pnpm run build
git worktree remove /home/riko/workspace/worktrees/grasp-stack-<slug>
```

7. the `TRACKS.md` line to set to `done` after the merge, if you did not already.

## 13. Out of scope

- merging into `main` yourself, pushing, creating a remote;
- rewriting an existing track beyond what its own rules require;
- adding a backend, a database, analytics, cookies, a translation service;
- touching `app.css`, the design tokens or the shared components outside the track's seams;
- adding a second track (one track per session);
- "fixing" the other session's work in progress.
