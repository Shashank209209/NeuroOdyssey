import { create } from 'zustand';
import { worlds, type Budget, type Persona, type Unit } from '../data/worlds';
import { createQueue, recallTask, routeTask, tickQueue, type Queue } from './processor';
import type { Artwork } from './artwork';
import { actions } from '../data/journey';

export type Mode = 'retail' | 'free';
export type Segment = 0 | 1 | 2;
export type Status = 'active' | 'paused' | 'failed' | 'complete';
export type TutorialStep = 'move' | 'navigate' | 'interact' | 'boost' | 'ready';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export const missionSeconds = 30;
const bossAbility = 'Neural workload routing';
export const missionBonus = (stage: Segment, remaining: number, mode: Mode) => 100 + (stage === 2 ? 50 : 0) + (mode === 'retail' ? Math.min(30, Math.floor(remaining)) : 0);

export type Run = {
  id: string;
  persona: Persona;
  budget: Budget;
  mode: Mode;
  stage: Segment;
  attempt: number;
  status: Status;
  remaining: number;
  collected: string[];
  rewarded: string[];
  xp: number;
  abilities: string[];
  completed: string[];
  assisted: string[];
  achievements: string[];
  ready: boolean;
  deskOpened: boolean;
  boosted: boolean;
  queue: Queue | null;
  lastAction: number;
  result: boolean;
  artwork?: Artwork;
  cutoutResult?: 'live' | 'sample';
  tutorial: TutorialStep | null;
  manualEdit?: { areas: number[]; adjusted: boolean; output: Artwork };
  playedFiltered: ('meeting' | 'stream')[];
};

function advanceActivity() { return Date.now(); }

export function newRun(persona: Persona, budget: Budget, mode: Mode): Run {
  return {
    id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), persona, budget, mode, stage: 0, attempt: 0,
    status: 'active', remaining: missionSeconds, collected: [], rewarded: [], xp: 0, abilities: [], completed: [], deskOpened: false,
    assisted: [], achievements: [], ready: false, boosted: false, queue: null, lastAction: advanceActivity(), result: false, tutorial: null, playedFiltered: [],
  };
}

export const titleFor = (run: Run) => run.stage === 2 ? 'Deadline Crisis' : worlds[run.persona].missions[run.stage].title;

type Event =
  | { type: 'collect'; id: string }
  | { type: 'arrive' | 'close' | 'boost' | 'assist' | 'retry' | 'next' | 'pause' | 'resume' | 'activity' }
  | { type: 'tutorial-step'; completed: TutorialStep }
  | { type: 'tutorial-skip' | 'tutorial-replay' }
  | { type: 'finish'; artwork?: Artwork; cutoutResult?: Run['cutoutResult']; manualEdit?: Run['manualEdit'] }
  | { type: 'tick'; seconds: number }
  | { type: 'route'; id: string; unit: Unit }
  | { type: 'filtered-sample'; exercise: 'meeting' | 'stream' }
  | { type: 'recall'; id: string };

