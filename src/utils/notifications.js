// In-app notifications: who hears about what.
//
// After every action the store runs buildNotifications(action, before, after)
// (see context/AppContext.jsx). Each rule below returns the notifications that
// one kind of action creates, so the whole "who gets told" policy lives here
// instead of being scattered across pages. The person who did the thing is
// never notified about it.

import { nextId } from './id.js';
import { formatFriendlyDate, formatDateRange } from './date.js';
import { teamRoleLabel } from './permissions.js';
import { getCompanyAdmins, getTeamManagerIds } from './chainOfCommand.js';
import { termsFor, termsForTeam } from './terms.js';
import { nameOf, withArticle } from './people.js';
import { taskLink } from './tasks.js';
import { describePollResult, pollLink } from './polls.js';
import { equipmentLink } from './equipment.js';

// Oldest notifications beyond this are dropped, so saved data stays small.
const MAX_PER_USER = 40;

const termsOfCompany = (state, companyId) => termsFor(state.companies.find((c) => c.id === companyId));
const termsOfUser = (state, userId) => termsOfCompany(state, state.users.find((u) => u.id === userId)?.companyId);

const teamNameOf = (state, teamId) => state.teams.find((t) => t.id === teamId)?.name || 'your team';
const adminIdsOf = (state, companyId) => getCompanyAdmins(state.users, companyId).map((u) => u.id);
const memberIdsOf = (state, teamId) => state.memberships.filter((m) => m.teamId === teamId).map((m) => m.userId);
const quote = (text) => `“${text}”`;

/** "You've been given a task", for whoever it was assigned to. */
const taskAssigned = (state, task, actorId) => notify([task.assigneeId], actorId, {
  kind: 'task',
  title: `${nameOf(state, actorId)} gave you a task: ${task.title}`,
  body: [teamNameOf(state, task.teamId), task.dueDate && `due ${formatFriendlyDate(task.dueDate)}`].filter(Boolean).join(', '),
  link: taskLink(task),
});

/** The same notification for each recipient, minus the person who caused it. */
function notify(userIds, actorId, note) {
  return [...new Set(userIds)]
    .filter((userId) => userId && userId !== actorId)
    .map((userId) => ({ ...note, userId, actorId: actorId || null }));
}

