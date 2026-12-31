// Seed/demo data for Commons.
//
// NOTE ON AUTH: this is a client-side prototype with no server, so "passwords"
// here are plain demo strings compared in the browser (see context/AppContext.jsx).
// That is fine for a local demo/competition build, but is NOT how a real
// production login should ever work — a real deployment would hash passwords
// server-side and never ship them to the client.

import { addDays, formatDateRange, formatFriendlyDate, todayISO } from '../utils/date.js';

export const seedCompanies = [
  {
    id: 'company-acme',
    type: 'organization',
    name: 'Acme Robotics',
    tagline: 'Industrial robotics, built to last.',
    description: 'Acme Robotics designs and manufactures robotic arms and automation systems for manufacturing plants.',
    createdAt: '2026-06-01',
  },
  {
    id: 'company-nova',
    type: 'organization',
    name: 'Nova Marketing Group',
    tagline: 'Campaigns that actually move the needle.',
    description: 'A full-service marketing agency running paid, content, and brand campaigns for mid-size clients.',
    createdAt: '2026-06-10',
  },
  {
    // A school: students join with the school code, and teams are clubs.
    id: 'company-lincoln',
    type: 'school',
    name: 'Lincoln High School',
    tagline: 'Home of the Lions.',
    description: 'A public high school with more than 30 student clubs and organizations.',
    joinCode: 'LIONS-26',
    createdAt: '2026-08-15',
  },
];

// Every demo account uses the same password so it is easy to show judges.
export const DEMO_PASSWORD = 'Welcome2026';

// The presenter's own account: a company admin at Acme Robotics who gets an
// email for every notification. The name and email come from .env.local
// (VITE_DEMO_NAME, VITE_DEMO_EMAIL), so a real address is never committed to
// GitHub; without them a placeholder is used.
const env = import.meta.env || {};
export const PRESENTER = {
  id: 'user-presenter',
  name: env.VITE_DEMO_NAME || 'Demo Presenter',
  email: env.VITE_DEMO_EMAIL || 'presenter@acmerobotics.example',
};

// Internal ids are stable so teams, requests, chats, and time off below stay linked.
export const seedUsers = [
  // --- Super admin: the platform owner. Not tied to any company. ---
  {
    id: 'user-super-1',
    name: 'Platform Owner',
    email: 'owner@companyhub.example',
    password: DEMO_PASSWORD,
    role: 'super_admin',
    companyId: null,
    status: 'approved',
    title: 'Site Administrator',
  },

  // --- Acme Robotics ---
  {
    id: 'user-admin-acme',
    name: 'Maya Thompson',
    email: 'maya.thompson@acmerobotics.example',
    password: DEMO_PASSWORD,
    role: 'company_admin',
    companyId: 'company-acme',
    status: 'approved',
    title: 'Head of Operations',
  },
  {
    id: PRESENTER.id,
    name: PRESENTER.name,
    email: PRESENTER.email,
    password: DEMO_PASSWORD,
    role: 'company_admin',
    companyId: 'company-acme',
    status: 'approved',
    title: 'Operations Director',
    // Emailed the moment something needs them (see hooks/useNotificationEmails.js).
    emailNotifications: true,
    reminderEmail: PRESENTER.email,
  },
  {
    id: 'user-manager-acme-eng',
    name: 'Daniel Kim',
    email: 'daniel.kim@acmerobotics.example',
    password: DEMO_PASSWORD,
    role: 'manager',
    companyId: 'company-acme',
    status: 'approved',
    title: 'Engineering Manager',
  },
  {
    id: 'user-emp-acme-1',
    name: 'Sofia Ramirez',
    email: 'sofia.ramirez@acmerobotics.example',
    password: DEMO_PASSWORD,
    role: 'employee',
    companyId: 'company-acme',
    status: 'approved',
    title: 'Firmware Engineer',
  },
  {
    id: 'user-emp-acme-2',
    name: 'Ethan Brooks',
    email: 'ethan.brooks@acmerobotics.example',
    password: DEMO_PASSWORD,
    role: 'employee',
    companyId: 'company-acme',
    status: 'approved',
    title: 'Mechanical Engineer',
  },
  {
    id: 'user-emp-acme-4',
    name: 'Grace Liu',
    email: 'grace.liu@acmerobotics.example',
    password: DEMO_PASSWORD,
    role: 'employee',
    companyId: 'company-acme',
    status: 'approved',
    title: 'Technical Writer',
  },
  {
    // Signed up but not approved yet — shows the admin's approve-and-assign-a-role step.
    id: 'user-emp-acme-3',
    name: 'Noah Patel',
    email: 'noah.patel@acmerobotics.example',
    password: DEMO_PASSWORD,
    role: 'employee',
    companyId: 'company-acme',
    status: 'pending',
    title: '',
    needsOnboarding: true,
  },

  // --- Nova Marketing Group ---
  {
    id: 'user-admin-nova',
    name: 'Olivia Bennett',
    email: 'olivia.bennett@novamarketing.example',
    password: DEMO_PASSWORD,
    role: 'company_admin',
    companyId: 'company-nova',
    status: 'approved',
    title: 'Director of Operations',
  },
  {
    id: 'user-manager-nova-mkt',
    name: 'Ryan Foster',
    email: 'ryan.foster@novamarketing.example',
    password: DEMO_PASSWORD,
    role: 'manager',
    companyId: 'company-nova',
    status: 'approved',
    title: 'Marketing Manager',
  },
  {
    id: 'user-emp-nova-1',
    name: 'Chloe Adams',
    email: 'chloe.adams@novamarketing.example',
    password: DEMO_PASSWORD,
    role: 'employee',
    companyId: 'company-nova',
    status: 'approved',
    title: 'Content Strategist',
  },

  // --- Lincoln High School (a school: teachers are "manager", students "employee") ---
  {
    id: 'user-admin-lincoln',
    name: 'Angela Ruiz',
    email: 'angela.ruiz@lincolnhs.example',
    password: DEMO_PASSWORD,
    role: 'company_admin',
    companyId: 'company-lincoln',
    status: 'approved',
    title: 'Assistant Principal',
  },
  {
    id: 'user-teacher-lincoln-1',
    name: 'Marcus Lee',
    email: 'marcus.lee@lincolnhs.example',
    password: DEMO_PASSWORD,
    role: 'manager',
    companyId: 'company-lincoln',
    status: 'approved',
    title: 'Business teacher',
  },
  {
    id: 'user-teacher-lincoln-2',
    name: 'Priya Shah',
    email: 'priya.shah@lincolnhs.example',
    password: DEMO_PASSWORD,
    role: 'manager',
    companyId: 'company-lincoln',
    status: 'approved',
    title: 'Physics teacher',
  },
  {
    id: 'user-student-lincoln-1',
    name: 'Ava Johnson',
    email: 'ava.johnson@lincolnhs.example',
    password: DEMO_PASSWORD,
    role: 'employee',
    companyId: 'company-lincoln',
    status: 'approved',
    title: 'Grade 12',
  },
  {
    id: 'user-student-lincoln-2',
    name: 'Liam Chen',
    email: 'liam.chen@lincolnhs.example',
    password: DEMO_PASSWORD,
    role: 'employee',
    companyId: 'company-lincoln',
    status: 'approved',
    title: 'Grade 10',
  },
  {
    id: 'user-student-lincoln-3',
    name: 'Zoe Martinez',
    email: 'zoe.martinez@lincolnhs.example',
    password: DEMO_PASSWORD,
    role: 'employee',
    companyId: 'company-lincoln',
    status: 'approved',
    title: 'Grade 11',
  },

  // --- Pending company registration, awaiting the Super Admin ---
  {
    id: 'user-admin-pending',
    name: 'Jamal Carter',
    email: 'jamal.carter@brightpath.example',
    password: DEMO_PASSWORD,
    role: 'company_admin',
    companyId: null,
    status: 'pending',
    title: '',
    needsOnboarding: true,
    proposedCompany: {
      type: 'organization',
      name: 'BrightPath Consulting',
      tagline: 'Strategy consulting for growing nonprofits.',
      description: 'BrightPath helps nonprofit organizations plan programs, raise funds, and measure impact.',
    },
  },
];

