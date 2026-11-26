import { describe, expect, it } from 'vitest';
import { applyChromaModel, checkModel, supportsInference } from '../src/ai/chroma';
import { extractDeliveryTotal, fictionalReport } from '../src/ai/document';
import weights from '../public/models/chroma-v1.json';
import { recommendation } from '../src/data/recommendation';
import { personas, worlds } from '../src/data/worlds';
import { barriers, findPath, pickupPoints, project, start, terminal, trainingTerminal, unproject, walkable } from '../src/game/map';
import { createQueue, recallTask, routeTask, tickQueue } from '../src/game/processor';
import { missionBonus, missionSeconds, newRun, novaHint, objectiveFor, transition, useSession } from '../src/game/session';

describe('mission rules', () => {
  it('requires a completed inventory, workstation and unlocked tool', () => {
    let run = newRun('student', 'flex', 'retail');
    expect(transition(run, { type: 'arrive' })).toBe(run);
    expect(transition(run, { type: 'boost' })).toBe(run);
    for (const item of worlds.student.missions[0].items) run = transition(run, { type: 'collect', id: item });
    run = transition(run, { type: 'arrive' });
    expect(transition(run, { type: 'finish' })).toBe(run);
    run = transition(transition(run, { type: 'boost' }), { type: 'finish' });
    expect(run.xp).toBe(160);
    expect(run.achievements).toEqual(['NeuroBoost Online', 'First Breakthrough']);
    expect(transition(run, { type: 'finish' })).toBe(run);
  });
  it('expires, pauses, retries and never double awards items', () => {
    let run = newRun('student', 'flex', 'retail');
    run = transition(run, { type: 'collect', id: 'Research' });
    expect(transition(run, { type: 'collect', id: 'Research' })).toBe(run);
    run = transition(run, { type: 'pause' });
    expect(transition(run, { type: 'tick', seconds: 40 })).toBe(run);
    run = transition(transition(run, { type: 'resume' }), { type: 'tick', seconds: missionSeconds });
    expect(run.status).toBe('failed');
    run = transition(run, { type: 'retry' });
    expect(run.remaining).toBe(missionSeconds);
    expect(run.collected).toEqual([]);
    expect(transition(run, { type: 'collect', id: 'Research' }).xp).toBe(10);
  });
  it('moves through assisted checkpoints without earning mission XP', () => {
    let run = newRun('creator', 'flex', 'free');
    expect(transition(run, { type: 'tick', seconds: 100 }).remaining).toBe(missionSeconds);
    run = transition(transition(run, { type: 'assist' }), { type: 'next' });
    expect(run.assisted).toEqual(['Asset Hunt']);
    expect(run.completed).toEqual([]);
    expect(run.xp).toBe(0);
    expect(run.stage).toBe(1);
    expect(missionBonus(2, 30, 'free')).toBe(150);
  });
  it('clears the whole session and recommends from persona, budget and play', () => {
    const state = useSession.getState();
    state.start('creator', 'under50', 'free');
    const run = useSession.getState().run!;
    expect(recommendation(run.persona, run.budget).memory).toMatch(/16 GB/);
    expect(recommendation('creator', 'over100', { ...run, completed: ['AI Editing Studio'] }).priorities[0]).toBe('Image segmentation');
    expect(recommendation('gamer', 'over100').graphics).toContain('Dedicated GPU');
    state.clear();
    expect(useSession.getState().run).toBeNull();
    state.start('professional', 'flex', 'retail');
    expect(useSession.getState().run?.xp).toBe(0);
    state.clear();
  });
  it('offers an inactivity hint for the next missing item', () => {
    const run = newRun('student', 'flex', 'retail');
    expect(novaHint(run, run.lastAction + 8100)).toMatch(/Research beacon/);
  });
});

describe('collision and navigation', () => {
  it('keeps rendered objectives and pointer destinations aligned', () => {
    for (const target of [start,...pickupPoints,terminal,trainingTerminal]) {
      const ground = unproject(project(target));
      expect(ground.x).toBeCloseTo(target.x);
      expect(ground.y).toBeCloseTo(target.y);
    }
  });
  for (const persona of personas) {
    it('finds safe routes to all pickups and terminal for ' + persona, () => {
      const walls = barriers[persona];
      expect(walls.every(wall => !walkable(wall, walls))).toBe(true);
      let position = start;
      for (const point of [...pickupPoints, terminal]) {
        const path = findPath(position, point, walls);
        expect(path.at(-1)).toEqual(point);
        expect(path.every(step => walkable(step, walls))).toBe(true);
        position = point;
      }
    });
  }
});

