import { useSession, type GraphicsQuality } from '../game/session';

export function NovaFace() {
  return <span className="nova-voxel" aria-hidden="true"><span className="nova-aerial"/><span className="nova-visor"><i/><i/></span><span className="nova-body"/></span>;
}

export function ControlGuide() {
  return <div className="control-guide">
    <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or <kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> Move</div>
    <div><kbd>E</kbd> Interact when close <span>·</span> <kbd>Esc</kbd> Pause and help</div>
    <div>Tap the map to walk. Tap a workstation or use <b>Interact</b> to open it.</div>
  </div>;
}

export function QualityControl() {
  const quality=useSession(state=>state.quality);
  const choose=useSession(state=>state.setQuality);
  return <label className="field quality-field">Graphics detail <select value={quality} onChange={event=>choose(event.target.value as GraphicsQuality)}>
    <option value="low">Low · fewer details</option><option value="medium">Medium</option><option value="high">High · detail and particles</option>
  </select></label>;
}
