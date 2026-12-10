---
name: next-pr
description: Implement the next unchecked item from docs/ROADMAP.md as one micro change (≤5 files, ≤~200 lines), leave it UNCOMMITTED for the owner's local review, and only commit + open the PR after explicit approval. Use when the user says "next", "next PR", "continue", names a roadmap item, or says "approved".
---

# Next micro PR

Follow `CLAUDE.md`. One roadmap item per run, never more.

## 0. Is this an approval?

If the user is approving the change already sitting in the working tree ("approved",
"looks good, raise it"), skip to **§6 Commit & open the PR**. Otherwise start at §1.

## 1. Preconditions

1. `gh pr list --state open --author @me`. If a PR is still open, **stop** and ask the
   user to merge it first. **Never stack branches** (stacked PRs once merged into a
   branch instead of `main` and had to be re-landed).
2. `git switch main && git pull --ff-only`, then delete the merged local branch.
3. `git status` must be clean. If not, stop and ask.

## 2. Pick the item

- Use the item the user named, otherwise the first unchecked `- [ ]` line in `docs/ROADMAP.md`.
- Read its branch name and concepts. For UI items re-read `docs/DESIGN_NOTES.md` and
  look at `docs/design/attendly-dashboard.png`.
- If it can't fit in 5 files / ~200 lines, split it into `NNa`, `NNb` in the roadmap
  (in this change) and implement only the first. The roadmap tick counts as a file.

## 3. Implement

- `git switch -c <branch-from-roadmap>`.
- Touch only what the item needs. No drive-by refactors or reformatting of other files.
- Styling: semantic tokens only, `cn()`, shadcn components added on demand
  (`npx shadcn@2.10.0 add <name>`: v2 = Tailwind v3; then Prettier-format the file and
  check the CLI installed every import it uses).
- State ownership: server data → TanStack Query; filters → Redux; UI prefs → Zustand.
- **New packages:** before keeping one, check it ships no native `.node` binary
  (`find node_modules -name "*.node" -not -path "*rollup*"`); Windows blocks them
  here. Prefer pure-JS / WASM alternatives.
- Add or update tests when the item has logic.
- Tick the item's box in `docs/ROADMAP.md` (`- [x]`).

## 4. Verify (run what exists so far)

`npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test -- --run`, `npm run build`.
For UI items, start a dev server on a spare port (`npx vite --port 5179 --strictPort`),
check it renders without errors, then stop it. Don't touch the user's own server on :5173.
Size: `git add -N <new files> && git diff --stat -- . ':!package-lock.json'` must show
≤5 files and ≤~200 lines.

## 5. Stop for local review (do NOT commit)

Report to the user:
- branch name, a table of files changed and why, size (files / lines)
- what was verified, and how they can verify it (`npm install` if deps changed)
- **"Restart your dev server"** if the change touches `tailwind.config.ts`,
  `postcss.config.js`, `vite.config.ts`, `index.html` or installs a package
- **"Styles explained"** for any CSS or Tailwind classes: what each rule/class does and
  why (don't re-explain basics already covered)
- React concepts practised
Then **stop** and wait for approval.

## 6. Commit & open the PR (only after explicit approval)

- `git add` the specific files (never `git add .`), commit with a Conventional Commit
  message ending with the attribution trailer.
- `git push -u origin <branch>`; `gh pr create --base main` with body sections:
  **What**, **Why** (or **Styles explained**), **React concepts practised**,
  **How to verify**, **Checklist**, then the PR attribution line.
- Report the PR URL and what comes next, then **stop** until the user says it's merged.
