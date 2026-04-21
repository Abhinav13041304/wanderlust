import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { getImageUrl } from '../utils/travelImages.js';

function getMomentFromStorage() {
  try {
    const raw = sessionStorage.getItem('wanderlust_moment');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function MomentDetail() {
  const { destinationId } = useParams();
  const location = useLocation();

  // Get optional context from state/sessionStorage — but NOT required
  const stateData = location.state?.moment || getMomentFromStorage();

  // Always derive what we can from URL + optional context
  const destName = stateData?.location?.split(',')[0]?.trim()
    || destinationId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const momentTitle = stateData?.title || `Exploring ${destName}`;
  const momentType = stateData?.type || 'travel';
  const momentBadge = stateData?.badge || 'Discover';
  const momentLocation = stateData?.location || destName;
  const imageKeywords = stateData?.imageKeywords || destinationId;
  const searchTerms = [imageKeywords, momentTitle, momentLocation].filter(Boolean).join(' ');

  const [editorial, setEditorial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const destination = {
    id: destinationId,
    name: destName,
    image: getImageUrl(searchTerms, 0),
    description: stateData?.teaser || '',
    category: 'cities'
  };

  useEffect(() => {
    let cancelled = false;

    const fetchEditorial = async () => {
      setLoading(true);
      setError(null);

      const apiKey = import.meta.env.VITE_GROQ_API_KEY;
      if (!apiKey || apiKey.includes('your_groq_api_key_here')) {
        if (!cancelled) { setError('Missing API Key.'); setLoading(false); }
        return;
      }

      const prompt = `Write a rich, editorial travel piece about: "${momentTitle}" in ${momentLocation}.
Current season/context: ${momentType}.
Respond ONLY with valid JSON, no markdown.
{
  "hook": "2-3 evocative opening sentences that paint a vivid picture of this moment.",
  "whyNow": "2-3 sentences explaining what makes this specific time of year so special here.",
  "highlights": [
    "Specific experience or place visitors must not miss",
    "Another unmissable highlight with a vivid detail",
    "A third highlight",
    "A fourth highlight"
  ],
  "insiderTip": "One curated insider secret or local tip that most tourists miss."
}`;

      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: 'You are a luxury travel editorial writer. Output ONLY valid JSON.' },
              { role: 'user', content: prompt }
            ],
            temperature: 0.8,
            response_format: { type: 'json_object' }
          })
        });

        if (!res.ok) {
          throw new Error(`API error ${res.status}`);
        }

        const json = await res.json();
        const text = json.choices[0].message.content
          .replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(text);

        if (!cancelled) setEditorial(parsed);
      } catch (err) {
        console.error('Editorial fetch error:', err);
        if (!cancelled) setError('Could not load editorial. Please try again.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchEditorial();
    return () => { cancelled = true; };
  }, [destinationId]);

  const heroImg = getImageUrl(searchTerms, 1, 'w=1600&h=900&fit=crop&q=80');

  return (
    <div style={{ paddingBottom: '8rem' }}>

      {/* Hero */}
      <div className="moment-detail-hero">
        <img
          src={heroImg}
          alt={momentTitle}
          className="moment-detail-hero__img"
          onError={e => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1600&fit=crop';
          }}
        />
        <div className="moment-detail-hero__overlay" />
        <div className="moment-detail-hero__content">
          <div className="layout-container" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <Link to="/explore" className="moment-detail-back">
              <span className="material-symbols-outlined">arrow_back</span>
              Back to Explore
            </Link>
            <div style={{ marginTop: 'auto' }}>
              <span className="moment-badge moment-badge--hero" style={{ background: '#e67e22' }}>
                {momentBadge}
              </span>
              <h1 className="moment-detail-title">{momentTitle}</h1>
              <p className="moment-detail-location">
                <span className="material-symbols-outlined" style={{ fontSize: '1.1rem', verticalAlign: 'middle' }}>location_on</span>
                {' '}{momentLocation}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Editorial Content */}
      <div className="layout-container moment-editorial-layout">

        {/* Left — Text */}
        <div className="moment-editorial-main">

          {loading && (
            <div className="moments-loading" style={{ padding: '4rem 0' }}>
              <div className="moments-loading__spinner" />
              <p>Writing the editorial for {destName}...</p>
            </div>
          )}

          {!loading && error && (
            <div style={{ padding: '3rem 0' }}>
              <p style={{ color: 'var(--on-surface-variant)', fontStyle: 'italic', marginBottom: '1.5rem' }}>{error}</p>
              <button className="btn btn-primary" onClick={() => window.location.reload()}>Try Again</button>
            </div>
          )}

          {!loading && editorial && (
            <>
              <p className="moment-editorial-hook">"{editorial.hook}"</p>

              <div className="moment-editorial-section">
                <h2 className="moment-editorial-heading">Why {momentTitle}?</h2>
                <p className="moment-editorial-body">{editorial.whyNow}</p>
              </div>

              <div className="moment-editorial-section">
                <h2 className="moment-editorial-heading">What to Expect</h2>
                <ul className="moment-highlight-list">
                  {editorial.highlights?.map((h, i) => (
                    <li key={i} className="moment-highlight-item">
                      <span className="moment-highlight-dot" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="moment-insider-tip">
                <span className="material-symbols-outlined" style={{ fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '0.5rem', display: 'block' }}>tips_and_updates</span>
                <p className="moment-insider-text">"{editorial.insiderTip}"</p>
                <span className="moment-insider-label">Insider Tip</span>
              </div>
            </>
          )}
        </div>

        {/* Right — Sticky CTA */}
        <div className="moment-editorial-sidebar">
          <div className="moment-cta-card">
            <div className="moment-cta-img-wrapper">
              <img
                src={getImageUrl(searchTerms, 2, 'w=400&h=300&fit=crop')}
                alt={destName}
                className="moment-cta-img"
                onError={e => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400';
                }}
              />
              <div className="moment-cta-img-overlay" />
              <span className="moment-cta-dest-name">{destName}</span>
            </div>

            <div className="moment-cta-body">
              <h3 className="moment-cta-heading">Ready to experience<br /><em>{destName}?</em></h3>
              <p className="moment-cta-sub">Craft your perfect itinerary with our AI travel curator.</p>

              <Link
                to={`/trip-details/${destinationId}`}
                state={{ destination }}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '0.5rem', borderRadius: '14px', padding: '1.1rem 1.5rem', fontSize: '1rem', textDecoration: 'none' }}
              >
                Plan My Trip to {destName}
                <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>arrow_forward</span>
              </Link>

              <Link
                to="/explore"
                style={{ display: 'block', textAlign: 'center', marginTop: '1rem', color: 'var(--on-surface-variant)', fontSize: '0.875rem', textDecoration: 'none' }}
              >
                ← Back to Explore
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
