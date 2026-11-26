import { Link, useSearchParams } from 'react-router-dom';
import { Cpu } from 'lucide-react';
import { SpecProfile } from '../components/SpecProfile';
import { recommendation } from '../data/recommendation';
import { budgets, personas, worlds, type Budget, type Persona } from '../data/worlds';
import { useSession } from '../game/session';

export default function Explore() {
  const [query, setQuery] = useSearchParams();
  const run = useSession(state => state.run);
  const requested = query.get('persona') as Persona | null;
  const budgetParam = query.get('budget') as Budget | null;
  const persona = requested && personas.includes(requested) ? requested : run?.persona ?? 'student';
  const budget = budgetParam && Object.hasOwn(budgets, budgetParam) ? budgetParam : run?.budget ?? 'flex';
  const profile = recommendation(persona, budget, run?.result && run.persona === persona ? run : undefined);
  return <main className="wrap section page">
    <p className="eyebrow"><Cpu size={17}/> Retail discovery</p><h1>Explore AI PCs</h1>
    <p className="lede">Use a specification profile to compare laptops for the work, games or creative apps you care about.</p>
    <div className="setup-panel">
      <label className="field">Persona<select value={persona} onChange={event => setQuery({ persona: event.target.value, budget })}>{personas.map(id => <option key={id} value={id}>{worlds[id].name}</option>)}</select></label>
      <label className="field">Budget<select value={budget} onChange={event => setQuery({ persona, budget: event.target.value })}>{Object.entries(budgets).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
    </div>
    <div className="two-column">
      <SpecProfile profile={profile}/>
      <aside className="panel">
        <h2>Check compatibility in store</h2>
        <p>Try your exact application and sample workload. Verify local execution, model availability, graphics requirements and the execution provider where the app exposes it.</p>
        <p>This catalogue currently uses specification profiles. Prices, model listings and app-to-device support require retailer or vendor verification.</p>
        <p><a className="text-link" href="https://www.intel.com/content/www/us/en/ai-pc/overview.html" target="_blank" rel="noreferrer">Intel AI PC overview</a></p>
        <Link className="text-link" to="/compare">PC comparison</Link>
      </aside>
    </div>
    <p className="retail-cta">Ask a store assistant to demonstrate this laptop.</p>
  </main>;
}
