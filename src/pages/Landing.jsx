import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import HeroAppPreview from '../components/HeroAppPreview.jsx';

const EXAMPLE_PROMPTS = [
  "Plan me 5 days in Japan focused on street food...",
  "Solo trip to Bali under ₹50,000...",
  "Family weekend in London, kids aged 8 and 11...",
  "Romantic anniversary trip to Santorini in June...",
  "Adventure trek through Patagonia, 10 days...",
  "Cultural immersion in Kyoto during cherry blossom season...",
];

const FEATURES = [
  {
    icon: 'auto_awesome',
    badge: 'Core Feature',
    title: 'AI Itinerary in Seconds',
    body: 'Tell us your dream trip — we build a full day-by-day chronicle, tailored to your style and pace, in under a minute.',
    color: '#003441',
  },
  {
    icon: 'travel_explore',
    badge: 'Discover',
    title: 'Seasonal Discovery',
    body: 'We surface what the world is doing right now — festivals, natural phenomena, and season-only experiences you\'d never find on your own.',
    color: '#1a6b5a',
  },
  {
    icon: 'smart_toy',
    badge: 'AI Powered',
    title: 'Your Travel Copilot',
    body: 'Ask anything mid-trip. Phrase guide, packing list, budget estimator, food guide — your personal AI assistant travels with you.',
    color: '#6d3a8a',
  },
];

function useTypewriter(prompts, speed = 60, pause = 2200) {
  const [displayed, setDisplayed] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = prompts[promptIndex];
    let timeout;

    if (!isDeleting && charIndex < current.length) {
      timeout = setTimeout(() => setCharIndex(c => c + 1), speed);
    } else if (!isDeleting && charIndex === current.length) {
      timeout = setTimeout(() => setIsDeleting(true), pause);
    } else if (isDeleting && charIndex > 0) {
      timeout = setTimeout(() => setCharIndex(c => c - 1), speed / 2);
    } else if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setPromptIndex(i => (i + 1) % prompts.length);
    }

    setDisplayed(current.slice(0, charIndex));
    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, promptIndex, prompts, speed, pause]);

  return displayed;
}

