# Company Hub

A digital resource management platform for organizations — built for FBLA's
**Website Coding & Development** competitive event (2026–2027 topic: *Digital
Resource Management Website*).

Company Hub lets a company's employees organize into teams, see each team's
events on a calendar, and request equipment/rooms through a clear approval
chain — all scoped per company, with a single platform-level super admin who
approves new companies. Coded from scratch in React, no templates.

## Roles

- **Employee** — joins teams (by code or application), submits resource
  requests, uses their personal planner, and chats in groups a manager adds
  them to.
- **Manager** — everything an employee can do, plus: proposes new teams,
  manages any team they run (calendar, join applications, resource-request
  first approval, role assignment, page customization), and creates chat
  groups within the company.
- **Company Admin** — one per company. Approves new accounts and **decides
  each person's role** (employee or manager), and approves new team
  requests, forwarded resource requests, and room bookings — scoped
  strictly to *their own* company.
- **Super Admin** — one account for the whole platform (the developer/owner).
  Approves new company registrations and can add companies directly. Does
  **not** see any company's internal teams, requests, or chats — that
  boundary is deliberate.

## Features

- **Multi-tenant accounts** — sign-up has two short steps: your basic
  details, then the company you work for (or register a new company, which
  the super admin approves). Nobody picks their own role; the company admin
  assigns it when approving.
- **First-time setup** — after approval, your first sign-in walks you
  through your job title, a color theme, and email reminders. Every choice
  can be changed later in Settings.
- **Teams with per-team roles** — an employee can be a *lead* on one team and
  a plain *member* on another. Managers promote members to lead.
- **Team calendars**, editable by managers/leads.
- **Resource requests** — employee → manager → company admin approval chain,
  with a visible history log.
- **Room booking** — manager/lead requests, company admin approves. Rooms are
  scoped per company.
- **Time off** — pick a day on the team calendar and request leave. An
  employee's request goes to their manager; a manager's own request goes up
  the chain to the company admin. Approved time off shows on the team
  calendar and on everyone's home page ("Out of office today").
- **Global search** — the header search finds people, teams, and rooms
  within your company.
- **Email reminders** — in Settings, choose an address and a lead time to
  get a digest of upcoming planner items, team events, and approved time
  off. Any planner item or team event also has an "email me a reminder"
  button. See *Email reminders* below for how delivery works.
- **Public home page** — signed-out visitors see a home page at `/` that
  explains the product, how the approval chain works, and what the site is
  built with.
- **Personal planner** — private to each employee, unrelated to any team.
- **Chats/Groups** — managers create group chats and add company members to
  them.
- **Company directory** — a simple people-and-teams lookup per company.
- **Per-team customization** — accent color and icon, so each team's pages
  feel distinct.
- **Themes** — six color themes (Indigo, Teal, Forest, Berry, Sunset,
  Graphite), each with light, dark, and match-my-device modes. Saved per
  account; quick light/dark toggle in the top bar.

## Tech stack

React 18 + Vite + React Router, no backend — app state lives in a
`useReducer` store and is persisted to the browser's `localStorage`, seeded
with demo data on first load. This keeps the app fully working even with
unreliable conference wifi.

## Running it locally

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

## Demo accounts

Every demo account uses the password **`Welcome2026`**.

| Role | Email |
| --- | --- |
| Super Admin (platform owner) | owner@companyhub.example |
| Company Admin, Acme Robotics | maya.thompson@acmerobotics.example |
| Manager, Acme Engineering | daniel.kim@acmerobotics.example |
| Employee and Engineering team lead, Acme | sofia.ramirez@acmerobotics.example |
| Employee, Acme | ethan.brooks@acmerobotics.example |
| Employee, Acme (has applied to join Engineering) | grace.liu@acmerobotics.example |
| Company Admin, Nova Marketing | olivia.bennett@novamarketing.example |
| Manager, Nova Marketing | ryan.foster@novamarketing.example |
| Employee, Nova Marketing | chloe.adams@novamarketing.example |

Two accounts are waiting for approval so the approval steps can be shown:

- **Noah Patel** (noah.patel@acmerobotics.example) asked to join Acme
  Robotics. Log in as Maya to approve him and choose his role, then log in as
  Noah to see first-time setup.
- **Jamal Carter** (jamal.carter@brightpath.example) registered BrightPath
  Consulting. Log in as the Super Admin to approve the company.

Saved data from earlier versions of the app is cleared automatically on the
first load, so any accounts created by signing up before this change are gone.

## Project structure

```
src/
  main.jsx                Entry point
  App.jsx                 Route definitions
  index.css               Stylesheet entry point — just @imports src/styles/*
  styles/                 One CSS file per concern (variables, base, buttons,
                          forms, cards, layout, sidebar, overlays,
                          tables-tabs, calendar, auth, chat, settings, landing,
                          shell, responsive)
  context/AppContext.jsx  State store, actions, localStorage persistence
  data/seedData.js         Seed/demo data
  utils/                  Date, permission, theme, id, icon, email, and reminder helpers
  hooks/                  useReminders — sending email and the on-open digest
  routes/                 Route guards (ProtectedRoute, CompanyAdminRoute, SuperAdminRoute)
  components/
    layout/                App shell, top bar, app rail, global search, admin tabs
    common/                Modal, Badge, Avatar, EmptyState, ToastRegion, ThemeToggle
    calendar/              Shared month-view calendar grid
    team/                  Team detail page tabs (About, Calendar, Members, Requests, Customize)
  forms/                  One file per input form
  pages/                  One file per route/page
```

## Email reminders

Company Hub has no server of its own, so reminder emails are delivered
through [EmailJS](https://www.emailjs.com), a service made for sending mail
from a browser.

**Without setup, the app runs in preview mode.** Reminders are written to
the outbox on the Settings page (where each one can also be opened in your
own mail app), but nothing is actually emailed. This is deliberate: the
feature can be demonstrated with no internet connection.

**To turn real delivery on:**

1. Create a free EmailJS account and connect an email service (for example
   your Gmail account) in its dashboard.
2. Create an email template that uses these variables: `{{to_email}}` as the
   recipient, `{{subject}}` as the subject, and `{{message}}` as the content.
3. Copy `.env.example` to `.env.local` and fill in the service ID, template
   ID, and public key from the dashboard.
4. Restart `npm run dev`. Settings will show "Email service connected".

Two things to know:

- **Reminders go out when someone has the site open.** With no server there
  is nothing to send mail at a set time while every browser is closed. The
  digest is checked each time a signed-in person opens Company Hub, and each
  item is only emailed once.
- **Real delivery needs an internet connection** at the moment of sending. If
  the service cannot be reached, the email is marked "Failed" in the outbox
  with the reason.

## Note on authentication

This is a client-side demo/prototype: there is no server, so passwords are
compared in the browser and stored as plain demo strings in
`src/data/seedData.js`. That's fine for a local competition demo, but is
**not** how a real deployment should work — a production build would hash
credentials server-side and never ship them to the client.

## Note on chat

Chat groups and messages are stored the same way as everything else in this
prototype — in the browser's local storage, with no backend or web sockets.
Switching between demo accounts *in the same browser* will show the same
shared data (so you can demo a back-and-forth conversation), but it will not
sync live across two different physical devices.
