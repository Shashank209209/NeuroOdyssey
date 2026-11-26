import { useState } from 'react';
import { Check, Dna, Flag, Trophy, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ManualErase } from '../components/ManualErase';
import { SpecProfile } from '../components/SpecProfile';
import { art } from '../components/WorldCard';
import { explainMission, journeys } from '../data/journey';
import { recommendation } from '../data/recommendation';
import { budgets, worlds } from '../data/worlds';
import { useSession, type Segment } from '../game/session';

export default function Report() {
  const run = useSession(state => state.run);
  const start = useSession(state => state.start);
  const [showDemo,setShowDemo]=useState(false);
  if (!run?.result) return <main className="wrap section page"><h1>Your NeuroDNA</h1><p>Complete a NeuroVerse run to generate your report.</p><Link className="button primary" to="/play">Choose your world</Link></main>;
  const world = worlds[run.persona];
  const profile = recommendation(run.persona, run.budget, run);
  const journey = journeys[run.persona];
  const milestones = [...world.missions.map(mission=>mission.title),'Deadline Crisis'];
  return <main className="wrap section page adventure-report">
    <p className="eyebrow"><Dna size={17}/> Adventure journal</p>
    <h1>Your NeuroDNA</h1>
    <div className="report-intro">
      <img src={art(run.persona)} alt={world.name+' in '+world.location}/>
      <div><p className="eyebrow">{world.name} · {world.location}</p><h2>{run.completed.length===3?'Adventure completed':'Adventure record'}</h2>
        <p>{journey.objective}</p><p className="subtle">{budgets[run.budget]}</p>
        <div className="run-summary">
          <span><Flag size={17}/> <b>{run.completed.length} / 3</b> missions</span><span><Zap size={17}/> <b>{run.xp} XP</b></span><span><Zap size={17}/> <b>{run.abilities.length}</b> abilities</span>
        </div>
        {run.achievements.length>0&&<div className="achievements">{run.achievements.map(item=><span key={item}><Trophy size={14}/>{item}</span>)}</div>}
      </div>
    </div>
    <section className="report-section">
      <h2>What you experienced</h2>
      <div className="chapter-log">{milestones.map((title,index)=>{
        const finished=run.completed.includes(title);
        const reasons=finished?explainMission(run,index as Segment):null;
        return <article key={title} className="chapter-entry">
          <span className="chapter-stamp" aria-hidden="true">{finished?<Check size={17}/>:<Flag size={17}/>}</span>
          <div><p className="eyebrow">{reasons?'Completed':run.assisted.includes(title)?'Assisted checkpoint':'Incomplete'}</p>
          <h3>{title}</h3>{reasons&&<><p>{reasons.did}</p><details><summary>How it helped in real life</summary><p>{reasons.helped}</p><p>{reasons.matters}</p></details></>}</div>
        </article>;
      })}</div>
      {run.abilities.length>0&&<p><b>Unlocked</b> · {run.abilities.join(' · ')}</p>}
    </section>
    {run.manualEdit&&<section className="report-section">
      <h2>Manual and assisted editing</h2>
      <p>Here are the edits from this run. The patch count records an action in the workshop.</p>
      <div className="edit-evidence">
        <figure><ManualErase areas={run.manualEdit.areas}/><figcaption>Manual edit · {run.manualEdit.areas.length} cleared {run.manualEdit.areas.length===1?'patch':'patches'}</figcaption></figure>
        <figure><div className={'composition completed-composition '+(run.persona==='creator'?'poster-proof':'slide-proof')}>
          <strong>{run.manualEdit.output.title}</strong><img className={run.manualEdit.adjusted?'trimmed':''} src={run.manualEdit.output.image} alt="Finished composition subject"/>
          {run.persona==='creator'&&<span className="campaign-mark">◆ PRISM STUDIO</span>}</div>
          <figcaption>{run.persona==='creator'?'Your poster':'Your slide'} · {run.cutoutResult==='live'?'live CPU inference':'labelled sample cutout'}{run.manualEdit.adjusted?' · edges refined':''}</figcaption>
        </figure>
      </div>
    </section>}
    <div className="two-column report-section">
      <section className="panel investment">
        <p className="eyebrow">Your buying decision</p><h2>Why consider an Intel AI PC?</h2>
        <p>A supported NPU provides a dedicated processor for compatible AI workloads. Many local AI apps also run on conventional laptops using a compatible CPU or GPU. Check the app, model, drivers and execution provider on the exact configuration.</p>
        <p><a className="text-link" href="https://www.intel.com/content/www/us/en/developer/articles/guide/windows-ml-support.html" target="_blank" rel="noreferrer">Intel’s supported Windows ML configurations</a></p>
        <h3>Is it worth the extra cost?</h3><p>{journey.investment}</p><p>{profile.tradeoff}</p>
      </section>
      <SpecProfile profile={profile}/>
    </div>
    <section className="report-actions">
      <h2>Experience these capabilities on a real Intel AI PC</h2>
      <div className="button-row">
        <Link className="button primary" to={'/explore?persona=' + run.persona + '&budget=' + run.budget}>Explore Recommended PCs</Link>
        <button className="button secondary" aria-expanded={showDemo} onClick={()=>setShowDemo(!showDemo)}>Ask a Store Assistant for a Demo</button>
        <Link className="button secondary" to="/play">Try Another World</Link>
        <Link className="button secondary" to="/arena" onClick={() => start(run.persona, run.budget, run.mode)}>Replay Adventure</Link>
        <Link className="text-link" to="/" state={{resetRun:true}}>Return to Home</Link>
      </div>
      {showDemo&&<p className="store-demo" role="status"><b>In-store demo to ask for</b> · {journey.demo}</p>}
    </section>
  </main>;
}
