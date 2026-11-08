import React from 'react';
import { Clock, MapPin, Info, ExternalLink } from 'lucide-react';
import { formatFriendlyDate } from '../../../utils/date.js';
import { safeUrl, hasContent } from '../../../utils/teamPage.js';
import { teamRoleLabel } from '../../../utils/permissions.js';
import Avatar from '../../common/Avatar.jsx';

/** Paragraphs separated by blank lines; lines starting with "- " become a bulleted list. */
function TextBody({ body }) {
  const blocks = body.trim().split(/\n\s*\n/);
  return blocks.map((block, index) => {
    const lines = block.split('\n');
    if (lines.every((line) => line.trim().startsWith('- '))) {
      return (
        <ul key={index}>
          {lines.map((line, i) => <li key={i}>{line.trim().slice(2)}</li>)}
        </ul>
      );
    }
    // A paragraph followed by a list in the same block.
    const firstListLine = lines.findIndex((line) => line.trim().startsWith('- '));
    if (firstListLine > 0) {
      return (
        <React.Fragment key={index}>
          <p>{lines.slice(0, firstListLine).join(' ')}</p>
          <ul>{lines.slice(firstListLine).map((line, i) => <li key={i}>{line.trim().replace(/^- /, '')}</li>)}</ul>
        </React.Fragment>
      );
    }
    return <p key={index}>{lines.join(' ')}</p>;
  });
}

function AnnouncementsBody({ items }) {
  const shown = items
    .filter((item) => item.text?.trim())
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return (
    <ul className="page-announcements">
      {shown.map((item) => (
        <li key={item.id}>
          {item.date && <time dateTime={item.date}>{formatFriendlyDate(item.date)}</time>}
          <p>{item.text}</p>
        </li>
      ))}
    </ul>
  );
}

function MeetingBody({ section }) {
  const rows = [
    { key: 'when', label: 'When', Icon: Clock, value: section.when },
    { key: 'where', label: 'Where', Icon: MapPin, value: section.where },
    { key: 'notes', label: 'Notes', Icon: Info, value: section.notes },
  ].filter((row) => row.value?.trim());
  return (
    <dl className="page-meeting">
      {rows.map(({ key, label, Icon, value }) => (
        <div key={key}>
          <dt><Icon size={15} aria-hidden="true" /> {label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function LinksBody({ items }) {
  const links = items.map((item) => ({ ...item, href: safeUrl(item.url) })).filter((item) => item.label?.trim() && item.href);
  return (
    <ul className="page-links">
      {links.map((item) => (
        <li key={item.id}>
          <a href={item.href} target="_blank" rel="noreferrer">
            {item.label} <ExternalLink size={13} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function PeopleBody({ leaders, terms }) {
  if (leaders.length === 0) return <p className="page-empty">No one has been named yet.</p>;
  return (
    <ul className="page-people">
      {leaders.map(({ user, role }) => (
        <li key={user.id}>
          <Avatar name={user.name} size="small" />
          <span>
            <strong>{user.name}</strong>
            <span>{teamRoleLabel(role, terms)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * One section of a team or club page. Empty sections are hidden from
 * visitors; in the editor's preview (`preview`) they show a placeholder so
 * the leader can see where the section will go.
 */
export default function PageSection({ section, leaders, terms, preview, headingLevel = 2 }) {
  const filled = hasContent(section);
  if (!filled && !preview) return null;
  const Heading = `h${headingLevel}`;

  let body = null;
  if (!filled) body = <p className="page-empty">Nothing here yet.</p>;
  else if (section.type === 'text') body = <TextBody body={section.body} />;
  else if (section.type === 'announcements') body = <AnnouncementsBody items={section.items} />;
  else if (section.type === 'meeting') body = <MeetingBody section={section} />;
  else if (section.type === 'links') body = <LinksBody items={section.items} />;
  else if (section.type === 'people') body = <PeopleBody leaders={leaders} terms={terms} />;

  return (
    <section className={`page-section is-${section.type}`}>
      {section.title?.trim() && <Heading className="page-section-title">{section.title}</Heading>}
      {body}
    </section>
  );
}
