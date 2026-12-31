import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, ClipboardCheck, DoorOpen, ListTodo, Vote, MessageSquare, Bell, LayoutTemplate, ArrowRight, ArrowDown, Sparkles,
} from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle.jsx';
import BrandMark from '../components/common/BrandMark.jsx';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll.js';

// The cards in the features section
const FEATURES = [
  {
    Icon: Users,
    title: 'Clubs, teams, and calendars',
    text: 'At a school, students join clubs with a club code (some clubs also ask for an application). At a company, people join teams. Each one gets a member list and a shared calendar, and company teams can request time off on it.',
  },
  {
    Icon: LayoutTemplate,
    title: 'Pages you design',
    text: 'Advisors, officers, and managers pick a template for their page, then add and arrange sections like announcements, meeting times, and links, with a live preview.',
  },
  {
    Icon: ClipboardCheck,
    title: 'Resource requests',
    text: 'Ask for equipment or supplies in a few lines. The request moves from your advisor or manager to the admin, with every step on record.',
  },
  {
    Icon: DoorOpen,
    title: 'Room booking',
    text: 'See which rooms your school or company has, request one for a meeting, and track whether it was approved. Two bookings can never overlap.',
  },
  {
    Icon: ListTodo,
    title: 'Task boards for teams',
    text: 'At a company, drag tasks from To do to Done and watch each project’s progress. A task can ask for the equipment or room it needs, and shows who it’s waiting on.',
  },
  {
    Icon: Vote,
    title: 'Polls and equipment for clubs',
    text: 'At a school, clubs vote on decisions together, and members check out shared equipment like 3D printers. Everyone sees what’s free, who has the rest, and what’s late.',
  },
  {
    Icon: MessageSquare,
    title: 'Chat and questions',
    text: 'Group chats keep club and project talk in one place. Questions go to your advisor or manager, who can refer them up to the admin.',
  },
  {
    Icon: Bell,
    title: 'Notifications and reminders',
    text: 'The bell tells you when something needs your approval or your request is decided, and optional emails remind you about what’s coming up.',
  },
  {
    Icon: Sparkles,
    title: 'Built-in assistant',
    text: 'Ask how anything works, or just say "book a room tomorrow at 2" or "request Friday off". It fills in the request and you confirm it. It also drafts chat replies, and works offline with a built-in help guide.',
  },
];

// The numbered steps under "How it works"
const STEPS = [
  {
    title: 'A school or organization registers',
    text: 'Someone signs up as its admin and picks School or Organization. The platform owner reviews and approves it.',
  },
  {
    title: 'People join',
    text: 'Students enter their school’s code and they’re in. At a company, people pick it and the admin approves each account.',
  },
  {
    title: 'Work follows the chain of command',
    text: 'Requests and questions go to the person above you. If that person can’t decide — or it is their own request — it moves one level up.',
  },
];

// Tools listed in the "Built from scratch" table
const CREDITS = [
  { name: 'React 18', use: 'user interface library', license: 'MIT License', url: 'https://react.dev' },
  { name: 'React Router 6', use: 'page routing', license: 'MIT License', url: 'https://reactrouter.com' },
  { name: 'Vite 5', use: 'development server and build tool', license: 'MIT License', url: 'https://vite.dev' },
  { name: 'Lucide', use: 'icon set', license: 'ISC License', url: 'https://lucide.dev' },
  { name: 'EmailJS', use: 'optional delivery of reminder emails', license: 'third-party service', url: 'https://www.emailjs.com' },
  { name: 'Google Gemini', use: 'optional AI for the assistant (answers and reply drafts)', license: 'third-party service', url: 'https://ai.google.dev' },
];

// Colors the days in the small calendar drawing
function getDayClass(day) {
  const column = day % 7;

  if (day === 9) return 'is-selected';
  if (day === 10 || day === 15 || day === 23) return 'has-event';
  if (day === 11 || day === 12 || day === 18) return 'has-leave';
  if (column === 0 || column === 6) return 'is-weekend';
  return '';
}

