import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getImageUrl, getSeasonHeroUrl } from '../utils/travelImages.js';

const CATEGORIES = ['All', 'Festivals', 'Seasonal', 'Natural Wonders', 'Food Events', 'Hidden Gems'];

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SEASONS = { 0:'Winter',1:'Winter',2:'Spring',3:'Spring',4:'Spring',5:'Summer',6:'Summer',7:'Summer',8:'Autumn',9:'Autumn',10:'Autumn',11:'Winter' };

function getMonthSeason() {
  const now = new Date();
  return { month: MONTH_NAMES[now.getMonth()], season: SEASONS[now.getMonth()] };
}

function getBadgeColor(type = '') {
  const t = type.toLowerCase();
  if (t.includes('festival')) return '#e67e22';
  if (t.includes('winter') || t.includes('snow')) return '#3498db';
  if (t.includes('spring') || t.includes('bloom') || t.includes('blossom')) return '#e91e8c';
  if (t.includes('summer')) return '#f39c12';
  if (t.includes('autumn') || t.includes('fall')) return '#d35400';
  if (t.includes('food')) return '#27ae60';
  if (t.includes('natural') || t.includes('wonder')) return '#16a085';
  return '#003441';
}

function MomentCard({ moment, variant, navigate, index }) {
  const searchTerms = [moment.imageKeywords, moment.title, moment.location].filter(Boolean).join(' ');
  const imgSrc = getImageUrl(searchTerms, index);

  const handleClick = () => {
    sessionStorage.setItem('wanderlust_moment', JSON.stringify(moment));
    navigate(`/moment/${moment.destinationId}`, { state: { moment } });
  };

  return (
    <div className={`moment-card moment-card--${variant}`} onClick={handleClick}>
      <img
        src={imgSrc}
        alt={moment.title}
        className="moment-card__img"
        onError={e => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'; }}
      />
      <div className="moment-card__overlay" />
      <div className="moment-card__body">
        <span className="moment-badge" style={{ background: getBadgeColor(moment.type) }}>
          {moment.badge || moment.type || 'Now'}
        </span>
        <h3 className="moment-card__title">{moment.title}</h3>
        <p className="moment-card__location">
          <span className="material-symbols-outlined" style={{ fontSize: '0.9rem', verticalAlign: 'middle' }}>location_on</span>
          {' '}{moment.location}
        </p>
        {variant === 'featured' && (
          <p className="moment-card__teaser">{moment.teaser}</p>
        )}
        <span className="moment-card__cta">
          Explore <span className="material-symbols-outlined" style={{ fontSize: '1rem', verticalAlign: 'middle' }}>arrow_forward</span>
        </span>
      </div>
    </div>
  );
}

export default function Explore() {
  const navigate = useNavigate();
  const { month, season } = getMonthSeason();

  const [moments, setMoments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [error, setError] = useState(null);

  const fetchMoments = async (category = 'All') => {
    setLoading(true);
    setError(null);
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!apiKey || apiKey.includes('your_groq_api_key_here')) {
      setError('Missing Groq API Key.');
      setLoading(false);
      return;
    }

    const categoryFilter = category === 'All'
      ? 'Mix of festivals, seasonal events, natural phenomena, food events, and hidden gems.'
      : `Focus specifically on: ${category}.`;

    const prompt = `Current month: ${month}, Season: ${season}.
Generate exactly 9 compelling world travel moments happening right now or this season.
${categoryFilter}
Include famous seasonal events, natural phenomena, festivals, and "only happens now" experiences globally. Mix well-known and surprising picks.
Respond ONLY with valid JSON - no markdown, no explanation.
{
  "moments": [
    {
      "title": "Cherry Blossom Season",
      "location": "Kyoto, Japan",
      "destinationId": "kyoto",
      "type": "Seasonal · Spring",
      "badge": "Peak Season",
      "teaser": "One evocative sentence about why this is magical right now.",
      "imageKeywords": "cherry blossom kyoto japan"
    }
  ]
}
destinationId must be a simple lowercase slug like "kyoto", "new-york", "paris". Generate exactly 9 moments.`;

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
            { role: 'system', content: 'You are a world travel editorial curator. Output ONLY valid JSON, no markdown.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.85,
          response_format: { type: 'json_object' }
        })
      });

      const json = await res.json();
      let text = json.choices[0].message.content.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(text);
      setMoments(parsed.moments || []);
    } catch (err) {
      console.error(err);
      setError('Could not load moments. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMoments('All'); }, []);

  const handleCategory = (cat) => {
    setActiveCategory(cat);
    fetchMoments(cat);
  };

  const featured = moments[0];
  const medium = moments.slice(1, 5);
  const small = moments.slice(5);

  return (
    <div style={{ paddingBottom: '8rem' }}>

      {/* Hero */}
      <div className="explore-hero" style={{ backgroundImage: `url(${getSeasonHeroUrl(season)})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="explore-hero__inner layout-container">
          <span className="explore-hero__label">{month} · {season}</span>
          <h1 className="explore-hero__title">What the World<br /><em>is Doing Right Now</em></h1>
          <p className="explore-hero__sub">AI-curated moments, seasons & events happening across the globe this month.</p>
        </div>
      </div>

      <div className="layout-container" style={{ paddingTop: '3rem' }}>

        {/* Category Strip */}
        <div className="category-strip">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`category-strip__pill ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => handleCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="moments-loading">
            <div className="moments-loading__spinner" />
            <p>Curating world moments for {month}...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div style={{ textAlign: 'center', padding: '6rem 0', color: 'var(--on-surface-variant)' }}>
            <p style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>{error}</p>
            <button className="btn btn-primary" onClick={() => fetchMoments(activeCategory)}>Try Again</button>
          </div>
        )}

        {/* Moments Feed */}
        {!loading && !error && moments.length > 0 && (
          <div className="moments-feed">

            {/* Featured Card */}
            {featured && (
              <div className="moments-feed__featured">
                <MomentCard moment={featured} variant="featured" navigate={navigate} index={0} />
              </div>
            )}

            {/* Medium Cards */}
            {medium.length > 0 && (
              <div className="moments-feed__medium">
                {medium.map((m, i) => (
                  <MomentCard key={i} moment={m} variant="medium" navigate={navigate} index={i + 1} />
                ))}
              </div>
            )}

            {/* Small Cards */}
            {small.length > 0 && (
              <div className="moments-feed__small">
                {small.map((m, i) => (
                  <MomentCard key={i} moment={m} variant="small" navigate={navigate} index={i + 5} />
                ))}
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
