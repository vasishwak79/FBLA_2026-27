// The things the assistant can prepare for someone, described for Google
// Gemini's "function calling". Shared by both sides:
//  - server/assistantApi.js sends these declarations to Gemini, filtered to
//    the ones this person is allowed to use;
//  - src/utils/assistantActions.js checks what Gemini filled in and, only
//    after the person presses Confirm, carries it out.
// The AI never changes anything by itself: a function call just becomes a
// confirmation card in the assistant panel.

const DATE = { type: 'string', description: 'A date as YYYY-MM-DD. Work out relative dates ("tomorrow", "next Friday") from TODAY in the workspace facts.' };
const TIME = { type: 'string', description: 'A time of day in 24-hour HH:MM, e.g. 14:30.' };

export const ASSISTANT_TOOLS = [
  {
    name: 'request_room',
    description: 'Prepare a request to book one of the company\'s rooms for a team meeting. The company admin approves it. Only for teams where the user is a manager or lead.',
    parameters: {
      type: 'object',
      properties: {
        roomId: { type: 'string', description: 'Id of the room, from the ROOMS list.' },
        teamId: { type: 'string', description: 'Id of the team the booking is for, from the user\'s TEAMS where they are a manager or lead.' },
        date: DATE,
        startTime: TIME,
        endTime: TIME,
        purpose: { type: 'string', description: 'A short reason for the booking, e.g. "Sprint planning".' },
      },
      required: ['roomId', 'teamId', 'date', 'startTime', 'endTime', 'purpose'],
    },
  },
  {
    name: 'request_time_off',
    description: 'Prepare a time-off request. It goes to the team manager, or to the company admin if the user manages that team.',
    parameters: {
      type: 'object',
      properties: {
        teamId: { type: 'string', description: 'Id of the user\'s team whose calendar it goes on, from TEAMS.' },
        startDate: DATE,
        endDate: { ...DATE, description: 'Last day off, YYYY-MM-DD. Same as startDate for a single day.' },
        type: { type: 'string', enum: ['vacation', 'sick', 'personal'], description: 'Kind of time off.' },
        note: { type: 'string', description: 'Optional short note for the approver.' },
      },
      required: ['teamId', 'startDate', 'endDate', 'type'],
    },
  },
  {
    name: 'add_planner_item',
    description: 'Prepare an item for the user\'s private personal planner (a to-do or reminder).',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'What to do, e.g. "Send the budget draft".' },
        date: DATE,
        time: { ...TIME, description: 'Optional time of day in 24-hour HH:MM.' },
        notes: { type: 'string', description: 'Optional extra details.' },
      },
      required: ['title', 'date'],
    },
  },
  {
    name: 'request_resource',
    description: 'Prepare a request for equipment or supplies. The team manager reviews it, then the company admin makes the final decision.',
    parameters: {
      type: 'object',
      properties: {
        teamId: { type: 'string', description: 'Id of the user\'s team the request is for, from TEAMS.' },
        item: { type: 'string', description: 'What is needed, e.g. "Second monitor".' },
        quantity: { type: 'integer', description: 'How many, at least 1.' },
        reason: { type: 'string', description: 'Why it is needed.' },
      },
      required: ['teamId', 'item', 'quantity', 'reason'],
    },
  },
  {
    name: 'ask_question',
    description: 'Prepare a question for the person above the user in the chain of command (their team\'s manager, or the company admin for company-wide questions). Use it when the user says things like "ask my manager…" or "check with the admin whether…".',
    parameters: {
      type: 'object',
      properties: {
        teamId: { type: 'string', description: 'Id of the team the question is about, from TEAMS, or "company" for anything company-wide.' },
        subject: { type: 'string', description: 'The question in one short sentence.' },
        details: { type: 'string', description: 'Helpful background for whoever answers.' },
      },
      required: ['teamId', 'subject', 'details'],
    },
  },
  {
    name: 'add_team_event',
    description: 'Prepare an event for a team calendar. Only for teams where the user is a manager or lead.',
    parameters: {
      type: 'object',
      properties: {
        teamId: { type: 'string', description: 'Id of the team, from TEAMS where the user is a manager or lead.' },
        title: { type: 'string', description: 'Event title.' },
        date: DATE,
        startTime: TIME,
        endTime: TIME,
        location: { type: 'string', description: 'Optional place, e.g. a room name.' },
        description: { type: 'string', description: 'Optional details.' },
      },
      required: ['teamId', 'title', 'date', 'startTime', 'endTime'],
    },
  },
];
