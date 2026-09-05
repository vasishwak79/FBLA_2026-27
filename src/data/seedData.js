// Seed/demo data for Club Hub.
//
// NOTE ON AUTH: this is a client-side prototype with no server, so "passwords"
// here are plain demo strings compared in the browser (see context/AppContext.jsx).
// That is fine for a local demo/competition build, but is NOT how a real
// production login should ever work — a real deployment would hash passwords
// server-side and never ship them to the client.

export const seedUsers = [
  {
    id: 'user-admin-1',
    name: 'Dr. Elaine Wallace',
    email: 'admin@clubhub.edu',
    password: 'admin123',
    role: 'admin',
    status: 'approved',
    title: 'School Activities Director',
  },
  {
    id: 'user-advisor-1',
    name: 'Ms. Rivera',
    email: 'rivera@clubhub.edu',
    password: 'advisor123',
    role: 'advisor',
    status: 'approved',
    title: 'Robotics Club Advisor',
  },
  {
    id: 'user-advisor-2',
    name: 'Mr. Chen',
    email: 'chen@clubhub.edu',
    password: 'advisor123',
    role: 'advisor',
    status: 'approved',
    title: 'FBLA Chapter Advisor',
  },
  {
    id: 'user-student-1',
    name: 'Ava Thompson',
    email: 'ava@clubhub.edu',
    password: 'student123',
    role: 'student',
    status: 'approved',
    grade: 11,
  },
  {
    id: 'user-student-2',
    name: 'Marcus Lee',
    email: 'marcus@clubhub.edu',
    password: 'student123',
    role: 'student',
    status: 'approved',
    grade: 10,
  },
  {
    id: 'user-student-3',
    name: 'Priya Patel',
    email: 'priya@clubhub.edu',
    password: 'student123',
    role: 'student',
    status: 'pending',
    grade: 9,
  },
];

export const seedClubs = [
  {
    id: 'club-robotics',
    name: 'Robotics Club',
    tagline: 'Design. Build. Compete.',
    description:
      'We design, build, and program competitive robots for regional and state events. All skill levels welcome — no experience required to join.',
    advisorId: 'user-advisor-1',
    status: 'approved',
    joinCode: 'RBTX26',
    theme: {
      accent: '#4f5bd5',
      accentSoft: '#eef0fd',
      banner: 'linear-gradient(135deg, #3a3f9e 0%, #4f5bd5 55%, #7d8cff 100%)',
      emoji: '🤖',
    },
    createdAt: '2026-08-01',
  },
  {
    id: 'club-fbla',
    name: 'FBLA Chapter',
    tagline: 'Future Business Leaders of America',
    description:
      'Developing competent, aspiring business leaders through competitive events, community service, and professional development.',
    advisorId: 'user-advisor-2',
    status: 'approved',
    joinCode: 'FBLA226',
    theme: {
      accent: '#c0632a',
      accentSoft: '#fbeee2',
      banner: 'linear-gradient(135deg, #8a3d12 0%, #c0632a 55%, #e8944f 100%)',
      emoji: '💼',
    },
    createdAt: '2026-08-01',
  },
];

export const seedMemberships = [
  { id: 'mem-1', userId: 'user-advisor-1', clubId: 'club-robotics', role: 'advisor' },
  { id: 'mem-2', userId: 'user-advisor-2', clubId: 'club-fbla', role: 'advisor' },
  { id: 'mem-3', userId: 'user-student-1', clubId: 'club-robotics', role: 'officer' },
  { id: 'mem-4', userId: 'user-student-1', clubId: 'club-fbla', role: 'member' },
  { id: 'mem-5', userId: 'user-student-2', clubId: 'club-fbla', role: 'member' },
];

export const seedEvents = [
  {
    id: 'event-1',
    clubId: 'club-robotics',
    title: 'Build Session: Drivetrain',
    date: '2026-09-10',
    startTime: '15:30',
    endTime: '17:00',
    location: 'STEM Lab',
    description: 'Assembling and testing the new drivetrain before the regional qualifier.',
    createdBy: 'user-student-1',
  },
  {
    id: 'event-2',
    clubId: 'club-robotics',
    title: 'Regional Qualifier',
    date: '2026-09-27',
    startTime: '08:00',
    endTime: '16:00',
    location: 'Central High School Gym',
    description: 'Away competition — bus departs from the main entrance at 7:15 AM.',
    createdBy: 'user-advisor-1',
  },
  {
    id: 'event-3',
    clubId: 'club-fbla',
    title: 'Chapter Meeting',
    date: '2026-09-09',
    startTime: '16:00',
    endTime: '16:45',
    location: 'Room 214',
    description: 'Monthly meeting — competitive event sign-ups and officer elections.',
    createdBy: 'user-advisor-2',
  },
  {
    id: 'event-4',
    clubId: 'club-fbla',
    title: 'Guest Speaker: Local Entrepreneur',
    date: '2026-09-18',
    startTime: '15:45',
    endTime: '16:45',
    location: 'Library Conference Room',
    description: 'Q&A with a local small-business owner on starting a company.',
    createdBy: 'user-student-1',
  },
];

