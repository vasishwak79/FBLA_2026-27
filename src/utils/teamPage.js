// Club and team pages, built like a simple page editor: the leader picks a
// template (how the page looks) and fills it with sections (what it says).
//
// Stored on the team as:
//   team.page = { template, sections: [{ id, type, title, ...fields }] }
// Section types:
//   text           { body }               paragraphs; lines starting "- " become a list
//   announcements  { items: [{ id, date, text }] }
//   meeting        { when, where, notes }
//   links          { items: [{ id, label, url }] }
//   people         (no fields; lists the advisor/manager and officers/leads)
// Rendered by components/team/page/TeamPage.jsx and edited in forms/TeamPageForm.jsx.

import { nextId } from './id.js';

export const PAGE_TEMPLATES = [
  { key: 'classic', label: 'Classic', hint: 'One clean column of cards.' },
  { key: 'spotlight', label: 'Spotlight', hint: 'A bold welcome, with key info in a side column.' },
  { key: 'bulletin', label: 'Bulletin board', hint: 'Announcements first, then colorful tiles.' },
  { key: 'document', label: 'Document', hint: 'A simple, readable page with no boxes.' },
];

export const SECTION_TYPES = [
  { key: 'text', label: 'Text', hint: 'A heading and paragraphs.' },
  { key: 'announcements', label: 'Announcements', hint: 'Dated news, newest first.' },
  { key: 'meeting', label: 'Meeting info', hint: 'When and where you meet.' },
  { key: 'links', label: 'Links', hint: 'Useful websites and documents.' },
  { key: 'people', label: 'Leaders', hint: 'Shows your advisor or manager and officers or leads automatically.' },
];

const SIDE_TYPES = ['meeting', 'people', 'links'];
export const MAX_SECTIONS = 12;

/** A blank section of a type, with a sensible starting title. */
export function createSection(type, terms) {
  const id = nextId('sec');
  switch (type) {
    case 'announcements':
      return { id, type, title: 'Announcements', items: [{ id: nextId('item'), date: '', text: '' }] };
    case 'meeting':
      return { id, type, title: 'When we meet', when: '', where: '', notes: '' };
    case 'links':
      return { id, type, title: 'Links', items: [{ id: nextId('item'), label: '', url: '' }] };
    case 'people':
      return { id, type, title: terms.kind === 'school' ? 'Advisor and officers' : 'Who leads us' };
    default:
      return { id, type: 'text', title: '', body: '' };
  }
}

/** Starter sections for a template, so a new page isn't empty. */
export function starterSections(template, team, terms) {
  const about = { ...createSection('text', terms), title: `About ${team.name}`, body: team.description || '' };
  const meeting = createSection('meeting', terms);
  const news = createSection('announcements', terms);
  const people = createSection('people', terms);
  const links = createSection('links', terms);
  switch (template) {
    case 'bulletin':
      return [news, about, meeting, people];
    case 'spotlight':
      return [about, news, meeting, people, links];
    case 'document':
      return [about, { ...createSection('text', terms), title: 'How to get involved', body: '' }, links];
    default:
      return [about, meeting, people];
  }
}

/** The page to show: the saved one, or a simple page made from the team's description. */
export function getTeamPage(team, terms) {
  if (team.page && Array.isArray(team.page.sections)) return team.page;
  return {
    template: 'classic',
    sections: [
      { id: `${team.id}-about`, type: 'text', title: `About ${team.name}`, body: team.description || '' },
      { id: `${team.id}-people`, type: 'people', title: terms.kind === 'school' ? 'Advisor and officers' : 'Who leads us' },
    ],
  };
}

/** Whether a section sits in the side column on templates that have one. */
export function isSideSection(section) {
  return SIDE_TYPES.includes(section.type);
}

/** Only web links are allowed on pages (no javascript: and similar). */
export function safeUrl(url) {
  const value = String(url || '').trim();
  if (!value) return '';
  const withScheme = /^[a-z]+:/i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(withScheme);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

/** Does a section have anything worth showing to visitors? */
export function hasContent(section) {
  switch (section.type) {
    case 'text': return Boolean(section.body?.trim());
    case 'announcements': return section.items?.some((item) => item.text?.trim());
    case 'meeting': return Boolean(section.when?.trim() || section.where?.trim() || section.notes?.trim());
    case 'links': return section.items?.some((item) => item.label?.trim() && safeUrl(item.url));
    case 'people': return true;
    default: return false;
  }
}

/** A short plain-text summary of the page, kept in team.description for lists and search. */
export function summarizePage(page, fallback = '') {
  const firstText = page.sections.find((s) => s.type === 'text' && s.body?.trim());
  const text = firstText ? firstText.body.trim().replace(/^- /gm, '').replace(/\s+/g, ' ') : fallback;
  return text.length > 240 ? `${text.slice(0, 237)}…` : text;
}
