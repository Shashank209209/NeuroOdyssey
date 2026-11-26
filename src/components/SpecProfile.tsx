import { Cpu, HardDrive, Laptop, MemoryStick, Monitor } from 'lucide-react';
import type { recommendation } from '../data/recommendation';

export function SpecProfile({ profile }: { profile: ReturnType<typeof recommendation> }) {
  return <article className="panel spec-card">
    <p className="eyebrow"><Laptop size={16}/> Specification profile</p><h2>{profile.title}</h2>
    <dl className="spec-list">
      {[[Cpu, 'Processor', profile.processor], [MemoryStick, 'Memory', profile.memory], [HardDrive, 'Storage', profile.storage], [Monitor, 'Graphics and display', profile.graphics + '. ' + profile.display]].map(([Icon, name, value]) => {
        const SpecIcon = Icon as typeof Cpu;
        return <div key={name as string}><SpecIcon size={20}/><dt>{name as string}</dt><dd>{value as string}</dd></div>;
      })}
    </dl>
    <p>{profile.tradeoff}</p><p className="subtle">{profile.ai}</p>
  </article>;
}
