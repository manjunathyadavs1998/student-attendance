# Attendly — Student Attendance Dashboard

A practical React project: rebuilding the **Attendly** attendance dashboard
([design reference](docs/design/attendly-dashboard.png)) one small PR at a time.

![Attendly design](docs/design/attendly-dashboard.png)

## Goals

- Practise modern React (all the standard hooks, custom hooks, Suspense, code-splitting).
- Use the standard frontend toolkit the way teams use it in production:
  TanStack Query (server state), Redux Toolkit (filters), Zustand (UI state),
  Tailwind CSS + shadcn/ui (styling), Recharts (charts), MSW (test handlers).
- Grow in **micro PRs** — each one small enough to read in a few minutes.

## Run locally

Use Node 24 and npm. Run `npm ci` and then `npm run dev`. Open the local URL printed by Vite.
The app and its Node API share the same address. For a production build on your machine,
run `npm run build` followed by `npm run preview`. Static files alone require a separate API
matching the [contract](docs/ROADMAP.md#local-api-contract).

The first API request creates a local JSON file named `.attendly.local` in the project
root with 120 fictional students and 30 calendar days of weekday attendance.
New students start with no marks. Subsequent visits read saved data, so new dates
stay unmarked until you enter attendance. Class changes apply to the student's entire history.
Run one server at a time. Stop it before backing up or restoring the file.

This is a single-user learning project with loopback-only API access, no authentication
and unencrypted local storage. Use fictional records. Personal display preferences
are stored separately in your browser.

## Try the workflow

1. In Students, add a student with a unique roll number and choose a class.
2. In Attendance, select that class and today's date. Mark the student present,
   change the mark to late and reload to check the correction.
3. Apply a student filter on the dashboard. Open Reports and export the current
   page as CSV. Analytics shares the applied filters.
4. In Settings, change the follow-up threshold. The dashboard attention list
   considers all students with recorded marks across the school.

## Verify changes

Run `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run test:run`
and `npm run build`. The local API test uses a temporary directory and verifies
that edits survive a server restart. See the [roadmap](docs/ROADMAP.md) for the increment history.
