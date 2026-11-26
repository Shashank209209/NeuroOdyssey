import { useEffect, useRef, useState } from 'react';
import { AudioLines, Play, Square } from 'lucide-react';

export function AudioDemo({ enhanced = false, captions = false, onListen }: { enhanced?: boolean; captions?: boolean; onListen?: (filtered: boolean) => void }) {
  const audio = useRef<AudioContext | undefined>(undefined);
  const playback = useRef<AudioBufferSourceNode | undefined>(undefined);
  const generation = useRef(0);
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const [filtered, setFiltered] = useState(false);

  useEffect(() => () => {
    generation.current++;
    if (audio.current) void audio.current.close();
    audio.current = undefined;
  }, []);

  function stop() {
    generation.current++;
    playback.current?.stop();
    playback.current = undefined;
    setState('idle');
  }
  async function play(clean: boolean) {
    const version = ++generation.current;
    setState('loading');
    try {
      const context = audio.current ??= new AudioContext();
      await context.resume();
      const response = await fetch(import.meta.env.BASE_URL + 'assets/meeting-clean.wav');
      if (!response.ok) throw new Error('Sample unavailable.');
      const speech = await context.decodeAudioData(await response.arrayBuffer());
      if (version !== generation.current) return;
      const noisy = context.createBuffer(1, speech.length, speech.sampleRate);
      const channel = noisy.getChannelData(0);
      const voice = speech.getChannelData(0);
      const frequency = 1490;
      for (let i = 0; i < channel.length; i++) channel[i] = voice[i] * 0.75 + Math.sin(i * 2 * Math.PI * frequency / speech.sampleRate) * 0.23;
      const source = context.createBufferSource();
      source.buffer = noisy;
      if (clean) {
        const filter = context.createBiquadFilter();
        filter.type = 'notch';
        filter.frequency.value = frequency;
        filter.Q.value = 7;
        source.connect(filter).connect(context.destination);
      } else source.connect(context.destination);
      playback.current = source;
      setFiltered(clean);
      source.onended = () => {
        if (version === generation.current) { playback.current = undefined; setState('idle'); }
      };
      source.start();
      setState('playing');
      onListen?.(clean);
    } catch {
      if (version === generation.current) setState('error');
    }
  }
  return <div className="audio-demo">
    <div className="button-row">
      <button className="button secondary" disabled={state === 'playing' || state === 'loading'} onClick={() => void play(false)}><Play size={16}/> Noisy sample</button>
      {enhanced && <button className="button secondary" disabled={state === 'playing' || state === 'loading'} onClick={() => void play(true)}><AudioLines size={16}/> Filtered sample</button>}
      {(state === 'playing' || state === 'loading') && <button className="icon-button" onClick={stop} aria-label="Stop sample"><Square size={15}/></button>}
    </div>
    {state === 'playing' && <p className="subtle" role="status">Playing {filtered ? 'filtered' : 'noisy'} sample</p>}
    {state === 'error' && <p className="warning">Audio is unavailable. You can use the captions.</p>}
    {captions && <p className="caption">“Please confirm delivery code <b>NOVA-482</b>, and load the approved overlay for the next broadcast.”</p>}
  </div>;
}
