// Seed/demo data for Company Hub.
//
// NOTE ON AUTH: this is a client-side prototype with no server, so "passwords"
// here are plain demo strings compared in the browser (see context/AppContext.jsx).
// That is fine for a local demo/competition build, but is NOT how a real
// production login should ever work — a real deployment would hash passwords
// server-side and never ship them to the client.

export const seedCompanies = [
  {
    id: 'company-acme',
    name: 'Acme Robotics',
    tagline: 'Industrial robotics, built to last.',
    description: 'Acme Robotics designs and manufactures robotic arms and automation systems for manufacturing plants.',
    createdAt: '2026-06-01',
  },
  {
    id: 'company-nova',
    name: 'Nova Marketing Group',
    tagline: 'Campaigns that actually move the needle.',
    description: 'A full-service marketing agency running paid, content, and brand campaigns for mid-size clients.',
    createdAt: '2026-06-10',
  },
];

// Every demo account uses the same password so it is easy to show judges.
export const DEMO_PASSWORD = 'Welcome2026';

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
    theme: { accent: '#5b5fc7', icon: 'code' },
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
];

export const seedMemberships = [
  { id: 'mem-1', userId: 'user-manager-acme-eng', teamId: 'team-acme-eng', role: 'manager' },
  { id: 'mem-2', userId: 'user-emp-acme-1', teamId: 'team-acme-eng', role: 'lead' },
  { id: 'mem-3', userId: 'user-emp-acme-2', teamId: 'team-acme-eng', role: 'member' },
  { id: 'mem-4', userId: 'user-manager-nova-mkt', teamId: 'team-nova-mkt', role: 'manager' },
  { id: 'mem-5', userId: 'user-emp-nova-1', teamId: 'team-nova-mkt', role: 'member' },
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
];

export const seedRooms = [
  { id: 'room-acme-1', companyId: 'company-acme', name: 'Innovation Lab', building: 'Building A', capacity: 25, features: '3D printers, workbenches' },
  { id: 'room-acme-2', companyId: 'company-acme', name: 'Conference Room A', building: 'Building A', capacity: 12, features: 'Projector, video conferencing' },
  { id: 'room-nova-1', companyId: 'company-nova', name: 'Brainstorm Room', building: 'Main Office', capacity: 8, features: 'Whiteboards, sticky notes wall' },
  { id: 'room-nova-2', companyId: 'company-nova', name: 'Main Conference Room', building: 'Main Office', capacity: 20, features: 'Projector, video conferencing' },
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
];

export const seedChatMessages = [
  { id: 'msg-1', groupId: 'chat-1', senderId: 'user-manager-acme-eng', text: 'Morning team — sprint planning moved to 10am today.', createdAt: '2026-10-12T13:58:00-04:00' },
  { id: 'msg-2', groupId: 'chat-1', senderId: 'user-emp-acme-1', text: 'Got it, see you there.', createdAt: '2026-10-12T14:02:00-04:00' },
  { id: 'msg-3', groupId: 'chat-1', senderId: 'user-emp-acme-2', text: 'Can we also touch on the monitor request I submitted?', createdAt: '2026-10-12T14:05:00-04:00' },
  { id: 'msg-4', groupId: 'chat-2', senderId: 'user-manager-acme-eng', text: 'Booked the Innovation Lab for Oct 2, 1-4pm.', createdAt: '2026-10-11T17:20:00-04:00' },
  { id: 'msg-5', groupId: 'chat-2', senderId: 'user-emp-acme-1', text: "Perfect, I'll have the gripper demo script ready before then.", createdAt: '2026-10-11T17:32:00-04:00' },
  { id: 'msg-6', groupId: 'chat-3', senderId: 'user-manager-nova-mkt', text: 'Client wants to push the kickoff call to 9:30 instead of 9.', createdAt: '2026-10-12T11:10:00-04:00' },
  { id: 'msg-7', groupId: 'chat-3', senderId: 'user-emp-nova-1', text: 'Works for me, updating the invite now.', createdAt: '2026-10-12T11:14:00-04:00' },
];
