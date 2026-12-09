---
name: next-pr
description: Implement the next unchecked item from docs/ROADMAP.md as one micro PR (≤5 files, ≤~200 lines), open it on GitHub, then stop for the owner's review. Use when the user says "next PR", "continue", "next step", or names a roadmap item number.
---

# Next micro PR

Follow `CLAUDE.md`. One roadmap item per run, never more.

## 1. Preconditions

1. `git status` must be clean. If not, stop and ask.
2. Check the previous PR has been merged: `gh pr list --state open --author @me`.
   If one is still open, **stop** and tell the user it's waiting for review
   (unless they explicitly named an item to work on in parallel).
3. `git switch main && git pull --ff-only`.

## 2. Pick the item

- Use the item the user named, otherwise the first unchecked `- [ ]` line in `docs/ROADMAP.md`.
- Read its branch name and concepts from that line. Re-read the relevant parts of
  `docs/DESIGN_NOTES.md` and the design image if it's a UI item.
- If the item can't fit in 5 files / ~200 lines, split it: add sub-items
  (`23a`, `23b`) to the roadmap in this PR and implement only the first.

## 3. Implement

- `git switch -c <branch-from-roadmap>`.
- Touch only what the item needs. No drive-by refactors or formatting of other files.
- Styling: semantic tokens only, Google Sans, `cn()`, shadcn components added on demand.
- State ownership: server data → TanStack Query; filters → Redux; UI prefs → Zustand.
- Add or update tests when the item has logic.
- Tick the item's box in `docs/ROADMAP.md` (`- [x]`) as part of this PR.

## 4. Verify (run what exists so far)

`npm run lint`, `npm run typecheck`, `npm test -- --run`, `npm run build`.
For UI items, run the dev server and check the page renders without console errors.
Then count the size: `git diff --stat main` — confirm ≤5 files (lockfile and unmodified
generated shadcn files excluded) and ≤~200 lines. If over, split.

## 5. Open the PR

- Commit with a Conventional Commit message ending with the attribution trailer.
- `git push -u origin <branch>` and `gh pr create --base main` with body sections:
  **What**, **Why**, **React concepts practised**, **How to verify**, **Checklist**,
  then the PR attribution line.
- Report the PR URL and a 2–3 line summary to the user, then **stop**.
