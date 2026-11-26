import { worlds, type Mission, type Persona } from './worlds';
import type { Run } from '../game/session';

export const journeys = {
  student: {
    objective: 'Collect your study materials, prepare a presentation and submit before class.',
    capability: 'Try offline notes and local image editing.',
    investment: 'If you often work in classrooms or on the move, prioritise a light laptop that runs your study apps and lasts through your schedule. Consider dedicated AI acceleration if the local note and image tools you use regularly support it.',
    demo: 'Open an already-installed study or presentation app. Disconnect Wi-Fi and try a note or cutout workflow with a sample file.',
  },
  gamer: {
    objective: 'Ready your gaming setup and rescue a livestream when its quality drops.',
    capability: 'Try local audio filtering and manage a stream under load.',
    investment: 'Match the GPU, CPU, cooling and display to your games and streaming target first. Dedicated AI acceleration may be useful if your chosen streaming app supports the effects you actually use. Verify frame rate and streaming quality separately.',
    demo: 'Run a game and your streaming app together at your target settings. Compare sustained frame rate, audio and encoder performance with the effects you plan to use.',
  },
  creator: {
    objective: 'Find the client’s assets, edit a cutout and publish the finished poster.',
    capability: 'Compare a manual eraser with a real local image cutout.',
    investment: 'Prioritise memory, storage, display quality and graphics for your largest projects. If you repeatedly do background removal or similar work, try your exact editor and model to see whether dedicated AI acceleration is supported.',
    demo: 'Try a representative project in your editor. Check its local cutout feature, display quality and memory use with your typical layers or timeline.',
  },
  professional: {
    objective: 'Rescue a client meeting, prepare a confidential report and finish before departure.',
    capability: 'Try clearer sample audio and processing a fictional local document.',
    investment: 'Start with portability, battery evidence, a clear webcam and support for your work apps. If you frequently take calls or handle sensitive files away from Wi-Fi, try compatible local meeting effects and check the app’s data-handling settings.',
    demo: 'Open your exact meeting and document tools. Demonstrate an audio effect, show whether processing is local and check what the app can do with Wi-Fi off.',
  },
} satisfies Record<Persona, Record<string, string>>;

export const actions: Record<Mission['exercise'], string> = {
  notes: 'Unlock offline notes and arrange the finding, evidence and source.',
  slide: 'Try the eraser, unlock the cutout, then build and submit your slide.',
  warmup: 'Connect the recovered power-ups to open the broadcast.',
  stream: 'Clean up the sample and apply the approved viewer overlay.',
  canvas: 'Choose the requested portrait canvas for the client’s poster.',
  poster: 'Try a manual edit, refine your cutout and assemble the client’s poster.',
  meeting: 'Open the filtered sample or caption and confirm the delivery code.',
  report: 'Process the fictional report locally and place the figure in the summary.',
};

export const openings: Record<Mission['exercise'], string> = {
  notes: 'Class is about to start, and your assignment is still in pieces.',
  slide: 'The presentation is next. Your original image still has its background.',
  warmup: 'The audience is joining. Your broadcast is still offline.',
  stream: 'The chat reports distracting visuals and a whine in the audio.',
  canvas: 'Your client needs a portrait poster. The approved assets are scattered around the studio.',
  poster: 'The client’s layout is ready for an image and title.',
  meeting: 'The client gave you a code, but a high tone made the call hard to hear.',
  report: 'The client needs one figure from a fictional confidential report.',
};

type Reasoning = { did: string; helped: string; matters: string };
const lessons: Record<Mission['exercise'], Reasoning> = {
  notes: { did: 'You assembled the assignment during a simulated internet outage.', helped: 'A local text rule extracted the finding, evidence and source.', matters: 'Supported local tools can work offline once their models and files are available.' },
  slide: { did: 'You edited an image, added a title and submitted the course slide.', helped: 'The subject cutout covered much more of the background than one manual eraser action.', matters: 'Similar tools can reduce repetitive editing for college slides, posters and reports.' },
  warmup: { did: 'You collected the three power-ups and opened the broadcast.', helped: 'This checkpoint set up the broadcast tools you use in the next mission.', matters: 'Gaming and streaming start with a suitable CPU, GPU and sustained cooling.' },
  stream: { did: 'You restored the broadcast with a background effect and an approved overlay.', helped: 'A browser filter demonstrates what removing an unwanted tone can sound like. Supported streaming apps offer their own AI effects.', matters: 'Clearer audio and visuals can help viewers follow a stream.' },
  canvas: { did: 'You recovered the client’s assets and opened a portrait canvas.', helped: 'This checkpoint prepared the layout for the cutout tool in your next mission.', matters: 'Preparing the right assets and format keeps creative work moving.' },
  poster: { did: 'You refined a cutout, placed assets and submitted the client’s poster.', helped: 'A subject mask gave you a starting point for refining the edges.', matters: 'Compatible local editing tools can reduce repetitive work across several assets.' },
  meeting: { did: 'You recovered the client’s delivery code and confirmed it.', helped: 'A browser filter removed a synthetic tone from the fictional call. Captions also carried the instruction.', matters: 'Supported meeting effects can make calls easier to understand on the move.' },
  report: { did: 'You processed a fictional report and moved its current-quarter figure into a summary.', helped: 'A local text rule found the figure without sending the sample anywhere.', matters: 'A compatible local workflow can keep document inputs on your device.' },
};

export function explainMission(run: Run, stage = run.stage): Reasoning {
  if (stage === 2) {
    const finished = run.queue?.jobs.filter(job => job.status === 'done' && job.unit === 'NPU').length ?? 0;
    return {
      did: 'You finished the queued workloads and cleared ' + worlds[run.persona].boss + '.',
      helped: finished ? 'In the simulation, you routed compatible inference to a dedicated AI lane.' : 'In the simulation, you routed compatible jobs using the processors you selected.',
      matters: 'In real apps, CPU, GPU and dedicated AI acceleration can work together when the application and hardware support it.',
    };
  }
  const exercise = worlds[run.persona].missions[stage].exercise;
  const result = lessons[exercise];
  if ((exercise==='meeting' || exercise==='stream') && !run.playedFiltered.includes(exercise)) {
    return { ...result, helped: exercise==='meeting' ? 'You could read the code in the unlocked captions. The optional sound demo filters a synthetic tone in the browser.' : 'You used the background effect and viewer overlay. The optional sound demo filters a synthetic tone in the browser.' };
  }
  if (run.cutoutResult === 'sample' && ['slide', 'poster'].includes(exercise)) {
    return { ...result, helped: 'You used a labelled, precomputed cutout to see how a subject mask can support editing.' };
  }
  return result;
}

