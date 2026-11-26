import { Compass, Flag, MousePointer2, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ControlGuide, NovaFace } from '../components/PlayTools';
import { personas, worlds } from '../data/worlds';

const instructions = [
  {icon:MousePointer2, title:'Move to the marker', message:'Walk with WASD or the arrows. You can also click or tap the floor to move.'},
  {icon:Compass, title:'Use the workstation', message:'Collect the marked objects, then press E nearby or tap the workstation.'},
  {icon:Zap, title:'Unlock the right tool', message:'Learn NeuroBoost in a short practice area. Start the mission when you’re ready.'},
  {icon:Flag, title:'Beat the deadline', message:'Finish each task, then route the incoming jobs to compatible processors in the final challenge.'},
];

export default function Guide() {
  return <main className="wrap section page field-guide"><p className="eyebrow">NeuroVerse field guide</p>
    <h1>How to Play</h1><p className="lede">Every world opens with a hands-on lesson from NOVA. Your mission timer starts after practice.</p>
    <div className="guide-controls panel"><NovaFace/><ControlGuide/></div>
    <div className="guide-steps">{instructions.map(({icon:Icon,title,message})=><article key={title}><Icon size={24}/><h2>{title}</h2><p>{message}</p></article>)}</div>
    <h2>Practise in your world</h2>
    <div className="button-row">{personas.map(id=><Link className="button secondary" key={id} to={'/play?persona='+id}>{worlds[id].name}</Link>)}</div>
  </main>;
}
