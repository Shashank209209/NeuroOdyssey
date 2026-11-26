export type Persona = 'student' | 'gamer' | 'creator' | 'professional';
export type Unit = 'CPU' | 'GPU' | 'NPU';
export type Budget = 'flex' | 'under50' | '50to75' | '75to100' | 'over100';

export const budgets: Record<Budget, string> = {
  flex: 'Flexible budget',
  under50: 'Below ₹50,000',
  '50to75': '₹50,000–₹75,000',
  '75to100': '₹75,000–₹1,00,000',
  over100: 'Above ₹1,00,000',
};

export type Mission = {
  title: string;
  briefing: string;
  items: string[];
  station: string;
  exercise: 'notes' | 'slide' | 'warmup' | 'stream' | 'canvas' | 'poster' | 'meeting' | 'report';
  ability?: string;
  benefit?: string;
  decoy?: string;
};

export type Task = { id: string; name: string; kind: string; units: Unit[]; seconds: number; energy: number; arrival: number };
type World = {
  name: string;
  title: string;
  location: string;
  description: string;
  color: string;
  outfit: string;
  icon: string;
  missions: [Mission, Mission];
  boss: string;
  tasks: Task[];
};

function workloads(names: [string, string, string, string]): Task[] {
  return [
    { id: 'logic', name: names[0], kind: 'General processing', units: ['CPU'], seconds: 3, energy: 19, arrival: 0 },
    { id: 'render', name: names[1], kind: 'Graphics', units: ['GPU'], seconds: 4, energy: 25, arrival: 0 },
    { id: 'infer', name: names[2], kind: 'Neural inference', units: ['CPU', 'NPU'], seconds: 4, energy: 25, arrival: 3 },
    { id: 'finish', name: names[3], kind: 'Parallel graphics', units: ['CPU', 'GPU'], seconds: 3, energy: 19, arrival: 6 },
  ];
}

export const worlds: Record<Persona, World> = {
  student: {
    name: 'Student', title: 'Campus Deadline', location: 'Lumen Campus',
    description: 'Save your assignment and finish a presentation after the campus network goes down.',
    color: '#d6aa68', outfit: '#778965', icon: 'graduation',
    missions: [
      { title: 'Internet Blackout', briefing: 'Collect three study documents and bring them to the offline laptop.', items: ['Research', 'Data', 'Citation'], station: 'Offline laptop', exercise: 'notes', ability: 'Local note extraction', benefit: 'Some tools can work offline once their models and assets are available.' },
      { title: 'Presentation Sprint', briefing: 'Pick up the photo and presentation title. Assemble your slide at the design desk.', items: ['Campus image', 'Presentation title'], station: 'Design desk', exercise: 'slide', ability: 'Image segmentation', benefit: 'On-device segmentation can isolate a subject for visual editing.' },
    ],
    boss: 'Campus Deadline',
    tasks: workloads(['Compile assignment', 'Render presentation', 'Extract notes', 'Package slides']),
  },
  gamer: {
    name: 'Gamer', title: 'Stream Under Pressure', location: 'Volt Arena',
    description: 'Navigate a neon obstacle course and get your stream back on air.',
    color: '#8cc1b3', outfit: '#58738e', icon: 'gamepad',
    missions: [
      { title: 'Arena Warm-Up', briefing: 'Collect the three power-ups around the barriers and reach the streaming station.', items: ['Shield', 'Pulse', 'Relay'], station: 'Streaming station', exercise: 'warmup' },
      { title: 'Stream Rescue', briefing: 'Recover the approved overlay and viewer request. Restore stream quality at the broadcast booth.', items: ['Team overlay', 'Viewer request'], station: 'Broadcast booth', exercise: 'stream', ability: 'Noise suppression', benefit: 'Supported local audio effects can clean up a stream. Game FPS depends on the full system and software.' },
    ],
    boss: 'Streaming Overload',
    tasks: workloads(['Maintain stream', 'Render game', 'Suppress mic noise', 'Encode highlight']),
  },
  creator: {
    name: 'Content Creator', title: 'Publish Before Deadline', location: 'Prism Studio',
    description: 'Build a campaign from scattered assets and edit a real poster.',
    color: '#e6a489', outfit: '#ad7252', icon: 'palette',
    missions: [
      { title: 'Asset Hunt', briefing: 'Find the sample image, poster title and brand kit. Leave the expired asset behind.', items: ['Sample image', 'Poster title', 'Brand kit'], station: 'Editing workstation', exercise: 'canvas', decoy: 'Expired asset' },
      { title: 'AI Editing Studio', briefing: 'Recover the portrait and the visual mark, then build the poster at the editing desk.', items: ['Portrait', 'Visual mark'], station: 'Editing desk', exercise: 'poster', ability: 'Image segmentation', benefit: 'A generated mask can speed up cutouts. You can still refine the result yourself.' },
    ],
    boss: 'Viral Content Deadline',
    tasks: workloads(['Assemble campaign', 'Render poster', 'Apply image mask', 'Export artwork']),
  },
  professional: {
    name: 'Professional', title: 'Survive Your Workday', location: 'Meridian Central',
    description: 'Rescue a noisy client meeting, process a confidential report and make your departure.',
    color: '#b7c99e', outfit: '#547865', icon: 'briefcase',
    missions: [
      { title: 'Client Meeting Rescue', briefing: 'Reach the meeting pod, recover the delivery code and confirm it with the client.', items: [], station: 'Meeting pod', exercise: 'meeting', ability: 'Noise suppression', benefit: 'Supported local meeting effects can help make speech clearer.' },
      { title: 'Confidential Report', briefing: 'Collect the fictional report and bring it to the secure workstation.', items: ['Confidential report'], station: 'Secure workstation', exercise: 'report', ability: 'Private document processing', benefit: 'Local processing can keep input data on the device, depending on the application and its settings.' },
    ],
    boss: 'Business Travel Crisis',
    tasks: workloads(['Analyse client report', 'Render presentation', 'Apply meeting effects', 'Package departure brief']),
  },
};

export const personas = Object.keys(worlds) as Persona[];
export const processorDescriptions: Record<Unit, string> = {
  CPU: 'General-purpose logic and compatible inference',
  GPU: 'Graphics and parallel workloads',
  NPU: 'Supported neural-network inference',
};
