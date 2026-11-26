import { useState, type DragEvent } from 'react';
import { Check, RotateCcw, Zap } from 'lucide-react';
import { processorDescriptions, type Unit } from '../data/worlds';
import { simulationLabel, stations, type Job, type Queue } from '../game/processor';

export function ProcessorBoard({ queue, boost, route, recall, disabled = false }: {
  queue: Queue;
  boost: boolean;
  route: (id: string, unit: Unit) => void;
  recall: (id: string) => void;
  disabled?: boolean;
}) {
  const [selected, setSelected] = useState('');
  const activeSelection = queue.jobs.find(job => job.id === selected && ['ready', 'queued'].includes(job.status))?.id;
  const complete = queue.jobs.filter(job => job.status === 'done').length;
  function place(id: string, unit: Unit) {
    if (!id || disabled) return;
    route(id, unit);
    setSelected('');
  }
  function drop(event: DragEvent, unit: Unit) {
    event.preventDefault();
    place(event.dataTransfer.getData('text/plain'), unit);
  }
  function jobButton(job: Job) {
    return <button key={job.id} className="job draggable" draggable={!disabled} aria-pressed={activeSelection === job.id}
      disabled={disabled} onClick={() => setSelected(activeSelection === job.id ? '' : job.id)}
      onDragStart={event => { event.dataTransfer.setData('text/plain', job.id); event.dataTransfer.effectAllowed = 'move'; }}>
      <b>{job.name}</b><small>{job.kind} · {job.units.join(' / ')}</small>
    </button>;
  }
  return <section className="processor" aria-label="Processor control">
    <div className="processor-heading"><div><strong>{complete}/{queue.jobs.length} workloads complete</strong><p className="subtle">{simulationLabel}</p></div><span className="metric"><Zap size={16}/> {queue.energy} virtual energy</span></div>
    <progress aria-label="Virtual energy" max={100} value={queue.energy} />
    <div className="job-list" aria-label="Incoming workloads">
      {queue.jobs.filter(job => job.status === 'ready').map(jobButton)}
      {queue.jobs.filter(job => job.status === 'incoming').map(job => <div className="job incoming" key={job.id}><b>{job.name}</b><small>Incoming in {Math.ceil(job.arrival - queue.elapsed)}s</small></div>)}
      {queue.jobs.every(job => job.status !== 'ready' && job.status !== 'incoming') && <p className="subtle">{complete === queue.jobs.length ? 'All workloads complete.' : 'All workloads are assigned.'}</p>}
    </div>
    <div className="lanes">
      {stations.map(unit => <div key={unit} className={'lane lane-' + unit.toLowerCase()} onDragOver={event => event.preventDefault()} onDrop={event => drop(event, unit)}>
        <button type="button" className="lane-target" aria-label={'Route to ' + unit} disabled={!activeSelection || disabled}
          onClick={() => place(activeSelection ?? '', unit)}>
          <span aria-hidden="true" className={'lane-chip '+(queue.jobs.some(job=>job.unit===unit&&job.status==='active')?'chip-working':'')}><i/></span>
          <span><b>{unit}</b><small>{unit === 'NPU' && !boost ? 'Locked · NeuroBoost' : processorDescriptions[unit]}</small></span>
        </button>
        {queue.jobs.filter(job => job.unit === unit).map(job => job.status === 'queued' ? <div className="queued" key={job.id}>{jobButton(job)}<button className="icon-button" title="Recall workload" aria-label={'Recall ' + job.name} disabled={disabled} onClick={() => recall(job.id)}><RotateCcw size={16}/></button></div> :
          <div className="job" key={job.id}><b>{job.name}</b>{job.status === 'done' ? <small><Check size={13}/> Done</small> : <><small>Processing · {Math.ceil(job.left)}s</small><progress aria-label={job.name + ' progress'} value={job.seconds - job.left} max={job.seconds}/></>}</div>)}
      </div>)}
    </div>
    <p className={queue.warning ? 'warning' : 'subtle'} role="status">{queue.warning || 'Drag a workload, or select it and choose a processor. Real apps generally handle routing automatically.'}</p>
  </section>;
}
