// Clubs pick an icon to represent themselves (see forms/ClubCustomizeForm.jsx).
// We store a short string key in club.theme.icon rather than an emoji
// character, and render it as a monochrome lucide icon in the club's accent
// color. This keeps club identity legible and consistent instead of relying
// on inconsistent, colorful emoji glyphs.
import {
  Bot, Briefcase, Palette, Drama, Music, Trophy, FlaskConical, BookOpen,
  Sprout, Swords, Gamepad2, Camera, MessageCircle, Star, Users,
} from 'lucide-react';

export const CLUB_ICONS = {
  bot: { label: 'Robotics / tech', Icon: Bot },
  briefcase: { label: 'Business', Icon: Briefcase },
  palette: { label: 'Art', Icon: Palette },
  drama: { label: 'Theater', Icon: Drama },
  music: { label: 'Music', Icon: Music },
  trophy: { label: 'Competition / sports', Icon: Trophy },
  flask: { label: 'Science', Icon: FlaskConical },
  book: { label: 'Academic', Icon: BookOpen },
  sprout: { label: 'Environment', Icon: Sprout },
  swords: { label: 'Chess / strategy', Icon: Swords },
  gamepad: { label: 'Gaming', Icon: Gamepad2 },
  camera: { label: 'Photography / media', Icon: Camera },
  message: { label: 'Speech / debate', Icon: MessageCircle },
  users: { label: 'General / social', Icon: Users },
  star: { label: 'General', Icon: Star },
};

export const CLUB_ICON_KEYS = Object.keys(CLUB_ICONS);

export function getClubIcon(key) {
  return (CLUB_ICONS[key] || CLUB_ICONS.star).Icon;
}
