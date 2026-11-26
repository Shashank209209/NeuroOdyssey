import { Play as PlayIcon, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { QualityControl } from '../components/PlayTools';
import { art, WorldChoice } from '../components/WorldCard';
import { journeys } from '../data/journey';
import { budgets, personas, worlds, type Budget, type Persona } from '../data/worlds';
import { missionSeconds, useSession, type Mode } from '../game/session';

export default function PlayPage() {
  const [query] = useSearchParams();
  const initial = query.get('persona') as Persona | null;
  const [persona, choose] = useState<Persona>(initial && personas.includes(initial) ? initial : 'student');
  const [budget, setBudget] = useState<Budget>('flex');
  const [mode, setMode] = useState<Mode>('retail');
  const start = useSession(state => state.start);
  const navigate = useNavigate();
  const world=worlds[persona];
  return <main className="wrap section page world-select">
    <p className="eyebrow">The NeuroVerse</p><h1>Choose your world</h1>
    <p className="lede">Pick a character. NOVA will teach you how to play before the deadline starts.</p>
    <div className="field-selection">
      <div className="character-roster" aria-label="Choose a character">{personas.map(id => <WorldChoice key={id} persona={id} selected={id === persona} choose={() => choose(id)}/>)}</div>
      <article className="character-stage" aria-live="polite" aria-label="Selected character">
        <img src={art(persona)} alt={world.name+' in '+world.location} key={persona}/>
        <div><p className="eyebrow">{world.location}</p><h2>{world.title}</h2><p>{journeys[persona].objective}</p><p className="character-tool"><Zap size={16}/> {journeys[persona].capability}</p></div>
      </article>
    </div>
    <form className="setup-panel field-setup" onSubmit={event => { event.preventDefault(); start(persona, budget, mode); navigate('/arena'); }}>
      <label className="field">Laptop budget <span className="subtle">(optional)</span>
        <select value={budget} onChange={event => setBudget(event.target.value as Budget)}>{Object.entries(budgets).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
      </label>
      <label className="field">Game mode <select value={mode} onChange={event => setMode(event.target.value as Mode)}><option value="retail">Retail run · {missionSeconds} seconds per mission</option><option value="free">Free play · Untimed</option></select></label>
      <QualityControl/>
      <button className="button primary"><PlayIcon size={18} fill="currentColor"/> Enter as {world.name}</button>
    </form>
  </main>;
}