export function transition(run: Run, event: Event): Run {
  const world = worlds[run.persona];
  const mission = run.stage === 2 ? undefined : world.missions[run.stage];
  const activity = () => ({ ...run, lastAction: advanceActivity() });
  if (event.type === 'tutorial-replay') return run.status === 'paused' && !run.tutorial ? { ...run, tutorial: 'move' } : run;
  if (run.tutorial) {
    if (event.type === 'tutorial-skip') return { ...activity(), tutorial: null };
    if (event.type !== 'tutorial-step' || event.completed !== run.tutorial) return run;
    const order: TutorialStep[] = ['move', 'navigate', 'interact', 'boost', 'ready'];
    return { ...activity(), tutorial: order[order.indexOf(run.tutorial) + 1] ?? null };
  }
  if (event.type === 'resume') return run.status === 'paused' ? { ...activity(), status: 'active' } : run;
  if (event.type === 'retry' && run.status === 'failed') {
    return { ...activity(), attempt: run.attempt + 1, status: 'active', remaining: missionSeconds,
      collected: [], boosted: run.boosted, ready: false, deskOpened: false, queue: run.stage === 2 ? createQueue(world.tasks) : null };
  }
  if (event.type === 'next' && run.status === 'complete' && !run.result) {
    if (run.stage === 2) return { ...run, result: true };
    const stage = (run.stage + 1) as Segment;
    return { ...activity(), stage, attempt: 0, status: 'active', remaining: missionSeconds,
      collected: [], ready: false, deskOpened: false, boosted: false, queue: stage === 2 ? createQueue(world.tasks) : null };
  }
  if (event.type === 'assist' && ['active', 'failed'].includes(run.status)) {
    return { ...run, status: 'complete', assisted: [...run.assisted, titleFor(run)] };
  }
  if (run.status !== 'active') return run;

  switch (event.type) {
    case 'activity': return activity();
    case 'filtered-sample': return run.ready && run.boosted && mission?.exercise===event.exercise && !run.playedFiltered.includes(event.exercise)
      ? { ...activity(), playedFiltered:[...run.playedFiltered,event.exercise] } : run;
    case 'pause': return { ...run, status: 'paused' };
    case 'collect': {
      if (!mission?.items.includes(event.id) || run.collected.includes(event.id)) return run;
      const key = run.stage + ':' + event.id;
      const scored = run.rewarded.includes(key);
      return { ...activity(), collected: [...run.collected, event.id],
        rewarded: scored ? run.rewarded : [...run.rewarded, key], xp: run.xp + (scored ? 0 : 10) };
    }
    case 'arrive':
      return mission && run.collected.length === mission.items.length ? { ...activity(), ready: true, deskOpened: true } : run;
    case 'close': return { ...activity(), ready: false };
    case 'boost': {
      const ability = mission?.ability ?? (run.stage === 2 ? bossAbility : undefined);
      if (!ability || (!run.ready && run.stage !== 2) || run.boosted) return run;
      return { ...activity(), boosted: true, abilities: Array.from(new Set([...run.abilities, ability])),
        achievements: Array.from(new Set([...run.achievements, 'NeuroBoost Online'])) };
    }
    case 'route': return run.queue ? { ...activity(), queue: routeTask(run.queue, event.id, event.unit, run.boosted) } : run;
    case 'recall': return run.queue ? { ...activity(), queue: recallTask(run.queue, event.id) } : run;
    case 'tick': {
      const remaining = run.mode === 'retail' ? Math.max(0, run.remaining - event.seconds) : run.remaining;
      const queue = run.queue && tickQueue(run.queue, event.seconds);
      const updated = { ...run, remaining, queue };
      if (queue?.jobs.every(job => job.status === 'done') && remaining > 0 && run.persona !== 'creator') {
        return transition(updated, { type: 'finish' });
      }
      return { ...updated, status: remaining === 0 ? 'failed' : 'active' };
    }
    case 'finish': {
      const eligible = run.stage === 2 ? run.queue?.jobs.every(job => job.status === 'done')
        : run.ready && (!mission?.ability || run.boosted);
      if (!eligible) return run;
      const achievement = run.stage === 2 ? 'Deadline Defeated' : run.stage === 0 ? 'First Breakthrough' : 'Workflow Specialist';
      return { ...run, status: 'complete', xp: run.xp + missionBonus(run.stage, run.remaining, run.mode),
        artwork: event.artwork ?? run.artwork, cutoutResult: event.cutoutResult ?? run.cutoutResult, manualEdit: event.manualEdit ?? run.manualEdit,
        completed: [...run.completed, titleFor(run)], achievements: [...run.achievements, achievement] };
    }
    default: return run;
  }
}

export const useSession = create<{
  run: Run | null;
  mute: boolean;
  kiosk: boolean;
  quality: GraphicsQuality;
  start: (persona: Persona, budget: Budget, mode: Mode) => void;
  send: (event: Event) => void;
  clear: () => void;
  toggleSound: () => void;
  toggleKiosk: () => void;
  setQuality: (quality: GraphicsQuality) => void;
}>(set => ({
  run: null, mute: true, kiosk: false, quality: 'medium',
  start: (persona, budget, mode) => set({ run: { ...newRun(persona, budget, mode), tutorial: 'move' } }),
  send: event => set(state => state.run ? { run: transition(state.run, event) } : state),
  clear: () => set({ run: null, mute: true }),
  toggleSound: () => set(state => ({ mute: !state.mute })),
  toggleKiosk: () => set(state => ({ kiosk: !state.kiosk })),
  setQuality: quality => set({ quality }),
}));

export function objectiveFor(run: Run) {
  if (run.stage === 2) return { id: 'boss', instruction: 'Finish the incoming requests before the deadline.' };
  const mission = worlds[run.persona].missions[run.stage];
  const missing = mission.items.find(item => !run.collected.includes(item));
  if (missing) return { id: 'collect:' + missing, instruction: 'Collect ' + missing + ' at the marked location.' };
  if (!run.ready) return { id: 'visit:' + mission.station, instruction: 'Follow the marker to the ' + mission.station.toLowerCase() + ' and interact.' };
  return { id: 'work:' + mission.exercise, instruction: actions[mission.exercise] };
}

export function novaHint(run: Run, now = Date.now()): string {
  if (run.status === 'complete') return 'Nicely done. The next checkpoint is ready.';
  if (run.status === 'failed') return 'Time ran out. Retry this mission or use assisted progression.';
  if (run.status === 'paused') return 'Mission timer and workloads are paused.';
  if (run.stage === 2) {
    if (run.queue && run.queue.energy < 28) return 'Virtual energy is low. Route compatible inference to the NPU when available.';
    if (!run.boosted) return 'Activate NeuroBoost to open the NPU lane. The CPU can also run compatible inference.';
    return 'Drag a task to a compatible lane or select it and tap a processor. More requests arrive as the clock runs.';
  }
  const mission = worlds[run.persona].missions[run.stage];
  if (run.ready) return mission.ability && !run.boosted ? 'NeuroBoost is available here. Activate it to open your mission tool.' : 'The workstation is ready. Complete the panel to submit your objective.';
  const missing = mission.items.find(item => !run.collected.includes(item));
  if (missing && now - run.lastAction > 8000) return 'Look for the glowing ' + missing + ' beacon. Follow the floor lanes around obstacles.';
  return missing ? 'Move toward the marked ' + missing + '. Walk into it to collect or press E when close.' : 'Head to ' + mission.station + ' and press E or tap Interact.';
}
