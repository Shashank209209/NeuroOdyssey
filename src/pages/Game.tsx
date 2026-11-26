import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AudioLines, Check, CircleHelp, Clock3, Expand, Flag, MapPin, Pause, Play, Trophy, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Arena } from '../components/Arena';
import { MissionExercise } from '../components/MissionExercise';
import { ProcessorBoard } from '../components/ProcessorBoard';
import { worlds } from '../data/worlds';
import { explainMission, openings } from '../data/journey';
import { novaHint, objectiveFor, titleFor, useSession, type Run } from '../game/session';
import { playSound, silence } from '../game/sound';
import { exportArtwork } from '../game/artwork';
import { ControlGuide, NovaFace, QualityControl } from '../components/PlayTools';
import { Tutorial } from '../components/Tutorial';

function Nova({ run }: { run: Run }) {
  const [hide, setHide] = useState(false);
  const [speech, setSpeech] = useState(false);
  const hint = novaHint(run);
  return <aside className="nova">
    <NovaFace/>
    <div><b>NOVA</b><span className="subtle"> · Mission guide</span>{!hide && <p>{hint}</p>}</div>
    <div className="nova-actions">
      {'speechSynthesis' in window && <button className="icon-button" aria-label={speech ? 'Stop NOVA voice' : 'Speak NOVA hint'} onClick={() => {
        if (speech) { speechSynthesis.cancel(); setSpeech(false); return; }
        const phrase = new SpeechSynthesisUtterance(hint);
        phrase.onend = phrase.onerror = () => setSpeech(false);
        speechSynthesis.speak(phrase);
        setSpeech(true);
      }} title="NOVA voice"><AudioLines size={17}/></button>}
      <button className="icon-button" aria-label={hide ? 'Show NOVA hint' : 'Dismiss NOVA hint'} onClick={() => setHide(!hide)}>{hide ? <CircleHelp size={17}/> : <X size={17}/>}</button>
    </div>
  </aside>;
}