const RULES = {
  // --- Accounts and companies ---
  SIGNUP_USER: ({ user }, before) => {
    if (user.proposedCompany) {
      const owners = before.users.filter((u) => u.role === 'super_admin').map((u) => u.id);
      return notify(owners, user.id, {
        kind: 'request',
        title: `${user.name} registered ${user.proposedCompany.name}`,
        body: 'A new company is waiting for your approval.',
        link: '/super/requests',
      });
    }
    const terms = termsOfCompany(before, user.companyId);
    // Students who used the school code are already in; their admin just hears about it.
    if (user.status === 'approved') {
      return notify(adminIdsOf(before, user.companyId), user.id, {
        kind: 'account',
        title: `${user.name} joined your ${terms.workspace}`,
        body: `They used the ${terms.workspace} code. You can change their role on the Accounts page.`,
        link: '/admin/accounts',
      });
    }
    return notify(adminIdsOf(before, user.companyId), user.id, {
      kind: 'request',
      title: `${user.name} wants to join your ${terms.workspace}`,
      body: 'Approve the account and choose their role.',
      link: '/admin/accounts',
    });
  },

  APPROVE_ACCOUNT: (action, before) => notify([action.userId], action.by, {
    kind: 'approved',
    title: 'Your account was approved',
    body: `Welcome aboard! ${nameOf(before, action.by)} approved you as ${withArticle(termsOfUser(before, action.userId).roles[action.role || 'employee'].toLowerCase())}.`,
    link: '/',
  }),

  SET_ACCOUNT_ROLE: (action, before) => notify([action.userId], action.by, {
    kind: 'account',
    title: `Your role is now ${termsOfUser(before, action.userId).roles[action.role] || action.role}`,
    body: `Changed by ${nameOf(before, action.by)}.`,
    link: '/',
  }),

  APPROVE_COMPANY_SIGNUP: (action, before) => {
    const user = before.users.find((u) => u.id === action.userId);
    return notify([action.userId], action.by, {
      kind: 'approved',
      title: `${user?.proposedCompany?.name || 'Your company'} is approved`,
      body: user?.proposedCompany?.type === 'school'
        ? "You are its school admin. Share the school code (on the Accounts page) so students can join."
        : 'You are its company admin. Approve people as they sign up under Admin.',
      link: '/',
    });
  },

  // --- Teams ---
  REQUEST_JOIN_TEAM: (action, before) => notify(getTeamManagerIds(before.memberships, action.teamId), action.userId, {
    kind: 'request',
    title: `${nameOf(before, action.userId)} applied to join ${teamNameOf(before, action.teamId)}`,
    body: action.message ? quote(action.message) : 'Review the application on the Members tab.',
    link: `/teams/${action.teamId}?tab=members`,
  }),

  APPROVE_JOIN_REQUEST: (action, before) => {
    const request = before.teamJoinRequests.find((r) => r.id === action.requestId);
    if (!request) return [];
    return notify([request.userId], action.by, {
      kind: 'approved',
      title: `You're in: welcome to ${teamNameOf(before, request.teamId)}`,
      body: 'Your application to join was approved.',
      link: `/teams/${request.teamId}`,
    });
  },

  DENY_JOIN_REQUEST: (action, before) => {
    const request = before.teamJoinRequests.find((r) => r.id === action.requestId);
    if (!request) return [];
    return notify([request.userId], action.by, {
      kind: 'denied',
      title: `Your request to join ${teamNameOf(before, request.teamId)} was denied`,
      body: action.note || '',
      link: '/teams',
    });
  },

  JOIN_TEAM_WITH_CODE: (action, before) => notify(getTeamManagerIds(before.memberships, action.teamId), action.userId, {
    kind: 'team',
    title: `${nameOf(before, action.userId)} joined ${teamNameOf(before, action.teamId)}`,
    body: 'They used the team join code.',
    link: `/teams/${action.teamId}?tab=members`,
  }),

  SET_MEMBER_ROLE: (action, before) => notify([action.userId], action.by, {
    kind: 'team',
    title: `Your role on ${teamNameOf(before, action.teamId)} is now ${teamRoleLabel(action.role, termsForTeam(before, action.teamId))}`,
    body: `Changed by ${nameOf(before, action.by)}.`,
    link: `/teams/${action.teamId}`,
  }),

  REQUEST_NEW_TEAM: (action, before) => notify(adminIdsOf(before, action.companyId), action.proposedBy, {
    kind: 'request',
    title: `${nameOf(before, action.proposedBy)} proposed a new ${termsOfCompany(before, action.companyId).group}: ${action.name}`,
    body: action.tagline || '',
    link: '/admin/teams',
  }),

  APPROVE_TEAM_REQUEST: (action, before, after) => {
    const request = before.teamRequests.find((r) => r.id === action.requestId);
    const team = after.teams[after.teams.length - 1];
    if (!request) return [];
    return notify([request.proposedBy], action.by, {
      kind: 'approved',
      title: `${request.name} is approved`,
      body: `It's live and you're its ${termsOfCompany(before, request.companyId).leader}.`,
      link: team ? `/teams/${team.id}` : '/teams',
    });
  },

  DENY_TEAM_REQUEST: (action, before) => {
    const request = before.teamRequests.find((r) => r.id === action.requestId);
    if (!request) return [];
    return notify([request.proposedBy], action.by, {
      kind: 'denied',
      title: `Your proposed ${termsOfCompany(before, request.companyId).group} ${quote(request.name)} was denied`,
      body: action.note || '',
      link: '/teams',
    });
  },

  ADD_EVENT: ({ event }, before) => {
    return notify(memberIdsOf(before, event.teamId), event.createdBy, {
      kind: 'event',
      title: `New on ${teamNameOf(before, event.teamId)}: ${event.title}`,
      body: `${formatFriendlyDate(event.date)}${event.startTime ? ` at ${event.startTime}` : ''}`,
      link: `/teams/${event.teamId}?tab=calendar`,
    });
  },

  // --- Resource requests: employee -> team manager -> company admin ---
  SUBMIT_RESOURCE_REQUEST: (action, before) => notify(getTeamManagerIds(before.memberships, action.teamId), action.requestedBy, {
    kind: 'request',
    title: `${nameOf(before, action.requestedBy)} requested ${action.item}${action.quantity > 1 ? ` × ${action.quantity}` : ''}`,
    body: action.reason || '',
    link: `/teams/${action.teamId}?tab=requests`,
  }),

  MANAGER_DECIDE_RESOURCE: (action, before) => {
    const request = before.resourceRequests.find((r) => r.id === action.requestId);
    if (!request) return [];
    const manager = nameOf(before, action.by);
    const forwarded = action.decision === 'forward';
    const toRequester = notify([request.requestedBy], action.by, {
      kind: forwarded ? 'approved' : 'denied',
      title: forwarded ? `${manager} approved your ${request.item} request` : `${manager} denied your ${request.item} request`,
      body: forwarded ? 'It has gone to the company admin for the final decision.' : action.note || '',
      link: `/teams/${request.teamId}?tab=requests`,
    });
    if (!forwarded) return toRequester;
    return [
      ...toRequester,
      ...notify(adminIdsOf(before, request.companyId), action.by, {
        kind: 'request',
        title: `${manager} forwarded a request: ${request.item}`,
        body: `Requested by ${nameOf(before, request.requestedBy)}.`,
        link: '/admin/requests',
      }),
    ];
  },

  ADMIN_DECIDE_RESOURCE: (action, before) => {
    const request = before.resourceRequests.find((r) => r.id === action.requestId);
    if (!request) return [];
    const approved = action.decision === 'approve';
    return notify([request.requestedBy], action.by, {
      kind: approved ? 'approved' : 'denied',
      title: `Your ${request.item} request was ${approved ? 'approved' : 'denied'}`,
      body: action.note || (approved ? 'The company admin gave the final approval.' : ''),
      link: `/teams/${request.teamId}?tab=requests`,
    });
  },

  // --- Rooms ---
  SUBMIT_ROOM_BOOKING: (action, before) => {
    const room = before.rooms.find((r) => r.id === action.roomId);
    return notify(adminIdsOf(before, action.companyId), action.requestedBy, {
      kind: 'request',
      title: `${nameOf(before, action.requestedBy)} requested ${room?.name || 'a room'}`,
      body: `${formatFriendlyDate(action.date)}, ${action.startTime}–${action.endTime}`,
      link: '/admin/rooms',
    });
  },

  DECIDE_ROOM_BOOKING: (action, before) => {
    const booking = before.roomBookings.find((b) => b.id === action.bookingId);
    if (!booking) return [];
    const room = before.rooms.find((r) => r.id === booking.roomId);
    const approved = action.status === 'approved';
    return notify([booking.requestedBy], action.by, {
      kind: approved ? 'approved' : 'denied',
      title: `Your booking for ${room?.name || 'a room'} was ${approved ? 'approved' : 'denied'}`,
      body: `${formatFriendlyDate(booking.date)}, ${booking.startTime}–${booking.endTime}`,
      link: '/rooms',
    });
  },

  // Withdrawing a request that was still pending needs no announcement; giving up a booked room does.
  CANCEL_ROOM_BOOKING: (action, before) => {
    const booking = before.roomBookings.find((b) => b.id === action.bookingId);
    if (!booking || booking.status !== 'approved') return [];
    const room = before.rooms.find((r) => r.id === booking.roomId)?.name || 'a room';
    const body = `${formatFriendlyDate(booking.date)}, ${booking.startTime}–${booking.endTime}`;
    if (action.by === booking.requestedBy) {
      return notify(adminIdsOf(before, booking.companyId), action.by, {
        kind: 'event', title: `${nameOf(before, action.by)} canceled their booking for ${room}`, body, link: '/admin/rooms',
      });
    }
    return notify([booking.requestedBy], action.by, {
      kind: 'denied', title: `Your booking for ${room} was canceled`, body, link: '/rooms',
    });
  },

  // --- Chat ---
  CREATE_CHAT_GROUP: (action, before, after) => {
    const group = after.chatGroups[after.chatGroups.length - 1];
    return notify(action.memberIds, action.createdBy, {
      kind: 'chat',
      title: `${nameOf(before, action.createdBy)} added you to ${quote(action.name)}`,
      body: 'A new group chat.',
      link: group ? `/chats/${group.id}` : '/chats',
    });
  },

  // --- Time off: employee -> team manager; a manager's own -> company admin ---
  SUBMIT_LEAVE: ({ leave }, before) => {
    const toAdmin = leave.approverRole === 'admin';
    const recipients = toAdmin
      ? adminIdsOf(before, leave.companyId)
      : getTeamManagerIds(before.memberships, leave.teamId);
    return notify(recipients, leave.userId, {
      kind: 'request',
      title: `${nameOf(before, leave.userId)} requested time off`,
      body: formatDateRange(leave.startDate, leave.endDate),
      link: toAdmin ? '/admin/timeoff' : `/teams/${leave.teamId}?tab=timeoff`,
    });
  },

  DECIDE_LEAVE: (action, before) => {
    const leave = before.leaveRequests.find((l) => l.id === action.leaveId);
    if (!leave) return [];
    const approved = action.status === 'approved';
    return notify([leave.userId], action.by, {
      kind: approved ? 'approved' : 'denied',
      title: `Your time off was ${approved ? 'approved' : 'denied'}`,
      body: formatDateRange(leave.startDate, leave.endDate),
      link: `/teams/${leave.teamId}?tab=timeoff`,
    });
  },

  // --- School club polls ---
  ADD_POLL: (action, before, after) => {
    const poll = after.polls[after.polls.length - 1];
    return notify(memberIdsOf(before, poll.teamId), action.by, {
      kind: 'poll',
      title: `New poll in ${teamNameOf(before, poll.teamId)}: ${poll.question}`,
      body: poll.closesOn ? `Vote by ${formatFriendlyDate(poll.closesOn)}.` : 'Cast your vote on the Polls tab.',
      link: pollLink(poll),
    });
  },

  CLOSE_POLL: (action, before) => {
    const poll = before.polls.find((p) => p.id === action.pollId);
    if (!poll) return [];
    return notify(memberIdsOf(before, poll.teamId), action.by, {
      kind: 'poll',
      title: `Poll closed in ${teamNameOf(before, poll.teamId)}: ${poll.question}`,
      body: describePollResult(poll),
      link: pollLink(poll),
    });
  },

  // --- School club equipment: the advisor hears who takes what and when it's back ---
  CHECK_OUT_EQUIPMENT: (action, before) => {
    const item = before.equipment.find((e) => e.id === action.itemId);
    if (!item) return [];
    return notify(getTeamManagerIds(before.memberships, item.teamId), action.userId, {
      kind: 'equipment',
      title: `${nameOf(before, action.userId)} checked out ${item.name}`,
      body: `${action.purpose}. Due back ${formatFriendlyDate(action.dueOn)}.`,
      link: equipmentLink(item),
    });
  },

  RETURN_EQUIPMENT: (action, before) => {
    const item = before.equipment.find((e) => e.id === action.itemId);
    if (!item?.loan) return [];
    if (item.loan.userId !== action.by) {
      return notify([item.loan.userId], action.by, {
        kind: 'equipment',
        title: `${nameOf(before, action.by)} marked ${item.name} as returned`,
        body: teamNameOf(before, item.teamId),
        link: equipmentLink(item),
      });
    }
    return notify(getTeamManagerIds(before.memberships, item.teamId), action.by, {
      kind: 'equipment',
      title: `${nameOf(before, action.by)} returned ${item.name}`,
      body: teamNameOf(before, item.teamId),
      link: equipmentLink(item),
    });
  },

  // --- Task boards (companies) ---
  ADD_TASK: (action, before, after) => taskAssigned(before, after.tasks[after.tasks.length - 1], action.by),

  UPDATE_TASK: (action, before, after) => {
    const previous = before.tasks.find((t) => t.id === action.taskId);
    const task = after.tasks.find((t) => t.id === action.taskId);
    return task && task.assigneeId !== previous.assigneeId ? taskAssigned(before, task, action.by) : [];
  },

  // Whoever created the task hears when it's ready to check and when it's finished.
  MOVE_TASK: (action, before) => {
    const task = before.tasks.find((t) => t.id === action.taskId);
    if (!task || !['review', 'done'].includes(action.status)) return [];
    const mover = nameOf(before, action.by);
    return notify([task.createdBy], action.by, {
      kind: action.status === 'done' ? 'approved' : 'task',
      title: action.status === 'done' ? `${mover} finished ${quote(task.title)}` : `${mover} moved ${quote(task.title)} to Review`,
      body: teamNameOf(before, task.teamId),
      link: taskLink(task),
    });
  },

  COMMENT_TASK: (action, before) => {
    const task = before.tasks.find((t) => t.id === action.taskId);
    if (!task) return [];
    return notify([task.assigneeId, task.createdBy], action.by, {
      kind: 'task',
      title: `${nameOf(before, action.by)} commented on ${quote(task.title)}`,
      body: action.text.length > 140 ? `${action.text.slice(0, 139)}…` : action.text,
      link: taskLink(task),
    });
  },

  // --- Questions up the chain of command ---
  ASK_QUESTION: (action, before, after) => {
    const question = after.questions[0];
    return notify([question.assignedTo], question.askedBy, {
      kind: 'question',
      title: `${nameOf(before, question.askedBy)} asked you a question`,
      body: quote(question.subject),
      link: `/questions/${question.id}`,
    });
  },

  REFER_QUESTION: (action, before) => {
    const question = before.questions.find((q) => q.id === action.questionId);
    if (!question) return [];
    const referrer = nameOf(before, action.by);
    return [
      ...notify([action.to], action.by, {
        kind: 'referral',
        title: `${referrer} referred a question to you`,
        body: action.note ? `${quote(question.subject)}: ${action.note}` : quote(question.subject),
        link: `/questions/${question.id}`,
      }),
      ...notify([question.askedBy], action.by, {
        kind: 'referral',
        title: `${referrer} sent your question up to ${nameOf(before, action.to)}`,
        body: quote(question.subject),
        link: `/questions/${question.id}`,
      }),
    ];
  },

  ANSWER_QUESTION: (action, before) => {
    const question = before.questions.find((q) => q.id === action.questionId);
    if (!question) return [];
    const answerer = nameOf(before, action.by);
    // Anyone who referred it up gets to see how it turned out.
    const referrers = question.thread.filter((e) => e.kind === 'referred').map((e) => e.by);
    return [
      ...notify([question.askedBy], action.by, {
        kind: 'answer',
        title: `${answerer} answered your question`,
        body: quote(question.subject),
        link: `/questions/${question.id}`,
      }),
      ...notify(referrers.filter((id) => id !== question.askedBy), action.by, {
        kind: 'answer',
        title: `${answerer} answered a question you referred`,
        body: quote(question.subject),
        link: `/questions/${question.id}`,
      }),
    ];
  },

  FOLLOW_UP_QUESTION: (action, before) => {
    const question = before.questions.find((q) => q.id === action.questionId);
    if (!question) return [];
    return notify([question.assignedTo], action.by, {
      kind: 'question',
      title: `${nameOf(before, action.by)} followed up on a question`,
      body: quote(question.subject),
      link: `/questions/${question.id}`,
    });
  },

  RESOLVE_QUESTION: (action, before) => {
    const question = before.questions.find((q) => q.id === action.questionId);
    if (!question) return [];
    const asker = nameOf(before, action.by);
    return notify([question.assignedTo], action.by, {
      kind: 'approved',
      title: question.status === 'open' ? `${asker} no longer needs an answer` : `${asker} marked your answer as resolved`,
      body: quote(question.subject),
      link: `/questions/${question.id}`,
    });
  },
};

/** The notifications one action creates (an empty list for most actions). */
export function buildNotifications(action, before, after) {
  const rule = RULES[action.type];
  return rule ? rule(action, before, after) : [];
}

/** Adds new notifications to the front, keeping each person's list to MAX_PER_USER. */
export function addNotifications(state, notes) {
  const createdAt = new Date().toISOString();
  const created = notes.map((note) => ({ id: nextId('note'), createdAt, read: false, ...note }));
  const countByUser = {};
  const kept = [...created, ...state.notifications].filter((n) => {
    countByUser[n.userId] = (countByUser[n.userId] || 0) + 1;
    return countByUser[n.userId] <= MAX_PER_USER;
  });
  return { ...state, notifications: kept };
}