export const seedTeams = [
  {
    id: 'team-acme-eng',
    companyId: 'company-acme',
    name: 'Engineering',
    tagline: 'We build the robots.',
    description: 'Firmware, mechanical design, and controls for every Acme product line.',
    advisorId: 'user-manager-acme-eng',
    joinCode: 'ACME-ENG',
    theme: { accent: '#2b67c9', icon: 'code' },
    page: {
      template: 'classic',
      sections: [
        { id: 'sec-eng-1', type: 'text', title: 'About Engineering', body: 'Firmware, mechanical design, and controls for every Acme product line.\n\nWe ship in two-week sprints and demo to the leadership team at the end of each one.' },
        { id: 'sec-eng-2', type: 'meeting', title: 'Team rhythm', when: 'Daily stand-up at 9:30 AM; sprint planning every other Monday', where: 'Conference Room A', notes: 'Stand-ups are 15 minutes. Join on video if you are remote.' },
        { id: 'sec-eng-3', type: 'people', title: 'Who leads us' },
      ],
    },
    createdAt: '2026-06-02',
  },
  {
    id: 'team-nova-mkt',
    companyId: 'company-nova',
    name: 'Marketing',
    tagline: 'Brand, content, and campaigns.',
    description: 'Plans and runs every client-facing campaign, from strategy to creative to reporting.',
    advisorId: 'user-manager-nova-mkt',
    joinCode: 'NOVA-MKT',
    theme: { accent: '#c4314b', icon: 'megaphone' },
    createdAt: '2026-06-11',
  },
  {
    id: 'team-lincoln-fbla',
    companyId: 'company-lincoln',
    name: 'FBLA',
    tagline: 'Future Business Leaders of America',
    description: 'Lincoln\'s chapter of FBLA: we compete in business events, run fundraisers, and practice leadership.',
    advisorId: 'user-teacher-lincoln-1',
    joinCode: 'FBLA-LHS',
    requireApplication: false,
    theme: { accent: '#1d4ed8', icon: 'briefcase' },
    page: {
      template: 'spotlight',
      sections: [
        { id: 'sec-fbla-1', type: 'text', title: 'Welcome to Lincoln FBLA', body: 'Lincoln\'s chapter of FBLA: we compete in business events, run fundraisers, and practice leadership.\n\nNew members are welcome all year. Ask an officer for the join code.' },
        { id: 'sec-fbla-2', type: 'announcements', title: 'Announcements', items: [
          { id: 'item-fbla-1', date: '2026-11-06', text: 'Regional Leadership Conference sign-ups close Friday, Nov 13. Pick your competitive event with Mr. Lee.' },
          { id: 'item-fbla-2', date: '2026-10-28', text: 'Thanks to everyone who helped at the fall fundraiser. We raised $640!' },
        ] },
        { id: 'sec-fbla-3', type: 'meeting', title: 'When we meet', when: 'Tuesdays, 3:15 – 4:15 PM', where: 'Room 204 (Business Lab)', notes: 'Bring a laptop on practice weeks.' },
        { id: 'sec-fbla-4', type: 'people', title: 'Advisor and officers' },
        { id: 'sec-fbla-5', type: 'links', title: 'Links', items: [
          { id: 'item-fbla-3', label: 'FBLA national website', url: 'https://www.fbla.org' },
        ] },
      ],
    },
    createdAt: '2026-08-20',
  },
  {
    id: 'team-lincoln-robotics',
    companyId: 'company-lincoln',
    name: 'Robotics Club',
    tagline: 'Build. Code. Compete.',
    description: 'We design, build, and program a competition robot every season.',
    advisorId: 'user-teacher-lincoln-2',
    joinCode: 'BOTS-26',
    // After entering the code, students apply and the advisor approves.
    requireApplication: true,
    theme: { accent: '#c2410c', icon: 'robot' },
    page: {
      template: 'bulletin',
      sections: [
        { id: 'sec-bot-1', type: 'announcements', title: 'Announcements', items: [
          { id: 'item-bot-3', date: '2026-11-06', text: 'You can now check out a 3D printer yourself. Open the Equipment tab to see which ones are free.' },
          { id: 'item-bot-1', date: '2026-11-05', text: 'Scrimmage against Westfield on Saturday, Nov 14. Drive team practice is Thursday.' },
          { id: 'item-bot-2', date: '2026-11-01', text: 'New this season: a programming sub-team. Talk to Zoe if you want to write code.' },
        ] },
        { id: 'sec-bot-2', type: 'text', title: 'About us', body: 'We design, build, and program a competition robot every season.\n- Mechanical: build the drivetrain and arm\n- Programming: autonomous routines and driver controls\n- Outreach: demos for middle schools' },
        { id: 'sec-bot-3', type: 'meeting', title: 'Build sessions', when: 'Mondays and Thursdays, 3:30 – 5:30 PM', where: 'Engineering Lab, STEM Wing', notes: 'Closed-toe shoes required in the lab.' },
        { id: 'sec-bot-4', type: 'people', title: 'Advisor and officers' },
      ],
    },
    createdAt: '2026-08-22',
  },
  {
    id: 'team-lincoln-art',
    companyId: 'company-lincoln',
    name: 'Art Club',
    tagline: 'Make something every week.',
    description: 'A relaxed place to draw, paint, and try new materials, whatever your skill level.',
    advisorId: 'user-teacher-lincoln-1',
    joinCode: 'ARTS-26',
    requireApplication: false,
    theme: { accent: '#9333ea', icon: 'palette' },
    page: {
      template: 'document',
      sections: [
        { id: 'sec-art-1', type: 'text', title: 'About Art Club', body: 'A relaxed place to draw, paint, and try new materials, whatever your skill level. Supplies are provided.' },
        { id: 'sec-art-2', type: 'text', title: 'How to get involved', body: '- Come to open studio any Thursday\n- Bring a sketchbook if you have one\n- Submit work for the spring gallery night' },
        { id: 'sec-art-3', type: 'meeting', title: 'Open studio', when: 'Thursdays, 3:15 – 4:30 PM', where: 'Art Room 110', notes: '' },
      ],
    },
    createdAt: '2026-08-25',
  },
];

