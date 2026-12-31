// The assistant's knowledge of how Commons works.
//
// Used two ways:
//  - The AI assistant (server/assistantApi.js) gets the whole guide as
//    background, so its answers match what the app actually does.
//  - The offline helper (utils/offlineAssistant.js) matches questions to
//    these articles by keyword when the AI service can't be reached.
//
// Keep this in step with the app: if a feature changes, change its article.
// `link` is the page where the task is done; the offline helper offers it
// as a button.

export const HELP_ARTICLES = [
  {
    id: 'time-off',
    link: { to: '/teams', label: 'Open Teams' },
    title: 'Requesting time off',
    keywords: ['time off', 'leave', 'vacation', 'sick', 'day off', 'days off', 'pto', 'holiday', 'out of office'],
    answer:
      'Open Teams, choose your team, and go to its Calendar tab. Pick the day you want off and press "Request time off", then set the first and last day, the type (vacation, sick, or personal), and an optional note. Your team manager approves it; if you are the manager, it goes to your company admin instead. You can follow it, or cancel it while it is pending, on the team\'s Time Off tab. Approved time off shows on the team calendar for everyone.',
  },
  {
    id: 'resource-request',
    link: { to: '/teams', label: 'Open Teams' },
    title: 'Requesting equipment or other resources',
    keywords: ['resource', 'equipment', 'request', 'monitor', 'laptop', 'supplies', 'order', 'buy', 'purchase'],
    answer:
      'Open your team and go to the Resource Requests tab, then press "New request" and say what you need, how many, and why. Your team manager reviews it first and either denies it or approves and forwards it to the company admin, who makes the final decision. Each request shows its status and a History list of every step.',
  },
  {
    id: 'rooms',
    link: { to: '/rooms', label: 'Open Rooms' },
    title: 'Booking a room',
    keywords: ['room', 'book', 'booking', 'meeting room', 'conference', 'reserve', 'space'],
    answer:
      'Go to Rooms in the header to see your company\'s rooms. Team managers and team leads can press "Request a room", pick the team, room, date, and times, and add a purpose. After you pick a room and a day, the form lists what is already booked, and it will not send a request for a time that is taken. If two people ask for overlapping times, the company admin can approve only one of them. The company admin approves or denies the booking. If an approved room is no longer needed, whoever booked it can cancel it here, or the company admin can cancel it on Admin > Rooms, which frees the room. Everyone can see their teams\' bookings and their status on the same page.',
  },
  {
    id: 'join-team',
    link: { to: '/teams', label: 'Open Teams' },
    title: 'Joining a team or club',
    keywords: ['join', 'join code', 'club code', 'apply', 'application', 'become a member', 'add me', 'team code', 'join a club', 'join with code', 'find a club', 'other clubs', 'browse', 'browse clubs'],
    answer:
      'At a company, go to Teams, pick a team, and press "Join / apply": enter the join code someone on the team gave you to join right away, or write a short note and apply; the team\'s manager approves it. At a school, go to Clubs, press "Join with code", and enter the code from the club\'s advisor or an officer. There is no list of clubs to browse; the code says which club it is. Some clubs also ask for an application after the code; the advisor approves it, and your Clubs page shows "Application pending" until they do.',
  },
  {
    id: 'new-team',
    link: { to: '/teams', label: 'Open Teams' },
    title: 'Creating a new team',
    keywords: ['create team', 'new team', 'start a team', 'propose', 'make a team'],
    answer:
      'Managers and company admins can go to Teams and press "Propose a new team". The company admin approves it, and the person who proposed it becomes the new team\'s manager.',
  },
  {
    id: 'events',
    link: { to: '/teams', label: 'Open Teams' },
    title: 'Adding events to a team calendar',
    keywords: ['event', 'calendar', 'meeting', 'schedule', 'add event'],
    answer:
      'On a team\'s Calendar tab, the team manager and team leads can press "Add event" (or pick a day first). Everyone on the team sees events on the calendar and in "Coming up". Any member can use the mail icon on an event to email themselves a reminder.',
  },
  {
    id: 'tasks',
    link: { to: '/teams', label: 'Open Teams' },
    title: 'Task boards and projects',
    keywords: ['task', 'tasks', 'board', 'project', 'projects', 'to do', 'in progress', 'assign', 'assigned', 'checklist', 'due date', 'progress', 'drag'],
    answer:
      'Task boards are for companies; school clubs have polls and equipment instead. Every team has a Tasks tab with four columns: To do, In progress, Review, and Done. Managers and team leads press "New task" to add one with a person, project, due date, and priority, and "New project" to group tasks and see a progress bar. Members move the tasks assigned to them by dragging the card or using the menu on it. Open a task to tick off its checklist, comment, or press "Request equipment" or "Request a room" (rooms are for managers and leads); the request goes through the usual approvals and the card shows who it is waiting on. Your own tasks also appear on Home, in your planner on the day they are due, and in email reminders.',
  },
  {
    id: 'polls',
    link: { to: '/teams', label: 'Open Clubs' },
    title: 'Club polls',
    keywords: ['poll', 'polls', 'vote', 'votes', 'voting', 'survey', 'results', 'change my vote'],
    answer:
      'Every school club has a Polls tab. Advisors and officers press "New poll", write a question with two to six choices, and can set a last day to vote; every member gets a notification. Pick a choice and press Vote to see the results. Each person has one vote, and "Change my vote" works until the poll closes. Only the totals are shown, not who chose what. Advisors and officers can close a poll early, which tells everyone the result, or delete it. Polls you have not voted in are also listed on Home.',
  },
  {
    id: 'equipment',
    link: { to: '/teams', label: 'Open Clubs' },
    title: 'Borrowing club equipment',
    keywords: ['borrow', 'borrow equipment', 'club equipment', 'check out', 'check out equipment', 'checkout', 'return', 'return equipment', '3d printer', '3d printers', 'printer', 'printers', 'late', 'loan'],
    answer:
      'Every school club has an Equipment tab that lists what the club owns, such as the Robotics Club\'s 3D printers, and shows whether each one is available, checked out (and by whom), late, or out of service. To borrow something, press "Check out", say what it is for, and pick the day you will return it, up to 14 days away. Press "Return" when you are done. Until then it shows on Home, in your planner on the day it is due, and in email reminders. Advisors and officers add, edit, and remove equipment, mark it out of service, check things back in for others, and see past check-outs. The advisor is told when something is taken or returned. To ask for something the club does not own, use the Requests tab instead.',
  },
  {
    id: 'schools',
    link: { to: '/teams', label: 'Open Clubs' },
    title: 'Schools and clubs',
    keywords: ['school', 'club', 'clubs', 'student', 'teacher', 'advisor', 'officer', 'school admin', 'school code'],
    answer:
      'Commons works for schools as well as companies. At a school, teams are called clubs: teachers advise them, students can be officers, and the school admin runs the school. Students join the school with its school code, which the school admin finds on Admin > Accounts and can replace with a new one. Teachers and students join a club by pressing "Join with code" on the Clubs page and entering its code, and they only see the clubs they are in, everywhere in Commons; only the school admin sees every club. An advisor can also turn on "Ask for an application after the code" on the club\'s Members tab. Teachers can start new clubs from Clubs, and the school admin approves them.',
  },
  {
    id: 'team-page',
    link: { to: '/teams', label: 'Open Teams' },
    title: 'Editing a club or team page',
    keywords: ['page', 'template', 'edit page', 'customize', 'announcement', 'announcements', 'meeting time', 'links', 'section', 'sections'],
    answer:
      'Managers and leads (advisors and officers at a school) can open the team or club and go to the Edit page tab. Change the name, tagline, color, and icon; pick a template (Classic, Spotlight, Bulletin board, or Document); then add sections such as Text, Announcements, Meeting info, Links, and Leaders. Each section can be edited, moved up or down, or removed, and the preview beside the form updates as you type. Press Save page to publish it to the Home tab, or Discard changes to start over.',
  },
  {
    id: 'chat',
    link: { to: '/chats', label: 'Open Chat' },
    title: 'Group chats',
    keywords: ['chat', 'message', 'group', 'conversation', 'reply', 'draft'],
    answer:
      'Open Chat in the header to see the groups you belong to. A number next to a chat, and on the Chat link, shows how many messages you have not read yet; opening the chat marks them read. Managers and company admins can start a group and choose who is in it; anyone can leave a group. In any chat, "Draft reply" writes a suggested reply into your message box — read it and edit it, then press Send yourself.',
  },
  {
    id: 'questions',
    link: { to: '/questions', label: 'Open Questions' },
    title: 'Asking a question up the chain of command',
    keywords: ['question', 'ask', 'ask my manager', 'refer', 'escalate', 'chain of command', 'who do i ask', 'answer'],
    answer:
      'Open Questions in the header and press "Ask a question". Choose what it is about (one of your teams, or something company-wide) and the form shows where it goes: a question about your team goes to that team\'s manager first, and anything company-wide, or anything from a manager, goes to the company admin. The person who gets it can answer it, or refer it up to the next level with a note; you are told each time it moves. After it is answered you can ask a follow-up or mark it resolved. Questions sent to you are on the "Sent to me" tab, and the Questions button shows how many are waiting on you.',
  },
  {
    id: 'assistant',
    title: 'What the assistant can do for you',
    keywords: ['assistant', 'ai', 'chatbot', 'bot', 'do it for me', 'for me', 'what can you do'],
    answer:
      'Besides answering questions, the assistant can tell you what is waiting for you: ask "Do I have any new messages?" or "Do I have any pending requests?" and it checks your unread chat messages, unread notifications, your requests that are still waiting and who they are waiting on, and anything waiting for you to approve or answer. At a company, ask "What tasks do I have this week?" for the tasks assigned to you; at a school, ask which polls need your vote or what equipment you can borrow. It can also fill in requests for you: booking a room (for team managers and leads), requesting time off, adding a planner item, requesting equipment, asking your manager a question, and adding a team event (managers and leads). Just say what you need, like "book Conference Room A tomorrow 2 to 3 for a client demo". It shows a card with the details and who it goes to; nothing is sent until you press the confirm button. It cannot approve requests, send chat messages, create or move tasks, vote in polls, check out equipment, or change settings.',
  },
  {
    id: 'planner',
    link: { to: '/planner', label: 'Open Planner' },
    title: 'Your personal planner',
    keywords: ['planner', 'todo', 'personal', 'reminder for me'],
    answer:
      'Planner in the header is private to you. It also shows what is due from your teams: tasks assigned to you at a company, or club equipment you have to return at a school. Open one to go to it. Pick a day and press "Add item" for a to-do or reminder, tick items off when done, and use the mail icon to email yourself a reminder.',
  },
  {
    id: 'reminders',
    link: { to: '/settings', label: 'Open Settings' },
    title: 'Email reminders',
    keywords: ['email', 'reminder', 'digest', 'mail', 'outbox'],
    answer:
      'Open Settings (in the menu under your name, at the top right) and go to Email reminders. Choose the address, turn on the digest, and pick how far ahead to be reminded. The digest is sent when you open Commons, and each item is only emailed once. If no email service is connected, reminders are saved in the Settings outbox as previews instead of being sent.',
  },
  {
    id: 'notifications',
    link: { to: '/notifications', label: 'Open Notifications' },
    title: 'Notifications',
    keywords: ['notification', 'notifications', 'notify', 'bell', 'alert', 'unread', 'updates'],
    answer:
      'The bell in the top bar shows how many unread notifications you have. You get one when something is waiting for you (a time-off request, a resource request, a team application, a question), when someone decides on something you asked for, when you are added to a chat, and when you are given a task or someone comments on it. At a school, you also hear about new polls in your clubs and their results, and advisors hear when equipment is taken or returned. Open the bell to see the latest ones and click one to go straight to it; "See all notifications" opens the full list, where you can show only unread ones, mark everything read, or clear the ones you have read. Opening the page a notification points to also marks it read. To get an email for each notification too, turn on "Email me my notifications" in Settings under Email reminders.',
  },
  {
    id: 'appearance',
    link: { to: '/settings', label: 'Open Settings' },
    title: 'Themes, crystal glass, and dark mode',
    keywords: ['theme', 'color', 'colour', 'dark', 'light', 'appearance', 'look', 'glass', 'crystal', 'text size', 'font', 'bigger', 'corners', 'spacing', 'compact', 'animation', 'animations', 'motion'],
    answer:
      'Open Settings and use the Appearance section. Pick one of six color themes, a style (Solid, or Crystal glass for frosted see-through panels), and Light, Dark, or Match my device. Below those you can change the text size, how rounded the corners are, the spacing (Comfortable or Compact), and Animations (On or Reduced; Reduced stops sliding, fading, and counting effects, and is also used automatically when your device asks for less motion). Changes apply right away and are saved to your own account, so they never change what anyone else sees, even on the same computer. "Reset to default look" undoes them all. The sun/moon button in the top bar switches between light and dark quickly.',
  },
  {
    id: 'roles',
    title: 'Roles and permissions',
    keywords: ['role', 'permission', 'manager', 'admin', 'lead', 'promote', 'who can', 'access'],
    answer:
      'At a company, account roles are employee, manager, and company admin. At a school they are student, teacher, and school admin. The admin assigns them on Admin > Accounts and can change them later. Inside each team or club there are separate roles: member, team lead (officer at a school), and manager (advisor at a school). The manager or advisor promotes members on the Members tab. Leads and officers can add events, edit the page, and manage the task board (at a company) or the polls and equipment (at a school); only the manager or advisor decides requests and join applications.',
  },
  {
    id: 'session',
    link: { to: '/settings', label: 'Open Settings' },
    title: 'Automatic sign-out',
    keywords: ['signed out', 'sign out', 'logged out', 'log out', 'session', 'timeout', 'time out', 'inactive', 'stay signed in', 'kicked out', 'still there'],
    answer:
      'For security, Commons signs you out after 30 minutes without activity, and every session ends 12 hours after you log in. A minute before an inactivity sign-out, an "Are you still there?" message appears; press "Stay signed in" to keep going. You can change the inactivity limit to 5, 15, 30, or 60 minutes in Settings under Sign-in and security. Your work is saved, so after being signed out just log in again.',
  },
  {
    id: 'password',
    link: { to: '/settings', label: 'Open Settings' },
    title: 'Changing or resetting your password',
    keywords: ['password', 'change my password', 'forgot password', 'reset password', 'new password', 'code'],
    answer:
      'To change your password, open Settings, find Password, enter your current password and then the new one twice. If you forgot it, choose "Forgot password?" on the log-in page: Commons emails you a 6-digit code that works for 15 minutes, and you use it to pick a new password. Passwords need at least 6 characters.',
  },
  {
    id: 'sign-up',
    title: 'Signing up and approval',
    keywords: ['sign up', 'signup', 'account', 'register', 'approval', 'approved', 'pending', 'log in', 'login', 'school code', 'join my school'],
    answer:
      'To sign up, enter your name, email, and password, then choose where you belong. Students: pick "Join my school" and enter the school code from your school; you are in right away as a student. Employees: pick "Join my organization", choose it, and its admin approves you and chooses your role. To put a new school or organization on Commons, pick "Register a new one" and choose School or Organization; the platform owner approves it and you become its admin. The first time you sign in, a short setup asks for your title, a theme, and reminder settings.',
  },
  {
    id: 'admin',
    link: { to: '/admin/accounts', label: 'Open Admin' },
    title: 'Company admin approvals',
    keywords: ['approve', 'approvals', 'deny', 'pending', 'admin', 'review'],
    answer:
      'Company admins use Admin in the header. Its tabs are Accounts (approve people and set roles), Teams (approve new teams), Resource requests (final decision after the manager forwards them), Rooms (approve bookings and add rooms), and Time off (managers\' own requests). Each tab shows how many items are waiting.',
  },
  {
    id: 'find-people',
    link: { to: '/directory', label: 'Open People' },
    title: 'Finding people, teams, and rooms',
    keywords: ['find', 'search', 'people', 'directory', 'who is', 'contact', 'coworker'],
    answer:
      'Use the search box in the top bar to find people, teams, and rooms in your company. People in the header is the company directory, showing everyone\'s job title, role, and teams.',
  },
];

/** The whole guide as plain text, for the AI's background instructions. */
export function buildGuideText() {
  const gettingAround = '## Getting around\nThe main links (Home, Chat, Questions, Teams, Planner, Rooms, People, and Admin for admins) are in the header across the top of every page. On a phone, use the tab bar at the bottom or the menu button at the top.';
  return [gettingAround, ...HELP_ARTICLES.map((a) => `## ${a.title}\n${a.answer}`)].join('\n\n');
}
