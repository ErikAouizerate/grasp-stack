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

## 3. Worktree

```bash
cd /home/riko/workspace/grasp-stack
git fetch --prune 2>/dev/null || true
git worktree add /home/riko/workspace/worktrees/grasp-stack-<slug> -b track/<slug> main
cd /home/riko/workspace/worktrees/grasp-stack-<slug>
pnpm install --frozen-lockfile
pnpm run prepare:runtime      # downloads the git-ignored assets (network)
```

No gate before writing: the first `pnpm run build` of the session happens when the skeleton exists,
and the only full pass is §11. If a command fails on code you did not write, **do not fix it**: report
the error, the command and the file, and wait for a decision.

## 4. Read before writing

**Read the code, not this brief.** If the code contradicts this file, the code wins — and you say so
in the report.

1. `AGENTS.md` — the rules, the seams, the content contract (this file adds only the session);
2. `src/lib/types.ts` — `Localized`, `ThemeSeed`, `QuestionSeed`, `DrillSeed`, `DrillCode`, `Track`;
3. `src/lib/tracks/index.ts` — the registry: `builders`, `getTrack`, `requireTrack`, `tracksFor`,
   `trackEntries`;
4. `src/lib/i18n/index.ts` — `m`, `locales`, `getLocale`, `localeHref`, `levelLabel`,
   `runtimeFailureLabel`;
5. the closest existing track — `sql` for a page-graded engine, `bash` for a shell harness, `python`
   for a JSON harness: `track.ts`, `drills/index.ts`, `drills/helpers.ts` (`d`, `HINTS`,
   `drillIndent`, `drillSource`, `drillStarter`), `runner/packages.json`;
6. `scripts/check-data.ts` — what the data gate enforces, so your first content pass is valid; and
   `messages/{fr,en}.json`, the catalogue.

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

One line in `builders` (`src/lib/tracks/index.ts`), one `TrackRuntime` in `track.ts`, one
`scripts/verify-<slug>-drills.mjs` with its `verify:<slug>` entry in `package.json` — part of the
track, not follow-up work. The seam rules (stable slug, computed ids, nothing language-specific in
`src/routes/`) are in `AGENTS.md` §Writing a track.

## 6. Content rules

`AGENTS.md` §Content rules owns them: types, traps, hints, levels, examples, bilingual parity, tone.
What a session adds:

- **Volume** is the tier recorded in `TRACKS.md`: **floor** — 10 themes, ≥ 12 questions and ≥ 4 drills
  each (120/40) — **target** — 30 and 6 each (300/60), plus 3-5 generators. No filler: a hollow theme
  is a hollow page, whatever the count says.
- **The English is a translation of the French item**, never different content: same theme, same
  index, same level, same tokens, same `answer`.
- **Every drill runs**: `Track.runtime` is required and the page calls the same `runDrill` as the
  sandbox. A toolchain that does not fit is a `blocked` line in `TRACKS.md`, never a hidden mode.

## 7. Runtime

The sandbox runs a real interpreter, never a fake one. The contract — `TrackRuntime`,
`RuntimeModule`, the harness protocol, the asset pins, the in-page grading caveat — is
`AGENTS.md` §Runtimes: read it once, when P2 starts. What this session decides:

- with a measurement, not an estimate: `apk add --simulate <packages>` in the guest, then pin;
- budget **≤ 80 MB** on the first visit; above that it is the operator's decision, not yours;
- if the toolchain cannot run inside the budget, the line stays `blocked` in `TRACKS.md`: that is
  the operator's decision. A fake sandbox is a regression: never.

## 8. Plan

The plan is the shape of the work, not a list of checkpoints: verification happens once, at handover
(§11).

**P0 — Recon** (one `scout`, read-only). Outputs: the exact file list, the exports to preserve, the
measured runtime size, a content model (one fiche, one question module, one drill, the volumes).

**P1 — Skeleton**, one theme end to end, both locales: `track.ts`, `themes.ts`, `localized.ts`, the
registry line, `cheatsheet/{fr,en}/<theme>.md`, `questions/<theme>.ts` (3 questions),
`drills/<theme>.ts` (1 drill), `generators/index.ts` if the track has variants. Commit.

**P2 — Runtime**, with the measurement from P0: pinned descriptor, `runner/kernel.ts`, the harness,
`fixtures.json` when needed, and the drills running through it. Commit.

**P3 — Content**, in parallel lanes over disjoint files, in isolated worktrees. The skeleton and the
runtime are committed first, so every lane starts from a clean tree. One writer per worktree, never
two on the same file: split by theme or by surface, and serialise what shares `themes.ts`,
`drills/index.ts` or `questions/index.ts`.

**P4 — Review** (one `reviewer`, read-only): the contract, nothing language-specific in `src/routes/`,
`check-data.ts` neither bypassed nor weakened, technical truth of the traps, FR/EN quality, tokens
that render the solution, plausible decoys, divergence between this brief and the code. Blocking
findings are fixed, the rest goes in the report.

**P5 — Close**: `TRACKS.md` line → `done` with the measured runtime size and the tier reached;
`README.md` updated (page table, volumes, runtime); `AGENTS.md` gains a line for a practice the
session actually established. Then §11, once.

## 9. Delegation (`pi-subagents`)

`AGENTS.md` §Delegation owns the rules (roles, one writer per worktree, brief content, no retry
loop). For this track: one `scout` at P0, writers split by theme and file at P3, one `reviewer` at
P4; coordination and merges stay with you.

## 10. `plan only`

If the request contains `plan only`: run P0, then hand back the plan (files, phases, lanes, ready-to-
paste lane briefs, volumes, the argued runtime decision). No write, no claim commit, no worktree.

## 11. Definition of done

One pass, on the merged tree, at handover:

```bash
pnpm run check            # data + message parity
pnpm run check:types      # svelte-check
pnpm run build            # the pages exist: build/{fr,en}/<slug>/{,cheatsheet,qcm,drills}/index.html
pnpm run verify:<slug>    # only if the session touched drills
```

`pnpm run lint`, `pnpm exec prettier --write .` are housekeeping, not a verdict: run them when the
files are final.

- [ ] both locales carry the same items, ids included; the tier reached is in `TRACKS.md`;
- [ ] `check-data.ts` was neither bypassed nor weakened;
- [ ] the existing tracks are intact: same counts, same pages;
- [ ] no new dependency without a justification in the report;
- [ ] `README.md`, `TRACKS.md`, `AGENTS.md` up to date; conventional commits; worktree clean;
- [ ] the main checkout did not move after the claim (§1 re-checked).

## 12. Final report (French, short)

1. slug, branch, worktree, number of commits;
2. volumes delivered (themes / questions / drills / generators) and the tier reached;
3. runtime: package, measured size, sandbox yes/no and why;
4. what was run (§11) and what stayed untested;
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
