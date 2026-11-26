import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Check, Compass, Zap } from 'lucide-react';
import { journeys } from '../data/journey';
import { worlds } from '../data/worlds';
import { playSound } from '../game/sound';
import { useSession, type Run, type TutorialStep } from '../game/session';
import { Arena } from './Arena';
import { ControlGuide, NovaFace, QualityControl } from './PlayTools';

const steps: Record<TutorialStep, {title: string; instruction: string}> = {
  move: {title:'Take your first steps',instruction:'Welcome! Use WASD or the arrow keys to move. You can also tap the floor.'},
  navigate: {title:'Follow the marker',instruction:'Follow the gold marker to reach your workstation.'},
  interact: {title:'Use the workstation',instruction:'Press E, tap the workstation again, or select Interact.'},
  boost: {title:'Try NeuroBoost',instruction:'NeuroBoost unlocks a tool that helps with the task. Try the practice switch.'},
  ready: {title:'You’re ready!',instruction:'Practice complete. Here’s what you’re doing in this world.'},
};

export function Tutorial({run}: {run: Run}) {
  const send=useSession(state=>state.send);
  const step=run.tutorial!;
  const [help,setHelp]=useState(false);
  const world=worlds[run.persona];
  const practiceIndex=Object.keys(steps).indexOf(step);
  useEffect(()=>{
    function toggle(event:KeyboardEvent) { if(event.key==='Escape'&&!event.repeat) setHelp(value=>!value); }
    window.addEventListener('keydown',toggle);
    return ()=>window.removeEventListener('keydown',toggle);
  },[]);
  return <main className="section game-page tutorial-page wrap" style={{'--world':world.color} as CSSProperties}>
    <div className="game-top">
      <div><p className="eyebrow"><Compass size={16}/> {world.location} · Field training</p><h1>Learn to play</h1></div>
      <div className="button-row"><button className="button secondary compact" aria-expanded={help} onClick={()=>setHelp(!help)}>Help Me</button>
        <button type="button" className="button secondary compact" onClick={()=>send({type:'tutorial-skip'})}>Skip tutorial</button></div>
    </div>
    {help && <div className="training-help"><ControlGuide/><QualityControl/></div>}
    <section className="objective-banner training-objective" aria-label="Tutorial objective">
      <NovaFace/>
      <div aria-live="polite"><small>NOVA · Step {practiceIndex+1} of 5</small><h2>{steps[step].title}</h2><p>{steps[step].instruction}</p></div>
      <span className="training-untimed" data-testid="tutorial-time">Timer starts after training</span>
    </section>
    <div className="field-of-play">
      <Arena run={run} creature="practice"/>
      {step==='move' && <div className="key-demo" aria-hidden="true"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div>}
      {step==='boost' && <div className="workstation tutorial-station">
        <h2>Practice workstation</h2><p>Watch the screen light up when you unlock your tool. This practice switch is a game simulation.</p>
        <button className="button primary" onClick={()=>{send({type:'tutorial-step',completed:'boost'}); playSound('boost');}}><Zap size={18}/> Activate NeuroBoost</button>
      </div>}
      {step==='ready' && <div className="workstation tutorial-station">
        <h2><Check size={23}/> You’re ready!</h2><p>{journeys[run.persona].objective}</p>
        <button className="button primary" onClick={()=>send({type:'tutorial-step',completed:'ready'})}>{run.status==='paused'?'Return to mission':'Start Mission'}</button>
      </div>}
    </div>
    <Link className="text-link training-exit" to="/play">Change world</Link>
  </main>;
}
