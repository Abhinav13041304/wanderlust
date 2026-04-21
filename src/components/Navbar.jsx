import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <Link 
        to="/" 
        className="navbar-brand" 
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}
        onClick={() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <span className="material-symbols-outlined">flight</span>
        Wanderlust
      </Link>
      <div className="navbar-links desktop-only">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/explore" className="nav-link">Explore</Link>
        <Link to="/destination" className="nav-link">Search</Link>
      </div>
      <div className="navbar-actions">
        <Link to="/destination" className="btn btn-primary desktop-only" style={{ textDecoration: 'none' }}>Plan Your Journey</Link>
        <button className="btn-icon mobile-only" aria-label="Menu" onClick={() => console.log('Menu Toggled')}>
          <span className="material-symbols-outlined">menu</span>
        </button>
      </div>
    </nav>
  );
}