describe('field tutorial and objective order', () => {
  it('freezes the countdown and refuses skipped intermediate actions', () => {
    let run = {...newRun('student','flex','retail'),tutorial:'move' as const} as ReturnType<typeof newRun>;
    expect(transition(run,{type:'tick',seconds:120})).toBe(run);
    expect(transition(run,{type:'tutorial-step',completed:'boost'})).toBe(run);
    for (const completed of ['move','navigate','interact','boost','ready'] as const) run=transition(run,{type:'tutorial-step',completed});
    expect(run.tutorial).toBeNull();
    expect(run.abilities).toHaveLength(0);
    expect(transition(run,{type:'tick',seconds:1}).remaining).toBe(missionSeconds-1);
  });
  it('advances from collect to visit to workstation through actual mission events',()=>{
    let run=newRun('student','flex','retail');
    expect(objectiveFor(run).id).toBe('collect:Research');
    for (const id of worlds.student.missions[0].items) run=transition(run,{type:'collect',id});
    expect(objectiveFor(run).id).toBe('visit:Offline laptop');
    expect(objectiveFor(transition(run,{type:'arrive'})).id).toBe('work:notes');
  });
});

describe('processor system', () => {
  const tasks = worlds.student.tasks;
  it('only accepts compatible units and requires NeuroBoost to use NPU', () => {
    let queue = createQueue(tasks);
    expect(routeTask(queue, 'logic', 'GPU', false).warning).toContain('cannot run');
    queue = tickQueue(queue, 3);
    expect(routeTask(queue, 'infer', 'NPU', false).warning).toContain('NeuroBoost');
    expect(routeTask(queue, 'infer', 'CPU', false).jobs[2].status).toBe('queued');
    expect(routeTask(queue, 'infer', 'NPU', true).jobs[2].unit).toBe('NPU');
  });
  it('simulates capacity, job arrival, pending reallocation, recall and energy', () => {
    const original = createQueue(tasks);
    let queue = tickQueue(original, 6);
    expect(original.jobs[3].status).toBe('incoming');
    queue = routeTask(routeTask(queue, 'logic', 'CPU', true), 'infer', 'CPU', true);
    expect(routeTask(queue, 'finish', 'CPU', true).warning).toContain('queue is full');
    queue = routeTask(queue, 'infer', 'NPU', true);
    queue = routeTask(queue, 'finish', 'CPU', true);
    queue = recallTask(queue, 'finish');
    expect(queue.jobs[3].status).toBe('ready');
    const before = queue;
    queue = tickQueue(queue, 0.125);
    expect(queue.energy).toBe(67);
    expect(before.jobs[0].status).toBe('queued');
    queue = tickQueue(queue, 4);
    expect(queue.jobs[2].status).toBe('done');
  });
  it('keeps an unaffordable job pending', () => {
    const queue = tickQueue(routeTask({ ...createQueue(tasks), energy: 10 }, 'logic', 'CPU', false), 1);
    expect(queue.warning).toContain('energy is too low');
    expect(queue.jobs[0].status).toBe('queued');
  });
});

describe('genuine CPU model and offline document browser logic', () => {
  it('recognises supported capability shapes and rejects malformed weights', () => {
    expect(supportsInference({ Worker: class {}, fetch })).toBe(true);
    expect(supportsInference({})).toBe(false);
    expect(() => checkModel({ v: [] })).toThrow('invalid');
  });
  it('applies trained weights to different foreground and background pixels', () => {
    checkModel(weights);
    const pixels = new Uint8ClampedArray([25, 150, 45, 255, 240, 129, 134, 255, 20, 40, 64, 128]);
    const mask = applyChromaModel(pixels, weights);
    expect(mask[0]).toBeLessThan(20);
    expect(mask[1]).toBeGreaterThan(230);
    expect(pixels[11]).toBeGreaterThan(105);
  });
  it('extracts the requested figure from the fictional document', () => {
    expect(extractDeliveryTotal(fictionalReport.body)).toBe(384);
    expect(extractDeliveryTotal('Team delivered 1,248 prototypes')).toBe(1248);
    expect(extractDeliveryTotal('Unrelated sample')).toBeNull();
  });
});