function FeatureCard({ feature, index }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="feature-card"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(40px)',
        transition: `opacity 0.6s ease ${index * 0.15}s, transform 0.6s ease ${index * 0.15}s`,
      }}
    >
      <div className="feature-card__icon-wrap" style={{ background: `${feature.color}15`, border: `1px solid ${feature.color}25` }}>
        <span className="material-symbols-outlined" style={{ color: feature.color, fontSize: '1.75rem' }}>{feature.icon}</span>
      </div>
      <span className="feature-card__badge">{feature.badge}</span>
      <h3 className="feature-card__title">{feature.title}</h3>
      <p className="feature-card__body">{feature.body}</p>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const typewriterText = useTypewriter(EXAMPLE_PROMPTS);

  const handleCurate = () => {
    const q = query.trim();
    if (q) {
      navigate('/trip-details/custom', { 
        state: { 
          destination: {
            id: 'custom',
            name: q,
            image: `https://loremflickr.com/1920/1080/${encodeURIComponent(q.split(' ')[0] || 'landscape')}?random=${Math.random()}`,
            description: `A bespoke journey designed around: ${q}`,
            category: 'Custom Trip'
          }
        } 
      });
    } else {
      navigate('/destination');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleCurate();
  };

  return (
    <>
      {/* ─── AI Hero ─── */}
      <section className="ai-hero">
        <div className="ai-hero__bg" />

        <div className="ai-hero__container layout-container">
          {/* Left: Copy + Prompt */}
          <div className="ai-hero__left">
            <span className="ai-hero__eyebrow">
              <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>auto_awesome</span>
              AI-Powered Travel Curation
            </span>

            <h1 className="ai-hero__title">
              Your Personal<br />
              <em>Travel Curator</em>
            </h1>

            <p className="ai-hero__sub">
              Describe your dream trip in plain English. Wanderlust builds your entire itinerary, budget, packing list, and local guide — in seconds.
            </p>

            {/* Prompt Bar */}
            <div className="prompt-bar">
              <div className="prompt-bar__typewriter" aria-hidden="true">
                <span className="material-symbols-outlined" style={{ fontSize: '1.1rem', color: 'var(--primary)', flexShrink: 0 }}>travel_explore</span>
                <span className="prompt-bar__example">{typewriterText}<span className="prompt-bar__cursor">|</span></span>
              </div>
              <div className="prompt-bar__input-row">
                <input
                  type="text"
                  className="prompt-bar__input"
                  placeholder="Where do you want to go?"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  id="hero-prompt-input"
                />
                <button className="prompt-bar__btn" onClick={handleCurate}>
                  Curate My Trip
                  <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>arrow_forward</span>
                </button>
              </div>
            </div>

            {/* Quick links */}
            <div className="ai-hero__quick">
              <Link to="/explore" className="ai-hero__quick-link">
                <span className="ai-hero__quick-icon" style={{ background: 'rgba(0,52,65,0.1)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '1rem', color: 'var(--primary)' }}>travel_explore</span>
                </span>
                <span>Explore</span>
              </Link>
              <Link to="/destination" className="ai-hero__quick-link">
                <span className="ai-hero__quick-icon" style={{ background: 'rgba(109,58,138,0.1)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '1rem', color: '#6d3a8a' }}>manage_search</span>
                </span>
                <span>Search a Destination</span>
              </Link>
            </div>
          </div>

          {/* Right: Floating images */}
          <div className="ai-hero__right desktop-only">
            <HeroAppPreview />
          </div>
        </div>
      </section>

      {/* ─── AI Toolkit Bento Grid ─── */}
      <section className="layout-container section-padding">
        <div className="section-header" style={{ marginBottom: '3.5rem' }}>
          <div>
            <span className="section-badge">Your AI Arsenal</span>
            <h2 className="section-title">A complete travel toolkit.<br /><em>Powered by AI.</em></h2>
          </div>
        </div>
        
        <div className="toolkit-bento">
          {/* Budget */}
          <div className="toolkit-card toolkit-budget">
            <h3>Smart Budget Estimator</h3>
            <p>Real-time cost projections for flights, hotels, and daily expenses tailored to your selected tempo.</p>
            <div className="toolkit-mock">
              <div className="budget-bar-wrap">
                <span style={{fontSize: '0.8rem', fontWeight: 600, color: 'var(--on-surface-variant)'}}>FLIGHTS</span>
                <div className="budget-bar"><div className="budget-bar-inner" style={{width: '65%'}}></div></div>
              </div>
              <div className="budget-bar-wrap">
                <span style={{fontSize: '0.8rem', fontWeight: 600, color: 'var(--on-surface-variant)'}}>HOTELS</span>
                <div className="budget-bar"><div className="budget-bar-inner" style={{width: '45%'}}></div></div>
              </div>
              <div className="budget-bar-wrap">
                <span style={{fontSize: '0.8rem', fontWeight: 600, color: 'var(--on-surface-variant)'}}>FOOD</span>
                <div className="budget-bar"><div className="budget-bar-inner" style={{width: '30%'}}></div></div>
              </div>
            </div>
          </div>

          {/* Phrase Guide */}
          <div className="toolkit-card toolkit-phrase">
            <h3>Local Phrase Guide</h3>
            <p>Contextual translations for dining, transit, and emergencies.</p>
            <div className="toolkit-mock" style={{display: 'flex', flexDirection: 'column', justifyContent: 'flex-end'}}>
              <div className="phrase-bubble">"Where is the nearest station?"</div>
              <div className="phrase-bubble translation">"Moyori no eki wa doko desu ka?"</div>
            </div>
          </div>

          {/* Food Guide */}
          <div className="toolkit-card toolkit-food">
            <div style={{padding: '0 2.5rem 1rem 2.5rem', zIndex: 10, flex: 1}}>
              <h3>Gastronomy Guide</h3>
              <p>Curated local dishes you must try.</p>
            </div>
            <div className="toolkit-mock">
              <div className="food-tag">★ Takoyaki</div>
            </div>
          </div>

          {/* Copilot */}
          <div className="toolkit-card toolkit-copilot">
            <h3>Context-Aware Copilot</h3>
            <p>Your 24/7 concierge. Ask for alternative restaurants, hidden spots, or schedule changes mid-trip.</p>
            <div className="toolkit-mock">
              <div className="copilot-avatar"><span className="material-symbols-outlined icon-sm">smart_toy</span></div>
              <div className="copilot-text">"I found a highly-rated vegetarian spot just 5 mins from your current location. Want me to update the itinerary?"</div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Featured Destinations ─── */}
      <section className="featured-section layout-container section-padding pb-32">
        <div className="section-header">
          <div>
            <span className="section-badge">The Collection</span>
            <h2 className="section-title">Where Will You Go?</h2>
          </div>
          <Link to="/explore" className="btn btn-link link-animate" style={{ textDecoration: 'none' }}>
            Explore All <span className="material-symbols-outlined icon-sm">arrow_forward</span>
          </Link>
        </div>

        <div className="bento-grid">
          <Link to="/trip-details/venice" className="bento-item large-card" style={{ textDecoration: 'none', display: 'block' }}>
            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuB575ZH_61hHkiScMmqMfLyOzZxRTV_EfWpc1kwBfR6g6I85tQexQM9O6W4JGWR33SMhwLMUumO1KNA1qJ9ZH7e6iO9QT0PfCjmWuCUo7E1JnntIe0OXjqbTrHwqH3Ou_V8wHf1O-1kIP5vRL3SUHZ498pYJYLxNOcn-w9ukY_1dkBWrt0xlDIYWSoIBlxBldYE7gtNNDsxjcwIMuqGNfJnv0MmpS1s2XZtMOzzJsvMYxICVjleUtHzfQCteRBY8EFdFnTlM1Qp9g" alt="Venice canals" className="bento-img" />
            <div className="card-overlay gradient-full"></div>
            <div className="card-content">
              <span className="card-badge">Italy</span>
              <h3 className="card-title text-shadow">Venetian Echoes</h3>
              <p className="card-desc">A hidden journey through the floating city's lesser-known sestieri.</p>
              <span className="card-plan-link">Plan this trip <span className="material-symbols-outlined" style={{ fontSize: '0.9rem', verticalAlign: 'middle' }}>arrow_forward</span></span>
            </div>
          </Link>

          <Link to="/trip-details/kyoto" className="bento-item small-card" style={{ textDecoration: 'none', display: 'block' }}>
            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuB3Fc5zNv6lNd-HZjQVw0M_vzgNKa8I7ijZmcHyxx4f3sG3YqLIvytrzZdaikNsYqNE0PF01xudAAM4oZRwnD55DUoiIwRMFh6Ma7YGx6SSZHn1wviQBDV58ZVRqjzlqg8tGSUhmDqqBEGqkI0O0Karwix5ga99pi0iMHJyM0uLN2Nq6CrR0FtWw69DJbczN4tfXNBdTTADb14VkIsphxnXEDsL4rr6lVZkcrk_Juf_c4Ia9Yg20neE8tclYQ5MgiTtHFr3D-9ZVQ" alt="Kyoto Zen garden" className="bento-img" />
            <div className="card-overlay gradient-t"></div>
            <div className="card-content">
              <span className="card-badge">Japan</span>
              <h3 className="card-title text-shadow">Kyoto Serenity</h3>
              <span className="card-plan-link">Plan this trip <span className="material-symbols-outlined" style={{ fontSize: '0.9rem', verticalAlign: 'middle' }}>arrow_forward</span></span>
            </div>
          </Link>

          <Link to="/trip-details/london" className="bento-item small-card" style={{ textDecoration: 'none', display: 'block' }}>
            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBfXB0feNZiCVzMDtlKltsd7sqhXX16qopeRCvWgL4XfNbuHFicJHuZv1IyCSdIOnc3_Kxmt_VUH03Zur37eAH6mYPyueJpRkpchhgbykxfcG0ZJMNHNcdFbRKqGvPR6CBtYadhW_5ozBQdU_CtWyXix1PE8Xzl6e_uEVikMrkKM0D_KyfELqJd7QUO1XHV6Wq-ozk3AqA9Zy4zWLgyZs3vTjSGAtexUU6FD3AHFPVZmh6LrTcTWEqgzrpsEgHD2LKUhqkX6OtzVw" alt="London Fog" className="bento-img" />
            <div className="card-overlay gradient-t"></div>
            <div className="card-content">
              <span className="card-badge">UK</span>
              <h3 className="card-title text-shadow">London Fog</h3>
              <span className="card-plan-link">Plan this trip <span className="material-symbols-outlined" style={{ fontSize: '0.9rem', verticalAlign: 'middle' }}>arrow_forward</span></span>
            </div>
          </Link>
        </div>
      </section>
    </>
  );
}