// Home page for visitors who are not logged in
export default function LandingPage() {
  const pageRef = useRef(null);
  useRevealOnScroll(pageRef); // fades things in as you scroll

  const days = Array.from({ length: 28 }, (_, i) => i); // four weeks

  return (
    <div className="landing" ref={pageRef}>
      <a href="#main-content" className="skip-link">Skip to main content</a>

      {/* Top bar */}
      <header className="landing-nav">
        <BrandMark />
        <nav aria-label="Page sections" className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#built-with">Built with</a>
        </nav>
        <div className="landing-nav-actions">
          <ThemeToggle />
          <Link to="/login" className="btn ghost">Log in</Link>
          <Link to="/signup" className="btn primary">Sign up</Link>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {/* Big blue intro */}
        <section className="landing-hero">
          <div>
            <p className="eyebrow">Digital resource management for schools and organizations</p>
            <h1>Clubs, teams, rooms, and requests — in one place.</h1>
            <p className="landing-lead">
              Commons gives every school and organization its own space. Students join clubs with a code,
              employees join teams, and everyone shares calendars and sends requests up a clear chain of
              approval instead of through scattered emails and spreadsheets.
            </p>
            <div className="landing-cta-row">
              <Link to="/signup" className="btn primary large">Create an account <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link to="/login" className="btn ghost large">Log in</Link>
            </div>
            <p className="landing-note">
              Just looking? <Link to="/login">Try a demo account</Link> — they are listed on the log-in page.
            </p>
          </div>

          {/* Drawing of the app (made with plain HTML) */}
          <div
            className="hero-mock"
            role="img"
            aria-label="Illustration of the Commons workspace: a calendar with events marked, next to requests waiting for approval."
          >
            <div className="mock-bar"><span /><span /><span /></div>
            <div className="mock-body">
              <div className="mock-rail"><span /><span className="is-active" /><span /><span /><span /><span /></div>
              <div className="mock-content">
                <div className="mock-calendar">
                  {days.map((day) => (
                    <span key={day} className={getDayClass(day)} />
                  ))}
                </div>
                <div className="mock-list">
                  <div><b>Extra monitor</b><em className="tone-warning">Awaiting manager</em></div>
                  <div><b>Docking station</b><em className="tone-info">Awaiting admin</em></div>
                  <div><b>Conference Room A</b><em className="tone-success">Approved</em></div>
                  <div><b>Time off, Oct 22</b><em className="tone-warning">Pending</em></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="landing-section" aria-labelledby="features-heading">
          <h2 id="features-heading" className="reveal">Everything a team needs to stay organized</h2>
          <p className="landing-section-lead reveal">Nine tools that share one sign-in, one company directory, and one approval model.</p>
          <div className="grid cols-3">
            {FEATURES.map(({ Icon, title, text }, index) => (
              <article key={title} className="card reveal" style={{ '--i': index % 3 }}>
                <span className="stat-icon"><Icon size={20} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="landing-section" aria-labelledby="how-heading">
          <h2 id="how-heading" className="reveal">How it works</h2>
          <p className="landing-section-lead reveal">Each school or company gets its own workspace: people only see the clubs or teams, requests, and chats that belong to it.</p>
          <div className="landing-how">
            <ol className="landing-steps">
              {STEPS.map((step, index) => (
                <li key={step.title} className="reveal" style={{ '--i': index }}>
                  <span className="step-number" aria-hidden="true">{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <figure className="chain-diagram reveal">
              <figcaption>The chain of command</figcaption>
              <div className="chain-node">
                <strong>Student or employee</strong>
                <span>Submits a request or asks a question</span>
              </div>
              <ArrowDown size={18} aria-hidden="true" />
              <div className="chain-node">
                <strong>Club advisor or team manager</strong>
                <span>Approves it, denies it, or forwards it up</span>
              </div>
              <ArrowDown size={18} aria-hidden="true" />
              <div className="chain-node">
                <strong>School or company admin</strong>
                <span>Makes the final call</span>
              </div>
            </figure>
          </div>
        </section>

        {/* Built with */}
        <section id="built-with" className="landing-section" aria-labelledby="built-heading">
          <h2 id="built-heading" className="reveal">Built from scratch</h2>
          <p className="landing-section-lead">
            No website template or UI kit was used. Every page, component, and stylesheet was written for
            this project, on top of these open-source tools:
          </p>
          <div className="table-wrap reveal">
            <table>
              <thead>
                <tr><th>Tool</th><th>Used for</th><th>License</th><th>Source</th></tr>
              </thead>
              <tbody>
                {CREDITS.map((credit) => (
                  <tr key={credit.name}>
                    <td><strong>{credit.name}</strong></td>
                    <td>{credit.use}</td>
                    <td>{credit.license}</td>
                    <td><a href={credit.url} target="_blank" rel="noreferrer">{credit.url.replace('https://', '')}</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="landing-note">
            Text is set in each device’s own system font, and the illustration above is drawn with HTML and CSS,
            so no font or image files are borrowed from elsewhere.
          </p>
        </section>

        {/* Last sign-up prompt */}
        <section className="landing-section landing-final" aria-labelledby="final-heading">
          <h2 id="final-heading" className="reveal">Ready to bring your team in?</h2>
          <div className="landing-cta-row reveal" style={{ justifyContent: 'center', '--i': 1 }}>
            <Link to="/signup" className="btn primary large">Create an account</Link>
            <Link to="/login" className="btn ghost large">Log in</Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <p>Commons · A 2026–27 FBLA Website Coding &amp; Development project.</p>
        <p>This is a demonstration build: accounts and data are stored only in your own browser.</p>
      </footer>
    </div>
  );
}