export const seedMemberships = [
  { id: 'mem-1', userId: 'user-manager-acme-eng', teamId: 'team-acme-eng', role: 'manager' },
  { id: 'mem-2', userId: 'user-emp-acme-1', teamId: 'team-acme-eng', role: 'lead' },
  { id: 'mem-3', userId: 'user-emp-acme-2', teamId: 'team-acme-eng', role: 'member' },
  { id: 'mem-4', userId: 'user-manager-nova-mkt', teamId: 'team-nova-mkt', role: 'manager' },
  { id: 'mem-5', userId: 'user-emp-nova-1', teamId: 'team-nova-mkt', role: 'member' },
  { id: 'mem-l1', userId: 'user-teacher-lincoln-1', teamId: 'team-lincoln-fbla', role: 'manager' },
  { id: 'mem-l2', userId: 'user-student-lincoln-1', teamId: 'team-lincoln-fbla', role: 'lead' },
  { id: 'mem-l3', userId: 'user-student-lincoln-2', teamId: 'team-lincoln-fbla', role: 'member' },
  { id: 'mem-l4', userId: 'user-teacher-lincoln-2', teamId: 'team-lincoln-robotics', role: 'manager' },
  { id: 'mem-l5', userId: 'user-student-lincoln-3', teamId: 'team-lincoln-robotics', role: 'lead' },
  { id: 'mem-l6', userId: 'user-teacher-lincoln-1', teamId: 'team-lincoln-art', role: 'manager' },
  { id: 'mem-l7', userId: 'user-student-lincoln-3', teamId: 'team-lincoln-art', role: 'member' },
  { id: 'mem-l8', userId: 'user-student-lincoln-2', teamId: 'team-lincoln-robotics', role: 'member' },
];

export const seedEvents = [
  {
    id: 'event-1',
    teamId: 'team-acme-eng',
    title: 'Sprint Planning',
    date: '2026-10-19',
    startTime: '10:00',
    endTime: '11:00',
    location: 'Conference Room A',
    description: 'Plan the next two-week sprint and review the backlog.',
    createdBy: 'user-manager-acme-eng',
  },
  {
    id: 'event-2',
    teamId: 'team-acme-eng',
    title: 'Robot Demo Day',
    date: '2026-10-28',
    startTime: '13:00',
    endTime: '16:00',
    location: 'Innovation Lab',
    description: 'Live demo of the new gripper arm for the leadership team.',
    createdBy: 'user-emp-acme-1',
  },
  {
    id: 'event-3',
    teamId: 'team-nova-mkt',
    title: 'Campaign Kickoff: Fall Launch',
    date: '2026-10-16',
    startTime: '09:30',
    endTime: '10:30',
    location: 'Brainstorm Room',
    description: 'Kickoff meeting with the client for the Q4 campaign.',
    createdBy: 'user-manager-nova-mkt',
  },
  {
    id: 'event-4',
    teamId: 'team-nova-mkt',
    title: 'Content Calendar Review',
    date: '2026-10-23',
    startTime: '14:00',
    endTime: '14:45',
    location: 'Main Conference Room',
    description: '',
    createdBy: 'user-emp-nova-1',
  },
  { id: 'event-l1', teamId: 'team-lincoln-fbla', title: 'Chapter meeting', date: '2026-11-10', startTime: '15:15', endTime: '16:15', location: 'Room 204', description: 'Event sign-ups and practice tests.', createdBy: 'user-teacher-lincoln-1' },
  { id: 'event-l2', teamId: 'team-lincoln-fbla', title: 'Regional Leadership Conference', date: '2026-11-21', startTime: '08:00', endTime: '15:00', location: 'Lincoln Convention Center', description: '', createdBy: 'user-student-lincoln-1' },
  { id: 'event-l3', teamId: 'team-lincoln-robotics', title: 'Build session', date: '2026-11-09', startTime: '15:30', endTime: '17:30', location: 'Engineering Lab', description: '', createdBy: 'user-teacher-lincoln-2' },
  { id: 'event-l4', teamId: 'team-lincoln-robotics', title: 'Scrimmage vs. Westfield', date: '2026-11-14', startTime: '10:00', endTime: '14:00', location: 'Westfield High gym', description: '', createdBy: 'user-student-lincoln-3' },
  { id: 'event-l5', teamId: 'team-lincoln-art', title: 'Open studio', date: '2026-11-12', startTime: '15:15', endTime: '16:30', location: 'Art Room 110', description: '', createdBy: 'user-teacher-lincoln-1' },
];

export const seedRooms = [
  { id: 'room-acme-1', companyId: 'company-acme', name: 'Innovation Lab', building: 'Building A', capacity: 25, features: '3D printers, workbenches' },
  { id: 'room-acme-2', companyId: 'company-acme', name: 'Conference Room A', building: 'Building A', capacity: 12, features: 'Projector, video conferencing' },
  { id: 'room-nova-1', companyId: 'company-nova', name: 'Brainstorm Room', building: 'Main Office', capacity: 8, features: 'Whiteboards, sticky notes wall' },
  { id: 'room-nova-2', companyId: 'company-nova', name: 'Main Conference Room', building: 'Main Office', capacity: 20, features: 'Projector, video conferencing' },
  { id: 'room-lincoln-1', companyId: 'company-lincoln', name: 'Room 204 (Business Lab)', building: 'Main Building', capacity: 30, features: 'Projector, 30 laptops' },
  { id: 'room-lincoln-2', companyId: 'company-lincoln', name: 'Library Media Center', building: 'Main Building', capacity: 60, features: 'Presentation screen, quiet study rooms' },
  { id: 'room-lincoln-3', companyId: 'company-lincoln', name: 'Engineering Lab', building: 'STEM Wing', capacity: 24, features: 'Workbenches, 3D printers' },
];

