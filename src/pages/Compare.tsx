import { useState } from 'react';
import { Cpu } from 'lucide-react';
import { Link } from 'react-router-dom';
import benchmarks from '../data/benchmarks.json';

const topics = [
  { title: 'Local AI', general: 'A compatible CPU or GPU can run supported models on-device.', ai: 'A supported NPU adds an execution option alongside the CPU and GPU. Check the model, runtime and drivers.' },
  { title: 'Privacy', general: 'A local app can keep input on the device. Review network and telemetry settings.', ai: 'The same data-handling checks apply. Ask whether the specific feature uses local or cloud processing.' },
  { title: 'Creative work', general: 'Check your editor’s memory, GPU, codec and plug-in requirements.', ai: 'Look for compatible local creative features. Dedicated acceleration depends on explicit app and device support.' },
  { title: 'Gaming and streaming', general: 'Game and streaming performance depends on CPU, GPU, cooling, encoders and software settings.', ai: 'Supported AI effects may use an accelerator. Verify frame rate and stream quality independently on the exact system.' },
  { title: 'Efficiency', general: 'Measure responsiveness and energy use under the same workloads and power conditions.', ai: 'An NPU may be suited to sustained inference. Verify energy use and responsiveness for the exact model and application.' },
];

export default function Compare() {
  const [topic, choose] = useState(0);
  const [view, setView] = useState<'concept' | 'workflow' | 'verified'>('concept');
  const current = topics[topic];
  const measurements = benchmarks.results as { device: string; provider: string; inferenceMs: number; source: string }[];
  return <main className="wrap section page">
    <p className="eyebrow"><Cpu size={17}/> Hardware and software</p><h1>Compare PCs</h1>
    <p className="lede">See how workload, software support and hardware configuration affect an AI workflow.</p>
    <div className="tab-row" aria-label="Comparison view">
      <button className="button secondary" aria-pressed={view === 'concept'} onClick={() => setView('concept')}>Educational comparison</button>
      <button className="button secondary" aria-pressed={view === 'workflow'} onClick={() => setView('workflow')}>Manual and assisted work</button>
      <button className="button secondary" aria-pressed={view === 'verified'} onClick={() => setView('verified')}>Verified measurements</button>
    </div>
    {view === 'concept' ? <>
      <div className="tab-row" aria-label="Comparison topics">{topics.map((entry, i) => <button className="button secondary compact" key={entry.title} aria-pressed={topic === i} onClick={() => choose(i)}>{entry.title}</button>)}</div>
      <div className="two-column"><article className="panel"><h2>Conventional PC</h2><p>{current.general}</p></article><article className="panel"><h2>Intel AI PC</h2><p>{current.ai}</p></article></div>
      <p className="subtle">Processor capabilities vary by model, application, drivers and execution provider. <a href="https://www.intel.com/content/www/us/en/developer/articles/system-requirements/system-configuration-recommendations-for-ai-pcs.html" target="_blank" rel="noreferrer">Intel system configuration guidance</a></p>
    </> : view==='workflow' ? <div className="panel"><h2>Try the same editing task</h2><p>In Presentation Sprint and AI Editing Studio, remove a patch by hand, then use the local cutout and review your result in Your NeuroDNA.</p><p>Both workflows run under the same game rules. The cutout figures in NeuroLab describe this browser’s CPU run. A hardware comparison requires the same workload, input and settings across devices with the execution provider verified.</p><Link className="button primary" to="/play?persona=creator">Try the Creator workflow</Link></div> : <div className="panel"><h2>Hardware evidence</h2><p>{measurements.length ? benchmarks.methodology : 'Hardware benchmark results have not yet been verified.'}</p>
      {measurements.length > 0 && <ul>{measurements.map(result => <li key={result.device}>{result.device} · {result.provider} · {result.inferenceMs} ms · <a href={result.source}>Methodology and evidence</a></li>)}</ul>}
    </div>}
    <div className="button-row"><Link to="/lab" className="button primary">Try NeuroLab</Link><Link to="/explore" className="button secondary">Explore AI PCs</Link></div>
  </main>;
}
