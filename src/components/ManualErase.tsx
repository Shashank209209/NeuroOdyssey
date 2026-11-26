import { useId } from 'react';
import { sample } from '../ai/inference';

const patches = [
  { label:'upper-left', x:0,y:0 }, { label:'upper-right', x:330,y:0 },
  { label:'lower-left', x:0,y:183 }, { label:'lower-right', x:330,y:183 },
];

export function ManualErase({ areas, onErase }: { areas: number[]; onErase?: (index:number)=>void }) {
  const mask = useId();
  return <div className="manual-image checkered">
    <svg viewBox="0 0 420 280" role="img" aria-label={areas.length?'Sample after manual erasure':'Original sample with green background'}>
      <defs><mask id={mask}><rect width="420" height="280" fill="white"/>{patches.map(({x,y},index)=>areas.includes(index)?<rect key={index} x={x} y={y} width="90" height="97" fill="black"/>:null)}</mask></defs>
      <image href={sample} width="420" height="280" mask={'url(#'+mask+')'}/>
    </svg>
    {onErase && patches.map(({label,x,y},index)=><button type="button" key={label} aria-pressed={areas.includes(index)}
      aria-label={'Erase '+label+' patch'} title={'Erase '+label+' patch'} style={{left:(x/420*100)+'%',top:(y/280*100)+'%'}}
      onClick={()=>onErase(index)}>{areas.includes(index)?'✓':'+'}</button>)}
  </div>;
}