export const seedRoomBookings = [
  {
    id: 'booking-1',
    companyId: 'company-acme',
    roomId: 'room-acme-2',
    teamId: 'team-acme-eng',
    requestedBy: 'user-manager-acme-eng',
    date: '2026-10-19',
    startTime: '10:00',
    endTime: '11:00',
    purpose: 'Sprint planning meeting',
    status: 'approved',
    createdAt: '2026-09-10',
  },
  {
    id: 'booking-2',
    companyId: 'company-acme',
    roomId: 'room-acme-1',
    teamId: 'team-acme-eng',
    requestedBy: 'user-emp-acme-1',
    date: '2026-10-28',
    startTime: '13:00',
    endTime: '16:00',
    purpose: 'Robot demo day',
    status: 'pending',
    createdAt: '2026-09-14',
  },
  {
    id: 'booking-3',
    companyId: 'company-nova',
    roomId: 'room-nova-1',
    teamId: 'team-nova-mkt',
    requestedBy: 'user-manager-nova-mkt',
    date: '2026-10-16',
    startTime: '09:30',
    endTime: '10:30',
    purpose: 'Client kickoff call',
    status: 'pending',
    createdAt: '2026-09-15',
  },
  {
    id: 'booking-l1',
    companyId: 'company-lincoln',
    roomId: 'room-lincoln-1',
    teamId: 'team-lincoln-fbla',
    requestedBy: 'user-teacher-lincoln-1',
    date: '2026-11-10',
    startTime: '15:15',
    endTime: '16:15',
    purpose: 'Chapter meeting',
    status: 'approved',
    createdAt: '2026-11-02',
  },
  {
    id: 'booking-l2',
    companyId: 'company-lincoln',
    roomId: 'room-lincoln-2',
    teamId: 'team-lincoln-robotics',
    requestedBy: 'user-student-lincoln-3',
    date: '2026-11-19',
    startTime: '18:00',
    endTime: '19:30',
    purpose: 'Robot demo night for families',
    status: 'pending',
    createdAt: '2026-11-04',
  },
];

export const seedResourceRequests = [
  {
    id: 'req-1',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    requestedBy: 'user-emp-acme-2',
    item: 'Extra monitor',
    quantity: 1,
    reason: 'Debugging firmware alongside the oscilloscope feed needs a second screen.',
    status: 'pending_manager',
    createdAt: '2026-09-12',
    history: [{ status: 'pending_manager', by: 'user-emp-acme-2', at: '2026-09-12', note: 'Submitted request.' }],
  },
  {
    id: 'req-2',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    requestedBy: 'user-emp-acme-1',
    item: 'Laptop docking station',
    quantity: 1,
    reason: 'Current one is failing intermittently, dropping the external display.',
    status: 'pending_admin',
    createdAt: '2026-09-08',
    history: [
      { status: 'pending_manager', by: 'user-emp-acme-1', at: '2026-09-08', note: 'Submitted request.' },
      { status: 'pending_admin', by: 'user-manager-acme-eng', at: '2026-09-09', note: 'Approved — forwarding for purchase.' },
    ],
  },
  {
    id: 'req-3',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    requestedBy: 'user-emp-acme-2',
    item: 'Replacement mechanical keyboard',
    quantity: 1,
    reason: 'A few keys have stopped registering.',
    status: 'approved',
    createdAt: '2026-08-20',
    history: [
      { status: 'pending_manager', by: 'user-emp-acme-2', at: '2026-08-20', note: 'Submitted request.' },
      { status: 'pending_admin', by: 'user-manager-acme-eng', at: '2026-08-21', note: 'Approved — forwarding for purchase.' },
      { status: 'approved', by: 'user-admin-acme', at: '2026-08-22', note: 'Approved. Ordered through IT.' },
    ],
  },
  {
    id: 'req-4',
    companyId: 'company-nova',
    teamId: 'team-nova-mkt',
    requestedBy: 'user-emp-nova-1',
    item: 'Ring light for video shoots',
    quantity: 1,
    reason: 'For the new short-form video content series.',
    status: 'denied',
    createdAt: '2026-08-15',
    history: [
      { status: 'pending_manager', by: 'user-emp-nova-1', at: '2026-08-15', note: 'Submitted request.' },
      { status: 'denied', by: 'user-manager-nova-mkt', at: '2026-08-16', note: 'We already have one in the equipment closet — check with the studio calendar.' },
    ],
  },
  {
    id: 'req-l1',
    companyId: 'company-lincoln',
    teamId: 'team-lincoln-fbla',
    requestedBy: 'user-student-lincoln-1',
    item: 'Tri-fold presentation boards',
    quantity: 4,
    reason: 'For our presentation events at the Regional Leadership Conference.',
    status: 'pending_manager',
    createdAt: '2026-11-05',
    history: [{ status: 'pending_manager', by: 'user-student-lincoln-1', at: '2026-11-05', note: 'Submitted request.' }],
  },
];

export const seedTeamRequests = [
  {
    id: 'teamreq-1',
    companyId: 'company-acme',
    name: 'Product',
    tagline: 'Roadmap, specs, and customer research.',
    description: 'Owns the product roadmap and works across Engineering and Sales to prioritize what gets built next.',
    proposedBy: 'user-manager-acme-eng',
    status: 'pending',
    createdAt: '2026-09-11',
  },
];

export const seedTeamJoinRequests = [
  {
    id: 'joinreq-1',
    teamId: 'team-acme-eng',
    userId: 'user-emp-acme-4',
    message: 'I write all our internal engineering docs already — would love formal access to the team calendar.',
    status: 'pending',
    createdAt: '2026-09-13',
  },
  {
    id: 'joinreq-l1',
    teamId: 'team-lincoln-robotics',
    userId: 'user-student-lincoln-1',
    message: "I've been learning Python and want to help program the robot.",
    status: 'pending',
    createdAt: '2026-11-05',
  },
];

export const seedLeaveRequests = [
  {
    id: 'leave-1',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    userId: 'user-emp-acme-2',
    startDate: '2026-10-15',
    endDate: '2026-10-16',
    type: 'vacation',
    note: 'Long weekend trip.',
    status: 'approved',
    approverRole: 'manager',
    createdAt: '2026-10-05',
  },
  {
    id: 'leave-2',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    userId: 'user-emp-acme-1',
    startDate: '2026-10-22',
    endDate: '2026-10-22',
    type: 'personal',
    note: 'Moving day.',
    status: 'pending',
    approverRole: 'manager',
    createdAt: '2026-10-12',
  },
  {
    id: 'leave-3',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    userId: 'user-manager-acme-eng',
    startDate: '2026-10-29',
    endDate: '2026-10-30',
    type: 'vacation',
    note: 'Conference travel plus a day off.',
    status: 'pending',
    approverRole: 'admin',
    createdAt: '2026-10-12',
  },
];

