import React from 'react';
import { Users } from 'lucide-react';
import { isSideSection, hasContent } from '../../../utils/teamPage.js';
import PageSection from './PageSection.jsx';

/**
 * A team or club page, laid out by its template:
 *  - classic:   one column of cards
 *  - spotlight: the first text section as a bold welcome, then main and side columns
 *  - bulletin:  announcements across the top, the rest as tinted tiles
 *  - document:  plain, readable text with no boxes
 * Used on the team's Home tab and as the live preview in the page editor.
 */
export default function TeamPage({ page, tagline, accent, leaders, memberCount, terms, preview = false }) {
  const style = accent ? { '--team-accent': accent, '--team-accent-soft': `${accent}22` } : undefined;
  const sections = preview ? page.sections : page.sections.filter(hasContent);
  const props = { leaders, terms, preview };
  const members = (
    <p className="page-member-count">
      <Users size={14} aria-hidden="true" /> {memberCount} member{memberCount === 1 ? '' : 's'}
    </p>
  );

  if (sections.length === 0) {
    return (
      <div className={`team-page tpl-${page.template}`} style={style}>
        <p className="page-empty">This {terms.group} hasn't written its page yet.</p>
        {members}
      </div>
    );
  }

  if (page.template === 'spotlight') {
    const heroIndex = sections.findIndex((s) => s.type === 'text');
    const hero = sections[heroIndex];
    const rest = sections.filter((_, index) => index !== heroIndex);
    return (
      <div className="team-page tpl-spotlight" style={style}>
        {hero && (
          <div className="spotlight-hero">
            {tagline && <p className="spotlight-tagline">{tagline}</p>}
            <PageSection section={hero} {...props} />
            {members}
          </div>
        )}
        <div className="spotlight-columns">
          <div className="spotlight-main">
            {rest.filter((s) => !isSideSection(s)).map((s) => <PageSection key={s.id} section={s} {...props} />)}
          </div>
          <div className="spotlight-side">
            {rest.filter(isSideSection).map((s) => <PageSection key={s.id} section={s} {...props} />)}
          </div>
        </div>
        {!hero && members}
      </div>
    );
  }

  if (page.template === 'bulletin') {
    const pinned = sections.filter((s) => s.type === 'announcements');
    const tiles = sections.filter((s) => s.type !== 'announcements');
    return (
      <div className="team-page tpl-bulletin" style={style}>
        {pinned.map((s) => <PageSection key={s.id} section={s} {...props} />)}
        <div className="bulletin-tiles">
          {tiles.map((s) => <PageSection key={s.id} section={s} {...props} />)}
        </div>
        {members}
      </div>
    );
  }

  // classic and document share a single column; the styles make them look different.
  return (
    <div className={`team-page tpl-${page.template === 'document' ? 'document' : 'classic'}`} style={style}>
      {page.template === 'document' && tagline && <p className="document-tagline">{tagline}</p>}
      {sections.map((s) => <PageSection key={s.id} section={s} {...props} />)}
      {members}
    </div>
  );
}
