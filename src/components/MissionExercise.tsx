import { useState } from 'react';
import { Image, ShieldCheck, Zap } from 'lucide-react';
import { extractDeliveryTotal, fictionalReport } from '../ai/document';
import type { Mission } from '../data/worlds';
import type { Artwork } from '../game/artwork';
import { useSession, type Run } from '../game/session';
import { AudioDemo } from './AudioDemo';
import { DropZone, Token } from './Draggable';
import { Segmentation, type Cutout } from './Segmentation';
import { ManualErase } from './ManualErase';

const noteCards = ['Evidence', 'Source', 'Main finding'];
const noteOrder = ['Main finding', 'Evidence', 'Source'];
const studyNotes = 'A 12-lamp pilot replaced 8 corridor lamps. Meter exports recorded 180 kWh in April and 140 kWh in May. Source is the fictional Lumen Campus energy log.';
const extracted = {
  'Main finding': studyNotes.match(/^[^.]+/)?.[0],
  'Evidence': studyNotes.match(/Meter exports recorded ([^.]+)/)?.[1],
  'Source': studyNotes.match(/Source is the ([^.]+)/)?.[1],
};

export function MissionExercise({ mission, run, boost, finish }: {
  mission: Mission; run: Run; boost: () => void; finish: (cutout?: Run['cutoutResult'], artwork?: Artwork, edit?: Run['manualEdit']) => void;
}) {
  const [selected, setSelected] = useState('');
  const [slots, setSlots] = useState(['', '', '']);
  const [message, setMessage] = useState('');
  const [choice, setChoice] = useState('');
  const [effects, setEffects] = useState(false);
  const [code, setCode] = useState('');
  const [cutout, setCutout] = useState<Cutout>();
  const [trim, setTrim] = useState(false);
  const [heading, setHeading] = useState('');
  const [dropped, setDropped] = useState<string[]>([]);
  const [manualNotes, setManualNotes] = useState(false);
  const [localDocument, setLocalDocument] = useState(false);
  const [erased, setErased] = useState<number[]>([]);
  const totals = extractDeliveryTotal(fictionalReport.body);
  const send = useSession(state=>state.send);
  const allowed = !mission.ability || run.boosted;
  const isPoster = mission.exercise === 'poster';
  const imageMission = mission.exercise === 'slide' || isPoster;

  function addAsset(id: string) {
    const valid = mission.exercise === 'report' ? ['figure'] : mission.exercise === 'stream' ? ['overlay'] : ['cutout', 'mark', 'slide-title'];
    if (valid.includes(id)) setDropped(current => current.includes(id) ? current : [...current, id]);
    setSelected('');
  }

  function placeNote(id: string, target: number) {
    if (!noteCards.includes(id)) return;
    setSlots(current => current.map((note, i) => i === target ? id : note === id ? '' : note));
    setSelected('');
    setMessage('');
  }

  return <div className="exercise">
    {mission.exercise==='notes' && <p className="outage-note"><b>Campus network offline.</b> The cloud tool is unavailable in this simulation. Try the local notes tool with the documents you collected.</p>}
    {imageMission && <details className="manual-task" open={!run.boosted || undefined}>
      <summary>{erased.length?'Manual eraser · '+erased.length+' patch'+(erased.length===1?'':'es')+' cleared':'First, try the manual eraser'}</summary>
      <p>Erase a corner of the green background to see what one manual action changes.</p>
      <ManualErase areas={erased} onErase={index=>setErased(current=>current.includes(index)?current:[...current,index])}/>
    </details>}
    {mission.ability && <div className={'ability-bar ' + (run.boosted ? 'boosted' : '')}>
      <div><b>{mission.ability}</b><small>{run.boosted ? 'Tool unlocked' : imageMission&&!erased.length?'Erase one corner to unlock':'Available with NeuroBoost'}</small></div>
      <button className="button primary compact" disabled={run.boosted || imageMission&&!erased.length} onClick={boost}><Zap size={17}/>{run.boosted ? 'NeuroBoost active' : 'Activate NeuroBoost'}</button>
    </div>}
    {mission.exercise === 'warmup' && <>
      <p>Shield, Pulse and Relay are connected. Open the broadcast channel to finish the warm-up.</p>
      <button className="button primary" onClick={() => finish()}>Open broadcast channel</button>
    </>}
    {mission.exercise === 'canvas' && <>
      <p>Choose the 4:5 format requested for the portrait campaign.</p>
      <div className="button-row">{['Landscape 16:9', 'Portrait 4:5', 'Square 1:1'].map(format => <button key={format} className="button secondary" aria-pressed={choice === format} onClick={() => setChoice(format)}><Image size={17}/>{format}</button>)}</div>
      <button className="button primary" disabled={choice !== 'Portrait 4:5'} onClick={() => finish()}>Create campaign canvas</button>
    </>}
    {mission.exercise === 'notes' && <>
      <button className="button secondary compact" aria-expanded={manualNotes} onClick={() => setManualNotes(!manualNotes)}>{manualNotes ? 'Hide source notes' : 'Read source notes manually'}</button>
      {manualNotes && <p className="caption">{studyNotes}</p>}
      {allowed && <>
        <p>Local rule-based extraction. Arrange the finding, evidence and source in report order.</p>
        <div className="button-row">{noteCards.map(note => <Token key={note} id={note} selected={selected} choose={setSelected}>{note}</Token>)}</div>
        <div className="note-slots">{slots.map((note, i) => <DropZone key={i} label={'Assignment paragraph ' + (i + 1)} selected={selected} drop={id => placeNote(id, i)}>{note ? extracted[note as keyof typeof extracted] : 'Paragraph ' + (i + 1)}</DropZone>)}</div>
        {message && <p className="warning" role="status">{message}</p>}
        <button className="button primary" disabled={slots.some(slot => !slot)} onClick={() => slots.every((slot, i) => slot === noteOrder[i]) ? finish() : setMessage('Begin with the finding, follow with evidence and cite the source last.')}>Submit assignment</button>
      </>}
    </>}
    {mission.exercise === 'meeting' && <>
      <AudioDemo enhanced={allowed} captions={allowed} onListen={filtered=>{if(filtered) send({type:'filtered-sample',exercise:'meeting'});}}/>
      <p className="subtle">Fictional audio with live filtering of a synthetic tone. Captions unlock with NeuroBoost.</p>
      {allowed && <form onSubmit={event => { event.preventDefault(); if (code.trim().toUpperCase() === 'NOVA-482') finish(); else setMessage('Check the delivery code in the caption or listen again.'); }}>
        <label className="field">Delivery code<input value={code} onChange={event => setCode(event.target.value)} required autoComplete="off" placeholder="Enter the client code" /></label>
        {message && <p className="warning" role="status">{message}</p>}
        <button className="button primary" type="submit">Confirm delivery code</button>
      </form>}
    </>}
    {mission.exercise === 'report' && <>
      <p className="caption"><b>{fictionalReport.company}.</b> {fictionalReport.body}</p>
      {allowed && !localDocument && <>
        <Token id="document" selected={selected} choose={setSelected}>Fictional report</Token>
        <DropZone label="Local processing zone" selected={selected} drop={id => { if (id === 'document') { setLocalDocument(true); setSelected(''); } }}>Drop the report into the local processing zone</DropZone>
      </>}
      {allowed && localDocument && <>
        <p><ShieldCheck size={17}/> The browser extracted the current quarter’s figure from this sample using a local rule.</p>
        <Token id="figure" selected={selected} choose={setSelected}>{totals} prototypes</Token>
        <DropZone label="Client summary" selected={selected} drop={addAsset}>{dropped.includes('figure') ? 'Current quarter · ' + totals + ' prototypes' : 'Drop the extracted total in the client summary'}</DropZone>
        <button className="button primary" disabled={!dropped.includes('figure')} onClick={() => finish()}>Submit report</button>
      </>}
    </>}
    {mission.exercise === 'stream' && <>
      <AudioDemo enhanced={allowed} captions={allowed} onListen={filtered=>{if(filtered) send({type:'filtered-sample',exercise:'stream'});}}/>
      <p className="subtle">The sample uses live tone filtering. The quality meter is a simulation.</p>
      {allowed && <>
        <label className="check"><input type="checkbox" checked={effects} onChange={event => setEffects(event.target.checked)}/> Enable background effect</label>
        <div className={'stream-preview '+(effects?'stream-filtered':'')} aria-label={effects?'Broadcast preview with backdrop effect':'Original broadcast backdrop'}>
          <img src={import.meta.env.BASE_URL+'assets/voxel-gamer.webp'} alt=""/>
          <b>{dropped.includes('overlay')?'Team overlay live':'Broadcast preview'}</b>
        </div>
        <Token id="overlay" selected={selected} choose={setSelected}>Approved team overlay</Token>
        <DropZone label="Broadcast canvas" selected={selected} drop={addAsset}>{dropped.includes('overlay') ? 'Approved overlay on air' : 'Drop the viewer’s requested overlay here'}</DropZone>
        <label className="range-label">Virtual stream quality <progress value={42 + 28 * Number(effects) + 30 * Number(dropped.includes('overlay'))} max={100}/></label>
        <button className="button primary" disabled={!effects || !dropped.includes('overlay')} onClick={() => finish()}>Restore stream</button>
      </>}
    </>}
    {imageMission && allowed && <>
      {!isPoster && <label className="field">Slide theme<select value={choice} onChange={event => setChoice(event.target.value)}><option value="">Choose a theme</option><option value="approved">Approved Lumen theme</option><option value="draft">Unapproved draft theme</option></select></label>}
      <Segmentation onCutout={output => { setCutout(output); setTrim(false); setDropped(current => current.filter(id => id !== 'cutout')); }} />
      {cutout && <label className="check"><input type="checkbox" checked={trim} onChange={event => { setTrim(event.target.checked); if (isPoster&&!event.target.checked) setDropped(current => current.filter(id => id !== 'cutout')); }}/> Refine mask · trim excess around the edges</label>}
      {isPoster && <label className="field">Campaign title<input maxLength={36} value={heading} onChange={event => setHeading(event.target.value)} placeholder="Type your title"/></label>}
      <div className="button-row">
        {cutout && (!isPoster || trim) && <Token id="cutout" selected={selected} choose={setSelected}>Extracted subject</Token>}
        {isPoster && <Token id="mark" selected={selected} choose={setSelected}>Prism visual mark</Token>}
        {!isPoster && <Token id="slide-title" selected={selected} choose={setSelected}>Presentation title</Token>}
      </div>
      <DropZone label={isPoster ? 'Poster canvas' : 'Slide canvas'} className="composition" selected={selected} drop={id => {
        if (id === 'cutout' && !cutout) return;
        addAsset(id);
      }}>
        {isPoster && heading && <strong>{heading}</strong>}
        {!isPoster && dropped.includes('slide-title') && <strong>Campus energy pilot</strong>}
        {dropped.includes('cutout') && cutout && <img className={trim ? 'trimmed' : ''} src={cutout.src} alt="Placed subject"/>}
        {dropped.includes('mark') && <span className="campaign-mark">◆ PRISM STUDIO</span>}
        {!dropped.length && <span>Place the subject on the {isPoster ? 'poster' : 'slide'}</span>}
      </DropZone>
      <button className="button primary" disabled={!dropped.includes('cutout') || (isPoster ? !trim || !heading.trim() || !dropped.includes('mark') : choice !== 'approved' || !dropped.includes('slide-title'))} onClick={() => {
        if (!cutout) return;
        const output = { image: cutout.src, title: isPoster ? heading.trim() : 'Campus energy pilot', trim };
        finish(cutout.mask ? 'live' : 'sample', isPoster ? output : undefined, {areas:erased,adjusted:trim,output});
      }}>{isPoster ? 'Submit poster' : 'Submit slide'}</button>
    </>}
  </div>;
}