export const seedPlannerItems = [
  {
    id: 'plan-1',
    userId: 'user-emp-acme-1',
    title: 'Prep robot demo script',
    date: '2026-10-27',
    time: '15:00',
    notes: 'Walk through the gripper arm sequence twice before the real thing.',
    done: false,
  },
  {
    id: 'plan-2',
    userId: 'user-emp-acme-1',
    title: 'Performance review self-assessment',
    date: '2026-10-22',
    time: '',
    notes: '',
    done: false,
  },
  {
    id: 'plan-3',
    userId: 'user-emp-acme-1',
    title: 'Dentist appointment',
    date: '2026-10-20',
    time: '09:30',
    notes: '',
    done: false,
  },
  {
    id: 'plan-l1',
    userId: 'user-student-lincoln-1',
    title: 'Finish FBLA conference registration',
    date: '2026-11-13',
    time: '',
    notes: 'Need the parent permission form signed.',
    done: false,
  },
];

export const seedChatGroups = [
  {
    id: 'chat-1',
    companyId: 'company-acme',
    name: 'Engineering Team',
    createdBy: 'user-manager-acme-eng',
    memberIds: ['user-manager-acme-eng', 'user-emp-acme-1', 'user-emp-acme-2'],
    createdAt: '2026-06-03',
  },
  {
    id: 'chat-2',
    companyId: 'company-acme',
    name: 'Robot Demo Planning',
    createdBy: 'user-manager-acme-eng',
    memberIds: ['user-manager-acme-eng', 'user-emp-acme-1'],
    createdAt: '2026-09-05',
  },
  {
    id: 'chat-3',
    companyId: 'company-nova',
    name: 'Marketing Team',
    createdBy: 'user-manager-nova-mkt',
    memberIds: ['user-manager-nova-mkt', 'user-emp-nova-1'],
    createdAt: '2026-06-12',
  },
  {
    id: 'chat-l1',
    companyId: 'company-lincoln',
    name: 'FBLA Officers',
    createdBy: 'user-teacher-lincoln-1',
    memberIds: ['user-teacher-lincoln-1', 'user-student-lincoln-1'],
    createdAt: '2026-08-21',
  },
];

export const seedChatMessages = [
  { id: 'msg-1', groupId: 'chat-1', senderId: 'user-manager-acme-eng', text: 'Morning team — sprint planning moved to 10am today.', createdAt: '2026-10-12T13:58:00-04:00' },
  { id: 'msg-2', groupId: 'chat-1', senderId: 'user-emp-acme-1', text: 'Got it, see you there.', createdAt: '2026-10-12T14:02:00-04:00' },
  { id: 'msg-3', groupId: 'chat-1', senderId: 'user-emp-acme-2', text: 'Can we also touch on the monitor request I submitted?', createdAt: '2026-10-12T14:05:00-04:00' },
  { id: 'msg-4', groupId: 'chat-2', senderId: 'user-manager-acme-eng', text: 'Booked the Innovation Lab for Oct 2, 1-4pm.', createdAt: '2026-10-11T17:20:00-04:00' },
  { id: 'msg-5', groupId: 'chat-2', senderId: 'user-emp-acme-1', text: "Perfect, I'll have the gripper demo script ready before then.", createdAt: '2026-10-11T17:32:00-04:00' },
  { id: 'msg-6', groupId: 'chat-3', senderId: 'user-manager-nova-mkt', text: 'Client wants to push the kickoff call to 9:30 instead of 9.', createdAt: '2026-10-12T11:10:00-04:00' },
  { id: 'msg-7', groupId: 'chat-3', senderId: 'user-emp-nova-1', text: 'Works for me, updating the invite now.', createdAt: '2026-10-12T11:14:00-04:00' },
  { id: 'msg-l1', groupId: 'chat-l1', senderId: 'user-teacher-lincoln-1', text: 'Officer meeting moved to Wednesday lunch this week.', createdAt: '2026-11-04T12:05:00-05:00' },
  { id: 'msg-l2', groupId: 'chat-l1', senderId: 'user-student-lincoln-1', text: "Got it. I'll bring the conference sign-up sheet.", createdAt: '2026-11-04T12:20:00-05:00' },
];

// Where each person last caught up in each chat (see utils/chatReads.js):
// the time of the newest message they had seen. Daniel hasn't seen the latest
// message in either of his chats, so his Chat link shows 2 unread; Sofia and
// Ethan are caught up. Anyone not listed hasn't opened their chats yet, so
// everything others sent there is unread.
export const seedChatReads = {
  'user-manager-acme-eng': { 'chat-1': '2026-10-12T14:02:00-04:00', 'chat-2': '2026-10-11T17:20:00-04:00' },
  'user-emp-acme-1': { 'chat-1': '2026-10-12T14:05:00-04:00', 'chat-2': '2026-10-11T17:32:00-04:00' },
  'user-emp-acme-2': { 'chat-1': '2026-10-12T14:05:00-04:00' },
};

// Task boards, for the companies. Due dates count from the day the demo data is first loaded, so
// the boards always have something due soon and one thing overdue.
const inDays = (days) => addDays(todayISO(), days);
const seedCheck = (id, text, done = false) => ({ id, text, done });
const seedComment = (id, by, daysAgo, text) => ({ id, by, at: `${inDays(-daysAgo)}T14:10:00`, text });
const seedTask = (id, teamId, projectId, title, details) => ({
  id,
  teamId,
  projectId,
  title,
  description: '',
  assigneeId: null,
  dueDate: '',
  priority: 'medium',
  status: 'todo',
  checklist: [],
  comments: [],
  needs: [],
  createdAt: `${inDays(-9)}T09:00:00`,
  completedAt: details.status === 'done' ? `${inDays(-2)}T16:00:00` : null,
  ...details,
});

export const seedProjects = [
  { id: 'project-eng-1', teamId: 'team-acme-eng', name: 'Gripper arm v2', description: 'A gentler gripper that can pick up glass without breaking it.', createdBy: 'user-manager-acme-eng', createdAt: inDays(-20) },
  { id: 'project-eng-2', teamId: 'team-acme-eng', name: 'Lab upgrade', description: 'A second workbench and working equipment for everyone.', createdBy: 'user-emp-acme-1', createdAt: inDays(-12) },
  { id: 'project-nova-1', teamId: 'team-nova-mkt', name: 'Client launch campaign', description: '', createdBy: 'user-manager-nova-mkt', createdAt: inDays(-10) },
];

