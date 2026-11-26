import type { Task, Unit } from '../data/worlds';

export const stations: Unit[] = ['CPU', 'GPU', 'NPU'];
export const simulationLabel = 'Educational processor simulation — values are fictional.';
const capacity = 2;

export type Job = Task & { unit?: Unit; status: 'incoming' | 'ready' | 'queued' | 'active' | 'done'; left: number };
export type Queue = { jobs: Job[]; energy: number; elapsed: number; warning: string };

export function createQueue(tasks: Task[]): Queue {
  return {
    jobs: tasks.map(task => ({ ...task, status: task.arrival ? 'incoming' : 'ready', left: task.seconds })),
    energy: 100, elapsed: 0, warning: '',
  };
}

function energyCost(job: Job, unit: Unit) {
  return unit === 'NPU' ? Math.ceil(job.energy * 0.55) : job.energy;
}

export function routeTask(queue: Queue, id: string, unit: Unit, boost: boolean): Queue {
  const job = queue.jobs.find(item => item.id === id);
  if (!job || (job.status !== 'queued' && job.status !== 'ready') || job.unit === unit) return queue;
  if (!job.units.includes(unit)) return { ...queue, warning: unit + ' cannot run ' + job.name + '.' };
  if (unit === 'NPU' && !boost) return { ...queue, warning: 'Activate NeuroBoost to unlock the simulated NPU.' };
  if (queue.jobs.filter(item => item.unit === unit && ['active', 'queued'].includes(item.status)).length >= capacity) {
    return { ...queue, warning: unit + ' queue is full. Wait or move a pending task.' };
  }
  return { ...queue, warning: '', jobs: queue.jobs.map(item => item.id === id ? { ...item, unit, status: 'queued' } : item) };
}

export function recallTask(queue: Queue, id: string): Queue {
  return {
    ...queue, warning: '',
    jobs: queue.jobs.map(job => job.id === id && job.status === 'queued' ? { ...job, unit: undefined, status: 'ready' } : job),
  };
}

export function stepQueue(queue: Queue, seconds: number): Queue {
  const elapsed = queue.elapsed + seconds;
  let energy = queue.energy;
  let warning = queue.warning;
  const jobs: Job[] = queue.jobs.map(job => job.status === 'incoming' && job.arrival <= elapsed ? { ...job, status: 'ready' } : job);
  for (const unit of stations) {
    const active = jobs.find(job => job.unit === unit && job.status === 'active');
    if (active) {
      active.left = Math.max(0, active.left - seconds);
      if (active.left === 0) active.status = 'done';
      continue;
    }
    const pending = jobs.find(job => job.unit === unit && job.status === 'queued');
    if (!pending) continue;
    const cost = energyCost(pending, unit);
    if (energy < cost) {
      warning = 'Virtual energy is too low for ' + pending.name + '. Recall it or retry.';
      continue;
    }
    energy -= cost;
    pending.status = 'active';
  }
  return { jobs, energy, warning, elapsed };
}

export function tickQueue(queue: Queue, seconds: number): Queue {
  // The reducer edits only private job copies, including on a tick followed by a retry.
  return stepQueue({ ...queue, jobs: queue.jobs.map(job => ({ ...job })) }, seconds);
}
