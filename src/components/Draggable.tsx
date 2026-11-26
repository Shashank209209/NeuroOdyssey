import { GripVertical } from 'lucide-react';
import type { ReactNode } from 'react';

export function Token({ id, selected, choose, children, disabled }: {
  id: string; selected?: string; choose: (id: string) => void; children: ReactNode; disabled?: boolean;
}) {
  return <button type="button" className="token draggable" disabled={disabled} aria-pressed={selected === id} draggable={!disabled}
    onClick={() => choose(id)}
    onDragStart={event => { event.dataTransfer.setData('text/plain', id); event.dataTransfer.effectAllowed = 'move'; }}>
    <GripVertical size={17} aria-hidden="true"/>{children}
  </button>;
}

export function DropZone({ label, selected, drop, children, className }: {
  label: string; selected?: string; drop: (id: string) => void; children: ReactNode; className?: string;
}) {
  return <button type="button" className={'drop-zone ' + (className ?? '')} aria-label={label} onClick={() => selected && drop(selected)}
    onDragOver={event => event.preventDefault()} onDrop={event => {
      event.preventDefault();
      const id = event.dataTransfer.getData('text/plain');
      if (id) drop(id);
    }}>{children}</button>;
}
