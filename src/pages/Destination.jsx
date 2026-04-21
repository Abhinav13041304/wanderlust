import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { destinations as dataDict } from '../data/destinations.js';

export default function Destination() {
  const location = useLocation();
  const prefill = location.state?.prefillQuery || '';
  const [query, setQuery] = useState(prefill);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [aiDestinations, setAiDestinations] = useState([]);

  const allDestinations = dataDict ? Object.values(dataDict).flat() : [];
  
  const baseDestinations = selectedCategory && aiDestinations.length > 0 ? aiDestinations : allDestinations;
  
  const filteredDestinations = baseDestinations.filter(d => {
    const matchesQuery = query === '' || 
      d.name.toLowerCase().includes(query.toLowerCase()) || 
      (d.category && d.category.toLowerCase().includes(query.toLowerCase())) ||
      (d.tagline && d.tagline.toLowerCase().includes(query.toLowerCase()));
      
    const isAiResult = selectedCategory && aiDestinations.length > 0;
    const matchesCategory = selectedCategory === '' || (d.category && d.category.toLowerCase() === selectedCategory.toLowerCase());
    
    return matchesQuery && (isAiResult ? true : matchesCategory);
  });

  useEffect(() => {
    if (!selectedCategory) {
      setAiDestinations([]);
      setAiError(null);
      return;
    }

    const fetchDestinations = async () => {
      setAiLoading(true);
      setAiError(null);
      const apiKey = import.meta.env.VITE_GROQ_API_KEY;
      
      if (!apiKey || apiKey.includes('your_groq_api_key_here')) {
        setAiError('Missing Groq API Key. Please add VITE_GROQ_API_KEY to your .env.local file.');
        setAiLoading(false);
        return;
      }

      const promptText = `As a luxury travel curator, recommend exactly 6 incredible global destinations that fit the travel vibe of '${selectedCategory}'. 
      Respond ONLY with valid JSON exactly matching this schema, completely unformatted (no markdown wrapper, just raw JSON text).
      {
        "destinations": [
          {
            "id": "cityname-country",
            "name": "City, Country",
            "tagline": "A short, catchy tagline",
            "category": "${selectedCategory}",
            "imageKeywords": "cityname,landmark"
          }
        ]
      }`;

      try {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: "You are a travel curator. Output ONLY valid, strictly formatted JSON matching the schema precisely. No markdown wrappings, no colloquial text." },
              { role: "user", content: promptText }
            ],
            temperature: 0.7,
            response_format: { type: "json_object" }
          })
        });

        if (!res.ok) {
           const errText = await res.text();
           throw new Error(`Groq API Failed: ${res.status} - ${errText}`);
        }
        
        const jsonResponse = await res.json();
        let responseText = jsonResponse.choices[0].message.content;
        responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
        
        const parsedData = JSON.parse(responseText);
        
        const enrichedDestinations = parsedData.destinations.map(dest => ({
           ...dest,
           image: `https://loremflickr.com/800/600/${dest.imageKeywords?.replace(/\s/g, '').toLowerCase() || dest.name.replace(/\s/g, '').toLowerCase()}?random=${Math.random()}`
        }));
        
        setAiDestinations(enrichedDestinations || []);
      } catch (err) {
        console.error("Groq JSON Parse Error:", err);
        setAiError(`Failed to curate: ${err.message}`);
      } finally {
        setAiLoading(false);
      }
    };

    fetchDestinations();
  }, [selectedCategory]);

  const categories = [
    { icon: '🏖️', name: 'Beaches' },
    { icon: '⛰️', name: 'Hill Stations' },
    { icon: '🏙️', name: 'Cities' },
    { icon: '🌿', name: 'Nature' },
    { icon: '🧗', name: 'Adventure' },
    { icon: '💎', name: 'Luxury' },
    { icon: '🌃', name: 'Nightlife' },
    { icon: '🕉️', name: 'Spiritual' },
    { icon: '🗺️', name: 'Offbeat' }
  ];

  const handleCategoryClick = (categoryName) => {
      setSelectedCategory(prev => prev === categoryName ? '' : categoryName);
  };

  return (
    <div className="layout-container section-padding" style={{paddingTop: '8rem', minHeight: '80vh'}}>
      <div style={{
          textAlign: 'center', 
          marginBottom: '3rem', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center',
          gap: '1rem'
      }}>
          <div style={{
              color: '#00d2ff', 
              fontSize: '1rem', 
              fontWeight: '600', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              background: 'rgba(0, 210, 255, 0.1)',
              padding: '0.4rem 1rem',
              borderRadius: '30px'
          }}>
              <span style={{fontSize: '1.2rem'}}>✦</span> Explore Mode
          </div>
          
          <h1 style={{
              fontSize: '4.5rem', 
              fontWeight: 'bold', 
              lineHeight: '1.1',
              color: 'var(--on-surface)',
              margin: 0
          }}>
              Discover Your <span style={{
                  background: 'linear-gradient(90deg, var(--primary) 0%, rgba(3, 105, 161, 1) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  display: 'inline-block'
              }}>Dream Destination</span>
          </h1>
          
          <p style={{
              fontSize: '1.2rem', 
              color: 'var(--on-surface-variant)', 
              maxWidth: '600px',
              margin: '0.5rem auto 1.5rem auto'
          }}>
              Select categories that match your travel vibe and find the perfect place.
          </p>

          <div style={{
              display: 'flex', 
              flexWrap: 'wrap', 
              gap: '0.75rem', 
              justifyContent: 'center',
              maxWidth: '850px'
          }}>
              {categories.map((cat, idx) => {
                  const isSelected = selectedCategory === cat.name;
                  return (
                  <button 
                      key={idx}
                      className={`category-btn ${isSelected ? 'active' : ''}`}
                      onClick={() => handleCategoryClick(cat.name)}
                  >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                  </button>
              )})}
          </div>
      </div>

      <div style={{maxWidth: '800px', margin: '0 auto 3rem auto'}}>
          <input 
            type="text" 
            placeholder="Or search for a specific location..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{
                width: '100%', 
                fontSize: '1.2rem', 
                padding: '1.2rem 2rem', 
                borderRadius: '30px', 
                background: 'rgba(128,128,128,0.05)', 
                border: '1px solid rgba(128,128,128,0.2)', 
                color: 'var(--on-surface)',
                outline: 'none'
            }}
          />
      </div>

      <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '2rem',
          paddingBottom: '4rem'
      }}>
          {aiLoading ? (
               <div style={{gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 0'}}>
                   <div style={{width: '64px', height: '64px', borderRadius: '50%', border: '4px solid var(--outline-variant)', borderTopColor: 'var(--primary)', animation: 'spin 1s linear infinite', marginBottom: '2rem'}}></div>
                   <h2 style={{fontFamily: 'var(--font-headline)', fontStyle: 'italic', fontSize: '2rem', color: 'var(--primary)', marginBottom: '1rem'}}>Curating Destinations</h2>
                   <p style={{color: 'var(--on-surface-variant)', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.875rem'}}>Consulting the Atelier for {selectedCategory}...</p>
               </div>
          ) : aiError ? (
               <div style={{gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'red', fontFamily: 'var(--font-headline)', fontSize: '1.25rem'}}>
                   {aiError}
               </div>
          ) : filteredDestinations.length > 0 ? (
              filteredDestinations.map(dest => (
                  <Link 
                      to={`/trip-details/${dest.id}`} 
                      state={{ destination: dest }}
                      key={dest.id}
                      style={{
                          textDecoration: 'none',
                          borderRadius: '24px',
                          overflow: 'hidden',
                          position: 'relative',
                          aspectRatio: '4/3',
                          display: 'block',
                          boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
                          transition: 'transform 0.3s ease, box-shadow 0.3s ease'
                      }}
                      onMouseOver={(e) => {
                          e.currentTarget.style.transform = 'translateY(-8px)';
                          e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
                      }}
                      onMouseOut={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.08)';
                      }}
                  >
                      <img 
                          src={dest.image || 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800'} 
                          alt={dest.name} 
                          style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                          }} 
                      />
                      <div style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)',
                          padding: '3rem 1.5rem 1.5rem 1.5rem',
                          color: 'white'
                      }}>
                          <div style={{
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              letterSpacing: '1.5px',
                              textTransform: 'uppercase',
                              marginBottom: '0.4rem',
                              opacity: 0.9
                          }}>
                              {dest.category || 'DESTINATION'}
                          </div>
                          <div style={{
                              fontSize: '2rem',
                              fontWeight: 'bold',
                              fontFamily: 'Georgia, serif',
                              fontStyle: 'italic',
                          }}>
                              {dest.name}
                          </div>
                      </div>
                  </Link>
              ))
          ) : (
              <div style={{gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--outline-variant)'}}>
                  No destinations found matching your criteria. Try selecting another category or clearing your search.
              </div>
          )}
      </div>
    </div>
  );
}
