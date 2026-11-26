import { useEffect, useRef, useState } from 'react';
import { Aperture, Camera, X } from 'lucide-react';
import { canRunCachedSample, segment, sample, sampleCutout } from '../ai/inference';

export type Cutout = { src: string; mask?: string; label: string };

export function Segmentation({ onCutout, lab = false, onStart }: { onCutout?: (image: Cutout) => void; lab?: boolean; onStart?: () => void }) {
  const [source, setSource] = useState(sample);
  const [image, setImage] = useState<Cutout>();
  const [progress, setProgress] = useState('');
  const [failure, setFailure] = useState('');
  const [mask, setMask] = useState(false);
  const [split, setSplit] = useState(50);
  const [offline, setOffline] = useState(false);
  const pending = useRef<AbortController | undefined>(undefined);
  const objectURL = useRef<string | undefined>(undefined);

  useEffect(() => () => {
    pending.current?.abort();
    if (objectURL.current) URL.revokeObjectURL(objectURL.current);
  }, []);

  async function run() {
    const controller = new AbortController();
    pending.current = controller;
    onStart?.();
    setFailure('');
    setProgress('Preparing local input…');
    setImage(undefined);
    try {
      const input = offline ? sample : source;
      const result = await segment(input, setProgress, controller.signal, offline);
      if (controller.signal.aborted) return;
      const output = { src: result.cutout, mask: result.mask, label: 'Live CPU inference · ' + result.ms.toFixed(0) + ' ms' };
      setImage(output);
      onCutout?.(output);
      setProgress(offline ? 'Offline demo used cached inputs. Pixel processing ran locally.' : result.cached ? 'Model reused from memory. Pixel processing ran locally.' : 'Model and input ready in ' + result.loadMs.toFixed(0) + ' ms.');
    } catch (error) {
      if (controller.signal.aborted) return;
      setFailure(error instanceof Error ? error.message : 'Local inference failed.');
      setProgress('');
      if (source === sample || offline) showSample();
    } finally {
      if (pending.current === controller) pending.current = undefined;
    }
  }

  function showSample() {
    const output = { src: sampleCutout, label: 'Precomputed sample · authored cutout' };
    setImage(output);
    onCutout?.(output);
  }

  function changeSource(next: string) {
    if (objectURL.current) URL.revokeObjectURL(objectURL.current);
    objectURL.current = next === sample ? undefined : next;
    setSource(next);
    setImage(undefined);
    setFailure('');
    setProgress('');
  }

  const busy = Boolean(pending.current);
  return <div className={lab ? 'segmentation lab-model' : 'segmentation'}>
    {lab && <><div className="button-row">
      <label className="button secondary file-button"><Camera size={17}/> Open local image<input aria-label="Open local image" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy || offline} onChange={event => {
        const file = event.currentTarget.files?.[0];
        if (!file) return;
        if (file.size > 15 * 1024 * 1024) { setFailure('Choose an image up to 15 MB.'); return; }
        changeSource(URL.createObjectURL(file));
        event.currentTarget.value = '';
      }}/></label>
      <button className="button secondary" disabled={busy || source === sample} onClick={() => changeSource(sample)}>Reset to sample</button>
    </div><label className="check"><input type="checkbox" checked={offline} disabled={busy || source !== sample || !canRunCachedSample()} onChange={event => setOffline(event.target.checked)}/> Run sample from memory with no network requests</label></>}
    <div className={'seg-preview checkered ' + (lab ? 'preview-large' : '')}>
      <img src={image ? (mask && image.mask ? image.mask : image.src) : source} alt={image ? (mask && image.mask ? 'Generated foreground mask' : 'Isolated foreground') : 'Image before processing'} />
      {lab && image && !mask && <img className="before-overlay" style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }} src={source} alt="Before segmentation" />}
    </div>
    {lab && image && !mask && <label className="range-label">Before / after <input aria-label="Before and after split" type="range" min="0" max="100" value={split} onChange={event => setSplit(Number(event.target.value))}/></label>}
    <div className="button-row">
      <button className="button primary compact" disabled={busy} onClick={() => void run()}><Aperture size={17}/> Run local cutout</button>
      {busy && <button className="button secondary compact" onClick={() => { pending.current?.abort(); pending.current = undefined; setProgress('Inference cancelled.'); }}><X size={16}/> Cancel</button>}
      {!busy && source === sample && <button className="button secondary compact" onClick={showSample}>Use sample cutout</button>}
      {image?.mask && <button className="button secondary compact" onClick={() => setMask(!mask)}>{mask ? 'Show cutout' : 'Show mask'}</button>}
    </div>
    <div className="seg-state" aria-live="polite">{failure && <p className="warning">{failure}</p>}{image && <p className="success">{image.label}</p>}{progress && <p className="subtle">{progress}</p>}</div>
  </div>;
}