const [DANIEL, SOFIA, ETHAN] = ['user-manager-acme-eng', 'user-emp-acme-1', 'user-emp-acme-2'];
const [RYAN, CHLOE] = ['user-manager-nova-mkt', 'user-emp-nova-1'];

export const seedTasks = [
  // Acme Engineering. Two of these wait on requests that are in seedResourceRequests.
  seedTask('task-eng-1', 'team-acme-eng', 'project-eng-1', 'Tune the grip force for glass samples', {
    description: 'Find the lowest force that still holds a wet glass. Write the final numbers in the test log.',
    assigneeId: ETHAN, dueDate: inDays(2), priority: 'high', status: 'doing', createdBy: DANIEL,
    checklist: [seedCheck('ck-1', 'Dry glass, 10 lifts', true), seedCheck('ck-2', 'Wet glass, 10 lifts'), seedCheck('ck-3', 'Log the final numbers')],
    comments: [
      seedComment('tc-1', ETHAN, 1, 'Dry glass holds at 4 N. Starting on wet glass next.'),
      seedComment('tc-2', DANIEL, 1, 'Great. Please try 4.5 N too, for comparison.'),
    ],
  }),
  seedTask('task-eng-2', 'team-acme-eng', 'project-eng-1', 'Debug the motor controller firmware', {
    description: 'The left motor stutters below 10% speed.',
    assigneeId: ETHAN, dueDate: inDays(4), priority: 'high', createdBy: SOFIA, needs: [{ type: 'resource', id: 'req-1' }],
  }),
  seedTask('task-eng-3', 'team-acme-eng', 'project-eng-1', 'Write the gripper test plan', {
    assigneeId: SOFIA, dueDate: inDays(1), status: 'review', createdBy: DANIEL,
  }),
  seedTask('task-eng-4', 'team-acme-eng', 'project-eng-1', 'Choose a sensor for the prototype', {
    assigneeId: SOFIA, dueDate: inDays(-3), status: 'done', createdBy: DANIEL,
  }),
  seedTask('task-eng-5', 'team-acme-eng', 'project-eng-1', 'Collect feedback from the leadership team', {
    priority: 'low', createdBy: DANIEL,
  }),
  seedTask('task-eng-6', 'team-acme-eng', 'project-eng-2', 'Set up the second workbench', {
    assigneeId: SOFIA, dueDate: inDays(5), status: 'doing', createdBy: SOFIA, needs: [{ type: 'resource', id: 'req-2' }],
    checklist: [seedCheck('ck-4', 'Clear the corner by the window', true), seedCheck('ck-5', 'Run power and network', true), seedCheck('ck-6', 'Install the docking station')],
  }),
  seedTask('task-eng-7', 'team-acme-eng', 'project-eng-2', 'Replace the worn-out keyboard', {
    assigneeId: ETHAN, priority: 'low', status: 'done', createdBy: SOFIA, needs: [{ type: 'resource', id: 'req-3' }],
  }),
  seedTask('task-eng-8', 'team-acme-eng', 'project-eng-2', 'Review the lab safety checklist', {
    assigneeId: DANIEL, dueDate: inDays(-1), createdBy: DANIEL,
  }),

  // Nova Marketing.
  seedTask('task-nova-1', 'team-nova-mkt', 'project-nova-1', 'Draft three short video scripts', { assigneeId: CHLOE, dueDate: inDays(3), status: 'doing', createdBy: RYAN }),
  seedTask('task-nova-2', 'team-nova-mkt', 'project-nova-1', 'Confirm the photo shoot location', { assigneeId: RYAN, dueDate: inDays(2), priority: 'high', createdBy: RYAN }),
  seedTask('task-nova-3', 'team-nova-mkt', 'project-nova-1', 'Agree on the campaign colors', { assigneeId: CHLOE, status: 'done', createdBy: RYAN }),
];

// School clubs have polls and equipment instead of a task board. These dates
// count from the first load too, so there's always an open poll and a late return.
const [MARCUS, AVA, LIAM] = ['user-teacher-lincoln-1', 'user-student-lincoln-1', 'user-student-lincoln-2'];
const [PRIYA, ZOE] = ['user-teacher-lincoln-2', 'user-student-lincoln-3'];

/** `votes` maps each voter to the number of their choice, counting from 1. */
const seedPoll = (id, teamId, createdBy, daysAgo, question, choices, votes, details = {}) => ({
  id,
  teamId,
  question,
  options: choices.map((text, i) => ({ id: `option-${i + 1}`, text })),
  votes: Object.fromEntries(Object.entries(votes).map(([userId, choice]) => [userId, `option-${choice}`])),
  closesOn: '',
  closedAt: null,
  createdBy,
  createdAt: `${inDays(-daysAgo)}T15:30:00`,
  ...details,
});

export const seedPolls = [
  seedPoll('poll-fbla-1', 'team-lincoln-fbla', AVA, 1, 'Which day should we practice our presentations?',
    ['Tuesday after school', 'Wednesday at lunch', 'Thursday after school'], { [AVA]: 3, [MARCUS]: 3 }, { closesOn: inDays(5) }),
  seedPoll('poll-fbla-2', 'team-lincoln-fbla', AVA, 12, 'What should we sell at the bake sale?',
    ['Cookies', 'Brownies', 'Cupcakes'], { [AVA]: 1, [LIAM]: 1, [MARCUS]: 2 }, { closedAt: `${inDays(-6)}T15:30:00` }),
  seedPoll('poll-bot-1', 'team-lincoln-robotics', ZOE, 2, 'What should we 3D print first for the robot?',
    ['Gripper fingers', 'Wheel guards', 'Battery holder'], { [ZOE]: 1 }, { closesOn: inDays(4) }),
  seedPoll('poll-art-1', 'team-lincoln-art', MARCUS, 3, 'What should our next mural show?',
    ['Our mascot', 'The city skyline', 'A forest'], { [MARCUS]: 2 }),
];

/** One thing a club owns. `loan` is who has it now, and `history` is who had it before. */
const seedItem = (id, teamId, name, location, notes, details = {}) => ({
  id, teamId, name, location, notes, outOfService: false, loan: null, history: [], ...details,
});

