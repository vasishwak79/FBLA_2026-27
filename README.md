# Commons

A digital resource management platform for **schools and organizations**,
built for FBLA's **Website Coding & Development** competitive event
(2026–2027 topic: *Digital Resource Management Website*).

Commons gives each school or company its own private workspace. At a
**school**, students join clubs with a code, and advisors and officers run
each club and design its page. At a **company**, employees join teams and
managers run them. Both share calendars, rooms, and requests that move
through a clear approval chain, with a single platform owner who approves
new schools and companies. Coded from scratch in React, no templates.

## Two kinds of workspace

When someone registers (or the platform owner adds one), they choose
**School** or **Organization**. The features are shared, but each one uses
its own words and a few rules differ:

| | School | Organization |
| --- | --- | --- |
| Groups are called | Clubs | Teams |
| Account roles | Student, Teacher, School admin | Employee, Manager, Company admin |
| Group roles | Member, Officer, Advisor | Member, Team lead, Manager |
| Joining the workspace | Enter the **school code** at sign-up; you're in right away as a student | Pick the company; its admin approves you and sets your role |
| Joining a group | Press **Join with code** and enter the **club code**; there is no list to browse. A club can also ask for an **application** after the code, which the advisor approves | Pick a team, then enter its code, or apply and wait for the manager |
| Who can see a group | Only its members and the school admin. A club you're not in never shows up on Clubs, in search, on people's cards, or by name in a room's schedule | Everyone at the company |
| Time off | Not used | Request leave on the team calendar |

The words live in one place, `src/utils/terms.js`, and screens ask for them
with `useTerms()`. The school admin finds the school code on Admin >
Accounts and can replace it with a new one. Who can see which clubs is one
rule too: `getVisibleTeams()` in `src/utils/permissions.js`.

## Club and team pages

Every club and team has a page that its advisor/manager and
officers/leads design on the **Edit page** tab, a bit like a Canvas page:

- **Pick a template:** Classic (a column of cards), Spotlight (a bold welcome
  and a side column), Bulletin board (announcements first, then tiles), or
  Document (plain, readable text).
- **Edit the basics:** name, tagline, color, and icon.
- **Build it from sections:** Text, Announcements, Meeting info, Links, and
  Leaders (filled in automatically). Add, edit, move up or down, or remove
  each one; "Use this template's suggested sections" starts a page for you.
- **Live preview** beside the form; nothing changes for visitors until
  **Save page**.

Everyone who can see the club or team sees the result on its **Home** tab,
and at a school the newest announcements from your clubs also appear on your
home page. Pages
are stored on the team (`team.page`); see `src/utils/teamPage.js`.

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
- **Forgot and change password** — "Forgot password?" on the log-in page emails
  a 6-digit code that works once, for 15 minutes and at most five tries, and
  the code sets a new password. The code is kept only in the page's memory,
  never saved. If no email can arrive (no email service is connected, or it's
  a demo account with a made-up address), the page shows the code instead.
  Signed-in people change their password in Settings. The rules are in
  `src/utils/passwords.js`.
- **Teams with per-team roles** — an employee can be a *lead* on one team and
  a plain *member* on another. Managers promote members to lead.
- **Team calendars**, editable by managers/leads.
- **Resource requests** — employee → manager → company admin approval chain,
  with a visible history log.
- **Room booking** — manager/lead requests, company admin approves. Rooms are
  scoped per company. A room can't be double-booked: the form lists what's
  already on that day and suggests rooms that are free, requests that clash
  with an approved booking are refused, and the admin sees which pending
  requests overlap. Whoever booked a room, or the admin, can cancel it to free
  the room. The rule is in `src/utils/roomBookings.js`.
- **Task boards and projects** (companies) — every team has a Tasks tab with four
  columns (To do, In progress, Review, Done). Managers and leads create and
  assign tasks, set due dates and priorities, and group them into projects
  with progress bars; members move their own tasks and comment. Cards can be
  dragged, or moved with a menu that works by keyboard and touch. From a task
  you can request the equipment or room it needs, and the card shows who that
  request is waiting on until it's approved. Tasks assigned to you also show
  up on Home, in your planner, in email reminders, and in the assistant's
  answers. The rules are in `src/utils/tasks.js`.
- **Club polls** (schools) — advisors and officers ask a question with two to six
  choices and, if they like, a last day to vote. Each member gets one vote and
  can change it until the poll closes. Results appear after you vote, as totals
  only. The rules are in `src/utils/polls.js`.
