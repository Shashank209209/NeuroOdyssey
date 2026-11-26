import { BookOpen, Compass, Laptop, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WorldCard } from '../components/WorldCard';
import { personas } from '../data/worlds';

export default function Home() {
  return <main className="landing">
    <section className="hero">
      <img className="hero-art" src={import.meta.env.BASE_URL + 'assets/voxel-hero.webp'} alt="" fetchPriority="high"/>
      <div className="hero-scrim"/><div className="sun-dust" aria-hidden="true"><i/><i/><i/><i/><i/></div>
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="eyebrow"><Compass size={17}/> A NeuroVerse adventure</p>
          <h1>Neuro<span>Odyssey</span></h1>
          <h2>Life Beyond Limits</h2>
          <p className="tagline">Four Worlds. One Journey. Limitless Possibilities.</p>
          <div className="button-row hero-buttons">
            <Link className="button primary" to="/play"><Play size={19} fill="currentColor"/> Play Now</Link>
            <Link className="button secondary" to="/guide"><BookOpen size={19}/> How to Play</Link>
          </div>
          <Link className="hero-discover" to="/explore"><Laptop size={18}/> Explore AI PCs</Link>
        </div>
      </div>
    </section>
    <section className="section wrap world-index">
      <p className="eyebrow">Explore the NeuroVerse</p>
      <div className="section-head"><h2>Four worlds to explore</h2><Link className="text-link" to="/play">Choose your world</Link></div>
      <div className="world-grid">{personas.map(persona => <WorldCard key={persona} persona={persona}/>)}</div>
    </section>
    <section className="field-journal">
      <div className="wrap journal-layout">
        <div><p className="eyebrow">Beyond the mission</p><h2>See what runs on your laptop</h2><p>Try a real local image cutout in NeuroLab. Then compare what conventional and Intel AI PCs can do with compatible apps.</p></div>
        <div className="button-row"><Link className="button primary" to="/lab">Enter NeuroLab</Link><Link className="button secondary" to="/compare">Compare PCs</Link></div>
      </div>
    </section>
  </main>;
}