export const seedEquipment = [
  seedItem('equip-bot-1', 'team-lincoln-robotics', '3D printer 1', 'Engineering Lab, left bench', 'Large bed, for big parts. PLA or PETG.', {
    history: [{ userId: ZOE, takenOn: inDays(-9), dueOn: inDays(-6), returnedOn: inDays(-7) }],
  }),
  seedItem('equip-bot-2', 'team-lincoln-robotics', '3D printer 2', 'Engineering Lab, left bench', 'Small bed, good for quick tests. PLA only.'),
  seedItem('equip-bot-3', 'team-lincoln-robotics', '3D printer 3', 'Engineering Lab, window bench', 'Can print in two colors. PLA only.', {
    loan: { userId: ZOE, takenOn: inDays(-4), dueOn: inDays(-1), purpose: 'Printing team number plates' },
  }),
  seedItem('equip-bot-4', 'team-lincoln-robotics', '3D printer 4', 'Engineering Lab, window bench', 'The nozzle is clogged. A new one is on order.', { outOfService: true }),
];

// Questions sent up the chain of command, one at each stage so every step
// can be shown: waiting on a manager, referred up to the company admin,
// answered, and resolved.
export const seedQuestions = [
  {
    id: 'question-1',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    askedBy: 'user-emp-acme-2',
    subject: 'Can the company cover a ticket to RoboCon in November?',
    status: 'open',
    level: 'admin',
    assignedTo: 'user-admin-acme',
    createdAt: '2026-10-14T10:12:00-04:00',
    updatedAt: '2026-10-14T15:40:00-04:00',
    thread: [
      {
        id: 'qe-1', kind: 'asked', by: 'user-emp-acme-2', to: 'user-manager-acme-eng', at: '2026-10-14T10:12:00-04:00',
        text: 'The early-bird price ends Friday. It is $450, and the talks on gripper control would help with the demo work.',
      },
      {
        id: 'qe-2', kind: 'referred', by: 'user-manager-acme-eng', to: 'user-admin-acme', at: '2026-10-14T15:40:00-04:00',
        text: "Training budget is Maya's call, but I'm in favor.",
      },
    ],
  },
  {
    id: 'question-2',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    askedBy: 'user-emp-acme-1',
    subject: 'Can I use the Innovation Lab after hours for testing?',
    status: 'answered',
    level: 'manager',
    assignedTo: 'user-manager-acme-eng',
    createdAt: '2026-10-15T09:05:00-04:00',
    updatedAt: '2026-10-15T11:30:00-04:00',
    thread: [
      {
        id: 'qe-3', kind: 'asked', by: 'user-emp-acme-1', to: 'user-manager-acme-eng', at: '2026-10-15T09:05:00-04:00',
        text: "I'd like to run the gripper endurance test overnight on the 26th.",
      },
      {
        id: 'qe-4', kind: 'answer', by: 'user-manager-acme-eng', at: '2026-10-15T11:30:00-04:00',
        text: 'Yes, overnight tests are fine as long as the safety cage stays closed. Leave a note on the lab door with your phone number.',
      },
    ],
  },
  {
    id: 'question-3',
    companyId: 'company-acme',
    teamId: 'team-acme-eng',
    askedBy: 'user-emp-acme-2',
    subject: 'Which CAD license should I request for the new gripper?',
    status: 'open',
    level: 'manager',
    assignedTo: 'user-manager-acme-eng',
    createdAt: '2026-10-16T14:20:00-04:00',
    updatedAt: '2026-10-16T14:20:00-04:00',
    thread: [
      {
        id: 'qe-5', kind: 'asked', by: 'user-emp-acme-2', to: 'user-manager-acme-eng', at: '2026-10-16T14:20:00-04:00',
        text: 'Standard or Professional? Professional has the simulation add-on but costs more per seat.',
      },
    ],
  },
  {
    // Grace isn't on a team yet, so her question went straight to the company admin.
    id: 'question-4',
    companyId: 'company-acme',
    teamId: null,
    askedBy: 'user-emp-acme-4',
    subject: 'How do I get access to the engineering team calendar?',
    status: 'resolved',
    level: 'admin',
    assignedTo: 'user-admin-acme',
    createdAt: '2026-10-13T08:45:00-04:00',
    updatedAt: '2026-10-13T13:10:00-04:00',
    thread: [
      {
        id: 'qe-6', kind: 'asked', by: 'user-emp-acme-4', to: 'user-admin-acme', at: '2026-10-13T08:45:00-04:00',
        text: 'I write the engineering docs and need to see their release dates.',
      },
      {
        id: 'qe-7', kind: 'answer', by: 'user-admin-acme', at: '2026-10-13T11:02:00-04:00',
        text: 'The calendar comes with team membership. Your application to Engineering is in, and I asked Daniel to review it this week.',
      },
      { id: 'qe-8', kind: 'resolved', by: 'user-emp-acme-4', at: '2026-10-13T13:10:00-04:00', text: '' },
    ],
  },
  {
    id: 'question-5',
    companyId: 'company-nova',
    teamId: 'team-nova-mkt',
    askedBy: 'user-emp-nova-1',
    subject: 'Can I work from home on Fridays during the Fall Launch?',
    status: 'open',
    level: 'manager',
    assignedTo: 'user-manager-nova-mkt',
    createdAt: '2026-10-16T16:05:00-04:00',
    updatedAt: '2026-10-16T16:05:00-04:00',
    thread: [
      {
        id: 'qe-9', kind: 'asked', by: 'user-emp-nova-1', to: 'user-manager-nova-mkt', at: '2026-10-16T16:05:00-04:00',
        text: 'Most of my Friday work is writing, and the office is loud during client calls.',
      },
    ],
  },
  {
    id: 'question-l1',
    companyId: 'company-lincoln',
    teamId: 'team-lincoln-fbla',
    askedBy: 'user-student-lincoln-1',
    subject: 'Can we hold a bake sale to raise money for the regional conference?',
    status: 'open',
    level: 'manager',
    assignedTo: 'user-teacher-lincoln-1',
    createdAt: '2026-11-06T14:10:00-05:00',
    updatedAt: '2026-11-06T14:10:00-05:00',
    thread: [
      {
        id: 'qe-l1', kind: 'asked', by: 'user-student-lincoln-1', to: 'user-teacher-lincoln-1', at: '2026-11-06T14:10:00-05:00',
        text: 'We would sell during lunch on Nov 17 and 18. Do we need approval from the front office too?',
      },
    ],
  },
];

// Notifications that match the seed data above, so each demo account has a
// few to show (some already read).
const seedNote = (id, userId, kind, title, body, link, createdAt, read = false) => ({
  id, userId, kind, title, body, link, createdAt, read, actorId: null,
});