- **Club equipment** (schools) — a list of what each club owns, like the Robotics
  Club's 3D printers. Members check something out, say what it's for, and pick a
  return day up to 14 days away; two people can't take the same item. Everyone
  sees what's free, who has the rest, and what's late. Advisors and officers keep
  the list, mark things out of service, and see past check-outs. What you've
  borrowed shows on Home, in your planner, and in email reminders. The rules are
  in `src/utils/equipment.js`. (Asking for something new is a resource request.)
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
  them. Each chat, and the Chat link, shows how many messages you haven't
  read yet; opening the chat marks them read.
- **Questions up the chain of command** — ask a question about one of your
  teams (it goes to that team's manager) or about something company-wide (it
  goes to the company admin). The person who gets it answers it or refers it
  up one level with a note. The question page shows the path it has taken,
  who has it now, and who is next, plus the whole conversation. The asker can
  follow up or mark it resolved.
- **Notifications** — a bell in the top bar with an unread count. Everyone is
  told when something is waiting for them (requests, applications, time off,
  questions), when something they asked for is decided, when a question
  moves, and when they're added to a chat. Clicking one goes straight to it;
  the Notifications page lists them all with an unread filter. Who gets told
  about what is defined in one place: `src/utils/notifications.js`.
- **Company directory** — a simple people-and-teams lookup per company.
- **Club and team pages** — templates and sections, described above.
- **Appearance** — in Settings, each person picks:
  - a color theme (Indigo, Teal, Forest, Berry, Sunset, Graphite)
  - a style: Solid, or **Crystal glass** (frosted see-through panels over a
    soft wash of the theme color)
  - light, dark, or match-my-device mode
  - text size (small to extra large), corner roundness, and spacing
  - animations on or reduced

  Choices are saved per account and apply instantly; "Reset to default look"
  undoes them. Crystal glass turns almost solid on devices that ask for
  reduced transparency.
- **Automatic sign-out** — nobody stays signed in forever. A session ends
  after 30 minutes without activity (each person can choose 5, 15, 30, or 60
  minutes in Settings > Sign-in and security), and every session ends 12
  hours after logging in no matter what. A minute before an inactivity
  sign-out, an "Are you still there?" dialog counts down with a "Stay signed
  in" button (WCAG 2.2.1, Timing Adjustable). The limits still apply after
  the browser is closed and reopened, and every open tab shares one session.
  After a sign-out, the log-in page explains why. Rules are in
  `src/utils/session.js`; the countdown is
  `src/components/layout/SessionTimeout.jsx`.
- **Animations** — pages, lists, and cards build in one after another;
  dialogs, panels, and toasts glide in; calendars slide toward the month you
  pick; the notification bell rings when something new arrives; home page
  numbers count up; and the public home page reveals each section as you
  scroll. They're short and use only fades and movement (no flashing). All of
  it turns off when the device asks for reduced motion, or when someone picks
  Animations: Reduced in Settings. Styles are in `src/styles/motion.css`.
- **AI assistant** — a round button in the bottom-right corner of every
  signed-in page. Ask how to do anything in Commons, or, in a chat, have
  it draft a reply. Chats also have a "Draft reply" button. Drafts only fill
  the message box; the person always reviews and sends. See *AI assistant*
  below for setup.
- **The assistant can do things for you** — say "book Conference Room A
  tomorrow 2 to 3 for a client demo", "request next Thursday and Friday off",
  "remind me to send the budget on Monday at 9", or "ask my manager if I can
  get a standing desk". Gemini picks the action and fills in the details
  (working out real dates), and the app shows a card with everything it will
  send and who it goes to. The app checks it first: you can only do what
  your role allows (only managers and leads book rooms), and it warns about
  problems like a room already booked at that time. **Nothing is saved until
  you press Confirm**, and confirmed requests go through the same approvals
  and notifications as the regular forms. It can request rooms, time off,
  planner items, equipment, questions up the chain, and team events. It
  can't approve anything, send chat messages, or change settings. The
  actions are defined in `src/data/assistantTools.js` and checked and carried
  out in `src/utils/assistantActions.js`.
- **The assistant knows what's waiting for you** — ask "do I have any new
  messages?", "any pending requests?", or "was my room approved?" and it
  answers from your own data: unread chat messages, unread notifications,
  your requests that are still waiting (and who has them), the latest
  decisions, your unfinished tasks ("what tasks do I have this week?") or, at a
  school, your clubs' polls and equipment ("is a 3D printer free?"), and
  anything waiting for you to approve or answer, with the page where you can
  handle it. Without the AI, these questions are still answered
  straight from your data. The lists are built in `src/utils/inbox.js`.

## Tech stack

