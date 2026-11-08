// Teams pick an icon to represent themselves (see forms/TeamCustomizeForm.jsx).
// We store a short string key in team.theme.icon rather than an emoji
// character, and render it as a monochrome lucide icon in the team's accent
// color. This keeps team identity legible and consistent instead of relying
// on inconsistent, colorful emoji glyphs.
import {
  Code2, Briefcase, Palette, Megaphone, DollarSign, Headset, Settings2,
  Users, Scale, Package, FlaskConical, Building2, TrendingUp, Truck, Star,
  Bot, BookOpen, Music, Trophy, Globe, HeartHandshake, Gamepad2, Drama, Camera, Leaf, Mic, GraduationCap,
} from 'lucide-react';

export const TEAM_ICONS = {
  code: { label: 'Engineering', Icon: Code2 },
  briefcase: { label: 'Sales / business', Icon: Briefcase },
  palette: { label: 'Design', Icon: Palette },
  megaphone: { label: 'Marketing', Icon: Megaphone },
  dollar: { label: 'Finance', Icon: DollarSign },
  headset: { label: 'Support', Icon: Headset },
  settings: { label: 'Operations', Icon: Settings2 },
  users: { label: 'People / HR', Icon: Users },
  scale: { label: 'Legal', Icon: Scale },
  package: { label: 'Product', Icon: Package },
  flask: { label: 'Research', Icon: FlaskConical },
  building: { label: 'Administration', Icon: Building2 },
  trending: { label: 'Growth', Icon: TrendingUp },
  truck: { label: 'Logistics', Icon: Truck },
  star: { label: 'General', Icon: Star },
  // Mostly for school clubs.
  robot: { label: 'Robotics', Icon: Bot },
  book: { label: 'Reading / academics', Icon: BookOpen },
  music: { label: 'Music', Icon: Music },
  trophy: { label: 'Competition', Icon: Trophy },
  globe: { label: 'Languages / world', Icon: Globe },
  service: { label: 'Service / volunteering', Icon: HeartHandshake },
  games: { label: 'Games', Icon: Gamepad2 },
  theater: { label: 'Theater', Icon: Drama },
  camera: { label: 'Photo / media', Icon: Camera },
  nature: { label: 'Environment', Icon: Leaf },
  debate: { label: 'Debate / speech', Icon: Mic },
  school: { label: 'School', Icon: GraduationCap },
};

export const TEAM_ICON_KEYS = Object.keys(TEAM_ICONS);

export function getTeamIcon(key) {
  return (TEAM_ICONS[key] || TEAM_ICONS.star).Icon;
}
