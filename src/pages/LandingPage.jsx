import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users, ClipboardCheck, DoorOpen, Plane, MessageSquare, Mail, ArrowRight, ArrowDown,
} from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle.jsx';

const FEATURES = [
  {
    Icon: Users,
    title: 'Teams and shared calendars',
    text: 'Every team gets its own page, member list, and calendar. People join with a code or apply and wait for the manager.',
  },
  {
    Icon: ClipboardCheck,
    title: 'Resource requests',
    text: 'Ask for equipment in a few lines. The request moves from your manager to the company admin, with every step on record.',
  },
  {
    Icon: DoorOpen,
    title: 'Room booking',
    text: 'See which rooms your company has, request one for a meeting, and track whether it was approved.',
  },
  {
    Icon: Plane,
    title: 'Time off',
    text: 'Pick a day on the team calendar and request leave. Approved days off show up for the whole team.',
  },
  {
    Icon: MessageSquare,
    title: 'Group chat',
    text: 'Managers set up group conversations and add the right people, so project talk stays in one place.',
  },
  {
    Icon: Mail,
    title: 'Email reminders',
    text: 'Choose an address and a lead time, and get a digest of the events, planner items, and time off coming up.',
  },
];

const STEPS = [
  {
    title: 'A company registers',
    text: 'Someone signs up as the company’s admin. The platform owner reviews and approves the new company.',
  },
  {
    title: 'People join',
    text: 'Employees and managers sign up and pick their company. The company admin approves each account.',
  },
  {
    title: 'Work follows the chain of command',
    text: 'Requests go to the person above you. If that person can’t decide — or it is their own request — it moves one level up.',
  },
];

const CREDITS = [
  { name: 'React 18', use: 'user interface library', license: 'MIT License', url: 'https://react.dev' },
  { name: 'React Router 6', use: 'page routing', license: 'MIT License', url: 'https://reactrouter.com' },
  { name: 'Vite 5', use: 'development server and build tool', license: 'MIT License', url: 'https://vite.dev' },
  { name: 'Lucide', use: 'icon set', license: 'ISC License', url: 'https://lucide.dev' },
  { name: 'EmailJS', use: 'optional delivery of reminder emails', license: 'third-party service', url: 'https://www.emailjs.com' },
];

/** The public home page, shown at "/" to anyone who is not signed in. */
export default function LandingPage() {
  return (
    <div className="landing">
      <a href="#main-content" className="skip-link">Skip to main content</a>

      <header className="landing-nav">
        <span className="brand">
          <span className="brand-mark" aria-hidden="true">CH</span>
          <span className="brand-name">Company Hub</span>
        </span>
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
        <section className="landing-hero">
          <div>
            <p className="eyebrow">Digital resource management for organizations</p>
            <h1>Teams, rooms, requests, and time off — in one place.</h1>
            <p className="landing-lead">
              Company Hub gives every company its own workspace where employees join teams, share a
              calendar, and send requests up a clear chain of approval instead of through scattered
              emails and spreadsheets.
            </p>
            <div className="landing-cta-row">
              <Link to="/signup" className="btn primary large">Create an account <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link to="/login" className="btn ghost large">Log in</Link>
            </div>
            <p className="landing-note">
              Just looking? <Link to="/login">Try a demo account</Link> — they are listed on the log-in page.
            </p>
          </div>

          <div
            className="hero-mock"
            role="img"
            aria-label="Illustration of the Company Hub workspace: a team calendar with events and time off marked, next to requests waiting for approval."
          >
            <div className="mock-bar"><span /><span /><span /><i /></div>
            <div className="mock-body">
              <div className="mock-rail"><span className="is-active" /><span /><span /><span /><span /></div>
              <div className="mock-content">
                <div className="mock-calendar">
                  {Array.from({ length: 28 }, (_, i) => (
                    <span
                      key={i}
                      className={[
                        i % 7 === 0 || i % 7 === 6 ? 'is-weekend' : '',
                        i === 9 ? 'is-selected' : '',
                        [10, 15, 23].includes(i) ? 'has-event' : '',
                        [11, 12, 18].includes(i) ? 'has-leave' : '',
                      ].join(' ')}
                    />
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

        <section id="features" className="landing-section" aria-labelledby="features-heading">
          <h2 id="features-heading">Everything a team needs to stay organized</h2>
          <p className="landing-section-lead">Six tools that share one sign-in, one company directory, and one approval model.</p>
          <div className="grid cols-3">
            {FEATURES.map(({ Icon, title, text }) => (
              <article key={title} className="card">
                <span className="stat-icon"><Icon size={20} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="landing-section" aria-labelledby="how-heading">
          <h2 id="how-heading">How it works</h2>
          <p className="landing-section-lead">Each company gets its own workspace: people only see the teams, requests, and chats that belong to their company.</p>
          <div className="landing-how">
            <ol className="landing-steps">
              {STEPS.map((step, index) => (
                <li key={step.title}>
                  <span className="step-number" aria-hidden="true">{index + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <figure className="chain-diagram">
              <figcaption>The chain of command</figcaption>
              <div className="chain-node">
                <strong>Employee</strong>
                <span>Submits a resource or time-off request</span>
              </div>
              <ArrowDown size={18} aria-hidden="true" />
              <div className="chain-node">
                <strong>Team manager</strong>
                <span>Approves it, denies it, or forwards it up</span>
              </div>
              <ArrowDown size={18} aria-hidden="true" />
              <div className="chain-node">
                <strong>Company admin</strong>
                <span>Makes the final call for the company</span>
              </div>
            </figure>
          </div>
        </section>

        <section id="built-with" className="landing-section" aria-labelledby="built-heading">
          <h2 id="built-heading">Built from scratch</h2>
          <p className="landing-section-lead">
            No website template or UI kit was used. Every page, component, and stylesheet was written for
            this project, on top of these open-source tools:
          </p>
          <div className="table-wrap">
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

        <section className="landing-section landing-final" aria-labelledby="final-heading">
          <h2 id="final-heading">Ready to bring your team in?</h2>
          <div className="landing-cta-row" style={{ justifyContent: 'center' }}>
            <Link to="/signup" className="btn primary large">Create an account</Link>
            <Link to="/login" className="btn ghost large">Log in</Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <p>Company Hub · A 2026–27 FBLA Website Coding &amp; Development project.</p>
        <p>This is a demonstration build: accounts and data are stored only in your own browser.</p>
      </footer>
    </div>
  );
}