function GameRun({ run }: { run: Run }) {
  const send = useSession(state => state.send);
  const mute = useSession(state => state.mute);
  const toggleSound = useSession(state => state.toggleSound);
  const navigate = useNavigate();
  const warning = useRef(false);
  const [fullscreenError, setFullscreenError] = useState('');
  const [exportError, setExportError] = useState('');
  const [confirmAssist, setConfirmAssist] = useState(false);
  const [showHelp,setShowHelp] = useState(false);
  const active = run.status === 'active';
  const mission = run.stage === 2 ? undefined : worlds[run.persona].missions[run.stage];
  const world = worlds[run.persona];
  const objective=objectiveFor(run);
  const reasoning=explainMission(run);

  useEffect(() => {
    if (!active) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const current = useSession.getState().run;
      if (!current || current.id!==run.id || current.stage!==run.stage || current.attempt!==run.attempt || current.status!=='active' || current.tutorial) return;
      const now = performance.now();
      send({ type: 'tick', seconds: (now - previous) / 1000 });
      previous = now;
    }, 125);
    return () => clearInterval(timer);
  }, [active, run.id, run.stage, run.attempt, send]);

  useEffect(() => {
    if (!active || mute) return;
    const cue = run.stage === 2 ? 'boss' : run.persona;
    playSound(cue);
    const timer = window.setInterval(() => playSound(cue), 5300);
    return () => clearInterval(timer);
  }, [active, mute, run.stage, run.persona]);

  useEffect(() => {
    const unsubscribe = useSession.subscribe((next, previous) => {
      if (next.mute && !previous.mute) silence();
      if (!next.run || !previous.run) return;
      if (next.run.collected.length > previous.run.collected.length) playSound('collect');
      if (next.run.boosted && !previous.run.boosted) playSound('boost');
      if (next.run.status !== previous.run.status && next.run.status === 'failed') playSound('fail');
      if (next.run.status !== previous.run.status && next.run.status === 'complete') playSound(next.run.stage === 2 ? 'victory' : 'complete');
    });
    return () => { unsubscribe(); silence(); window.speechSynthesis?.cancel(); };
  }, []);

  useEffect(() => {
    if (run.remaining > 8) warning.current = false;
    if (active && run.remaining <= 8 && !warning.current) {
      warning.current = true;
      playSound('warning');
    }
  }, [run.remaining, active]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.repeat) return;
      const status = useSession.getState().run?.status;
      if (status === 'active' || status === 'paused') {
        send({ type: status === 'active' ? 'pause' : 'resume' });
        setConfirmAssist(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [send]);

  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else setFullscreenError('Fullscreen is unavailable in this browser.');
    } catch { setFullscreenError('Fullscreen is unavailable in this browser.'); }
  }

  function next() {
    setConfirmAssist(false);
    send({ type: 'next' });
    if (run.stage === 2) navigate('/report');
  }
  async function finishCreativeBoss() {
    if (run.artwork && !exportError) {
      try { await exportArtwork(run.artwork); }
      catch { setExportError('Download unavailable. You can still submit the completed artwork.'); return; }
    }
    send({ type: 'finish' });
  }

  const phaseKey = run.stage + '-' + run.attempt;
  const assisted = run.assisted.includes(titleFor(run));
  return <main className="section game-page wrap" style={{ '--world': world.color } as CSSProperties}>
    <div className="game-top">
      <div><p className="eyebrow"><Flag size={15}/> {world.name} · {run.mode === 'free' ? 'Free play' : 'Retail run'}</p>
        <h1>{titleFor(run)}</h1><p className="subtle">{mission ? openings[mission.exercise] : world.boss + ' · Processor control centre'}</p></div>
      <div className="button-row">
        <button className="icon-button" title="Help Me" aria-label="Help Me" aria-expanded={showHelp} onClick={()=>setShowHelp(!showHelp)}><CircleHelp size={19}/></button>
        <button className="icon-button" aria-label={mute ? 'Enable sound' : 'Mute sound'} onClick={toggleSound}>{mute ? <VolumeX size={19}/> : <Volume2 size={19}/>}</button>
        <button className="icon-button" aria-label="Toggle fullscreen" onClick={() => void fullscreen()}><Expand size={19}/></button>
        <button className="button secondary compact" disabled={run.status !== 'active' && run.status !== 'paused'} onClick={() => {
          setConfirmAssist(false);
          send({ type: active ? 'pause' : 'resume' });
        }}>{active ? <Pause size={17}/> : <Play size={17}/>} {run.status === 'paused' ? 'Resume' : 'Pause'}</button>
      </div>
    </div>
    {showHelp && <aside className="training-help" aria-label="Contextual help"><ControlGuide/><p>{novaHint(run)}</p></aside>}
    {fullscreenError && <p className="warning" role="status">{fullscreenError}</p>}
    <div className="game-stats">
      <span><b>Mission {run.stage + 1} / 3</b><progress aria-label="Campaign progress" max={3} value={run.completed.length + run.assisted.length}/></span>
      <span data-testid="xp"><Zap size={17}/><b>{run.xp} XP</b></span>
      <span className={run.remaining <= 8 ? 'danger' : ''}><Clock3 size={17}/><b data-testid="timer">{run.mode === 'free' ? 'Untimed' : String(Math.ceil(run.remaining)).padStart(2, '0') + ' sec'}</b></span>
      {mission && mission.items.length>0 && <span data-testid="collected"><b>{run.collected.length} / {mission.items.length}</b> items</span>}
    </div>
    <section className="objective-banner" aria-label="Current objective" data-objective={objective.id}><MapPin size={19}/><div><small>Current objective</small><p>{objective.instruction}</p></div></section>
    <div className={'field-of-play ' + (run.boosted ? 'field-boosted' : '')}>
      {mission ? <Arena key={phaseKey} run={run}/> : run.queue && <div className="boss-board" key={phaseKey}>
        <div className="ability-bar"><div><b>Processor control centre</b><small>Route incoming requests before the deadline.</small></div>
          <button className="button primary compact" disabled={!active || run.boosted} onClick={() => send({ type: 'boost' })}><Zap size={17}/>{run.boosted ? 'NeuroBoost active' : 'Activate NeuroBoost'}</button></div>
        <ProcessorBoard queue={run.queue} boost={run.boosted} disabled={!active} route={(id, unit) => send({ type: 'route', id, unit })} recall={id => send({ type: 'recall', id })}/>
        {run.persona==='gamer' && <label className="range-label">Simulated stream stability <progress max={100} value={28+run.queue.jobs.reduce((value,job)=>value+(job.status==='done'?18:job.status==='active'?6:0),0)}/></label>}
        {run.persona === 'creator' && <>
          {run.artwork && <p className="subtle">Final artwork · {run.artwork.title}</p>}
          {exportError && <p className="warning" role="status">{exportError}</p>}
          <button className="button primary compact" disabled={!active || run.queue.jobs.some(job => job.status !== 'done')} onClick={() => void finishCreativeBoss()}>{run.artwork && !exportError ? 'Export completed artwork' : 'Submit creative workloads'}</button>
        </>}
      </div>}
      {mission && run.deskOpened && (run.status === 'active' || run.status === 'paused') && <div className="workstation" hidden={!run.ready}>
        <div className="workstation-top"><h2>{mission.station}</h2><button className="icon-button" disabled={!active} aria-label="Close workstation" onClick={() => send({ type: 'close' })}><X size={18}/></button></div>
        <fieldset disabled={!active} className="exercise-fields"><MissionExercise key={phaseKey} mission={mission} run={run} boost={() => send({ type: 'boost' })} finish={(cutoutResult, artwork, manualEdit) => send({ type: 'finish', cutoutResult, artwork, manualEdit })}/></fieldset>
      </div>}
      {run.status === 'paused' && <div className="game-overlay"><div className="overlay-content">
        <Pause size={29}/><h2>Mission paused</h2>
        <ControlGuide/><QualityControl/>
        <div className="button-row"><button className="button primary" onClick={() => send({ type: 'resume' })}>Resume mission</button><Link className="button secondary" to="/" state={{ resetRun: true }}>Exit to home</Link></div>
        <button className="text-button" onClick={()=>send({type:'tutorial-replay'})}>Replay Tutorial</button>
        {!confirmAssist ? <button className="text-button" onClick={() => setConfirmAssist(true)}>Use assisted progression</button> : <button className="button secondary" onClick={() => { send({ type: 'resume' }); send({ type: 'assist' }); }}>Continue without mission XP</button>}
      </div></div>}
      {run.status === 'failed' && <div className="game-overlay"><div className="overlay-content">
        <Clock3 size={31}/><h2>Deadline missed</h2><p>Time ran out before the objective was complete.</p>
        <div className="button-row"><button className="button primary" onClick={() => send({ type: 'retry' })}>Retry mission</button><button className="button secondary" onClick={() => send({ type: 'assist' })}>Use assisted progression</button></div>
      </div></div>}
      {run.status === 'complete' && <div className="game-overlay"><div className="overlay-content victory">
        {run.stage === 2 ? <Trophy size={34}/> : <Check size={34}/>}
        <h2>{assisted ? 'Assisted checkpoint' : run.stage === 2 ? 'Deadline defeated' : 'Mission complete'}</h2>
        {assisted ? <p>Assisted checkpoints appear in Your NeuroDNA.</p> : <dl className="mission-reasoning">
          <div><dt>What you did</dt><dd>{reasoning.did}</dd></div>
          <div><dt>How AI helped</dt><dd>{reasoning.helped}</dd></div>
          <div><dt>Why it matters</dt><dd>{reasoning.matters}</dd></div>
        </dl>}
        <button className="button primary" onClick={next}>{run.stage === 2 ? 'View Your NeuroDNA' : 'Continue'}</button>
      </div></div>}
    </div>
    {mission && mission.items.length > 0 && <div className="objectives hotbar" aria-label="Mission inventory">{mission.items.map(item => <span key={item} className={run.collected.includes(item) ? 'checked' : ''}>{run.collected.includes(item) ? <Check size={14}/> : <span className="diamond"/>}{item}</span>)}{run.boosted&&<span className="checked"><Zap size={14}/> NeuroBoost</span>}</div>}
    <Nova key={phaseKey} run={run}/>
  </main>;
}

export default function Game() {
  const run = useSession(state => state.run);
  if (!run) return <Navigate to="/play" replace/>;
  if (run.result) return <Navigate to="/report" replace/>;
  if (run.tutorial) return <Tutorial key={run.id} run={run}/>;
  return <GameRun key={run.id} run={run}/>;
}
