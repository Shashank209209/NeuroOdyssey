import { BriefcaseBusiness, Gamepad2, GraduationCap, Palette } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { worlds, type Persona } from '../data/worlds';

const icons = { student: GraduationCap, gamer: Gamepad2, creator: Palette, professional: BriefcaseBusiness };
export const art = (persona: Persona) => import.meta.env.BASE_URL + 'assets/voxel-' + persona + '.webp';

export function WorldCard({ persona }: { persona: Persona }) {
  const world = worlds[persona];
  return <Link className="world-card" style={{ '--world': world.color } as CSSProperties} to={'/play?persona=' + persona}>
    <img src={art(persona)} loading="lazy" alt=""/>
    <div className="world-card-content">
      <span className="world-kind">{world.name}</span><h3>{world.location}</h3><p>{world.description}</p>
    </div>
  </Link>;
}

export function WorldChoice({ persona, selected, choose }: { persona: Persona; selected: boolean; choose: () => void }) {
  const world = worlds[persona];
  const Icon = icons[persona];
  return <button className="world-card choice" style={{ '--world': world.color } as CSSProperties} type="button" aria-pressed={selected} aria-label={world.name} onClick={choose}>
    <img src={art(persona)} alt=""/>
    <div className="world-card-content">
      <span className="world-kind"><Icon size={16}/> {world.name}</span><h2>{world.location}</h2>
    </div>
  </button>;
}
