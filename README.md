# Club Hub

A digital resource management platform for school clubs and CTSOs — built for FBLA's
**Website Coding & Development** competitive event (2026–2027 topic: *Digital Resource
Management Website*).

Club Hub lets students discover and join clubs, see each club's events on a calendar,
and lets clubs request equipment and rooms through a clear approval chain up to school
administration — all coded from scratch in React, with no templates.

## Features

- **Accounts & approval** — anyone can sign up as a student or advisor; new accounts sit
  pending until a school admin approves them.
- **Clubs & per-club roles** — students join multiple clubs and hold a *different* role in
  each one (member, officer, or advisor). Advisors promote members to officer, giving them
  permission to add calendar events and customize the club's page.
- **Club calendars** — every club gets its own event calendar, visible once you've joined.
- **Personal planner** — a private, per-student planner totally separate from any club.
- **Room booking** — club officers/advisors can request school rooms for meetings; the
  school admin approves or denies each request.
- **Equipment requests** — students request equipment for their club; the advisor reviews
  it first, then forwards approved requests to the admin for final sign-off.
- **Club creation & governance** — advisors propose new clubs; the admin approves them
  (and approves/denies new accounts) — the admin oversees every club school-wide.
- **Custom club pages** — advisors and officers pick an accent color, banner, and icon so
  each club's pages look and feel distinct.

## Tech stack

React 18 + Vite + React Router, no backend — app state lives in a `useReducer` store and
is persisted to the browser's `localStorage`, seeded with demo data on first load. This
keeps the app fully working even with unreliable conference wifi.

## Running it locally

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

## Demo accounts

The login page lists these for convenience. All accounts are pre-approved except Priya
Patel, who demonstrates the pending-account flow.

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@clubhub.edu | admin123 |
| Advisor (Robotics Club) | rivera@clubhub.edu | advisor123 |
| Advisor (FBLA Chapter) | chen@clubhub.edu | advisor123 |
| Student, officer in Robotics | ava@clubhub.edu | student123 |
| Student, member of FBLA | marcus@clubhub.edu | student123 |

## Project structure

```
src/
  main.jsx              Entry point
  App.jsx                Route definitions
  index.css              Stylesheet entry point — just @imports src/styles/*
  styles/                 One CSS file per concern (variables, base, buttons,
                           forms, cards, layout, sidebar, overlays,
                           tables-tabs, calendar, auth)
  context/AppContext.jsx State store, actions, localStorage persistence
  data/seedData.js        Seed/demo data
  utils/                  Date, permission, and id helpers
  routes/                 Route guards (ProtectedRoute, AdminRoute)
  components/
    layout/               App shell, sidebar
    common/                Modal, Badge, EmptyState, ToastRegion
    calendar/              Shared month-view calendar grid
    club/                  Club detail page tabs (About, Calendar, Members, Requests, Customize)
  forms/                  One file per input form (login, signup, event, equipment
                           request, room booking, club creation/customization, planner item)
  pages/                  One file per route/page
```

## Note on authentication

This is a client-side demo/prototype: there is no server, so passwords are compared in
the browser and stored as plain demo strings in `src/data/seedData.js`. That's fine for a
local competition demo, but is **not** how a real deployment should work — a production
build would hash credentials server-side and never ship them to the client.
