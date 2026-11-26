import { useEffect, useState } from 'react';
import { Aperture, AudioLines, Cpu, FlaskConical, ShieldCheck, Zap } from 'lucide-react';
import { AudioDemo } from '../components/AudioDemo';
import { ProcessorBoard } from '../components/ProcessorBoard';
import { Segmentation } from '../components/Segmentation';
import { extractDeliveryTotal, fictionalReport } from '../ai/document';
import { worlds } from '../data/worlds';
import { createQueue, recallTask, routeTask, tickQueue } from '../game/processor';

const demos = [
  { id: 'cutout', name: 'Background removal', icon: Aperture },
  { id: 'audio', name: 'Audio filtering', icon: AudioLines },
  { id: 'privacy', name: 'Local documents', icon: ShieldCheck },
  { id: 'processors', name: 'Processor sandbox', icon: Cpu },
] as const;

function Sandbox() {
  const [queue, setQueue] = useState(() => createQueue(worlds.student.tasks));
  const [boost, setBoost] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setQueue(current => tickQueue(current, 0.25)), 250);
    return () => clearInterval(timer);
  }, []);
  return <>
    <div className="button-row">
      <button className="button primary compact" disabled={boost} onClick={() => setBoost(true)}><Zap size={17}/>{boost ? 'NeuroBoost active' : 'Activate NeuroBoost'}</button>
      <button className="button secondary compact" onClick={() => { setQueue(createQueue(worlds.student.tasks)); setBoost(false); }}>Reset workload simulation</button>
    </div>
    <ProcessorBoard queue={queue} boost={boost} route={(id, unit) => setQueue(current => routeTask(current, id, unit, boost))}
      recall={id => setQueue(current => recallTask(current, id))}/>
  </>;
}

export default function Lab() {
  const [tab, choose] = useState<(typeof demos)[number]['id']>('cutout');
  const [figure, setFigure] = useState<number | null>(null);
  return <main className="wrap section page">
    <p className="eyebrow"><FlaskConical size={17}/> AI Experience Lab</p>
    <h1>NeuroLab</h1><p className="lede">Experiment with local AI and see how supporting workflows work in the browser.</p>
    <div className="tab-row" aria-label="Lab demonstrations">
      {demos.map(({ id, name, icon: Icon }) => <button key={id} className="button secondary" aria-pressed={tab === id} onClick={() => choose(id)}><Icon size={18}/>{name}</button>)}
    </div>
    {tab === 'cutout' && <div className="lab-layout">
      <article className="panel"><h2>Local neural cutout</h2><Segmentation lab/></article>
      <aside className="panel lab-notes">
        <h2>About this demo</h2>
        <dl><dt>Actual AI inference</dt><dd>A small trained network classifies pixels against an even green backdrop.</dd><dt>Execution device</dt><dd>CPU in a browser worker. Your image is processed in this tab.</dd><dt>Offline test</dt><dd>Run the bundled sample once, disconnect and test again in the same tab.</dd><dt>Sample fallback</dt><dd>The authored cutout is available as a labelled alternative if inference fails.</dd></dl>
      </aside>
    </div>}
    {tab === 'audio' && <article className="panel lab-single"><h2>Hear the difference</h2><p>Listen to the fictional meeting with a synthetic tone, then hear the effect of a live browser notch filter.</p><AudioDemo enhanced captions/><p className="subtle">This is signal processing. Tone filtering illustrates the listening workflow; real AI noise suppression varies by application.</p></article>}
    {tab === 'privacy' && <article className="panel lab-single"><h2>Process a fictional document</h2><p>The browser reads the bundled text and extracts the current delivery figure using a local rule.</p><p className="caption"><b>{fictionalReport.company}.</b> {fictionalReport.body}</p>
      <button className="button primary" onClick={() => setFigure(extractDeliveryTotal(fictionalReport.body))}><ShieldCheck size={17}/> Extract current quarter figure</button>
      {figure !== null && <p className="success" role="status">Current quarter · {figure} prototypes. Processed in this tab.</p>}
    </article>}
    {tab === 'processors' && <article className="panel"><h2>Processor sandbox</h2><Sandbox/></article>}
  </main>;
}
