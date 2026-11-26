import catalogue from './laptops.json';
import { worlds, type Budget, type Persona } from './worlds';
import type { Run } from '../game/session';

export function recommendation(persona: Persona, budget: Budget, run?: Run) {
  const profile = catalogue.profiles[persona];
  const constrained = budget === 'under50' || budget === '50to75';
  const premium = budget === 'over100';
  const creator = persona === 'creator';
  const gamer = persona === 'gamer';
  const priorities = [...profile.focus];
  if (run?.completed.includes(worlds[persona].missions[1].title)) priorities.unshift(worlds[persona].missions[1].ability ?? 'Workflow tools');
  const memory = creator ? (constrained ? '16 GB, with an upgrade path if possible' : '32 GB for heavier timelines') :
    premium && gamer ? '32 GB for games plus streaming tools' : '16 GB target';
  const storage = premium || (creator && !constrained) || (gamer && !constrained) ? '1 TB SSD' : '512 GB SSD';
  const tradeoff = constrained
    ? 'Prioritise the applications you use today. Check upgradeability and compare like-for-like configurations within your budget.'
    : premium ? 'Ask for sustained workload testing and compare cooling, portability and service coverage before paying for extra features.'
    : 'Confirm requirements for your apps, then compare complete configurations and measured battery or workload performance.';
  return {
    ...profile, priorities, memory, storage, tradeoff,
    ai: run?.abilities.length
      ? 'Ask to demo ' + run.abilities.filter(ability => ability !== 'Neural workload routing').map(ability => ability.toLowerCase()).join(', ').replace(/^$/, 'a supported local AI workflow') + ' on the exact laptop and app version.'
      : 'Confirm local features and accelerator requirements for the exact app version and laptop configuration.',
  };
}

export function benefitsFor(run: Run) {
  return worlds[run.persona].missions.filter(mission => mission.ability && run.abilities.includes(mission.ability) && mission.benefit).map(mission => mission.benefit!);
}
