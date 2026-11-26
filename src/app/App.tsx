import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Menu, Play, X } from 'lucide-react';
import { HashRouter, Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useSession } from '../game/session';
import Home from '../pages/Home';
import PlayPage from '../pages/Play';

const Game = lazy(() => import('../pages/Game'));
const Lab = lazy(() => import('../pages/Lab'));
const Compare = lazy(() => import('../pages/Compare'));
const Report = lazy(() => import('../pages/Report'));
const Explore = lazy(() => import('../pages/Explore'));
const Guide = lazy(() => import('../pages/Guide'));

const logo = import.meta.env.BASE_URL + 'voxel-mark.svg';
const links = [
  { path: '/play', name: 'NeuroVerse' },
  { path: '/lab', name: 'NeuroLab' },
  { path: '/compare', name: 'Compare PCs' },
  { path: '/explore', name: 'Explore AI PCs' },
];

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="wrap section page"><h1>NeuroOdyssey encountered an error</h1><p>Reload to start a fresh session.</p>
      <button className="button primary" onClick={() => window.location.reload()}>Reload application</button></main>;
  }
}

function Brand() {
  return <Link to="/" className="brand" aria-label="NeuroOdyssey home"><img width="33" height="33" src={logo} alt=""/><span>Neuro<b>Odyssey</b></span></Link>;
}

function SiteEffects() {
  const location = useLocation();
  const navigate = useNavigate();
  const kiosk = useSession(state => state.kiosk);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const name: Record<string, string> = { '/lab': 'NeuroLab', '/play': 'Choose your world', '/compare': 'Compare PCs', '/explore': 'Explore AI PCs', '/report': 'Your NeuroDNA', '/arena': 'NeuroVerse', '/guide': 'How to Play' };
    document.title = (name[location.pathname] ? name[location.pathname] + ' · ' : '') + 'NeuroOdyssey — Life Beyond Limits';
  }, [location.pathname]);
  useEffect(() => {
    if (location.pathname === '/' && location.state?.resetRun) useSession.getState().clear();
  }, [location]);
  useEffect(() => {
    if (!kiosk) return;
    let activity = Date.now();
    const touched = () => { activity = Date.now(); };
    const timer = setInterval(() => {
      const state = useSession.getState();
      const activeGameplay = location.pathname === '/arena' && state.run?.status === 'active' && !state.run.tutorial && !state.run.result;
      if (activeGameplay) { touched(); return; }
      if (Date.now() - activity >= 90000 && (location.pathname !== '/' || state.run)) {
        navigate('/', { replace: true, state: { resetRun: true } });
        touched();
      }
    }, 1000);
    for (const event of ['keydown', 'pointerdown', 'input']) window.addEventListener(event, touched, { passive: true });
    return () => {
      clearInterval(timer);
      for (const event of ['keydown', 'pointerdown', 'input']) window.removeEventListener(event, touched);
    };
  }, [kiosk, location.pathname, navigate]);
  return null;
}

function Layout() {
  const location = useLocation();
  const [menu, setMenu] = useState(false);
  const kiosk = useSession(state => state.kiosk);
  const toggleKiosk = useSession(state => state.toggleKiosk);
  const hasResult = useSession(state => state.run?.result === true);
  const canResume = useSession(state => state.run !== null && !state.run.result);
  useEffect(() => setMenu(false), [location.pathname]);
  return <>
    <SiteEffects/>
    <button className="skip-link" onClick={() => {
      const main = document.querySelector('main');
      if (main) { main.tabIndex = -1; main.focus(); }
    }}>Skip to content</button>
    <header className="site-header">
      <div className="wrap navbar">
        <Brand/>
        <nav className={menu ? 'nav-links open' : 'nav-links'} aria-label="Main">
          {links.map(({ path, name }) => <NavLink key={path} to={path} className={({ isActive }) => isActive || (path === '/play' && location.pathname === '/arena') ? 'nav-active' : ''}>{name}</NavLink>)}
          {hasResult && <NavLink to="/report">Your NeuroDNA</NavLink>}
          {canResume && location.pathname !== '/arena' && <NavLink to="/arena">Resume run</NavLink>}
        </nav>
        <div className="nav-actions">
          <Link to="/play" className="button primary compact"><Play size={15} fill="currentColor"/> Play Now</Link>
          <button className="icon-button menu-button" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={21}/> : <Menu size={21}/>}</button>
        </div>
      </div>
    </header>
    <ErrorBoundary key={location.pathname}><Suspense fallback={<main className="wrap section page" aria-live="polite"><p className="eyebrow"><span className="signal"/> NeuroOdyssey</p><h1>Loading experience…</h1></main>}>
      <Routes>
        <Route path="/" element={<Home/>}/><Route path="/play" element={<PlayPage key={location.search}/>}/><Route path="/arena" element={<Game/>}/>
        <Route path="/lab" element={<Lab/>}/><Route path="/compare" element={<Compare/>}/><Route path="/report" element={<Report/>}/><Route path="/explore" element={<Explore/>}/>
        <Route path="/guide" element={<Guide/>}/>
        <Route path="*" element={<main className="wrap section page"><h1>Location unavailable</h1><p>Return to the NeuroVerse portal to choose your route.</p><Link to="/" className="button primary">Return home</Link></main>}/>
      </Routes>
    </Suspense></ErrorBoundary>
    <footer className="site-footer"><div className="wrap footer-inner">
      <Brand/>
      <div className="footer-links"><Link to="/lab">NeuroLab</Link><Link to="/compare">Compare PCs</Link><button className="text-button" aria-pressed={kiosk} onClick={toggleKiosk}>Kiosk mode {kiosk ? 'on' : 'off'}</button></div>
    </div></footer>
  </>;
}

export default function App() { return <HashRouter><Layout/></HashRouter>; }