export const seedRooms = [
  { id: 'room-1', name: 'Library Conference Room', building: 'Main Building', capacity: 20, features: 'Projector, whiteboard' },
  { id: 'room-2', name: 'STEM Lab', building: 'Science Wing', capacity: 30, features: '3D printers, workbenches' },
  { id: 'room-3', name: 'Room 214', building: 'Main Building', capacity: 35, features: 'Projector' },
  { id: 'room-4', name: 'Cafeteria (Stage Area)', building: 'Main Building', capacity: 120, features: 'Stage, sound system' },
  { id: 'room-5', name: 'Gymnasium', building: 'Athletics Wing', capacity: 200, features: 'Bleacher seating' },
];

export const seedRoomBookings = [
  {
    id: 'booking-1',
    roomId: 'room-3',
    clubId: 'club-fbla',
    requestedBy: 'user-advisor-2',
    date: '2026-09-09',
    startTime: '16:00',
    endTime: '16:45',
    purpose: 'Monthly chapter meeting',
    status: 'approved',
    createdAt: '2026-08-20',
  },
  {
    id: 'booking-2',
    roomId: 'room-2',
    clubId: 'club-robotics',
    requestedBy: 'user-student-1',
    date: '2026-09-10',
    startTime: '15:30',
    endTime: '17:00',
    purpose: 'Drivetrain build session',
    status: 'pending',
    createdAt: '2026-09-02',
  },
];

export const seedEquipmentRequests = [
  {
    id: 'req-1',
    clubId: 'club-robotics',
    requestedBy: 'user-student-1',
    item: '3 sets of hex-head screwdrivers',
    quantity: 3,
    reason: 'Our current set is missing sizes we need for the new gearbox mounts.',
    status: 'pending_advisor',
    createdAt: '2026-09-03',
    history: [{ status: 'pending_advisor', by: 'user-student-1', at: '2026-09-03', note: 'Submitted request.' }],
  },
  {
    id: 'req-2',
    clubId: 'club-fbla',
    requestedBy: 'user-student-2',
    item: 'Portable PA speaker',
    quantity: 1,
    reason: 'Needed for the guest speaker event so the back of the room can hear.',
    status: 'pending_admin',
    createdAt: '2026-08-28',
    history: [
      { status: 'pending_advisor', by: 'user-student-2', at: '2026-08-28', note: 'Submitted request.' },
      { status: 'pending_admin', by: 'user-advisor-2', at: '2026-08-29', note: 'Approved — forwarding to administration for purchase/loan sign-off.' },
    ],
  },
  {
    id: 'req-3',
    clubId: 'club-robotics',
    requestedBy: 'user-student-1',
    item: 'Replacement LiPo battery pack',
    quantity: 2,
    reason: 'Two of our batteries no longer hold a charge.',
    status: 'approved',
    createdAt: '2026-08-15',
    history: [
      { status: 'pending_advisor', by: 'user-student-1', at: '2026-08-15', note: 'Submitted request.' },
      { status: 'pending_admin', by: 'user-advisor-1', at: '2026-08-16', note: 'Approved — forwarding for budget approval.' },
      { status: 'approved', by: 'user-admin-1', at: '2026-08-18', note: 'Approved. Ordered through the front office.' },
    ],
  },
  {
    id: 'req-4',
    clubId: 'club-fbla',
    requestedBy: 'user-student-2',
    item: 'Branded chapter banner',
    quantity: 1,
    reason: 'For competitions and recruitment tabling.',
    status: 'denied',
    createdAt: '2026-08-10',
    history: [
      { status: 'pending_advisor', by: 'user-student-2', at: '2026-08-10', note: 'Submitted request.' },
      { status: 'denied', by: 'user-advisor-2', at: '2026-08-11', note: 'Chapter already has a banner in the officer closet — check with the treasurer.' },
    ],
  },
];

export const seedClubRequests = [
  {
    id: 'clubreq-1',
    name: 'Chess Club',
    tagline: 'Think three moves ahead.',
    description: 'A casual club for weekly chess matches, puzzles, and a spring tournament.',
    proposedBy: 'user-advisor-1',
    status: 'pending',
    createdAt: '2026-09-01',
  },
];

export const seedClubJoinRequests = [
  {
    id: 'joinreq-1',
    clubId: 'club-robotics',
    userId: 'user-student-2',
    message: "I'd like to help out with the electrical subsystem this year.",
    status: 'pending',
    createdAt: '2026-09-02',
  },
];

export const seedPlannerItems = [
  {
    id: 'plan-1',
    userId: 'user-student-1',
    title: 'Study for AP Chem quiz',
    date: '2026-09-08',
    time: '19:00',
    notes: 'Chapters 5–6, focus on equilibrium.',
    done: false,
  },
  {
    id: 'plan-2',
    userId: 'user-student-1',
    title: 'College app essay draft',
    date: '2026-09-12',
    time: '',
    notes: '',
    done: false,
  },
  {
    id: 'plan-3',
    userId: 'user-student-1',
    title: 'Dentist appointment',
    date: '2026-09-09',
    time: '09:30',
    notes: '',
    done: false,
  },
];
