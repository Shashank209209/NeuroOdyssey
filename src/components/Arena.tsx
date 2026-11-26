import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Gamepad2, LocateFixed } from 'lucide-react';
import { launchArena, type ArenaInput } from '../game/arenaScene';
import { start, type Point } from '../game/map';
import { useSession, type Run } from '../game/session';

const controls = [
  { icon: ChevronUp, name: 'Move up', direction: {x: 0, y: -1} },
  { icon: ChevronLeft, name: 'Move left', direction: {x: -1, y: 0} },
  { icon: ChevronDown, name: 'Move down', direction: {x: 0, y: 1} },
  { icon: ChevronRight, name: 'Move right', direction: {x: 1, y: 0} },
];

export function Arena({ run, creature }: { run: Run; creature?: 'practice' }) {
  const canvas = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const input = useRef<ArenaInput>({ direction: { x: 0, y: 0 }, interact: false });
  const quality = useSession(state=>state.quality);
  const practice = creature === 'practice';

  useEffect(() => {
    if (!canvas.current) return;
    const game = launchArena(canvas.current, input.current, practice, ({point, near, camera}) => {
      marker.current?.setAttribute('data-position', Math.round(point.x) + ',' + Math.round(point.y));
      marker.current?.setAttribute('data-camera', camera.x.toFixed(2) + ',' + camera.y.toFixed(2));
      setNear(near);
    });
    const captureInteract = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.code === 'KeyE' && !event.repeat && !(target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]'))) {
        input.current.interact = true;
      }
    };
    window.addEventListener('keydown', captureInteract);
    return () => { window.removeEventListener('keydown', captureInteract); game.destroy(true); };
  }, [practice]);

  function direction(point: Point) { input.current.direction = point; }
  const stop = () => direction({x: 0, y: 0});
  const disabled = practice ? run.tutorial === 'boost' || run.tutorial === 'ready' : run.status !== 'active' || run.ready;
  return <div className="arena-shell">
    <div className="canvas-holder" ref={marker} data-testid="arena" data-quality={quality} data-camera="0,0" data-position={start.x + ',' + start.y}>
      <div className="canvas-parent" ref={canvas} aria-label="NeuroVerse interactive voxel map"/>
    </div>
    <div className="controls-bar">
      <span><Gamepad2 size={17}/> WASD / arrows or tap map · E to interact</span>
      <div className="touch-controls">
        {controls.map(({ icon: Icon, name, direction: point }) => <button key={name} className="icon-button" aria-label={name} disabled={disabled}
          onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); direction(point); }}
          onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
          onKeyDown={event => { if (event.key === ' ' || event.key === 'Enter') direction(point); }} onKeyUp={stop} onBlur={stop}><Icon size={20}/></button>)}
        <button className="button secondary compact" disabled={!near || disabled} onClick={() => { input.current.interact = true; }}><LocateFixed size={17}/> Interact</button>
      </div>
    </div>
  </div>;
}