export const seedNotifications = [
  // Maya Thompson, Acme company admin
  seedNote('note-seed-1', 'user-admin-acme', 'referral', 'Daniel Kim referred a question to you',
    "“Can the company cover a ticket to RoboCon in November?”: Training budget is Maya's call, but I'm in favor.",
    '/questions/question-1', '2026-10-14T15:40:00-04:00'),
  seedNote('note-seed-2', 'user-admin-acme', 'request', 'Daniel Kim requested time off',
    formatDateRange('2026-10-29', '2026-10-30'), '/admin/timeoff', '2026-10-12T09:15:00-04:00'),
  seedNote('note-seed-3', 'user-admin-acme', 'request', 'Noah Patel wants to join your company',
    'Approve the account and choose their role.', '/admin/accounts', '2026-10-11T12:00:00-04:00'),
  seedNote('note-seed-4', 'user-admin-acme', 'request', 'Daniel Kim proposed a new team: Product',
    'Roadmap, specs, and customer research.', '/admin/teams', '2026-09-11T10:00:00-04:00', true),
  seedNote('note-seed-5', 'user-admin-acme', 'request', 'Daniel Kim forwarded a request: Laptop docking station',
    'Requested by Sofia Ramirez.', '/admin/requests', '2026-09-09T14:00:00-04:00', true),

  // Daniel Kim, Acme Engineering manager
  seedNote('note-seed-6', 'user-manager-acme-eng', 'question', 'Ethan Brooks asked you a question',
    '“Which CAD license should I request for the new gripper?”', '/questions/question-3', '2026-10-16T14:20:00-04:00'),
  seedNote('note-seed-7', 'user-manager-acme-eng', 'request', 'Sofia Ramirez requested time off',
    formatDateRange('2026-10-22', '2026-10-22'), '/teams/team-acme-eng?tab=timeoff', '2026-10-12T16:30:00-04:00'),
  seedNote('note-seed-8', 'user-manager-acme-eng', 'question', 'Ethan Brooks asked you a question',
    '“Can the company cover a ticket to RoboCon in November?”', '/questions/question-1', '2026-10-14T10:12:00-04:00', true),
  seedNote('note-seed-9', 'user-manager-acme-eng', 'request', 'Grace Liu applied to join Engineering',
    '“I write all our internal engineering docs already — would love formal access to the team calendar.”',
    '/teams/team-acme-eng?tab=members', '2026-09-13T11:00:00-04:00'),
  seedNote('note-seed-10', 'user-manager-acme-eng', 'request', 'Ethan Brooks requested Extra monitor',
    'Debugging firmware alongside the oscilloscope feed needs a second screen.',
    '/teams/team-acme-eng?tab=requests', '2026-09-12T10:00:00-04:00', true),

  // Sofia Ramirez, Acme employee and Engineering lead
  seedNote('note-seed-11', 'user-emp-acme-1', 'answer', 'Daniel Kim answered your question',
    '“Can I use the Innovation Lab after hours for testing?”', '/questions/question-2', '2026-10-15T11:30:00-04:00'),
  seedNote('note-seed-12', 'user-emp-acme-1', 'approved', 'Daniel Kim approved your Laptop docking station request',
    'It has gone to the company admin for the final decision.', '/teams/team-acme-eng?tab=requests',
    '2026-09-09T14:00:00-04:00', true),

  // Ethan Brooks, Acme employee
  seedNote('note-seed-13', 'user-emp-acme-2', 'referral', 'Daniel Kim sent your question up to Maya Thompson',
    '“Can the company cover a ticket to RoboCon in November?”', '/questions/question-1', '2026-10-14T15:40:00-04:00'),
  seedNote('note-seed-14', 'user-emp-acme-2', 'approved', 'Your time off was approved',
    formatDateRange('2026-10-15', '2026-10-16'), '/teams/team-acme-eng?tab=timeoff', '2026-10-06T09:00:00-04:00', true),
  seedNote('note-seed-15', 'user-emp-acme-2', 'approved', 'Your Replacement mechanical keyboard request was approved',
    'Approved. Ordered through IT.', '/teams/team-acme-eng?tab=requests', '2026-08-22T15:00:00-04:00', true),

  // Grace Liu, Acme employee
  seedNote('note-seed-16', 'user-emp-acme-4', 'answer', 'Maya Thompson answered your question',
    '“How do I get access to the engineering team calendar?”', '/questions/question-4', '2026-10-13T11:02:00-04:00', true),

  // Platform owner (super admin)
  seedNote('note-seed-17', 'user-super-1', 'request', 'Jamal Carter registered BrightPath Consulting',
    'A new company is waiting for your approval.', '/super/requests', '2026-10-10T09:30:00-04:00'),

  // Nova Marketing Group
  seedNote('note-seed-18', 'user-manager-nova-mkt', 'question', 'Chloe Adams asked you a question',
    '“Can I work from home on Fridays during the Fall Launch?”', '/questions/question-5', '2026-10-16T16:05:00-04:00'),
  seedNote('note-seed-19', 'user-admin-nova', 'request', 'Ryan Foster requested Brainstorm Room',
    `${formatFriendlyDate('2026-10-16')}, 09:30–10:30`, '/admin/rooms', '2026-09-15T10:00:00-04:00'),
  seedNote('note-seed-20', 'user-emp-nova-1', 'denied', 'Ryan Foster denied your Ring light for video shoots request',
    'We already have one in the equipment closet — check with the studio calendar.',
    '/teams/team-nova-mkt?tab=requests', '2026-08-16T10:00:00-04:00', true),

  // Lincoln High School
  seedNote('note-seed-l1', 'user-teacher-lincoln-1', 'question', 'Ava Johnson asked you a question',
    '“Can we hold a bake sale to raise money for the regional conference?”', '/questions/question-l1', '2026-11-06T14:10:00-05:00'),
  seedNote('note-seed-l2', 'user-teacher-lincoln-1', 'request', 'Ava Johnson requested Tri-fold presentation boards × 4',
    'For our presentation events at the Regional Leadership Conference.', '/teams/team-lincoln-fbla?tab=requests', '2026-11-05T10:00:00-05:00'),
  seedNote('note-seed-l3', 'user-teacher-lincoln-2', 'request', 'Ava Johnson applied to join Robotics Club',
    "“I've been learning Python and want to help program the robot.”", '/teams/team-lincoln-robotics?tab=members', '2026-11-05T15:00:00-05:00'),
  seedNote('note-seed-l4', 'user-admin-lincoln', 'request', 'Zoe Martinez requested Library Media Center',
    `${formatFriendlyDate('2026-11-19')}, 18:00–19:30`, '/admin/rooms', '2026-11-04T16:00:00-05:00'),
];