React 18 + Vite + React Router. App state lives in a `useReducer` store and
is persisted to the browser's `localStorage`, seeded with demo data on first
load. The only server code is a small handler for the AI assistant
(`server/assistantApi.js`), which runs inside the Vite dev server so the AI
key never reaches the browser. Everything works without internet; the AI
assistant and real email delivery simply fall back to built-in versions.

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

**Lincoln High School** (a school; school code **LIONS-26**):

| Role | Email |
| --- | --- |
| School Admin | angela.ruiz@lincolnhs.example |
| Teacher, FBLA and Art Club advisor | marcus.lee@lincolnhs.example |
| Teacher, Robotics Club advisor | priya.shah@lincolnhs.example |
| Student, FBLA officer (applied to Robotics) | ava.johnson@lincolnhs.example |
| Student, FBLA and Robotics member | liam.chen@lincolnhs.example |
| Student, Robotics officer and Art Club member | zoe.martinez@lincolnhs.example |

Club codes: FBLA **FBLA-LHS**, Robotics Club **BOTS-26** (also asks for an
application), Art Club **ARTS-26**. The three clubs use different page
templates (Spotlight, Bulletin board, and Document). To show a student
joining, sign up with "Join my school" and the code LIONS-26, then go to
Clubs, press **Join with code**, and enter ARTS-26 (in right away) or BOTS-26
(asks for an application, which Priya approves).

Two accounts are waiting for approval so the approval steps can be shown:

- **Noah Patel** (noah.patel@acmerobotics.example) asked to join Acme
  Robotics. Log in as Maya to approve him and choose his role, then log in as
  Noah to see first-time setup.
- **Jamal Carter** (jamal.carter@brightpath.example) registered BrightPath
  Consulting. Log in as the Super Admin to approve the company.

To show questions moving up the chain of command:

- **Daniel Kim** has a question from Ethan waiting on him (the CAD license
  one). He can answer it or refer it up to Maya.
- **Maya Thompson** has a question Daniel already referred up to her (the
  RoboCon ticket), with his note.
- **Sofia Ramirez** has an answered question she can follow up on or mark
  resolved.

To show the task boards:

- **Ethan Brooks** (Acme Engineering) has a task waiting on his monitor
  request. Log in as Daniel, then Maya, to approve the request and watch the
  card change to "approved".
- **Sofia Ramirez** (Acme Engineering) is a team lead, so she can create and
  assign tasks; one of hers waits on the docking station.
- Due dates count from the day the demo data is first loaded in a browser.

To show the club polls and equipment:

- **Liam Chen** (Lincoln High) has a poll to vote in at FBLA and one at Robotics.
  On the Robotics Club's Equipment tab he can check out 3D printer 1 or 2.
- **Zoe Martinez** is a Robotics officer, so she can post polls and edit the
  equipment list. She also has 3D printer 3, and it's a day late.
- **Priya Shah**, the Robotics advisor, gets a notification when a printer is
  taken or returned, and can check any of them back in.
- 3D printer 4 is out of service, so nobody can check it out.

Every demo account also starts with a few notifications that match this data.

Saved data from earlier versions of the app is cleared automatically on the
first load, so any accounts created by signing up before this change are gone.

## Project structure

```
index.html                Page shell; applies the saved theme before React loads
vite.config.js            Dev server, plus the /api/assistant middleware
server/
  assistantApi.js         POST /api/assistant — calls Google Gemini with the key from .env.local
src/
  main.jsx                Entry point
  App.jsx                 Route definitions
  index.css               Stylesheet entry point — just @imports src/styles/*
  styles/                 One CSS file per concern (variables, themes, base, buttons,
                          forms, layout, shell, cards, overlays, tables-tabs, calendar,
                          auth, chat, settings, landing, assistant, notifications,
                          questions, team-page, tasks, polish, motion, appearance, responsive)
  context/
    AppContext.jsx        React provider: session, toasts, appearance, and the
                          functions pages call (login, signup, …)
    appStore.js           The data itself: seed state, saving to localStorage, and
                          the reducer that every action goes through
  data/
    seedData.js           Seed/demo data
    helpGuide.js          The assistant's help articles (used by the AI and the offline helper)
    assistantTools.js     The actions the assistant can suggest (Gemini function declarations)
  utils/                  Plain functions, no React:
                          terms.js (school vs. company words), teamPage.js (page templates
                          and sections), chainOfCommand.js (who is above whom),
                          questions.js, notifications.js (who gets notified about what),
                          passwords.js (password rules and reset codes),
                          pendingCounts.js (approval badges), people.js (names),
                          tasks.js (task board rules), polls.js and equipment.js (school
                          clubs), roomBookings.js (room clashes),
                          chatReads.js (unread chat messages), inbox.js (what's
                          waiting for someone, for the assistant),
                          assistantActions.js (checks before the assistant acts),
                          plus date, permission, session, theme, motion, id, icon,
                          email, and reminder helpers
  hooks/                  useReminders (email + on-open digest), useNotificationEmails,
                          usePasswordReset,
                          useNotifications, useAssistant, useTerms, useRevealOnScroll
  routes/                 Route guards (ProtectedRoute, CompanyAdminRoute, SuperAdminRoute)
  components/
    layout/               App shell, top bar, phone menu, global search, notification bell,
                          session timeout, mobile tab bar, admin tabs
    common/               Modal, Badge, Avatar, EmptyState, ToastRegion, ThemeToggle,
                          AppearancePicker, CountUp, BrandMark
    assistant/            The assistant panel and its confirm-before-acting cards
    calendar/             Shared month-view calendar grid
    tasks/                Task cards, the project strip, and the task dialog
    polls/, equipment/    The cards on a school club's Polls and Equipment tabs
    team/                 Team/club tabs (Home, Calendar, Tasks or Polls and Equipment, Members, Requests, Edit page);
                          team/page/ renders page templates and edits sections
    questions/            Chain-of-command path and question conversation timeline
    notifications/        Notification list shared by the bell panel and the page
  forms/                  One file per input form
  pages/                  One file per route/page
```

## Email notifications

In **Settings → Email reminders**, anyone can turn on **"Email me my
notifications"**. Then every notification (something waiting for their
approval, a decision on their request, a question that moves) is also emailed
to them the moment it happens, through the same email service as reminders
(`src/hooks/useNotificationEmails.js`). Without an email service connected,
the emails are kept in the Settings outbox as previews.

The demo data can include the presenter's own account, a company admin at
Acme Robotics with this setting on: put `VITE_DEMO_EMAIL` (and
`VITE_DEMO_NAME`) in `.env.local`, so the address never goes to GitHub.

## Email reminders

Commons has no server of its own, so reminder emails are delivered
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
  digest is checked each time a signed-in person opens Commons, and each
  item is only emailed once.
- **Real delivery needs an internet connection** at the moment of sending. If
  the service cannot be reached, the email is marked "Failed" in the outbox
  with the reason.

## AI assistant

The assistant uses Google Gemini's free tier.

**Without setup, it uses the built-in help guide** (`src/data/helpGuide.js`):
it answers common how-to questions by keyword, and "Draft reply" offers a
simple suggested reply. This also kicks in automatically if the free daily
limit is reached or there is no internet.

**To turn the AI on:**

1. Go to [Google AI Studio](https://aistudio.google.com/apikey), sign in with
   a Google account, and create an API key. Do **not** add a payment method;
   without billing the key stays on the free tier, and requests over the limit
   are refused instead of charged.
2. Put the key in `.env.local` (copy `.env.example` if you don't have one):
   `GEMINI_API_KEY=your-key-here`
3. Restart `npm run dev`. Ask the assistant something — answers no longer end
   with the "built-in help guide" note.

By default the assistant uses `gemini-flash-lite-latest` (fast) and, if that
model is busy, over its free limit, or renamed, automatically retries with
`gemini-flash-latest`. Override either with `GEMINI_MODEL` /
`GEMINI_FALLBACK_MODEL`. Google renames models from time to time; if the
assistant stops answering, check the model list in Google AI Studio.

What gets sent to Google: the question and recent conversation in the
assistant panel, plus a short summary of your workspace: your teams, your
company's rooms, and the next two weeks of room bookings (so it can fill in
requests), and what's waiting for you (your unread chat messages, shortened
and at most three per chat, the titles of your unread notifications, and your
pending requests and approvals, and the titles and due dates of your
unfinished tasks or club polls and equipment). For "Draft reply", it's the last 15 messages
of that chat.
Free-tier requests may be used by Google to improve its products, so keep
real private information out of demo data.

## Note on authentication

This is a client-side demo/prototype: there is no server, so passwords are
compared in the browser and stored as plain demo strings in
`src/data/seedData.js`. That's fine for a local competition demo, but is
**not** how a real deployment should work — a production build would hash
credentials server-side and never ship them to the client. Password reset codes
are made and checked in the browser for the same reason; a real deployment
would do that on the server.

## Note on chat

Chat groups and messages are stored the same way as everything else in this
prototype — in the browser's local storage, with no backend or web sockets.
Switching between demo accounts *in the same browser* will show the same
shared data (so you can demo a back-and-forth conversation), but it will not
sync live across two different physical devices.
